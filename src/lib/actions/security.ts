'use server';

import { createClient } from '@/lib/supabase/server';
import { SecurityEventItem } from '@/lib/types/security';

export async function getSecurityEvents(): Promise<SecurityEventItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('security.view');

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('security_events')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) {
    return [];
  }

  return data.map((ev: any) => ({
    id: ev.id,
    eventType: ev.event_type,
    severity: ev.severity,
    ipAddress: ev.ip_address || '',
    createdAt: ev.created_at,
  }));
}
