'use server';

import { createClient } from '@/lib/supabase/server';
import { TourParticipantItem, IncidentReportValues } from '@/lib/types/tour_leader';

async function verifyTourLeaderAccess() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized: Authentication required');

  if (user.app_metadata?.portal_role !== 'tour_leader') {
    const { requirePermission } = await import('@/lib/rbac/authorize');
    await requirePermission('operations.view');
  }
  return supabase;
}

export async function getTourGroupRoster(deploymentId: string): Promise<TourParticipantItem[]> {
  const supabase = await verifyTourLeaderAccess();
  const { data: deployment } = await supabase
    .from('operational_deployments')
    .select('booking_id')
    .eq('id', deploymentId)
    .maybeSingle();

  if (!deployment?.booking_id) return [];

  const { data: passengers } = await supabase
    .from('passenger_roster')
    .select('id, first_name, last_name, dietary_preference')
    .eq('booking_id', deployment.booking_id);

  return (passengers || []).map((p: any) => ({
    id: p.id,
    name: `${p.first_name} ${p.last_name}`.trim(),
    phone: '',
    roomNumber: 'TBD',
    dietaryPreference: p.dietary_preference || 'Standard',
    attendanceStatus: 'present',
  }));
}

export async function submitIncidentReport(payload: IncidentReportValues): Promise<{ success: boolean }> {
  const supabase = await verifyTourLeaderAccess();
  const { error } = await supabase.from('incident_reports').insert({
    deployment_id: payload.deploymentId,
    reporter_name: payload.reporterName,
    incident_type: payload.incidentType,
    description: payload.description,
    action_taken: payload.actionTaken || '',
    severity: payload.severity,
  });

  return { success: !error };
}
