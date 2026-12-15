import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt =
  "Doomsnight AI Firewall — 3-Layer Real-Time Prompt Injection & Jailbreak Defense Gateway";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#020617",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.18), transparent 45%), radial-gradient(circle at 15% 85%, rgba(15, 23, 42, 0.9), transparent 50%)",
          padding: "64px 72px",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          border: "1px solid rgba(30, 41, 59, 0.8)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              width: "68px",
              height: "68px",
              borderRadius: "18px",
              border: "2px solid rgba(16, 185, 129, 0.45)",
              backgroundColor: "rgba(16, 185, 129, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#34d399"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
              <path d="M12 8v4" />
              <path d="M12 16h.01" />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "9999px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              padding: "8px 18px",
              fontSize: "20px",
              color: "#cbd5e1",
            }}
          >
            DistilBERT + FAISS · 96.95% Acc · 0.9690 F1
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              letterSpacing: "-0.025em",
              lineHeight: 1.1,
              color: "#f8fafc",
            }}
          >
            {SITE_NAME}
          </div>
          <div
            style={{
              fontSize: "30px",
              lineHeight: 1.4,
              color: "#94a3b8",
              maxWidth: "960px",
            }}
          >
            3-Layer Real-Time Prompt Injection &amp; Jailbreak Defense Gateway
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #1e293b",
            paddingTop: "28px",
            fontSize: "22px",
            color: "#64748b",
          }}
        >
          <span style={{ color: "#34d399" }}>
            Prompt Simulator · Pipeline Inspector · Red-Team Telemetry
          </span>
          <span>Security Gateway</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
