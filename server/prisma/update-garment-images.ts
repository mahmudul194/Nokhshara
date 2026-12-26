import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const GARMENT_IMAGE_MAP: Record<string, string> = {
  'raw-linen-relaxed-shirt': '/images/products/raw-linen-relaxed-shirt.webp',
  'sky-blue-belted-wool-coat': '/images/products/sky-blue-belted-wool-coat.webp',
  'ivory-crochet-fringe-poncho': '/images/products/ivory-crochet-fringe-poncho.webp',
  'camel-belted-wrap-overcoat': '/images/products/camel-belted-wrap-overcoat.webp',
  'sand-graphic-crewneck-tee': '/images/products/sand-graphic-crewneck-tee.webp',
  'striped-oxford-dress-shirt': '/images/products/striped-oxford-dress-shirt.webp',
  'botanical-floral-wrap-dress': '/images/products/botanical-floral-wrap-dress.webp',
  'chestnut-double-monk-shoe': '/images/products/chestnut-double-monk-shoe.webp',
  'tan-canvas-low-top-sneaker': '/images/products/tan-canvas-low-top-sneaker.webp',
  'obsidian-commuter-backpack': '/images/products/obsidian-commuter-backpack.webp',
  'black-quilted-leather-bag': '/images/products/black-quilted-leather-bag.webp',
  'essential-combed-cotton-tees': '/images/products/essential-combed-cotton-tees.webp',
  'terracotta-zip-bomber-jacket': '/images/products/terracotta-zip-bomber-jacket.webp',
  'blush-cuffed-cargo-trouser': '/images/products/blush-cuffed-cargo-trouser.webp',
  'emerald-tartan-wool-coat': '/images/products/emerald-tartan-wool-coat.webp',
  'black-moto-leather-jacket': '/images/products/black-moto-leather-jacket.webp',
  'teal-suede-derby-brogue': '/images/products/teal-suede-derby-brogue.webp',
  'obsidian-minimalist-crew-tee': '/images/products/obsidian-minimalist-crew-tee.webp',
  'pleated-wool-blend-trouser': '/images/products/pleated-wool-blend-trouser.webp',
  'midnight-tailored-suit-blazer': '/images/products/midnight-tailored-suit-blazer.webp',
  'ivory-eyelet-off-shoulder-dress': '/images/products/ivory-eyelet-off-shoulder-dress.webp',
  'olive-utility-field-jacket': '/images/products/olive-utility-field-jacket.webp',
  // Pending / draft items mapped cleanly too
  'unbleached-linen-wrap-coat': '/images/products/camel-belted-wrap-overcoat.webp',
};

const KEEP_PRIMARY_ONLY: Record<string, string> = {};

async function run() {
  const all = { ...GARMENT_IMAGE_MAP, ...KEEP_PRIMARY_ONLY };
  let updated = 0;
  for (const [slug, url] of Object.entries(all)) {
    const prod = await prisma.product.findUnique({ where: { slug } });
    if (!prod) {
      console.log('skip (not found):', slug);
      continue;
    }
    await prisma.$transaction([
      prisma.productImage.deleteMany({ where: { productId: prod.id } }),
      prisma.productImage.create({
        data: {
          productId: prod.id,
          url,
          sortOrder: 0,
        },
      }),
    ]);
    updated++;
    console.log('updated:', slug, '=>', url);
  }
  console.log('total updated:', updated);
  await prisma.$disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
