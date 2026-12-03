'use server';

import { createClient } from '@/lib/supabase/server';
import { ScheduledCronJobItem, DeadLetterQueueItem } from '@/lib/types/queue';

export async function getScheduledCronJobs(): Promise<ScheduledCronJobItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('sysadmin.view');

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('scheduled_cron_jobs')
    .select('*')
    .order('job_name', { ascending: true });

  if (error || !data) {
    return [];
  }

  return data.map((j: any) => ({
    id: j.id,
    jobName: j.job_name,
    cronExpression: j.cron_expression,
    lastExecutedAt: j.last_executed_at,
    nextRunAt: j.next_run_at,
    isActive: j.is_active,
  }));
}

export async function getDeadLetterQueue(): Promise<DeadLetterQueueItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('sysadmin.view');

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('dead_letter_queue')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error || !data) {
    return [];
  }

  return data.map((d: any) => ({
    id: d.id,
    jobType: d.job_type,
    errorStacktrace: d.error_stacktrace,
    retryCount: d.retry_count || 0,
    payloadJson: d.payload_json || {},
    createdAt: d.created_at,
  }));
}
