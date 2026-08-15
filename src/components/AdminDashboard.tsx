"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type AdminData = {
  users: Array<{
    id: string;
    email: string;
    name: string | null;
    isAdmin: boolean;
    createdAt: string;
    subscription: { status: string; plan: { name: string } } | null;
    agentInstance: { status: string } | null;
  }>;
  subscriptions: Array<{
    id: string;
    status: string;
    user: { email: string };
    plan: { name: string };
  }>;
  agents: Array<{
    id: string;
    status: string;
    containerName: string | null;
    apiPort: number | null;
    user: { email: string };
    vpsHost: { name: string; ipAddress: string } | null;
  }>;
  hosts: Array<{
    id: string;
    name: string;
    hostname: string;
    ipAddress: string;
    capacity: number;
    currentLoad: number;
    isActive: boolean;
    lastHeartbeat: string | null;
  }>;
};

export function AdminDashboard() {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin")
      .then((r) => {
        if (!r.ok) throw new Error("Forbidden");
        return r.json();
      })
      .then(setData)
      .catch(() => setError("Access denied or failed to load admin data"));
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-zinc-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-zinc-400 hover:text-white">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-semibold">Admin Dashboard</h1>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <section>
          <h2 className="text-lg font-semibold mb-4">VPS Hosts</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-800">
                  <th className="text-left py-2">Name</th>
                  <th className="text-left py-2">IP</th>
                  <th className="text-left py-2">Load</th>
                  <th className="text-left py-2">Active</th>
                  <th className="text-left py-2">Last Heartbeat</th>
                </tr>
              </thead>
              <tbody>
                {data.hosts.map((h) => (
                  <tr key={h.id} className="border-b border-zinc-800/50">
                    <td className="py-2">{h.name}</td>
                    <td className="py-2">{h.ipAddress}</td>
                    <td className="py-2">
                      {h.currentLoad}/{h.capacity}
                    </td>
                    <td className="py-2">{h.isActive ? "Yes" : "No"}</td>
                    <td className="py-2">
                      {h.lastHeartbeat
                        ? new Date(h.lastHeartbeat).toLocaleString()
                        : "Never"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">Agent Instances</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-800">
                  <th className="text-left py-2">User</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Container</th>
                  <th className="text-left py-2">Port</th>
                  <th className="text-left py-2">Host</th>
                </tr>
              </thead>
              <tbody>
                {data.agents.map((a) => (
                  <tr key={a.id} className="border-b border-zinc-800/50">
                    <td className="py-2">{a.user.email}</td>
                    <td className="py-2">{a.status}</td>
                    <td className="py-2">{a.containerName || "—"}</td>
                    <td className="py-2">{a.apiPort || "—"}</td>
                    <td className="py-2">{a.vpsHost?.name || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-800">
                  <th className="text-left py-2">Email</th>
                  <th className="text-left py-2">Plan</th>
                  <th className="text-left py-2">Sub Status</th>
                  <th className="text-left py-2">Agent</th>
                  <th className="text-left py-2">Admin</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.id} className="border-b border-zinc-800/50">
                    <td className="py-2">{u.email}</td>
                    <td className="py-2">{u.subscription?.plan.name || "—"}</td>
                    <td className="py-2">{u.subscription?.status || "—"}</td>
                    <td className="py-2">{u.agentInstance?.status || "—"}</td>
                    <td className="py-2">{u.isAdmin ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
