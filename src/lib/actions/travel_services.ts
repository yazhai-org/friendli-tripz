'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/service';

export interface TravelRecommendationFilter {
  mode?: 'bus' | 'train' | 'hotel' | 'all';
  destination?: string;
  travelDate?: string;
  passengers?: number;
  maxBudget?: number;
  durationDays?: number;
  comfortLevel?: 'standard' | 'comfortable' | 'premium';
  accessibilityRequired?: boolean;
  familyFriendly?: boolean;
}

export interface TravelRecommendationItem {
  id: string;
  mode: 'bus' | 'train' | 'hotel';
  title: string;
  providerName: string;
  cityOrRoute: string;
  availabilityType: 'live' | 'enquiry_based';
  availabilityNote: string;
  comfortNote: string;
  accessibilityNote: string;
  familyNote: string;
}

export async function getSmartTravelRecommendations(
  filters: TravelRecommendationFilter
): Promise<TravelRecommendationItem[]> {
  const supabase = createServiceRoleClient();
  const mode = filters.mode || 'all';
  const destFilter = (filters.destination || '').trim().toLowerCase();

  // Query verified & published B2B suppliers only (never unverified suppliers)
  const { data: partners } = await supabase
    .from('b2b_partners')
    .select('id, business_name, partner_type, city, service_locations, services_offered')
    .eq('verification_status', 'verified')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(30);

  const items: TravelRecommendationItem[] = [];

  for (const p of partners || []) {
    const partnerMode: 'bus' | 'train' | 'hotel' | null =
      p.partner_type === 'bus_operator'
        ? 'bus'
        : p.partner_type === 'hotel'
          ? 'hotel'
          : p.partner_type === 'travel_agent'
            ? 'train'
            : null;

    if (!partnerMode) continue;
    if (mode !== 'all' && partnerMode !== mode) continue;

    const locationsText = [p.city, ...(p.service_locations || [])].join(' ').toLowerCase();
    if (destFilter && !locationsText.includes(destFilter) && !p.services_offered.toLowerCase().includes(destFilter)) {
      continue;
    }

    items.push({
      id: p.id,
      mode: partnerMode,
      title: p.business_name,
      providerName: p.business_name,
      cityOrRoute: `${p.city}${(p.service_locations || []).length > 0 ? ` • ${p.service_locations.join(', ')}` : ''}`,
      availabilityType: 'enquiry_based',
      availabilityNote: 'Verified supplier — real-time seat/room availability and fare confirmed upon enquiry.',
      comfortNote: filters.comfortLevel ? `Matched for ${filters.comfortLevel} preference` : 'Standard verified comfort',
      accessibilityNote: filters.accessibilityRequired
        ? 'Priority accessibility check requested with operator before confirmation'
        : 'Accessible support available on request',
      familyNote: filters.familyFriendly ? 'Family-friendly coordination prioritised' : 'Suitable for individual & group travel',
    });
  }

  return items;
}

const bulkEnquirySchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required.'),
  customerPhone: z.string().trim().min(10, 'Valid 10-digit contact phone is required.'),
  customerEmail: z.string().trim().email('Invalid email address.').optional().or(z.literal('')),
  organizationOrEventName: z.string().trim().min(2, 'Organisation or event name is required.'),
  eventCategory: z.enum([
    'marriage_function',
    'family_event',
    'corporate_event',
    'school_college',
    'tour_organiser',
    'group_coordinator',
    'institution',
    'other',
  ]),
  travelDate: z.string().trim().min(4, 'Travel date is required.'),
  returnDate: z.string().trim().optional().or(z.literal('')),
  startingLocation: z.string().trim().min(2, 'Starting location is required.'),
  destination: z.string().trim().min(2, 'Destination is required.'),
  passengerCount: z.coerce.number().int().min(1, 'At least 1 passenger is required.'),
  requiresBus: z.boolean().default(false),
  busRequirements: z.string().trim().optional().or(z.literal('')),
  requiresTrain: z.boolean().default(false),
  trainRequirements: z.string().trim().optional().or(z.literal('')),
  requiresHotel: z.boolean().default(false),
  hotelRequirements: z.string().trim().optional().or(z.literal('')),
  roomsCount: z.coerce.number().int().min(0).optional(),
  specialAssistanceNeeded: z.boolean().default(false),
  specialAssistanceDetails: z.string().trim().optional().or(z.literal('')),
  additionalInstructions: z.string().trim().optional().or(z.literal('')),
});

export type BulkEnquiryInput = z.infer<typeof bulkEnquirySchema>;

