'use server';

import { createClient } from '@/lib/supabase/server';
import { DriverPickupTask } from '@/lib/types/driver';

async function verifyDriverPortalAccess() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized: Authentication required');

  const isDriverPortal = user.app_metadata?.portal_role === 'driver';
  if (!isDriverPortal) {
    const { requirePermission } = await import('@/lib/rbac/authorize');
    await requirePermission('operations.view');
  }
  return supabase;
}

export async function getDriverPickups(): Promise<DriverPickupTask[]> {
  const supabase = await verifyDriverPortalAccess();
  const { data, error } = await supabase
    .from('pickup_manifests')
    .select('id, passenger_name, passenger_phone, pickup_location, pickup_time, boarding_status')
    .order('pickup_time', { ascending: true })
    .limit(50);

  if (error || !data) return [];

  return data.map((p: any) => ({
    id: p.id,
    bookingCode: '',
    passengerName: p.passenger_name,
    passengerPhone: p.passenger_phone || '',
    pickupLocation: p.pickup_location,
    pickupTime: p.pickup_time || '',
    destination: '',
    boardingStatus: (p.boarding_status as any) || 'pending',
  }));
}

export async function updateBoardingStatus(pickupId: string, status: 'boarded' | 'no_show'): Promise<{ success: boolean }> {
  const supabase = await verifyDriverPortalAccess();
  const { error } = await supabase
    .from('pickup_manifests')
    .update({ boarding_status: status })
    .eq('id', pickupId);
  return { success: !error };
}
