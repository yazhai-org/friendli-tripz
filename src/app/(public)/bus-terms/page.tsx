import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/bus-terms');

export default function BusTermsPage() {
  const doc = getLegalDocumentBySlug('/bus-terms')!;
  return <LegalDocumentView document={doc} />;
}
