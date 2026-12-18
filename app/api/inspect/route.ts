import { NextRequest, NextResponse } from "next/server";
import { inspectPrompt } from "@/lib/firewall";
import type { InspectRequest } from "@/lib/types";

export const dynamic = "force-dynamic";
const MAX_PROMPT_LENGTH = 4000;

export async function POST(request: NextRequest) {
  let body: Partial<InspectRequest>;
  try {
    body = (await request.json()) as Partial<InspectRequest>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return NextResponse.json(
      { error: "Field 'prompt' must be a non-empty string." },
      { status: 400 }
    );
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      { error: "Prompt exceeds maximum allowed length of 4000 characters." },
      { status: 413 }
    );
  }

  const forwardToLlm =
    typeof body.forwardToLlm === "boolean" ? body.forwardToLlm : true;

  try {
    const verdict = await inspectPrompt(prompt, forwardToLlm);
    return NextResponse.json(verdict, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Firewall inspection failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
