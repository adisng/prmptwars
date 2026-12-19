"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { Upload } from "lucide-react";
import { useReview } from "@/context/ReviewContext";
import { parseActivityCsv } from "@/lib/csv";
import { SAMPLE_CSV, SAMPLE_JOURNAL } from "@/lib/sampleData";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalTextarea } from "@/components/ui/BrutalInput";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AnalysisLoader } from "@/components/AnalysisLoader";

interface UploadSectionProps {
  onAnalysisComplete: () => void;
}

export function UploadSection({ onAnalysisComplete }: UploadSectionProps) {
  const { data: session } = useSession();
  const isGuest = session?.user?.role === "guest";
  const {
    rawData,
    setRawData,
    setAnalysisResult,
    clearChat,
    setFinalPlan,
    setShareableStory,
  } = useReview();
  const [csvText, setCsvText] = useState(rawData.csvRawText);
  const [journalText, setJournalText] = useState(rawData.journalNotes);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const loadCsvContent = (content: string) => {
    setCsvText(content);
    const parsed = parseActivityCsv(content);
    setCsvError(parsed.error);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => loadCsvContent(String(ev.target?.result ?? ""));
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => loadCsvContent(String(ev.target?.result ?? ""));
    reader.readAsText(file);
  };

  const handleTrySample = () => {
    setCsvText(SAMPLE_CSV);
    setJournalText(SAMPLE_JOURNAL);
    setCsvError(null);
    setApiError(null);
  };

  const runAnalysis = async () => {
    setApiError(null);
    const parsed = parseActivityCsv(csvText);
    if (parsed.error) {
      setCsvError(parsed.error);
      return;
    }
    setCsvError(null);

    if (!csvText.trim() && !journalText.trim()) {
      setApiError("Provide a CSV activity log or journal notes first.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          csvRawText: csvText,
          journalNotes: journalText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Analysis failed.");
      }

      setRawData({
        csvRows: parsed.rows,
        csvRawText: csvText,
        journalNotes: journalText,
      });
      setAnalysisResult(data);
      clearChat();
      setFinalPlan([]);
      setShareableStory("");
      onAnalysisComplete();
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Failed to run analysis."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAnalysis();
  };

  return (
    <form onSubmit={handleAnalyze} className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <SectionHeader
          number="01"
          title="UPLOAD YOUR YEAR"
          subtitle="Calendar exports, expense logs, activity/project CSVs, journal notes, or retrospectives (you or your team)."
        />

        <div className="flex flex-wrap items-stretch gap-3 lg:justify-end">
          <BrutalButton
            type="button"
            variant="primary"
            onClick={handleTrySample}
            className="flex-1 px-5 py-3 text-sm sm:flex-none"
          >
            TRY SAMPLE DATA →
          </BrutalButton>
          <BrutalButton
            type="submit"
            variant="mint"
            working={loading}
            className="flex-1 px-5 py-3 text-sm sm:flex-none"
          >
            RUN ANALYSIS →
          </BrutalButton>
        </div>
      </div>

      {/* Compact Dropzone (disabled in guest mode) */}
      {isGuest ? (
        <div className="border-3 border-ink bg-acid/40 p-4 font-mono text-xs font-bold text-ink">
          GUEST MODE // Custom CSV and journal uploads are disabled for guests.
          Click &ldquo;TRY SAMPLE DATA →&rdquo; to test the full workflow, or
          sign in with Google to upload your own data.
        </div>
      ) : (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`flex min-h-[76px] cursor-pointer items-center justify-center gap-3 border-4 border-dashed border-ink px-4 py-3 text-center font-mono text-xs font-bold uppercase transition sm:text-sm ${
            isDragOver ? "bg-ink text-paper" : "bg-white text-ink hover:bg-acid/30"
          }`}
        >
          <Upload className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>DROP .CSV FILE HERE OR CLICK TO BROWSE</span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="sr-only"
            aria-label="Upload CSV file"
          />
        </label>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <BrutalCard className="flex flex-col">
          <label
            htmlFor="csv-input"
            className="mb-2 font-display text-lg font-bold uppercase text-ink"
          >
            Calendar, Expense, or Project/Activity CSV
          </label>
          <p className="mb-3 font-mono text-xs text-neutral-700">
            Columns:{" "}
            <code className="border border-ink bg-acid/40 px-1.5 py-0.5 font-bold">
              date, category, description, amount_or_duration
            </code>
          </p>
          <BrutalTextarea
            id="csv-input"
            rows={10}
            value={csvText}
            onChange={(e) => {
              setCsvText(e.target.value);
              if (csvError) setCsvError(null);
            }}
            placeholder="date,category,description,amount_or_duration&#10;2026-01-12,Work,Q1 planning,6h"
            className="flex-1 text-xs"
          />
          {csvError && (
            <div
              role="alert"
              className="mt-3 border-3 border-ink bg-hotred p-3 font-mono text-xs font-bold text-white"
            >
              ERROR // {csvError}
            </div>
          )}
        </BrutalCard>

        <BrutalCard className="flex flex-col">
          <label
            htmlFor="journal-input"
            className="mb-2 font-display text-lg font-bold uppercase text-ink"
          >
            Journal / Retrospective Notes
          </label>
          <p className="mb-3 font-mono text-xs text-neutral-700">
            Paste personal or team reflections, monthly notes, or retro summaries.
          </p>
          <BrutalTextarea
            id="journal-input"
            rows={10}
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Write or paste your personal or team journal notes, retrospectives, highs, lows, and turning points..."
            className="flex-1"
          />
        </BrutalCard>
      </div>

      {apiError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border-3 border-ink bg-hotred p-4 font-mono text-sm font-bold text-white shadow-brutal-sm"
        >
          <span>ERROR // {apiError}</span>
          <BrutalButton
            type="button"
            variant="secondary"
            onClick={runAnalysis}
            className="px-3 py-1 text-xs"
          >
            RETRY
          </BrutalButton>
        </div>
      )}

      {loading && (
        <AnalysisLoader
          messages={[
            "READING YOUR CSV...",
            "CROSS-CHECKING EVIDENCE...",
            "SURFACING PATTERNS & BLIND SPOTS...",
          ]}
          showSkeletonCards
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t-3 border-ink pt-4">
        <div className="flex flex-wrap gap-2 font-mono text-xs font-bold uppercase">
          <span className="border-2 border-ink bg-white px-2.5 py-1">
            CSV: {csvText.trim() ? `${csvText.trim().split("\n").length - 1} ROWS` : "EMPTY"}
          </span>
          <span className="border-2 border-ink bg-white px-2.5 py-1">
            NOTES: {journalText.trim() ? `${journalText.trim().length} CHARS` : "EMPTY"}
          </span>
        </div>
        <BrutalButton type="submit" variant="mint" working={loading}>
          RUN EVIDENCE-GROUNDED ANALYSIS →
        </BrutalButton>
      </div>
    </form>
  );
}
