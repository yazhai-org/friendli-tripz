-- ==============================================================================
-- Phase 4: Supabase RLS Hardening & Complete Authorization Migration
-- Target: FriendliTripz Production & Local Schema
-- Created: 2026-12-03
-- Rules:
--   * Replaces permissive USING (true) / WITH CHECK (true) policies on sensitive
--     and admin-managed tables.
--   * Removes unrestricted authenticated access from enquiries, bookings,
--     payments, financial ledger, admin_profiles, CRM, operations, security,
--     and customer interaction tables.
--   * Hardens SECURITY DEFINER helper functions with immutable search_path and
--     strict active-admin status validation.
--   * Does NOT modify previously applied migrations.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Harden SECURITY DEFINER & Trigger Helper Functions
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_active_admin(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF user_id IS NULL THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = user_id
      AND is_active = true
      AND COALESCE(status, 'active') = 'active'
      AND role IN ('owner', 'admin', 'operations', 'support')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin_with_roles(user_id uuid, allowed_roles text[])
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF user_id IS NULL OR allowed_roles IS NULL THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = user_id
      AND is_active = true
      AND COALESCE(status, 'active') = 'active'
      AND role = ANY(allowed_roles)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_auth_user_role(user_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  u_role text;
BEGIN
  IF user_id IS NULL THEN
    RETURN 'viewer';
  END IF;

  SELECT role INTO u_role
  FROM public.admin_profiles
  WHERE id = user_id
    AND is_active = true
    AND COALESCE(status, 'active') = 'active';

  RETURN COALESCE(u_role, 'viewer');
END;
$$;

CREATE OR REPLACE FUNCTION public.active_owner_count()
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT count(*)
  FROM public.admin_profiles
  WHERE role = 'owner'
    AND is_active = true
    AND COALESCE(status, 'active') = 'active';
$$;

CREATE OR REPLACE FUNCTION public.update_enquiry_status(
  p_enquiry_id uuid,
  p_new_status text,
  p_admin_id uuid DEFAULT auth.uid()
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller uuid := (SELECT auth.uid());
  v_old_status text;
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_admin_id IS DISTINCT FROM v_caller THEN
    RAISE EXCEPTION 'Forbidden: caller mismatch';
  END IF;

  IF NOT public.is_admin_with_roles(v_caller, ARRAY['owner', 'admin', 'operations', 'support']) THEN
    RAISE EXCEPTION 'Forbidden: active admin profile required';
  END IF;

  SELECT status INTO v_old_status
  FROM public.enquiries
  WHERE id = p_enquiry_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enquiry not found';
  END IF;

  UPDATE public.enquiries
  SET status = p_new_status,
      updated_at = now()
  WHERE id = p_enquiry_id;

  INSERT INTO public.enquiry_status_history (
    enquiry_id,
    previous_status,
    new_status,
    changed_by
  ) VALUES (
    p_enquiry_id,
    v_old_status,
    p_new_status,
    v_caller
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.prevent_financial_ledger_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'Financial ledger entries are strictly immutable (append-only).';
END;
$$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'handle_updated_at'
  ) THEN
    ALTER FUNCTION public.handle_updated_at() SET search_path = '';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'update_updated_at_column'
  ) THEN
    ALTER FUNCTION public.update_updated_at_column() SET search_path = '';
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.is_active_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_active_admin(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.is_admin_with_roles(uuid, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin_with_roles(uuid, text[]) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_auth_user_role(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_auth_user_role(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.active_owner_count() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.active_owner_count() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.update_enquiry_status(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_enquiry_status(uuid, text, uuid) TO authenticated, service_role;

-- ------------------------------------------------------------------------------
-- 2. Enquiries, Notes & Status History (Fixes CVE-level 20260825 policy flaw)
-- ------------------------------------------------------------------------------

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin full access to enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Admins can view enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Admins can update enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Admins can delete enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Admins can manage enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Allow anonymous enquiry submissions" ON public.enquiries;
DROP POLICY IF EXISTS "Public can insert enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "enquiries_select_active_admin" ON public.enquiries;
DROP POLICY IF EXISTS "enquiries_insert_public" ON public.enquiries;
DROP POLICY IF EXISTS "enquiries_insert_active_admin" ON public.enquiries;
DROP POLICY IF EXISTS "enquiries_update_active_admin" ON public.enquiries;
DROP POLICY IF EXISTS "enquiries_delete_owner_admin" ON public.enquiries;

CREATE POLICY "enquiries_select_active_admin"
  ON public.enquiries
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));

CREATE POLICY "enquiries_insert_public"
  ON public.enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND archived_at IS NULL
    AND assigned_to IS NULL
    AND assigned_by IS NULL
    AND assigned_at IS NULL
    AND length(trim(COALESCE(name, ''))) > 0
    AND length(trim(COALESCE(phone, ''))) > 0
  );

CREATE POLICY "enquiries_insert_active_admin"
  ON public.enquiries
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin((select auth.uid())));

CREATE POLICY "enquiries_update_active_admin"
  ON public.enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_active_admin((select auth.uid())))
  WITH CHECK (public.is_active_admin((select auth.uid())));

CREATE POLICY "enquiries_delete_owner_admin"
  ON public.enquiries
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.enquiry_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can view notes" ON public.enquiry_notes;
DROP POLICY IF EXISTS "Admins can insert notes" ON public.enquiry_notes;
DROP POLICY IF EXISTS "enquiry_notes_select_active_admin" ON public.enquiry_notes;
DROP POLICY IF EXISTS "enquiry_notes_insert_active_admin" ON public.enquiry_notes;
DROP POLICY IF EXISTS "enquiry_notes_delete_owner_admin" ON public.enquiry_notes;

CREATE POLICY "enquiry_notes_select_active_admin"
  ON public.enquiry_notes
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));

