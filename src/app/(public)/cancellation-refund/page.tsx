import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/cancellation-refund');

export default function CancellationRefundPage() {
  const doc = getLegalDocumentBySlug('/cancellation-refund')!;
  return <LegalDocumentView document={doc} />;
}
