export const SITE_NAME = "Doomsnight AI Firewall";
export const SITE_SHORT_NAME = "Doomsnight";
export const SITE_TITLE =
  "Doomsnight AI Firewall | 3-Layer Prompt Injection Defense Gateway";
export const SITE_DESCRIPTION =
  "Real-time 3-layer AI prompt injection and jailbreak defense gateway. Inspect prompts, run red-team simulations, and audit telemetry powered by DistilBERT + FAISS.";

/**
 * Resolves the canonical site URL from deployment environment variables,
 * falling back to localhost during local development or unconfigured builds.
 */
export function getSiteUrl(): URL {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL;

  if (raw) {
    const normalized = raw.startsWith("http") ? raw : `https://${raw}`;
    try {
      return new URL(normalized);
    } catch {
      // Ignore malformed env value and fall back to localhost
    }
  }

  return new URL("http://localhost:3000");
}
