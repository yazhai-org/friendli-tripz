'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: 'What travel services does Friendli Tripz focus on right now?',
    answer:
      'We focus strictly on Bus Booking, Train Booking, Hotel Booking, Bulk & Wedding Travel, B2B Partner Services, and Personalised Travel Assistance so every customer receives dedicated support.',
  },
  {
    question: 'How does live availability differ from enquiry-based assistance?',
    answer:
      'Where verified live inventory is connected, we show it clearly. Where routes, group blocks, or special-assistance seats require supplier verification, our team confirms real availability directly with verified operators before you pay.',
  },
  {
    question: 'How do checklists and travel documents work?',
    answer:
      'Confirmed travellers get a tailored Bus, Train, or Hotel checklist, opt-in journey reminders, and a clean downloadable Travel Document with boarding details and emergency contacts.',
  },
  {
    question: 'Can I book travel for a wedding, college trip, or corporate event?',
    answer:
      'Yes! Use our Bulk & Wedding Travel form (/bulk-travel) to submit one combined enquiry covering buses, trains, hotel rooms, and special assistance.',
  },
  {
    question: 'Do you support priority assistance for senior citizens or families?',
    answer:
      'Yes. We coordinate boarding assistance, mobility support, and family-friendly hotel arrangements with verified suppliers and display clear supplier acceptance confirmation.',
  },
];

export const FAQSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="py-16 sm:py-24 bg-white relative">
      <Container>
        <SectionHeading
          eyebrow="Got Questions? We Have Answers."
          title="Frequently Asked Questions"
          subtitle="Everything you need to know about booking, ground safety, inclusions, and cohort travel."
          align="center"
        />

        <div className="max-w-3xl mx-auto mt-10 space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-brand-border/60 overflow-hidden transition-all duration-300 shadow-sm"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-5 text-left font-heading font-extrabold text-base sm:text-lg text-brand-navy flex items-center justify-between gap-4 bg-brand-warm/50 hover:bg-brand-soft-navy/50 transition-colors min-h-[44px]"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-brand-orange shrink-0" />
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-brand-navy/60 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-brand-orange' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="p-5 pt-3 bg-white text-sm text-brand-muted leading-relaxed border-t border-brand-border/40 font-body">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Trust Callout */}
        <div className="mt-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-soft-navy text-brand-navy text-xs font-bold border border-brand-border/60">
            <ShieldCheck className="w-4 h-4 text-brand-orange" />
            <span>Have a specific question? Chat directly with our travel team on WhatsApp!</span>
          </div>
        </div>
      </Container>
    </section>
  );
};