CREATE POLICY "enquiry_notes_insert_active_admin"
  ON public.enquiry_notes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_admin((select auth.uid()))
    AND (admin_id IS NULL OR admin_id = (select auth.uid()))
  );

CREATE POLICY "enquiry_notes_delete_owner_admin"
  ON public.enquiry_notes
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.enquiry_status_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can view status history" ON public.enquiry_status_history;
DROP POLICY IF EXISTS "Admins can insert status history" ON public.enquiry_status_history;
DROP POLICY IF EXISTS "enquiry_status_history_select_active_admin" ON public.enquiry_status_history;
DROP POLICY IF EXISTS "enquiry_status_history_insert_active_admin" ON public.enquiry_status_history;

CREATE POLICY "enquiry_status_history_select_active_admin"
  ON public.enquiry_status_history
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));

CREATE POLICY "enquiry_status_history_insert_active_admin"
  ON public.enquiry_status_history
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_admin((select auth.uid()))
    AND (changed_by IS NULL OR changed_by = (select auth.uid()))
  );

-- ------------------------------------------------------------------------------
-- 3. Admin Profiles, Invitations, Departments, Notifications & Audit Logs
-- ------------------------------------------------------------------------------

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active admins view profiles" ON public.admin_profiles;
DROP POLICY IF EXISTS "Admins can view own active profile" ON public.admin_profiles;
DROP POLICY IF EXISTS "Team members SELECT visibility" ON public.admin_profiles;
DROP POLICY IF EXISTS "Owner ALL profiles policy" ON public.admin_profiles;
DROP POLICY IF EXISTS "Owners and Admins manage profiles" ON public.admin_profiles;
DROP POLICY IF EXISTS "Team members UPDATE visibility" ON public.admin_profiles;
DROP POLICY IF EXISTS "admin_profiles_select_self_or_active_admin" ON public.admin_profiles;
DROP POLICY IF EXISTS "admin_profiles_insert_owner" ON public.admin_profiles;
DROP POLICY IF EXISTS "admin_profiles_update_owner" ON public.admin_profiles;
DROP POLICY IF EXISTS "admin_profiles_delete_owner" ON public.admin_profiles;

-- Active admins see team directory; any signed-in admin can read ONLY their own row
-- (needed so middleware & profile hook can detect status='inactive'/'suspended').
-- Ordinary customers have no row and see 0 rows.
CREATE POLICY "admin_profiles_select_self_or_active_admin"
  ON public.admin_profiles
  FOR SELECT
  TO authenticated
  USING (
    id = (select auth.uid())
    OR public.is_active_admin((select auth.uid()))
  );

-- Client-side mutations on admin_profiles are restricted strictly to active Owner;
-- team invite/edit/status API routes execute server-side with RBAC + service_role.
-- Prevents self-reactivation and prevents operations/support/admin privilege escalation.
CREATE POLICY "admin_profiles_insert_owner"
  ON public.admin_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin_with_roles((select auth.uid()), ARRAY['owner'])
    AND role IN ('admin', 'operations', 'support')
  );

CREATE POLICY "admin_profiles_update_owner"
  ON public.admin_profiles
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner']))
  WITH CHECK (
    public.is_admin_with_roles((select auth.uid()), ARRAY['owner'])
    AND (
      (id = (select auth.uid()) AND role = 'owner' AND is_active = true AND COALESCE(status, 'active') = 'active')
      OR (id <> (select auth.uid()) AND role IN ('admin', 'operations', 'support'))
    )
  );

CREATE POLICY "admin_profiles_delete_owner"
  ON public.admin_profiles
  FOR DELETE
  TO authenticated
  USING (
    public.is_admin_with_roles((select auth.uid()), ARRAY['owner'])
    AND id <> (select auth.uid())
  );

ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view invitations" ON public.admin_invitations;
DROP POLICY IF EXISTS "admin_invitations_select_owner_admin" ON public.admin_invitations;
DROP POLICY IF EXISTS "admin_invitations_insert_owner_admin" ON public.admin_invitations;
DROP POLICY IF EXISTS "admin_invitations_update_owner_admin" ON public.admin_invitations;
DROP POLICY IF EXISTS "admin_invitations_delete_owner_admin" ON public.admin_invitations;

CREATE POLICY "admin_invitations_select_owner_admin"
  ON public.admin_invitations
  FOR SELECT
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

CREATE POLICY "admin_invitations_insert_owner_admin"
  ON public.admin_invitations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin'])
    AND role IN ('admin', 'operations', 'support')
  );

CREATE POLICY "admin_invitations_update_owner_admin"
  ON public.admin_invitations
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (
    public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin'])
    AND role IN ('admin', 'operations', 'support')
  );

CREATE POLICY "admin_invitations_delete_owner_admin"
  ON public.admin_invitations
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

CREATE UNIQUE INDEX IF NOT EXISTS admin_invitations_pending_email_unique
  ON public.admin_invitations (lower(email))
  WHERE status = 'pending';

ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active admins view notifications" ON public.admin_notifications;
DROP POLICY IF EXISTS "Admins can view notifications" ON public.admin_notifications;
DROP POLICY IF EXISTS "Admins can update own notifications" ON public.admin_notifications;
DROP POLICY IF EXISTS "admin_notifications_select_active_admin" ON public.admin_notifications;
DROP POLICY IF EXISTS "admin_notifications_update_active_admin" ON public.admin_notifications;
DROP POLICY IF EXISTS "admin_notifications_insert_active_admin" ON public.admin_notifications;

