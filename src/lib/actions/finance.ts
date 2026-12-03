'use server';

import { createClient } from '@/lib/supabase/server';
import { LedgerEntryItem, FinanceSummaryMetrics } from '@/lib/types/finance';

export async function getFinanceMetrics(): Promise<FinanceSummaryMetrics> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('finance.view');

  const supabase = await createClient();
  const [{ data: bookings }, { data: obligations }] = await Promise.all([
    supabase.from('bookings').select('total_gross_amount, total_tax_amount, total_net_cost, margin_amount, status'),
    supabase.from('settlement_obligations').select('net_payable, tax_deduction, status'),
  ]);

  const activeBookings = (bookings || []).filter((b: any) => b.status !== 'cancelled');
  const totalRevenue = activeBookings.reduce((sum: number, b: any) => sum + Number(b.total_gross_amount || 0), 0);
  const totalNetCost = activeBookings.reduce((sum: number, b: any) => sum + Number(b.total_net_cost || 0), 0);
  const grossMargin = activeBookings.reduce((sum: number, b: any) => sum + Number(b.margin_amount || 0), 0);
  const gstCollected = activeBookings.reduce((sum: number, b: any) => sum + Number(b.total_tax_amount || 0), 0);
  const vendorPayables = (obligations || [])
    .filter((o: any) => o.status !== 'paid')
    .reduce((sum: number, o: any) => sum + Number(o.net_payable || 0), 0);
  const tdsDeducted = (obligations || []).reduce((sum: number, o: any) => sum + Number(o.tax_deduction || 0), 0);

  return {
    totalRevenue,
    totalNetCost,
    grossMargin,
    marginPercentage: totalRevenue > 0 ? Number(((grossMargin / totalRevenue) * 100).toFixed(2)) : 0,
    customerReceivables: 0,
    vendorPayables,
    gstCollected,
    tdsDeducted,
  };
}

export async function getLedgerEntries(): Promise<LedgerEntryItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('finance.view');

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('financial_ledger_entries')
    .select(`
      id,
      transaction_ref,
      debit_account,
      credit_account,
      amount,
      entry_type,
      created_at,
      bookings (
        booking_code
      )
    `)
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((entry: any) => ({
    id: entry.id,
    entryCode: entry.transaction_ref,
    bookingCode: entry.bookings?.booking_code || 'FT-2026',
    accountType: entry.entry_type,
    debitAmount: Number(entry.amount),
    creditAmount: 0,
    description: `Ledger entry [${entry.debit_account} -> ${entry.credit_account}]`,
    createdAt: entry.created_at,
  }));
}
