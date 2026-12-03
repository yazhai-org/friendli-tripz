import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/privacy-policy');

export default function PrivacyPolicyPage() {
  const doc = getLegalDocumentBySlug('/privacy-policy')!;
  return <LegalDocumentView document={doc} />;
}