CREATE POLICY "admin_notifications_select_active_admin"
  ON public.admin_notifications
  FOR SELECT
  TO authenticated
  USING (
    public.is_active_admin((select auth.uid()))
    AND (recipient_id = (select auth.uid()) OR recipient_id IS NULL)
  );

CREATE POLICY "admin_notifications_update_active_admin"
  ON public.admin_notifications
  FOR UPDATE
  TO authenticated
  USING (
    public.is_active_admin((select auth.uid()))
    AND (recipient_id = (select auth.uid()) OR recipient_id IS NULL)
  )
  WITH CHECK (
    public.is_active_admin((select auth.uid()))
    AND (recipient_id = (select auth.uid()) OR recipient_id IS NULL)
  );

CREATE POLICY "admin_notifications_insert_active_admin"
  ON public.admin_notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active admins view departments" ON public.departments;
DROP POLICY IF EXISTS "Admins can view departments" ON public.departments;
DROP POLICY IF EXISTS "Owners and Admins can manage departments" ON public.departments;
DROP POLICY IF EXISTS "departments_select_active_admin" ON public.departments;
DROP POLICY IF EXISTS "departments_write_owner_admin" ON public.departments;

CREATE POLICY "departments_select_active_admin"
  ON public.departments
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));

CREATE POLICY "departments_write_owner_admin"
  ON public.departments
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Active admins can insert audit log" ON public.admin_audit_log;
DROP POLICY IF EXISTS "Active admins can view audit log" ON public.admin_audit_log;
DROP POLICY IF EXISTS "admin_audit_log_select_owner_admin" ON public.admin_audit_log;
DROP POLICY IF EXISTS "admin_audit_log_insert_active_admin" ON public.admin_audit_log;

CREATE POLICY "admin_audit_log_select_owner_admin"
  ON public.admin_audit_log
  FOR SELECT
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

CREATE POLICY "admin_audit_log_insert_active_admin"
  ON public.admin_audit_log
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_admin((select auth.uid()))
    AND admin_id = (select auth.uid())
  );

ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can view activity logs" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "admin_activity_logs_select_owner_admin" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "admin_activity_logs_insert_active_admin" ON public.admin_activity_logs;

CREATE POLICY "admin_activity_logs_select_owner_admin"
  ON public.admin_activity_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

CREATE POLICY "admin_activity_logs_insert_active_admin"
  ON public.admin_activity_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_admin((select auth.uid()))
    AND (actor_id IS NULL OR actor_id = (select auth.uid()))
  );

-- ------------------------------------------------------------------------------
-- 4. Bookings, Passenger Roster, Snapshots, Transitions & Amendments
-- ------------------------------------------------------------------------------

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin bookings full" ON public.bookings;
DROP POLICY IF EXISTS "Public bookings select own" ON public.bookings;
DROP POLICY IF EXISTS "bookings_select_owner_or_admin" ON public.bookings;
DROP POLICY IF EXISTS "bookings_insert_admin_ops" ON public.bookings;
DROP POLICY IF EXISTS "bookings_update_admin_ops" ON public.bookings;
DROP POLICY IF EXISTS "bookings_delete_owner_admin" ON public.bookings;

CREATE POLICY "bookings_select_owner_or_admin"
  ON public.bookings
  FOR SELECT
  TO authenticated
  USING (
    created_by = (select auth.uid())
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "bookings_insert_admin_ops"
  ON public.bookings
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE POLICY "bookings_update_admin_ops"
  ON public.bookings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE POLICY "bookings_delete_owner_admin"
  ON public.bookings
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.passenger_roster ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin passenger_roster full" ON public.passenger_roster;
DROP POLICY IF EXISTS "Public passenger_roster select" ON public.passenger_roster;
DROP POLICY IF EXISTS "passenger_roster_select_owner_or_admin" ON public.passenger_roster;
DROP POLICY IF EXISTS "passenger_roster_write_admin_ops" ON public.passenger_roster;

CREATE POLICY "passenger_roster_select_owner_or_admin"
  ON public.passenger_roster
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.created_by = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "passenger_roster_write_admin_ops"
  ON public.passenger_roster
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.booking_snapshots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin snapshots full" ON public.booking_snapshots;
DROP POLICY IF EXISTS "Public snapshots select" ON public.booking_snapshots;
DROP POLICY IF EXISTS "booking_snapshots_select_owner_or_admin" ON public.booking_snapshots;
DROP POLICY IF EXISTS "booking_snapshots_insert_admin_ops" ON public.booking_snapshots;

CREATE POLICY "booking_snapshots_select_owner_or_admin"
  ON public.booking_snapshots
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.created_by = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "booking_snapshots_insert_admin_ops"
  ON public.booking_snapshots
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.booking_state_transitions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin state transitions full" ON public.booking_state_transitions;
DROP POLICY IF EXISTS "booking_state_transitions_select_owner_or_admin" ON public.booking_state_transitions;
DROP POLICY IF EXISTS "booking_state_transitions_insert_admin_ops" ON public.booking_state_transitions;

CREATE POLICY "booking_state_transitions_select_owner_or_admin"
  ON public.booking_state_transitions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.created_by = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "booking_state_transitions_insert_admin_ops"
  ON public.booking_state_transitions
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.booking_amendments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin amendments full" ON public.booking_amendments;
DROP POLICY IF EXISTS "Public amendments select" ON public.booking_amendments;
DROP POLICY IF EXISTS "booking_amendments_select_owner_or_admin" ON public.booking_amendments;
DROP POLICY IF EXISTS "booking_amendments_insert_owner_or_admin" ON public.booking_amendments;
DROP POLICY IF EXISTS "booking_amendments_update_admin_ops" ON public.booking_amendments;

CREATE POLICY "booking_amendments_select_owner_or_admin"
  ON public.booking_amendments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.created_by = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "booking_amendments_insert_owner_or_admin"
  ON public.booking_amendments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.id = booking_id AND b.created_by = (select auth.uid())
      )
      AND COALESCE(status, 'requested') = 'requested'
      AND approved_by IS NULL
    )
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations'])
  );

