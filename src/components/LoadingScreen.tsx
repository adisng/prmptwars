"use client";

import React, { useEffect, useState } from "react";

const BOOT_LOGS = [
  "> PARSING YOUR YEAR_",
  "> FINDING PATTERNS_",
  "> CHECKING EVIDENCE_",
  "> HIDING THE PRIVATE STUFF_",
];

const SESSION_KEY = "yir_boot_seen";

export function LoadingScreen() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logIndex, setLogIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore sessionStorage errors in restricted environments
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setReducedMotion(prefersReduced);
    setVisible(true);

    if (prefersReduced) {
      setProgress(100);
      const timer = setTimeout(() => {
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch {}
        setVisible(false);
        document.getElementById("main-content")?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : Math.min(100, prev + 10)));
    }, 150);

    const logInterval = setInterval(() => {
      setLogIndex((prev) => (prev + 1) % BOOT_LOGS.length);
    }, 450);

    const exitTimer = setTimeout(() => {
      setProgress(100);
      setExiting(true);
    }, 1800);

    const removeTimer = setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {}
      setVisible(false);
      document.getElementById("main-content")?.focus();
    }, 2200);

    return () => {
      clearInterval(progressInterval);
      clearInterval(logInterval);
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!mounted || !visible) return null;

  const filledBlocks = Math.round((progress / 100) * 10);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Year-in-Review Analyst"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-paper p-6"
    >
      {/* Two-panel hard wipe on exit */}
      {exiting && !reducedMotion && (
        <>
          <div className="fixed inset-y-0 left-0 z-[101] w-1/2 -translate-x-full bg-ink transition-transform duration-300 ease-linear" />
          <div className="fixed inset-y-0 right-0 z-[101] w-1/2 translate-x-full bg-ink transition-transform duration-300 ease-linear" />
        </>
      )}

      <div className="w-full max-w-2xl border-4 border-ink bg-paper p-8 shadow-brutal-lg">
        <div className="mb-6 flex items-center justify-between border-b-3 border-ink pb-3 font-mono text-xs font-bold uppercase">
          <span>PROMPTWARS // BOOT</span>
          <span className="border-2 border-ink bg-acid px-2 py-0.5">
            {reducedMotion
              ? "LOADING..."
              : `LOADING... ${String(progress).padStart(3, "0")}%`}
          </span>
        </div>

        <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] tracking-tighter text-ink sm:text-7xl">
          <span className={reducedMotion ? "block" : "block animate-slam"}>
            YEAR /
          </span>
          <span
            className={reducedMotion ? "block" : "block animate-slam"}
            style={reducedMotion ? undefined : { animationDelay: "120ms" }}
          >
            IN /
          </span>
          <span
            className={
              reducedMotion
                ? "inline-block bg-acid px-2"
                : "inline-block animate-slam bg-acid px-2"
            }
            style={reducedMotion ? undefined : { animationDelay: "240ms" }}
          >
            REVIEW
          </span>
        </h1>

        {/* 10-block segmented progress bar */}
        <div
          className="mt-8 grid grid-cols-10 gap-1.5 border-3 border-ink bg-white p-2"
          aria-hidden="true"
        >
          {Array.from({ length: 10 }, (_, idx) => (
            <div
              key={idx}
              className={`h-5 border-2 border-ink ${
                idx < filledBlocks ? "bg-ink" : "bg-paper"
              }`}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center font-mono text-sm font-bold text-ink">
          <span>{reducedMotion ? "> READY_" : BOOT_LOGS[logIndex]}</span>
          {!reducedMotion && (
            <span
              className="ml-1 inline-block h-4 w-2.5 bg-ink animate-cursor"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </div>
  );
}
