'use server';

import { createClient } from '@/lib/supabase/server';
import { CustomerBookingSummary } from '@/lib/types/dashboard';

export async function getCustomerBookings(): Promise<CustomerBookingSummary[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from('bookings')
    .select(`
      id,
      booking_code,
      start_date,
      end_date,
      passenger_count,
      total_gross_amount,
      status,
      created_at,
      package_instances (
        title,
        package_releases (
          title,
          package_families (
            name,
            destinations (
              name
            )
          )
        )
      )
    `)
    .eq('created_by', user.id)
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((b: any) => {
    const inst = b.package_instances;
    const rel = inst?.package_releases;
    const fam = rel?.package_families;
    const dest = fam?.destinations;

    const gross = Number(b.total_gross_amount);
    const deposit = Math.round(gross * 0.25);

    return {
      id: b.id,
      bookingCode: b.booking_code,
      title: inst?.title || fam?.name || 'Hill Station Package',
      destinationName: dest?.name || 'Kodaikanal',
      startDate: b.start_date,
      endDate: b.end_date,
      passengerCount: b.passenger_count,
      totalGrossAmount: gross,
      depositPaid: deposit,
      balanceDue: gross - deposit,
      status: b.status,
      createdAt: b.created_at,
    };
  });
}

export async function lookupCustomerBooking(queryInput: string): Promise<
  Array<{
    id: string;
    booking_code: string;
    lead_booker_name: string;
    status: string;
    start_date: string;
    passenger_count: number;
    total_gross_amount: number;
  }>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const sanitized = queryInput.trim().replace(/[%_'"\\;]/g, '');
  if (sanitized.length < 4) {
    return [];
  }

  const { data, error } = await supabase
    .from('bookings')
    .select('id, booking_code, lead_booker_name, status, start_date, passenger_count, total_gross_amount')
    .eq('created_by', user.id)
    .or(`booking_code.eq.${sanitized},lead_booker_phone.eq.${sanitized},lead_booker_email.eq.${sanitized}`)
    .order('created_at', { ascending: false })
    .limit(10);

  if (error || !data) {
    return [];
  }

  return data;
}
