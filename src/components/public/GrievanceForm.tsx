'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { submitGrievanceComplaint } from '@/lib/actions/legal';

export function GrievanceForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bookingReference, setBookingReference] = useState('');
  const [category, setCategory] = useState<
    | 'booking_issue'
    | 'refund_delay'
    | 'supplier_service'
    | 'payment_dispute'
    | 'privacy_data'
    | 'special_assistance'
    | 'other'
  >('booking_issue');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [complaintRef, setComplaintRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await submitGrievanceComplaint({
        complainantName: name,
        complainantEmail: email,
        complainantPhone: phone,
        bookingReference: bookingReference || undefined,
        category,
        subject,
        description,
      });

      if (!res.success) {
        setError(res.error || 'Failed to submit grievance.');
      } else {
        setComplaintRef(res.complaintReference ?? null);
        setName('');
        setEmail('');
        setPhone('');
        setBookingReference('');
        setSubject('');
        setDescription('');
      }
    } catch {
      setError('An unexpected error occurred. Please email friendlitripz@gmail.com.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="grievance-form"
      className="bg-white border border-[#E5E7EB] rounded-lg p-6 scroll-mt-24"
    >
      <h2 className="text-xl font-semibold text-[#172B4D] mb-2">Submit a Grievance</h2>
      <p className="text-sm text-[#64748B] mb-6">
        Use this form to log a formal complaint. You will receive a unique complaint reference
        number for tracking.
      </p>

      {complaintRef ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
          <div className="text-sm text-[#172B4D]">
            <p className="font-semibold text-[#15803D]">Grievance Recorded</p>
            <p className="mt-1">
              Your complaint reference is{' '}
              <span className="font-mono font-bold text-[#172B4D]">{complaintRef}</span>. Please
              quote this reference in any follow-up communication to{' '}
              <a href="mailto:friendlitripz@gmail.com" className="text-[#2563EB] underline">
                friendlitripz@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              className="rounded-md border border-red-200 bg-red-50 p-3 flex items-center gap-2 text-sm text-red-700"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#172B4D] focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1">
                Email Address <span className="text-red-600">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#172B4D] focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1">
                Phone Number <span className="text-red-600">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#172B4D] focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1">
                Booking Reference (Optional)
              </label>
              <input
                type="text"
                value={bookingReference}
                onChange={(e) => setBookingReference(e.target.value)}
                placeholder="e.g. FTZ-..."
                className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#172B4D] focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1">
                Complaint Category <span className="text-red-600">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#172B4D] bg-white focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              >
                <option value="booking_issue">Booking / Confirmation Issue</option>
                <option value="refund_delay">Cancellation / Refund Delay</option>
                <option value="supplier_service">Supplier Service / Operations</option>
                <option value="payment_dispute">Payment / Duplicate Charge</option>
                <option value="privacy_data">Privacy / Data Protection</option>
                <option value="special_assistance">Special Assistance</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1">
                Subject <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#172B4D] focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B4D] mb-1">
              Description <span className="text-red-600">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please include dates, route/property, and what resolution you are seeking."
              className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#172B4D] focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2"
          >
            {submitting ? 'Submitting...' : 'Submit Grievance'}
          </button>
        </form>
      )}
    </section>
  );
}
