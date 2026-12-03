import type { MetadataRoute } from 'next';
import { LEGAL_DOCUMENTS } from '@/lib/legal/documents';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://friendlitripz.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/bus',
    '/train',
    '/hotels',
    '/bulk-travel',
    '/b2b-partners',
    '/travel-assistance',
    '/travel-guides',
    '/about',
    '/contact',
    '/enquire',
  ];

  const legalRoutes = LEGAL_DOCUMENTS.map((doc) => doc.slug);

  return [...staticRoutes, ...legalRoutes].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date('2026-12-03'),
    changeFrequency: 'monthly',
    priority: route === '' ? 1 : 0.7,
  }));
}
