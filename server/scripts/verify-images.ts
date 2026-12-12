import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const CLIENT_PUBLIC = path.resolve(__dirname, '../../client/public');

async function verify(): Promise<void> {
  const missing: string[] = [];
  const external: string[] = [];

  const checkUrl = (ctx: string, url: string | null | undefined) => {
    if (!url) return;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      if (!url.includes('supabase.co')) {
        external.push(`${ctx}: ${url}`);
      }
      return;
    }
    const diskPath = path.join(CLIENT_PUBLIC, url.replace(/^\//, ''));
    if (!fs.existsSync(diskPath) || fs.statSync(diskPath).size === 0) {
      missing.push(`${ctx}: ${url} -> ${diskPath}`);
    }
  };

  const [categories, vendors, productImages, campaigns] = await Promise.all([
    prisma.category.findMany({ select: { slug: true, imageUrl: true } }),
    prisma.vendor.findMany({ select: { slug: true, logoUrl: true, bannerUrl: true } }),
    prisma.productImage.findMany({ select: { id: true, productId: true, url: true } }),
    prisma.campaign.findMany({ select: { id: true, type: true, imageUrl: true } }),
  ]);

  for (const c of categories) checkUrl(`category:${c.slug}`, c.imageUrl);
  for (const v of vendors) {
    checkUrl(`vendor-logo:${v.slug}`, v.logoUrl);
    checkUrl(`vendor-banner:${v.slug}`, v.bannerUrl);
  }
  for (const img of productImages) checkUrl(`product-image:${img.productId}`, img.url);
  for (const camp of campaigns) checkUrl(`campaign:${camp.type}:${camp.id}`, camp.imageUrl);

  const productsWithout3Images = await prisma.product.findMany({
    select: { slug: true, _count: { select: { images: true } } },
  });
  const under3 = productsWithout3Images.filter((p) => p._count.images < 3);

  if (external.length > 0 || missing.length > 0 || under3.length > 0) {
    console.error('IMAGE AUDIT FAILED:');
    if (external.length) console.error('External hotlinks found:\n', external.join('\n'));
    if (missing.length) console.error('Missing files on disk:\n', missing.join('\n'));
    if (under3.length) console.error('Products with < 3 images:\n', under3.map((p) => p.slug).join(', '));
    process.exit(1);
  }

  console.log(
    `IMAGE AUDIT PASSED: ${categories.length} categories, ${vendors.length} vendors, ${productImages.length} product images, ${campaigns.length} campaigns verified.`,
  );
}

verify()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
