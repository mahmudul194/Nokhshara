import {
  CampaignType,
  CouponType,
  EscrowStatus,
  FitFeedback,
  FitType,
  FulfillmentStatus,
  PaymentMethod,
  PaymentStatus,
  PayoutStatus,
  PrismaClient,
  ProductStatus,
  ReturnRequestType,
  ReturnStatus,
  TicketStatus,
  UserRole,
  VendorStatus,
} from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const PRODUCT_IMAGE_SETS: Record<string, [string, string, string]> = {
  shirts: ['/images/products/shirt-1.webp', '/images/products/shirt-2.webp', '/images/products/shirt-3.webp'],
  trousers: ['/images/products/trouser-1.webp', '/images/products/trouser-2.webp', '/images/products/trouser-3.webp'],
  blazers: ['/images/products/blazer-1.webp', '/images/products/blazer-2.webp', '/images/products/blazer-3.webp'],
  knitwear: ['/images/products/knit-1.webp', '/images/products/knit-2.webp', '/images/products/knit-3.webp'],
  outerwear: ['/images/products/coat-1.webp', '/images/products/coat-2.webp', '/images/products/coat-3.webp'],
  footwear: ['/images/products/shoe-1.webp', '/images/products/shoe-2.webp', '/images/products/shoe-3.webp'],
  accessories: ['/images/products/bag-1.webp', '/images/products/bag-2.webp', '/images/products/bag-3.webp'],
  'ethnic-festive': ['/images/products/dress-1.webp', '/images/products/dress-2.webp', '/images/products/dress-3.webp'],
  men: ['/images/products/shirt-2.webp', '/images/products/trouser-1.webp', '/images/products/blazer-3.webp'],
  women: ['/images/products/dress-1.webp', '/images/products/blazer-2.webp', '/images/products/knit-2.webp'],
  kids: ['/images/products/shirt-3.webp', '/images/products/knit-3.webp', '/images/products/coat-2.webp'],
};

