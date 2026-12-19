"use client";

import React, { useState } from "react";
import { Send, MessageSquare } from "lucide-react";
import { useReview } from "@/context/ReviewContext";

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

  if (!analysisResult) return null;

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
    <section
      aria-label="Interactive Q&A"
      className="rounded-xl border border-gray-800 bg-[#111814] p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-emerald-400" aria-hidden="true" />
        <h3 className="text-base font-semibold text-white">
          Ask Follow-up Questions
        </h3>
      </div>

      <div className="mb-4 max-h-80 space-y-3 overflow-y-auto pr-1">
        {conversationHistory.length === 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-gray-400">
              Ask anything about your year, or click a suggested question:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                "Which months drained me most, and why?",
                "What evidence supports my turning point?",
              ].map((suggested) => (
                <button
                  key={suggested}
                  type="button"
                  disabled={loading}
                  onClick={() => submitQuestion(suggested)}
                  className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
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
              className={`rounded-lg p-3 text-sm ${
                msg.role === "user"
                  ? "ml-8 border border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
                  : "mr-8 border border-gray-800 bg-[#090d0b] text-gray-200"
              }`}
            >
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                {msg.role === "user" ? "You" : "Analyst"}
              </div>
              <div className="whitespace-pre-wrap leading-relaxed">
                {msg.content}
              </div>
            </div>
          ))
        )}
      </div>

      {error && (
        <p role="alert" className="mb-3 text-xs text-red-400">
          {error}
        </p>
      )}

      <form onSubmit={handleAsk} className="flex gap-2">
        <label htmlFor="qa-input" className="sr-only">
          Ask a question about your year
        </label>
        <input
          id="qa-input"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question grounded in your data..."
          className="flex-1 rounded-lg border border-gray-700 bg-[#090d0b] px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {loading ? "Thinking..." : "Ask"}
        </button>
      </form>
    </section>
  );
}
