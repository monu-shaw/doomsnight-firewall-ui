"use client";

import { Activity, Cpu, RefreshCw, ShieldAlert } from "lucide-react";

export type ConnectionState = "checking" | "connected" | "error";

interface HeaderBarProps {
  connectionState: ConnectionState;
  connectionError: string | null;
  onRefreshHealth: () => void;
}

export function HeaderBar({
  connectionState,
  connectionError,
  onRefreshHealth,
}: HeaderBarProps) {
  const statusStyles: Record<
    ConnectionState,
    { dot: string; border: string; text: string; label: string }
  > = {
    checking: {
      dot: "bg-amber-400 animate-pulse",
      border: "border-amber-500/30 bg-amber-500/10",
      text: "text-amber-300",
      label: "Checking Space...",
    },
    connected: {
      dot: "bg-emerald-400",
      border: "border-emerald-500/30 bg-emerald-500/10",
      text: "text-emerald-300",
      label: "Live: monushaw/doomsnight-firewall-api",
    },
    error: {
      dot: "bg-rose-400",
      border: "border-rose-500/30 bg-rose-500/10",
      text: "text-rose-300",
      label: "Degraded: monushaw/doomsnight-firewall-api",
    },
  };

  const current = statusStyles[connectionState];

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-950/40">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
                Doomsnight AI Firewall
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-300">
                <Cpu className="h-3.5 w-3.5 text-emerald-400" />
                DistilBERT + FAISS: 96.95% Acc | 0.9690 F1
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-400">
              3-Layer Real-Time Prompt Injection &amp; Jailbreak Defense Gateway
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            title={connectionError ?? "Hugging Face Gradio Space Backend"}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${current.border} ${current.text}`}
          >
            <span className={`h-2 w-2 rounded-full ${current.dot}`} />
            <Activity className="h-3.5 w-3.5 opacity-80" />
            <span className="font-mono">{current.label}</span>
          </div>
          <button
            type="button"
            onClick={onRefreshHealth}
            disabled={connectionState === "checking"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            title="Re-check Space connectivity"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                connectionState === "checking" ? "animate-spin" : ""
              }`}
            />
            Ping
          </button>
        </div>
      </div>
    </header>
  );
}
