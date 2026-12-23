import type { Metadata } from 'next';
import './globals.css';
import { FirebaseAnalytics } from '@/components/FirebaseAnalytics';

export const metadata: Metadata = {
  title: 'BADAM SUDHEER REDDY BILL PRO — Multi-Shop Billing, Inventory & Receipt Management',
  description: 'Complete multi-shop billing, GST invoicing, inventory management, and A4 2-copy receipt printing system.',
  icons: {
    icon: '/owner-avatar.jpg',
    apple: '/owner-avatar.jpg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans bg-slate-50 text-slate-900">
        <FirebaseAnalytics />
        {children}
      </body>
    </html>
  );
}
