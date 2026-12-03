'use server';

import { createClient } from '@/lib/supabase/server';
import { AuditLogEntry, SystemHealthMetrics } from '@/lib/types/sysadmin';

export async function getSystemHealthMetrics(): Promise<SystemHealthMetrics> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('sysadmin.view');

  const supabase = await createClient();
  const start = Date.now();
  const [{ count: activeSessionsCount }, { count: failedJobs }] = await Promise.all([
    supabase.from('presence_sessions').select('id', { count: 'exact', head: true }),
    supabase.from('dead_letter_queue').select('id', { count: 'exact', head: true }).is('resolved_at', null),
  ]);

  return {
    databaseLatencyMs: Date.now() - start,
    activeSessionsCount: activeSessionsCount || 0,
    storageUsageMb: 0,
    queueStatus: (failedJobs || 0) > 0 ? 'degraded' : 'healthy',
  };
}

export async function getAuditLogs(): Promise<AuditLogEntry[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('audit.view');

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('system_audit_logs')
    .select('id, actor_name, action_type, target_resource, ip_address, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) {
    return [];
  }

  return data.map((log: any) => ({
    id: log.id,
    actorName: log.actor_name || 'System',
    actionType: log.action_type,
    targetResource: log.target_resource || '',
    ipAddress: log.ip_address || '',
    createdAt: log.created_at,
  }));
}
