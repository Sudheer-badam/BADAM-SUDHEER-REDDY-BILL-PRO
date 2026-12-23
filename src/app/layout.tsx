import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ShopBill Pro — Multi-Shop Billing, Inventory & Receipt Management',
  description: 'Complete multi-shop billing, GST invoicing, inventory management, and A4 2-copy receipt printing system.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
