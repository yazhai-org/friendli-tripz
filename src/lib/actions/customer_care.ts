'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/service';

export interface TutorialRecord {
  id: string;
  slug: string;
  category: 'bus' | 'train' | 'hotel' | 'bulk' | 'platform' | 'supplier';
  language_code: string;
  title: string;
  summary: string;
  steps_json: string[];
  video_url?: string | null;
  subtitle_tracks_json: Array<{ language_code: string; label: string; content: string }>;
}

const DEFAULT_TUTORIALS: TutorialRecord[] = [
  {
    id: 'tut-bus-en',
    slug: 'how-to-book-a-bus',
    category: 'bus',
    language_code: 'en',
    title: 'How to Book a Bus Safely on FriendliTripz',
    summary: 'Choose verified bus operators, confirm your boarding point, and receive your Bus Checklist.',
    steps_json: [
      'Open the Bus section from the top menu.',
      'Enter destination, travel date, passenger count, and any senior/accessibility requirements.',
      'Review whether availability is Live or Enquiry-Based before submitting.',
      'Receive your confirmed boarding point, operator contact, checklist, and Travel Document.',
    ],
    video_url: null,
    subtitle_tracks_json: [
      { language_code: 'en', label: 'English Subtitles', content: 'Open Bus -> Filter by route & accessibility -> Confirm verified boarding point.' },
      { language_code: 'ta', label: 'Tamil Subtitles (தமிழ்)', content: 'பேருந்து பகுதியைத் திறந்து, வழித்தடம் மற்றும் ஏறும் இடத்தை உறுதி செய்யுங்கள்.' },
    ],
  },
  {
    id: 'tut-bus-ta',
    slug: 'how-to-book-a-bus',
    category: 'bus',
    language_code: 'ta',
    title: 'FriendliTripz-இல் பேருந்து முன்பதிவு செய்வது எப்படி?',
    summary: 'சரிபார்க்கப்பட்ட பேருந்து நிறுவனங்கள், ஏறும் இடம் மற்றும் பயண சரிபார்ப்பு பட்டியலைப் பெறுங்கள்.',
    steps_json: [
      'மேல் மெனுவில் உள்ள Bus பகுதியைத் திறக்கவும்.',
      'சேருமிடம், பயண தேதி, பயணிகள் எண்ணிக்கை மற்றும் சிறப்பு உதவிகளை உள்ளிடவும்.',
      'நேரடி இருக்கையா அல்லது விசாரணை மூலம் உறுதிப்படுத்தலா என்பதைச் சரிபார்க்கவும்.',
      'உறுதிப்படுத்தப்பட்ட ஏறும் இடம் மற்றும் பயண ஆவணத்தைப் பெறுங்கள்.',
    ],
    video_url: null,
    subtitle_tracks_json: [
      { language_code: 'ta', label: 'தமிழ்', content: 'சரிபார்க்கப்பட்ட பேருந்து விவரங்களைப் பார்த்து பாதுகாப்பாக முன்பதிவு செய்யுங்கள்.' },
      { language_code: 'en', label: 'English', content: 'Verify boarding point and operator contact before travelling.' },
    ],
  },
  {
    id: 'tut-train-en',
    slug: 'how-to-book-a-train',
    category: 'train',
    language_code: 'en',
    title: 'How to Book a Train & Use Your PNR Checklist',
    summary: 'Submit berth preferences, check verified delay alerts, and follow your Train Checklist.',
    steps_json: [
      'Visit Train in the navigation bar.',
      'Specify passenger count, lower-berth or senior preferences, and destination.',
      'Keep your PNR, coach/seat info, and valid photo ID ready in your Train Checklist.',
      'Platform numbers are shown only when verified from official rail data.',
    ],
    video_url: null,
    subtitle_tracks_json: [
      { language_code: 'en', label: 'English', content: 'Use the Train Checklist for PNR, coach, and verified platform checks.' },
    ],
  },
  {
    id: 'tut-train-ta',
    slug: 'how-to-book-a-train',
    category: 'train',
    language_code: 'ta',
    title: 'ரயில் முன்பதிவு மற்றும் PNR சரிபார்ப்பு பட்டியல் வழிகாட்டி',
    summary: 'படுக்கை விருப்பங்கள், PNR விவரங்கள் மற்றும் பயண ஆவணத்தை எளிதாகப் பயன்படுத்துங்கள்.',
    steps_json: [
      'Train பகுதிக்குச் சென்று உங்கள் பயணத் தகவல்களை உள்ளிடவும்.',
      'முதியோர் அல்லது குடும்ப இருக்கை விருப்பங்களைக் குறிப்பிடவும்.',
      'உறுதிப்படுத்தப்பட்ட பின் PNR மற்றும் அடையாள அட்டை விவரங்களை சரிபார்ப்பு பட்டியலில் குறிக்கவும்.',
    ],
    video_url: null,
    subtitle_tracks_json: [
      { language_code: 'ta', label: 'தமிழ்', content: 'உறுதிப்படுத்தப்பட்ட ரயில் நேரத்தையும் PNR விவரங்களையும் சரிபார்க்கவும்.' },
    ],
  },
  {
    id: 'tut-hotel-en',
    slug: 'how-to-book-a-hotel',
    category: 'hotel',
    language_code: 'en',
    title: 'How to Book a Verified Hotel Stay',
    summary: 'Match stays by budget, family safety, and accessibility without inflated ratings.',
    steps_json: [
      'Open Hotels and choose your destination, dates, and comfort preferences.',
      'Select accessibility or family-friendly filters if needed.',
      'Review check-in/check-out timings and download your Travel Document.',
    ],
    video_url: null,
    subtitle_tracks_json: [
      { language_code: 'en', label: 'English', content: 'Filter stays by comfort, family needs, and accessibility.' },
    ],
  },
  {
    id: 'tut-bulk-en',
    slug: 'how-to-make-a-bulk-booking',
    category: 'bulk',
    language_code: 'en',
    title: 'How to Make a Bulk or Wedding Travel Enquiry',
    summary: 'Combine buses, trains, and hotel rooms in a single group request.',
    steps_json: [
      'Open Bulk & Wedding Travel from the navigation bar.',
      'Select your event type (Wedding, Corporate, College/School, or Family Event).',
      'Specify passenger count, bus/train needs, hotel rooms, and special assistance.',
      'Our coordinator verifies real supplier capacity before sending your quote.',
    ],
    video_url: null,
    subtitle_tracks_json: [
      { language_code: 'en', label: 'English', content: 'Submit combined transport and accommodation requirements in one form.' },
    ],
  },
  {
    id: 'tut-platform-en',
    slug: 'how-to-use-friendlitripz',
    category: 'platform',
    language_code: 'en',
    title: 'How to Use the FriendliTripz Platform',
    summary: 'Track bookings, manage checklists, opt into smart reminders, and request priority care.',
    steps_json: [
      'Use Travel Assistance for checklists, notifications, priority support, and PDF documents.',
      'Manage your saved preferences and consent anytime with full control.',
      'Share honest post-journey feedback to help us keep supplier quality high.',
    ],
    video_url: null,
    subtitle_tracks_json: [
      { language_code: 'en', label: 'English', content: 'Everything you need for a calm, transparent journey.' },
    ],
  },
  {
    id: 'tut-supplier-en',
    slug: 'how-suppliers-manage-enquiries',
    category: 'supplier',
    language_code: 'en',
    title: 'How B2B Suppliers Manage Bookings & Enquiries',
    summary: 'Onboarding, verification, agreements, and responding to assigned customer requests.',
    steps_json: [
      'Submit your business profile, service locations, and agreement under B2B Partners.',
      'Wait for administrator verification before services go live.',
      'Manage assigned customer enquiries and priority assistance confirmations from your Partner Dashboard.',
    ],
    video_url: null,
    subtitle_tracks_json: [
      { language_code: 'en', label: 'English', content: 'Verified suppliers manage enquiries from the isolated B2B Partner Dashboard.' },
    ],
  },
];

