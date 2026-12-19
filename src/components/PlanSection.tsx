"use client";

import React, { useState } from "react";
import { Target, Sparkles } from "lucide-react";
import { useReview } from "@/context/ReviewContext";

export function PlanSection() {
  const { analysisResult, finalPlan, setFinalPlan } = useReview();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!analysisResult) {
    return (
      <div className="rounded-xl border border-gray-800 bg-[#111814] p-8 text-center text-gray-400">
        Complete the analysis step first to generate your action plan.
      </div>
    );
  }

  const handleGeneratePlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ insights: analysisResult.insights }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate plan.");
      }
      setFinalPlan(data.goals ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-900/50 bg-[#111814] p-5">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Next-Year Action Plan
          </h2>
          <p className="text-sm text-gray-400">
            3–5 concrete, realistic goals tied directly to your finalized insights.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGeneratePlan}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {loading ? "Generating Plan..." : "Generate My Plan"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {finalPlan.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {finalPlan.map((goal, idx) => (
            <div
              key={goal.id || idx}
              className="flex flex-col justify-between rounded-xl border border-gray-800 bg-[#111814] p-5"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    <Target className="h-4 w-4" aria-hidden="true" />
                    Goal {idx + 1}
                  </span>
                  <span className="rounded bg-[#18221c] px-2 py-0.5 text-xs text-gray-300">
                    {goal.timeframe}
                  </span>
                </div>
                <h3 className="mb-2 text-base font-semibold text-white">
                  {goal.title}
                </h3>
                <p className="mb-3 text-xs text-gray-400">
                  <span className="font-medium text-gray-300">
                    Grounded in:{" "}
                  </span>
                  {goal.rationale_pattern}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-900/40 bg-[#090d0b] p-3 text-sm text-gray-200">
                {goal.concrete_action}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
