import { NextResponse } from 'next/server';
import { requirePermission, AuthorizationError } from '@/lib/rbac/authorize';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    await requirePermission('booking.view');
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code')?.trim();

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('bookings')
    .select(
      'id, booking_code, lead_booker_name, status, passenger_count, total_gross_amount, currency, start_date, end_date, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(50);

  if (code) {
    query = query.eq('booking_code', code);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[Bookings v1 API Error]', error);
    return NextResponse.json({ success: false, error: 'Failed to load bookings.' }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    data: code ? data?.[0] || null : data || [],
  });
}