CREATE POLICY "booking_amendments_update_admin_ops"
  ON public.booking_amendments
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

-- ------------------------------------------------------------------------------
-- 5. Payments, Financial Ledger & Vendor Settlements
-- ------------------------------------------------------------------------------

ALTER TABLE public.payment_schedules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin payment_schedules full" ON public.payment_schedules;
DROP POLICY IF EXISTS "Public payment_schedules select" ON public.payment_schedules;
DROP POLICY IF EXISTS "payment_schedules_select_owner_or_admin" ON public.payment_schedules;
DROP POLICY IF EXISTS "payment_schedules_write_owner_admin" ON public.payment_schedules;

CREATE POLICY "payment_schedules_select_owner_or_admin"
  ON public.payment_schedules
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.created_by = (select auth.uid())
    )
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations'])
  );

CREATE POLICY "payment_schedules_write_owner_admin"
  ON public.payment_schedules
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin payment_transactions full" ON public.payment_transactions;
DROP POLICY IF EXISTS "Public payment_transactions select" ON public.payment_transactions;
DROP POLICY IF EXISTS "payment_transactions_select_owner_or_admin" ON public.payment_transactions;
DROP POLICY IF EXISTS "payment_transactions_write_owner_admin" ON public.payment_transactions;

CREATE POLICY "payment_transactions_select_owner_or_admin"
  ON public.payment_transactions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.created_by = (select auth.uid())
    )
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations'])
  );

CREATE POLICY "payment_transactions_write_owner_admin"
  ON public.payment_transactions
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.financial_ledger_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin financial_ledger_entries full" ON public.financial_ledger_entries;
DROP POLICY IF EXISTS "financial_ledger_entries_select_owner_admin" ON public.financial_ledger_entries;
DROP POLICY IF EXISTS "financial_ledger_entries_insert_owner_admin" ON public.financial_ledger_entries;

CREATE POLICY "financial_ledger_entries_select_owner_admin"
  ON public.financial_ledger_entries
  FOR SELECT
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

CREATE POLICY "financial_ledger_entries_insert_owner_admin"
  ON public.financial_ledger_entries
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

DROP TRIGGER IF EXISTS enforce_financial_ledger_immutability ON public.financial_ledger_entries;
CREATE TRIGGER enforce_financial_ledger_immutability
  BEFORE UPDATE OR DELETE ON public.financial_ledger_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_financial_ledger_mutation();

ALTER TABLE public.settlement_obligations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin settlement_obligations full" ON public.settlement_obligations;
CREATE POLICY "settlement_obligations_owner_admin"
  ON public.settlement_obligations
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.ledger_closing_periods ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin closing periods full" ON public.ledger_closing_periods;
CREATE POLICY "ledger_closing_periods_owner_admin"
  ON public.ledger_closing_periods
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.gst_tds_filings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin filings full" ON public.gst_tds_filings;
CREATE POLICY "gst_tds_filings_owner_admin"
  ON public.gst_tds_filings
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.vendor_settlement_ledger ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin vendor_settlement_ledger full" ON public.vendor_settlement_ledger;
CREATE POLICY "vendor_settlement_ledger_owner_admin"
  ON public.vendor_settlement_ledger
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.vendor_payment_batches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public payment batches full" ON public.vendor_payment_batches;
CREATE POLICY "vendor_payment_batches_owner_admin"
  ON public.vendor_payment_batches
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- ------------------------------------------------------------------------------
-- 6. Customer Profiles, Privacy Vault, Consents, Guardians & CRM/Marketing
-- ------------------------------------------------------------------------------

ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin crm full" ON public.customer_profiles;
CREATE POLICY "customer_profiles_select_own_or_admin"
  ON public.customer_profiles
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR public.is_active_admin((select auth.uid()))
  );
CREATE POLICY "customer_profiles_write_admin"
  ON public.customer_profiles
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'support']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'support']));

ALTER TABLE public.traveller_document_vault ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin vault insert" ON public.traveller_document_vault;
DROP POLICY IF EXISTS "Admin vault select" ON public.traveller_document_vault;
CREATE POLICY "traveller_document_vault_owner_admin"
  ON public.traveller_document_vault
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin consent full" ON public.consent_records;
CREATE POLICY "consent_records_select_own_or_admin"
  ON public.consent_records
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR public.is_active_admin((select auth.uid()))
  );
CREATE POLICY "consent_records_insert_own_or_admin"
  ON public.consent_records
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin'])
  );
