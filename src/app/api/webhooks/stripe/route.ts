import { NextResponse } from "next/server";
import { stripe, getStripeWebhookSecret } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { enqueueProvisionJob } from "@/lib/queue";
import { SubscriptionStatus } from "@prisma/client";
import Stripe from "stripe";

function mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  switch (status) {
    case "active":
      return SubscriptionStatus.ACTIVE;
    case "past_due":
      return SubscriptionStatus.PAST_DUE;
    case "canceled":
      return SubscriptionStatus.CANCELED;
    case "trialing":
      return SubscriptionStatus.TRIALING;
    default:
      return SubscriptionStatus.INCOMPLETE;
  }
}

function getSubscriptionPeriod(sub: Stripe.Subscription): {
  start: Date | null;
  end: Date | null;
} {
  const item = sub.items?.data?.[0];
  if (!item) return { start: null, end: null };
  return {
    start: new Date(item.current_period_start * 1000),
    end: new Date(item.current_period_end * 1000),
  };
}

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, getStripeWebhookSecret());
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const planId = session.metadata?.planId;
        const subscriptionId = session.subscription as string;

        if (!userId || !planId || !subscriptionId) break;

        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        const period = getSubscriptionPeriod(sub);

        await prisma.subscription.upsert({
          where: { userId },
          create: {
            userId,
            planId,
            stripeSubscriptionId: subscriptionId,
            status: mapStripeStatus(sub.status),
            currentPeriodStart: period.start,
            currentPeriodEnd: period.end,
          },
          update: {
            planId,
            stripeSubscriptionId: subscriptionId,
            status: mapStripeStatus(sub.status),
            currentPeriodStart: period.start,
            currentPeriodEnd: period.end,
          },
        });

        await enqueueProvisionJob({ userId, action: "provision" });
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const existing = await prisma.subscription.findUnique({
          where: { stripeSubscriptionId: sub.id },
        });
        if (!existing) break;

        const period = getSubscriptionPeriod(sub);

        await prisma.subscription.update({
          where: { id: existing.id },
          data: {
            status: mapStripeStatus(sub.status),
            currentPeriodStart: period.start,
            currentPeriodEnd: period.end,
            cancelAtPeriodEnd: sub.cancel_at_period_end,
          },
        });
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const existing = await prisma.subscription.findUnique({
          where: { stripeSubscriptionId: sub.id },
        });
        if (!existing) break;

        await prisma.subscription.update({
          where: { id: existing.id },
          data: { status: SubscriptionStatus.CANCELED },
        });

        await enqueueProvisionJob({ userId: existing.userId, action: "teardown" });
        break;
      }
    }
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
