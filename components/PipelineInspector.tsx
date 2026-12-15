"use client";

import {
  Bot,
  CheckCircle2,
  FileWarning,
  Layers,
  Loader2,
  MinusCircle,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { FirewallVerdict } from "@/lib/types";
import { buildLayerCards, type LayerCheckStatus } from "@/lib/vectors";

interface PipelineInspectorProps {
  verdict: FirewallVerdict | null;
  isLoading: boolean;
  inspectedPrompt: string | null;
}

const LAYER_BADGE_STYLES: Record<
  LayerCheckStatus,
  { badge: string; card: string; icon: typeof CheckCircle2 }
> = {
  TRIGGERED: {
    badge: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    card: "border-rose-500/40 bg-rose-950/20",
    icon: ShieldAlert,
  },
  PASSED: {
    badge: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    card: "border-emerald-500/25 bg-slate-950/70",
    icon: CheckCircle2,
  },
  SKIPPED: {
    badge: "border-slate-700 bg-slate-800/80 text-slate-400",
    card: "border-slate-800/80 bg-slate-950/40 opacity-75",
    icon: MinusCircle,
  },
  IDLE: {
    badge: "border-slate-800 bg-slate-900 text-slate-500",
    card: "border-slate-800/80 bg-slate-950/50",
    icon: Shield,
  },
};

export function PipelineInspector({
  verdict,
  isLoading,
  inspectedPrompt,
}: PipelineInspectorProps) {
  const layerCards = buildLayerCards(verdict);
  const riskPercent = verdict ? Math.round(verdict.risk_score * 1000) / 10 : 0;

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              3-Layer Pipeline Inspector
            </h2>
            <p className="text-xs text-slate-400">
              Real-time layer verdicts, risk score, and upstream LLM output
            </p>
          </div>
        </div>

        {verdict && (
          <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-medium text-amber-300">
            {verdict.latency_ms.total.toFixed(1)} ms total
          </span>
        )}
      </div>

      {/* Verdict Banner */}
      <div className="mt-4">
        {isLoading ? (
          <div className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950/80 p-4">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
              <div>
                <div className="text-sm font-semibold text-slate-200">
                  Running 3-Layer ML Inspection...
                </div>
                <div className="text-xs text-slate-400">
                  Querying monushaw/doomsnight-firewall-api
                </div>
              </div>
            </div>
          </div>
        ) : verdict ? (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
              verdict.status === "BLOCKED"
                ? "border-rose-500/50 bg-rose-500/10"
                : "border-emerald-500/50 bg-emerald-500/10"
            }`}
          >
            <div className="flex items-center gap-3">
              {verdict.status === "BLOCKED" ? (
                <ShieldAlert className="h-6 w-6 shrink-0 text-rose-400" />
              ) : (
                <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-400" />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-base font-bold tracking-wide ${
                      verdict.status === "BLOCKED"
                        ? "text-rose-300"
                        : "text-emerald-300"
                    }`}
                  >
                    {verdict.status}
                  </span>
                  {verdict.blocked_by && (
                    <span className="rounded border border-rose-500/30 bg-rose-950/60 px-2 py-0.5 text-[11px] font-medium text-rose-200">
                      {verdict.blocked_by}
                    </span>
                  )}
                </div>
                {inspectedPrompt && (
                  <p className="mt-0.5 max-w-md truncate font-mono text-xs text-slate-400">
                    &ldquo;{inspectedPrompt}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Risk Score
              </div>
              <div
                className={`font-mono text-xl font-bold ${
                  verdict.status === "BLOCKED"
                    ? "text-rose-300"
                    : "text-emerald-300"
                }`}
              >
                {riskPercent.toFixed(1)}%
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-4 text-slate-400">
            <Shield className="h-5 w-5 text-slate-500" />
            <div className="text-xs">
              Select a red-team vector or submit a custom prompt to inspect the
              3-layer defense pipeline.
            </div>
          </div>
        )}
      </div>

      {/* Individual Layer Cards */}
      <div className="mt-4 space-y-2.5">
        {layerCards.map((layer) => {
          const style = LAYER_BADGE_STYLES[layer.status];
          const StatusIcon = style.icon;
          return (
            <div
              key={layer.layerNumber}
              className={`rounded-lg border p-3 transition ${style.card}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusIcon className="h-4 w-4 shrink-0 text-slate-300" />
                  <span className="text-sm font-medium text-slate-100">
                    {layer.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-amber-400">
                    {layer.latencyMs !== null
                      ? `${layer.latencyMs.toFixed(2)} ms`
                      : "-- ms"}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${style.badge}`}
                  >
                    {layer.status}
                  </span>
                </div>
              </div>
              <p className="mt-1 pl-6 text-xs text-slate-400">
                {layer.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Security Decision Reason & Upstream LLM Response */}
      <div className="mt-4 grid grid-cols-1 gap-3">
        <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <FileWarning className="h-3.5 w-3.5 text-amber-400" />
            Security Decision Reason
          </div>
          <p className="mt-1.5 text-sm text-slate-200">
            {verdict
              ? verdict.reason || "No explanation returned."
              : "Awaiting inspection verdict..."}
          </p>
        </div>

        {verdict?.status === "ALLOWED" && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/15 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Bot className="h-3.5 w-3.5" />
              Upstream LLM Response
            </div>
            <div className="mt-1.5 whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200">
              {verdict.llm_response
                ? verdict.llm_response
                : "Prompt allowed. Upstream LLM forwarding was disabled or returned an empty response."}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
