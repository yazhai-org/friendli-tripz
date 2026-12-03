'use server';

import { createClient } from '@/lib/supabase/server';
import { DriverLocationPoint, PresenceSessionItem } from '@/lib/types/realtime';

export async function getLiveDriverLocations(): Promise<DriverLocationPoint[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('operations.view');

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('live_driver_locations')
    .select('*')
    .order('recorded_at', { ascending: false })
    .limit(10);

  if (error || !data) {
    return [];
  }

  return data.map((d: any) => ({
    id: d.id,
    deploymentId: d.deployment_id,
    driverName: d.driver_assignment_id || 'Assigned Driver',
    vehicleNumber: '',
    latitude: Number(d.latitude),
    longitude: Number(d.longitude),
    speedKmh: Number(d.speed_kmh),
    headingDegrees: Number(d.heading_degrees),
    recordedAt: d.recorded_at,
  }));
}

export async function getActivePresenceCount(): Promise<number> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('operations.view');

  const supabase = await createClient();

  const { count, error } = await supabase
    .from('presence_sessions')
    .select('*', { count: 'exact', head: true });

  if (error || count === null) {
    return 0;
  }

  return count;
}
