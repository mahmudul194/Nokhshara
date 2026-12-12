import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.supportMessage.deleteMany(),
    prisma.supportTicket.deleteMany(),
    prisma.newsletterSubscriber.deleteMany(),
    prisma.flashSaleItem.deleteMany(),
    prisma.campaign.deleteMany(),
    prisma.review.deleteMany(),
    prisma.coupon.deleteMany(),
    prisma.returnExchange.deleteMany(),
    prisma.vendorPayout.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.vendorSubOrder.deleteMany(),
    prisma.order.deleteMany(),
    prisma.stockReservation.deleteMany(),
    prisma.cartItem.deleteMany(),
    prisma.cart.deleteMany(),
    prisma.wishlistItem.deleteMany(),
    prisma.address.deleteMany(),
    prisma.productImage.deleteMany(),
    prisma.productVariant.deleteMany(),
    prisma.product.deleteMany(),
    prisma.sizeChart.deleteMany(),
    prisma.category.deleteMany(),
    prisma.vendorFollower.deleteMany(),
    prisma.vendor.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.otpCode.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.oAuthAccount.deleteMany(),
    prisma.user.deleteMany({
      where: { role: { not: UserRole.admin } },
    }),
  ]);

  const adminCount = await prisma.user.count({ where: { role: UserRole.admin } });
  const vendorCount = await prisma.vendor.count();
  const categoryCount = await prisma.category.count();
  const productCount = await prisma.product.count();
  const campaignCount = await prisma.campaign.count();

  console.log(
    JSON.stringify({
      cleared: true,
      remainingAdmins: adminCount,
      vendors: vendorCount,
      categories: categoryCount,
      products: productCount,
      campaigns: campaignCount,
    }),
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
