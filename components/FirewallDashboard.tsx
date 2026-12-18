"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { HeaderBar, type ConnectionState } from "@/components/HeaderBar";
import { KpiStrip } from "@/components/KpiStrip";
import { PipelineInspector } from "@/components/PipelineInspector";
import { PromptSimulator } from "@/components/PromptSimulator";
import { TelemetryAndCurl } from "@/components/TelemetryAndCurl";
import type {
  AuditLogEntry,
  FirewallVerdict,
  SpaceHealthResponse,
} from "@/lib/types";

export function FirewallDashboard() {
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("checking");
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [prompt, setPrompt] = useState("");
  const [forwardToLlm, setForwardToLlm] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeVectorId, setActiveVectorId] = useState<string | null>(null);

  const [currentVerdict, setCurrentVerdict] = useState<FirewallVerdict | null>(
    null
  );
  const [inspectedPrompt, setInspectedPrompt] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [logsHydrated, setLogsHydrated] = useState(false);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  const refreshHealth = useCallback(async () => {
    setConnectionState("checking");
    setConnectionError(null);
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const data = (await response.json()) as SpaceHealthResponse;
      if (response.ok && data.status === "connected") {
        setConnectionState("connected");
      } else {
        setConnectionState("error");
        setConnectionError(data.error ?? "Unable to reach firewall Space.");
      }
    } catch (err) {
      setConnectionState("error");
      setConnectionError(
        err instanceof Error ? err.message : "Health check failed."
      );
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("doomsnight_audit_logs");
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) setAuditLogs(parsed as AuditLogEntry[]);
      }
    } catch {
      // Ignore unavailable storage or invalid saved logs.
    } finally {
      setLogsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!logsHydrated) return;
    try {
      if (auditLogs.length > 0) {
        localStorage.setItem("doomsnight_audit_logs", JSON.stringify(auditLogs));
      } else {
        localStorage.removeItem("doomsnight_audit_logs");
      }
    } catch {
      // Keep the session usable when storage is unavailable.
    }
  }, [auditLogs, logsHydrated]);

  const handleInspect = useCallback(
    async (promptText: string, vectorId: string | null = null) => {
      const trimmed = promptText.trim();
      if (!trimmed) {
        setErrorMessage("Please enter a prompt to inspect.");
        return;
      }

      setIsLoading(true);
      setErrorMessage(null);
      setActiveVectorId(vectorId);

      try {
        const response = await fetch("/api/inspect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: promptText,
            forwardToLlm,
          }),
        });

        const data = (await response.json()) as
          | FirewallVerdict
          | { error?: string };

        if (!response.ok || !("status" in data)) {
          const message =
            "error" in data && typeof data.error === "string"
              ? data.error
              : `Inspection failed with HTTP ${response.status}`;
          setErrorMessage(message);
          return;
        }

        const entryId =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

        const newEntry: AuditLogEntry = {
          id: entryId,
          timestamp: new Date().toISOString(),
          prompt: promptText,
          forwardToLlm,
          verdict: data,
        };

        setCurrentVerdict(data);
        setInspectedPrompt(promptText);
        setSelectedLogId(entryId);
        setAuditLogs((prev) => [newEntry, ...prev]);
        setConnectionState("connected");
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Network error while contacting /api/inspect."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [forwardToLlm]
  );

  const kpi = useMemo(() => {
    const total = auditLogs.length;
    if (total === 0) {
      return {
        totalInspected: 0,
        threatsNeutralized: 0,
        blockRatePercent: 0,
        avgLatencyMs: 0,
      };
    }

    const blockedCount = auditLogs.filter(
      (entry) => entry.verdict.status === "BLOCKED"
    ).length;
    const totalLatency = auditLogs.reduce(
      (sum, entry) => sum + entry.verdict.latency_ms.total,
      0
    );

    return {
      totalInspected: total,
      threatsNeutralized: blockedCount,
      blockRatePercent: (blockedCount / total) * 100,
      avgLatencyMs: totalLatency / total,
    };
  }, [auditLogs]);

  const handleSelectLog = (entry: AuditLogEntry) => {
    setSelectedLogId(entry.id);
    setCurrentVerdict(entry.verdict);
    setInspectedPrompt(entry.prompt);
    setPrompt(entry.prompt);
  };

  const handleClearLogs = () => {
    setAuditLogs([]);
    setSelectedLogId(null);
    try {
      localStorage.removeItem("doomsnight_audit_logs");
    } catch {
      // Keep the session usable when storage is unavailable.
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <HeaderBar
        connectionState={connectionState}
        connectionError={connectionError}
        onRefreshHealth={() => void refreshHealth()}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <KpiStrip
          totalInspected={kpi.totalInspected}
          threatsNeutralized={kpi.threatsNeutralized}
          blockRatePercent={kpi.blockRatePercent}
          avgLatencyMs={kpi.avgLatencyMs}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <PromptSimulator
            prompt={prompt}
            onPromptChange={(value) => {
              setPrompt(value);
              if (activeVectorId) setActiveVectorId(null);
            }}
            forwardToLlm={forwardToLlm}
            onForwardToLlmChange={setForwardToLlm}
            isLoading={isLoading}
            errorMessage={errorMessage}
            activeVectorId={activeVectorId}
            onSubmitPrompt={(text, vectorId) =>
              void handleInspect(text, vectorId)
            }
          />

          <PipelineInspector
            verdict={currentVerdict}
            isLoading={isLoading}
            inspectedPrompt={inspectedPrompt}
          />
        </div>

        <TelemetryAndCurl
          logs={auditLogs}
          selectedLogId={selectedLogId}
          onSelectLog={handleSelectLog}
          onClearLogs={handleClearLogs}
        />
      </main>
    </div>
  );
}
