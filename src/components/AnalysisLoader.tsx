"use client";

import React, { useEffect, useState } from "react";

interface AnalysisLoaderProps {
  messages?: string[];
  showSkeletonCards?: boolean;
}

const DEFAULT_MESSAGES = [
  "READING YOUR CSV...",
  "CROSS-CHECKING EVIDENCE...",
  "SURFACING PATTERNS & BLIND SPOTS...",
];

export function AnalysisLoader({
  messages = DEFAULT_MESSAGES,
  showSkeletonCards = false,
}: AnalysisLoaderProps) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % messages.length);
    }, 1200);
    return () => clearInterval(timer);
  }, [messages]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-4 border-3 border-ink bg-white p-5 shadow-brutal-sm"
    >
      <div className="flex items-center justify-between font-mono text-xs font-bold uppercase text-ink">
        <span>{messages[idx]}</span>
        <span className="border-2 border-ink bg-acid px-2 py-0.5">
          WORKING
        </span>
      </div>

      <div className="h-5 w-full border-3 border-ink bg-stripes-working" />

      {showSkeletonCards && (
        <div className="grid gap-4 pt-2 md:grid-cols-2">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="space-y-3 border-3 border-ink bg-paper p-4"
            >
              <div className="h-4 w-24 border-2 border-ink bg-stripes-working" />
              <div className="h-5 w-3/4 border-2 border-ink bg-stripes-working" />
              <div className="h-12 w-full border-2 border-ink bg-stripes-working" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
