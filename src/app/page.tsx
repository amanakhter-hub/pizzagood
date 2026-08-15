import Link from "next/link";
import { auth } from "@/lib/auth";
import { Bot, Zap, Shield, MessageSquare } from "lucide-react";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="min-h-screen">
      <header className="border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="w-8 h-8 text-indigo-400" />
            <span className="text-xl font-bold">Hermes Platform</span>
          </div>
          <nav className="flex items-center gap-4">
            {session ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition"
              >
                Get Started
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-6 py-24 text-center">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Your Hermes Agent,
            <br />
            <span className="text-indigo-400">Ready in Minutes</span>
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
            Subscribe and get a pre-installed Hermes AI agent on shared VPS
            infrastructure. Chat with your agent through our built-in panel — no
            setup required.
          </p>
          <Link
            href={session ? "/dashboard" : "/login"}
            className="inline-flex px-8 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-lg font-medium transition"
          >
            Start Your Agent
          </Link>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Zap className="w-6 h-6 text-indigo-400" />}
            title="Instant Provisioning"
            description="Your Hermes agent is automatically deployed on our shared VPS pool after subscription."
          />
          <FeatureCard
            icon={<MessageSquare className="w-6 h-6 text-indigo-400" />}
            title="Built-in Chat Panel"
            description="Communicate with your agent through a clean web interface with streaming responses."
          />
          <FeatureCard
            icon={<Shield className="w-6 h-6 text-indigo-400" />}
            title="Isolated & Secure"
            description="Each subscriber gets their own Docker container with encrypted API keys and isolated data."
          />
        </section>

        <section className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            <PricingCard
              name="Starter"
              price="$9"
              features={[
                "1,000 messages/month",
                "Shared VPS instance",
                "BYOK (bring your own API key)",
                "Built-in chat panel",
              ]}
            />
            <PricingCard
              name="Pro"
              price="$29"
              features={[
                "10,000 messages/month",
                "Priority provisioning",
                "BYOK (bring your own API key)",
                "Built-in chat panel",
              ]}
              highlighted
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800 py-8 text-center text-zinc-500 text-sm">
        Hermes Platform — Powered by Nous Research Hermes Agent
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50">
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-zinc-400">{description}</p>
    </div>
  );
}

function PricingCard({
  name,
  price,
  features,
  highlighted,
}: {
  name: string;
  price: string;
  features: string[];
  highlighted?: boolean;
}) {
  return (
    <div
      className={`p-8 rounded-xl border ${
        highlighted ? "border-indigo-500 bg-indigo-950/30" : "border-zinc-800 bg-zinc-900/50"
      }`}
    >
      <h3 className="text-xl font-semibold mb-1">{name}</h3>
      <div className="mb-6">
        <span className="text-4xl font-bold">{price}</span>
        <span className="text-zinc-400">/mo</span>
      </div>
      <ul className="space-y-3">
        {features.map((f) => (
          <li key={f} className="text-zinc-300 text-sm flex items-center gap-2">
            <span className="text-indigo-400">✓</span> {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
