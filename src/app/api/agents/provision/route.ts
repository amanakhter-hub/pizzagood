import { NextResponse } from "next/server";
import { requireAuthApi } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { enqueueProvisionJob } from "@/lib/queue";

export async function POST(request: Request) {
  try {
    const user = await requireAuthApi();
    const { action } = await request.json();

    if (!["provision", "teardown", "restart"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (!user.isAdmin && action !== "restart") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await enqueueProvisionJob({ userId: user.id, action });

    return NextResponse.json({ queued: true });
  } catch (error) {
    console.error("Provision enqueue error:", error);
    return NextResponse.json({ error: "Failed to enqueue job" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const user = await requireAuthApi();

    const agent = await prisma.agentInstance.findUnique({
      where: { userId: user.id },
      include: { vpsHost: true },
    });

    if (!agent) {
      return NextResponse.json({ status: "none" });
    }

    let healthy = false;
    if (agent.status === "RUNNING" && agent.internalUrl) {
      try {
        const res = await fetch(`${agent.internalUrl}/health`, {
          signal: AbortSignal.timeout(5000),
        });
        healthy = res.ok;
      } catch {
        healthy = false;
      }
    }

    return NextResponse.json({
      status: agent.status,
      healthy,
      provisionedAt: agent.provisionedAt,
      errorMessage: agent.errorMessage,
      vpsHost: agent.vpsHost?.name,
    });
  } catch (error) {
    console.error("Agent status error:", error);
    return NextResponse.json({ error: "Failed to get status" }, { status: 500 });
  }
}
