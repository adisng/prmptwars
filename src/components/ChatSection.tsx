"use client";

import React, { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { useReview } from "@/context/ReviewContext";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function ChatSection() {
  const {
    rawData,
    analysisResult,
    conversationHistory,
    addChatMessage,
  } = useReview();
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "auto" });
  }, [conversationHistory, loading]);

  if (!analysisResult) {
    return (
      <BrutalCard className="p-10 text-center font-mono text-sm font-bold uppercase">
        NOTHING HERE YET. UPLOAD DATA.
      </BrutalCard>
    );
  }

  const submitQuestion = async (q: string) => {
    if (!q.trim() || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user" as const,
      content: q.trim(),
      timestamp: Date.now(),
    };
    addChatMessage(userMsg);
    setQuestion("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: userMsg.content,
          csvRawText: rawData.csvRawText,
          journalNotes: rawData.journalNotes,
          analysisResult,
          conversationHistory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Chat failed.");
      }

      addChatMessage({
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.answer,
        timestamp: Date.now(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get answer.");
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitQuestion(question);
  };

  return (
    <section aria-label="Interactive Q&A" className="space-y-6">
      <SectionHeader
        number="03"
        title="ASK ABOUT YOUR YEAR"
        subtitle="Ask anything grounded in your uploaded dataset and analysis."
      />

      <BrutalCard>
        <div className="mb-4 max-h-96 space-y-3 overflow-y-auto pr-1">
          {conversationHistory.length === 0 ? (
            <div className="space-y-3">
              <p className="font-mono text-xs font-bold uppercase text-neutral-700">
                CLICK A SUGGESTED QUESTION OR TYPE YOUR OWN:
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  "Which months drained me the most, and why?",
                  "What evidence supports my turning point?",
                ].map((suggested) => (
                  <button
                    key={suggested}
                    type="button"
                    disabled={loading}
                    onClick={() => submitQuestion(suggested)}
                    className="min-h-[44px] border-3 border-ink bg-acid px-3 py-2 font-mono text-xs font-bold text-ink shadow-brutal-sm transition hover:bg-mint disabled:opacity-50"
                  >
                    {suggested}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            conversationHistory.map((msg) => (
              <div
                key={msg.id}
                className={`border-3 border-ink p-3.5 font-mono text-sm ${
                  msg.role === "user"
                    ? "ml-8 bg-ink text-paper"
                    : "mr-8 bg-white text-ink shadow-brutal-sm"
                }`}
              >
                <div className="mb-1 text-[11px] font-bold uppercase tracking-wider opacity-75">
                  {msg.role === "user" ? "YOU" : "ANALYST"}
                </div>
                <div className="whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="mr-8 inline-block border-3 border-ink bg-acid px-3 py-2 font-mono text-xs font-bold uppercase text-ink"
            >
              THINKING_
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div
            role="alert"
            className="mb-3 border-3 border-ink bg-hotred p-3 font-mono text-xs font-bold text-white"
          >
            ERROR // {error}
          </div>
        )}

        <form onSubmit={handleAsk} className="flex flex-wrap gap-2">
          <label htmlFor="qa-input" className="sr-only">
            Ask a question about your year
          </label>
          <BrutalInput
            id="qa-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question grounded in your data..."
            className="flex-1"
          />
          <BrutalButton
            type="submit"
            variant="primary"
            working={loading}
            disabled={!question.trim()}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            ASK
          </BrutalButton>
        </form>
      </BrutalCard>
    </section>
  );
}
