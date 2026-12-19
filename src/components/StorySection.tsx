"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Copy, Check, Download, EyeOff, Share2 } from "lucide-react";
import remarkGfm from "remark-gfm";

const ReactMarkdown = dynamic(() => import("react-markdown"), { ssr: false });
import { useReview } from "@/context/ReviewContext";
import { partitionInsightsByPrivacy } from "@/lib/privacy";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AnalysisLoader } from "@/components/AnalysisLoader";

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
      <BrutalCard className="p-10 text-center font-mono text-sm font-bold uppercase">
        NOTHING HERE YET. UPLOAD DATA.
      </BrutalCard>
    );
  }

  const { publicInsights, privateInsights } = partitionInsightsByPrivacy(
    analysisResult.insights,
    privacyFlags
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

  const handleDownload = () => {
    if (!shareableStory) return;
    const blob = new Blob([shareableStory], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "year-in-review-story.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex-1">
          <SectionHeader
            number="05"
            title="SHAREABLE STORY & PRIVACY"
            subtitle={`Compiles only non-private insights (${publicInsights.length} included, ${privateInsights.length} redacted).`}
          />
        </div>
        <BrutalButton
          type="button"
          variant="primary"
          working={loading}
          onClick={handleGenerateStory}
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          GENERATE SHAREABLE STORY
        </BrutalButton>
      </div>

      {privateInsights.length > 0 && (
        <div className="border-3 border-ink bg-stripes-yellow p-1">
          <div className="border-2 border-ink bg-acid p-4">
            <h3 className="mb-2 flex items-center gap-2 font-mono text-xs font-bold uppercase text-ink">
              <EyeOff className="h-4 w-4" aria-hidden="true" />
              REDACTED FROM STORY ({privateInsights.length})
            </h3>
            <ul className="space-y-1 font-mono text-xs text-ink">
              {privateInsights.map((item) => (
                <li key={item.id} className="line-through">
                  {item.insight}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-3 border-ink bg-hotred p-3 font-mono text-xs font-bold text-white"
        >
          <span>ERROR // {error}</span>
          <BrutalButton
            type="button"
            variant="secondary"
            onClick={handleGenerateStory}
            className="px-3 py-1 text-xs"
          >
            RETRY
          </BrutalButton>
        </div>
      )}

      {loading && (
        <AnalysisLoader
          messages={[
            "FILTERING PRIVATE ITEMS...",
            "WRITING YOUR STORY...",
          ]}
        />
      )}

      <div aria-live="polite">
        {!loading && shareableStory && (
          <BrutalCard className="bg-white">
            <div className="mb-4 border-2 border-ink bg-acid px-3 py-2 font-mono text-xs font-bold uppercase text-ink">
              {privateInsights.length > 0
                ? `PRIVACY CHECK // THIS STORY EXCLUDES ${privateInsights.length} ITEM${
                    privateInsights.length === 1 ? "" : "S"
                  } YOU MARKED PRIVATE.`
                : "PRIVACY CHECK // NO ITEMS MARKED PRIVATE — ALL INSIGHTS INCLUDED."}
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-bold uppercase text-ink">
                Your Year-in-Review Narrative
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <BrutalButton
                  type="button"
                  variant="secondary"
                  onClick={handleDownload}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  DOWNLOAD .MD
                </BrutalButton>
                <BrutalButton
                  type="button"
                  variant="mint"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      COPIED ✓
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      COPY
                    </>
                  )}
                </BrutalButton>
              </div>
            </div>

            <div className="prose max-w-none font-mono text-sm leading-relaxed text-ink prose-a:underline prose-a:decoration-2 prose-blockquote:border-l-4 prose-blockquote:border-ink prose-blockquote:bg-paper prose-blockquote:p-2 prose-code:border prose-code:border-ink prose-code:bg-acid/30 prose-code:px-1">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {shareableStory}
              </ReactMarkdown>
            </div>
          </BrutalCard>
        )}
      </div>
    </div>
  );
}