CREATE POLICY "consent_records_update_delete_admin"
  ON public.consent_records
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.guardian_relationships ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin guardian full" ON public.guardian_relationships;
CREATE POLICY "guardian_relationships_active_admin"
  ON public.guardian_relationships
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.communication_timeline ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin comm timeline full" ON public.communication_timeline;
CREATE POLICY "communication_timeline_active_admin"
  ON public.communication_timeline
  FOR ALL
  TO authenticated
  USING (public.is_active_admin((select auth.uid())))
  WITH CHECK (public.is_active_admin((select auth.uid())));

ALTER TABLE public.marketing_campaigns ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin marketing full" ON public.marketing_campaigns;
CREATE POLICY "marketing_campaigns_owner_admin"
  ON public.marketing_campaigns
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- ------------------------------------------------------------------------------
-- 7. Customer Self-Service: Wishlists, Searches, Tickets, Loyalty, Reviews
-- ------------------------------------------------------------------------------

ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage wishlists" ON public.wishlists;
CREATE POLICY "wishlists_own_or_admin"
  ON public.wishlists
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage saved_searches" ON public.saved_searches;
CREATE POLICY "saved_searches_own_or_admin"
  ON public.saved_searches
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

ALTER TABLE public.recently_viewed ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage recently_viewed" ON public.recently_viewed;
CREATE POLICY "recently_viewed_own_or_admin"
  ON public.recently_viewed
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage support_tickets" ON public.support_tickets;
CREATE POLICY "support_tickets_select_own_or_admin"
  ON public.support_tickets
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));
CREATE POLICY "support_tickets_insert_own_or_admin"
  ON public.support_tickets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (user_id = (select auth.uid()) AND COALESCE(status, 'open') = 'open')
    OR public.is_active_admin((select auth.uid()))
  );
CREATE POLICY "support_tickets_update_delete_admin"
  ON public.support_tickets
  FOR UPDATE
  TO authenticated
  USING (public.is_active_admin((select auth.uid())))
  WITH CHECK (public.is_active_admin((select auth.uid())));

ALTER TABLE public.ticket_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage ticket_messages" ON public.ticket_messages;
CREATE POLICY "ticket_messages_select_own_or_admin"
  ON public.ticket_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.support_tickets st
      WHERE st.id = ticket_id AND st.user_id = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );
CREATE POLICY "ticket_messages_insert_own_or_admin"
  ON public.ticket_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.support_tickets st
      WHERE st.id = ticket_id AND st.user_id = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );

ALTER TABLE public.loyalty_accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage loyalty_accounts" ON public.loyalty_accounts;
CREATE POLICY "loyalty_accounts_select_own_or_admin"
  ON public.loyalty_accounts
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));
CREATE POLICY "loyalty_accounts_write_owner_admin"
  ON public.loyalty_accounts
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.loyalty_transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage loyalty_transactions" ON public.loyalty_transactions;
CREATE POLICY "loyalty_transactions_select_own_or_admin"
  ON public.loyalty_transactions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.loyalty_accounts la
      WHERE la.id = loyalty_account_id AND la.user_id = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );
CREATE POLICY "loyalty_transactions_insert_owner_admin"
  ON public.loyalty_transactions
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.trip_reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage reviews" ON public.trip_reviews;
DROP POLICY IF EXISTS "Public select reviews" ON public.trip_reviews;
CREATE POLICY "trip_reviews_select_approved"
  ON public.trip_reviews
  FOR SELECT
  TO anon, authenticated
  USING (is_approved = true);
CREATE POLICY "trip_reviews_select_own_or_admin"
  ON public.trip_reviews
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));
CREATE POLICY "trip_reviews_insert_authenticated"
  ON public.trip_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (user_id = (select auth.uid()) AND COALESCE(is_approved, false) = false)
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'support'])
  );
CREATE POLICY "trip_reviews_update_delete_admin"
  ON public.trip_reviews
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'support']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'support']));
CREATE POLICY "trip_reviews_delete_admin"
  ON public.trip_reviews
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.itinerary_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "itinerary_plans_active_admin"
  ON public.itinerary_plans
  FOR ALL
  TO authenticated
  USING (public.is_active_admin((select auth.uid())))
  WITH CHECK (public.is_active_admin((select auth.uid())));

