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
      { url: '/owner-avatar.jpg', type: 'image/jpeg', sizes: '512x512' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/owner-avatar.jpg',
    apple: '/owner-avatar.jpg',
  },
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
    image: `${SITE_URL}/owner-avatar.jpg`,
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
