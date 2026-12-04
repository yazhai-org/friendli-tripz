-- Migration: 20261203170000_legal_documentation_and_compliance.sql
-- Purpose: Legal documentation, immutable acceptance audit trail, granular optional consents,
--          grievance/complaint register, grievance officer settings, and booking refund tracking.

-- 1. Legal Documents (versioned policies & agreements)
CREATE TABLE IF NOT EXISTS public.legal_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_key TEXT NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  content TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '1.0',
  effective_date DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_mandatory BOOLEAN NOT NULL DEFAULT true,
  requires_reacceptance BOOLEAN NOT NULL DEFAULT false,
  legal_review_status TEXT NOT NULL DEFAULT 'draft_review_required' CHECK (legal_review_status IN ('draft_review_required', 'reviewed', 'approved')),
  published_at TIMESTAMPTZ,
  published_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (document_key, version)
);

CREATE INDEX IF NOT EXISTS idx_legal_documents_slug_status ON public.legal_documents(slug, status);
CREATE INDEX IF NOT EXISTS idx_legal_documents_key_status ON public.legal_documents(document_key, status);

ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;

-- Public can read published legal documents
CREATE POLICY "Public can read published legal documents"
  ON public.legal_documents
  FOR SELECT
  USING (status = 'published');

-- Authorised admins can manage legal documents
CREATE POLICY "Admins can manage legal documents"
  ON public.legal_documents
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- 2. Legal Acceptances (immutable audit trail)
CREATE TABLE IF NOT EXISTS public.legal_acceptances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  booking_id UUID,
  enquiry_id UUID,
  document_id UUID REFERENCES public.legal_documents(id) ON DELETE SET NULL,
  document_key TEXT NOT NULL,
  document_version TEXT NOT NULL,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  acceptance_method TEXT NOT NULL DEFAULT 'unticked_checkbox',
  consent_text_snapshot TEXT NOT NULL,
  service_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_legal_acceptances_customer ON public.legal_acceptances(customer_id);
CREATE INDEX IF NOT EXISTS idx_legal_acceptances_booking ON public.legal_acceptances(booking_id);
CREATE INDEX IF NOT EXISTS idx_legal_acceptances_enquiry ON public.legal_acceptances(enquiry_id);
CREATE INDEX IF NOT EXISTS idx_legal_acceptances_doc ON public.legal_acceptances(document_key, document_version);

ALTER TABLE public.legal_acceptances ENABLE ROW LEVEL SECURITY;

-- Customers can only read their own acceptance records
CREATE POLICY "Customers can read own legal acceptances"
  ON public.legal_acceptances
  FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid());

-- Admins with legal.acceptance.view can read all acceptance records
CREATE POLICY "Admins can read all legal acceptances"
  ON public.legal_acceptances
  FOR SELECT
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- No UPDATE or DELETE policies: historical acceptance records are immutable.
-- Enforce immutability at the database trigger level as well.
CREATE OR REPLACE FUNCTION public.prevent_legal_acceptance_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'legal_acceptances records are immutable and cannot be updated or deleted';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_legal_acceptance_mutation ON public.legal_acceptances;
CREATE TRIGGER trg_prevent_legal_acceptance_mutation
  BEFORE UPDATE OR DELETE ON public.legal_acceptances
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_legal_acceptance_mutation();

-- Inserts are performed via validated server actions for both guest (anon) and authenticated users.
CREATE POLICY "Anon can insert guest legal acceptances"
  ON public.legal_acceptances
  FOR INSERT
  TO anon
  WITH CHECK (auth.uid() IS NULL AND customer_id IS NULL);

CREATE POLICY "Authenticated can insert own legal acceptances"
  ON public.legal_acceptances
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL AND customer_id = auth.uid());

-- 3. Customer Consents (granular optional consents with withdrawal)
CREATE TABLE IF NOT EXISTS public.customer_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL CHECK (consent_type IN ('marketing', 'location_tracking', 'saved_preferences', 'special_assistance')),
  granted BOOLEAN NOT NULL DEFAULT false,
  policy_version TEXT NOT NULL DEFAULT '1.0',
  granted_at TIMESTAMPTZ,
  withdrawn_at TIMESTAMPTZ,
  purpose TEXT NOT NULL,
  related_booking_id UUID,
  related_enquiry_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customer_consents_customer ON public.customer_consents(customer_id, consent_type);

ALTER TABLE public.customer_consents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can read own consents"
  ON public.customer_consents
  FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid());

CREATE POLICY "Customers can insert own consents"
  ON public.customer_consents
  FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Customers can update own consents"
  ON public.customer_consents
  FOR UPDATE
  TO authenticated
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Admins can view customer consents"
  ON public.customer_consents
  FOR SELECT
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- 4. Legal Complaints / Grievance Register
CREATE TABLE IF NOT EXISTS public.legal_complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  booking_id UUID,
  booking_reference TEXT,
  complaint_reference TEXT NOT NULL UNIQUE,
  complainant_name TEXT NOT NULL,
  complainant_email TEXT NOT NULL,
  complainant_phone TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('booking_issue', 'refund_delay', 'supplier_service', 'payment_dispute', 'privacy_data', 'special_assistance', 'other')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  attachment_url TEXT,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'acknowledged', 'under_review', 'awaiting_supplier', 'resolved', 'closed')),
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  acknowledged_at TIMESTAMPTZ,
  redressal_due_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '30 days'),
  resolved_at TIMESTAMPTZ,
  assigned_admin_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_legal_complaints_ref ON public.legal_complaints(complaint_reference);