-- ------------------------------------------------------------------------------
-- 8. Security, API Keys, Webhooks, System Ops, Queues, Telemetry, BI & AI Logs
-- ------------------------------------------------------------------------------

ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin api keys full" ON public.api_keys;
CREATE POLICY "api_keys_owner_admin"
  ON public.api_keys
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.webhook_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin webhooks full" ON public.webhook_subscriptions;
CREATE POLICY "webhook_subscriptions_owner_admin"
  ON public.webhook_subscriptions
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.api_usage_analytics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin api analytics full" ON public.api_usage_analytics;
CREATE POLICY "api_usage_analytics_owner_admin"
  ON public.api_usage_analytics
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.external_integration_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin integration logs full" ON public.external_integration_logs;
CREATE POLICY "external_integration_logs_owner_admin"
  ON public.external_integration_logs
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.webhook_outbound_queue ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin outbound queue full" ON public.webhook_outbound_queue;
CREATE POLICY "webhook_outbound_queue_owner_admin"
  ON public.webhook_outbound_queue
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin security events full" ON public.security_events;
CREATE POLICY "security_events_owner_admin"
  ON public.security_events
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.bot_detection_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin bot logs full" ON public.bot_detection_logs;
CREATE POLICY "bot_detection_logs_owner_admin"
  ON public.bot_detection_logs
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.performance_spans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin perf spans full" ON public.performance_spans;
CREATE POLICY "performance_spans_owner_admin"
  ON public.performance_spans
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.system_audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin sysadmin audit full" ON public.system_audit_logs;
CREATE POLICY "system_audit_logs_owner_admin"
  ON public.system_audit_logs
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.background_jobs_queue ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin sysadmin jobs full" ON public.background_jobs_queue;
CREATE POLICY "background_jobs_queue_owner_admin"
  ON public.background_jobs_queue
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.dead_letter_queue ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin dlq full" ON public.dead_letter_queue;
CREATE POLICY "dead_letter_queue_owner_admin"
  ON public.dead_letter_queue
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.scheduled_cron_jobs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin cron jobs full" ON public.scheduled_cron_jobs;
CREATE POLICY "scheduled_cron_jobs_owner_admin"
  ON public.scheduled_cron_jobs
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.platform_domain_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin domain_events full" ON public.platform_domain_events;
CREATE POLICY "platform_domain_events_owner_admin"
  ON public.platform_domain_events
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.bi_snapshots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin bi full" ON public.bi_snapshots;
CREATE POLICY "bi_snapshots_owner_admin"
  ON public.bi_snapshots
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.ai_copilot_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin copilot full" ON public.ai_copilot_logs;
CREATE POLICY "ai_copilot_logs_active_admin"
  ON public.ai_copilot_logs
  FOR ALL
  TO authenticated
  USING (public.is_active_admin((select auth.uid())))
  WITH CHECK (public.is_active_admin((select auth.uid())));

-- ------------------------------------------------------------------------------
-- 9. Operations, Fleet, Vendors, Field Portals, Inventory & Realtime
-- ------------------------------------------------------------------------------

ALTER TABLE public.operational_deployments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin operations full" ON public.operational_deployments;
CREATE POLICY "operational_deployments_select_customer_or_admin"
  ON public.operational_deployments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.created_by = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );
CREATE POLICY "operational_deployments_write_admin_ops"
  ON public.operational_deployments
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.operational_alerts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin alerts full" ON public.operational_alerts;
CREATE POLICY "operational_alerts_admin_ops"
  ON public.operational_alerts
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.vehicle_assignments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin vehicles full" ON public.vehicle_assignments;
CREATE POLICY "vehicle_assignments_admin_ops"
  ON public.vehicle_assignments
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.driver_assignments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin drivers full" ON public.driver_assignments;
CREATE POLICY "driver_assignments_admin_ops"
  ON public.driver_assignments
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.guide_assignments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin guides full" ON public.guide_assignments;
CREATE POLICY "guide_assignments_admin_ops"
  ON public.guide_assignments
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.hotel_allocations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin hotel allocations full" ON public.hotel_allocations;
CREATE POLICY "hotel_allocations_admin_ops"
  ON public.hotel_allocations
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.rooming_lists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin rooming lists full" ON public.rooming_lists;
CREATE POLICY "rooming_lists_admin_ops"
  ON public.rooming_lists
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.pickup_manifests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin manifests full" ON public.pickup_manifests;
CREATE POLICY "pickup_manifests_admin_ops"
  ON public.pickup_manifests
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.vehicle_inspections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public inspections full" ON public.vehicle_inspections;
CREATE POLICY "vehicle_inspections_admin_ops"
  ON public.vehicle_inspections
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.fuel_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public fuel logs full" ON public.fuel_logs;
CREATE POLICY "fuel_logs_admin_ops"
  ON public.fuel_logs
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.incident_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public incidents full" ON public.incident_reports;
CREATE POLICY "incident_reports_admin_ops"
  ON public.incident_reports
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.leader_expenses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public expenses full" ON public.leader_expenses;
CREATE POLICY "leader_expenses_admin_ops"
  ON public.leader_expenses
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.live_driver_locations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public live driver location full" ON public.live_driver_locations;
CREATE POLICY "live_driver_locations_admin_ops"
  ON public.live_driver_locations
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin vendors full" ON public.vendors;
DROP POLICY IF EXISTS "Public vendors select" ON public.vendors;
CREATE POLICY "vendors_admin_ops"
  ON public.vendors
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.vendor_contracts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin vendor_contracts full" ON public.vendor_contracts;
CREATE POLICY "vendor_contracts_owner_admin"
  ON public.vendor_contracts
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.service_orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin service_orders full" ON public.service_orders;
CREATE POLICY "service_orders_admin_ops"
  ON public.service_orders
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.vendor_vouchers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin vendor_vouchers full" ON public.vendor_vouchers;
DROP POLICY IF EXISTS "Public vouchers select" ON public.vendor_vouchers;
CREATE POLICY "vendor_vouchers_admin_ops"
  ON public.vendor_vouchers
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.vendor_qr_scan_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public qr scan logs full" ON public.vendor_qr_scan_logs;
CREATE POLICY "vendor_qr_scan_logs_admin_ops"
  ON public.vendor_qr_scan_logs
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.presence_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public presence full" ON public.presence_sessions;
CREATE POLICY "presence_sessions_own_or_admin"
  ON public.presence_sessions
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

