"use client";

import React, { useState } from "react";
import { Target, Sparkles } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useReview } from "@/context/ReviewContext";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function PlanSection() {
  const { analysisResult, finalPlan, setFinalPlan } = useReview();
  const [loading, setLoading] = useState(false);

  if (!analysisResult) {
    return (
      <Card className="flex flex-col items-center gap-3 p-10 text-center text-gray-400">
        <Target className="h-10 w-10 text-emerald-500/40" aria-hidden="true" />
        <p className="text-sm">
          Complete the analysis step first to generate your action plan.
        </p>
      </Card>
    );
  }

  const handleGeneratePlan = async () => {
    setLoading(true);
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
      toast.error(
        err instanceof Error ? err.message : "Failed to generate plan."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-4 border-emerald-900/50 p-5">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Next-Year Action Plan
          </h2>
          <p className="text-sm text-gray-400">
            3–5 concrete, realistic goals tied directly to your finalized
            insights.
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
      </Card>

      {loading && (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((n) => (
            <Card key={n} className="space-y-3 p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-12 w-full" />
            </Card>
          ))}
        </div>
      )}

      <div aria-live="polite">
      {!loading && finalPlan.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {finalPlan.map((goal, idx) => (
            <Card key={goal.id || idx} className="flex flex-col justify-between p-5">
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
                  <span className="font-medium text-emerald-400">
                    Based on:{" "}
                  </span>
                  {goal.rationale_pattern}
                </p>
              </div>
              <div className="prose prose-invert prose-sm max-w-none rounded-lg border border-emerald-900/40 bg-[#090d0b] p-3 text-sm text-gray-200">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {goal.concrete_action}
                </ReactMarkdown>
              </div>
            </Card>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
