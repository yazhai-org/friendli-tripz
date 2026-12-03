import React from 'react';
import { redirect } from 'next/navigation';
import { requirePermission, AuthorizationError } from '@/lib/rbac/authorize';
import { getAdminQualityDashboard } from '@/lib/actions/customer_care';

export const dynamic = 'force-dynamic';

export default async function AdminQualityPage() {
  try {
    await requirePermission('enquiry.view');
  } catch (err) {
    if (err instanceof AuthorizationError && err.status === 401) {
      redirect('/admin/login');
    }
    redirect('/admin/access-denied?reason=forbidden');
  }

  const data = await getAdminQualityDashboard();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#172B4D]">Feedback &amp; Supplier Quality Management</h1>
        <p className="text-xs text-[#64748B] mt-1">
          Customer satisfaction, complaints, supplier ratings, and repeat-customer trust metrics.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          ['Total Feedback', String(data.totalResponses)],
          ['Avg Satisfaction', `${data.avgOverallSatisfaction} / 5`],
          ['Info Accuracy', `${data.avgInfoAccuracy} / 5`],
          ['Open Complaints', String(data.openComplaints)],
          ['Resolved / Repeat', `${data.resolvedComplaints} / ${data.repeatCustomerCount}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-white border border-[#E5E7EB] rounded-xl p-4">
            <span className="text-[11px] font-semibold uppercase text-[#64748B] block">{label}</span>
            <span className="text-xl font-bold text-[#172B4D] mt-1 block">{value}</span>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-3">
        <h2 className="text-base font-bold text-[#172B4D]">Supplier Quality Trends</h2>
        {data.supplierStats.length === 0 ? (
          <p className="text-xs text-[#64748B]">No supplier ratings recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {data.supplierStats.map((s) => (
              <div key={s.supplierName} className="p-4 rounded-lg bg-[#F5F7FA] border border-[#E5E7EB] text-xs">
                <div className="font-bold text-[#172B4D]">{s.supplierName}</div>
                <div className="text-[#2563EB] font-semibold mt-1">
                  {s.averageRating} / 5 ({s.reviewsCount} review{s.reviewsCount > 1 ? 's' : ''})
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-3">
        <h2 className="text-base font-bold text-[#172B4D]">Recent Feedback &amp; Complaints</h2>
        {data.feedback.length === 0 ? (
          <p className="text-xs text-[#64748B]">No customer feedback submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {data.feedback.map((f: any) => (
              <div key={f.id} className="p-4 rounded-lg bg-[#F5F7FA] border border-[#E5E7EB] text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#172B4D] uppercase">
                    {f.service_type} {f.supplier_name ? `• ${f.supplier_name}` : ''}
                  </span>
                  <span className="text-[#2563EB] font-semibold">
                    {f.overall_satisfaction_rating}/5 {f.is_complaint ? `• ${f.complaint_status}` : ''}
                  </span>
                </div>
                {f.comments && <p className="text-[#64748B]">{f.comments}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
