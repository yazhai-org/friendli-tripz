import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Heart, Users, Phone, Mail, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { ROUTES } from '@/lib/routes';
import { BRAND_INFO } from '@/lib/data/trips';

export const metadata = {
  title: 'About Us | Friendli Tripz',
  description:
    'Learn about the Friendli Tripz philosophy: Never treat a customer as a booking number. Treat every booking as a responsibility.',
};

export default function AboutPage() {
  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-12 md:py-16">
      <Container className="max-w-4xl space-y-8">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 sm:p-10 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            About Friendli Tripz
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#172B4D]">
            Quality Over Quantity. Trust Over Volume.
          </h1>
          <p className="text-base text-[#172B4D] font-medium leading-relaxed">
            &ldquo;Never treat a customer as a booking number. Treat every booking as a responsibility.&rdquo;
          </p>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Our goal is not to become the travel agency with the most customers. Our goal is to become the travel agency that gives every customer the confidence to say:{' '}
            <strong className="text-[#172B4D]">I can trust Friendli Tripz with my journey.</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-2">
            <ShieldCheck className="w-6 h-6 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#172B4D]">Verified Suppliers</h2>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Every bus operator, hotel, and group coordinator is verified before publishing services.
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-2">
            <Heart className="w-6 h-6 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#172B4D]">Personalised Care</h2>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Dedicated checklists, priority assistance for seniors and families, and safe-arrival check-ins.
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-2">
            <Users className="w-6 h-6 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#172B4D]">Group &amp; Event Focus</h2>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Coordinated transport and hotel rooms for weddings, colleges, corporate teams, and families.
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-base font-bold text-[#172B4D]">Speak With Our Care Team</h3>
            <p className="text-xs text-[#64748B] mt-1">
              Available for bus, train, hotel, bulk travel, and partner enquiries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <a
              href={`tel:${BRAND_INFO.contactPhone.replace(/[^0-9+]/g, '')}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#F5F7FA] font-semibold text-[#172B4D]"
            >
              <Phone className="w-3.5 h-3.5 text-[#2563EB]" /> {BRAND_INFO.contactPhone}
            </a>
            <a
              href={`mailto:${BRAND_INFO.contactEmail}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#F5F7FA] font-semibold text-[#172B4D]"
            >
              <Mail className="w-3.5 h-3.5 text-[#2563EB]" /> {BRAND_INFO.contactEmail}
            </a>
            <Link
              href={ROUTES.TRAVEL_ASSISTANCE}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2563EB] text-white font-semibold"
            >
              <span>Travel Assistance</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
