'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { registerB2BPartner } from '@/lib/actions/b2b_partners';
import { ROUTES } from '@/lib/routes';
import {
  LegalConsentBlock,
  INITIAL_LEGAL_CONSENT_STATE,
  type LegalConsentState,
} from '@/components/public/LegalConsentBlock';
import { recordLegalConsentAndAcceptance } from '@/lib/actions/legal';

const INPUT_CLASS =
  'w-full h-11 px-3.5 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]';

export default function B2BPartnersPage() {
  const [businessName, setBusinessName] = useState('');
  const [partnerType, setPartnerType] = useState<
    | 'bus_operator'
    | 'hotel'
    | 'travel_agent'
    | 'corporate_coordinator'
    | 'event_organiser'
    | 'verified_supplier'
  >('bus_operator');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [serviceLocations, setServiceLocations] = useState('');
  const [servicesOffered, setServicesOffered] = useState('');
  const [gstOrRegistrationNumber, setGstOrRegistrationNumber] = useState('');
  const [documentUrls, setDocumentUrls] = useState('');
  const [agreementAccepted, setAgreementAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [consent, setConsent] = useState<LegalConsentState>(INITIAL_LEGAL_CONSENT_STATE);
  const [consentError, setConsentError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConsentError(null);
    if (!agreementAccepted) {
      setError('Please accept the Supplier Quality & Verification Agreement.');
      return;
    }
    if (!consent.mandatoryAccepted) {
      setConsentError('You must read and agree to the FriendliTripz Terms & Conditions and Privacy Policy.');
      return;
    }

    setSubmitting(true);
    const consentRes = await recordLegalConsentAndAcceptance({
      ...consent,
      serviceType: 'b2b',
    });
    if (!consentRes.success) {
      setSubmitting(false);
      setConsentError(consentRes.error || 'Mandatory legal acceptance is required.');
      return;
    }
    const res = await registerB2BPartner({
      businessName,
      partnerType,
      contactPerson,
      phone,
      email,
      city,
      serviceLocations,
      servicesOffered,
      gstOrRegistrationNumber,
      agreementAccepted: true,
      documentUrls,
    });
    setSubmitting(false);

    if (!res.success) {
      setError(res.error || 'Could not submit partner registration.');
      return;
    }
    setSuccess(true);
  };

  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-10 md:py-12">
      <Container className="max-w-5xl space-y-8">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              <Briefcase className="w-4 h-4" />
              <span>B2B Partner Platform</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-[#172B4D]">
              Partner With Friendli Tripz
            </h1>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Open to bus operators, hotels, travel agents, corporate travel coordinators, event organisers, and verified suppliers. Every supplier undergoes manual verification before publishing services.
            </p>
          </div>

          <Link
            href={ROUTES.B2B_DASHBOARD}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-[#F5F7FA] border border-[#E5E7EB] text-xs font-semibold text-[#2563EB] shrink-0 w-fit"
          >
            <span>Open Partner Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-1.5">
            <ShieldCheck className="w-5 h-5 text-[#15803D]" />
            <h3 className="text-sm font-bold text-[#172B4D]">Verification Required</h3>
            <p className="text-xs text-[#64748B]">
              Unverified partners cannot publish services automatically. Admin approval is mandatory.
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-1.5">
            <FileText className="w-5 h-5 text-[#2563EB]" />
            <h3 className="text-sm font-bold text-[#172B4D]">Agreements &amp; Documents</h3>
            <p className="text-xs text-[#64748B]">
              Track registration, GST/business documents, and supplier agreement acceptance.
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-1.5">
            <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
            <h3 className="text-sm font-bold text-[#172B4D]">Isolated Supplier Access</h3>
            <p className="text-xs text-[#64748B]">
              Supplier permissions are strictly separated from admin permissions and internal records.
            </p>
          </div>
        </div>

        {success ? (
          <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
            <h2 className="text-xl font-bold text-[#172B4D]">Partner Application Submitted</h2>
            <p className="text-sm text-[#64748B] max-w-lg mx-auto">
              Your supplier profile is currently <strong>Pending Review</strong>. Once verified by our admin team, your services will be eligible for listing and enquiry assignment.
            </p>
            <Link
              href={ROUTES.B2B_DASHBOARD}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
            >
              <span>Go to Partner Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm"
          >
            <div>
              <h2 className="text-lg font-bold text-[#172B4D]">Supplier Registration Form</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Sign in with your account before submitting so your business profile stays linked to your Partner Dashboard.
              </p>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Business Name *</label>
                <input required type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Partner Type *</label>
                <select value={partnerType} onChange={(e) => setPartnerType(e.target.value as any)} className={INPUT_CLASS}>
                  <option value="bus_operator">Bus Operator</option>
                  <option value="hotel">Hotel</option>
                  <option value="travel_agent">Travel Agent</option>
                  <option value="corporate_coordinator">Corporate Travel Coordinator</option>
                  <option value="event_organiser">Event Organiser</option>
                  <option value="verified_supplier">Other Verified Supplier</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Contact Person *</label>
                <input required type="text" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Phone *</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Business Email *</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Primary City *</label>
                <input required type="text" value={city} onChange={(e) => setCity(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Service Locations (comma-separated) *</label>
                <input required type="text" value={serviceLocations} onChange={(e) => setServiceLocations(e.target.value)} placeholder="Chennai, Madurai, Kodaikanal" className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">GST / Business Registration Number</label>
                <input type="text" value={gstOrRegistrationNumber} onChange={(e) => setGstOrRegistrationNumber(e.target.value)} className={INPUT_CLASS} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Services Offered *</label>
              <textarea
                required
                rows={3}
                value={servicesOffered}
                onChange={(e) => setServicesOffered(e.target.value)}
                placeholder="Describe fleet/room inventory, accessibility support, and service standards..."
                className="w-full p-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Verification Document Links (optional comma-separated URLs)</label>
              <input type="text" value={documentUrls} onChange={(e) => setDocumentUrls(e.target.value)} placeholder="https://..." className={INPUT_CLASS} />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#172B4D] cursor-pointer">
              <input type="checkbox" checked={agreementAccepted} onChange={(e) => setAgreementAccepted(e.target.checked)} className="mt-0.5" />
              <span>
                I accept the FriendliTripz Supplier Quality &amp; Verification Agreement and understand my business cannot publish services until approved by an administrator.
              </span>
            </label>

            <LegalConsentBlock
              value={consent}
              onChange={setConsent}
              serviceType="b2b"
              showLocationConsent={false}
              showSpecialAssistanceConsent={false}
              error={consentError}
            />

            <button
              type="submit"
              disabled={submitting}
              className="h-11 px-6 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Submit Partner Registration</span>
            </button>
          </form>
        )}
      </Container>
    </div>
  );
}
