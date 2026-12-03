import React from 'react';
import { redirect } from 'next/navigation';
import { requirePermission, AuthorizationError } from '@/lib/rbac/authorize';
import { getPublishedTutorials } from '@/lib/actions/customer_care';

export const dynamic = 'force-dynamic';

export default async function AdminTutorialsPage() {
  try {
    await requirePermission('settings.manage');
  } catch (err) {
    if (err instanceof AuthorizationError && err.status === 401) {
      redirect('/admin/login');
    }
    redirect('/admin/access-denied?reason=forbidden');
  }

  const tutorials = await getPublishedTutorials();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#172B4D]">Travel Tutorials &amp; Subtitle Manager</h1>
        <p className="text-xs text-[#64748B] mt-1">
          Manage English, Tamil, and future multi-language tutorial videos and subtitle tracks via `travel_tutorials`.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tutorials.map((t) => (
          <div key={t.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase text-[#2563EB]">{t.category}</span>
              <span className="font-mono text-[#64748B]">{t.language_code.toUpperCase()}</span>
            </div>
            <h3 className="text-sm font-bold text-[#172B4D]">{t.title}</h3>
            <p className="text-xs text-[#64748B]">{t.summary}</p>
            <div className="text-[11px] font-medium text-[#15803D]">
              Subtitles: {(t.subtitle_tracks_json || []).length} track(s)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
