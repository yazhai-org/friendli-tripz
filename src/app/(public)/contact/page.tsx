import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { BRAND_INFO } from '@/lib/data/trips';
import { Phone, MessageSquare, Mail, Clock, ArrowRight, Headphones } from 'lucide-react';
import { ROUTES } from '@/lib/routes';

export const metadata = {
  title: 'Contact Us & Support | Friendli Tripz',
  description: 'Reach Friendli Tripz via Phone, WhatsApp, or Email for Bus, Train, Hotel, Bulk, and Partner assistance.',
};

export default function ContactPage() {
  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-12 md:py-16">
      <Container className="max-w-4xl space-y-8">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Headphones className="w-4 h-4" />
            <span>Customer Care &amp; Support</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#172B4D]">
            How Can We Help You?
          </h1>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Reach our team for bus, train, or hotel booking assistance, bulk event coordination, or priority accessibility support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#172B4D]">Phone Support</h2>
              <p className="text-xs text-[#64748B]">
                Direct assistance for urgent journey coordination and booking help.
              </p>
            </div>
            <div className="pt-4 border-t border-[#E5E7EB] space-y-1.5">
              <a
                href={`tel:${BRAND_INFO.contactPhone.replace(/[^0-9+]/g, '')}`}
                className="text-base font-bold text-[#2563EB] hover:underline block"
              >
                {BRAND_INFO.contactPhone}
              </a>
              <span className="text-xs text-[#64748B] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Mon–Sat, 9:00 AM – 7:00 PM IST
              </span>
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#15803D] flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#172B4D]">WhatsApp Support</h2>
              <p className="text-xs text-[#64748B]">
                Quick updates, boarding details, and customer care check-ins.
              </p>
            </div>
            <div className="pt-4 border-t border-[#E5E7EB]">
              <a
                href={BRAND_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Message on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#172B4D]">Email Desk</h2>
              <p className="text-xs text-[#64748B]">
                For corporate travel, wedding logistics, or formal customer feedback.
              </p>
            </div>
            <div className="pt-4 border-t border-[#E5E7EB]">
              <a
                href={`mailto:${BRAND_INFO.contactEmail}`}
                className="text-sm font-semibold text-[#2563EB] hover:underline"
              >
                {BRAND_INFO.contactEmail}
              </a>
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[#172B4D]">Submit an Enquiry Online</h2>
              <p className="text-xs text-[#64748B]">
                Request verified Bus, Train, Hotel, or Bulk travel coordination.
              </p>
            </div>
            <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap gap-3">
              <Link
                href={ROUTES.ENQUIRE}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
              >
                <span>General Enquiry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href={ROUTES.BULK_TRAVEL}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#E5E7EB] text-[#2563EB] text-xs font-semibold"
              >
                <span>Bulk Travel</span>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
