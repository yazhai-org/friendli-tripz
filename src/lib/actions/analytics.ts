'use server';

import { createClient } from '@/lib/supabase/server';
import { ExecutiveMetrics, DestinationPerformanceItem } from '@/lib/types/analytics';

export async function getExecutiveMetrics(): Promise<ExecutiveMetrics> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('analytics.view');

  const supabase = await createClient();
  const [{ data: bookings }, { count: aiSessions }] = await Promise.all([
    supabase.from('bookings').select('total_gross_amount, margin_percentage, status'),
    supabase.from('ai_copilot_logs').select('id', { count: 'exact', head: true }),
  ]);

  const rows = bookings || [];
  const totalBookings = rows.length;
  const cancelledCount = rows.filter((b: any) => b.status === 'cancelled').length;
  const totalRevenue = rows
    .filter((b: any) => b.status !== 'cancelled')
    .reduce((sum: number, b: any) => sum + Number(b.total_gross_amount || 0), 0);
  const averageMargin =
    rows.length > 0
      ? Number(
          (
            rows.reduce((sum: number, b: any) => sum + Number(b.margin_percentage || 0), 0) /
            rows.length
          ).toFixed(2)
        )
      : 0;

  return {
    totalRevenue,
    totalBookings,
    conversionRate: 0,
    cancellationRate: totalBookings > 0 ? Number(((cancelledCount / totalBookings) * 100).toFixed(2)) : 0,
    averageMargin,
    topDestination: 'Kodaikanal',
    aiPlannerSessions: aiSessions || 0,
  };
}

export async function getDestinationPerformance(): Promise<DestinationPerformanceItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('analytics.view');

  const supabase = await createClient();
  const { data: snapshots } = await supabase
    .from('bi_snapshots')
    .select('*')
    .order('snapshot_date', { ascending: false })
    .limit(10);

  if (!snapshots || snapshots.length === 0) {
    return [];
  }

  return snapshots.map((s: any) => ({
    destinationName: s.snapshot_date,
    bookingsCount: Number(s.total_bookings || 0),
    grossRevenue: Number(s.total_revenue || 0),
    averageRating: 0,
  }));
}
