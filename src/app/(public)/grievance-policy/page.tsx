import { LegalDocumentView } from '@/components/public/LegalDocumentView';
import { GrievanceForm } from '@/components/public/GrievanceForm';
import { getLegalDocumentBySlug } from '@/lib/legal/documents';
import { buildLegalMetadata } from '@/lib/legal/metadata';

export const metadata = buildLegalMetadata('/grievance-policy');

export default function GrievancePolicyPage() {
  const doc = getLegalDocumentBySlug('/grievance-policy')!;
  return (
    <LegalDocumentView document={doc}>
      <GrievanceForm />
    </LegalDocumentView>
  );
}
