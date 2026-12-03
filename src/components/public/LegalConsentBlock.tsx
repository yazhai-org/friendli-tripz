'use client';

import React from 'react';
import Link from 'next/link';
import type { ServiceConsentType } from '@/lib/actions/legal';

export interface LegalConsentState {
  mandatoryAccepted: boolean;
  marketingConsent: boolean;
  locationTrackingConsent: boolean;
  savedPreferencesConsent: boolean;
  specialAssistanceConsent: boolean;
}

export const INITIAL_LEGAL_CONSENT_STATE: LegalConsentState = {
  mandatoryAccepted: false,
  marketingConsent: false,
  locationTrackingConsent: false,
  savedPreferencesConsent: false,
  specialAssistanceConsent: false,
};

interface LegalConsentBlockProps {
  value: LegalConsentState;
  onChange: (next: LegalConsentState) => void;
  serviceType?: ServiceConsentType;
  showLocationConsent?: boolean;
  showSpecialAssistanceConsent?: boolean;
  error?: string | null;
}

const SERVICE_TERM_LINK: Record<ServiceConsentType, { label: string; href: string } | null> = {
  bus: { label: 'Bus Booking Terms', href: '/bus-terms' },
  train: { label: 'Train Booking Terms', href: '/train-terms' },
  hotel: { label: 'Hotel Booking Terms', href: '/hotel-terms' },
  bulk: { label: 'Bulk & Wedding Travel Agreement', href: '/bulk-travel-agreement' },
  wedding: { label: 'Bulk & Wedding Travel Agreement', href: '/bulk-travel-agreement' },
  b2b: { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  general: null,
};

export function LegalConsentBlock({
  value,
  onChange,
  serviceType = 'general',
  showLocationConsent = true,
  showSpecialAssistanceConsent = true,
  error,
}: LegalConsentBlockProps) {
  const serviceLink = SERVICE_TERM_LINK[serviceType];

  return (
    <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-lg p-4 space-y-3 text-sm text-[#172B4D]">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
        Legal &amp; Consent Disclosures
      </p>

      {/* Mandatory Consent */}
      <label className="flex items-start gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={value.mandatoryAccepted}
          onChange={(e) => onChange({ ...value, mandatoryAccepted: e.target.checked })}
          className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
          required
        />
        <span>
          <span className="font-medium">
            I have read and agree to the FriendliTripz{' '}
            <Link
              href="/terms-and-conditions"
              target="_blank"
              className="text-[#2563EB] underline hover:text-[#1D4ED8]"
            >
              Terms &amp; Conditions
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy-policy"
              target="_blank"
              className="text-[#2563EB] underline hover:text-[#1D4ED8]"
            >
              Privacy Policy
            </Link>
            {serviceLink && (
              <>
                {', '}and the{' '}
                <Link
                  href={serviceLink.href}
                  target="_blank"
                  className="text-[#2563EB] underline hover:text-[#1D4ED8]"
                >
                  {serviceLink.label}
                </Link>
              </>
            )}
            .
          </span>{' '}
          <span className="text-red-600 font-semibold" aria-hidden="true">
            *
          </span>
        </span>
      </label>

      {error && (
        <p className="text-xs font-medium text-red-600 pl-6" role="alert">
          {error}
        </p>
      )}

      <div className="border-t border-[#E5E7EB] pt-3 space-y-2.5">
        <p className="text-xs text-[#64748B]">
          Optional preferences (unchecked by default; declining does not affect your booking):
        </p>

        {/* Marketing Consent */}
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#172B4D]">
          <input
            type="checkbox"
            checked={value.marketingConsent}
            onChange={(e) => onChange({ ...value, marketingConsent: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
          />
          <span>
            I agree to receive promotional offers and travel updates from FriendliTripz.
          </span>
        </label>

        {/* Location Tracking Consent */}
        {showLocationConsent && (
          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#172B4D]">
            <input
              type="checkbox"
              checked={value.locationTrackingConsent}
              onChange={(e) => onChange({ ...value, locationTrackingConsent: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
            />
            <span>
              I agree to share my location during my selected journey for distance alerts and
              arrival assistance.
            </span>
          </label>
        )}

        {/* Saved Preferences Consent */}
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#172B4D]">
          <input
            type="checkbox"
            checked={value.savedPreferencesConsent}
            onChange={(e) => onChange({ ...value, savedPreferencesConsent: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
          />
          <span>
            I agree to let FriendliTripz save my selected travel preferences for future bookings.
          </span>
        </label>

        {/* Special Assistance Consent */}
        {showSpecialAssistanceConsent && (
          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#172B4D]">
            <input
              type="checkbox"
              checked={value.specialAssistanceConsent}
              onChange={(e) => onChange({ ...value, specialAssistanceConsent: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
            />
            <span>
              I authorise FriendliTripz to share the assistance details I voluntarily provide with
              the relevant supplier to arrange my requested assistance.
            </span>
          </label>
        )}
      </div>
    </div>
  );
}
