import React from 'react';
import { redirect } from 'next/navigation';
import { requirePermission, AuthorizationError } from '@/lib/rbac/authorize';
import { getAdminBulkEnquiries } from '@/lib/actions/travel_services';
import { BulkEnquiriesAdminClient } from '@/components/admin/BulkEnquiriesAdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminBulkEnquiriesPage() {
  try {
    await requirePermission('enquiry.view');
  } catch (err) {
    if (err instanceof AuthorizationError && err.status === 401) {
      redirect('/admin/login');
    }
    redirect('/admin/access-denied?reason=forbidden');
  }

  const { enquiries, staff } = await getAdminBulkEnquiries();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#172B4D]">Bulk &amp; Wedding Travel Enquiries</h1>
        <p className="text-xs text-[#64748B] mt-1">
          Review, assign, and coordinate combined transport &amp; accommodation enquiries.
        </p>
      </div>
      <BulkEnquiriesAdminClient initialEnquiries={enquiries} staff={staff} />
    </div>
  );
}
