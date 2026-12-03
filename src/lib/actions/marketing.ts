'use server';

import { createClient } from '@/lib/supabase/server';
import { MarketingCampaignItem } from '@/lib/types/marketing';

export async function getMarketingCampaigns(): Promise<MarketingCampaignItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('marketing.manage');

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('marketing_campaigns')
    .select('id, campaign_name, channel, target_segment, sent_count, conversion_count, status, created_at')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((c: any) => ({
    id: c.id,
    campaignName: c.campaign_name,
    channel: c.channel,
    targetSegment: c.target_segment,
    sentCount: Number(c.sent_count || 0),
    conversionCount: Number(c.conversion_count || 0),
    status: c.status,
    createdAt: c.created_at,
  }));
}
