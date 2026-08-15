import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/encryption";
import { SubscriptionStatus } from "@prisma/client";

export type HermesAgentConfig = {
  internalUrl: string;
  apiKey: string;
  agentInstanceId: string;
};

export async function getHermesAgentForUser(
  userId: string
): Promise<HermesAgentConfig | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      agentInstance: true,
    },
  });

  if (!user?.subscription) return null;
  if (
    user.subscription.status !== SubscriptionStatus.ACTIVE &&
    user.subscription.status !== SubscriptionStatus.TRIALING
  ) {
    return null;
  }

  const agent = user.agentInstance;
  if (!agent || agent.status !== "RUNNING" || !agent.internalUrl || !agent.encryptedApiKey) {
    return null;
  }

  return {
    internalUrl: agent.internalUrl,
    apiKey: decrypt(agent.encryptedApiKey),
    agentInstanceId: agent.id,
  };
}

export async function streamHermesChat(params: {
  agent: HermesAgentConfig;
  messages: Array<{ role: string; content: string }>;
  hermesSessionId: string;
}): Promise<Response> {
  const { agent, messages, hermesSessionId } = params;

  const response = await fetch(`${agent.internalUrl}/v1/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${agent.apiKey}`,
      "Content-Type": "application/json",
      "X-Hermes-Session-Id": hermesSessionId,
    },
    body: JSON.stringify({
      model: "hermes-agent",
      messages,
      stream: true,
    }),
  });

  return response;
}
