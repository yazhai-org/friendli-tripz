'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bus, TrainFront, Building2, Search, MapPin, Calendar, Users } from 'lucide-react';
import { ROUTES } from '@/lib/routes';

type ServiceTab = 'bus' | 'train' | 'hotel';

export function HomeBookingSearch() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ServiceTab>('bus');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [passengers, setPassengers] = useState(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) params.set('destination', destination.trim());
    if (origin.trim() && activeTab !== 'hotel') params.set('origin', origin.trim());
    if (travelDate) params.set('date', travelDate);
    params.set('passengers', String(passengers));

    const targetBase =
      activeTab === 'bus' ? ROUTES.BUS : activeTab === 'train' ? ROUTES.TRAIN : ROUTES.HOTELS;

    router.push(`${targetBase}?${params.toString()}`);
  };

  const tabs: { id: ServiceTab; label: string; icon: React.ElementType }[] = [
    { id: 'bus', label: 'Bus', icon: Bus },
    { id: 'train', label: 'Train', icon: TrainFront },
    { id: 'hotel', label: 'Hotels', icon: Building2 },
  ];

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-2xl shadow-sm overflow-hidden">
      {/* Service Tabs */}
      <div className="flex border-b border-[#E5E7EB] bg-[#F5F7FA] px-4 pt-3 gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-t-xl border-b-2 transition-colors ${
                isActive
                  ? 'bg-white text-[#2563EB] border-[#2563EB]'
                  : 'text-[#64748B] border-transparent hover:text-[#172B4D]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="p-5 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          {activeTab !== 'hotel' && (
            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
                From City / Boarding
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="e.g. Chennai"
                  className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#172B4D] placeholder:text-[#64748B]/70 focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>
          )}

          <div className={activeTab === 'hotel' ? 'lg:col-span-5' : 'lg:col-span-3'}>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              {activeTab === 'hotel' ? 'City or Destination' : 'To Destination'}
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder={activeTab === 'hotel' ? 'e.g. Madurai, Kodaikanal' : 'e.g. Madurai'}
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#172B4D] placeholder:text-[#64748B]/70 focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className={activeTab === 'hotel' ? 'lg:col-span-3' : 'lg:col-span-2'}>
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              {activeTab === 'hotel' ? 'Check-in Date' : 'Travel Date'}
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              {activeTab === 'hotel' ? 'Guests' : 'Passengers'}
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="number"
                min={1}
                max={100}
                value={passengers}
                onChange={(e) => setPassengers(Math.max(1, Number(e.target.value) || 1))}
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#172B4D] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full h-11 px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
