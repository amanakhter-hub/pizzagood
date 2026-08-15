import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  const expectedToken = process.env.VPS_HEARTBEAT_TOKEN;

  if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { hostname, currentLoad, capacity } = await request.json();

  const host = await prisma.vpsHost.findFirst({ where: { hostname } });
  if (!host) {
    return NextResponse.json({ error: "Host not found" }, { status: 404 });
  }

  await prisma.vpsHost.update({
    where: { id: host.id },
    data: {
      lastHeartbeat: new Date(),
      ...(currentLoad !== undefined && { currentLoad }),
      ...(capacity !== undefined && { capacity }),
    },
  });

  return NextResponse.json({ ok: true });
}
