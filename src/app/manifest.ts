import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'BILL PRO | BADAM SUDHEER REDDY | 2027',
    short_name: 'BILL PRO',
    description:
      'Multi-Shop Billing, GST Invoicing, Inventory Management & A4 Receipt Printing by Badam Sudheer Reddy (2027).',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f172a',
    theme_color: '#1d4ed8',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/favicon.ico',
        sizes: '48x48 96x96',
        type: 'image/x-icon',
      },
    ],
  };
}
