import Link from "next/link";
import { requireAuth } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Bot, MessageSquare, Settings, CreditCard } from "lucide-react";
import { SubscribeButton } from "@/components/SubscribeButton";
import { AgentStatusCard } from "@/components/AgentStatusCard";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ subscribe?: string; success?: string }>;
}) {
  const user = await requireAuth();
  const params = await searchParams;
  const plans = await prisma.plan.findMany({ where: { isActive: true } });

  const hasActiveSub =
    user.subscription?.status === "ACTIVE" || user.subscription?.status === "TRIALING";

  return (
    <div className="min-h-screen">
      <DashboardNav email={user.email} isAdmin={user.isAdmin} />

      <main className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-zinc-400 mb-8">Welcome back, {user.name || user.email}</p>

        {params.success && (
          <div className="mb-6 p-4 bg-green-950/50 border border-green-800 rounded-lg text-green-300">
            Subscription activated! Your agent is being provisioned.
          </div>
        )}

        {params.subscribe === "required" && !hasActiveSub && (
          <div className="mb-6 p-4 bg-amber-950/50 border border-amber-800 rounded-lg text-amber-300">
            An active subscription is required to access chat and agent features.
          </div>
        )}

        <div className="grid gap-6">
          <AgentStatusCard initialStatus={user.agentInstance?.status || "none"} />

          {!hasActiveSub ? (
            <section className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-400" />
                Choose a Plan
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 rounded-lg border border-zinc-700 flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="font-semibold">{plan.name}</h3>
                      <p className="text-2xl font-bold mt-1">
                        ${(plan.priceCents / 100).toFixed(0)}
                        <span className="text-sm text-zinc-400 font-normal">/mo</span>
                      </p>
                      <p className="text-sm text-zinc-400 mt-2">{plan.description}</p>
                    </div>
                    <SubscribeButton planSlug={plan.slug} className="mt-4" />
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <section className="grid md:grid-cols-2 gap-4">
              <QuickLink
                href="/chat"
                icon={<MessageSquare className="w-5 h-5" />}
                title="Chat with Agent"
                description="Open the chat panel"
              />
              <QuickLink
                href="/settings"
                icon={<Settings className="w-5 h-5" />}
                title="Settings"
                description="API keys and agent config"
              />
            </section>
          )}

          {hasActiveSub && user.subscription && (
            <section className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <h2 className="text-lg font-semibold mb-3">Subscription</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-zinc-400">Plan</span>
                  <p className="font-medium">{user.subscription.plan.name}</p>
                </div>
                <div>
                  <span className="text-zinc-400">Status</span>
                  <p className="font-medium">{user.subscription.status}</p>
                </div>
                <div>
                  <span className="text-zinc-400">Messages Used</span>
                  <p className="font-medium">
                    {user.subscription.messagesUsed} / {user.subscription.plan.maxMessages}
                  </p>
                </div>
                {user.subscription.currentPeriodEnd && (
                  <div>
                    <span className="text-zinc-400">Renews</span>
                    <p className="font-medium">
                      {user.subscription.currentPeriodEnd.toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function DashboardNav({ email, isAdmin }: { email: string; isAdmin: boolean }) {
  return (
    <header className="border-b border-zinc-800">
      <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-indigo-400" />
          <span className="font-bold">Hermes Platform</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/chat" className="text-zinc-400 hover:text-white">
            Chat
          </Link>
          <Link href="/settings" className="text-zinc-400 hover:text-white">
            Settings
          </Link>
          {isAdmin && (
            <Link href="/admin" className="text-zinc-400 hover:text-white">
              Admin
            </Link>
          )}
          <span className="text-zinc-500">{email}</span>
        </nav>
      </div>
    </header>
  );
}

function QuickLink({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:border-indigo-500/50 transition group"
    >
      <div className="text-indigo-400 mb-3">{icon}</div>
      <h3 className="font-semibold group-hover:text-indigo-300">{title}</h3>
      <p className="text-sm text-zinc-400">{description}</p>
    </Link>
  );
}
