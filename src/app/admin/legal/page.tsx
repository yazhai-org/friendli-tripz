'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { V3AdminLayout as AdminLayout } from '@/components/v3/admin/AdminLayout';
import { LEGAL_DOCUMENTS } from '@/lib/legal/documents';
import {
  getAdminLegalOverview,
  updateGrievanceOfficerSettings,
  updateComplaintStatus,
} from '@/lib/actions/legal';
import { AlertTriangle, CheckCircle2, ExternalLink, FileText, ShieldAlert } from 'lucide-react';

type TabKey = 'documents' | 'acceptances' | 'grievances' | 'officer' | 'readiness';

export default function AdminLegalPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('documents');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acceptances, setAcceptances] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Grievance Officer form state
  const [officerName, setOfficerName] = useState('');
  const [designation, setDesignation] = useState('');
  const [officerEmail, setOfficerEmail] = useState('');
  const [officerPhone, setOfficerPhone] = useState('');
  const [officerActive, setOfficerActive] = useState(false);
  const [savingOfficer, setSavingOfficer] = useState(false);
  const [officerMessage, setOfficerMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getAdminLegalOverview();
        if (!mounted) return;
        setAcceptances(data.acceptances);
        setComplaints(data.complaints);
        if (data.officer) {
          setOfficerName(data.officer.officer_name || '');
          setDesignation(data.officer.designation || '');
          setOfficerEmail(data.officer.email || '');
          setOfficerPhone(data.officer.phone || '');
          setOfficerActive(Boolean(data.officer.is_active));
        }
      } catch (err: any) {
        if (mounted) setError(err?.message || 'Unable to load legal compliance data.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSaveOfficer(e: React.FormEvent) {
    e.preventDefault();
    setSavingOfficer(true);
    setOfficerMessage(null);
    const res = await updateGrievanceOfficerSettings({
      officerName,
      designation,
      email: officerEmail,
      phone: officerPhone,
      isActive: officerActive,
    });
    setSavingOfficer(false);
    setOfficerMessage(res.success ? 'Grievance Officer settings saved.' : res.error || 'Failed to save.');
  }

  async function handleComplaintStatusChange(
    id: string,
    status: 'received' | 'acknowledged' | 'under_review' | 'awaiting_supplier' | 'resolved' | 'closed'
  ) {
    const res = await updateComplaintStatus(id, status);
    if (res.success) {
      setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    }
  }

  const filteredAcceptances = acceptances.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      String(a.document_key || '').toLowerCase().includes(q) ||
      String(a.booking_id || '').toLowerCase().includes(q) ||
      String(a.customer_id || '').toLowerCase().includes(q) ||
      String(a.document_version || '').toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172B4D]">Legal &amp; Compliance Management</h1>
            <p className="text-sm text-[#64748B]">
              Manage policy versions, acceptance audit trails, grievances, and Grievance Officer
              disclosures.
            </p>
          </div>
        </div>

        {/* Launch-readiness & Grievance Officer Warning */}
        {!officerActive && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <div className="text-sm text-[#172B4D]">
              <p className="font-semibold">
                Launch-Readiness Warning: Grievance Officer details pending appointment
              </p>
              <p className="text-[#64748B] mt-0.5">
                All legal documents are currently marked &ldquo;Draft – legal review required&rdquo;.
                Complete proprietor legal name, GST/registration status, and appoint a Grievance
                Officer before commercial go-live.
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-[#E5E7EB] flex flex-wrap gap-2">
          {(
            [
              { id: 'documents', label: 'Legal Documents (12)' },
              { id: 'acceptances', label: 'Acceptance Audit' },
              { id: 'grievances', label: 'Grievances' },
              { id: 'officer', label: 'Grievance Officer' },
              { id: 'readiness', label: 'Publication Readiness' },
            ] as { id: TabKey; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-[#64748B] hover:text-[#172B4D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Tab 1: Documents */}
        {activeTab === 'documents' && (
          <div className="bg-white border border-[#E5E7EB] rounded-lg overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F7FA] border-b border-[#E5E7EB] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Document</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Mandatory</th>
                  <th className="px-4 py-3 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {LEGAL_DOCUMENTS.map((doc) => (
                  <tr key={doc.key} className="hover:bg-[#F5F7FA]">
                    <td className="px-4 py-3 font-medium text-[#172B4D] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#2563EB]" />
                      {doc.title}
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{doc.version}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-[#D97706] border border-amber-200">
                        {doc.reviewStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{doc.isMandatory ? 'Yes' : 'No'}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={doc.slug}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium"
                      >
                        View <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Acceptance Audit */}
        {activeTab === 'acceptances' && (
          <div className="space-y-4">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by document key, booking ID, customer ID, or version..."
              className="w-full max-w-md rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#172B4D]"
            />
            <div className="bg-white border border-[#E5E7EB] rounded-lg overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F5F7FA] border-b border-[#E5E7EB] text-xs uppercase text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">Document</th>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Customer / Booking</th>
                    <th className="px-4 py-3">Accepted At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-[#64748B]">
                        Loading acceptance records...
                      </td>
                    </tr>
                  ) : filteredAcceptances.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-[#64748B]">
                        No acceptance records found.
                      </td>
                    </tr>
                  ) : (
                    filteredAcceptances.map((row) => (
                      <tr key={row.id}>
                        <td className="px-4 py-3 font-medium text-[#172B4D]">{row.document_key}</td>
                        <td className="px-4 py-3 text-[#64748B]">{row.document_version}</td>
                        <td className="px-4 py-3 text-[#64748B]">{row.service_type || 'general'}</td>
                        <td className="px-4 py-3 text-xs font-mono text-[#64748B]">
                          {row.customer_id || row.booking_id || 'guest'}
                        </td>
                        <td className="px-4 py-3 text-[#64748B]">
                          {new Date(row.accepted_at).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Grievances */}
        {activeTab === 'grievances' && (
          <div className="bg-white border border-[#E5E7EB] rounded-lg overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F7FA] border-b border-[#E5E7EB] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Complainant</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {complaints.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[#64748B]">
                      No grievances logged yet.
                    </td>
                  </tr>
                ) : (
                  complaints.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#172B4D]">
                        {c.complaint_reference}
                      </td>
                      <td className="px-4 py-3 text-[#172B4D]">
                        {c.complainant_name}
                        <div className="text-xs text-[#64748B]">{c.complainant_email}</div>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">{c.category}</td>
                      <td className="px-4 py-3 text-[#172B4D]">{c.subject}</td>
                      <td className="px-4 py-3">
                        <select
                          value={c.status}
                          onChange={(e) =>
                            handleComplaintStatusChange(c.id, e.target.value as any)
                          }
                          className="rounded border border-[#E5E7EB] px-2 py-1 text-xs text-[#172B4D] bg-white"
                        >
                          <option value="received">received</option>
                          <option value="acknowledged">acknowledged</option>
                          <option value="under_review">under_review</option>
                          <option value="awaiting_supplier">awaiting_supplier</option>
                          <option value="resolved">resolved</option>
                          <option value="closed">closed</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Grievance Officer */}
        {activeTab === 'officer' && (
          <form
            onSubmit={handleSaveOfficer}
            className="bg-white border border-[#E5E7EB] rounded-lg p-6 max-w-xl space-y-4"
          >
            <h2 className="text-lg font-semibold text-[#172B4D]">Grievance Officer Settings</h2>
            {!officerActive && (
              <p className="text-xs font-medium text-[#D97706]">
                Status: Grievance Officer details pending appointment.
              </p>
            )}
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1">Officer Name</label>
              <input
                type="text"
                required
                value={officerName}
                onChange={(e) => setOfficerName(e.target.value)}
                className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1">Designation</label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#172B4D] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={officerEmail}
                  onChange={(e) => setOfficerEmail(e.target.value)}
                  className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172B4D] mb-1">Phone</label>
                <input
                  type="tel"
                  required
                  value={officerPhone}
                  onChange={(e) => setOfficerPhone(e.target.value)}
                  className="w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-[#172B4D]">
              <input
                type="checkbox"
                checked={officerActive}
                onChange={(e) => setOfficerActive(e.target.checked)}
              />
              Publish Grievance Officer details as active
            </label>
            {officerMessage && <p className="text-xs text-[#2563EB]">{officerMessage}</p>}
            <button
              type="submit"
              disabled={savingOfficer}
              className="rounded-md bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {savingOfficer ? 'Saving...' : 'Save Officer Settings'}
            </button>
          </form>
        )}

        {/* Tab 5: Publication Readiness */}
        {activeTab === 'readiness' && (
          <div className="bg-white border border-[#E5E7EB] rounded-lg p-6 space-y-3">
            <h2 className="text-lg font-semibold text-[#172B4D] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#D97706]" />
              Legal Publication Readiness Checklist
            </h2>
            <ul className="space-y-2 text-sm text-[#172B4D]">
              {[
                { done: false, text: 'Proprietor full legal name as per PAN inserted in all policies' },
                { done: false, text: 'Grievance Officer appointed and published' },
                { done: false, text: 'GST registration & CA tax/invoicing review completed' },
                { done: false, text: 'Payment gateway merchant agreement & refund SLA verified' },
                { done: false, text: 'IRCTC-authorised PSP/RSP arrangement verified before rail agent booking' },
                { done: false, text: 'Indian lawyer review & approval recorded' },
                { done: true, text: 'All 12 customer-facing legal routes & footer links implemented' },
                { done: true, text: 'Unticked mandatory & separate optional consent implemented' },
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-2.5">
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                  )}
                  <span className={item.done ? 'text-[#172B4D]' : 'text-[#64748B]'}>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
