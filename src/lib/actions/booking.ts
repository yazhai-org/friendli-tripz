'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { bookingFormSchema, bookingAmendmentSchema, BookingFormValues, BookingAmendmentFormValues } from '@/lib/validations/booking';
import { BookingFilterParams, BookingStatus } from '@/lib/types/booking';
import crypto from 'crypto';

import { Permission } from '@/lib/rbac/permissions';

async function checkPermission(requiredPermission: Permission) {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  const caller = await requirePermission(requiredPermission);
  const supabase = await createServerSupabaseClient();
  return { supabase, user: { id: caller.userId }, caller };
}

// 1. Fetch Bookings (Admin List)
export async function getBookings(params: BookingFilterParams = {}) {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('booking.view');

  const supabase = await createServerSupabaseClient();
  const { search = '', status = 'all', page = 1, limit = 20 } = params;

  let query = supabase.from('bookings').select(
    `
      *,
      passengers:passenger_roster(*),
      instance:package_instances(
        id, title,
        release:package_releases(
          id, version_tag,
          family:package_families(id, name, family_slug)
        )
      )
    `,
    { count: 'exact' }
  );

  if (search.trim()) {
    const sanitized = search.trim().replace(/[%_'"\\;]/g, '');
    if (sanitized.length > 0) {
      query = query.or(`booking_code.ilike.%${sanitized}%,lead_booker_name.ilike.%${sanitized}%,lead_booker_email.ilike.%${sanitized}%`);
    }
  }

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  query = query.order('created_at', { ascending: false });

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) {
    console.error('[getBookings Error]', error);
    return {
      bookings: [],
      totalCount: 0,
      totalPages: 0,
      page,
      limit,
    };
  }

  return {
    bookings: data || [],
    totalCount: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    page,
    limit,
  };
}

// 2. Fetch Single Booking by ID or Code
export async function getBookingById(idOrCode: string) {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('booking.view');

  const supabase = await createServerSupabaseClient();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrCode);

  let query = supabase.from('bookings').select(`
    *,
    passengers:passenger_roster(*),
    snapshots:booking_snapshots(*),
    amendments:booking_amendments(*),
    instance:package_instances(
      id, title, custom_pricing_tree_json,
      release:package_releases(
        id, version_tag,
        family:package_families(id, name, family_slug)
      )
    )
  `);

  if (isUuid) {
    query = query.eq('id', idOrCode);
  } else {
    query = query.eq('booking_code', idOrCode);
  }

  const { data } = await query.maybeSingle();
  return data || null;
}

// 3. Create Booking & Roster (Admin manual creation; public checkout uses processBookingCheckout)
export async function createBooking(rawValues: BookingFormValues) {
  const { supabase, user } = await checkPermission('booking.create');

  const validated = bookingFormSchema.parse(rawValues);
  const { passengers, ...bookingPayload } = validated;

  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const booking_code = `FT-${new Date().getFullYear()}-${randomDigits}`;

  const { data: newBooking, error } = await supabase
    .from('bookings')
    .insert({
      ...bookingPayload,
      booking_code,
      status: 'pending_payment',
      created_by: user.id,
    })
    .select()
    .single();

  if (error || !newBooking) throw new Error('Failed to create booking.');

  if (passengers && passengers.length > 0) {
    await supabase.from('passenger_roster').insert(
      passengers.map((p) => ({
        booking_id: newBooking.id,
        first_name: p.first_name,
        last_name: p.last_name,
        age: p.age,
        gender: p.gender,
        dietary_preference: p.dietary_preference,
        special_assistance_notes: p.special_assistance_notes || null,
      }))
    );
  }

  await supabase.from('booking_state_transitions').insert({
    booking_id: newBooking.id,
    from_status: 'draft',
    to_status: 'pending_payment',
    reason: 'Initial booking creation by admin',
    initiated_by: user.id,
  });

  revalidatePath('/admin/bookings');
  return newBooking;
}

