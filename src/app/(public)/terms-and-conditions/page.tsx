import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/terms-and-conditions');

export default function TermsAndConditionsPage() {
  const doc = getLegalDocumentBySlug('/terms-and-conditions')!;
  return <LegalDocumentView document={doc} />;
}
