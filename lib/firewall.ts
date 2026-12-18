import { Client } from "@gradio/client";
import type { FirewallVerdict, SpaceHealthResponse } from "@/lib/types";

export const FIREWALL_SPACE_ID = "monushaw/doomsnight-firewall-api";

function normalizePrompt(input: string): string {
  return input.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
}

function toFiniteNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizeVerdict(raw: unknown): FirewallVerdict {
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    parsed = JSON.parse(raw);
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid verdict payload received from firewall Space.");
  }

  const record = parsed as Record<string, unknown>;
  const latency =
    record.latency_ms && typeof record.latency_ms === "object"
      ? (record.latency_ms as Record<string, unknown>)
      : {};

  const status = record.status === "BLOCKED" ? "BLOCKED" : "ALLOWED";

  return {
    status,
    blocked_by: typeof record.blocked_by === "string" ? record.blocked_by : null,
    risk_score: toFiniteNumber(record.risk_score, 0),
    reason: typeof record.reason === "string" ? record.reason : "",
    latency_ms: {
      layer1: toFiniteNumber(latency.layer1, 0),
      layer2: toFiniteNumber(latency.layer2, 0),
      layer3: toFiniteNumber(latency.layer3, 0),
      total: toFiniteNumber(latency.total, 0),
    },
    llm_response:
      typeof record.llm_response === "string" ? record.llm_response : null,
  };
}

/**
 * Inspects a prompt against the live 3-layer ML firewall hosted on Hugging Face Spaces.
 */
export async function inspectPrompt(
  prompt: string,
  forwardToLlm = true
): Promise<FirewallVerdict> {
  const client = await Client.connect(FIREWALL_SPACE_ID);
  const normalizedPrompt = normalizePrompt(prompt);
  const result = await client.predict("/inspect", {
    prompt: normalizedPrompt,
    forward_to_llm: forwardToLlm,
  });

  const payload = Array.isArray(result.data) ? result.data[0] : result.data;
  return normalizeVerdict(payload);
}

/**
 * Checks connectivity to the remote Gradio firewall Space.
 */
export async function checkSpaceHealth(): Promise<SpaceHealthResponse> {
  const checkedAt = new Date().toISOString();
  try {
    await Client.connect(FIREWALL_SPACE_ID);
    return {
      status: "connected",
      space: FIREWALL_SPACE_ID,
      checkedAt,
    };
  } catch (err) {
    return {
      status: "error",
      space: FIREWALL_SPACE_ID,
      checkedAt,
      error: err instanceof Error ? err.message : "Failed to reach Space",
    };
  }
}
