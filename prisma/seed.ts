import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'rajesh.kumar@shopbillpro.in';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Seed data already exists for', email);
    return;
  }

  const passwordHash = await bcrypt.hash('Demo@1234', 10);

  const owner = await prisma.user.create({
    data: {
      name: 'Rajesh Kumar Reddy',
      email,
      phone: '9848012345',
      passwordHash,
    },
  });

  // Shop 1: Andhra Pradesh
  const shop1 = await prisma.shop.create({
    data: {
      ownerId: owner.id,
      name: 'Sri Venkateswara Electronics & Appliances',
      ownerName: 'Rajesh Kumar Reddy',
      address: '12-4-118, Subhash Road, Near Clock Tower',
      state: 'Andhra Pradesh',
      district: 'Anantapur',
      mandal: 'Anantapur',
      village: 'Anantapur Urban',
      pinCode: '515001',
      phone: '9848012345',
      altPhone: '08554223344',
      email: 'svelectronics.atp@gmail.com',
      gstNumber: '37AABCS1429B1ZB',
      regDetails: 'UDYAM-AP-01-0045821',
      settings: {
        create: {
          nextReceiptNumber: 3,
          receiptPrefix: 'SVE-',
          defaultGstRate: 18,
          taxInclusiveDefault: false,
        },
      },
    },
  });

  // Shop 2: Telangana
  const shop2 = await prisma.shop.create({
    data: {
      ownerId: owner.id,
      name: 'Deccan Mart & General Stores',
      ownerName: 'Rajesh Kumar Reddy',
      address: 'Plot 42, Madhapur Main Road, Jubilee Enclave',
      state: 'Telangana',
      district: 'Rangareddy',
      mandal: 'Serilingampally',
      village: 'Madhapur',
      pinCode: '500081',
      phone: '9849054321',
      email: 'deccanmart.hyd@gmail.com',
      gstNumber: '36AABCD8821K1Z9',
      regDetails: 'UDYAM-TS-09-0091234',
      settings: {
        create: {
          nextReceiptNumber: 2,
          receiptPrefix: 'DM-',
          defaultGstRate: 12,
          taxInclusiveDefault: true,
        },
      },
    },
  });

  // Products for Shop 1
  const p1 = await prisma.product.create({
    data: {
      shopId: shop1.id,
      brand: 'Samsung',
      name: 'Galaxy M34 5G (128GB)',
      category: 'Smartphones',
      sku: 'SAM-M34-128',
      purchasePrice: 14500,
      sellingPrice: 16999,
      gstPercentage: 18,
      minStockAlert: 5,
      inventory: { create: { shopId: shop1.id, quantity: 24 } },
    },
  });

  const p2 = await prisma.product.create({
    data: {
      shopId: shop1.id,
      brand: 'LG',
      name: '1.5 Ton 5 Star Dual Inverter Split AC',
      category: 'Home Appliances',
      sku: 'LG-AC-15T',
      purchasePrice: 34000,
      sellingPrice: 39990,
      gstPercentage: 28,
      minStockAlert: 3,
      inventory: { create: { shopId: shop1.id, quantity: 2 } }, // Low stock alert
    },
  });

  const p3 = await prisma.product.create({
    data: {
      shopId: shop1.id,
      brand: 'Havells',
      name: 'Festiva 1200mm Ceiling Fan',
      category: 'Electricals',
      sku: 'HAV-FAN-1200',
      purchasePrice: 1850,
      sellingPrice: 2350,
      gstPercentage: 18,
      minStockAlert: 5,
      inventory: { create: { shopId: shop1.id, quantity: 18 } },
    },
  });

  // Products for Shop 2
  const p4 = await prisma.product.create({
    data: {
      shopId: shop2.id,
      brand: 'Aashirvaad',
      name: 'Shudh Chakki Atta (10kg)',
      category: 'Groceries',
      sku: 'ASH-ATTA-10K',
      purchasePrice: 380,
      sellingPrice: 445,
      gstPercentage: 5,
      minStockAlert: 10,
      inventory: { create: { shopId: shop2.id, quantity: 45 } },
    },
  });

  const p5 = await prisma.product.create({
    data: {
      shopId: shop2.id,
      brand: 'Tata',
      name: 'Sampann Toor Dal (1kg)',
      category: 'Groceries',
      sku: 'TATA-TOOR-1K',
      purchasePrice: 145,
      sellingPrice: 175,
      gstPercentage: 5,
      minStockAlert: 10,
      inventory: { create: { shopId: shop2.id, quantity: 6 } }, // Low stock alert
    },
  });

  // Customers
  const c1 = await prisma.customer.create({
    data: {
      shopId: shop1.id,
      fullName: 'Srinivasulu Naidu',
      mobile: '9440123456',
      address: 'H.No 8-2-45, Sai Nagar',
      state: 'Andhra Pradesh',
      district: 'Anantapur',
      mandal: 'Anantapur',
      village: 'Anantapur Urban',
      pinCode: '515001',
    },
  });

  const c2 = await prisma.customer.create({
    data: {
      shopId: shop2.id,
      fullName: 'Ananya Sharma',
      mobile: '9885098765',
      address: 'Flat 302, Cyber Residency, Kondapur',
      state: 'Telangana',
      district: 'Rangareddy',
      mandal: 'Serilingampally',
      village: 'Kondapur',
      pinCode: '500084',
    },
  });

  // Sample Receipts
  await prisma.receipt.create({
    data: {
      shopId: shop1.id,
      customerId: c1.id,
      receiptNumber: 1,
      formattedNumber: 'SVE-0001',
      idempotencyKey: 'seed-receipt-sve-0001',
      subtotal: 16999,
      discount: 0,
      cgstAmount: 1529.91,
      sgstAmount: 1529.91,
      igstAmount: 0,
      totalTax: 3059.82,
      grandTotal: 20058.82,
      isInterState: false,
      taxInclusive: false,
      items: {
        create: [
          {
            productId: p1.id,
            productName: p1.name,
            productBrand: p1.brand,
            quantity: 1,
            unitPrice: 16999,
            gstPercentage: 18,
            taxAmount: 3059.82,
            totalAmount: 20058.82,
          },
        ],
      },
    },
  });

  await prisma.receipt.create({
    data: {
      shopId: shop1.id,
      customerId: c1.id,
      receiptNumber: 2,
      formattedNumber: 'SVE-0002',
      idempotencyKey: 'seed-receipt-sve-0002',
      subtotal: 4700,
      discount: 200,
      cgstAmount: 423,
      sgstAmount: 423,
      igstAmount: 0,
      totalTax: 846,
      grandTotal: 5346,
      isInterState: false,
      taxInclusive: false,
      items: {
        create: [
          {
            productId: p3.id,
            productName: p3.name,
            productBrand: p3.brand,
            quantity: 2,
            unitPrice: 2350,
            gstPercentage: 18,
            taxAmount: 846,
            totalAmount: 5546,
          },
        ],
      },
    },
  });

  await prisma.receipt.create({
    data: {
      shopId: shop2.id,
      customerId: c2.id,
      receiptNumber: 1,
      formattedNumber: 'DM-0001',
      idempotencyKey: 'seed-receipt-dm-0001',
      subtotal: 1019.05,
      discount: 0,
      cgstAmount: 25.48,
      sgstAmount: 25.47,
      igstAmount: 0,
      totalTax: 50.95,
      grandTotal: 1070,
      isInterState: false,
      taxInclusive: true,
      items: {
        create: [
          {
            productId: p4.id,
            productName: p4.name,
            productBrand: p4.brand,
            quantity: 2,
            unitPrice: 445,
            gstPercentage: 5,
            taxAmount: 42.38,
            totalAmount: 890,
          },
          {
            productId: p5.id,
            productName: p5.name,
            productBrand: p5.brand,
            quantity: 1,
            unitPrice: 175,
            gstPercentage: 5,
            taxAmount: 8.33,
            totalAmount: 175,
          },
        ],
      },
    },
  });

  console.log('Seeded authentic Indian multi-shop billing data successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
