'use client';

import React, { useState } from 'react';
import { reviewB2BPartner } from '@/lib/actions/b2b_partners';

export function PartnersAdminClient({ initialPartners }: { initialPartners: any[] }) {
  const [partners, setPartners] = useState(initialPartners);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleDecision = async (
    partnerId: string,
    decision: 'under_verification' | 'verified' | 'rejected' | 'suspended'
  ) => {
    setBusyId(partnerId);
    const res = await reviewB2BPartner(partnerId, decision);
    setBusyId(null);
    if (res.success) {
      setPartners((prev) =>
        prev.map((p) =>
          p.id === partnerId
            ? { ...p, verification_status: decision, is_published: decision === 'verified' }
            : p
        )
      );
    }
  };

  if (partners.length === 0) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-8 text-center text-sm text-[#64748B]">
        No B2B partner registrations yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {partners.map((p) => (
        <div
          key={p.id}
          className="bg-white border border-[#E5E7EB] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-[#172B4D]">{p.business_name}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[11px] font-semibold uppercase text-[#2563EB]">
                {p.partner_type.replace('_', ' ')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold uppercase text-[#15803D]">
                {p.verification_status}
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              {p.contact_person} • {p.phone} • {p.email} • {p.city}
            </p>
            <p className="text-xs text-[#172B4D]">{p.services_offered}</p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              disabled={busyId === p.id}
              onClick={() => handleDecision(p.id, 'verified')}
              className="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
            >
              Approve &amp; Verify
            </button>
            <button
              disabled={busyId === p.id}
              onClick={() => handleDecision(p.id, 'under_verification')}
              className="px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F5F7FA] text-[#172B4D] text-xs font-semibold"
            >
              Mark Reviewing
            </button>
            <button
              disabled={busyId === p.id}
              onClick={() => handleDecision(p.id, 'rejected')}
              className="px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-xs font-semibold"
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