ALTER TABLE public.realtime_event_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public event subs full" ON public.realtime_event_subscriptions;
CREATE POLICY "realtime_event_subscriptions_own_or_admin"
  ON public.realtime_event_subscriptions
  FOR ALL
  TO authenticated
  USING (subscriber_user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (subscriber_user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

ALTER TABLE public.inventory_hold_leases ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public hold leases full" ON public.inventory_hold_leases;
CREATE POLICY "inventory_hold_leases_own_or_admin"
  ON public.inventory_hold_leases
  FOR ALL
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations'])
  )
  WITH CHECK (
    user_id = (select auth.uid())
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations'])
  );

ALTER TABLE public.reservation_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin reservation_sessions full" ON public.reservation_sessions;
DROP POLICY IF EXISTS "Public reservation_sessions insert" ON public.reservation_sessions;
DROP POLICY IF EXISTS "Public reservation_sessions select" ON public.reservation_sessions;
CREATE POLICY "reservation_sessions_own_or_admin"
  ON public.reservation_sessions
  FOR ALL
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations'])
  )
  WITH CHECK (
    user_id = (select auth.uid())
    OR public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations'])
  );

ALTER TABLE public.inventory_reservations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin inventory_reservations full" ON public.inventory_reservations;
DROP POLICY IF EXISTS "Public inventory_reservations insert" ON public.inventory_reservations;
DROP POLICY IF EXISTS "Public inventory_reservations select" ON public.inventory_reservations;
CREATE POLICY "inventory_reservations_admin_ops"
  ON public.inventory_reservations
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.universal_search_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public search logs full" ON public.universal_search_logs;
CREATE POLICY "universal_search_logs_select_admin"
  ON public.universal_search_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));
CREATE POLICY "universal_search_logs_insert_authenticated"
  ON public.universal_search_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IS NULL OR user_id = (select auth.uid()));

-- ------------------------------------------------------------------------------
-- 10. Public Catalog, Reference, CMS & Pricing Tables (Public Read / Admin Write)
-- ------------------------------------------------------------------------------

-- Destinations (visible on site to public; full CRUD to admin/ops)
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin destinations delete" ON public.destinations;
DROP POLICY IF EXISTS "Admin destinations insert" ON public.destinations;
DROP POLICY IF EXISTS "Admin destinations select all" ON public.destinations;
DROP POLICY IF EXISTS "Admin destinations update" ON public.destinations;
DROP POLICY IF EXISTS "Allow public read destinations" ON public.destinations;
DROP POLICY IF EXISTS "Public destinations select" ON public.destinations;

CREATE POLICY "destinations_public_select"
  ON public.destinations
  FOR SELECT
  TO anon, authenticated
  USING (website_visibility = true);

CREATE POLICY "destinations_admin_select"
  ON public.destinations
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));

CREATE POLICY "destinations_admin_write"
  ON public.destinations
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE POLICY "destinations_admin_update"
  ON public.destinations
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE POLICY "destinations_admin_delete"
  ON public.destinations
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- Attractions
ALTER TABLE public.attractions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin attractions delete" ON public.attractions;
DROP POLICY IF EXISTS "Admin attractions insert" ON public.attractions;
DROP POLICY IF EXISTS "Admin attractions select all" ON public.attractions;
DROP POLICY IF EXISTS "Admin attractions update" ON public.attractions;
DROP POLICY IF EXISTS "Allow public read attractions" ON public.attractions;
DROP POLICY IF EXISTS "Public attractions select" ON public.attractions;

CREATE POLICY "attractions_public_select"
  ON public.attractions
  FOR SELECT
  TO anon, authenticated
  USING (website_visibility = true);

CREATE POLICY "attractions_admin_select"
  ON public.attractions
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));

CREATE POLICY "attractions_admin_write"
  ON public.attractions
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE POLICY "attractions_admin_update"
  ON public.attractions
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE POLICY "attractions_admin_delete"
  ON public.attractions
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- Activities
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin activities delete" ON public.activities;
DROP POLICY IF EXISTS "Admin activities insert" ON public.activities;
DROP POLICY IF EXISTS "Admin activities select all" ON public.activities;
DROP POLICY IF EXISTS "Admin activities update" ON public.activities;
DROP POLICY IF EXISTS "Public activities select" ON public.activities;

CREATE POLICY "activities_public_select"
  ON public.activities
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "activities_admin_select"
  ON public.activities
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));

CREATE POLICY "activities_admin_write"
  ON public.activities
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE POLICY "activities_admin_update"
  ON public.activities
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE POLICY "activities_admin_delete"
  ON public.activities
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- Packages & Releases & Instances
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read packages" ON public.packages;
CREATE POLICY "packages_public_select"
  ON public.packages
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');
CREATE POLICY "packages_admin_select"
  ON public.packages
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));
CREATE POLICY "packages_admin_write"
  ON public.packages
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));
CREATE POLICY "packages_admin_update"
  ON public.packages
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));
CREATE POLICY "packages_admin_delete"
  ON public.packages
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

ALTER TABLE public.package_releases ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin package_releases full" ON public.package_releases;
DROP POLICY IF EXISTS "Public package_releases select" ON public.package_releases;
CREATE POLICY "package_releases_public_select"
  ON public.package_releases
  FOR SELECT
  TO anon, authenticated
  USING (status IN ('active', 'published'));
CREATE POLICY "package_releases_admin_select"
  ON public.package_releases
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin((select auth.uid())));
CREATE POLICY "package_releases_admin_write"
  ON public.package_releases
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.package_instances ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin package_instances full" ON public.package_instances;
DROP POLICY IF EXISTS "Public package_instances select" ON public.package_instances;
CREATE POLICY "package_instances_select_assigned_or_admin"
  ON public.package_instances
  FOR SELECT
  TO authenticated
  USING (
    assigned_customer_id = (select auth.uid())
    OR public.is_active_admin((select auth.uid()))
  );
