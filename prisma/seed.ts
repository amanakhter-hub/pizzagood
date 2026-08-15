import { PrismaClient, SubscriptionStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const starterPlan = await prisma.plan.upsert({
    where: { slug: "starter" },
    update: {},
    create: {
      name: "Starter",
      slug: "starter",
      description: "Your own Hermes agent on shared VPS with 1,000 messages/month",
      priceCents: 900,
      stripePriceId: process.env.STRIPE_STARTER_PRICE_ID || "price_starter_placeholder",
      maxMessages: 1000,
      vpsTier: "standard",
    },
  });

  const proPlan = await prisma.plan.upsert({
    where: { slug: "pro" },
    update: {},
    create: {
      name: "Pro",
      slug: "pro",
      description: "Higher limits and priority provisioning",
      priceCents: 2900,
      stripePriceId: process.env.STRIPE_PRO_PRICE_ID || "price_pro_placeholder",
      maxMessages: 10000,
      vpsTier: "priority",
    },
  });

  await prisma.vpsHost.upsert({
    where: { id: "default-host" },
    update: {},
    create: {
      id: "default-host",
      name: "Default VPS",
      hostname: "vps-01.hermes.local",
      ipAddress: process.env.VPS_IP_ADDRESS || "127.0.0.1",
      capacity: 10,
      currentLoad: 0,
      portRangeStart: 18000,
      portRangeEnd: 19999,
      isActive: true,
    },
  });

  console.log("Seeded plans:", { starterPlan: starterPlan.slug, proPlan: proPlan.slug });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
