import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/booking-disclaimer');

export default function BookingDisclaimerPage() {
  const doc = getLegalDocumentBySlug('/booking-disclaimer')!;
  return <LegalDocumentView document={doc} />;
}