export async function submitBulkTravelEnquiry(
  rawInput: BulkEnquiryInput
): Promise<{ success: boolean; reference?: string; error?: string }> {
  const parsed = bulkEnquirySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid enquiry data.' };
  }

  const data = parsed.data;
  if (!data.requiresBus && !data.requiresTrain && !data.requiresHotel) {
    return {
      success: false,
      error: 'Please select at least one requirement (Bus, Train, or Hotel rooms).',
    };
  }

  const authClient = await createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  const reference = `FT-BLK-${Math.floor(100000 + Math.random() * 900000)}`;
  const serviceClient = createServiceRoleClient();

  const { error } = await serviceClient.from('bulk_travel_enquiries').insert({
    reference,
    user_id: user?.id || null,
    customer_name: data.customerName,
    customer_phone: data.customerPhone,
    customer_email: data.customerEmail || null,
    organization_or_event_name: data.organizationOrEventName,
    event_category: data.eventCategory,
    travel_date: data.travelDate,
    return_date: data.returnDate || null,
    starting_location: data.startingLocation,
    destination: data.destination,
    passenger_count: data.passengerCount,
    requires_bus: data.requiresBus,
    bus_requirements: data.busRequirements || null,
    requires_train: data.requiresTrain,
    train_requirements: data.trainRequirements || null,
    requires_hotel: data.requiresHotel,
    hotel_requirements: data.hotelRequirements || null,
    rooms_count: data.roomsCount ?? null,
    special_assistance_needed: data.specialAssistanceNeeded,
    special_assistance_details: data.specialAssistanceDetails || null,
    additional_instructions: data.additionalInstructions || null,
    status: 'new',
  });

  if (error) {
    console.error('[submitBulkTravelEnquiry Error]', error);
    return { success: false, error: 'Unable to submit bulk enquiry right now. Please try again.' };
  }

  await serviceClient.from('admin_notifications').insert({
    recipient_id: null,
    title: 'New Bulk / Wedding Travel Enquiry',
    body: `${data.organizationOrEventName} (${data.passengerCount} passengers) requested coordination from ${data.startingLocation} to ${data.destination}.`,
    type: 'bulk_enquiry',
    link: '/admin/bulk-enquiries',
    is_read: false,
  });

  return { success: true, reference };
}

export async function getAdminBulkEnquiries() {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('enquiry.view');

  const serviceClient = createServiceRoleClient();
  const [{ data: enquiries, error }, { data: staff }] = await Promise.all([
    serviceClient.from('bulk_travel_enquiries').select('*').order('created_at', { ascending: false }),
    serviceClient
      .from('admin_profiles')
      .select('id, full_name, role')
      .eq('is_active', true)
      .eq('status', 'active')
      .order('full_name'),
  ]);

  if (error) {
    console.error('[getAdminBulkEnquiries Error]', error);
    return { enquiries: [], staff: [] };
  }

  return { enquiries: enquiries || [], staff: staff || [] };
}

export async function updateAdminBulkEnquiry(
  id: string,
  updates: { status?: string; assignedTo?: string | null; internalNotes?: string }
): Promise<{ success: boolean; error?: string }> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  const caller = await requirePermission('enquiry.update');
  if (updates.assignedTo !== undefined) {
    await requirePermission('enquiry.assign');
  }

  const serviceClient = createServiceRoleClient();
  const payload: Record<string, any> = { updated_at: new Date().toISOString() };

  const allowedStatuses = ['new', 'reviewing', 'quoted', 'assigned', 'confirmed', 'completed', 'cancelled'];
  if (updates.status && allowedStatuses.includes(updates.status)) {
    payload.status = updates.status;
  }

  if (updates.assignedTo !== undefined) {
    if (updates.assignedTo) {
      const { data: assignee } = await serviceClient
        .from('admin_profiles')
        .select('id, is_active, status')
        .eq('id', updates.assignedTo)
        .maybeSingle();
      if (!assignee || !assignee.is_active || (assignee.status && assignee.status !== 'active')) {
        return { success: false, error: 'Target assignee must be an active admin team member.' };
      }
      payload.assigned_to = updates.assignedTo;
      payload.assigned_by = caller.userId;
    } else {
      payload.assigned_to = null;
    }
  }

  if (updates.internalNotes !== undefined) {
    payload.internal_notes = updates.internalNotes;
  }

  const { error } = await serviceClient.from('bulk_travel_enquiries').update(payload).eq('id', id);
  if (error) {
    return { success: false, error: 'Failed to update bulk enquiry.' };
  }

  return { success: true };
}
