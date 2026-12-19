"use client";

import React, { useState } from "react";
import Image from "next/image";
import { signOut, useSession } from "next-auth/react";
import { LogOut, RotateCcw } from "lucide-react";
import { UploadSection } from "../components/UploadSection";
import { AnalysisSection } from "../components/AnalysisSection";
import { ChatSection } from "../components/ChatSection";
import { PlanSection } from "../components/PlanSection";
import { StorySection } from "../components/StorySection";
import { LoginScreen } from "../components/LoginScreen";
import { useReview } from "../context/ReviewContext";
import { BrutalButton } from "@/components/ui/BrutalButton";

type StepId = "upload" | "analysis" | "ask" | "plan" | "story";

const STEPS: { id: StepId; num: string; label: string }[] = [
  { id: "upload", num: "01", label: "UPLOAD" },
  { id: "analysis", num: "02", label: "ANALYSIS" },
  { id: "ask", num: "03", label: "ASK" },
  { id: "plan", num: "04", label: "PLAN" },
  { id: "story", num: "05", label: "STORY" },
];

export default function HomePage() {
  const { data: session, status } = useSession();
  const [activeStep, setActiveStep] = useState<StepId>("upload");
  const { analysisResult, resetAll } = useReview();
  const [testingKeys, setTestingKeys] = useState(false);
  const [keyStatus, setKeyStatus] = useState<string | null>(null);

  if (status === "loading") {
    return (
      <main
        id="main-content"
        className="flex min-h-screen items-center justify-center bg-paper font-mono text-sm font-bold uppercase"
      >
        CHECKING SESSION...
      </main>
    );
  }

  if (!session?.user) {
    return <LoginScreen />;
  }

  const handleStartOver = () => {
    resetAll();
    setActiveStep("upload");
  };

  const handleSignOut = async () => {
    resetAll();
    await signOut({ callbackUrl: "/" });
  };

  const handleImplementationTest = async () => {
    setTestingKeys(true);
    setKeyStatus(null);
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setKeyStatus(`FAIL // ${data.error || "Key check failed"}`);
      } else {
        setKeyStatus("OK // API KEYS WORKING");
      }
    } catch {
      setKeyStatus("FAIL // NETWORK ERROR");
    } finally {
      setTestingKeys(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border-3 focus:border-ink focus:bg-acid focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-ink"
      >
        Skip to main content
      </a>

      {/* Sticky Neo-Brutalist Top Bar & Progress Stepper */}
      <header className="sticky top-0 z-40 border-b-4 border-ink bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="border-3 border-ink bg-ink px-2.5 py-1 font-mono text-xs font-bold uppercase text-acid">
              GENAI // ANALYST
            </span>
            <h1 className="font-display text-xl font-bold uppercase tracking-tight text-ink sm:text-2xl">
              YEAR-IN-REVIEW
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="Workflow steps" className="flex flex-wrap gap-1.5">
              {STEPS.map((step) => {
                const isActive = activeStep === step.id;
                const isDisabled = step.id !== "upload" && !analysisResult;
                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={isDisabled}
                    title={isDisabled ? "Run analysis first" : undefined}
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => setActiveStep(step.id)}
                    className={`min-h-[44px] border-3 border-ink px-3 py-1.5 font-mono text-xs font-bold uppercase transition ${
                      isActive
                        ? "bg-acid text-ink shadow-brutal-sm"
                        : isDisabled
                        ? "bg-hatched cursor-not-allowed bg-paper text-ink/50 opacity-70"
                        : "bg-white text-ink hover:bg-mint"
                    }`}
                  >
                    {step.num} {step.label}
                  </button>
                );
              })}
            </nav>

            <BrutalButton
              type="button"
              variant="secondary"
              working={testingKeys}
              onClick={handleImplementationTest}
              className="px-3 py-1.5 text-xs"
            >
              IMPLEMENTATION TEST
            </BrutalButton>

            {keyStatus && (
              <span
                role="status"
                className={`border-2 border-ink px-2 py-1 font-mono text-xs font-bold uppercase ${
                  keyStatus.startsWith("OK")
                    ? "bg-mint text-ink"
                    : "bg-hotred text-white"
                }`}
              >
                {keyStatus}
              </span>
            )}

            {analysisResult && (
              <BrutalButton
                type="button"
                variant="danger"
                onClick={handleStartOver}
                className="px-3 py-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                START OVER
              </BrutalButton>
            )}

            <div className="flex items-center gap-2 border-2 border-ink bg-white px-2.5 py-1">
              {session.user.image && (
                <Image
                  src={session.user.image}
                  alt={session.user.name || "User avatar"}
                  width={24}
                  height={24}
                  className="border border-ink"
                />
              )}
              <span className="font-mono text-xs font-bold uppercase text-ink">
                {session.user.role === "guest"
                  ? "Guest"
                  : session.user.name || session.user.email || "User"}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="inline-flex min-h-[44px] items-center gap-1 border-2 border-ink bg-paper px-3 py-1 font-mono text-xs font-bold uppercase text-ink hover:bg-hotred hover:text-white"
              >
                <LogOut className="h-3 w-3" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-6xl px-4 py-8 focus:outline-none sm:px-6"
      >
        {activeStep === "upload" && (
          <UploadSection
            onAnalysisComplete={() => setActiveStep("analysis")}
          />
        )}
        {activeStep === "analysis" && <AnalysisSection />}
        {activeStep === "ask" && <ChatSection />}
        {activeStep === "plan" && <PlanSection />}
        {activeStep === "story" && <StorySection />}
      </main>
    </div>
  );
}
