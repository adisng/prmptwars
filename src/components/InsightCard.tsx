"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  Eye,
  MessageSquareWarning,
} from "lucide-react";
import type { InsightItem } from "@/types/review";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalBadge, type BrutalBadgeProps } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalTextarea } from "@/components/ui/BrutalInput";
import {
  BrutalDialog,
  BrutalDialogContent,
  BrutalDialogTitle,
  BrutalDialogTrigger,
} from "@/components/ui/BrutalDialog";

const CATEGORY_LABELS: Record<InsightItem["category"], string> = {
  pattern: "Pattern",
  turning_point: "Turning Point",
  blind_spot: "Blind Spot",
};

const CONFIDENCE_VARIANTS: Record<
  InsightItem["confidence_level"],
  BrutalBadgeProps["variant"]
> = {
  high: "mint",
  medium: "acid",
  low: "hatched",
};

const CONFIDENCE_SHORT: Record<InsightItem["confidence_level"], string> = {
  high: "HIGH",
  medium: "MED",
  low: "LOW",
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
    <BrutalCard className={isPrivate ? "bg-paper opacity-75" : "bg-white"}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <BrutalBadge variant="default">
            {CATEGORY_LABELS[item.category]}
          </BrutalBadge>
          <BrutalBadge variant={CONFIDENCE_VARIANTS[item.confidence_level]}>
            {CONFIDENCE_SHORT[item.confidence_level]} CONFIDENCE
          </BrutalBadge>
          {item.isRevised && (
            <BrutalBadge variant="mint">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Updated (revised)
            </BrutalBadge>
          )}
          {item.challengeDecision === "defended" && (
            <BrutalBadge variant="electric">Defended</BrutalBadge>
          )}
          {isPrivate && (
            <BrutalBadge variant="ink">
              <EyeOff className="h-3 w-3" aria-hidden="true" />
              Hidden from story
            </BrutalBadge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onTogglePrivacy(item.id)}
            aria-pressed={isPrivate}
            className="inline-flex min-h-[36px] items-center gap-1.5 border-2 border-ink bg-paper px-2.5 py-1 font-mono text-xs font-bold uppercase text-ink hover:bg-acid"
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

          <BrutalDialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <BrutalDialogTrigger asChild>
              <button
                type="button"
                className="inline-flex min-h-[36px] items-center gap-1.5 border-2 border-ink bg-acid px-2.5 py-1 font-mono text-xs font-bold uppercase text-ink hover:bg-mint"
              >
                <MessageSquareWarning
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                Challenge this
              </button>
            </BrutalDialogTrigger>
            <BrutalDialogContent>
              <BrutalDialogTitle className="mb-2">
                Challenge or Reshape Insight
              </BrutalDialogTitle>
              <p className="mb-4 border-l-4 border-ink bg-white p-3 font-mono text-xs text-ink">
                {item.insight}
              </p>
              <form onSubmit={handleSubmit} className="space-y-3">
                <label
                  htmlFor={`challenge-${item.id}`}
                  className="block font-mono text-xs font-bold uppercase text-ink"
                >
                  Why do you disagree or want to reshape this conclusion?
                </label>
                <BrutalTextarea
                  id={`challenge-${item.id}`}
                  rows={3}
                  value={pushbackText}
                  onChange={(e) => setPushbackText(e.target.value)}
                  placeholder="e.g., March wasn't low activity—I just tracked work in a different tool."
                />
                <div className="flex justify-end gap-2">
                  <BrutalButton
                    type="button"
                    variant="secondary"
                    onClick={() => setDialogOpen(false)}
                  >
                    Cancel
                  </BrutalButton>
                  <BrutalButton
                    type="submit"
                    variant="primary"
                    working={loading}
                    disabled={!pushbackText.trim()}
                  >
                    Submit Challenge
                  </BrutalButton>
                </div>
              </form>
            </BrutalDialogContent>
          </BrutalDialog>
        </div>
      </div>

      <p
        aria-describedby={item.caveat ? `caveat-${item.id}` : undefined}
        className={`font-display text-base font-bold leading-snug text-ink ${
          isPrivate ? "line-through decoration-ink decoration-2" : ""
        }`}
      >
        {item.insight}
      </p>

      <div className="mt-3 border-2 border-ink border-l-4 bg-paper p-3 font-mono text-xs text-ink">
        <span className="font-bold uppercase">Evidence // </span>
        {item.evidence_quote_or_datapoint}
      </div>

      {item.caveat && (
        <div
          id={`caveat-${item.id}`}
          className="mt-2 flex items-start gap-2 border-2 border-ink bg-acid/50 p-2.5 font-mono text-xs font-bold text-ink"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{item.caveat}</span>
        </div>
      )}

      {item.isRevised && item.previousInsight && (
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <div className="border-2 border-ink bg-hotred/15 p-2.5 font-mono text-xs">
            <span className="block font-bold uppercase text-hotred">
              Previously
            </span>
            <span className="line-through text-ink">
              {item.previousInsight}
            </span>
          </div>
          <span
            className="text-center font-mono text-base font-bold text-ink"
            aria-hidden="true"
          >
            →
          </span>
          <div className="border-2 border-ink bg-mint/40 p-2.5 font-mono text-xs">
            <span className="block font-bold uppercase text-ink">Now</span>
            <span className="font-bold text-ink">{item.insight}</span>
          </div>
        </div>
      )}

      {item.revisionNote && (
        <div className="mt-2 border-l-4 border-electric pl-3 font-mono text-xs text-ink">
          <span className="font-bold uppercase">Analyst response: </span>
          {item.revisionNote}
        </div>
      )}
    </BrutalCard>
  );
});
