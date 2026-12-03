import React from 'react';
import { Building2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { ServiceModeExplorer } from '@/components/public/ServiceModeExplorer';

export const metadata = {
  title: 'Hotel Booking | Friendli Tripz',
  description: 'Verified Hotel Booking with family-friendly, senior-accessible stays and transparent availability.',
};

export default async function HotelsBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string; date?: string; passengers?: string }>;
}) {
  const { destination, date, passengers } = await searchParams;

  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-10 md:py-12">
      <Container className="space-y-8">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Building2 className="w-4 h-4" />
            <span>Hotel Booking &amp; Verified Stays</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#172B4D]">
            Verified Hotels Matched to Your Comfort &amp; Safety
          </h1>
          <p className="text-sm text-[#64748B] max-w-3xl leading-relaxed">
            We match you with verified hotels based on budget, accessibility, and family needs — with clear check-in/out instructions and zero inflated ratings.
          </p>
          <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-[#172B4D]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" /> Accessibility &amp; family room checks
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" /> Verified partner stays only
            </span>
          </div>
        </div>

        <ServiceModeExplorer
          mode="hotel"
          defaultDestination={destination || ''}
          defaultDate={date || ''}
          defaultPassengers={passengers ? Math.max(1, Number(passengers) || 2) : 2}
        />
      </Container>
    </div>
  );
}