async function main(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@rosher.store';
  const adminPass = process.env.ADMIN_PASSWORD || 'Admin@12345';

  const adminHash = await argon2.hash(adminPass);
  const vendorHash = await argon2.hash('Vendor@12345');
  const customerHash = await argon2.hash('Customer@12345');

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminHash, role: UserRole.admin, emailVerified: true },
    create: {
      email: adminEmail,
      fullName: 'Tariq Mahmud',
      passwordHash: adminHash,
      role: UserRole.admin,
      emailVerified: true,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'ayaat.rahman@rosher.store' },
    update: {},
    create: {
      email: 'ayaat.rahman@rosher.store',
      phone: '+8801711000001',
      fullName: 'Ayaat Rahman',
      passwordHash: customerHash,
      role: UserRole.customer,
      emailVerified: true,
      phoneVerified: true,
      preferredSizes: { top: 'M', bottom: '30', footwear: '41' },
    },
  });

  await prisma.address.createMany({
    data: [
      {
        userId: customer.id,
        label: 'Home',
        recipient: 'Ayaat Rahman',
        phone: '+8801711000001',
        city: 'Dhaka',
        area: 'Banani',
        street: 'Road 11, House 42, Apt 4B',
        postal: '1213',
        isDefault: true,
      },
      {
        userId: customer.id,
        label: 'Office',
        recipient: 'Ayaat Rahman',
        phone: '+8801711000001',
        city: 'Dhaka',
        area: 'Gulshan 2',
        street: 'Ave 71, Tower North, Floor 9',
        postal: '1212',
        isDefault: false,
      },
    ],
    skipDuplicates: true,
  });

  const vendorSpecs = [
    {
      email: 'studio@serein.store',
      ownerName: 'Nadia Karim',
      storeName: 'Serein Studio',
      slug: 'serein-studio',
      niche: 'Minimalist Tailoring & Linen',
      city: 'Dhaka',
      bio: 'Architectural silhouettes crafted in breathable organic linen and heavyweight cotton.',
      logoUrl: '/images/vendors/serein-logo.webp',
      bannerUrl: '/images/vendors/serein-cover.webp',
      status: VendorStatus.approved,
      commissionPct: 10,
      ratingAvg: 4.9,
    },
    {
      email: 'atelier@noorloom.store',
      ownerName: 'Farhan Hossain',
      storeName: 'Noor & Loom',
      slug: 'noor-and-loom',
      niche: 'Contemporary Ethnic & Handloom',
      city: 'Chattogram',
      bio: 'Heritage muslin, jamdani, and hand-spun khadi reimagined for modern wardrobes.',
      logoUrl: '/images/vendors/noor-logo.webp',
      bannerUrl: '/images/vendors/noor-cover.webp',
      status: VendorStatus.approved,
      commissionPct: 12,
      ratingAvg: 4.8,
    },
    {
      email: 'hello@monolithwear.store',
      ownerName: 'Zara Chowdhury',
      storeName: 'Monolith Wear',
      slug: 'monolith-wear',
      niche: 'Outerwear, Knitwear & Footwear',
      city: 'Dhaka',
      bio: 'Precision-cut outerwear, merino knits, and vegetable-tanned leather essentials.',
      logoUrl: '/images/vendors/monolith-logo.webp',
      bannerUrl: '/images/vendors/monolith-cover.webp',
      status: VendorStatus.approved,
      commissionPct: 10,
      ratingAvg: 4.7,
    },
    {
      email: 'apply@koraminimal.store',
      ownerName: 'Rafi Ahmed',
      storeName: 'Kora Minimal',
      slug: 'kora-minimal',
      niche: 'Unisex Everyday Essentials',
      city: 'Sylhet',
      bio: 'Small-batch garment-dyed tees and relaxed trousers.',
      logoUrl: '/images/vendors/kora-logo.webp',
      bannerUrl: '/images/vendors/kora-cover.webp',
      status: VendorStatus.pending,
      commissionPct: null,
      ratingAvg: 0,
    },
    {
      email: 'archive@velourhouse.store',
      ownerName: 'Samira Khan',
      storeName: 'Velour House',
      slug: 'velour-house',
      niche: 'Evening Tailoring',
      city: 'Dhaka',
      bio: 'Evening suiting and structured coats.',
      logoUrl: '/images/vendors/monolith-logo.webp',
      bannerUrl: '/images/vendors/serein-cover.webp',
      status: VendorStatus.suspended,
      commissionPct: 12,
      ratingAvg: 4.2,
    },
  ];

  const vendors = [];
  for (const v of vendorSpecs) {
    const owner = await prisma.user.upsert({
      where: { email: v.email },
      update: {},
      create: {
        email: v.email,
        fullName: v.ownerName,
        passwordHash: vendorHash,
        role: UserRole.vendor,
        emailVerified: true,
      },
    });
    const vendor = await prisma.vendor.upsert({
      where: { slug: v.slug },
      update: {
        logoUrl: v.logoUrl,
        bannerUrl: v.bannerUrl,
      },
      create: {
        ownerId: owner.id,
        storeName: v.storeName,
        slug: v.slug,
        niche: v.niche,
        city: v.city,
        address: `${v.city}, Bangladesh`,
        bio: v.bio,
        logoUrl: v.logoUrl,
        bannerUrl: v.bannerUrl,
        status: v.status,
        commissionPct: v.commissionPct,
        ratingAvg: v.ratingAvg,
        kycDocs: { tradeLicensePath: `sandbox://private-kyc/${v.slug}-license.pdf` },
        payoutInfo: { method: 'bank', accountName: v.storeName, accountNo: '104200998811' },
      },
    });
    vendors.push(vendor);
  }

  const categoryDefs = [
    { name: 'Men', slug: 'men', imageUrl: '/images/categories/men.webp', sortOrder: 1 },
    { name: 'Women', slug: 'women', imageUrl: '/images/categories/women.webp', sortOrder: 2 },
    { name: 'Kids', slug: 'kids', imageUrl: '/images/categories/kids.webp', sortOrder: 3 },
    { name: 'Footwear', slug: 'footwear', imageUrl: '/images/categories/footwear.webp', sortOrder: 4 },
    { name: 'Accessories', slug: 'accessories', imageUrl: '/images/categories/accessories.webp', sortOrder: 5 },
    { name: 'Ethnic & Festive', slug: 'ethnic-festive', imageUrl: '/images/categories/ethnic.webp', sortOrder: 6 },
    { name: 'Outerwear', slug: 'outerwear', imageUrl: '/images/categories/outerwear.webp', sortOrder: 7 },
  ];

  const categories: Record<string, string> = {};
  for (const c of categoryDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { imageUrl: c.imageUrl },
      create: c,
    });
    categories[c.slug] = cat.id;
  }

  const subCatDefs = [
    { name: 'Shirts', slug: 'shirts', parentSlug: 'men', imageUrl: '/images/products/shirt-1.webp', sortOrder: 1 },
    { name: 'Trousers', slug: 'trousers', parentSlug: 'men', imageUrl: '/images/products/trouser-1.webp', sortOrder: 2 },
    { name: 'Knitwear', slug: 'knitwear', parentSlug: 'women', imageUrl: '/images/products/knit-1.webp', sortOrder: 3 },
    { name: 'Blazers', slug: 'blazers', parentSlug: 'women', imageUrl: '/images/products/blazer-1.webp', sortOrder: 4 },
  ];
  for (const sc of subCatDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: sc.slug },
      update: { imageUrl: sc.imageUrl },
      create: {
        name: sc.name,
        slug: sc.slug,
        parentId: categories[sc.parentSlug],
        imageUrl: sc.imageUrl,
        sortOrder: sc.sortOrder,
      },
    });
    categories[sc.slug] = cat.id;
  }

  let sizeChartTops = await prisma.sizeChart.findFirst({ where: { name: 'Standard Tops & Tailoring' } });
  if (!sizeChartTops) {
    sizeChartTops = await prisma.sizeChart.create({
      data: {
        name: 'Standard Tops & Tailoring',
        categoryHint: 'Shirts, Blazers, Outerwear',
        modelRef: 'Model is 5\'10" (178cm) wearing Size M',
        measurements: [
          { size: 'XS', chestCm: 96, waistCm: 84, shoulderCm: 43, sleeveCm: 61, lengthCm: 69 },
          { size: 'S', chestCm: 100, waistCm: 88, shoulderCm: 45, sleeveCm: 62, lengthCm: 71 },
          { size: 'M', chestCm: 106, waistCm: 94, shoulderCm: 47, sleeveCm: 64, lengthCm: 73 },
          { size: 'L', chestCm: 112, waistCm: 100, shoulderCm: 49, sleeveCm: 65, lengthCm: 75 },
          { size: 'XL', chestCm: 118, waistCm: 106, shoulderCm: 51, sleeveCm: 66, lengthCm: 77 },
        ],
      },
    });
  }

  const productList = [
    { title: 'Raw Linen Relaxed Shirt', slug: 'raw-linen-relaxed-shirt', cat: 'shirts', gender: 'Men', price: 3200, sale: 2650, fabric: '100% Organic Linen', gsm: 165, fit: FitType.relaxed, vIdx: 0, status: ProductStatus.published },
    { title: 'Pleated Wool-Blend Trouser', slug: 'pleated-wool-blend-trouser', cat: 'trousers', gender: 'Men', price: 4800, sale: null, fabric: '70% Virgin Wool, 30% Viscose', gsm: 240, fit: FitType.regular, vIdx: 0, status: ProductStatus.published },
    { title: 'Double-Breasted Sand Blazer', slug: 'double-breasted-sand-blazer', cat: 'blazers', gender: 'Women', price: 7900, sale: 6400, fabric: '65% Linen, 35% Cotton', gsm: 280, fit: FitType.relaxed, vIdx: 0, status: ProductStatus.published },
    { title: 'Merino Ribbed Mock-Neck', slug: 'merino-ribbed-mock-neck', cat: 'knitwear', gender: 'Women', price: 4200, sale: null, fabric: '100% Extra-Fine Merino', gsm: 260, fit: FitType.slim, vIdx: 2, status: ProductStatus.published },
    { title: 'Architectural Trench Coat', slug: 'architectural-trench-coat', cat: 'outerwear', gender: 'Women', price: 11500, sale: 9200, fabric: 'Water-Repellent Cotton Gabardine', gsm: 310, fit: FitType.oversized, vIdx: 2, status: ProductStatus.published },
    { title: 'Boxy Heavyweight Tee', slug: 'boxy-heavyweight-tee', cat: 'men', gender: 'Men', price: 1650, sale: 1350, fabric: '100% Combed Cotton', gsm: 275, fit: FitType.oversized, vIdx: 0, status: ProductStatus.published },
    { title: 'Handloom Khadi Panjabi', slug: 'handloom-khadi-panjabi', cat: 'ethnic-festive', gender: 'Men', price: 3900, sale: null, fabric: '100% Hand-Spun Khadi', gsm: 150, fit: FitType.regular, vIdx: 1, status: ProductStatus.published },
    { title: 'Jamdani Draped Tunic', slug: 'jamdani-draped-tunic', cat: 'ethnic-festive', gender: 'Women', price: 6800, sale: 5500, fabric: 'Muslin Silk Blend', gsm: 110, fit: FitType.relaxed, vIdx: 1, status: ProductStatus.published },
    { title: 'Minimalist Leather Derby', slug: 'minimalist-leather-derby', cat: 'footwear', gender: 'Men', price: 6500, sale: null, fabric: 'Full-Grain Calfskin', gsm: null, fit: FitType.regular, vIdx: 2, status: ProductStatus.published },
    { title: 'Square-Toe Ankle Boot', slug: 'square-toe-ankle-boot', cat: 'footwear', gender: 'Women', price: 7400, sale: 5900, fabric: 'Vegetable-Tanned Leather', gsm: null, fit: FitType.regular, vIdx: 2, status: ProductStatus.published },
    { title: 'Structured Canvas Tote', slug: 'structured-canvas-tote', cat: 'accessories', gender: 'Unisex', price: 2900, sale: null, fabric: '18oz Waxed Canvas & Leather', gsm: 510, fit: FitType.regular, vIdx: 1, status: ProductStatus.published },
    { title: 'Brushed Cashmere Scarf', slug: 'brushed-cashmere-scarf', cat: 'accessories', gender: 'Unisex', price: 3600, sale: 2800, fabric: '100% Inner Mongolian Cashmere', gsm: 210, fit: FitType.regular, vIdx: 2, status: ProductStatus.published },
    { title: 'Kids Organic Poplin Set', slug: 'kids-organic-poplin-set', cat: 'kids', gender: 'Kids', price: 2200, sale: null, fabric: '100% GOTS Organic Cotton', gsm: 145, fit: FitType.relaxed, vIdx: 1, status: ProductStatus.published },
    { title: 'Kids Quilted Liner Jacket', slug: 'kids-quilted-liner-jacket', cat: 'kids', gender: 'Kids', price: 3100, sale: 2490, fabric: 'Recycled Nylon & Cotton Fill', gsm: 220, fit: FitType.regular, vIdx: 2, status: ProductStatus.published },
    { title: 'Selvedge Denim Overshirt', slug: 'selvedge-denim-overshirt', cat: 'outerwear', gender: 'Men', price: 4600, sale: null, fabric: '12oz Japanese Selvedge', gsm: 340, fit: FitType.relaxed, vIdx: 0, status: ProductStatus.published },
    { title: 'Silk Bias-Cut Slip Dress', slug: 'silk-bias-cut-slip-dress', cat: 'women', gender: 'Women', price: 6200, sale: 4950, fabric: '100% Mulberry Silk', gsm: 120, fit: FitType.slim, vIdx: 0, status: ProductStatus.published },
    { title: 'Tailored Oxford Button-Down', slug: 'tailored-oxford-button-down', cat: 'shirts', gender: 'Men', price: 2850, sale: null, fabric: '100% Supima Cotton Oxford', gsm: 185, fit: FitType.regular, vIdx: 0, status: ProductStatus.published },
    { title: 'Wide-Leg Linen Culotte', slug: 'wide-leg-linen-culotte', cat: 'women', gender: 'Women', price: 3700, sale: null, fabric: '100% Belgian Linen', gsm: 175, fit: FitType.relaxed, vIdx: 0, status: ProductStatus.published },
    { title: 'Cropped Boucle Cardigan', slug: 'cropped-boucle-cardigan', cat: 'knitwear', gender: 'Women', price: 4500, sale: 3600, fabric: 'Alpaca Wool Blend', gsm: 290, fit: FitType.relaxed, vIdx: 2, status: ProductStatus.published },
    { title: 'Stand-Collar Mandarin Kurta', slug: 'stand-collar-mandarin-kurta', cat: 'ethnic-festive', gender: 'Men', price: 3400, sale: null, fabric: 'Slub Cotton-Silk', gsm: 155, fit: FitType.regular, vIdx: 1, status: ProductStatus.published },
    { title: 'Embroidered Organza Cape', slug: 'embroidered-organza-cape', cat: 'ethnic-festive', gender: 'Women', price: 5900, sale: null, fabric: 'Pure Silk Organza', gsm: 85, fit: FitType.oversized, vIdx: 1, status: ProductStatus.published },
    { title: 'Suede Minimalist Loafer', slug: 'suede-minimalist-loafer', cat: 'footwear', gender: 'Men', price: 5800, sale: 4800, fabric: 'Italian Split Suede', gsm: null, fit: FitType.regular, vIdx: 2, status: ProductStatus.published },
    { title: 'Nappa Leather Slide', slug: 'nappa-leather-slide', cat: 'footwear', gender: 'Women', price: 3400, sale: null, fabric: 'Soft Nappa Leather', gsm: null, fit: FitType.regular, vIdx: 2, status: ProductStatus.published },
    { title: 'Brushed Brass Buckle Belt', slug: 'brushed-brass-buckle-belt', cat: 'accessories', gender: 'Unisex', price: 1950, sale: null, fabric: 'Full-Grain Bridle Leather', gsm: null, fit: FitType.regular, vIdx: 0, status: ProductStatus.published },
    { title: 'Wool Felt Fedora Hat', slug: 'wool-felt-fedora-hat', cat: 'accessories', gender: 'Unisex', price: 2400, sale: 1900, fabric: '100% Australian Merino Felt', gsm: null, fit: FitType.regular, vIdx: 2, status: ProductStatus.published },
    { title: 'Double-Faced Wool Overcoat', slug: 'double-faced-wool-overcoat', cat: 'outerwear', gender: 'Men', price: 12800, sale: null, fabric: '90% Wool, 10% Cashmere', gsm: 450, fit: FitType.relaxed, vIdx: 2, status: ProductStatus.published },
    { title: 'Drawstring Chino Trouser', slug: 'drawstring-chino-trouser', cat: 'trousers', gender: 'Men', price: 3100, sale: 2550, fabric: 'Stretch Cotton Twill', gsm: 230, fit: FitType.slim, vIdx: 0, status: ProductStatus.published },
    { title: 'Single-Breasted Noir Blazer', slug: 'single-breasted-noir-blazer', cat: 'blazers', gender: 'Women', price: 7400, sale: null, fabric: 'Japanese Crepe', gsm: 265, fit: FitType.regular, vIdx: 0, status: ProductStatus.published },
    { title: 'Garment-Dyed Oversized Hoodie', slug: 'garment-dyed-oversized-hoodie', cat: 'men', gender: 'Unisex', price: 3500, sale: 2800, fabric: '100% French Terry', gsm: 420, fit: FitType.oversized, vIdx: 2, status: ProductStatus.published },
    { title: 'Pleated Poplin Midi Skirt', slug: 'pleated-poplin-midi-skirt', cat: 'women', gender: 'Women', price: 3950, sale: null, fabric: 'Crisp Cotton Poplin', gsm: 160, fit: FitType.relaxed, vIdx: 1, status: ProductStatus.published },
    { title: 'Kids Linen Collar Shirt', slug: 'kids-linen-collar-shirt', cat: 'kids', gender: 'Kids', price: 1850, sale: null, fabric: '100% Washed Linen', gsm: 140, fit: FitType.regular, vIdx: 1, status: ProductStatus.pending },
    { title: 'Woven Raffia Crossbody', slug: 'woven-raffia-crossbody', cat: 'accessories', gender: 'Women', price: 3200, sale: 2600, fabric: 'Natural Raffia & Calfskin', gsm: null, fit: FitType.regular, vIdx: 1, status: ProductStatus.pending },
    { title: 'Unbleached Khadi Wrap Coat', slug: 'unbleached-khadi-wrap-coat', cat: 'outerwear', gender: 'Women', price: 8900, sale: null, fabric: '100% Hand-Loomed Khadi', gsm: 320, fit: FitType.relaxed, vIdx: 1, status: ProductStatus.draft },
  ];

  const createdProducts = [];
  const colors = [
    { name: 'Alabaster', hex: '#EDEAE2' },
    { name: 'Obsidian', hex: '#18181B' },
    { name: 'Bronze', hex: '#8C6239' },
  ];
  const sizes = ['S', 'M', 'L', 'XL'];

  for (let idx = 0; idx < productList.length; idx++) {
    const p = productList[idx];
    const vendor = vendors[p.vIdx];
    const imgs = PRODUCT_IMAGE_SETS[p.cat] || PRODUCT_IMAGE_SETS.shirts;

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      await prisma.productImage.deleteMany({ where: { productId: existing.id } });
      await prisma.productImage.createMany({
        data: [
          { productId: existing.id, colorName: colors[0].name, url: imgs[0], sortOrder: 0 },
          { productId: existing.id, colorName: colors[1].name, url: imgs[1], sortOrder: 1 },
          { productId: existing.id, colorName: colors[2].name, url: imgs[2], sortOrder: 2 },
        ],
      });
      createdProducts.push(existing);
      continue;
    }

    const product = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        categoryId: categories[p.cat],
        sizeChartId: sizeChartTops.id,
        title: p.title,
        slug: p.slug,
        brandLine: vendor.storeName,
        shortDesc: `${p.fabric}. ${p.fit} silhouette.`,
        description: `Crafted in small batches by ${vendor.storeName}. Made from ${p.fabric} with clean internal French seams and tonal hardware.`,
        gender: p.gender,
        fabricSpec: p.fabric,
        gsmWeight: p.gsm,
        careNotes: 'Cold gentle wash or dry clean. Line dry in shade.',
        fitType: p.fit,
        basePrice: p.price,
        status: p.status,
        isFeatured: idx < 10,
        salesCount: (35 - idx) * 3,
        ratingAvg: 4.6 + (idx % 4) * 0.1,
        reviewCount: 4 + (idx % 5),
        images: {
          create: [
            { colorName: colors[0].name, url: imgs[0], sortOrder: 0 },
            { colorName: colors[1].name, url: imgs[1], sortOrder: 1 },
            { colorName: colors[2].name, url: imgs[2], sortOrder: 2 },
          ],
        },
        variants: {
          create: colors.flatMap((col, cIdx) =>
            sizes.map((sz, sIdx) => ({
              sku: `${p.slug.slice(0, 6).toUpperCase()}-${col.name.slice(0, 3).toUpperCase()}-${sz}-${idx}`,
              colorName: col.name,
              colorHex: col.hex,
              sizeLabel: sz,
              price: p.price,
              salePrice: p.sale,
              stockQty: idx === 0 && cIdx === 0 && sIdx === 1 ? 2 : 12 + ((idx + sIdx) % 10),
              reservedQty: 0,
            })),
          ),
        },
      },
    });
    createdProducts.push(product);
  }

  // Reviews
  if (createdProducts.length > 0) {
    await prisma.review.createMany({
      data: [
        {
          userId: customer.id,
          productId: createdProducts[0].id,
          rating: 5,
          fitFeedback: FitFeedback.true_to_size,
          comment: 'Exceptional linen drape and clean stitching. True to size for a relaxed cut.',
          vendorReply: 'Thank you for choosing Serein Studio.',
          repliedAt: new Date(),
        },
        {
          userId: customer.id,
          productId: createdProducts[1].id,
          rating: 5,
          fitFeedback: FitFeedback.runs_small,
          comment: 'Beautiful wool-blend fabric, though the waist runs slightly snug.',
        },
      ],
      skipDuplicates: true,
    });
  }

  // Coupons
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      type: CouponType.percentage,
      value: 10,
      minSpend: 1500,
      usageLimit: 500,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.coupon.upsert({
    where: { code: 'SEREIN500' },
    update: {},
    create: {
      vendorId: vendors[0].id,
      code: 'SEREIN500',
      type: CouponType.flat,
      value: 500,
      minSpend: 4000,
      usageLimit: 100,
      expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    },
  });

  // Campaigns (reset with clean local WebP paths)
  await prisma.flashSaleItem.deleteMany({});
  await prisma.campaign.deleteMany({});

  await prisma.campaign.createMany({
    data: [
      {
        type: CampaignType.announcement,
        title: 'Complimentary Express Shipping over BDT 3,500',
        sortOrder: 1,
      },
      {
        type: CampaignType.hero_slide,
        kicker: 'AUTUMN / WINTER ARCHIVE 04',
        title: 'Considered Tailoring. Built to Endure.',
        subtitle: 'Small-batch architectural garments from independent fashion houses.',
        imageUrl: '/images/banners/hero-1.webp',
        ctaLabel: 'Shop Collection',
        ctaHref: '/shop',
        sortOrder: 1,
      },
      {
        type: CampaignType.hero_slide,
        kicker: 'NEW CAPSULE',
        title: 'Handloom Khadi & Raw Linen.',
        subtitle: 'Breathable natural fibers woven in limited seasonal runs.',
        imageUrl: '/images/banners/hero-2.webp',
        ctaLabel: 'Explore Linen',
        ctaHref: '/collections/ethnic-festive',
        sortOrder: 2,
      },
      {
        type: CampaignType.side_promo,
        kicker: 'CAPSULE 01',
        title: 'The Linen Edit',
        imageUrl: '/images/banners/promo-linen.webp',
        ctaLabel: 'View Drop',
        ctaHref: '/collections/shirts',
        sortOrder: 1,
      },
      {
        type: CampaignType.side_promo,
        kicker: 'CAPSULE 02',
        title: 'Leather Footwear',
        imageUrl: '/images/banners/promo-footwear.webp',
        ctaLabel: 'Explore Pairs',
        ctaHref: '/collections/footwear',
        sortOrder: 2,
      },
      {
        type: CampaignType.lookbook_banner,
        kicker: 'EDITORIAL LOOKBOOK 01',
        title: 'Monochrome Tailoring',
        subtitle: 'Structured wool blazers and pleated trousers.',
        imageUrl: '/images/lookbook/tailoring.webp',
        ctaLabel: 'Shop Tailoring',
        ctaHref: '/collections/blazers',
        sortOrder: 1,
      },
      {
        type: CampaignType.lookbook_banner,
        kicker: 'EDITORIAL LOOKBOOK 02',
        title: 'Artisan Handloom',
        subtitle: 'Contemporary silhouettes in muslin and khadi.',
        imageUrl: '/images/lookbook/handloom.webp',
        ctaLabel: 'Shop Ethnic',
        ctaHref: '/collections/ethnic-festive',
        sortOrder: 2,
      },
    ],
  });

  const flashSale = await prisma.campaign.create({
    data: {
      type: CampaignType.flash_sale,
      title: 'Deals of the Day',
      kicker: 'LIMITED BATCH',
      startsAt: new Date(Date.now() - 3600 * 1000),
      endsAt: new Date(Date.now() + 18 * 3600 * 1000),
      isActive: true,
    },
  });

  for (const prod of createdProducts.slice(0, 5)) {
    await prisma.flashSaleItem.create({
      data: {
        campaignId: flashSale.id,
        productId: prod.id,
        vendorId: prod.vendorId,
        discountPct: 20,
        isApproved: true,
      },
    });
  }

  // Platform settings
  await prisma.platformSetting.upsert({
    where: { key: 'gateways' },
    update: {},
    create: {
      key: 'gateways',
      value: {
        stripe: true,
        sslcommerz: true,
        bkash: true,
        nagad: true,
        paypal: true,
        cod: { enabled: true, maxOrderCap: 15000, handlingFee: 60, requirePhoneOtp: false },
      },
    },
  });

  await prisma.platformSetting.upsert({
    where: { key: 'commerce' },
    update: {},
    create: {
      key: 'commerce',
      value: {
        defaultCommissionPct: 10,
        returnWindowDays: 7,
        exchangeWindowDays: 14,
        freeShippingThreshold: 3500,
        vatPct: 0,
        courierPartners: ['Steadfast', 'Pathao', 'RedX'],
      },
    },
  });

  // Ensure orders across statuses
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0 && createdProducts.length >= 3) {
    const v1 = await prisma.productVariant.findFirst({ where: { productId: createdProducts[0].id } });
    const v2 = await prisma.productVariant.findFirst({ where: { productId: createdProducts[6].id } });
    const v3 = await prisma.productVariant.findFirst({ where: { productId: createdProducts[4].id } });

    if (v1 && v2 && v3) {
      const order1 = await prisma.order.create({
        data: {
          orderNumber: 'RSH-2026-1001',
          userId: customer.id,
          shippingSnapshot: {
            recipient: 'Ayaat Rahman',
            phone: '+8801711000001',
            city: 'Dhaka',
            area: 'Banani',
            street: 'Road 11, House 42',
            postal: '1213',
          },
          subtotal: 7100,
          shippingTotal: 0,
          grandTotal: 7100,
          paymentMethod: PaymentMethod.stripe,
          paymentStatus: PaymentStatus.paid,
          subOrders: {
            create: [
              {
                vendorId: vendors[0].id,
                subTotal: 3200,
                commissionAmount: 320,
                vendorNet: 2880,
                escrowStatus: EscrowStatus.released,
                fulfillmentStatus: FulfillmentStatus.delivered,
                courierName: 'Steadfast',
                trackingNo: 'SF-882910',
                deliveredAt: new Date(Date.now() - 8 * 24 * 3600 * 1000),
                escrowReleaseAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
                items: {
                  create: {
                    variantId: v1.id,
                    titleSnapshot: createdProducts[0].title,
                    skuSnapshot: v1.sku,
                    size: v1.sizeLabel,
                    color: v1.colorName,
                    imageSnapshot: '/images/products/shirt-1.webp',
                    qty: 1,
                    unitPrice: 3200,
                  },
                },
              },
              {
                vendorId: vendors[1].id,
                subTotal: 3900,
                commissionAmount: 468,
                vendorNet: 3432,
                escrowStatus: EscrowStatus.held,
                fulfillmentStatus: FulfillmentStatus.shipped,
                courierName: 'Pathao',
                trackingNo: 'PT-441029',
                items: {
                  create: {
                    variantId: v2.id,
                    titleSnapshot: createdProducts[6].title,
                    skuSnapshot: v2.sku,
                    size: v2.sizeLabel,
                    color: v2.colorName,
                    imageSnapshot: '/images/products/dress-1.webp',
                    qty: 1,
                    unitPrice: 3900,
                  },
                },
              },
            ],
          },
          payments: {
            create: {
              gateway: PaymentMethod.stripe,
              gatewayTxId: 'pi_sandbox_1001',
              amount: 7100,
              status: PaymentStatus.paid,
              rawPayload: { mode: 'sandbox' },
            },
          },
        },
        include: { subOrders: { include: { items: true } } },
      });

      await prisma.order.create({
        data: {
          orderNumber: 'RSH-2026-1002',
          userId: customer.id,
          shippingSnapshot: {
            recipient: 'Ayaat Rahman',
            phone: '+8801711000001',
            city: 'Dhaka',
            area: 'Gulshan 2',
            street: 'Ave 71',
            postal: '1212',
          },
          subtotal: 9200,
          shippingTotal: 0,
          grandTotal: 9200,
          paymentMethod: PaymentMethod.bkash,
          paymentStatus: PaymentStatus.paid,
          subOrders: {
            create: {
              vendorId: vendors[2].id,
              subTotal: 9200,
              commissionAmount: 920,
              vendorNet: 8280,
              escrowStatus: EscrowStatus.held,
              fulfillmentStatus: FulfillmentStatus.packing,
              items: {
                create: {
                  variantId: v3.id,
                  titleSnapshot: createdProducts[4].title,
                  skuSnapshot: v3.sku,
                  size: v3.sizeLabel,
                  color: v3.colorName,
                  imageSnapshot: '/images/products/coat-1.webp',
                  qty: 1,
                  unitPrice: 9200,
                },
              },
            },
          },
        },
      });

      await prisma.vendorPayout.create({
        data: {
          vendorId: vendors[0].id,
          amount: 2880,
          method: 'bank',
          target: '104200998811',
          status: PayoutStatus.requested,
        },
      });

      await prisma.returnExchange.create({
        data: {
          subOrderId: order1.subOrders[0].id,
          orderItemId: order1.subOrders[0].items[0].id,
          userId: customer.id,
          requestType: ReturnRequestType.size_exchange,
          targetVariantId: v1.id,
          reason: 'Prefer one size up for relaxed shoulder fit',
          status: ReturnStatus.pending,
        },
      });

      const ticket = await prisma.supportTicket.create({
        data: {
          userId: customer.id,
          orderId: order1.id,
          subject: 'Courier delivery window inquiry',
          status: TicketStatus.open,
        },
      });

      await prisma.supportMessage.create({
        data: {
          ticketId: ticket.id,
          senderId: customer.id,
          body: 'Could you share the expected delivery time for the second package?',
        },
      });

      await prisma.auditLog.create({
        data: {
          actorId: admin.id,
          action: 'SYSTEM_SEED_INITIALIZED',
          entityType: 'platform',
          entityId: 'seed',
          metadata: { productsSeeded: createdProducts.length },
        },
      });
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