export async function getPublishedTutorials(languageCode?: string): Promise<TutorialRecord[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from('travel_tutorials')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true });

    if (languageCode) {
      query = query.eq('language_code', languageCode);
    }

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return data as TutorialRecord[];
    }
  } catch {
    // Fallback to curated starter tutorials
  }

  if (languageCode) {
    const filtered = DEFAULT_TUTORIALS.filter((t) => t.language_code === languageCode);
    return filtered.length > 0 ? filtered : DEFAULT_TUTORIALS;
  }
  return DEFAULT_TUTORIALS;
}

export async function upsertAdminTutorial(input: {
  slug: string;
  category: 'bus' | 'train' | 'hotel' | 'bulk' | 'platform' | 'supplier';
  languageCode: string;
  title: string;
  summary: string;
  steps: string[];
  videoUrl?: string;
  subtitlesJson?: Array<{ language_code: string; label: string; content: string }>;
  isPublished?: boolean;
}): Promise<{ success: boolean; error?: string }> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  const caller = await requirePermission('settings.manage');

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient.from('travel_tutorials').upsert(
    {
      slug: input.slug.trim().toLowerCase(),
      category: input.category,
      language_code: input.languageCode.trim().toLowerCase(),
      title: input.title.trim(),
      summary: input.summary.trim(),
      steps_json: input.steps,
      video_url: input.videoUrl || null,
      subtitle_tracks_json: input.subtitlesJson || [],
      is_published: input.isPublished ?? true,
      created_by: caller.userId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'slug,language_code' }
  );

  if (error) {
    return { success: false, error: 'Failed to save tutorial.' };
  }
  return { success: true };
}

