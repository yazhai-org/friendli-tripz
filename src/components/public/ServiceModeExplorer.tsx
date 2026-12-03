'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ArrowRight,
  Accessibility,
  Users,
  Info,
  Loader2,
  MapPin,
} from 'lucide-react';
import {
  getSmartTravelRecommendations,
  TravelRecommendationItem,
} from '@/lib/actions/travel_services';
import { ROUTES } from '@/lib/routes';

interface ServiceModeExplorerProps {
  mode: 'bus' | 'train' | 'hotel';
  defaultDestination?: string;
  defaultOrigin?: string;
  defaultDate?: string;
  defaultPassengers?: number;
}

export function ServiceModeExplorer({
  mode,
  defaultDestination = '',
  defaultOrigin = '',
  defaultDate = '',
  defaultPassengers = 2,
}: ServiceModeExplorerProps) {
  const [origin, setOrigin] = useState(defaultOrigin);
  const [destination, setDestination] = useState(defaultDestination);
  const [travelDate, setTravelDate] = useState(defaultDate);
  const [passengers, setPassengers] = useState(defaultPassengers);
  const [maxBudget, setMaxBudget] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [comfortLevel, setComfortLevel] = useState<'standard' | 'comfortable' | 'premium'>('comfortable');
  const [accessibilityRequired, setAccessibilityRequired] = useState(false);
  const [familyFriendly, setFamilyFriendly] = useState(false);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<TravelRecommendationItem[]>([]);
  const [searched, setSearched] = useState(false);

  const runSearch = async () => {
    setLoading(true);
    try {
      const data = await getSmartTravelRecommendations({
        mode,
        destination,
        travelDate,
        passengers,
        maxBudget: maxBudget ? Number(maxBudget) : undefined,
        durationDays: durationDays ? Number(durationDays) : undefined,
        comfortLevel,
        accessibilityRequired,
        familyFriendly,
      });
      setResults(data);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  return (
    <div className="space-y-6">
      {/* Search & Recommendation Filters */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-5 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E7EB] pb-4">
          <div>
            <h2 className="text-base font-bold text-[#172B4D]">
              Search &amp; Smart Recommendations ({mode.toUpperCase()})
            </h2>
            <p className="text-xs text-[#64748B]">
              Filter verified suppliers by route, date, passengers, budget, comfort, and accessibility.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] w-fit">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Availability Only
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {mode !== 'hotel' && (
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                From City
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. Chennai"
                className="w-full h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          )}

          <div className={mode === 'hotel' ? 'lg:col-span-2' : ''}>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              {mode === 'hotel' ? 'City / Destination' : 'To Destination'}
            </label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Kodaikanal, Madurai"
              className="w-full h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              {mode === 'hotel' ? 'Check-in Date' : 'Travel Date'}
            </label>
            <input
              type="date"
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              {mode === 'hotel' ? 'Guests' : 'Passengers'}
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={passengers}
              onChange={(e) => setPassengers(Math.max(1, Number(e.target.value) || 1))}
              className="w-full h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              Max Budget (INR)
            </label>
            <input
              type="number"
              min={0}
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              placeholder="Optional"
              className="w-full h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              Comfort Level
            </label>
            <select
              value={comfortLevel}
              onChange={(e) => setComfortLevel(e.target.value as any)}
              className="w-full h-11 px-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="standard">Standard</option>
              <option value="comfortable">Comfortable</option>
              <option value="premium">Premium</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E5E7EB]">
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172B4D] cursor-pointer">
              <input
                type="checkbox"
                checked={accessibilityRequired}
                onChange={(e) => setAccessibilityRequired(e.target.checked)}
                className="rounded border-[#E5E7EB] text-[#2563EB]"
              />
              <Accessibility className="w-4 h-4 text-[#2563EB]" />
              <span>Accessibility / Senior Support</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172B4D] cursor-pointer">
              <input
                type="checkbox"
                checked={familyFriendly}
                onChange={(e) => setFamilyFriendly(e.target.checked)}
                className="rounded border-[#E5E7EB] text-[#2563EB]"
              />
              <Users className="w-4 h-4 text-[#15803D]" />
              <span>Family-Friendly</span>
            </label>

            <div className="inline-flex items-center gap-2 text-xs text-[#64748B]">
              <span>Duration (days):</span>
              <input
                type="number"
                min={1}
                max={30}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                placeholder="Any"
                className="w-16 h-9 px-2 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#172B4D]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="h-11 px-6 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Search Verified Options</span>
          </button>
        </div>
      </form>

      {/* Transparency Banner */}
      <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-4 flex items-start gap-3 text-xs text-[#64748B]">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p>
          <strong className="text-[#172B4D]">Availability Transparency:</strong> Friendli Tripz clearly separates{' '}
          <span className="text-[#15803D] font-semibold">Live Availability</span> from{' '}
          <span className="text-[#D97706] font-semibold">Enquiry-Based Verification</span>. We never invent fares, seat counts, timings, or hotel ratings.
        </p>
      </div>

      {/* Results List */}
      {searched && results.length > 0 ? (
        <div className="space-y-4">
          {results.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 hover:border-[#2563EB]/40 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-lg font-bold text-[#172B4D]">{item.providerName}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        item.availabilityType === 'live'
                          ? 'bg-emerald-50 text-[#15803D] border border-emerald-200'
                          : 'bg-amber-50 text-[#D97706] border border-amber-200'
                      }`}
                    >
                      {item.availabilityType === 'live' ? 'Live Availability' : 'Enquiry-Based Verification'}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>{item.cityOrRoute}</span>
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-[11px] font-medium text-[#64748B] block">Verified Fare</span>
                  <span className="text-sm font-bold text-[#172B4D]">Confirmed on Enquiry</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="font-semibold text-[#64748B] block mb-0.5">Schedule &amp; Duration</span>
                  <span className="text-[#172B4D] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                    {travelDate || 'Flexible dates'} • {durationDays ? `${durationDays} day(s)` : 'Verified timings shared on quote'}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[#64748B] block mb-0.5">Service Details</span>
                  <span className="text-[#172B4D] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                    {item.comfortNote} • {item.accessibilityNote}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[#64748B] block mb-0.5">Important Policies</span>
                  <span className="text-[#64748B]">{item.availabilityNote}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#64748B]">{item.familyNote}</span>
                <div className="flex items-center gap-3">
                  {passengers >= 10 && (
                    <Link
                      href={ROUTES.BULK_TRAVEL}
                      className="px-4 py-2 rounded-lg bg-white border border-[#E5E7EB] text-[#2563EB] text-xs font-semibold hover:bg-[#F5F7FA]"
                    >
                      Bulk Group Request
                    </Link>
                  )}
                  <Link
                    href={`${ROUTES.ENQUIRE}?destination=${encodeURIComponent(destination || item.cityOrRoute)}&service=${mode}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                  >
                    <span>Request Verified Quote</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center space-y-4">
          <h3 className="text-lg font-bold text-[#172B4D]">
            Enquiry-Based Verified Booking Assistance
          </h3>
          <p className="text-sm text-[#64748B] max-w-xl mx-auto">
            No live self-serve {mode} inventory matched your filter yet. Submit your route and travel preferences, and our team will verify real availability, timings, and fares directly with trusted operators before confirming.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`${ROUTES.ENQUIRE}?destination=${encodeURIComponent(destination || 'Requested Route')}&service=${mode}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
            >
              <span>Request {mode.toUpperCase()} Assistance</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={ROUTES.BULK_TRAVEL}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F5F7FA] text-[#2563EB] text-sm font-semibold transition-colors"
            >
              <span>Bulk / Group Booking</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
