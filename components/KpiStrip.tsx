"use client";

import { Clock, Percent, ShieldCheck, ShieldOff } from "lucide-react";

interface KpiStripProps {
  totalInspected: number;
  threatsNeutralized: number;
  blockRatePercent: number;
  avgLatencyMs: number;
}

export function KpiStrip({
  totalInspected,
  threatsNeutralized,
  blockRatePercent,
  avgLatencyMs,
}: KpiStripProps) {
  const cards = [
    {
      label: "Prompts Inspected",
      value: totalInspected.toLocaleString(),
      subtext: "Total session requests",
      icon: ShieldCheck,
      accent: "text-slate-100",
      iconBg: "border-slate-700 bg-slate-800/80 text-slate-300",
    },
    {
      label: "Threats Neutralized",
      value: threatsNeutralized.toLocaleString(),
      subtext: "Blocked by 3-layer defense",
      icon: ShieldOff,
      accent: "text-rose-400",
      iconBg: "border-rose-500/30 bg-rose-500/10 text-rose-400",
    },
    {
      label: "Block Rate",
      value: `${blockRatePercent.toFixed(1)}%`,
      subtext: "Blocked / total ratio",
      icon: Percent,
      accent: "text-emerald-400",
      iconBg: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    },
    {
      label: "Avg Inspection Latency",
      value: `${avgLatencyMs.toFixed(1)} ms`,
      subtext: "Mean end-to-end firewall time",
      icon: Clock,
      accent: "text-amber-400",
      iconBg: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    },
  ];

  return (
    <section
      aria-label="Firewall KPI Telemetry"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 shadow-sm transition hover:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {card.label}
              </span>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg border ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className={`mt-3 font-mono text-2xl font-bold ${card.accent}`}>
              {card.value}
            </div>
            <p className="mt-1 text-xs text-slate-500">{card.subtext}</p>
          </div>
        );
      })}
    </section>
  );
}
