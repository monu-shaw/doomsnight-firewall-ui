import { NextRequest, NextResponse } from "next/server";
import { inspectPrompt } from "@/lib/firewall";
import type { InspectRequest } from "@/lib/types";

export const dynamic = "force-dynamic";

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

  const prompt = body?.prompt;
  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return NextResponse.json(
      { error: "Field 'prompt' must be a non-empty string." },
      { status: 400 }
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
