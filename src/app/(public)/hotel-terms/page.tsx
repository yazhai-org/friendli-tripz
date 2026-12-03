import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/hotel-terms');

export default function HotelTermsPage() {
  const doc = getLegalDocumentBySlug('/hotel-terms')!;
  return <LegalDocumentView document={doc} />;
}
