"use client";

import React, { useState } from "react";
import { UploadSection } from "../components/UploadSection";
import { AnalysisSection } from "../components/AnalysisSection";
import { ChatSection } from "../components/ChatSection";
import { PlanSection } from "../components/PlanSection";
import { StorySection } from "../components/StorySection";
import { useReview } from "../context/ReviewContext";

type TabId = "upload" | "analysis" | "plan" | "share";

const TABS: { id: TabId; label: string }[] = [
  { id: "upload", label: "1. Upload" },
  { id: "analysis", label: "2. Analysis & Q&A" },
  { id: "plan", label: "3. Plan" },
  { id: "share", label: "4. Share" },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("upload");
  const { analysisResult } = useReview();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            GenAI-Powered Reflection
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Year-in-Review Analyst
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Honest, evidence-grounded insights from your raw logs and notes.
          </p>
        </div>

        <nav aria-label="Workflow steps" className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const isDisabled = tab.id !== "upload" && !analysisResult;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={isDisabled}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-emerald-500 text-black"
                    : "border border-gray-800 bg-[#111814] text-gray-300 hover:border-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-40"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main>
        {activeTab === "upload" && (
          <UploadSection onAnalysisComplete={() => setActiveTab("analysis")} />
        )}
        {activeTab === "analysis" && (
          <div className="space-y-8">
            <AnalysisSection />
            <ChatSection />
          </div>
        )}
        {activeTab === "plan" && <PlanSection />}
        {activeTab === "share" && <StorySection />}
      </main>
    </div>
  );
}
