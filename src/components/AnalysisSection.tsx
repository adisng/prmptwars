"use client";

import React, { useCallback, useMemo } from "react";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { useReview } from "@/context/ReviewContext";
import { InsightCard } from "@/components/InsightCard";
import type { InsightItem } from "@/types/review";

export function AnalysisSection() {
  const {
    analysisResult,
    rawData,
    updateInsight,
    privacyFlags,
    togglePrivacy,
  } = useReview();

  if (!analysisResult) {
    return (
      <div className="rounded-xl border border-gray-800 bg-[#111814] p-8 text-center text-gray-400">
        Run an analysis first to see evidence-grounded insights.
      </div>
    );
  }

  const groupedInsights = useMemo(() => {
    const groups = [
      { key: "pattern", title: "Patterns" },
      { key: "turning_point", title: "Turning Points" },
      { key: "blind_spot", title: "Blind Spots" },
    ] as const;
    return groups.map((group) => ({
      ...group,
      items: (analysisResult?.insights ?? []).filter(
        (i) => i.category === group.key
      ),
    }));
  }, [analysisResult]);

  const handleChallenge = useCallback(async (insight: InsightItem, pushback: string) => {
    try {
      const res = await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          insight,
          pushback,
          csvRawText: rawData.csvRawText,
          journalNotes: rawData.journalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Challenge failed.");
      }

      updateInsight(insight.id, {
        previousInsight:
          data.decision === "revised" ? insight.insight : undefined,
        challengeDecision: data.decision,
        insight: data.updated_insight,
        evidence_quote_or_datapoint: data.updated_evidence,
        confidence_level: data.updated_confidence,
        caveat: data.caveat,
        isRevised: data.decision === "revised",
        revisionNote: data.revision_note,
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit challenge."
      );
      throw err;
    }
  }, [rawData.csvRawText, rawData.journalNotes, updateInsight]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-emerald-900/50 bg-[#111814] p-6">
        <h2 className="mb-2 text-lg font-semibold text-white">
          Executive Summary
        </h2>
        <p className="text-sm leading-relaxed text-gray-200">
          {analysisResult.summary}
        </p>
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-gray-800 bg-[#090d0b] p-3 text-xs text-gray-400">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
            aria-hidden="true"
          />
          <div>
            <span className="font-medium text-gray-200">Data Coverage: </span>
            {analysisResult.data_coverage_note}
          </div>
        </div>
      </div>

      {groupedInsights.map((group) => {
        if (group.items.length === 0) return null;
        return (
          <section key={group.key} className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
              {group.title} ({group.items.length})
            </h3>
            <div className="grid gap-4">
              {group.items.map((item) => (
                <InsightCard
                  key={item.id}
                  item={item}
                  isPrivate={!!privacyFlags[item.id]}
                  onTogglePrivacy={togglePrivacy}
                  onChallenge={handleChallenge}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