// ------------------------------------------------------------------------------
// Phase 6: Smart Journey Notifications & Location Consent
// ------------------------------------------------------------------------------
export async function saveNotificationPreferences(input: {
  bookingReference: string;
  notifyBookingConfirmation: boolean;
  notifyBookingReminder: boolean;
  notifyBoardingReminder: boolean;
  notifyTrainDelay: boolean;
  notifyTrafficUpdate: boolean;
  notifyHotelCheckin: boolean;
  notifyJourneyCompletion: boolean;
  notifyArrivalConfirmation: boolean;
  distanceReminderKm: number;
  locationConsentGranted: boolean;
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Please sign in to save notification preferences.' };
  }

  const km = Math.max(1, Math.min(200, Math.round(input.distanceReminderKm || 15)));
  const { error } = await supabase.from('journey_notification_preferences').upsert(
    {
      user_id: user.id,
      booking_reference: input.bookingReference.trim(),
      notify_booking_confirmation: input.notifyBookingConfirmation,
      notify_booking_reminder: input.notifyBookingReminder,
      notify_boarding_reminder: input.notifyBoardingReminder,
      notify_train_delay: input.notifyTrainDelay,
      notify_traffic_update: input.notifyTrafficUpdate,
      notify_hotel_checkin: input.notifyHotelCheckin,
      notify_journey_completion: input.notifyJourneyCompletion,
      notify_arrival_confirmation: input.notifyArrivalConfirmation,
      distance_reminder_km: km,
      location_consent_granted: input.locationConsentGranted,
      location_consent_updated_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,booking_reference' }
  );

  if (error) {
    return { success: false, error: 'Failed to save notification preferences.' };
  }
  return { success: true };
}

// ------------------------------------------------------------------------------
// Phase 7: Personalised Checklists (Bus / Train / Hotel)
// ------------------------------------------------------------------------------
export interface ChecklistItem {
  id: string;
  label: string;
  detail: string;
  completed: boolean;
  verifiedOnly?: boolean;
}

export async function saveCustomerChecklist(input: {
  bookingReference: string;
  bookingType: 'bus' | 'train' | 'hotel';
  items: ChecklistItem[];
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Please sign in to save checklist progress.' };
  }

  const { error } = await supabase.from('customer_checklists').upsert(
    {
      user_id: user.id,
      booking_reference: input.bookingReference.trim(),
      booking_type: input.bookingType,
      items_json: input.items,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,booking_reference,booking_type' }
  );

  if (error) {
    return { success: false, error: 'Failed to save checklist.' };
  }
  return { success: true };
}

// ------------------------------------------------------------------------------
// Phase 10: Customer Care Preferences, Check-ins & Returning Recognition
// ------------------------------------------------------------------------------
export async function getCustomerCareWorkspace() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      authenticated: false,
      preferences: null,
      bookingsCount: 0,
      checkins: [],
      priorityRequests: [],
    };
  }

  const [prefRes, bookingsCountRes, checkinsRes, priorityRes] = await Promise.all([
    supabase.from('customer_care_preferences').select('*').eq('user_id', user.id).maybeSingle(),
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('created_by', user.id),
    supabase.from('customer_care_checkins').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('priority_assistance_requests').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
  ]);

  return {
    authenticated: true,
    preferences: prefRes.data || null,
    bookingsCount: bookingsCountRes.count || 0,
    checkins: checkinsRes.data || [],
    priorityRequests: priorityRes.data || [],
  };
}

