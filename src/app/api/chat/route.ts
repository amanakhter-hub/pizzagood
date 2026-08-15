import { NextResponse } from "next/server";
import { requireActiveSubscriptionApi } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getHermesAgentForUser, streamHermesChat } from "@/lib/hermes-proxy";
import { MessageRole } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const user = await requireActiveSubscriptionApi();
    const { message, sessionId } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const subscription = user.subscription!;
    if (subscription.messagesUsed >= subscription.plan.maxMessages) {
      return NextResponse.json({ error: "Message limit reached" }, { status: 429 });
    }

    const agent = await getHermesAgentForUser(user.id);
    if (!agent) {
      return NextResponse.json(
        { error: "Agent not ready. Please wait for provisioning to complete." },
        { status: 503 }
      );
    }

    let chatSession = sessionId
      ? await prisma.chatSession.findFirst({
          where: { id: sessionId, userId: user.id },
          include: { messages: { orderBy: { createdAt: "asc" }, take: 50 } },
        })
      : null;

    if (!chatSession) {
      chatSession = await prisma.chatSession.create({
        data: {
          userId: user.id,
          agentInstanceId: agent.agentInstanceId,
          title: message.slice(0, 50),
        },
        include: { messages: true },
      });
    }

    await prisma.chatMessage.create({
      data: {
        sessionId: chatSession.id,
        role: MessageRole.USER,
        content: message,
      },
    });

    const history = [
      ...chatSession.messages.map((m) => ({
        role: m.role.toLowerCase(),
        content: m.content,
      })),
      { role: "user", content: message },
    ];

    const hermesResponse = await streamHermesChat({
      agent,
      messages: history,
      hermesSessionId: chatSession.hermesSessionId,
    });

    if (!hermesResponse.ok || !hermesResponse.body) {
      const errorText = await hermesResponse.text();
      return NextResponse.json(
        { error: `Hermes API error: ${errorText}` },
        { status: hermesResponse.status }
      );
    }

    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { messagesUsed: { increment: 1 } },
    });

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    let assistantContent = "";

    const stream = new ReadableStream({
      async start(controller) {
        const reader = hermesResponse.body!.getReader();
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "session", sessionId: chatSession!.id })}\n\n`
          )
        );

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;
              const data = line.slice(6);
              if (data === "[DONE]") continue;

              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  assistantContent += delta;
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({ type: "token", content: delta })}\n\n`
                    )
                  );
                }
              } catch {
                // skip malformed SSE chunks
              }
            }
          }

          if (assistantContent) {
            await prisma.chatMessage.create({
              data: {
                sessionId: chatSession!.id,
                role: MessageRole.ASSISTANT,
                content: assistantContent,
              },
            });
          }

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
        } catch {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "error", message: "Stream interrupted" })}\n\n`
            )
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json({ error: "Chat request failed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const user = await requireActiveSubscriptionApi();

    const sessions = await prisma.chatSession.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 20,
      include: {
        messages: { orderBy: { createdAt: "asc" }, take: 1 },
      },
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Sessions error:", error);
    return NextResponse.json({ error: "Failed to load sessions" }, { status: 500 });
  }
}
