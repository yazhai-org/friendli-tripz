'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/service';

const registerPartnerSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name is required.'),
  partnerType: z.enum([
    'bus_operator',
    'hotel',
    'travel_agent',
    'corporate_coordinator',
    'event_organiser',
    'verified_supplier',
  ]),
  contactPerson: z.string().trim().min(2, 'Contact person is required.'),
  phone: z.string().trim().min(10, 'Valid contact phone is required.'),
  email: z.string().trim().email('Valid business email is required.'),
  city: z.string().trim().min(2, 'Primary city is required.'),
  serviceLocations: z.string().trim().min(2, 'At least one service location is required.'),
  servicesOffered: z.string().trim().min(10, 'Describe the services you provide.'),
  gstOrRegistrationNumber: z.string().trim().optional().or(z.literal('')),
  agreementAccepted: z.literal(true, {
    message: 'You must accept the FriendliTripz Supplier Quality & Care Agreement.',
  }),
  documentUrls: z.string().trim().optional().or(z.literal('')),
});

export type RegisterB2BPartnerInput = z.infer<typeof registerPartnerSchema>;

export async function registerB2BPartner(
  rawInput: RegisterB2BPartnerInput
): Promise<{ success: boolean; error?: string }> {
  const parsed = registerPartnerSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid registration details.' };
  }

  const authClient = await createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  if (!user) {
    return { success: false, error: 'Please sign in first to register as a B2B Partner.' };
  }

  const data = parsed.data;
  const serviceLocations = data.serviceLocations
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const documentUrls = data.documentUrls
    ? data.documentUrls
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const serviceClient = createServiceRoleClient();

  const { data: existing } = await serviceClient
    .from('b2b_partners')
    .select('id, verification_status')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error: `A partner application already exists for your account (status: ${existing.verification_status}).`,
    };
  }

  const { error } = await serviceClient.from('b2b_partners').insert({
    user_id: user.id,
    business_name: data.businessName,
    partner_type: data.partnerType,
    contact_person: data.contactPerson,
    phone: data.phone,
    email: data.email,
    city: data.city,
    service_locations: serviceLocations,
    services_offered: data.servicesOffered,
    gst_or_registration_number: data.gstOrRegistrationNumber || null,
    agreement_accepted: true,
    document_urls: documentUrls,
    verification_status: 'pending_review',
    is_published: false,
  });

  if (error) {
    console.error('[registerB2BPartner Error]', error);
    return { success: false, error: 'Failed to submit partner registration.' };
  }

  await serviceClient.from('admin_notifications').insert({
    recipient_id: null,
    title: 'New B2B Partner Application',
    body: `${data.businessName} (${data.partnerType}) from ${data.city} applied for supplier verification.`,
    type: 'b2b_partner',
    link: '/admin/partners',
    is_read: false,
  });

  return { success: true };
}

export async function getMyPartnerDashboardData() {
  const authClient = await createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  if (!user) {
    return { authenticated: false, partner: null, enquiries: [] };
  }

  const { data: partner } = await authClient
    .from('b2b_partners')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!partner) {
    return { authenticated: true, partner: null, enquiries: [] };
  }

  const { data: enquiries } = await authClient
    .from('b2b_partner_enquiries')
    .select('*')
    .eq('partner_id', partner.id)
    .order('created_at', { ascending: false });

  return {
    authenticated: true,
    partner,
    enquiries: enquiries || [],
  };
}

export async function updatePartnerEnquiryStatus(
  enquiryId: string,
  status: 'acknowledged' | 'responded' | 'closed',
  partnerNotes?: string
): Promise<{ success: boolean; error?: string }> {
  const authClient = await createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  if (!user) {
    return { success: false, error: 'Authentication required.' };
  }

  const { data: partner } = await authClient
    .from('b2b_partners')
    .select('id, verification_status')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!partner || partner.verification_status !== 'verified') {
    return { success: false, error: 'Only verified partners can manage customer enquiries.' };
  }

  const { error } = await authClient
    .from('b2b_partner_enquiries')
    .update({
      status,
      partner_notes: partnerNotes || null,
    })
    .eq('id', enquiryId)
    .eq('partner_id', partner.id);

  if (error) {
    return { success: false, error: 'Failed to update partner enquiry.' };
  }

  return { success: true };
}

export async function getAdminB2BPartners() {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('operations.view');

  const serviceClient = createServiceRoleClient();
  const { data, error } = await serviceClient
    .from('b2b_partners')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[getAdminB2BPartners Error]', error);
    return [];
  }

  return data || [];
}

export async function reviewB2BPartner(
  partnerId: string,
  decision: 'under_verification' | 'verified' | 'rejected' | 'suspended',
  rejectionReason?: string
): Promise<{ success: boolean; error?: string }> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  const caller = await requirePermission('operations.manage');

  const serviceClient = createServiceRoleClient();
  const isVerified = decision === 'verified';

  const { error } = await serviceClient
    .from('b2b_partners')
    .update({
      verification_status: decision,
      is_published: isVerified,
      verified_by: isVerified ? caller.userId : null,
      verified_at: isVerified ? new Date().toISOString() : null,
      rejection_reason: decision === 'rejected' || decision === 'suspended' ? rejectionReason || null : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', partnerId);

  if (error) {
    return { success: false, error: 'Failed to update partner verification status.' };
  }

  return { success: true };
}
