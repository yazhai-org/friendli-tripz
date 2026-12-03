'use server';

import { createClient } from '@/lib/supabase/server';
import { CustomerProfileItem } from '@/lib/types/crm';

export async function getCustomerProfiles(): Promise<CustomerProfileItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('crm.view');

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('customer_profiles')
    .select('id, full_name, email, phone, total_trips_completed, lifetime_value, segment_tier, preferred_travel_style')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error || !data) {
    return [];
  }

  return data.map((c: any) => ({
    id: c.id,
    fullName: c.full_name,
    email: c.email || '',
    phone: c.phone || '',
    totalTripsCompleted: Number(c.total_trips_completed || 0),
    lifetimeValue: Number(c.lifetime_value || 0),
    segmentTier: c.segment_tier || 'Standard',
    preferredTravelStyle: c.preferred_travel_style || 'Flexible',
  }));
}
