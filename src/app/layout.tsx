import type { Metadata } from 'next';
import './globals.css';
import { FirebaseAnalytics } from '@/components/FirebaseAnalytics';
import { PortalSecurityGate } from '@/components/PortalSecurityGate';

const SITE_URL = 'https://badamsudheerreddy-billpro.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'BILL PRO | BADAM SUDHEER REDDY | 2027',
  description:
    'BILL PRO by Badam Sudheer Reddy (2027) — Complete Multi-Shop Billing, GST Invoicing, Inventory Management, Barcode Scanning & A4 Receipt Printing Portal.',
  keywords: [
    'BILL PRO',
    'BADAM SUDHEER REDDY',
    'BILL PRO 2027',
    'BADAM SUDHEER REDDY BILL PRO',
    'BILL PRO | BADAM SUDHEER REDDY | 2027',
    'Multi-Shop Billing',
    'GST Receipt Management',
  ],
  authors: [{ name: 'Badam Sudheer Reddy' }],
  creator: 'Badam Sudheer Reddy',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48 96x96', type: 'image/x-icon' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'BILL PRO | BADAM SUDHEER REDDY | 2027',
    title: 'BILL PRO | BADAM SUDHEER REDDY | 2027',
    description:
      'BILL PRO — Multi-Shop Billing, GST Invoicing, Inventory Management & A4 Receipt Printing by Badam Sudheer Reddy (2027).',
    images: [
      {
        url: '/owner-avatar.jpg',
        width: 512,
        height: 512,
        alt: 'Badam Sudheer Reddy - BILL PRO',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'BILL PRO | BADAM SUDHEER REDDY | 2027',
    description:
      'BILL PRO — Multi-Shop Billing, GST Invoicing, Inventory & A4 Receipt Printing by Badam Sudheer Reddy.',
    images: ['/owner-avatar.jpg'],
  },
  verification: {
    google: 'google55b2a982846d5d43',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'BILL PRO | BADAM SUDHEER REDDY | 2027',
    alternateName: ['BILL PRO', 'BADAM SUDHEER REDDY BILL PRO'],
    url: SITE_URL,
    image: `${SITE_URL}/icon-512.png`,
    author: {
      '@type': 'Person',
      name: 'Badam Sudheer Reddy',
    },
  };

  return (
    <html lang="en">
      <body className="antialiased font-sans bg-slate-50 text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <FirebaseAnalytics />
        <PortalSecurityGate>{children}</PortalSecurityGate>
      </body>
    </html>
  );
}
