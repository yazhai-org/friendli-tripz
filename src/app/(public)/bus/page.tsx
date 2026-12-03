import React from 'react';
import { Bus, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { ServiceModeExplorer } from '@/components/public/ServiceModeExplorer';

export const metadata = {
  title: 'Bus Booking | Friendli Tripz',
  description: 'Verified intercity Bus Booking with boarding assistance, operator coordination, and transparent availability.',
};

export default async function BusBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string; origin?: string; date?: string; passengers?: string }>;
}) {
  const { destination, origin, date, passengers } = await searchParams;

  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-10 md:py-12">
      <Container className="space-y-8">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Bus className="w-4 h-4" />
            <span>Bus Booking &amp; Boarding Care</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#172B4D]">
            Bus Booking With Verified Boarding Support
          </h1>
          <p className="text-sm text-[#64748B] max-w-3xl leading-relaxed">
            Whether travelling solo, with senior citizens, or coordinating a family group, we verify boarding points, luggage rules, and operator contacts before your journey begins.
          </p>
          <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-[#172B4D]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" /> Verified boarding point &amp; time
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" /> Dedicated Bus Checklist &amp; Travel Document
            </span>
          </div>
        </div>

        <ServiceModeExplorer
          mode="bus"
          defaultDestination={destination || ''}
          defaultOrigin={origin || ''}
          defaultDate={date || ''}
          defaultPassengers={passengers ? Math.max(1, Number(passengers) || 2) : 2}
        />
      </Container>
    </div>
  );
}
