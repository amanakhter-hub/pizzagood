import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();

    const [users, subscriptions, agents, hosts] = await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true,
          email: true,
          name: true,
          isAdmin: true,
          createdAt: true,
          subscription: { select: { status: true, plan: { select: { name: true } } } },
          agentInstance: { select: { status: true } },
        },
      }),
      prisma.subscription.findMany({
        include: { user: { select: { email: true } }, plan: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.agentInstance.findMany({
        include: {
          user: { select: { email: true } },
          vpsHost: { select: { name: true, ipAddress: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.vpsHost.findMany({ orderBy: { name: "asc" } }),
    ]);

    return NextResponse.json({ users, subscriptions, agents, hosts });
  } catch (error) {
    console.error("Admin API error:", error);
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}
