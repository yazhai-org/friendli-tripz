import React from 'react';
import { HeadphonesIcon } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getCustomerCareWorkspace } from '@/lib/actions/customer_care';
import { TravelAssistanceClient } from '@/components/public/TravelAssistanceClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Personalised Travel Assistance | Friendli Tripz',
  description:
    'Journey checklists, downloadable PDF travel documents, smart reminders, priority assistance, customer care, and quality feedback.',
};

export default async function TravelAssistancePage() {
  const workspace = await getCustomerCareWorkspace();

  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-10 md:py-12">
      <Container className="max-w-5xl space-y-6">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-2.5 print:hidden">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <HeadphonesIcon className="w-4 h-4" />
            <span>Personalised Travel Assistance</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#172B4D]">
            Checklists, Priority Care &amp; Travel Documents
          </h1>
          <p className="text-sm text-[#64748B] max-w-3xl leading-relaxed">
            Every booking is a responsibility. Manage your Bus/Train/Hotel checklist, opt into smart reminders, download your branded travel document, or request priority assistance.
          </p>
        </div>

        <TravelAssistanceClient
          authenticated={workspace.authenticated}
          bookingsCount={workspace.bookingsCount}
          initialPreferences={workspace.preferences}
          priorityRequests={workspace.priorityRequests}
        />
      </Container>
    </div>
  );
}