export async function saveCustomerCarePreferences(input: {
  consentGranted: boolean;
  preferredSeatType?: string;
  preferredBerth?: string;
  preferredHotelTier?: string;
  preferredDepartureCity?: string;
  accessibilityNotes?: string;
  giftConsentGranted?: boolean;
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Sign in required to save preferences.' };
  }

  if (!input.consentGranted) {
    return {
      success: false,
      error: 'Explicit customer consent is required before saving personal travel preferences.',
    };
  }

  const { error } = await supabase.from('customer_care_preferences').upsert(
    {
      user_id: user.id,
      consent_granted: true,
      consent_granted_at: new Date().toISOString(),
      preferred_seat_type: input.preferredSeatType || null,
      preferred_berth: input.preferredBerth || null,
      preferred_hotel_tier: input.preferredHotelTier || null,
      preferred_departure_city: input.preferredDepartureCity || null,
      accessibility_notes: input.accessibilityNotes || null,
      gift_consent_granted: Boolean(input.giftConsentGranted),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (error) {
    return { success: false, error: 'Failed to save preferences.' };
  }
  return { success: true };
}

export async function deleteCustomerCarePreferences(): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Sign in required.' };
  }

  const { error } = await supabase.from('customer_care_preferences').delete().eq('user_id', user.id);
  if (error) {
    return { success: false, error: 'Failed to delete saved preferences.' };
  }
  return { success: true };
}

export async function submitCustomerCareCheckin(input: {
  bookingReference: string;
  receivedAllInfo: boolean;
  reachedSafely: boolean;
  notes?: string;
}): Promise<{ success: boolean; supportTicketNumber?: string; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Sign in required to submit a care check-in.' };
  }

  let supportTicketId: string | null = null;
  let supportTicketNumber: string | undefined;

  if (!input.receivedAllInfo) {
    supportTicketNumber = `CARE-${Math.floor(10000 + Math.random() * 90000)}`;
    const { data: ticket } = await supabase
      .from('support_tickets')
      .insert({
        ticket_number: supportTicketNumber,
        user_id: user.id,
        subject: `Missing journey details for ${input.bookingReference}`,
        category: 'travel_assistance',
        priority: 'high',
        status: 'open',
      })
      .select('id')
      .single();

    if (ticket) {
      supportTicketId = ticket.id;
      await supabase.from('ticket_messages').insert({
        ticket_id: ticket.id,
        sender_type: 'customer',
        sender_name: user.email || 'Traveller',
        message_text: input.notes || 'Customer indicated they did not receive all required journey information.',
      });
    }
  }

  const { error } = await supabase.from('customer_care_checkins').insert({
    user_id: user.id,
    booking_reference: input.bookingReference.trim(),
    received_all_info: input.receivedAllInfo,
    reached_safely: input.reachedSafely,
    care_status: input.receivedAllInfo ? 'completed' : 'support_escalated',
    support_ticket_id: supportTicketId,
    thank_you_sent: input.reachedSafely,
    notes: input.notes || null,
  });

  if (error) {
    return { success: false, error: 'Failed to record customer care check-in.' };
  }

  return { success: true, supportTicketNumber };
}

// ------------------------------------------------------------------------------
// Phase 11: Priority Assistance Requests
// ------------------------------------------------------------------------------
export async function submitPriorityAssistanceRequest(input: {
  bookingReference: string;
  category:
    | 'senior_citizen'
    | 'pregnant_woman'
    | 'mother_with_baby'
    | 'mobility_limitation'
    | 'accessibility_assistance';
  requestedServices: string[];
  necessaryCoordinationNotes?: string;
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Sign in required to submit priority assistance.' };
  }

  if (!input.requestedServices || input.requestedServices.length === 0) {
    return { success: false, error: 'Select at least one assistance service.' };
  }

  const { error } = await supabase.from('priority_assistance_requests').insert({
    user_id: user.id,
    booking_reference: input.bookingReference.trim(),
    category: input.category,
    requested_services: input.requestedServices,
    necessary_coordination_notes: input.necessaryCoordinationNotes || null,
    supplier_acceptance_status: 'pending',
  });

  if (error) {
    return { success: false, error: 'Failed to submit priority assistance request.' };
  }

  return { success: true };
}

// ------------------------------------------------------------------------------
// Phase 12: Feedback & Quality Management
// ------------------------------------------------------------------------------
const feedbackSchema = z.object({
  bookingReference: z.string().trim().optional().or(z.literal('')),
  serviceType: z.enum(['bus', 'train', 'hotel', 'bulk', 'assistance']),
  supplierName: z.string().trim().optional().or(z.literal('')),
  bookingExperienceRating: z.coerce.number().int().min(1).max(5),
  busOperatorRating: z.coerce.number().int().min(1).max(5).optional(),
  trainAssistanceRating: z.coerce.number().int().min(1).max(5).optional(),
  hotelExperienceRating: z.coerce.number().int().min(1).max(5).optional(),
  customerSupportRating: z.coerce.number().int().min(1).max(5),
  informationAccuracyRating: z.coerce.number().int().min(1).max(5),
  overallSatisfactionRating: z.coerce.number().int().min(1).max(5),
  isComplaint: z.boolean().default(false),
  comments: z.string().trim().optional().or(z.literal('')),
  suggestions: z.string().trim().optional().or(z.literal('')),
});

