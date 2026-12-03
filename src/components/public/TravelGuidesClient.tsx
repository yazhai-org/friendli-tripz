'use client';

import React, { useState } from 'react';
import { BookOpen, Globe, Subtitles, CheckCircle2, PlayCircle } from 'lucide-react';
import { TutorialRecord } from '@/lib/actions/customer_care';

interface TravelGuidesClientProps {
  tutorials: TutorialRecord[];
}

const CATEGORIES = [
  { id: 'all', label: 'All Guides' },
  { id: 'bus', label: 'Bus Booking' },
  { id: 'train', label: 'Train Booking' },
  { id: 'hotel', label: 'Hotel Booking' },
  { id: 'bulk', label: 'Bulk & Wedding' },
  { id: 'platform', label: 'Using Platform' },
  { id: 'supplier', label: 'B2B Suppliers' },
] as const;

export function TravelGuidesClient({ tutorials }: TravelGuidesClientProps) {
  const [language, setLanguage] = useState<'all' | 'en' | 'ta'>('en');
  const [category, setCategory] = useState<string>('all');
  const [openSubtitleId, setOpenSubtitleId] = useState<string | null>(null);

  const filtered = tutorials.filter((t) => {
    const langOk = language === 'all' || t.language_code === language;
    const catOk = category === 'all' || t.category === category;
    return langOk && catOk;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E5E7EB] rounded-2xl p-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                category === c.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#F5F7FA] text-[#172B4D] border border-[#E5E7EB] hover:bg-[#EFF6FF]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Globe className="w-4 h-4 text-[#2563EB]" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold text-[#172B4D]"
            aria-label="Tutorial language"
          >
            <option value="en">English (EN)</option>
            <option value="ta">Tamil (தமிழ் - TA)</option>
            <option value="all">All Languages</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((tut) => {
          const subtitlesOpen = openSubtitleId === tut.id;
          return (
            <div
              key={tut.id}
              className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold uppercase">
                    {tut.category}
                  </span>
                  <span className="text-[11px] font-mono uppercase text-[#64748B]">
                    Lang: {tut.language_code.toUpperCase()}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#172B4D] flex items-start gap-2">
                  <BookOpen className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                  <span>{tut.title}</span>
                </h2>

                <p className="text-xs text-[#64748B] leading-relaxed">{tut.summary}</p>

                {tut.video_url && (
                  <a
                    href={tut.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Watch Video Guide</span>
                  </a>
                )}

                <ol className="space-y-2 pt-2">
                  {(tut.steps_json || []).map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#172B4D]">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {tut.subtitle_tracks_json && tut.subtitle_tracks_json.length > 0 && (
                <div className="pt-3 border-t border-[#E5E7EB] space-y-2">
                  <button
                    onClick={() => setOpenSubtitleId(subtitlesOpen ? null : tut.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    <Subtitles className="w-4 h-4" />
                    <span>
                      {subtitlesOpen ? 'Hide Subtitles / Transcript' : 'View Subtitles & Transcript'}
                    </span>
                  </button>

                  {subtitlesOpen && (
                    <div className="space-y-2 bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-3">
                      {tut.subtitle_tracks_json.map((sub, i) => (
                        <div key={i} className="text-xs">
                          <span className="font-semibold text-[#2563EB]">{sub.label}: </span>
                          <span className="text-[#172B4D]">{sub.content}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