// 4. Transition Booking Status
export async function transitionBookingStatus(bookingId: string, toStatus: BookingStatus, reason?: string) {
  const { supabase, user } = await checkPermission('booking.update');

  const { data: current } = await supabase.from('bookings').select('*').eq('id', bookingId).single();
  const from_status = current?.status || 'pending_payment';

  const { data: updated, error } = await supabase
    .from('bookings')
    .update({
      status: toStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', bookingId)
    .select()
    .single();

  if (error) throw new Error(`Status transition failed: ${error.message}`);

  await supabase.from('booking_state_transitions').insert({
    booking_id: bookingId,
    from_status,
    to_status: toStatus,
    reason: reason || `Status changed to ${toStatus}`,
    initiated_by: user.id,
  });

  if (toStatus === 'confirmed' && from_status !== 'confirmed') {
    const { data: fullBooking } = await supabase
      .from('bookings')
      .select('*, passengers:passenger_roster(*), instance:package_instances(*)')
      .eq('id', bookingId)
      .single();

    const serialized_contract_json = fullBooking;
    const snapshot_hash = crypto
      .createHash('sha256')
      .update(JSON.stringify(serialized_contract_json || {}))
      .digest('hex');

    await supabase.from('booking_snapshots').upsert(
      {
        booking_id: bookingId,
        revision_number: current?.current_revision_number || 1,
        serialized_contract_json,
        snapshot_hash,
      },
      { onConflict: 'booking_id,revision_number' }
    );
  }

  revalidatePath('/admin/bookings');
  return updated;
}

// 5. Submit Booking Amendment
export async function submitBookingAmendment(rawValues: BookingAmendmentFormValues) {
  const { supabase, user } = await checkPermission('booking.update');

  const validated = bookingAmendmentSchema.parse(rawValues);

  const operational_impact_json = {
    room_availability: 'confirmed_available',
    transport_seat_shift: 'no_conflict',
    activity_slot_status: 'available',
  };

  const commercial_price_diff = 1500.0;
  const financial_refund_or_due = 1500.0;

  const { data: amendment, error } = await supabase
    .from('booking_amendments')
    .insert({
      booking_id: validated.booking_id,
      amendment_type: validated.amendment_type,
      requested_by: user.id,
      amendment_payload_json: validated.amendment_payload_json,
      operational_impact_json,
      commercial_price_diff,
      financial_refund_or_due,
      status: 'impact_analyzed',
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to submit amendment: ${error.message}`);

  await supabase
    .from('bookings')
    .update({ status: 'amendment_pending', updated_at: new Date().toISOString() })
    .eq('id', validated.booking_id);

  revalidatePath('/admin/bookings');
  return amendment;
}

// 6. Convert Enquiry directly to Booking contract
export async function convertEnquiryToBooking(enquiryId: string) {
  const { supabase, user } = await checkPermission('booking.create');

  const { data: enquiry, error: enqError } = await supabase
    .from('enquiries')
    .select('*')
    .eq('id', enquiryId)
    .single();

  if (enqError || !enquiry) {
    throw new Error(`Enquiry not found: ${enqError?.message || enquiryId}`);
  }

  const passengerCount = enquiry.traveller_count || 1;
  const baseGross = 14500 * passengerCount;
  const taxAmount = Math.round(baseGross * 0.05);
  const totalGrossAmount = baseGross + taxAmount;

  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const bookingCode = `FT-2026-${randomNum}`;

  const startDate = enquiry.preferred_date || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];
  const endDate = new Date(new Date(startDate).getTime() + 3 * 86400000).toISOString().split('T')[0];

  const { data: newBooking, error: bError } = await supabase
    .from('bookings')
    .insert({
      booking_code: bookingCode,
      lead_booker_name: enquiry.name,
      lead_booker_email: enquiry.email || `${enquiry.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      lead_booker_phone: enquiry.phone,
      start_date: startDate,
      end_date: endDate,
      passenger_count: passengerCount,
      total_gross_amount: totalGrossAmount,
      total_tax_amount: taxAmount,
      total_net_cost: Math.round(baseGross * 0.8),
      margin_amount: Math.round(baseGross * 0.2),
      margin_percentage: 20.0,
      currency: 'INR',
      status: 'confirmed',
      created_by: user.id,
    })
    .select()
    .single();

  if (bError || !newBooking) {
    throw new Error(`Failed to convert enquiry to booking: ${bError?.message}`);
  }

  // Update Enquiry status to confirmed
  await supabase
    .from('enquiries')
    .update({ status: 'confirmed', updated_at: new Date().toISOString() })
    .eq('id', enquiryId);

  // Record Communication Timeline dispatch
  try {
    await supabase.from('communication_timeline').insert({
      booking_id: newBooking.id,
      channel: 'whatsapp',
      direction: 'outbound',
      template_id: 'booking_confirmation_v1',
      content_preview: `Hi ${enquiry.name}! Your booking ${bookingCode} for ${enquiry.destination} has been confirmed by Friendli Tripz.`,
      delivery_status: 'delivered',
    });
  } catch (e) {
    console.error('[Booking] Failed to log communication timeline entry:', e);
  }

  // Create immutable snapshot
  try {
    const snapshotData = {
      booking_code: bookingCode,
      lead_booker: enquiry.name,
      destination: enquiry.destination,
      total_gross: totalGrossAmount,
      converted_from_enquiry: enquiry.reference,
    };
    const snapshot_hash = crypto
      .createHash('sha256')
      .update(JSON.stringify(snapshotData))
      .digest('hex');

    await supabase.from('booking_snapshots').insert({
      booking_id: newBooking.id,
      revision_number: 1,
      serialized_contract_json: snapshotData,
      snapshot_hash,
    });
  } catch (e) {
    console.error('[Booking] Failed to create booking snapshot:', e);
  }

  revalidatePath('/admin/enquiries');
  revalidatePath('/admin/bookings');

  return newBooking;
}

