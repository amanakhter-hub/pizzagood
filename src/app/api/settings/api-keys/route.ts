import { NextResponse } from "next/server";
import { requireAuthApi } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/encryption";
import { ApiKeyProvider } from "@prisma/client";
import { enqueueProvisionJob } from "@/lib/queue";

export async function GET() {
  try {
    const user = await requireAuthApi();
    const keys = await prisma.userApiKey.findMany({
      where: { userId: user.id },
      select: { provider: true, createdAt: true, updatedAt: true },
    });
    return NextResponse.json({ keys });
  } catch {
    return NextResponse.json({ error: "Failed to load API keys" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuthApi();
    const { provider, apiKey } = await request.json();

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json({ error: "API key is required" }, { status: 400 });
    }

    const validProviders = Object.values(ApiKeyProvider);
    const keyProvider = validProviders.includes(provider)
      ? provider
      : ApiKeyProvider.OPENAI;

    await prisma.userApiKey.upsert({
      where: { userId_provider: { userId: user.id, provider: keyProvider } },
      create: {
        userId: user.id,
        provider: keyProvider,
        encryptedKey: encrypt(apiKey),
      },
      update: {
        encryptedKey: encrypt(apiKey),
      },
    });

    if (user.agentInstance?.status === "RUNNING") {
      await enqueueProvisionJob({ userId: user.id, action: "restart" });
    }

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("API key save error:", error);
    return NextResponse.json({ error: "Failed to save API key" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireAuthApi();
    const { provider } = await request.json();

    await prisma.userApiKey.deleteMany({
      where: { userId: user.id, provider },
    });

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete API key" }, { status: 500 });
  }
}
