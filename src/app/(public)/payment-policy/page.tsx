import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/payment-policy');

export default function PaymentPolicyPage() {
  const doc = getLegalDocumentBySlug('/payment-policy')!;
  return <LegalDocumentView document={doc} />;
}
