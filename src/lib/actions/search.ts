'use server';

import { createClient } from '@/lib/supabase/server';
import { UniversalSearchResultItem } from '@/lib/types/search';

export async function executeUniversalSearch(query: string): Promise<UniversalSearchResultItem[]> {
  const { requirePermission } = await import('@/lib/rbac/authorize');
  await requirePermission('dashboard.view');

  if (!query || query.trim().length < 2) return [];

  const supabase = await createClient();
  const cleanQuery = query.trim();

  // 1. Log search entry
  try {
    await supabase.from('universal_search_logs').insert({
      query_text: cleanQuery,
      results_count: 0,
      execution_time_ms: 5.0,
    });
  } catch {
    // Silent fail if table not seeded
  }

  // 2. Query destinations
  const { data: dests } = await supabase
    .from('destinations')
    .select('id, name, slug, short_description')
    .ilike('name', `%${cleanQuery}%`)
    .limit(5);

  const results: UniversalSearchResultItem[] = [];

  if (dests && dests.length > 0) {
    dests.forEach((d: any) => {
      results.push({
        id: `dest-${d.id}`,
        category: 'destination',
        title: d.name,
        subtitle: d.short_description || `Destination in Friendli catalog`,
        linkUrl: `/destinations/${d.slug}`,
        relevanceScore: 0.95,
      });
    });
  }

  return results;
}
