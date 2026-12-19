"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";
import remarkGfm from "remark-gfm";

const ReactMarkdown = dynamic(() => import("react-markdown"), { ssr: false });
import { useReview } from "@/context/ReviewContext";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AnalysisLoader } from "@/components/AnalysisLoader";

export function PlanSection() {
  const { analysisResult, finalPlan, setFinalPlan } = useReview();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!analysisResult) {
    return (
      <BrutalCard className="p-10 text-center font-mono text-sm font-bold uppercase">
        NOTHING HERE YET. UPLOAD DATA.
      </BrutalCard>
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
      setError(
        err instanceof Error ? err.message : "Failed to generate plan."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex-1">
          <SectionHeader
            number="04"
            title="NEXT-YEAR ACTION PLAN"
            subtitle="3–5 concrete, realistic goals tied directly to your finalized insights."
          />
        </div>
        <BrutalButton
          type="button"
          variant="primary"
          working={loading}
          onClick={handleGeneratePlan}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          GENERATE MY PLAN
        </BrutalButton>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-3 border-ink bg-hotred p-3 font-mono text-xs font-bold text-white"
        >
          <span>ERROR // {error}</span>
          <BrutalButton
            type="button"
            variant="secondary"
            onClick={handleGeneratePlan}
            className="px-3 py-1 text-xs"
          >
            RETRY
          </BrutalButton>
        </div>
      )}

      {loading && (
        <AnalysisLoader
          messages={[
            "REVIEWING FINALIZED INSIGHTS...",
            "DRAFTING REALISTIC GOALS...",
          ]}
          showSkeletonCards
        />
      )}

      <div aria-live="polite">
        {!loading && finalPlan.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {finalPlan.map((goal, idx) => (
              <BrutalCard
                key={goal.id || idx}
                className="flex flex-col justify-between bg-white"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="border-2 border-ink bg-ink px-2 py-0.5 font-mono text-xs font-bold text-acid">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <BrutalBadge variant="default">{goal.timeframe}</BrutalBadge>
                  </div>
                  <h3 className="mb-3 font-display text-lg font-bold uppercase text-ink">
                    {goal.title}
                  </h3>
                  <div className="prose prose-sm max-w-none border-2 border-ink bg-paper p-3 font-mono text-sm text-ink">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {goal.concrete_action}
                    </ReactMarkdown>
                  </div>
                </div>
                <div className="mt-3 border-t-2 border-ink pt-2 font-mono text-xs text-ink">
                  <span className="font-bold uppercase">Based on: </span>
                  {goal.rationale_pattern}
                </div>
              </BrutalCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
