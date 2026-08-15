"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Key, Bot } from "lucide-react";

export function SettingsForm({
  agentStatus,
  hasApiKey,
}: {
  agentStatus: string;
  hasApiKey: boolean;
}) {
  const [provider, setProvider] = useState("OPENAI");
  const [apiKey, setApiKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [keys, setKeys] = useState<Array<{ provider: string }>>([]);

  useEffect(() => {
    fetch("/api/settings/api-keys")
      .then((r) => r.json())
      .then((data) => setKeys(data.keys || []))
      .catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/settings/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, apiKey }),
      });

      if (!res.ok) throw new Error("Failed to save");
      setMessage("API key saved. Agent will restart to apply changes.");
      setApiKey("");
      const data = await res.json();
      if (data.saved) {
        const keysRes = await fetch("/api/settings/api-keys");
        const keysData = await keysRes.json();
        setKeys(keysData.keys || []);
      }
    } catch {
      setMessage("Failed to save API key");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-3 mb-4">
          <Bot className="w-6 h-6 text-indigo-400" />
          <h2 className="text-lg font-semibold">Agent Status</h2>
        </div>
        <p className="text-sm text-zinc-400">
          Status: <span className="text-white font-medium">{agentStatus}</span>
        </p>
      </section>

      <section className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-3 mb-4">
          <Key className="w-6 h-6 text-indigo-400" />
          <h2 className="text-lg font-semibold">LLM API Key (BYOK)</h2>
        </div>
        <p className="text-sm text-zinc-400 mb-4">
          Provide your own API key for OpenAI, Anthropic, or OpenRouter. Keys are
          encrypted at rest.
        </p>

        {keys.length > 0 && (
          <div className="mb-4 text-sm text-green-400">
            Configured providers: {keys.map((k) => k.provider).join(", ")}
          </div>
        )}

        {!hasApiKey && keys.length === 0 && (
          <div className="mb-4 p-3 bg-amber-950/50 border border-amber-800 rounded-lg text-amber-300 text-sm">
            Add an API key so your agent can respond to messages.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1">Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full px-4 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-sm"
            >
              <option value="OPENAI">OpenAI</option>
              <option value="ANTHROPIC">Anthropic</option>
              <option value="OPENROUTER">OpenRouter</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-4 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-sm"
              required
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition"
          >
            {saving ? "Saving..." : "Save API Key"}
          </button>
        </form>

        {message && (
          <p className="mt-4 text-sm text-zinc-300">{message}</p>
        )}
      </section>
    </div>
  );
}

export function SettingsNav() {
  return (
    <header className="border-b border-zinc-800 px-6 py-4 flex items-center gap-4">
      <Link href="/dashboard" className="text-zinc-400 hover:text-white">
        <ArrowLeft className="w-5 h-5" />
      </Link>
      <h1 className="font-semibold">Settings</h1>
    </header>
  );
}
