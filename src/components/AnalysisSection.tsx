"use client";

import React, { useCallback, useMemo, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { useReview } from "@/context/ReviewContext";
import { InsightCard } from "@/components/InsightCard";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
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

  const groupedInsights = useMemo(() => {
    const groups = [
      { key: "pattern", title: "Patterns", accent: "bg-electric text-white" },
      { key: "turning_point", title: "Turning Points", accent: "bg-acid text-ink" },
      { key: "blind_spot", title: "Blind Spots", accent: "bg-hotred text-white" },
    ] as const;
    return groups.map((group) => ({
      ...group,
      items: (analysisResult?.insights ?? []).filter(
        (i) => i.category === group.key
      ),
    }));
  }, [analysisResult]);

  const handleChallenge = useCallback(
    async (insight: InsightItem, pushback: string) => {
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
    },
    [rawData.csvRawText, rawData.journalNotes, updateInsight]
  );

  if (!analysisResult) {
    return (
      <BrutalCard className="p-10 text-center font-mono text-sm font-bold uppercase">
        NOTHING HERE YET. UPLOAD DATA.
      </BrutalCard>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        number="02"
        title="EVIDENCE-GROUNDED ANALYSIS"
        subtitle="Patterns, turning points, and blind spots traced directly to your data."
      />

      <BrutalCard accent="acid">
        <h3 className="mb-2 font-display text-lg font-bold uppercase text-ink">
          Executive Summary
        </h3>
        <p className="font-mono text-sm leading-relaxed text-ink">
          {analysisResult.summary}
        </p>
        <div className="mt-4 flex items-start gap-2 border-2 border-ink bg-white p-3 font-mono text-xs text-ink">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <span className="font-bold uppercase">Data Coverage // </span>
            {analysisResult.data_coverage_note}
          </div>
        </div>
      </BrutalCard>

      {errorMsg && (
        <div
          role="alert"
          className="border-3 border-ink bg-hotred p-3 font-mono text-xs font-bold text-white"
        >
          ERROR // {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {groupedInsights.map((group) => (
          <section key={group.key} className="space-y-3">
            <h3
              className={`border-3 border-ink px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wider shadow-brutal-sm ${group.accent}`}
            >
              {group.title} ({group.items.length})
            </h3>
            <div className="space-y-4">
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
        ))}
      </div>
    </div>
  );
}
