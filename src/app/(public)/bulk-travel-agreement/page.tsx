import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/bulk-travel-agreement');

export default function BulkTravelAgreementPage() {
  const doc = getLegalDocumentBySlug('/bulk-travel-agreement')!;
  return <LegalDocumentView document={doc} />;
}
