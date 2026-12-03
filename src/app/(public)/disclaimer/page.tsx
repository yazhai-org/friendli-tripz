import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/disclaimer');

export default function DisclaimerPage() {
  const doc = getLegalDocumentBySlug('/disclaimer')!;
  return <LegalDocumentView document={doc} />;
}
