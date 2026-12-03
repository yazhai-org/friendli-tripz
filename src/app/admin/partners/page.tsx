import React from 'react';
import { redirect } from 'next/navigation';
import { requirePermission, AuthorizationError } from '@/lib/rbac/authorize';
import { getAdminB2BPartners } from '@/lib/actions/b2b_partners';
import { PartnersAdminClient } from '@/components/admin/PartnersAdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPartnersPage() {
  try {
    await requirePermission('operations.view');
  } catch (err) {
    if (err instanceof AuthorizationError && err.status === 401) {
      redirect('/admin/login');
    }
    redirect('/admin/access-denied?reason=forbidden');
  }

  const partners = await getAdminB2BPartners();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#172B4D]">B2B Partner Verification</h1>
        <p className="text-xs text-[#64748B] mt-1">
          Verify bus operators, hotels, travel agents, and event organisers before their services can publish.
        </p>
      </div>
      <PartnersAdminClient initialPartners={partners} />
    </div>
  );
}
