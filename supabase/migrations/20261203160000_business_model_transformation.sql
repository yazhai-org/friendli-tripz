-- ==============================================================================
-- FriendliTripz Business Model Transformation Migration
-- Created: 2026-12-03
-- Scope:
--   * Bulk & Wedding Travel Enquiries (Phase 3)
--   * B2B Partner Platform & Verification (Phase 4)
--   * Multi-Language Tutorials & Subtitles (Phase 5)
--   * Smart Journey Notifications & Location Consent (Phase 6)
--   * Personalised Customer Checklists (Phase 7)
--   * Customer Care Preferences, Check-ins & Priority Assistance (Phases 10-11)
--   * Service Feedback & Supplier Quality Management (Phase 12)
-- Security:
--   * Preserves all Phase 4 RLS policies and helper functions.
--   * Does NOT delete or alter existing package tables.
--   * Every new table has RLS enabled with strict least-privilege policies.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Bulk & Wedding Travel Enquiries (Phase 3)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bulk_travel_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  organization_or_event_name text NOT NULL,
  event_category text NOT NULL CHECK (
    event_category IN (
      'marriage_function',
      'family_event',
      'corporate_event',
      'school_college',
      'tour_organiser',
      'group_coordinator',
      'institution',
      'other'
    )
  ),
  travel_date date NOT NULL,
  return_date date,
  starting_location text NOT NULL,
  destination text NOT NULL,
  passenger_count integer NOT NULL CHECK (passenger_count >= 1),
  requires_bus boolean NOT NULL DEFAULT false,
  bus_requirements text,
  requires_train boolean NOT NULL DEFAULT false,
  train_requirements text,
  requires_hotel boolean NOT NULL DEFAULT false,
  hotel_requirements text,
  rooms_count integer CHECK (rooms_count IS NULL OR rooms_count >= 0),
  special_assistance_needed boolean NOT NULL DEFAULT false,
  special_assistance_details text,
  additional_instructions text,
  status text NOT NULL DEFAULT 'new' CHECK (
    status IN ('new', 'reviewing', 'quoted', 'assigned', 'confirmed', 'completed', 'cancelled')
  ),
  assigned_to uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  assigned_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  internal_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bulk_travel_enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bulk_travel_enquiries_public_insert"
  ON public.bulk_travel_enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND assigned_to IS NULL
    AND assigned_by IS NULL
    AND internal_notes IS NULL
    AND length(trim(customer_name)) > 0
    AND length(trim(customer_phone)) > 0
    AND length(trim(organization_or_event_name)) > 0
  );

CREATE POLICY "bulk_travel_enquiries_select_own_or_admin"
  ON public.bulk_travel_enquiries
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "bulk_travel_enquiries_update_admin"
  ON public.bulk_travel_enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_active_admin((select auth.uid())))
  WITH CHECK (public.is_active_admin((select auth.uid())));

CREATE POLICY "bulk_travel_enquiries_delete_owner_admin"
  ON public.bulk_travel_enquiries
  FOR DELETE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- ------------------------------------------------------------------------------
-- 2. B2B Partner Platform & Supplier Verification (Phase 4)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.b2b_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  partner_type text NOT NULL CHECK (
    partner_type IN (
      'bus_operator',
      'hotel',
      'travel_agent',
      'corporate_coordinator',
      'event_organiser',
      'verified_supplier'
    )
  ),
  contact_person text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  city text NOT NULL,
  service_locations text[] NOT NULL DEFAULT '{}',
  services_offered text NOT NULL,
  gst_or_registration_number text,
  agreement_accepted boolean NOT NULL DEFAULT false,
  document_urls text[] NOT NULL DEFAULT '{}',
  verification_status text NOT NULL DEFAULT 'pending_review' CHECK (
    verification_status IN ('pending_review', 'under_verification', 'verified', 'rejected', 'suspended')
  ),
  verified_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  verified_at timestamptz,
  rejection_reason text,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT b2b_partners_publish_requires_verified CHECK (
    is_published = false OR verification_status = 'verified'
  )
);

ALTER TABLE public.b2b_partners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "b2b_partners_select_own_or_admin"
  ON public.b2b_partners
  FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid())
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "b2b_partners_insert_authenticated"
  ON public.b2b_partners
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND verification_status = 'pending_review'
    AND is_published = false
    AND verified_by IS NULL
    AND verified_at IS NULL
  );

