import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/cookie-policy');

export default function CookiePolicyPage() {
  const doc = getLegalDocumentBySlug('/cookie-policy')!;
  return <LegalDocumentView document={doc} />;
}
