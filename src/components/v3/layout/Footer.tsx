import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/v3/ui/Container';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { BRAND_INFO } from '@/lib/data/trips';
import { ROUTES } from '@/lib/routes';
import { Instagram, Youtube, MessageSquare, Mail, Phone, ShieldCheck } from 'lucide-react';

interface FooterLinkGroup {
  title: string;
  links: { label: string; href: string }[];
}

function FooterColumn({ title, links }: FooterLinkGroup) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">{title}</h4>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-sm text-slate-300 hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function V3Footer() {
  const columns: FooterLinkGroup[] = [
    {
      title: 'Services',
      links: [
        { label: 'Bus Booking', href: ROUTES.BUS },
        { label: 'Train Booking', href: ROUTES.TRAIN },
        { label: 'Hotel Booking', href: ROUTES.HOTELS },
        { label: 'Bulk & Wedding Travel', href: ROUTES.BULK_TRAVEL },
        { label: 'B2B Partners', href: ROUTES.B2B_PARTNERS },
      ],
    },
    {
      title: 'Care & Guides',
      links: [
        { label: 'Travel Assistance', href: ROUTES.TRAVEL_ASSISTANCE },
        { label: 'Travel Guides', href: ROUTES.TRAVEL_GUIDES },
        { label: 'Track Booking', href: ROUTES.TRACK_TRIP },
        { label: 'About Us', href: ROUTES.ABOUT },
        { label: 'Contact', href: ROUTES.CONTACT },
      ],
    },
    {
      title: 'Legal & Policies',
      links: [
        { label: 'Privacy Policy', href: ROUTES.PRIVACY_POLICY },
        { label: 'Terms & Conditions', href: ROUTES.TERMS_AND_CONDITIONS },
        { label: 'Cancellation & Refund Policy', href: ROUTES.CANCELLATION_REFUND },
        { label: 'Payment Policy', href: ROUTES.PAYMENT_POLICY },
        { label: 'Cookie Policy', href: ROUTES.COOKIE_POLICY },
        { label: 'Bus Terms', href: ROUTES.BUS_TERMS },
        { label: 'Train Terms', href: ROUTES.TRAIN_TERMS },
        { label: 'Hotel Terms', href: ROUTES.HOTEL_TERMS },
        { label: 'Bulk Travel Agreement', href: ROUTES.BULK_TRAVEL_AGREEMENT },
        { label: 'Grievance Policy', href: ROUTES.GRIEVANCE_POLICY },
        { label: 'Disclaimer', href: ROUTES.DISCLAIMER },
      ],
    },
  ];

  return (
    <footer className="bg-[#172B4D] text-white border-t border-[#E5E7EB]" role="contentinfo">
      <Container className="py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="lg:col-span-5 space-y-4">
            <Link href={ROUTES.HOME} className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-white p-0.5 shrink-0">
                <Image
                  src="/friendli/logo.svg"
                  alt="Friendli Tripz Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain"
                />
              </div>
              <BrandWordmark theme="dark" size="md" />
            </Link>

            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              Never treat a customer as a booking number. Treat every booking as a responsibility.
            </p>

            <div className="flex items-center gap-2.5">
              {[
                { icon: Instagram, href: BRAND_INFO.instagramUrl, label: 'Instagram' },
                { icon: MessageSquare, href: BRAND_INFO.whatsappUrl, label: 'WhatsApp' },
                { icon: Youtube, href: BRAND_INFO.youtubeUrl, label: 'YouTube' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-slate-200 hover:bg-[#2563EB] hover:border-[#2563EB] transition-colors"
                  aria-label={label}
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            {columns.map((col) => (
              <FooterColumn key={col.title} {...col} />
            ))}
          </div>
        </div>

        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={`tel:${BRAND_INFO.contactPhone.replace(/[^0-9+]/g, '')}`}
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-blue-300" />
              <span>{BRAND_INFO.contactPhone}</span>
            </a>
            <a
              href={`mailto:${BRAND_INFO.contactEmail}`}
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-blue-300" />
              <span>{BRAND_INFO.contactEmail}</span>
            </a>
            <span className="flex items-center gap-1.5 text-emerald-300 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Suppliers &amp; Transparent Information</span>
            </span>
          </div>

          <p className="text-slate-400">
            © {new Date().getFullYear()} Friendli Tripz. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