-- Partners can update profile fields, but NEVER self-verify or publish
CREATE POLICY "b2b_partners_update_own_unverified_fields"
  ON public.b2b_partners
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (
    user_id = (select auth.uid())
    AND verification_status IN ('pending_review', 'under_verification')
    AND is_published = false
    AND verified_by IS NULL
    AND verified_at IS NULL
  );

CREATE POLICY "b2b_partners_admin_manage"
  ON public.b2b_partners
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'operations']));

CREATE TABLE IF NOT EXISTS public.b2b_partner_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.b2b_partners(id) ON DELETE CASCADE,
  sender_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_contact text NOT NULL,
  service_type text NOT NULL,
  travel_date date,
  requirements text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'acknowledged', 'responded', 'closed')),
  partner_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.b2b_partner_enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "b2b_partner_enquiries_select_partner_or_admin"
  ON public.b2b_partner_enquiries
  FOR SELECT
  TO authenticated
  USING (
    sender_user_id = (select auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.b2b_partners p
      WHERE p.id = partner_id AND p.user_id = (select auth.uid())
    )
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "b2b_partner_enquiries_insert_admin_or_auth"
  ON public.b2b_partner_enquiries
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (sender_user_id = (select auth.uid()) AND status = 'new')
    OR public.is_active_admin((select auth.uid()))
  );

CREATE POLICY "b2b_partner_enquiries_update_partner_or_admin"
  ON public.b2b_partner_enquiries
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.b2b_partners p
      WHERE p.id = partner_id AND p.user_id = (select auth.uid()) AND p.verification_status = 'verified'
    )
    OR public.is_active_admin((select auth.uid()))
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.b2b_partners p
      WHERE p.id = partner_id AND p.user_id = (select auth.uid()) AND p.verification_status = 'verified'
    )
    OR public.is_active_admin((select auth.uid()))
  );

-- ------------------------------------------------------------------------------
-- 3. Travel Guides & Multi-Language Tutorials (Phase 5)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.travel_tutorials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  category text NOT NULL CHECK (category IN ('bus', 'train', 'hotel', 'bulk', 'platform', 'supplier')),
  language_code text NOT NULL DEFAULT 'en',
  title text NOT NULL,
  summary text NOT NULL,
  steps_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  video_url text,
  subtitle_tracks_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (slug, language_code)
);

ALTER TABLE public.travel_tutorials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "travel_tutorials_public_select"
  ON public.travel_tutorials
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "travel_tutorials_admin_all"
  ON public.travel_tutorials
  FOR ALL
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin']));

-- ------------------------------------------------------------------------------
-- 4. Smart Journey Notifications & Location Consent (Phase 6)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.journey_notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_reference text NOT NULL,
  notify_booking_confirmation boolean NOT NULL DEFAULT true,
  notify_booking_reminder boolean NOT NULL DEFAULT true,
  notify_boarding_reminder boolean NOT NULL DEFAULT true,
  notify_train_delay boolean NOT NULL DEFAULT true,
  notify_traffic_update boolean NOT NULL DEFAULT true,
  notify_hotel_checkin boolean NOT NULL DEFAULT true,
  notify_journey_completion boolean NOT NULL DEFAULT true,
  notify_arrival_confirmation boolean NOT NULL DEFAULT true,
  distance_reminder_km integer NOT NULL DEFAULT 15 CHECK (distance_reminder_km BETWEEN 1 AND 200),
  location_consent_granted boolean NOT NULL DEFAULT false,
  location_consent_updated_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, booking_reference)
);

ALTER TABLE public.journey_notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "journey_notification_preferences_own_or_admin"
  ON public.journey_notification_preferences
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

CREATE TABLE IF NOT EXISTS public.journey_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_reference text NOT NULL,
  notification_type text NOT NULL CHECK (
    notification_type IN (
      'booking_confirmation',
      'booking_reminder',
      'boarding_reminder',
      'train_delay',
      'traffic_update',
      'hotel_checkin',
      'journey_completion',
      'arrival_confirmation',
      'distance_reminder'
    )
  ),
  title text NOT NULL,
  message text NOT NULL,
  is_verified_live_data boolean NOT NULL DEFAULT false,
  data_source text,
  is_read boolean NOT NULL DEFAULT false,
  scheduled_for timestamptz,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.journey_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "journey_notifications_select_own_or_admin"
  ON public.journey_notifications
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

CREATE POLICY "journey_notifications_update_own_or_admin"
  ON public.journey_notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

CREATE POLICY "journey_notifications_insert_admin"
  ON public.journey_notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin((select auth.uid())));

