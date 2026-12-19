"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  Eye,
  MessageSquareWarning,
  ShieldAlert,
} from "lucide-react";
import { useReview } from "@/context/ReviewContext";
import type { InsightItem } from "@/types/review";

const CATEGORY_LABELS: Record<InsightItem["category"], string> = {
  pattern: "Pattern",
  turning_point: "Turning Point",
  blind_spot: "Blind Spot",
};

const CONFIDENCE_STYLES: Record<InsightItem["confidence_level"], string> = {
  high: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  low: "border-red-500/40 bg-red-500/10 text-red-300",
};

export function AnalysisSection() {
  const {
    analysisResult,
    rawData,
    updateInsight,
    privacyFlags,
    togglePrivacy,
  } = useReview();

  const [challengingId, setChallengingId] = useState<string | null>(null);
  const [pushbackText, setPushbackText] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!analysisResult) {
    return (
      <div className="rounded-xl border border-gray-800 bg-[#111814] p-8 text-center text-gray-400">
        Run an analysis first to see evidence-grounded insights.
      </div>
    );
  }

  const handleChallengeSubmit = async (insight: InsightItem) => {
    if (!pushbackText.trim()) return;
    setLoadingId(insight.id);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          insight,
          pushback: pushbackText,
          csvRawText: rawData.csvRawText,
          journalNotes: rawData.journalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Challenge failed.");
      }

      updateInsight(insight.id, {
        insight: data.updated_insight,
        evidence_quote_or_datapoint: data.updated_evidence,
        confidence_level: data.updated_confidence,
        caveat: data.caveat,
        isRevised: data.decision === "revised",
        revisionNote: data.revision_note,
      });

      setChallengingId(null);
      setPushbackText("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit challenge."
      );
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Summary & Data Coverage */}
      <div className="rounded-xl border border-emerald-900/50 bg-[#111814] p-6">
        <h2 className="mb-2 text-lg font-semibold text-white">
          Executive Summary
        </h2>
        <p className="text-sm leading-relaxed text-gray-200">
          {analysisResult.summary}
        </p>
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-gray-800 bg-[#090d0b] p-3 text-xs text-gray-400">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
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

      {/* Insights Grid */}
      <div className="grid gap-4">
        {analysisResult.insights.map((item) => {
          const isPrivate = !!privacyFlags[item.id];
          const isChallenging = challengingId === item.id;

          return (
            <article
              key={item.id}
              className={`rounded-xl border p-5 transition ${
                isPrivate
                  ? "border-gray-800 bg-[#0d120f] opacity-75"
                  : "border-gray-800 bg-[#111814]"
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-gray-700 bg-[#18221c] px-2.5 py-0.5 text-xs font-medium text-gray-200">
                    {CATEGORY_LABELS[item.category]}
                  </span>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-medium capitalize ${
                      CONFIDENCE_STYLES[item.confidence_level]
                    }`}
                  >
                    {item.confidence_level} confidence
                  </span>
                  {item.isRevised && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      revised
                    </span>
                  )}
                  {isPrivate && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-purple-500/40 bg-purple-500/15 px-2.5 py-0.5 text-xs font-medium text-purple-300">
                      <EyeOff className="h-3 w-3" aria-hidden="true" />
                      Hidden from story
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePrivacy(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-gray-700 bg-[#18221c] px-2.5 py-1 text-xs text-gray-300 hover:border-gray-500"
                    aria-pressed={isPrivate}
                  >
                    {isPrivate ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Unmark Private
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        Mark as Private
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setChallengingId(isChallenging ? null : item.id);
                      setPushbackText("");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
                    Challenge this
                  </button>
                </div>
              </div>

              <p
                className={`text-sm font-medium leading-relaxed text-white ${
                  isPrivate ? "line-through decoration-gray-500" : ""
                }`}
              >
                {item.insight}
              </p>

              <div className="mt-3 rounded-lg border border-gray-800/80 bg-[#090d0b] p-3 text-xs text-gray-300">
                <span className="font-semibold text-emerald-400">Evidence: </span>
                {item.evidence_quote_or_datapoint}
              </div>

              {item.caveat && (
                <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-950/20 p-2.5 text-xs text-amber-200">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>{item.caveat}</span>
                </div>
              )}

              {item.revisionNote && (
                <div className="mt-2 text-xs text-emerald-300/90">
                  <span className="font-semibold">Analyst response: </span>
                  {item.revisionNote}
                </div>
              )}

              {isChallenging && (
                <div className="mt-4 space-y-2 border-t border-gray-800 pt-3">
                  <label
                    htmlFor={`challenge-${item.id}`}
                    className="block text-xs font-medium text-gray-300"
                  >
                    Why do you disagree or want to reshape this conclusion?
                  </label>
                  <div className="flex gap-2">
                    <input
                      id={`challenge-${item.id}`}
                      type="text"
                      value={pushbackText}
                      onChange={(e) => setPushbackText(e.target.value)}
                      placeholder="e.g., March wasn't low activity—I just tracked work in a different tool."
                      className="flex-1 rounded-lg border border-gray-700 bg-[#090d0b] px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={loadingId === item.id || !pushbackText.trim()}
                      onClick={() => handleChallengeSubmit(item)}
                      className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
                    >
                      {loadingId === item.id ? "Re-evaluating..." : "Submit"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
