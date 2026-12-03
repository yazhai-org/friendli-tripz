'use client';

import React, { useState } from 'react';
import {
  CheckSquare,
  Bell,
  FileDown,
  Heart,
  Accessibility,
  MessageSquareHeart,
  ShieldCheck,
  MapPin,
  Printer,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  ChecklistItem,
  saveCustomerChecklist,
  saveNotificationPreferences,
  saveCustomerCarePreferences,
  deleteCustomerCarePreferences,
  submitCustomerCareCheckin,
  submitPriorityAssistanceRequest,
  submitServiceFeedback,
} from '@/lib/actions/customer_care';

interface TravelAssistanceClientProps {
  authenticated: boolean;
  bookingsCount: number;
  initialPreferences: any;
  priorityRequests: any[];
}

const DEFAULT_CHECKLISTS: Record<'bus' | 'train' | 'hotel', ChecklistItem[]> = {
  bus: [
    { id: 'b1', label: 'Booking confirmation', detail: 'Verify your booking reference and passenger names.', completed: false },
    { id: 'b2', label: 'Boarding point', detail: 'Confirm exact pickup landmark & GPS pin.', completed: false },
    { id: 'b3', label: 'Boarding time', detail: 'Arrive at least 20 minutes before scheduled departure.', completed: false },
    { id: 'b4', label: 'Bus operator contact', detail: 'Save verified operator & driver helpline.', completed: false },
    { id: 'b5', label: 'Luggage requirements', detail: 'Check cabin/boot baggage limits before packing.', completed: false },
    { id: 'b6', label: 'Identification documents', detail: 'Carry valid original Government photo ID.', completed: false },
    { id: 'b7', label: 'Emergency contact', detail: 'FriendliTripz 24/7 Care Desk saved on phone.', completed: false },
  ],
  train: [
    { id: 't1', label: 'Ticket and PNR details', detail: 'Verify 10-digit PNR & booking status.', completed: false },
    { id: 't2', label: 'Train number', detail: 'Double-check train number & train name.', completed: false },
    { id: 't3', label: 'Boarding station', detail: 'Confirm exact station code & entry gate.', completed: false },
    { id: 't4', label: 'Departure time', detail: 'Check 24-hour railway departure clock carefully.', completed: false },
    { id: 't5', label: 'Coach and seat details (when available)', detail: 'Confirm coach number & berth post chart preparation.', completed: false },
    { id: 't6', label: 'Required identification', detail: 'Original photo ID required for rail verification.', completed: false },
    { id: 't7', label: 'Platform information (only when verified)', detail: 'Check official station display or verified rail data — never rely on guesses.', completed: false, verifiedOnly: true },
  ],
  hotel: [
    { id: 'h1', label: 'Hotel name and address', detail: 'Save verified property address & directions.', completed: false },
    { id: 'h2', label: 'Check-in and check-out times', detail: 'Confirm standard timings & any early check-in approval.', completed: false },
    { id: 'h3', label: 'Booking confirmation', detail: 'Keep confirmation reference handy at reception.', completed: false },
    { id: 'h4', label: 'Guest identification requirements', detail: 'Valid photo ID for all adult guests.', completed: false },
    { id: 'h5', label: 'Contact details', detail: 'Hotel reception phone + FriendliTripz care desk.', completed: false },
    { id: 'h6', label: 'Special requests', detail: 'Confirm accessibility / crib / ground-floor room acceptance.', completed: false },
  ],
};

