'use server';

import { createClient } from '@/lib/supabase/server';
import { HotelArrivalItem } from '@/lib/types/hotel';

export async function getUpcomingHotelArrivals(): Promise<HotelArrivalItem[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized: Authentication required');

  if (user.app_metadata?.portal_role !== 'hotel') {
    const { requirePermission } = await import('@/lib/rbac/authorize');
    await requirePermission('operations.view');
  }

  const { data, error } = await supabase
    .from('hotel_allocations')
    .select('id, hotel_name, room_category, allocated_rooms_count, check_in_date, check_out_date, voucher_status')
    .order('check_in_date', { ascending: true })
    .limit(50);

  if (error || !data) return [];

  return data.map((h: any) => ({
    id: h.id,
    bookingCode: '',
    leadGuestName: h.hotel_name,
    roomCategory: h.room_category || '',
    roomsCount: Number(h.allocated_rooms_count || 1),
    checkInDate: h.check_in_date || '',
    checkOutDate: h.check_out_date || '',
    mealPlan: '',
    specialRequests: '',
    checkInStatus: h.voucher_status || 'pending',
  }));
}
