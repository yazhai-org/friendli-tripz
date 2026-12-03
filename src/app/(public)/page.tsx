import React from 'react';
import Link from 'next/link';
import {
  Bus,
  TrainFront,
  Building2,
  Users,
  Briefcase,
  HeadphonesIcon,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Bell,
  Accessibility,
  MessageSquareHeart,
  FileCheck2,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { HomeBookingSearch } from '@/components/public/HomeBookingSearch';
import { ROUTES } from '@/lib/routes';

export const metadata = {
  title: 'Friendli Tripz | Travel with Confidence — Bus, Train & Hotel Booking',
  description:
    'Trusted Bus Booking, Train Booking, Hotel Booking, Bulk & Wedding Travel, B2B Partner Services, and Personalised Travel Assistance.',
};

const PRIMARY_SERVICES = [
  {
    title: 'Bus Booking',
    href: ROUTES.BUS,
    icon: Bus,
    subtitle: 'Verified intercity coaches & boarding care',
    description:
      'Clear boarding points, verified operator contacts, luggage guidance, and transparent live or enquiry-confirmed seat booking.',
    points: ['Verified bus operators', 'Senior & family seat preferences', 'Boarding reminders'],
  },
  {
    title: 'Train Booking',
    href: ROUTES.TRAIN,
    icon: TrainFront,
    subtitle: 'Personalised rail booking & PNR checklist',
    description:
      'Guided rail booking support, coach and berth coordination, and verified-only delay or platform updates when official data is available.',
    points: ['Coach & berth assistance', 'Structured PNR checklist', 'Verified delay alerts'],
  },
  {
    title: 'Hotel Booking',
    href: ROUTES.HOTELS,
    icon: Building2,
    subtitle: 'Clean, family-safe & accessible stays',
    description:
      'Verified hotels matched to your budget, travel dates, accessibility requirements, and family needs without inflated ratings.',
    points: ['Transparent availability', 'Accessibility checks', 'Confirmed check-in details'],
  },
];

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Supplier Verification',
    desc: 'Every B2B bus operator, hotel, and coordinator undergoes manual verification before services can be published.',
  },
  {
    icon: FileCheck2,
    title: 'Transparent Information',
    desc: 'We clearly separate live availability from enquiry-based verification and never fabricate prices, seats, or alerts.',
  },
  {
    icon: Accessibility,
    title: 'Personalised Assistance',
    desc: 'Dedicated priority coordination for senior citizens, pregnant women, mothers with infants, and mobility needs.',
  },
  {
    icon: MessageSquareHeart,
    title: 'Customer Feedback',
    desc: 'Post-journey feedback tracks supplier quality, information accuracy, and resolution of every customer concern.',
  },
];

export default function HomePage() {
  return (
    <div className="bg-white text-[#172B4D]">
      {/* A. HERO SECTION + B. BOOKING SEARCH */}
      <section className="bg-[#F5F7FA] border-b border-[#E5E7EB] py-12 md:py-16">
        <Container className="space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Friendli Tripz • Customer-First Travel Platform
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#172B4D] tracking-tight">
              Travel with confidence.
            </h1>
            <p className="text-base text-[#64748B] leading-relaxed">
              We never treat a customer as a booking number — we treat every booking as a responsibility. Book bus, train, hotel, and group travel with clear information and dependable care.
            </p>
          </div>

          <HomeBookingSearch />
        </Container>
      </section>

      {/* C. PRIMARY SERVICES: BUS, TRAIN, HOTEL */}
      <section className="py-14 md:py-16 bg-white">
        <Container>
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172B4D]">
              Core Booking Services
            </h2>
            <p className="text-sm text-[#64748B] mt-1.5">
              Focused on three essential travel services backed by personal human coordination.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRIMARY_SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div
                  key={svc.title}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-6 flex flex-col justify-between hover:border-[#2563EB]/40 transition-colors"
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#172B4D]">{svc.title}</h3>
                    <p className="text-xs font-medium text-[#64748B] mt-0.5 mb-3">{svc.subtitle}</p>
                    <p className="text-sm text-[#64748B] leading-relaxed mb-4">{svc.description}</p>

                    <ul className="space-y-2 mb-6">
                      {svc.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2 text-xs text-[#172B4D]">
                          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={svc.href}
                    className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#F5F7FA] hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] text-[#172B4D] text-sm font-semibold transition-colors"
                  >
                    <span>Explore {svc.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* D. BULK & WEDDING TRAVEL + E. B2B PARTNERS */}
      <section className="py-14 md:py-16 bg-[#F5F7FA] border-y border-[#E5E7EB]">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bulk & Wedding Travel */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  <Users className="w-4 h-4" />
                  <span>Bulk &amp; Wedding Travel</span>
                </div>
                <h2 className="text-xl font-bold text-[#172B4D]">
                  Coordinated Travel for Weddings, Colleges &amp; Corporate Groups
                </h2>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Submit one combined enquiry for buses, train requirements, and hotel room blocks for marriage functions, family events, schools, colleges, and institutions.
                </p>
              </div>
              <div>
                <Link
                  href={ROUTES.BULK_TRAVEL}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  <span>Submit Bulk Enquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* B2B Partnerships */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  <Briefcase className="w-4 h-4" />
                  <span>B2B Partners</span>
                </div>
                <h2 className="text-xl font-bold text-[#172B4D]">
                  Supplier &amp; Business Partnership Platform
                </h2>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  For bus operators, hotels, travel agents, corporate travel coordinators, and event organisers. All suppliers complete verification before publishing services.
                </p>
              </div>
              <div>
                <Link
                  href={ROUTES.B2B_PARTNERS}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-[#F5F7FA] text-[#2563EB] border border-[#E5E7EB] text-sm font-semibold transition-colors"
                >
                  <span>Register as B2B Partner</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* F. CUSTOMER CARE */}
      <section className="py-14 md:py-16 bg-white">
        <Container>
          <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-2xl p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                <HeadphonesIcon className="w-4 h-4" />
                <span>Personalised Customer Care</span>
              </div>
              <h2 className="text-2xl font-bold text-[#172B4D]">
                Dedicated Assistance Before, During &amp; After Your Journey
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Access Bus/Train/Hotel checklists, downloadable branded PDF travel documents, opt-in journey notifications, and priority assistance for senior citizens, pregnant mothers, and travellers with mobility needs.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-[#172B4D]">
                <span className="inline-flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-[#2563EB]" /> Opt-in Journey Notifications
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Accessibility className="w-3.5 h-3.5 text-[#2563EB]" /> Priority Assistance
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-[#2563EB]" /> Travel Checklist &amp; PDF
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href={ROUTES.TRAVEL_ASSISTANCE}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                <span>Open Travel Assistance</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={ROUTES.TRAVEL_GUIDES}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-[#F5F7FA] text-[#2563EB] border border-[#E5E7EB] text-sm font-semibold transition-colors"
              >
                <span>Travel Guides (EN / TA)</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* G. TRUST SECTION */}
      <section className="py-14 md:py-16 bg-[#F5F7FA] border-t border-[#E5E7EB]">
        <Container>
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172B4D]">
              Why Travellers Trust Friendli Tripz
            </h2>
            <p className="text-sm text-[#64748B] mt-1.5">
              Quality over quantity — built around clear accountability and honest communication.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-2.5"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#172B4D]">{item.title}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>
    </div>
  );
}
