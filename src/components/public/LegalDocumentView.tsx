'use client';

import React from 'react';
import Link from 'next/link';
import { Printer, Mail, Phone, MapPin, AlertCircle, FileText, ArrowRight } from 'lucide-react';
import {
  BUSINESS_LEGAL_CONTACT,
  LEGAL_DOCUMENTS,
  type LegalDocumentDefinition,
} from '@/lib/legal/documents';

interface LegalDocumentViewProps {
  document: LegalDocumentDefinition;
  children?: React.ReactNode;
}

export function LegalDocumentView({ document, children }: LegalDocumentViewProps) {
  const relatedDocs = LEGAL_DOCUMENTS.filter((d) => document.relatedSlugs.includes(d.slug));

  return (
    <div className="bg-white min-h-screen py-10 md:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Draft / Review Notice */}
        <div
          className="mb-6 rounded-lg border border-[#E5E7EB] bg-[#F5F7FA] p-4 flex items-start gap-3 print:border-slate-300"
          role="note"
        >
          <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
          <div className="text-sm text-[#172B4D]">
            <span className="font-semibold">{document.reviewStatus}.</span>{' '}
            <span className="text-[#64748B]">
              Placeholders in brackets (such as proprietor legal name, GST/registration details, and
              Grievance Officer appointment) must be completed and reviewed by a qualified Indian
              lawyer and chartered accountant before final publication.
            </span>
          </div>
        </div>

        {/* Header */}
        <header className="border-b border-[#E5E7EB] pb-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB] bg-[#EFF6FF] px-2.5 py-1 rounded">
              <FileText className="w-3.5 h-3.5" />
              Legal Documentation
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="print:hidden inline-flex items-center gap-1.5 text-xs font-medium text-[#172B4D] bg-[#F5F7FA] hover:bg-[#E5E7EB] border border-[#E5E7EB] px-3 py-1.5 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-[#172B4D] tracking-tight mb-3">
            {document.title}
          </h1>
          <p className="text-base text-[#64748B] max-w-3xl mb-5">{document.description}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F5F7FA] border border-[#E5E7EB] rounded-lg p-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Effective Date</dt>
              <dd className="font-semibold text-[#172B4D] mt-0.5">{document.effectiveDate}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Last Updated</dt>
              <dd className="font-semibold text-[#172B4D] mt-0.5">{document.lastUpdated}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Version</dt>
              <dd className="font-semibold text-[#172B4D] mt-0.5">{document.version}</dd>
            </div>
          </dl>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Table of Contents */}
          {document.sections.length > 2 && (
            <aside className="lg:col-span-4 print:hidden">
              <nav
                aria-label="Table of contents"
                className="sticky top-24 bg-[#F5F7FA] border border-[#E5E7EB] rounded-lg p-5"
              >
                <h2 className="text-sm font-semibold text-[#172B4D] uppercase tracking-wider mb-3">
                  Table of Contents
                </h2>
                <ul className="space-y-2 text-sm">
                  {document.sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="text-[#64748B] hover:text-[#2563EB] transition-colors block py-0.5 focus:outline-none focus:underline"
                      >
                        {section.heading}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}

          {/* Main Policy Content */}
          <main
            className={
              document.sections.length > 2 ? 'lg:col-span-8 space-y-8' : 'lg:col-span-12 space-y-8'
            }
          >
            {document.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 border-b border-[#E5E7EB] pb-6 last:border-b-0"
              >
                <h2 className="text-xl font-semibold text-[#172B4D] mb-3">{section.heading}</h2>
                <div className="space-y-3 text-[#172B4D] text-[15px] leading-relaxed">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}

            {children}

            {/* Contact Block */}
            <section className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-lg p-6">
              <h2 className="text-lg font-semibold text-[#172B4D] mb-3">
                Business &amp; Support Contact
              </h2>
              <div className="space-y-2 text-sm text-[#172B4D]">
                <p>
                  <span className="font-medium">Trading Name:</span> {BUSINESS_LEGAL_CONTACT.brand}{' '}
                  ({BUSINESS_LEGAL_CONTACT.legalStructure})
                </p>
                <p>
                  <span className="font-medium">Proprietor:</span>{' '}
                  {BUSINESS_LEGAL_CONTACT.proprietorPlaceholder}
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <a
                    href={`mailto:${BUSINESS_LEGAL_CONTACT.email}`}
                    className="text-[#2563EB] hover:underline"
                  >
                    {BUSINESS_LEGAL_CONTACT.email}
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <a
                    href={`tel:${BUSINESS_LEGAL_CONTACT.phone}`}
                    className="text-[#2563EB] hover:underline"
                  >
                    {BUSINESS_LEGAL_CONTACT.phone}
                  </a>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <span>{BUSINESS_LEGAL_CONTACT.address}</span>
                </p>
                <p className="pt-2 text-xs text-[#64748B]">
                  Grievance Officer: {BUSINESS_LEGAL_CONTACT.grievanceOfficerStatus}
                </p>
              </div>
            </section>

            {/* Related Policies */}
            {relatedDocs.length > 0 && (
              <section className="print:hidden pt-2">
                <h2 className="text-base font-semibold text-[#172B4D] mb-3">Related Policies</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {relatedDocs.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={rel.slug}
                      className="flex items-center justify-between p-3.5 rounded-lg border border-[#E5E7EB] bg-white hover:border-[#2563EB] hover:bg-[#F5F7FA] transition-colors group"
                    >
                      <span className="text-sm font-medium text-[#172B4D] group-hover:text-[#2563EB]">
                        {rel.title}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#2563EB]" />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
