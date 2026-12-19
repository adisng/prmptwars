"use client";

import React, { useState } from "react";
import { Copy, Check, EyeOff, Share2 } from "lucide-react";
import { useReview } from "@/context/ReviewContext";

export function StorySection() {
  const {
    analysisResult,
    privacyFlags,
    shareableStory,
    setShareableStory,
  } = useReview();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!analysisResult) {
    return (
      <div className="rounded-xl border border-gray-800 bg-[#111814] p-8 text-center text-gray-400">
        Complete the analysis step first to compile your shareable story.
      </div>
    );
  }

  const publicInsights = analysisResult.insights.filter(
    (item) => !privacyFlags[item.id]
  );
  const privateInsights = analysisResult.insights.filter(
    (item) => !!privacyFlags[item.id]
  );

  const handleGenerateStory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicInsights }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate story.");
      }
      setShareableStory(data.story);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate story."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!shareableStory) return;
    await navigator.clipboard.writeText(shareableStory);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-900/50 bg-[#111814] p-5">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Shareable Story &amp; Privacy Redaction
          </h2>
          <p className="text-sm text-gray-400">
            Compiles only non-private insights ({publicInsights.length} included,{" "}
            {privateInsights.length} redacted) into a 200–300 word narrative.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerateStory}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          {loading ? "Compiling Story..." : "Generate Shareable Story"}
        </button>
      </div>

      {privateInsights.length > 0 && (
        <div className="rounded-xl border border-purple-500/30 bg-purple-950/15 p-4">
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
            <EyeOff className="h-4 w-4" aria-hidden="true" />
            Redacted from Story ({privateInsights.length})
          </h3>
          <ul className="space-y-1.5 text-xs text-gray-400">
            {privateInsights.map((item) => (
              <li key={item.id} className="line-through">
                {item.insight}
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {shareableStory && (
        <div className="rounded-xl border border-gray-800 bg-[#111814] p-6">
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 text-xs text-emerald-300">
            {privateInsights.length > 0
              ? `This story excludes ${privateInsights.length} item${
                  privateInsights.length === 1 ? "" : "s"
                } you marked private.`
              : "No items were marked private — all insights are included in this story."}
          </div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">
              Your Year-in-Review Narrative
            </h3>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#18221c] px-3 py-1.5 text-xs font-medium text-gray-200 hover:border-emerald-500/50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy to Clipboard
                </>
              )}
            </button>
          </div>
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-200">
            {shareableStory}
          </div>
        </div>
      )}
    </div>
  );
}
