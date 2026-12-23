# ShopBill Pro — Multi-Shop Billing, Inventory & Receipt Management System

A full-stack Next.js (App Router), TypeScript, Tailwind CSS, and Prisma application for managing multiple independent shops, product inventory, customers (with India-wide address & PIN code lookup), GST billing, and A4 two-copy receipt printing & PDF export.

## Features

- **Owner Authentication**: Secure email/password registration and login with `bcryptjs` hashing and HTTP-only JWT session cookies (`jose`).
- **Multi-Shop Isolation**: Add and manage multiple shops independently (separate products, stock, customers, receipts, logos, digital signatures, and continuous receipt numbering).
- **Customer Management & India Address Lookup**: Searchable dependent State → District → Mandal/Taluk → Village/City selection plus live Indian PIN code lookup (`/api/locations/pincode`).
- **Product & Inventory Management**: Automatic stock reduction on confirmed receipts, stock-in/out/adjustments, low-stock & out-of-stock alerts, and full `StockMovement` audit history.
- **GST Billing & Idempotent Receipt Generation**: Supports CGST+SGST (intra-state), IGST (inter-state), tax-inclusive/exclusive pricing, discounts, and idempotency keys to prevent duplicate receipts.
- **A4 Two-Copy Receipt Printing & PDF**: Prints **Customer Copy** (top half) and **Shop Owner Copy** (bottom half) on a single A4 portrait sheet, with direct browser print and PDF download (`jspdf` + `html2canvas`).
- **Receipt History & Reports**: Search receipts by number, customer, mobile, shop, or product; filter reports by shop and date range.

## Local Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` (already configured for local SQLite):
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="change-this-to-a-secure-random-secret"
   ```

3. **Run database migrations & generate Prisma client**:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Deployment (PostgreSQL)

1. Update `prisma/schema.prisma` datasource `provider` from `"sqlite"` to `"postgresql"`.
2. Set `DATABASE_URL` in your production environment to your PostgreSQL connection string and set a strong `JWT_SECRET`.
3. Run:
   ```bash
   npx prisma migrate deploy
   npx next build --webpack
   npm start
   ```
