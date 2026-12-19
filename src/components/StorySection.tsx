"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Download, EyeOff, Share2 } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useReview } from "@/context/ReviewContext";
import { partitionInsightsByPrivacy } from "@/lib/privacy";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StorySection() {
  const {
    analysisResult,
    privacyFlags,
    shareableStory,
    setShareableStory,
  } = useReview();
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!analysisResult) {
    return (
      <Card className="flex flex-col items-center gap-3 p-10 text-center text-gray-400">
        <Share2 className="h-10 w-10 text-emerald-500/40" aria-hidden="true" />
        <p className="text-sm">
          Complete the analysis step first to compile your shareable story.
        </p>
      </Card>
    );
  }

  const { publicInsights, privateInsights } = partitionInsightsByPrivacy(
    analysisResult.insights,
    privacyFlags
  );

  const handleGenerateStory = async () => {
    setLoading(true);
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
      toast.error(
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
    toast.success("Story copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!shareableStory) return;
    const blob = new Blob([shareableStory], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "year-in-review-story.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-4 border-emerald-900/50 p-5">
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
      </Card>

      {privateInsights.length > 0 && (
        <Card className="border-purple-500/30 bg-purple-950/15 p-4">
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
        </Card>
      )}

      {loading && (
        <Card className="space-y-3 p-6">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </Card>
      )}

      <div aria-live="polite">
      {!loading && shareableStory && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="p-6">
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
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#18221c] px-3 py-1.5 text-xs font-medium text-gray-200 hover:border-emerald-500/50"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download .md
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#18221c] px-3 py-1.5 text-xs font-medium text-gray-200 hover:border-emerald-500/50"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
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
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed text-gray-200">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {shareableStory}
              </ReactMarkdown>
            </div>
          </Card>
        </motion.div>
      )}
      </div>
    </div>
  );
}
