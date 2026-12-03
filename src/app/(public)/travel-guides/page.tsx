import React from 'react';
import { BookOpen } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getPublishedTutorials } from '@/lib/actions/customer_care';
import { TravelGuidesClient } from '@/components/public/TravelGuidesClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Travel Guides & Tutorials | Friendli Tripz',
  description:
    'Step-by-step guides in English and Tamil with subtitles for Bus, Train, Hotel, Bulk bookings, and B2B supplier onboarding.',
};

export default async function TravelGuidesPage() {
  const tutorials = await getPublishedTutorials();

  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-10 md:py-12">
      <Container className="max-w-5xl space-y-8">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <BookOpen className="w-4 h-4" />
            <span>Customer &amp; Supplier Tutorials</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#172B4D]">
            Travel Guides &amp; Platform Tutorials
          </h1>
          <p className="text-sm text-[#64748B] max-w-3xl leading-relaxed">
            Clear step-by-step instructions for travellers and B2B partners. Available in English and Tamil with multi-language subtitles.
          </p>
        </div>

        <TravelGuidesClient tutorials={tutorials} />
      </Container>
    </div>
  );
}
