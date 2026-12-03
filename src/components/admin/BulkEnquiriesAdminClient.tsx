'use client';

import React, { useState } from 'react';
import { updateAdminBulkEnquiry } from '@/lib/actions/travel_services';

export function BulkEnquiriesAdminClient({
  initialEnquiries,
  staff,
}: {
  initialEnquiries: any[];
  staff: any[];
}) {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [savingId, setSavingId] = useState<string | null>(null);

  const handleUpdate = async (
    id: string,
    updates: { status?: string; assignedTo?: string | null; internalNotes?: string }
  ) => {
    setSavingId(id);
    const res = await updateAdminBulkEnquiry(id, updates);
    setSavingId(null);
    if (res.success) {
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === id
            ? {
                ...e,
                status: updates.status ?? e.status,
                assigned_to: updates.assignedTo !== undefined ? updates.assignedTo : e.assigned_to,
              }
            : e
        )
      );
    }
  };

  if (enquiries.length === 0) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-8 text-center text-sm text-[#64748B]">
        No bulk or wedding travel enquiries submitted yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {enquiries.map((enq) => (
        <div
          key={enq.id}
          className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold text-[#2563EB]">{enq.reference}</span>
              <h3 className="text-base font-bold text-[#172B4D]">
                {enq.organization_or_event_name} ({enq.event_category.replace('_', ' ')})
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                {enq.customer_name} • {enq.customer_phone} • {enq.starting_location} → {enq.destination} •{' '}
                {enq.passenger_count} passengers • Date: {enq.travel_date}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={enq.status}
                disabled={savingId === enq.id}
                onChange={(e) => handleUpdate(enq.id, { status: e.target.value })}
                className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs font-medium text-[#172B4D]"
              >
                {['new', 'reviewing', 'quoted', 'assigned', 'confirmed', 'completed', 'cancelled'].map(
                  (st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  )
                )}
              </select>

              <select
                value={enq.assigned_to || ''}
                disabled={savingId === enq.id}
                onChange={(e) => handleUpdate(enq.id, { assignedTo: e.target.value || null })}
                className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs font-medium text-[#172B4D]"
              >
                <option value="">Unassigned</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} ({s.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#172B4D]">
            {enq.requires_bus && (
              <div className="p-3 rounded-lg bg-[#F5F7FA] border border-[#E5E7EB]">
                <strong className="text-[#2563EB] block mb-1">Bus:</strong>
                {enq.bus_requirements || 'Requested'}
              </div>
            )}
            {enq.requires_train && (
              <div className="p-3 rounded-lg bg-[#F5F7FA] border border-[#E5E7EB]">
                <strong className="text-[#2563EB] block mb-1">Train:</strong>
                {enq.train_requirements || 'Requested'}
              </div>
            )}
            {enq.requires_hotel && (
              <div className="p-3 rounded-lg bg-[#F5F7FA] border border-[#E5E7EB]">
                <strong className="text-[#2563EB] block mb-1">
                  Hotel ({enq.rooms_count || 0} rooms):
                </strong>
                {enq.hotel_requirements || 'Requested'}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
