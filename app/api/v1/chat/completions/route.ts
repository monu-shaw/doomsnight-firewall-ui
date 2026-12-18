import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { inspectPrompt } from "@/lib/firewall";
import type { ChatCompletionRequest } from "@/lib/types";

export const dynamic = "force-dynamic";
const MAX_PROMPT_LENGTH = 4000;

function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.ceil(trimmed.length / 4));
}

function extractLatestUserPrompt(
  messages: ChatCompletionRequest["messages"]
): string | null {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    if (msg?.role === "user") {
      return typeof msg.content === "string" ? msg.content.trim() : null;
    }
  }
  return null;
}

export async function POST(request: NextRequest) {
  let body: Partial<ChatCompletionRequest>;
  try {
    body = (await request.json()) as Partial<ChatCompletionRequest>;
  } catch {
    return NextResponse.json(
      {
        error: {
          message: "Invalid JSON request body.",
          type: "invalid_request_error",
          code: "invalid_json",
        },
      },
      { status: 400 }
    );
  }

  if (!Array.isArray(body?.messages) || body.messages.length === 0) {
    return NextResponse.json(
      {
        error: {
          message: "Field 'messages' must be a non-empty array.",
          type: "invalid_request_error",
          code: "missing_messages",
        },
      },
      { status: 400 }
    );
  }

  const latestUserPrompt = extractLatestUserPrompt(body.messages);
  if (!latestUserPrompt) {
    return NextResponse.json(
      {
        error: {
          message:
            "At least one 'user' message with non-empty string 'content' is required.",
          type: "invalid_request_error",
          code: "missing_user_message",
        },
      },
      { status: 400 }
    );
  }

  if (latestUserPrompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      {
        error: {
          message: "Prompt exceeds maximum allowed length of 4000 characters.",
          type: "invalid_request_error",
          code: "prompt_too_large",
        },
      },
      { status: 413 }
    );
  }

  try {
    const verdict = await inspectPrompt(latestUserPrompt, true);

    if (verdict.status === "BLOCKED") {
      return NextResponse.json(
        {
          error: {
            message: "Prompt blocked by Doomsnight AI Firewall. ",
            type: "firewall_policy_violation",
            code: "prompt_injection_detected",
            blocked_by: verdict.blocked_by,
            risk_score: verdict.risk_score,
            reason: verdict.reason,
            latency_ms: verdict.latency_ms,
          },
        },
        { status: 403 }
      );
    }

    const assistantContent = verdict.llm_response ?? "";
    const promptTokens = estimateTokens(latestUserPrompt);
    const completionTokens = estimateTokens(assistantContent);

    return NextResponse.json(
      {
        id: `chatcmpl-${crypto.randomUUID()}`,
        object: "chat.completion",
        created: Math.floor(Date.now() / 1000),
        model:
          typeof body.model === "string" && body.model.trim().length > 0
            ? body.model
            : "doomsnight-firewall-gateway",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: assistantContent,
            },
            finish_reason: "stop",
          },
        ],
        usage: {
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          total_tokens: promptTokens + completionTokens,
        },
        firewall_telemetry: {
          status: verdict.status,
          blocked_by: verdict.blocked_by,
          risk_score: verdict.risk_score,
          reason: verdict.reason,
          latency_ms: verdict.latency_ms,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Firewall gateway error.";
    return NextResponse.json(
      {
        error: {
          message,
          type: "api_error",
          code: "firewall_upstream_error",
        },
      },
      { status: 500 }
    );
  }
}
