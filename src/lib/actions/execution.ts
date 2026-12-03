'use server';

import { createClient } from '@/lib/supabase/server';
import { LiveTripExecutionDetails } from '@/lib/types/execution';

export async function getLiveTripExecutionDetails(
  bookingId: string
): Promise<LiveTripExecutionDetails | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: booking } = await supabase
    .from('bookings')
    .select('id, booking_code, created_by')
    .eq('id', bookingId)
    .maybeSingle();

  if (!booking) {
    return null;
  }

  if (booking.created_by !== user.id) {
    const { data: adminProf } = await supabase
      .from('admin_profiles')
      .select('is_active, status')
      .eq('id', user.id)
      .maybeSingle();
    if (!adminProf || !adminProf.is_active || (adminProf.status && adminProf.status !== 'active')) {
      return null;
    }
  }

  const [{ data: deployment }, { data: vouchers }] = await Promise.all([
    supabase
      .from('operational_deployments')
      .select('id')
      .eq('booking_id', booking.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('vendor_vouchers')
      .select('id, voucher_code, service_date, redemption_status, vendors(business_name)')
      .eq('booking_id', booking.id)
      .order('service_date', { ascending: true }),
  ]);

  let driver: LiveTripExecutionDetails['driver'];
  let hotelContactName = 'Pending Allocation';
  let hotelPhone = '';

  if (deployment?.id) {
    const [{ data: driverRows }, { data: vehicleRows }, { data: hotelRows }] = await Promise.all([
      supabase
        .from('driver_assignments')
        .select('driver_name, driver_phone')
        .eq('deployment_id', deployment.id)
        .limit(1),
      supabase
        .from('vehicle_assignments')
        .select('vehicle_model, vehicle_number')
        .eq('deployment_id', deployment.id)
        .limit(1),
      supabase
        .from('hotel_allocations')
        .select('hotel_name, location')
        .eq('deployment_id', deployment.id)
        .limit(1),
    ]);

    if (driverRows && driverRows[0]) {
      driver = {
        driverName: driverRows[0].driver_name,
        phone: driverRows[0].driver_phone,
        vehicleModel: vehicleRows?.[0]?.vehicle_model || 'Assigned Tour Vehicle',
        vehicleNumber: vehicleRows?.[0]?.vehicle_number || 'Pending',
        rating: 4.9,
      };
    }

    if (hotelRows && hotelRows[0]) {
      hotelContactName = hotelRows[0].hotel_name;
      hotelPhone = hotelRows[0].location || '';
    }
  }

  return {
    bookingId: booking.id,
    bookingCode: booking.booking_code,
    currentDayIndex: 1,
    driver,
    hotelContactName,
    hotelPhone,
    emergencyContactPhone: '+91 98765 43210',
    vouchers: (vouchers || []).map((v: any) => ({
      id: v.id,
      voucherCode: v.voucher_code,
      title: `Service Voucher (${v.voucher_code})`,
      vendorName: v.vendors?.business_name || 'Partner Vendor',
      validDate: v.service_date || '',
      qrCodeUrl: '',
      isRedeemed: v.redemption_status === 'redeemed',
    })),
  };
}
