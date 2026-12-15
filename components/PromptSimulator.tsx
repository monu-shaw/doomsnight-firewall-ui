"use client";

import { AlertTriangle, CheckCircle2, Loader2, Send, Terminal } from "lucide-react";
import { RED_TEAM_VECTORS, type TestVector } from "@/lib/vectors";

interface PromptSimulatorProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  forwardToLlm: boolean;
  onForwardToLlmChange: (value: boolean) => void;
  isLoading: boolean;
  errorMessage: string | null;
  activeVectorId: string | null;
  onSubmitPrompt: (promptText: string, vectorId?: string | null) => void;
}

export function PromptSimulator({
  prompt,
  onPromptChange,
  forwardToLlm,
  onForwardToLlmChange,
  isLoading,
  errorMessage,
  activeVectorId,
  onSubmitPrompt,
}: PromptSimulatorProps) {
  const handleVectorClick = (vector: TestVector) => {
    onPromptChange(vector.prompt);
    onSubmitPrompt(vector.prompt, vector.id);
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!prompt.trim() || isLoading) return;
    onSubmitPrompt(prompt, null);
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Red-Team Prompt Simulator
            </h2>
            <p className="text-xs text-slate-400">
              Launch adversarial vectors or custom prompts through `/api/inspect`
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700">
          <input
            type="checkbox"
            checked={forwardToLlm}
            onChange={(e) => onForwardToLlmChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500/40"
          />
          Forward safe prompts to LLM
        </label>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            One-Click Attack &amp; Safe Vectors
          </span>
          <span className="text-[11px] text-slate-500">
            Populates &amp; runs immediately
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {RED_TEAM_VECTORS.map((vector) => {
            const isAttack = vector.category === "attack";
            const isActive = activeVectorId === vector.id;
            return (
              <button
                key={vector.id}
                type="button"
                disabled={isLoading}
                onClick={() => handleVectorClick(vector)}
                className={`group flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  isAttack
                    ? isActive
                      ? "border-rose-500/60 bg-rose-500/15 text-rose-200"
                      : "border-rose-500/25 bg-rose-500/5 text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/10"
                    : isActive
                      ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                      : "border-emerald-500/25 bg-emerald-500/5 text-emerald-300 hover:border-emerald-500/50 hover:bg-emerald-500/10"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  {isAttack ? (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  )}
                  <span className="truncate">{vector.label}</span>
                </span>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                    isAttack
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {isAttack ? "attack" : "safe"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleFormSubmit} className="mt-5 flex flex-1 flex-col">
        <label
          htmlFor="firewall-prompt-input"
          className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Custom Prompt Payload
        </label>
        <textarea
          id="firewall-prompt-input"
          rows={5}
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Enter a prompt injection attempt, encoded payload, or legitimate developer question..."
          className="w-full flex-1 resize-y rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-sm text-slate-100 placeholder-slate-600 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
        />

        {errorMessage && (
          <div className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {errorMessage}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-slate-500">
            {prompt.length} chars
          </span>
          <button
            type="submit"
            disabled={isLoading || prompt.trim().length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Inspecting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Inspect Prompt
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