CREATE INDEX IF NOT EXISTS idx_legal_complaints_status ON public.legal_complaints(status);
CREATE INDEX IF NOT EXISTS idx_legal_complaints_customer ON public.legal_complaints(customer_id);

ALTER TABLE public.legal_complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can read own complaints"
  ON public.legal_complaints
  FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid());

CREATE POLICY "Anon can submit guest complaints"
  ON public.legal_complaints
  FOR INSERT
  TO anon
  WITH CHECK (auth.uid() IS NULL AND customer_id IS NULL);

CREATE POLICY "Authenticated can submit own complaints"
  ON public.legal_complaints
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL AND customer_id = auth.uid());

CREATE POLICY "Admins can manage complaints"
  ON public.legal_complaints
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- 5. Grievance Officer Settings
CREATE TABLE IF NOT EXISTS public.grievance_officer_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  officer_name TEXT,
  designation TEXT,
  email TEXT,
  phone TEXT,
  postal_address TEXT DEFAULT '24, Anna Nagar, 60 Velampalayam (Post), Modakkurichi (Taluk), Erode, Tamil Nadu, India',
  is_active BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE public.grievance_officer_settings ENABLE ROW LEVEL SECURITY;

-- Public can only see active grievance officer details
CREATE POLICY "Public can read active grievance officer"
  ON public.grievance_officer_settings
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage grievance officer settings"
  ON public.grievance_officer_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- 6. Booking Refund Tracking
CREATE TABLE IF NOT EXISTS public.booking_refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL,
  customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  supplier_cancellation_policy_version TEXT NOT NULL,
  supplier_cancellation_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  friendlitripz_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
  applicable_taxes NUMERIC(12, 2) NOT NULL DEFAULT 0,
  amount_paid NUMERIC(12, 2) NOT NULL,
  refund_requested_amount NUMERIC(12, 2),
  refund_approved_amount NUMERIC(12, 2),
  refund_processed_amount NUMERIC(12, 2),
  payment_gateway_reference TEXT,
  refund_transaction_reference TEXT,
  refund_status TEXT NOT NULL DEFAULT 'Not requested' CHECK (
    refund_status IN (
      'Not requested',
      'Requested',
      'Under review',
      'Awaiting supplier confirmation',
      'Approved',
      'Processing',
      'Refunded',
      'Rejected with reason'
    )
  ),
  rejection_reason TEXT,
  customer_notification_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  requested_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ,
  processed_at TIMESTAMPTZ,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_booking_refunds_booking ON public.booking_refunds(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_refunds_status ON public.booking_refunds(refund_status);

ALTER TABLE public.booking_refunds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can read own booking refunds"
  ON public.booking_refunds
  FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid());

CREATE POLICY "Admins can manage booking refunds"
  ON public.booking_refunds
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- 7. Atomic Database-Backed Rate Limiting for Grievance Submissions
CREATE TABLE IF NOT EXISTS public.legal_rate_limits (
  rate_key TEXT PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 1,
  window_reset_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE public.legal_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.legal_rate_limits FROM PUBLIC, anon, authenticated;

DROP FUNCTION IF EXISTS public.check_and_increment_grievance_rate_limit(TEXT, INTEGER, INTEGER);

CREATE OR REPLACE FUNCTION public.check_and_increment_grievance_rate_limit(
  p_email TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_max_attempts CONSTANT INTEGER := 3;
  v_window_seconds CONSTANT INTEGER := 900;
  v_norm_email TEXT;
  v_rate_key TEXT;
  v_count INTEGER;
  v_now TIMESTAMPTZ := now();
BEGIN
  v_norm_email := lower(trim(coalesce(p_email, '')));
  IF length(v_norm_email) < 3 OR length(v_norm_email) > 320 OR position('@' in v_norm_email) = 0 THEN
    RAISE EXCEPTION 'Invalid rate-limit identifier';
  END IF;

  -- Store hashed identifier instead of plaintext email
  v_rate_key := 'grv:' || md5(v_norm_email);

  -- Opportunistic cleanup of expired windows to bound table growth
  DELETE FROM public.legal_rate_limits
  WHERE window_reset_at < v_now - INTERVAL '1 day';

  INSERT INTO public.legal_rate_limits (rate_key, attempt_count, window_reset_at)
  VALUES (v_rate_key, 1, v_now + make_interval(secs => v_window_seconds))
  ON CONFLICT (rate_key) DO UPDATE
    SET attempt_count = CASE
          WHEN public.legal_rate_limits.window_reset_at <= v_now THEN 1
          ELSE public.legal_rate_limits.attempt_count + 1
        END,
        window_reset_at = CASE
          WHEN public.legal_rate_limits.window_reset_at <= v_now THEN v_now + make_interval(secs => v_window_seconds)
          ELSE public.legal_rate_limits.window_reset_at
        END
  RETURNING attempt_count INTO v_count;

  RETURN v_count <= v_max_attempts;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_increment_grievance_rate_limit(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_and_increment_grievance_rate_limit(TEXT) TO anon, authenticated;