CREATE POLICY "package_instances_admin_write"
  ON public.package_instances
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

-- Blogs, FAQs, Knowledge Base & Coupons
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public select blogs" ON public.blogs;
CREATE POLICY "blogs_public_select"
  ON public.blogs
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);
CREATE POLICY "blogs_admin_all"
  ON public.blogs
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public select faqs" ON public.faqs;
CREATE POLICY "faqs_public_select"
  ON public.faqs
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);
CREATE POLICY "faqs_admin_all"
  ON public.faqs
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

ALTER TABLE public.knowledge_base_articles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public select kb" ON public.knowledge_base_articles;
CREATE POLICY "knowledge_base_articles_public_select"
  ON public.knowledge_base_articles
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);
CREATE POLICY "knowledge_base_articles_admin_all"
  ON public.knowledge_base_articles
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations', 'support']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations', 'support']));

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public select coupons" ON public.coupons;
CREATE POLICY "coupons_admin_only"
  ON public.coupons
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- Shared Catalog, Reference & CMS Sub-tables:
-- Keep public SELECT (for published website browsing), restrict ALL writes to active admin/ops.
DO $$
DECLARE
  rec record;
BEGIN
  FOR rec IN
    SELECT * FROM (VALUES
      ('activity_categories', ARRAY['Admin activity_categories full', 'Public activity_categories select']),
      ('activity_offerings', ARRAY['Admin activity_offerings full', 'Public activity_offerings select']),
      ('activity_time_slots', ARRAY['Admin activity_time_slots full', 'Public activity_time_slots select']),
      ('activity_slug_history', ARRAY[]::text[]),
      ('ai_plan_explanations', ARRAY['Admin ai_explanations full', 'Public ai_explanations select']),
      ('attraction_categories', ARRAY['Admin attraction_categories full', 'Public attraction_categories select']),
      ('attraction_slug_history', ARRAY[]::text[]),
      ('business_capability_registry', ARRAY['Admin capability_registry full', 'Public capability_registry select']),
      ('countries', ARRAY['Admin master countries full', 'Public master countries select']),
      ('destination_categories', ARRAY['Admin master categories full', 'Public master categories select']),
      ('destination_emergency_contacts', ARRAY['Admin destination_emergency_contacts full', 'Public destination_emergency_contacts select']),
      ('destination_faqs', ARRAY['Admin destination_faqs full', 'Public destination_faqs select']),
      ('destination_gallery', ARRAY['Admin destination_gallery full', 'Allow public read destination_gallery', 'Public destination_gallery select']),
      ('destination_highlights', ARRAY['Admin destination_highlights full', 'Public destination_highlights select']),
      ('destination_routes', ARRAY['Allow public read destination_routes']),
      ('destination_slug_history', ARRAY['Admin destination_slug_history full', 'Public destination_slug_history select']),
      ('destination_tag_relations', ARRAY['Admin destination_tag_relations full', 'Public destination_tag_relations select']),
      ('destination_zones', ARRAY['Admin zones full', 'Public zones select']),
      ('entity_locale_slug_history', ARRAY[]::text[]),
      ('entity_media', ARRAY['Admin entity_media full', 'Public entity_media select']),
      ('entity_translations', ARRAY['Admin translations full', 'Public translations select']),
      ('experiences', ARRAY['Allow public read experiences']),
      ('itinerary_day_segments', ARRAY['Admin itinerary_day_segments full', 'Public itinerary_day_segments select']),
      ('itinerary_days', ARRAY['Admin itinerary_days full', 'Public itinerary_days select']),
      ('locales', ARRAY['Admin locales full', 'Public locales select']),
      ('master_tags', ARRAY['Admin master tags full', 'Public master tags select']),
      ('media_assets', ARRAY['Admin media_assets full', 'Public media_assets select']),
      ('media_variants', ARRAY['Admin media_variants full', 'Public media_variants select']),
      ('offering_pricing_rules', ARRAY['Admin offering_pricing_rules full', 'Public offering_pricing_rules select']),
      ('operating_schedules', ARRAY['Admin operating_schedules full', 'Public operating_schedules select']),
      ('operational_exceptions', ARRAY['Admin operational_exceptions full', 'Public operational_exceptions select']),
      ('package_experiences', ARRAY['Allow public read package_experiences']),
      ('package_families', ARRAY['Admin package_families full', 'Public package_families select']),
      ('states', ARRAY['Admin master states full', 'Public master states select'])
    ) AS t(tbl, old_policies)
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', rec.tbl);

    FOR i IN 1 .. COALESCE(array_length(rec.old_policies, 1), 0) LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', rec.old_policies[i], rec.tbl);
    END LOOP;

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (true);',
      rec.tbl || '_public_select',
      rec.tbl
    );

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY[''owner'', ''admin'', ''operations'']));',
      rec.tbl || '_admin_insert',
      rec.tbl
    );

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (public.is_admin_with_roles((select auth.uid()), ARRAY[''owner'', ''admin'', ''operations''])) WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY[''owner'', ''admin'', ''operations'']));',
      rec.tbl || '_admin_update',
      rec.tbl
    );

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (public.is_admin_with_roles((select auth.uid()), ARRAY[''owner'', ''admin'']));',
      rec.tbl || '_admin_delete',
      rec.tbl
    );
  END LOOP;
END $$;

-- Note: For destination_routes (no public read on private routes) - kept public read as it stores public city travel routes.
-- Note: Entity slug history tables only get admin writes; slug resolution works publicly via SELECT.
