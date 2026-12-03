'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { X, Phone, Mail, User } from 'lucide-react';
import { ROUTES, NAV_LINKS } from '@/lib/routes';
import { BRAND_INFO } from '@/lib/data/trips';
import { BrandWordmark } from '@/components/ui/BrandWordmark';

interface V3MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function V3MobileMenu({ isOpen, onClose }: V3MobileMenuProps) {
  const pathname = usePathname();

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-[#172B4D]/30 z-[60] xl:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="fixed inset-y-0 right-0 w-full max-w-sm bg-white border-l border-[#E5E7EB] text-[#172B4D] z-[61] flex flex-col xl:hidden shadow-lg"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB]">
          <Link href={ROUTES.HOME} onClick={onClose} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-white border border-[#E5E7EB] p-0.5">
              <Image
                src="/friendli/logo.svg"
                alt="Friendli Tripz Logo"
                width={32}
                height={32}
                className="w-full h-full object-contain"
              />
            </div>
            <BrandWordmark theme="light" size="sm" />
          </Link>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#64748B] hover:text-[#172B4D] hover:bg-[#F5F7FA] border border-[#E5E7EB] min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={onClose}
                className={`block px-5 py-3.5 text-sm font-medium border-b border-[#E5E7EB]/60 transition-colors ${
                  isActive
                    ? 'text-[#2563EB] bg-[#EFF6FF] font-semibold'
                    : 'text-[#172B4D] hover:bg-[#F5F7FA]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#E5E7EB] p-5 space-y-3 bg-[#F5F7FA]">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
          >
            <User className="w-4 h-4" />
            <span>My Trips &amp; Account</span>
          </Link>

          <div className="flex items-center justify-center gap-4 pt-1 text-xs text-[#64748B]">
            <a
              href={`tel:${BRAND_INFO.contactPhone.replace(/[^0-9+]/g, '')}`}
              className="flex items-center gap-1.5 hover:text-[#172B4D]"
            >
              <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{BRAND_INFO.contactPhone}</span>
            </a>
            <a
              href={`mailto:${BRAND_INFO.contactEmail}`}
              className="flex items-center gap-1.5 hover:text-[#172B4D]"
            >
              <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Email</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
