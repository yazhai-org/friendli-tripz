'use server';

import { createClient } from '@/lib/supabase/server';
import { LoyaltyAccountInfo } from '@/lib/types/loyalty';

export async function getUserLoyaltyAccount(): Promise<LoyaltyAccountInfo> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      pointsBalance: 0,
      tier: 'Bronze' as any,
      referralCode: '',
      transactions: [],
    };
  }

  const { data: account } = await supabase
    .from('loyalty_accounts')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!account) {
    return {
      pointsBalance: 0,
      tier: 'Bronze' as any,
      referralCode: `FRIENDLI-${user.id.substring(0, 6).toUpperCase()}`,
      transactions: [],
    };
  }

  return {
    pointsBalance: account.points_balance,
    tier: account.tier as any,
    referralCode: account.referral_code,
    transactions: []
  };
}
