import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/train-terms');

export default function TrainTermsPage() {
  const doc = getLegalDocumentBySlug('/train-terms')!;
  return <LegalDocumentView document={doc} />;
}
