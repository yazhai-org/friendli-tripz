'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/rbac/permissions';
import { LEGAL_DOCUMENTS } from '@/lib/legal/documents';

export type ServiceConsentType = 'bus' | 'train' | 'hotel' | 'bulk' | 'wedding' | 'b2b' | 'general';

const LegalConsentInputSchema = z.object({
  mandatoryAccepted: z.boolean().refine((v) => v === true, {
    message: 'You must read and agree to the FriendliTripz Terms & Conditions and Privacy Policy.',
  }),
  marketingConsent: z.boolean().default(false),
  locationTrackingConsent: z.boolean().default(false),
  savedPreferencesConsent: z.boolean().default(false),
  specialAssistanceConsent: z.boolean().default(false),
  serviceType: z.enum(['bus', 'train', 'hotel', 'bulk', 'wedding', 'b2b', 'general']).default('general'),
  bookingId: z.string().uuid().optional().nullable(),
  enquiryId: z.string().uuid().optional().nullable(),
  policyVersion: z.string().optional().default('1.0 (Draft)'),
});

export type LegalConsentInput = z.input<typeof LegalConsentInputSchema>;

export async function recordLegalConsentAndAcceptance(input: LegalConsentInput) {
  const parsed = LegalConsentInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Mandatory legal acceptance is required.',
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = supabase;
  const nowIso = new Date().toISOString();

  const mandatoryDocs: { key: string; text: string }[] = [
    {
      key: 'terms-and-conditions',
      text: 'I have read and agree to the FriendliTripz Terms & Conditions and Privacy Policy.',
    },
    {
      key: 'privacy-policy',
      text: 'I have read and agree to the FriendliTripz Terms & Conditions and Privacy Policy.',
    },
  ];

  if (data.serviceType === 'bus') {
    mandatoryDocs.push({ key: 'bus-terms', text: 'Accepted FriendliTripz Bus Booking Terms.' });
  } else if (data.serviceType === 'train') {
    mandatoryDocs.push({ key: 'train-terms', text: 'Accepted FriendliTripz Train Booking Terms.' });
  } else if (data.serviceType === 'hotel') {
    mandatoryDocs.push({ key: 'hotel-terms', text: 'Accepted FriendliTripz Hotel Booking Terms.' });
  } else if (data.serviceType === 'bulk' || data.serviceType === 'wedding') {
    mandatoryDocs.push({
      key: 'bulk-travel-agreement',
      text: 'Accepted FriendliTripz Bulk & Wedding Travel Booking Agreement.',
    });
  }

  const acceptanceRows = mandatoryDocs.map((doc) => {
    const authoritativeDoc = LEGAL_DOCUMENTS.find((d) => d.key === doc.key);
    return {
      customer_id: user?.id ?? null,
      booking_id: data.bookingId ?? null,
      enquiry_id: data.enquiryId ?? null,
      document_key: doc.key,
      document_version: authoritativeDoc?.version ?? '1.0 (Draft)',
      accepted_at: nowIso,
      acceptance_method: 'unticked_checkbox',
      consent_text_snapshot: doc.text,
      service_type: data.serviceType,
    };
  });

  const { error: accError } = await admin.from('legal_acceptances').insert(acceptanceRows);
  if (accError) {
    return { success: false, error: 'Unable to record legal acceptance. Please try again.' };
  }

  if (user?.id) {
    const optionalConsents: {
      type: 'marketing' | 'location_tracking' | 'saved_preferences' | 'special_assistance';
      granted: boolean;
      purpose: string;
    }[] = [
      {
        type: 'marketing',
        granted: data.marketingConsent,
        purpose: 'Promotional offers and travel updates from FriendliTripz',
      },
      {
        type: 'location_tracking',
        granted: data.locationTrackingConsent,
        purpose: 'Location sharing during selected journey for distance alerts and arrival assistance',
      },
      {
        type: 'saved_preferences',
        granted: data.savedPreferencesConsent,
        purpose: 'Save selected travel preferences for future bookings',
      },
      {
        type: 'special_assistance',
        granted: data.specialAssistanceConsent,
        purpose: 'Share voluntarily provided assistance details with relevant supplier',
      },
    ];

    const consentRows = optionalConsents.map((c) => ({
      customer_id: user.id,
      consent_type: c.type,
      granted: c.granted,
      policy_version: data.policyVersion,
      granted_at: c.granted ? nowIso : null,
      withdrawn_at: c.granted ? null : nowIso,
      purpose: c.purpose,
      related_booking_id: data.bookingId ?? null,
      related_enquiry_id: data.enquiryId ?? null,
    }));

    await admin.from('customer_consents').insert(consentRows);
  }

  return { success: true };
}

export async function withdrawCustomerConsent(
  consentType: 'marketing' | 'location_tracking' | 'saved_preferences' | 'special_assistance'
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Authentication required to withdraw consent.' };
  }

  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from('customer_consents')
    .update({ granted: false, withdrawn_at: nowIso, updated_at: nowIso })
    .eq('customer_id', user.id)
    .eq('consent_type', consentType)
    .eq('granted', true);

  if (error) {
    return { success: false, error: 'Failed to withdraw consent.' };
  }

  return { success: true, withdrawnAt: nowIso };
}

