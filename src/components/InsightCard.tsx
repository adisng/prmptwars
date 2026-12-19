"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  Eye,
  MessageSquareWarning,
} from "lucide-react";
import type { InsightItem } from "@/types/review";
import { Card } from "@/components/ui/card";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const CATEGORY_LABELS: Record<InsightItem["category"], string> = {
  pattern: "Pattern",
  turning_point: "Turning Point",
  blind_spot: "Blind Spot",
};

const CONFIDENCE_VARIANTS: Record<
  InsightItem["confidence_level"],
  BadgeProps["variant"]
> = {
  high: "emerald",
  medium: "amber",
  low: "red",
};

interface InsightCardProps {
  item: InsightItem;
  isPrivate: boolean;
  onTogglePrivacy: (id: string) => void;
  onChallenge: (insight: InsightItem, pushback: string) => Promise<void>;
}

export const InsightCard = React.memo(function InsightCard({
  item,
  isPrivate,
  onTogglePrivacy,
  onChallenge,
}: InsightCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pushbackText, setPushbackText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pushbackText.trim() || loading) return;
    setLoading(true);
    try {
      await onChallenge(item, pushbackText.trim());
      setDialogOpen(false);
      setPushbackText("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      key={`${item.id}-${item.isRevised ? "revised" : "orig"}`}
      initial={item.isRevised ? { opacity: 0.4 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <Card
        className={`p-5 transition ${
          isPrivate ? "bg-[#0d120f] opacity-75" : ""
        }`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{CATEGORY_LABELS[item.category]}</Badge>
            <Badge
              variant={CONFIDENCE_VARIANTS[item.confidence_level]}
              className="capitalize"
            >
              {item.confidence_level} confidence
            </Badge>
            {item.isRevised && (
              <Badge variant="emerald">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Updated (revised)
              </Badge>
            )}
            {item.challengeDecision === "defended" && (
              <Badge variant="sky">Defended</Badge>
            )}
            {isPrivate && (
              <Badge variant="purple">
                <EyeOff className="h-3 w-3" aria-hidden="true" />
                Hidden from story
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onTogglePrivacy(item.id)}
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

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                >
                  <MessageSquareWarning
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  Challenge this
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle className="mb-2">
                  Challenge or Reshape Insight
                </DialogTitle>
                <p className="mb-4 text-xs text-gray-400">{item.insight}</p>
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  className="space-y-3 overflow-hidden"
                >
                  <label
                    htmlFor={`challenge-${item.id}`}
                    className="block text-xs font-medium text-gray-300"
                  >
                    Why do you disagree or want to reshape this conclusion?
                  </label>
                  <textarea
                    id={`challenge-${item.id}`}
                    rows={3}
                    value={pushbackText}
                    onChange={(e) => setPushbackText(e.target.value)}
                    placeholder="e.g., March wasn't low activity—I just tracked work in a different tool."
                    className="w-full rounded-lg border border-gray-700 bg-[#090d0b] px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setDialogOpen(false)}
                      className="rounded-lg border border-gray-700 px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !pushbackText.trim()}
                      className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
                    >
                      {loading ? "Re-evaluating..." : "Submit Challenge"}
                    </button>
                  </div>
                </motion.form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <p
          aria-describedby={item.caveat ? `caveat-${item.id}` : undefined}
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
          <div
            id={`caveat-${item.id}`}
            className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-950/20 p-2.5 text-xs text-amber-200"
          >
            <AlertTriangle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <span>{item.caveat}</span>
          </div>
        )}

        {item.isRevised && item.previousInsight && (
          <div className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2.5 text-xs text-gray-300">
            <div>
              <span className="font-semibold text-gray-400">Previously: </span>
              <span className="line-through text-gray-400">
                {item.previousInsight}
              </span>
            </div>
            <div className="mt-1">
              <span className="font-semibold text-emerald-400">Now: </span>
              <span className="text-emerald-200">{item.insight}</span>
            </div>
          </div>
        )}

        {item.revisionNote && (
          <div className="mt-2 text-xs text-emerald-300/90">
            <span className="font-semibold">Analyst response: </span>
            {item.revisionNote}
          </div>
        )}
      </Card>
    </motion.div>
  );
});
