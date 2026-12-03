import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Clock, FileCheck2, Inbox, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getMyPartnerDashboardData } from '@/lib/actions/b2b_partners';
import { ROUTES } from '@/lib/routes';

export const dynamic = 'force-dynamic';

export default async function B2BPartnerDashboardPage() {
  const { authenticated, partner, enquiries } = await getMyPartnerDashboardData();

  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-10 md:py-12">
      <Container className="max-w-5xl space-y-6">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172B4D]">B2B Partner Dashboard</h1>
            <p className="text-xs text-[#64748B] mt-1">
              Verification status, supplier agreements, and assigned partner enquiries.
            </p>
          </div>
          <Link
            href={ROUTES.B2B_PARTNERS}
            className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
          >
            <span>Partner Registration</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!authenticated ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center space-y-2">
            <h2 className="text-lg font-bold text-[#172B4D]">Sign In Required</h2>
            <p className="text-sm text-[#64748B]">
              Please sign in with your partner account to view your verification status and enquiries.
            </p>
          </div>
        ) : !partner ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center space-y-4">
            <h2 className="text-lg font-bold text-[#172B4D]">No Partner Profile Found</h2>
            <p className="text-sm text-[#64748B]">
              Submit your business details and agreement first to begin verification.
            </p>
            <Link
              href={ROUTES.B2B_PARTNERS}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
            >
              <span>Register Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase text-[#2563EB]">
                    {partner.partner_type.replace('_', ' ')}
                  </span>
                  <h2 className="text-xl font-bold text-[#172B4D]">{partner.business_name}</h2>
                  <p className="text-xs text-[#64748B] mt-1">
                    {partner.city} • Locations: {(partner.service_locations || []).join(', ')}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase border ${
                    partner.verification_status === 'verified'
                      ? 'bg-emerald-50 text-[#15803D] border-emerald-200'
                      : 'bg-amber-50 text-[#D97706] border-amber-200'
                  }`}
                >
                  {partner.verification_status === 'verified' ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                  <span>{partner.verification_status.replace('_', ' ')}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E5E7EB] text-xs">
                <div>
                  <span className="text-[#64748B] block">Publishing Status</span>
                  <span className="font-semibold text-[#172B4D]">
                    {partner.is_published ? 'Published (Verified)' : 'Locked Until Verified'}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Agreement</span>
                  <span className="font-semibold text-[#15803D] flex items-center gap-1">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    {partner.agreement_accepted ? 'Accepted' : 'Pending'}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">GST / Registration</span>
                  <span className="font-semibold text-[#172B4D]">
                    {partner.gst_or_registration_number || 'Not provided'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-[#172B4D] flex items-center gap-2">
                <Inbox className="w-4 h-4 text-[#2563EB]" />
                <span>Assigned Partner Enquiries ({enquiries.length})</span>
              </h3>
              {enquiries.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No enquiries assigned yet. Verified suppliers receive enquiries matching their verified cities and services.
                </p>
              ) : (
                <div className="space-y-3">
                  {enquiries.map((enq: any) => (
                    <div
                      key={enq.id}
                      className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-[#172B4D]">
                          {enq.customer_name} • {enq.service_type}
                        </div>
                        <div className="text-xs text-[#64748B]">{enq.requirements}</div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white border border-[#E5E7EB] text-xs font-semibold text-[#172B4D] uppercase w-fit">
                        {enq.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
