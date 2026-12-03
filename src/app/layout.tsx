import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://friendlitripz.com'),
  title: {
    default: 'Friendli Tripz | Travel with Confidence — Bus, Train & Hotel Booking',
    template: '%s | Friendli Tripz',
  },
  description:
    'Trusted Bus Booking, Train Booking, Hotel Booking, Bulk & Wedding Travel, B2B Partner Services, and Personalised Travel Assistance.',
  keywords: [
    'Friendli Tripz',
    'bus booking India',
    'train booking assistance',
    'hotel booking',
    'bulk travel enquiry',
    'wedding travel coordination',
    'B2B travel partners',
    'travel assistance',
  ],
  openGraph: {
    title: 'Friendli Tripz | Travel with Confidence',
    description:
      'Trusted Bus, Train, Hotel, Bulk & Wedding Travel, and Personalised Travel Assistance.',
    url: 'https://friendlitripz.com',
    siteName: 'Friendli Tripz',
    images: [
      {
        url: '/friendli/logo.png',
        width: 800,
        height: 600,
        alt: 'Friendli Tripz',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Friendli Tripz | Travel with Confidence',
    description: 'Trusted Bus, Train, Hotel, and Personalised Travel Assistance.',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: '/friendli/logo.svg', type: 'image/svg+xml' },
      { url: '/friendli/logo.png', type: 'image/png' },
    ],
    apple: '/friendli/logo.png',
    shortcut: '/friendli/logo.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#FFFFFF',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`}>
      <body className="antialiased bg-white text-[#172B4D] min-h-screen flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
