"use client";

import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import { UploadSection } from "../components/UploadSection";
import { AnalysisSection } from "../components/AnalysisSection";
import { ChatSection } from "../components/ChatSection";
import { PlanSection } from "../components/PlanSection";
import { StorySection } from "../components/StorySection";
import { useReview } from "../context/ReviewContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type TabId = "upload" | "analysis" | "plan" | "share";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("upload");
  const { analysisResult, resetAll } = useReview();

  const handleStartOver = () => {
    resetAll();
    setActiveTab("upload");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-emerald-500 focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-black"
      >
        Skip to main content
      </a>
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as TabId)}
        className="space-y-6"
      >
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-6">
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

          <div className="flex flex-wrap items-center gap-3">
            <TabsList aria-label="Workflow steps">
              <TabsTrigger value="upload">1. Upload</TabsTrigger>
              <TabsTrigger
                value="analysis"
                disabled={!analysisResult}
                title={!analysisResult ? "Run analysis first" : undefined}
              >
                2. Analysis &amp; Q&amp;A
              </TabsTrigger>
              <TabsTrigger
                value="plan"
                disabled={!analysisResult}
                title={!analysisResult ? "Run analysis first" : undefined}
              >
                3. Plan
              </TabsTrigger>
              <TabsTrigger
                value="share"
                disabled={!analysisResult}
                title={!analysisResult ? "Run analysis first" : undefined}
              >
                4. Share
              </TabsTrigger>
            </TabsList>

            {analysisResult && (
              <button
                type="button"
                onClick={handleStartOver}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#18221c] px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-red-500/40 hover:text-red-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Start Over
              </button>
            )}
          </div>
        </header>

        <main id="main-content">
          <TabsContent value="upload">
            <UploadSection
              onAnalysisComplete={() => setActiveTab("analysis")}
            />
          </TabsContent>
          <TabsContent value="analysis" className="space-y-8">
            <AnalysisSection />
            <ChatSection />
          </TabsContent>
          <TabsContent value="plan">
            <PlanSection />
          </TabsContent>
          <TabsContent value="share">
            <StorySection />
          </TabsContent>
        </main>
      </Tabs>
    </div>
  );
}