export function TravelAssistanceClient({
  authenticated,
  bookingsCount,
  initialPreferences,
  priorityRequests,
}: TravelAssistanceClientProps) {
  const [activeTab, setActiveTab] = useState<
    'checklist' | 'document' | 'notifications' | 'care' | 'priority' | 'feedback'
  >('checklist');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState('FT-2026-REF');
  const [checklistMode, setChecklistMode] = useState<'bus' | 'train' | 'hotel'>('bus');
  const [checklists, setChecklists] = useState(DEFAULT_CHECKLISTS);

  const [notifPrefs, setNotifPrefs] = useState({
    notifyBookingConfirmation: true,
    notifyBookingReminder: true,
    notifyBoardingReminder: true,
    notifyTrainDelay: true,
    notifyTrafficUpdate: true,
    notifyHotelCheckin: true,
    notifyJourneyCompletion: true,
    notifyArrivalConfirmation: true,
    distanceReminderKm: 15,
    locationConsentGranted: false,
  });

  const [careConsent, setCareConsent] = useState(Boolean(initialPreferences?.consent_granted));
  const [giftConsent, setGiftConsent] = useState(Boolean(initialPreferences?.gift_consent_granted));
  const [seatPref, setSeatPref] = useState(initialPreferences?.preferred_seat_type || '');
  const [berthPref, setBerthPref] = useState(initialPreferences?.preferred_berth || '');
  const [hotelTierPref, setHotelTierPref] = useState(initialPreferences?.preferred_hotel_tier || '');
  const [receivedAllInfo, setReceivedAllInfo] = useState(true);
  const [reachedSafely, setReachedSafely] = useState(true);
  const [checkinNotes, setCheckinNotes] = useState('');

  const [priorityCategory, setPriorityCategory] = useState<
    'senior_citizen' | 'pregnant_woman' | 'mother_with_baby' | 'mobility_limitation' | 'accessibility_assistance'
  >('senior_citizen');
  const [priorityServices, setPriorityServices] = useState<string[]>(['Boarding assistance']);
  const [priorityNotes, setPriorityNotes] = useState('');

  const [fbServiceType, setFbServiceType] = useState<'bus' | 'train' | 'hotel' | 'bulk' | 'assistance'>('bus');
  const [fbSupplier, setFbSupplier] = useState('');
  const [fbOverall, setFbOverall] = useState(5);
  const [fbAccuracy, setFbAccuracy] = useState(5);
  const [fbSupport, setFbSupport] = useState(5);
  const [fbBookingExp, setFbBookingExp] = useState(5);
  const [fbIsComplaint, setFbIsComplaint] = useState(false);
  const [fbComments, setFbComments] = useState('');
  const [fbSuggestions, setFbSuggestions] = useState('');

  const notify = (msg: string, isErr = false) => {
    setStatusMsg(isErr ? null : msg);
    setErrorMsg(isErr ? msg : null);
  };

  const toggleChecklistItem = async (id: string) => {
    const updated = checklists[checklistMode].map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    setChecklists({ ...checklists, [checklistMode]: updated });
    if (authenticated) {
      const res = await saveCustomerChecklist({
        bookingReference: bookingRef,
        bookingType: checklistMode,
        items: updated,
      });
      if (!res.success) notify(res.error || 'Could not save checklist', true);
    }
  };

  const handleSaveNotifs = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveNotificationPreferences({ bookingReference: bookingRef, ...notifPrefs });
    notify(res.success ? 'Journey notification preferences saved.' : res.error || 'Save failed.', !res.success);
  };

  const handleSaveCarePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveCustomerCarePreferences({
      consentGranted: careConsent,
      preferredSeatType: seatPref,
      preferredBerth: berthPref,
      preferredHotelTier: hotelTierPref,
      giftConsentGranted: giftConsent,
    });
    notify(res.success ? 'Saved preferences with your explicit consent.' : res.error || 'Failed.', !res.success);
  };

  const handleDeleteCarePrefs = async () => {
    const res = await deleteCustomerCarePreferences();
    if (res.success) {
      setCareConsent(false);
      setGiftConsent(false);
      setSeatPref('');
      setBerthPref('');
      setHotelTierPref('');
      notify('Your saved preferences have been deleted.');
    } else {
      notify(res.error || 'Delete failed.', true);
    }
  };

  const handleCareCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await submitCustomerCareCheckin({
      bookingReference: bookingRef,
      receivedAllInfo,
      reachedSafely,
      notes: checkinNotes,
    });
    if (res.success) {
      notify(
        res.supportTicketNumber
          ? `Support request ${res.supportTicketNumber} opened — our team will assist until resolved.`
          : reachedSafely
            ? 'Thank you for confirming your safe arrival! We are grateful you trusted FriendliTripz with your journey.'
            : 'Check-in recorded.'
      );
    } else {
      notify(res.error || 'Check-in failed.', true);
    }
  };

  const togglePriorityService = (svc: string) => {
    setPriorityServices((prev) =>
      prev.includes(svc) ? prev.filter((s) => s !== svc) : [...prev, svc]
    );
  };

  const handlePrioritySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await submitPriorityAssistanceRequest({
      bookingReference: bookingRef,
      category: priorityCategory,
      requestedServices: priorityServices,
      necessaryCoordinationNotes: priorityNotes,
    });
    notify(
      res.success
        ? 'Priority assistance request submitted. Supplier acceptance confirmation will appear below.'
        : res.error || 'Submission failed.',
      !res.success
    );
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await submitServiceFeedback({
      bookingReference: bookingRef,
      serviceType: fbServiceType,
      supplierName: fbSupplier,
      bookingExperienceRating: fbBookingExp,
      customerSupportRating: fbSupport,
      informationAccuracyRating: fbAccuracy,
      overallSatisfactionRating: fbOverall,
      isComplaint: fbIsComplaint,
      comments: fbComments,
      suggestions: fbSuggestions,
    });
    notify(
      res.success
        ? 'Thank you for your feedback — we use it to hold suppliers to high quality standards.'
        : res.error || 'Feedback submission failed.',
      !res.success
    );
  };

  const tabs = [
    { id: 'checklist', label: 'Journey Checklist', icon: CheckSquare },
    { id: 'document', label: 'Travel Document (PDF)', icon: FileDown },
    { id: 'notifications', label: 'Smart Notifications', icon: Bell },
    { id: 'care', label: 'Customer Care & Consent', icon: Heart },
    { id: 'priority', label: 'Priority Assistance', icon: Accessibility },
    { id: 'feedback', label: 'Feedback & Complaints', icon: MessageSquareHeart },
  ] as const;

  return (
    <div className="space-y-6">
      {bookingsCount > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3 text-xs text-[#15803D] font-medium">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            Welcome back! Recognised returning traveller ({bookingsCount} booking{bookingsCount > 1 ? 's' : ''} on record).
          </span>
        </div>
      )}

      {/* Reference Bar & Tabs */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#64748B]">Booking Reference:</span>
            <input
              type="text"
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value)}
              className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] font-mono text-[#172B4D] text-xs"
            />
          </div>
          {!authenticated && (
            <span className="text-xs text-[#D97706] font-medium">
              Sign in to sync checklists, preferences, and priority requests to your account.
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F5F7FA] text-[#172B4D] border border-[#E5E7EB] hover:bg-[#EFF6FF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-[#15803D] text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: CHECKLIST */}
      {activeTab === 'checklist' && (
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#172B4D]">Personalised Journey Checklist</h2>
              <p className="text-xs text-[#64748B]">
                Select your booking mode and check off items as you prepare.
              </p>
            </div>
            <div className="flex gap-2">
              {(['bus', 'train', 'hotel'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setChecklistMode(m)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                    checklistMode === m
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F5F7FA] text-[#172B4D] border border-[#E5E7EB]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {checklists[checklistMode].map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-3 p-4 rounded-xl bg-[#F5F7FA] border border-[#E5E7EB] cursor-pointer hover:border-[#2563EB]/40"
              >
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => toggleChecklistItem(item.id)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className={`text-sm font-semibold ${item.completed ? 'line-through text-[#64748B]' : 'text-[#172B4D]'}`}>
                    {item.label}
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">{item.detail}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PRINTABLE / DOWNLOADABLE TRAVEL DOCUMENT */}
      {activeTab === 'document' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between print:hidden">
            <p className="text-xs text-[#64748B]">
              Clean FriendliTripz Travel Document (save as PDF via Print). Sensitive private fields are excluded.
            </p>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
            >
              <Printer className="w-4 h-4" />
              <span>Download / Print PDF Document</span>
            </button>
          </div>

          <div className="bg-white text-[#172B4D] rounded-2xl p-8 sm:p-10 space-y-6 border border-[#E5E7EB] print:border-0 print:rounded-none">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#172B4D]">Friendli Tripz — Travel Document</h2>
                <p className="text-xs text-[#64748B]">
                  Every booking is a responsibility • Verified Journey Summary
                </p>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-semibold uppercase text-[#64748B] block">Booking Reference</span>
                <span className="font-mono font-bold text-sm text-[#2563EB]">{bookingRef}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="space-y-1.5">
                <h3 className="font-semibold uppercase text-[#64748B]">Mode &amp; Boarding / Stay Info</h3>
                <p><strong>Service Mode:</strong> {checklistMode.toUpperCase()}</p>
                <p><strong>Special Assistance:</strong> {priorityCategory.replace('_', ' ')} ({priorityServices.join(', ') || 'None'})</p>
                <p><strong>Verification:</strong> Confirmed details only; verified platform/delay info when available</p>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold uppercase text-[#64748B]">Emergency &amp; Support Desk</h3>
                <p><strong>FriendliTripz Care Helpline:</strong> +91 94301 87000</p>
                <p><strong>Support Email:</strong> support@friendlitripz.com</p>
                <p><strong>Privacy Note:</strong> Document shows only booking-relevant journey data.</p>
              </div>
            </div>

            <div className="border-t border-[#E5E7EB] pt-4">
              <h3 className="text-xs font-semibold uppercase text-[#64748B] mb-2">Traveller Checklist Summary</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                {checklists[checklistMode].map((c) => (
                  <li key={c.id}>
                    [{c.completed ? 'x' : ' '}] {c.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SMART JOURNEY NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <form onSubmit={handleSaveNotifs} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#172B4D]">Smart Journey Notifications</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Train delay and traffic alerts are sent ONLY when verified live data is available — we never generate fake alerts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              ['notifyBookingConfirmation', 'Booking confirmation'],
              ['notifyBookingReminder', 'Booking reminders'],
              ['notifyBoardingReminder', 'Boarding reminders'],
              ['notifyTrainDelay', 'Train delays (verified data only)'],
              ['notifyTrafficUpdate', 'Traffic updates (reliable live data only)'],
              ['notifyHotelCheckin', 'Hotel check-in reminders'],
              ['notifyJourneyCompletion', 'Journey completion'],
              ['notifyArrivalConfirmation', 'Arrival confirmation'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F5F7FA] border border-[#E5E7EB] cursor-pointer">
                <input
                  type="checkbox"
                  checked={(notifPrefs as any)[key]}
                  onChange={(e) => setNotifPrefs({ ...notifPrefs, [key]: e.target.checked })}
                />
                <span className="text-[#172B4D] font-medium">{label}</span>
              </label>
            ))}
          </div>

          <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#172B4D]">
              <MapPin className="w-4 h-4 text-[#2563EB]" />
              <span>Distance-Based Reminders &amp; Location Consent</span>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Location access is strictly optional and used only to trigger a reminder when you approach your boarding point or destination. We never track you continuously without consent; if GPS or live traffic is unavailable, we fall back to scheduled time-based reminders.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#172B4D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPrefs.locationConsentGranted}
                  onChange={(e) => setNotifPrefs({ ...notifPrefs, locationConsentGranted: e.target.checked })}
                />
                <span>Grant optional location consent for distance reminders</span>
              </label>
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span>Remind before (km):</span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={notifPrefs.distanceReminderKm}
                  onChange={(e) => setNotifPrefs({ ...notifPrefs, distanceReminderKm: Number(e.target.value) || 15 })}
                  className="w-20 h-9 px-2.5 rounded-lg bg-white border border-[#E5E7EB] text-[#172B4D]"
                />
              </div>
            </div>
          </div>

          <button type="submit" className="h-10 px-6 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold">
            Save Notification Preferences
          </button>
        </form>
      )}

      {/* TAB 4: CUSTOMER CARE & PREFERENCES */}
      {activeTab === 'care' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCareCheckin} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#172B4D]">Journey Care Check-In</h2>
            <label className="flex items-center gap-2 text-xs text-[#172B4D] cursor-pointer">
              <input type="checkbox" checked={receivedAllInfo} onChange={(e) => setReceivedAllInfo(e.target.checked)} />
              <span>I received all the information I need (if unchecked, a support ticket opens automatically)</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-[#172B4D] cursor-pointer">
              <input type="checkbox" checked={reachedSafely} onChange={(e) => setReachedSafely(e.target.checked)} />
              <span>I reached safely (triggers personalised thank-you &amp; closes care loop)</span>
            </label>
            <textarea
              rows={3}
              value={checkinNotes}
              onChange={(e) => setCheckinNotes(e.target.value)}
              placeholder="Any missing details or journey feedback?"
              className="w-full p-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
            />
            <button type="submit" className="h-10 px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold">
              Submit Care Check-In
            </button>
          </form>

          <form onSubmit={handleSaveCarePrefs} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#172B4D]">Saved Preferences (Explicit Consent)</h2>
              <button
                type="button"
                onClick={handleDeleteCarePrefs}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Saved Data
              </button>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#15803D] font-medium cursor-pointer">
              <input type="checkbox" checked={careConsent} onChange={(e) => setCareConsent(e.target.checked)} />
              <span>I explicitly consent to saving my travel preferences for faster repeat bookings.</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={seatPref}
                onChange={(e) => setSeatPref(e.target.value)}
                placeholder="Bus seat (e.g. Lower)"
                className="h-10 px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
              />
              <input
                type="text"
                value={berthPref}
                onChange={(e) => setBerthPref(e.target.value)}
                placeholder="Train berth (e.g. Lower)"
                className="h-10 px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
              />
              <input
                type="text"
                value={hotelTierPref}
                onChange={(e) => setHotelTierPref(e.target.value)}
                placeholder="Hotel preference"
                className="h-10 px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#64748B] cursor-pointer">
              <input type="checkbox" checked={giftConsent} onChange={(e) => setGiftConsent(e.target.checked)} />
              <span>
                I consent to occasionally receive low-cost travel gifts (luggage tags, checklists, water bottles), subject to availability.
              </span>
            </label>
            <button type="submit" className="h-10 px-5 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F5F7FA] text-[#2563EB] text-xs font-semibold">
              Save Preferences
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: PRIORITY ASSISTANCE */}
      {activeTab === 'priority' && (
        <div className="space-y-6">
          <form onSubmit={handlePrioritySubmit} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#172B4D]">Priority Travel Assistance</h2>
              <p className="text-xs text-[#64748B] mt-1">
                We never assume medical conditions. We collect only the coordination details required and display clear supplier acceptance confirmation.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Traveller Priority Group</label>
              <select
                value={priorityCategory}
                onChange={(e) => setPriorityCategory(e.target.value as any)}
                className="w-full sm:w-80 h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D]"
              >
                <option value="senior_citizen">Senior Citizen</option>
                <option value="pregnant_woman">Pregnant Woman</option>
                <option value="mother_with_baby">Mother Travelling with Baby</option>
                <option value="mobility_limitation">Mobility Limitation</option>
                <option value="accessibility_assistance">Accessibility Assistance</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {[
                'Boarding assistance',
                'Mobility assistance',
                'Suitable hotel arrangements',
                'Family-friendly accommodation',
                'Additional luggage guidance',
                'Special travel coordination',
              ].map((svc) => (
                <label key={svc} className="flex items-center gap-2 p-3 rounded-xl bg-[#F5F7FA] border border-[#E5E7EB] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={priorityServices.includes(svc)}
                    onChange={() => togglePriorityService(svc)}
                  />
                  <span className="text-[#172B4D] font-medium">{svc}</span>
                </label>
              ))}
            </div>

            <textarea
              rows={2}
              value={priorityNotes}
              onChange={(e) => setPriorityNotes(e.target.value)}
              placeholder="Necessary coordination details only (e.g. ground-floor room, wheelchair at boarding)..."
              className="w-full p-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
            />

            <button type="submit" className="h-10 px-6 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold">
              Request Priority Coordination
            </button>
          </form>

          {priorityRequests.length > 0 && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-bold text-[#172B4D]">Your Priority Assistance Status</h3>
              {priorityRequests.map((req: any) => (
                <div key={req.id} className="p-4 rounded-xl bg-[#F5F7FA] border border-[#E5E7EB] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-[#172B4D]">
                      {req.booking_reference} • {req.category.replace('_', ' ')}
                    </div>
                    <div className="text-[#64748B]">{(req.requested_services || []).join(', ')}</div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803D] font-semibold uppercase">
                    {req.supplier_acceptance_status === 'accepted'
                      ? `Accepted by ${req.accepted_by_supplier_name || 'Supplier'}`
                      : req.supplier_acceptance_status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: FEEDBACK & COMPLAINTS */}
      {activeTab === 'feedback' && (
        <form onSubmit={handleFeedbackSubmit} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-[#172B4D]">Journey Feedback, Complaints &amp; Suggestions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Service Type</label>
              <select
                value={fbServiceType}
                onChange={(e) => setFbServiceType(e.target.value as any)}
                className="w-full h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
              >
                <option value="bus">Bus Operator</option>
                <option value="train">Train Assistance</option>
                <option value="hotel">Hotel Experience</option>
                <option value="bulk">Bulk / Wedding Travel</option>
                <option value="assistance">Travel Assistance</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Supplier / Operator Name</label>
              <input
                type="text"
                value={fbSupplier}
                onChange={(e) => setFbSupplier(e.target.value)}
                placeholder="Optional"
                className="w-full h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              ['Booking Experience', fbBookingExp, setFbBookingExp],
              ['Customer Support', fbSupport, setFbSupport],
              ['Info Accuracy', fbAccuracy, setFbAccuracy],
              ['Overall Satisfaction', fbOverall, setFbOverall],
            ].map(([label, val, setter]: any) => (
              <div key={label} className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-3">
                <label className="block text-[#64748B] font-medium mb-1">{label} (1-5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={val}
                  onChange={(e) => setter(Math.max(1, Math.min(5, Number(e.target.value) || 5)))}
                  className="w-full h-9 px-2 rounded-lg bg-white border border-[#E5E7EB] text-[#172B4D]"
                />
              </div>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-red-700 font-medium cursor-pointer">
            <input type="checkbox" checked={fbIsComplaint} onChange={(e) => setFbIsComplaint(e.target.checked)} />
            <span>Mark as a formal complaint requiring resolution</span>
          </label>

          <textarea
            rows={2}
            value={fbComments}
            onChange={(e) => setFbComments(e.target.value)}
            placeholder="Share your honest experience..."
            className="w-full p-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
          />
          <textarea
            rows={2}
            value={fbSuggestions}
            onChange={(e) => setFbSuggestions(e.target.value)}
            placeholder="Suggestions for how we can care better..."
            className="w-full p-3 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
          />

          <button type="submit" className="h-10 px-6 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold">
            Submit Feedback
          </button>
        </form>
      )}
    </div>
  );
}
