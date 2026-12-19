"use client";

import React, { useState } from "react";
import { FileSpreadsheet, Sparkles, Upload, AlertCircle, BookOpen } from "lucide-react";
import { useReview } from "@/context/ReviewContext";
import { parseActivityCsv } from "@/lib/csv";
import { SAMPLE_CSV, SAMPLE_JOURNAL } from "@/lib/sampleData";

interface UploadSectionProps {
  onAnalysisComplete: () => void;
}

export function UploadSection({ onAnalysisComplete }: UploadSectionProps) {
  const { rawData, setRawData, setAnalysisResult, clearChat, setFinalPlan, setShareableStory } =
    useReview();
  const [csvText, setCsvText] = useState(rawData.csvRawText);
  const [journalText, setJournalText] = useState(rawData.journalNotes);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result ?? "");
      setCsvText(content);
      const parsed = parseActivityCsv(content);
      setCsvError(parsed.error);
    };
    reader.readAsText(file);
  };

  const handleTrySample = () => {
    setCsvText(SAMPLE_CSV);
    setJournalText(SAMPLE_JOURNAL);
    setCsvError(null);
    setApiError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const parsed = parseActivityCsv(csvText);
    if (parsed.error) {
      setCsvError(parsed.error);
      return;
    }
    setCsvError(null);

    if (!csvText.trim() && !journalText.trim()) {
      setApiError("Please provide either a CSV activity log or journal notes.");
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

  return (
    <form onSubmit={handleAnalyze} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-900/50 bg-[#111814] p-5">
        <div>
          <h2 className="text-lg font-semibold text-white">
            1. Ingest Your Year&apos;s Data (Individual or Team)
          </h2>
          <p className="text-sm text-gray-400">
            Upload or paste calendar exports, expense logs, activity/project
            CSVs, journal notes, or retrospectives.
          </p>
        </div>
        <button
          type="button"
          onClick={handleTrySample}
          className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Try Sample Data
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* CSV Input */}
        <div className="flex flex-col rounded-xl border border-gray-800 bg-[#111814] p-5">
          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="csv-input"
              className="flex items-center gap-2 text-sm font-medium text-white"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              Calendar, Expense, or Project/Activity CSV
            </label>
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-gray-700 bg-[#18221c] px-3 py-1 text-xs font-medium text-gray-200 hover:border-emerald-500/50">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload .csv
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="sr-only"
                aria-label="Upload CSV file"
              />
            </label>
          </div>

          <p className="mb-2 text-xs text-gray-400">
            Expected columns:{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5 text-emerald-300">
              date, category, description, amount_or_duration
            </code>
          </p>

          <textarea
            id="csv-input"
            rows={10}
            value={csvText}
            onChange={(e) => {
              setCsvText(e.target.value);
              if (csvError) setCsvError(null);
            }}
            placeholder="date,category,description,amount_or_duration&#10;2026-01-12,Work,Q1 planning,6h"
            className="w-full flex-1 rounded-lg border border-gray-800 bg-[#090d0b] p-3 font-mono text-xs text-gray-200 placeholder-gray-600 focus:border-emerald-500 focus:outline-none"
          />

          {csvError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{csvError}</span>
            </div>
          )}
        </div>

        {/* Journal Input */}
        <div className="flex flex-col rounded-xl border border-gray-800 bg-[#111814] p-5">
          <label
            htmlFor="journal-input"
            className="mb-3 flex items-center gap-2 text-sm font-medium text-white"
          >
            <BookOpen className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            Journal / Retrospective Notes
          </label>
          <p className="mb-2 text-xs text-gray-400">
            Paste reflections, monthly notes, or team retro summaries.
          </p>
          <textarea
            id="journal-input"
            rows={10}
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Write or paste your personal or team journal notes, retrospectives, highs, lows, and turning points..."
            className="w-full flex-1 rounded-lg border border-gray-800 bg-[#090d0b] p-3 text-sm text-gray-200 placeholder-gray-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{apiError}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Analyzing with Gemini..." : "Run Evidence-Grounded Analysis"}
        </button>
      </div>
    </form>
  );
}
