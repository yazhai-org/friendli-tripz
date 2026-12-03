import React from 'react';
import { TrainFront, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { ServiceModeExplorer } from '@/components/public/ServiceModeExplorer';

export const metadata = {
  title: 'Train Booking | Friendli Tripz',
  description: 'Personalised Train Booking assistance with PNR checklist, coach guidance, and verified station information.',
};

export default async function TrainBookingPage({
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
            <TrainFront className="w-4 h-4" />
            <span>Train Booking &amp; Rail Assistance</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#172B4D]">
            Train Booking &amp; Careful Journey Coordination
          </h1>
          <p className="text-sm text-[#64748B] max-w-3xl leading-relaxed">
            Get clear guidance on train schedules, berth preferences for seniors or families, and structured PNR checklists. Platform and delay alerts are shared only when verified data is available.
          </p>
          <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-[#172B4D]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" /> PNR, coach &amp; berth checklist
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" /> Verified-only delay &amp; platform updates
            </span>
          </div>
        </div>

        <ServiceModeExplorer
          mode="train"
          defaultDestination={destination || ''}
          defaultOrigin={origin || ''}
          defaultDate={date || ''}
          defaultPassengers={passengers ? Math.max(1, Number(passengers) || 2) : 2}
        />
      </Container>
    </div>
  );
}