const GrievanceSchema = z.object({
  complainantName: z.string().trim().min(2, 'Please enter your full name.'),
  complainantEmail: z.string().trim().email('Please enter a valid email address.'),
  complainantPhone: z.string().trim().min(8, 'Please enter a valid phone number.'),
  bookingReference: z.string().trim().optional(),
  category: z.enum([
    'booking_issue',
    'refund_delay',
    'supplier_service',
    'payment_dispute',
    'privacy_data',
    'special_assistance',
    'other',
  ]),
  subject: z.string().trim().min(4, 'Please provide a brief subject.'),
  description: z.string().trim().min(15, 'Please describe your grievance in at least 15 characters.'),
});

export async function submitGrievanceComplaint(input: z.infer<typeof GrievanceSchema>) {
  const parsed = GrievanceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid grievance submission.',
    };
  }

  const supabase = await createClient();
  const { data: allowed, error: rlError } = await supabase.rpc(
    'check_and_increment_grievance_rate_limit',
    {
      p_email: parsed.data.complainantEmail,
    }
  );

  if (rlError || allowed === false) {
    return {
      success: false,
      error: rlError
        ? 'Unable to verify submission rate limit. Please try again shortly or contact friendlitripz@gmail.com.'
        : 'Too many grievance submissions from this email. Please wait 15 minutes or contact friendlitripz@gmail.com.',
    };
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = supabase;
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  const complaintReference = `FTZ-GRV-${datePart}-${randomPart}`;

  const { error } = await admin.from('legal_complaints').insert({
    customer_id: user?.id ?? null,
    booking_reference: parsed.data.bookingReference || null,
    complaint_reference: complaintReference,
    complainant_name: parsed.data.complainantName,
    complainant_email: parsed.data.complainantEmail,
    complainant_phone: parsed.data.complainantPhone,
    category: parsed.data.category,
    subject: parsed.data.subject,
    description: parsed.data.description,
    status: 'received',
  });

  if (error) {
    return { success: false, error: 'Unable to submit grievance. Please contact support directly.' };
  }

  return {
    success: true,
    complaintReference,
  };
}

async function requireLegalAdmin(permission: Parameters<typeof hasPermission>[1]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  const { data: profile } = await supabase
    .from('admin_profiles')
    .select('role, is_active')
    .eq('user_id', user.id)
    .single();

  if (!profile || !profile.is_active || !hasPermission(profile.role as Parameters<typeof hasPermission>[0], permission)) {
    throw new Error('Forbidden');
  }

  return { user, role: profile.role as Parameters<typeof hasPermission>[0], supabase };
}

export async function getAdminLegalOverview() {
  const { supabase: admin } = await requireLegalAdmin('legal.view');

  const [acceptancesRes, complaintsRes, officerRes] = await Promise.all([
    admin
      .from('legal_acceptances')
      .select('id, customer_id, booking_id, enquiry_id, document_key, document_version, accepted_at, service_type')
      .order('accepted_at', { ascending: false })
      .limit(50),
    admin
      .from('legal_complaints')
      .select('*')
      .order('received_at', { ascending: false })
      .limit(50),
    admin
      .from('grievance_officer_settings')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    acceptances: acceptancesRes.data ?? [],
    complaints: complaintsRes.data ?? [],
    officer: officerRes.data ?? null,
  };
}

const OfficerSettingsSchema = z.object({
  officerName: z.string().trim().min(2, 'Officer name is required.'),
  designation: z.string().trim().min(2, 'Designation is required.'),
  email: z.string().trim().email('Valid email is required.'),
  phone: z.string().trim().min(8, 'Valid phone number is required.'),
  isActive: z.boolean(),
});

export async function updateGrievanceOfficerSettings(input: z.infer<typeof OfficerSettingsSchema>) {
  const { user, supabase: admin } = await requireLegalAdmin('legal.update');
  const parsed = OfficerSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid officer details.' };
  }

  const { error } = await admin.from('grievance_officer_settings').insert({
    officer_name: parsed.data.officerName,
    designation: parsed.data.designation,
    email: parsed.data.email,
    phone: parsed.data.phone,
    is_active: parsed.data.isActive,
    updated_by: user.id,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return { success: false, error: 'Failed to save Grievance Officer settings.' };
  }

  return { success: true };
}

export async function updateComplaintStatus(
  complaintId: string,
  status: 'received' | 'acknowledged' | 'under_review' | 'awaiting_supplier' | 'resolved' | 'closed',
  resolutionNotes?: string
) {
  const { supabase: admin } = await requireLegalAdmin('legal.grievance.manage');

  const updatePayload: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };

  if (status === 'acknowledged') {
    updatePayload.acknowledged_at = new Date().toISOString();
  }
  if (status === 'resolved' || status === 'closed') {
    updatePayload.resolved_at = new Date().toISOString();
  }
  if (resolutionNotes !== undefined) {
    updatePayload.resolution_notes = resolutionNotes;
  }

  const { error } = await admin
    .from('legal_complaints')
    .update(updatePayload)
    .eq('id', complaintId);

  if (error) {
    return { success: false, error: 'Failed to update complaint status.' };
  }

  return { success: true };
}
