import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SubscriptionStatus } from "@prisma/client";
import { redirect } from "next/navigation";

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;

  return prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      subscription: { include: { plan: true } },
      agentInstance: { include: { vpsHost: true } },
      apiKeys: true,
    },
  });
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAuthApi() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function requireActiveSubscription() {
  const user = await requireAuth();
  const sub = user.subscription;
  if (
    !sub ||
    (sub.status !== SubscriptionStatus.ACTIVE &&
      sub.status !== SubscriptionStatus.TRIALING)
  ) {
    redirect("/dashboard?subscribe=required");
  }
  return user;
}

export async function requireActiveSubscriptionApi() {
  const user = await requireAuthApi();
  const sub = user.subscription;
  if (
    !sub ||
    (sub.status !== SubscriptionStatus.ACTIVE &&
      sub.status !== SubscriptionStatus.TRIALING)
  ) {
    throw new Error("Active subscription required");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (!user.isAdmin) redirect("/dashboard");
  return user;
}
