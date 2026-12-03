import type { Metadata } from 'next';
import { getLegalDocumentBySlug } from './documents';

export function buildLegalMetadata(slug: string): Metadata {
  const doc = getLegalDocumentBySlug(slug);
  if (!doc) {
    return {
      title: 'Legal Policy | FriendliTripz',
    };
  }
  return {
    title: `${doc.title} | FriendliTripz`,
    description: doc.description,
    alternates: {
      canonical: doc.slug,
    },
  };
}
