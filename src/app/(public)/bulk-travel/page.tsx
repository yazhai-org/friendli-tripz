'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Users,
  Bus,
  TrainFront,
  Building2,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { submitBulkTravelEnquiry } from '@/lib/actions/travel_services';
import {
  LegalConsentBlock,
  INITIAL_LEGAL_CONSENT_STATE,
  type LegalConsentState,
} from '@/components/public/LegalConsentBlock';
import { recordLegalConsentAndAcceptance } from '@/lib/actions/legal';

const INPUT_CLASS =
  'w-full h-11 px-3.5 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]';

function BulkTravelFormContent() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get('category') as any) || 'marriage_function';

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [organizationOrEventName, setOrganizationOrEventName] = useState('');
  const [eventCategory, setEventCategory] = useState<
    | 'marriage_function'
    | 'family_event'
    | 'corporate_event'
    | 'school_college'
    | 'tour_organiser'
    | 'group_coordinator'
    | 'institution'
    | 'other'
  >(
    [
      'marriage_function',
      'family_event',
      'corporate_event',
      'school_college',
      'tour_organiser',
      'group_coordinator',
      'institution',
      'other',
    ].includes(initialCategory)
      ? initialCategory
      : 'marriage_function'
  );
  const [travelDate, setTravelDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [startingLocation, setStartingLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [passengerCount, setPassengerCount] = useState(20);

  const [requiresBus, setRequiresBus] = useState(true);
  const [busRequirements, setBusRequirements] = useState('');
  const [requiresTrain, setRequiresTrain] = useState(false);
  const [trainRequirements, setTrainRequirements] = useState('');
  const [requiresHotel, setRequiresHotel] = useState(true);
  const [hotelRequirements, setHotelRequirements] = useState('');
  const [roomsCount, setRoomsCount] = useState<number>(8);

  const [specialAssistanceNeeded, setSpecialAssistanceNeeded] = useState(false);
  const [specialAssistanceDetails, setSpecialAssistanceDetails] = useState('');
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [consent, setConsent] = useState<LegalConsentState>(INITIAL_LEGAL_CONSENT_STATE);
  const [consentError, setConsentError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConsentError(null);

    if (!consent.mandatoryAccepted) {
      setConsentError(
        'You must read and agree to the FriendliTripz Terms & Conditions, Privacy Policy, and Bulk & Wedding Travel Agreement.'
      );
      return;
    }

    setSubmitting(true);
    const consentRes = await recordLegalConsentAndAcceptance({
      ...consent,
      serviceType: eventCategory === 'marriage_function' ? 'wedding' : 'bulk',
    });
    if (!consentRes.success) {
      setSubmitting(false);
      setConsentError(consentRes.error || 'Mandatory legal acceptance is required.');
      return;
    }

    const res = await submitBulkTravelEnquiry({
      customerName,
      customerPhone,
      customerEmail,
      organizationOrEventName,
      eventCategory,
      travelDate,
      returnDate,
      startingLocation,
      destination,
      passengerCount,
      requiresBus,
      busRequirements,
      requiresTrain,
      trainRequirements,
      requiresHotel,
      hotelRequirements,
      roomsCount: requiresHotel ? roomsCount : undefined,
      specialAssistanceNeeded,
      specialAssistanceDetails,
      additionalInstructions,
    });

    setSubmitting(false);
    if (!res.success) {
      setError(res.error || 'Failed to submit bulk enquiry.');
      return;
    }
    setSubmittedRef(res.reference || 'FT-BLK');
  };

  if (submittedRef) {
    return (
      <div className="bg-white border border-emerald-200 rounded-2xl p-8 sm:p-10 max-w-2xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-[#172B4D]">Bulk &amp; Wedding Enquiry Received</h2>
        <p className="text-sm text-[#172B4D]">
          Reference ID: <strong className="font-mono text-[#2563EB]">{submittedRef}</strong>
        </p>
        <p className="text-xs text-[#64748B] leading-relaxed">
          We never fabricate instant bulk availability. Our coordinator will verify real transport capacity and hotel room blocks with our verified partners and respond with an accurate plan.
        </p>
        <button
          onClick={() => setSubmittedRef(null)}
          className="px-5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F5F7FA] text-xs font-semibold text-[#2563EB]"
        >
          Submit Another Bulk Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-8 shadow-sm"
    >
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#172B4D] border-b border-[#E5E7EB] pb-2">
          1. Contact &amp; Event Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Customer Name *</label>
            <input required type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your full name" className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Phone / WhatsApp *</label>
            <input required type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="+91 98XXXXXXXX" className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Email Address</label>
            <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="Optional" className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Organisation / Event Name *</label>
            <input required type="text" value={organizationOrEventName} onChange={(e) => setOrganizationOrEventName(e.target.value)} placeholder="e.g. Karthik & Divya Wedding / ABC College" className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Event Category *</label>
            <select value={eventCategory} onChange={(e) => setEventCategory(e.target.value as any)} className={INPUT_CLASS}>
              <option value="marriage_function">Marriage Function</option>
              <option value="family_event">Family Event</option>
              <option value="corporate_event">Corporate Event</option>
              <option value="school_college">School / College</option>
              <option value="tour_organiser">Tour Organiser</option>
              <option value="group_coordinator">Group Travel Coordinator</option>
              <option value="institution">Institution</option>
              <option value="other">Other Group Travel</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#172B4D] border-b border-[#E5E7EB] pb-2">
          2. Route, Dates &amp; Passenger Count
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Travel Date *</label>
            <input required type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Return Date</label>
            <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Starting Location *</label>
            <input required type="text" value={startingLocation} onChange={(e) => setStartingLocation(e.target.value)} placeholder="e.g. Chennai" className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Destination *</label>
            <input required type="text" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. Madurai" className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Passengers *</label>
            <input required type="number" min={1} value={passengerCount} onChange={(e) => setPassengerCount(Math.max(1, Number(e.target.value) || 1))} className={INPUT_CLASS} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#172B4D] border-b border-[#E5E7EB] pb-2">
          3. Combined Transport &amp; Hotel Room Requirements
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#172B4D] cursor-pointer">
              <input type="checkbox" checked={requiresBus} onChange={(e) => setRequiresBus(e.target.checked)} />
              <Bus className="w-4 h-4 text-[#2563EB]" />
              <span>Bus Requirements</span>
            </label>
            {requiresBus && (
              <textarea
                rows={3}
                value={busRequirements}
                onChange={(e) => setBusRequirements(e.target.value)}
                placeholder="e.g. 2x 45-seater AC coaches, pickup points..."
                className="w-full p-2.5 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
              />
            )}
          </div>

          <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#172B4D] cursor-pointer">
              <input type="checkbox" checked={requiresTrain} onChange={(e) => setRequiresTrain(e.target.checked)} />
              <TrainFront className="w-4 h-4 text-[#2563EB]" />
              <span>Train Requirements</span>
            </label>
            {requiresTrain && (
              <textarea
                rows={3}
                value={trainRequirements}
                onChange={(e) => setTrainRequirements(e.target.value)}
                placeholder="e.g. Preferred class (3A/SL), group berth preference..."
                className="w-full p-2.5 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
              />
            )}
          </div>

          <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#172B4D] cursor-pointer">
              <input type="checkbox" checked={requiresHotel} onChange={(e) => setRequiresHotel(e.target.checked)} />
              <Building2 className="w-4 h-4 text-[#2563EB]" />
              <span>Hotel Room Requirements</span>
            </label>
            {requiresHotel && (
              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">Number of Rooms</label>
                  <input
                    type="number"
                    min={1}
                    value={roomsCount}
                    onChange={(e) => setRoomsCount(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={hotelRequirements}
                  onChange={(e) => setHotelRequirements(e.target.value)}
                  placeholder="Room types, proximity to venue, early check-in..."
                  className="w-full p-2.5 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#172B4D] border-b border-[#E5E7EB] pb-2">
          4. Special Assistance &amp; Additional Instructions
        </h2>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172B4D] cursor-pointer">
          <input type="checkbox" checked={specialAssistanceNeeded} onChange={(e) => setSpecialAssistanceNeeded(e.target.checked)} />
          <span>Elderly / wheelchair / pregnant / infant / accessibility coordination required</span>
        </label>
        {specialAssistanceNeeded && (
          <textarea
            rows={2}
            value={specialAssistanceDetails}
            onChange={(e) => setSpecialAssistanceDetails(e.target.value)}
            placeholder="Share only the coordination details needed (e.g. ground-floor rooms, boarding assistance)..."
            className="w-full p-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
          />
        )}
        <div>
          <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Additional Instructions</label>
          <textarea
            rows={3}
            value={additionalInstructions}
            onChange={(e) => setAdditionalInstructions(e.target.value)}
            placeholder="Timings, budget guidelines, or venue coordination notes..."
            className="w-full p-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
          />
        </div>
      </div>

      <LegalConsentBlock
        value={consent}
        onChange={setConsent}
        serviceType={eventCategory === 'marriage_function' ? 'wedding' : 'bulk'}
        error={consentError}
      />

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto h-11 px-7 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>Submit Combined Bulk / Wedding Enquiry</span>
      </button>
    </form>
  );
}

export default function BulkTravelPage() {
  return (
    <div className="bg-[#F5F7FA] text-[#172B4D] min-h-screen py-10 md:py-12">
      <Container className="space-y-8 max-w-5xl">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Users className="w-4 h-4" />
            <span>Bulk &amp; Wedding Travel Coordination</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#172B4D]">
            One Combined Enquiry for Group Transport &amp; Stays
          </h1>
          <p className="text-sm text-[#64748B] max-w-3xl leading-relaxed">
            Built for marriage functions, family events, corporate offsites, schools, colleges, institutions, and group coordinators. Submit your combined bus, train, and hotel requirements — verified before confirmation.
          </p>
        </div>

        <Suspense fallback={<div className="text-sm text-[#64748B]">Loading form...</div>}>
          <BulkTravelFormContent />
        </Suspense>
      </Container>
    </div>
  );
}
