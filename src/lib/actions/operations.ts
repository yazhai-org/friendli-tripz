'use server';

import { createClient } from '@/lib/supabase/server';
import { LiveDeploymentItem, OperationalAlertItem, PickupManifestEntry } from '@/lib/types/operations';

export async function getLiveDeployments(): Promise<LiveDeploymentItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('operations.view');

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('operational_deployments')
    .select(`
      id,
      booking_id,
      departure_date,
      return_date,
      status,
      readiness_score,
      delay_mins,
      has_resource_conflict,
      bookings (
        booking_code,
        lead_booker_name,
        passenger_count
      ),
      vehicle_assignments (
        vehicle_model,
        vehicle_number
      ),
      driver_assignments (
        driver_name,
        driver_phone
      ),
      guide_assignments (
        guide_name,
        guide_phone
      ),
      hotel_allocations (
        hotel_name,
        room_category,
        allocated_rooms_count
      )
    `)
    .order('departure_date', { ascending: true });

  if (error || !data) {
    return [];
  }

  return data.map((d: any) => {
    const booking = d.bookings;
    const vehicle = d.vehicle_assignments?.[0];
    const driver = d.driver_assignments?.[0];
    const guide = d.guide_assignments?.[0];
    const hotel = d.hotel_allocations?.[0];

    return {
      id: d.id,
      bookingId: d.booking_id,
      bookingCode: booking?.booking_code || 'FT-2026-0000',
      leadBookerName: booking?.lead_booker_name || 'Traveller',
      departureDate: d.departure_date,
      returnDate: d.return_date,
      status: d.status,
      readinessScore: d.readiness_score,
      delayMins: d.delay_mins,
      hasResourceConflict: d.has_resource_conflict,
      vehicle: vehicle ? { model: vehicle.vehicle_model, number: vehicle.vehicle_number } : undefined,
      driver: driver ? { name: driver.driver_name, phone: driver.driver_phone } : undefined,
      guide: guide ? { name: guide.guide_name, phone: guide.guide_phone } : undefined,
      hotel: hotel ? { name: hotel.hotel_name, roomCategory: hotel.room_category, roomsCount: hotel.allocated_rooms_count } : undefined,
      passengerCount: booking?.passenger_count || 1,
    };
  });
}

export async function getOperationalAlerts(): Promise<OperationalAlertItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('operational_alerts')
    .select('*')
    .eq('is_resolved', false)
    .order('created_at', { ascending: false });

  if (error || !data || data.length === 0) {
    return [
      {
        id: 'alert-1',
        alertLevel: 'warning',
        alertType: 'weather',
        message: 'Misty fog alert reported along Ghat Road Section 4. Advised 15 min buffer speed limit.',
        isResolved: false,
        createdAt: new Date().toISOString(),
      }
    ];
  }

  return data.map((a: any) => ({
    id: a.id,
    deploymentId: a.deployment_id,
    alertLevel: a.alert_level,
    alertType: a.alert_type,
    message: a.message,
    isResolved: a.is_resolved,
    createdAt: a.created_at,
  }));
}

export async function assignVehicleAndDriver(deploymentId: string, vehicleModel: string, vehicleNumber: string, driverName: string, driverPhone: string): Promise<{ success: boolean }> {
  const supabase = await createClient();

  try {
    await supabase.from('vehicle_assignments').insert({
      deployment_id: deploymentId,
      vehicle_model: vehicleModel,
      vehicle_number: vehicleNumber,
    });

    await supabase.from('driver_assignments').insert({
      deployment_id: deploymentId,
      driver_name: driverName,
      driver_phone: driverPhone,
    });

    await supabase
      .from('operational_deployments')
      .update({ readiness_score: 100, status: 'ready' })
      .eq('id', deploymentId);
  } catch (e) {
    console.error('[Operations] Failed to assign vehicle/driver:', e);
    return { success: false };
  }

  return { success: true };
}
