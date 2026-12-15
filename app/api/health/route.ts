import { NextResponse } from "next/server";
import { checkSpaceHealth } from "@/lib/firewall";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = await checkSpaceHealth();
  return NextResponse.json(health, {
    status: health.status === "connected" ? 200 : 503,
  });
}