export async function submitServiceFeedback(
  rawInput: z.infer<typeof feedbackSchema>
): Promise<{ success: boolean; error?: string }> {
  const parsed = feedbackSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid feedback submission.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Please sign in to submit verified journey feedback.' };
  }

  const { count: priorBookings } = await supabase
    .from('bookings')
    .select('id', { count: 'exact', head: true })
    .eq('created_by', user.id);

  const data = parsed.data;
  const { error } = await supabase.from('service_feedback').insert({
    user_id: user.id,
    booking_reference: data.bookingReference || null,
    service_type: data.serviceType,
    supplier_name: data.supplierName || null,
    booking_experience_rating: data.bookingExperienceRating,
    bus_operator_rating: data.busOperatorRating ?? null,
    train_assistance_rating: data.trainAssistanceRating ?? null,
    hotel_experience_rating: data.hotelExperienceRating ?? null,
    customer_support_rating: data.customerSupportRating,
    information_accuracy_rating: data.informationAccuracyRating,
    overall_satisfaction_rating: data.overallSatisfactionRating,
    is_complaint: data.isComplaint,
    complaint_status: 'open',
    is_repeat_customer: (priorBookings || 0) > 1,
    comments: data.comments || null,
    suggestions: data.suggestions || null,
  });

  if (error) {
    return { success: false, error: 'Failed to submit feedback.' };
  }
  return { success: true };
}

export async function getAdminQualityDashboard() {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('enquiry.view');

  const serviceClient = createServiceRoleClient();
  const { data: rows, error } = await serviceClient
    .from('service_feedback')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !rows) {
    return {
      totalResponses: 0,
      avgOverallSatisfaction: 0,
      avgInfoAccuracy: 0,
      openComplaints: 0,
      resolvedComplaints: 0,
      repeatCustomerCount: 0,
      supplierStats: [],
      feedback: [],
    };
  }

  const totalResponses = rows.length;
  const avgOverallSatisfaction =
    totalResponses > 0
      ? Number((rows.reduce((s: number, r: any) => s + r.overall_satisfaction_rating, 0) / totalResponses).toFixed(2))
      : 0;
  const avgInfoAccuracy =
    totalResponses > 0
      ? Number((rows.reduce((s: number, r: any) => s + r.information_accuracy_rating, 0) / totalResponses).toFixed(2))
      : 0;
  const openComplaints = rows.filter((r: any) => r.is_complaint && r.complaint_status !== 'resolved').length;
  const resolvedComplaints = rows.filter((r: any) => r.is_complaint && r.complaint_status === 'resolved').length;
  const repeatCustomerCount = rows.filter((r: any) => r.is_repeat_customer).length;

  const supplierMap = new Map<string, { count: number; total: number }>();
  for (const r of rows) {
    if (r.supplier_name) {
      const prev = supplierMap.get(r.supplier_name) || { count: 0, total: 0 };
      supplierMap.set(r.supplier_name, {
        count: prev.count + 1,
        total: prev.total + r.overall_satisfaction_rating,
      });
    }
  }

  const supplierStats = Array.from(supplierMap.entries()).map(([supplierName, val]) => ({
    supplierName,
    reviewsCount: val.count,
    averageRating: Number((val.total / val.count).toFixed(2)),
  }));

  return {
    totalResponses,
    avgOverallSatisfaction,
    avgInfoAccuracy,
    openComplaints,
    resolvedComplaints,
    repeatCustomerCount,
    supplierStats,
    feedback: rows,
  };
}

export async function resolveServiceComplaint(
  feedbackId: string,
  complaintStatus: 'open' | 'in_progress' | 'resolved',
  adminResolutionNotes: string
): Promise<{ success: boolean; error?: string }> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('enquiry.update');

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient
    .from('service_feedback')
    .update({
      complaint_status: complaintStatus,
      admin_resolution_notes: adminResolutionNotes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', feedbackId);

  if (error) {
    return { success: false, error: 'Failed to update complaint status.' };
  }
  return { success: true };
}
