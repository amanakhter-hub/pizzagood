"use client";

import { useEffect, useState } from "react";
import { Bot, Loader2, CheckCircle, XCircle, Clock } from "lucide-react";

type AgentStatus = {
  status: string;
  healthy?: boolean;
  provisionedAt?: string;
  errorMessage?: string;
  vpsHost?: string;
};

const STATUS_CONFIG: Record<
  string,
  { icon: React.ReactNode; label: string; color: string }
> = {
  none: {
    icon: <Clock className="w-5 h-5" />,
    label: "No agent",
    color: "text-zinc-400",
  },
  PENDING: {
    icon: <Clock className="w-5 h-5" />,
    label: "Pending",
    color: "text-zinc-400",
  },
  PROVISIONING: {
    icon: <Loader2 className="w-5 h-5 animate-spin" />,
    label: "Provisioning...",
    color: "text-amber-400",
  },
  RUNNING: {
    icon: <CheckCircle className="w-5 h-5" />,
    label: "Running",
    color: "text-green-400",
  },
  FAILED: {
    icon: <XCircle className="w-5 h-5" />,
    label: "Failed",
    color: "text-red-400",
  },
  STOPPED: {
    icon: <XCircle className="w-5 h-5" />,
    label: "Stopped",
    color: "text-zinc-400",
  },
};

export function AgentStatusCard({ initialStatus }: { initialStatus: string }) {
  const [agentStatus, setAgentStatus] = useState<AgentStatus>({
    status: initialStatus,
  });

  useEffect(() => {
    if (initialStatus === "PROVISIONING" || initialStatus === "PENDING") {
      const interval = setInterval(async () => {
        try {
          const res = await fetch("/api/agents/provision");
          const data = await res.json();
          setAgentStatus(data);
          if (data.status === "RUNNING" || data.status === "FAILED") {
            clearInterval(interval);
          }
        } catch {
          // retry
        }
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [initialStatus]);

  const config = STATUS_CONFIG[agentStatus.status] || STATUS_CONFIG.none;

  return (
    <section className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bot className="w-8 h-8 text-indigo-400" />
          <div>
            <h2 className="text-lg font-semibold">Your Hermes Agent</h2>
            <div className={`flex items-center gap-2 text-sm ${config.color}`}>
              {config.icon}
              <span>{config.label}</span>
              {agentStatus.healthy && agentStatus.status === "RUNNING" && (
                <span className="text-green-500 text-xs">(healthy)</span>
              )}
            </div>
          </div>
        </div>
        {agentStatus.vpsHost && (
          <span className="text-xs text-zinc-500">Host: {agentStatus.vpsHost}</span>
        )}
      </div>
      {agentStatus.errorMessage && (
        <p className="mt-3 text-sm text-red-400">{agentStatus.errorMessage}</p>
      )}
      {agentStatus.provisionedAt && (
        <p className="mt-2 text-xs text-zinc-500">
          Provisioned: {new Date(agentStatus.provisionedAt).toLocaleString()}
        </p>
      )}
    </section>
  );
}
