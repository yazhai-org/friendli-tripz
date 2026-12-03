'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, User } from 'lucide-react';
import { Container } from '@/components/v3/ui/Container';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { ROUTES, NAV_LINKS } from '@/lib/routes';
import { V3MobileMenu } from './MobileMenu';

export function V3Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header
        className="sticky top-0 left-0 right-0 z-50 bg-white border-b border-[#E5E7EB]"
        role="banner"
      >
        <Container className="flex items-center justify-between h-16 gap-4">
          {/* Logo Lockup */}
          <Link
            href={ROUTES.HOME}
            className="flex items-center gap-2.5 shrink-0"
            aria-label="Friendli Tripz — Home"
          >
            <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-[#E5E7EB] bg-white p-0.5 shrink-0">
              <Image
                src="/friendli/logo.svg"
                alt="Friendli Tripz Logo"
                width={36}
                height={36}
                priority
                className="w-full h-full object-contain"
              />
            </div>
            <BrandWordmark theme="light" size="sm" />
          </Link>

          {/* Desktop Navigation — Single Organized Row */}
          <nav
            className="hidden xl:flex items-center gap-0.5 overflow-x-auto scrollbar-none"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`px-2.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-[#2563EB] bg-[#EFF6FF] font-semibold'
                      : 'text-[#172B4D] hover:text-[#2563EB] hover:bg-[#F5F7FA]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Account / Assistance Access */}
          <div className="hidden xl:flex items-center gap-2 shrink-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F5F7FA] text-[#172B4D] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>My Trips</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg xl:hidden text-[#172B4D] hover:bg-[#F5F7FA] border border-[#E5E7EB] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu className="w-5 h-5" />
          </button>
        </Container>
      </header>

      <V3MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
}
