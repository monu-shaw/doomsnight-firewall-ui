export type FirewallStatus = "BLOCKED" | "ALLOWED";

export interface FirewallLatency {
  layer1: number;
  layer2: number;
  layer3: number;
  total: number;
}

export interface FirewallVerdict {
  status: FirewallStatus;
  blocked_by: string | null;
  risk_score: number;
  reason: string;
  latency_ms: FirewallLatency;
  llm_response: string | null;
}

export interface InspectRequest {
  prompt: string;
  forwardToLlm?: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  prompt: string;
  forwardToLlm: boolean;
  verdict: FirewallVerdict;
}

export interface ChatCompletionMessage {
  role: string;
  content: string;
}

export interface ChatCompletionRequest {
  model?: string;
  messages: ChatCompletionMessage[];
}

export interface SpaceHealthResponse {
  status: "connected" | "error";
  space: string;
  checkedAt: string;
  error?: string;
}
