"use client";

import React, { useState } from "react";
import { ShieldAlert } from "lucide-react";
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!analysisResult) {
    return (
      <div className="rounded-xl border border-gray-800 bg-[#111814] p-8 text-center text-gray-400">
        Run an analysis first to see evidence-grounded insights.
      </div>
    );
  }

  const handleChallenge = async (insight: InsightItem, pushback: string) => {
    setErrorMsg(null);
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
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit challenge."
      );
      throw err;
    }
  };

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

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-sm text-red-300"
        >
          {errorMsg}
        </div>
      )}

      {(
        [
          { key: "pattern", title: "Patterns" },
          { key: "turning_point", title: "Turning Points" },
          { key: "blind_spot", title: "Blind Spots" },
        ] as const
      ).map((group) => {
        const items = analysisResult.insights.filter(
          (i) => i.category === group.key
        );
        if (items.length === 0) return null;
        return (
          <section key={group.key} className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
              {group.title} ({items.length})
            </h3>
            <div className="grid gap-4">
              {items.map((item) => (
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