-- ------------------------------------------------------------------------------
-- 5. Personalised Customer Checklists (Phase 7)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_reference text NOT NULL,
  booking_type text NOT NULL CHECK (booking_type IN ('bus', 'train', 'hotel')),
  items_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, booking_reference, booking_type)
);

ALTER TABLE public.customer_checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "customer_checklists_own_or_admin"
  ON public.customer_checklists
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

-- ------------------------------------------------------------------------------
-- 6. Customer Care Preferences, Check-ins & Priority Assistance (Phases 10-11)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_care_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  consent_granted boolean NOT NULL DEFAULT false,
  consent_granted_at timestamptz,
  preferred_seat_type text,
  preferred_berth text,
  preferred_hotel_tier text,
  preferred_departure_city text,
  accessibility_notes text,
  gift_consent_granted boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.customer_care_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "customer_care_preferences_own_or_admin"
  ON public.customer_care_preferences
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

CREATE TABLE IF NOT EXISTS public.customer_care_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_reference text NOT NULL,
  received_all_info boolean,
  reached_safely boolean,
  care_status text NOT NULL DEFAULT 'open' CHECK (care_status IN ('open', 'support_escalated', 'completed')),
  support_ticket_id uuid,
  thank_you_sent boolean NOT NULL DEFAULT false,
  gift_offered text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.customer_care_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "customer_care_checkins_own_or_admin"
  ON public.customer_care_checkins
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())))
  WITH CHECK (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

CREATE TABLE IF NOT EXISTS public.priority_assistance_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_reference text NOT NULL,
  category text NOT NULL CHECK (
    category IN (
      'senior_citizen',
      'pregnant_woman',
      'mother_with_baby',
      'mobility_limitation',
      'accessibility_assistance'
    )
  ),
  requested_services text[] NOT NULL DEFAULT '{}',
  necessary_coordination_notes text,
  supplier_acceptance_status text NOT NULL DEFAULT 'pending' CHECK (
    supplier_acceptance_status IN ('pending', 'coordinating', 'accepted')
  ),
  accepted_by_supplier_name text,
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.priority_assistance_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "priority_assistance_select_own_or_admin"
  ON public.priority_assistance_requests
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

CREATE POLICY "priority_assistance_insert_own"
  ON public.priority_assistance_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND supplier_acceptance_status = 'pending'
    AND accepted_by_supplier_name IS NULL
    AND accepted_at IS NULL
  );

CREATE POLICY "priority_assistance_update_admin"
  ON public.priority_assistance_requests
  FOR UPDATE
  TO authenticated
  USING (public.is_active_admin((select auth.uid())))
  WITH CHECK (public.is_active_admin((select auth.uid())));

-- ------------------------------------------------------------------------------
-- 7. Service Feedback & Quality Management (Phase 12)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.service_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_reference text,
  service_type text NOT NULL CHECK (service_type IN ('bus', 'train', 'hotel', 'bulk', 'assistance')),
  supplier_name text,
  booking_experience_rating integer NOT NULL CHECK (booking_experience_rating BETWEEN 1 AND 5),
  bus_operator_rating integer CHECK (bus_operator_rating IS NULL OR bus_operator_rating BETWEEN 1 AND 5),
  train_assistance_rating integer CHECK (train_assistance_rating IS NULL OR train_assistance_rating BETWEEN 1 AND 5),
  hotel_experience_rating integer CHECK (hotel_experience_rating IS NULL OR hotel_experience_rating BETWEEN 1 AND 5),
  customer_support_rating integer NOT NULL CHECK (customer_support_rating BETWEEN 1 AND 5),
  information_accuracy_rating integer NOT NULL CHECK (information_accuracy_rating BETWEEN 1 AND 5),
  overall_satisfaction_rating integer NOT NULL CHECK (overall_satisfaction_rating BETWEEN 1 AND 5),
  is_complaint boolean NOT NULL DEFAULT false,
  complaint_status text NOT NULL DEFAULT 'open' CHECK (complaint_status IN ('open', 'in_progress', 'resolved')),
  is_repeat_customer boolean NOT NULL DEFAULT false,
  comments text,
  suggestions text,
  admin_resolution_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.service_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service_feedback_select_own_or_admin"
  ON public.service_feedback
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()) OR public.is_active_admin((select auth.uid())));

CREATE POLICY "service_feedback_insert_authenticated"
  ON public.service_feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND complaint_status = 'open'
    AND admin_resolution_notes IS NULL
  );

CREATE POLICY "service_feedback_update_admin"
  ON public.service_feedback
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'support']))
  WITH CHECK (public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin', 'support']));
