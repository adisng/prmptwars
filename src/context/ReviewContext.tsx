"use client";

import React, { createContext, useContext, useState } from "react";
import type {
  AnalysisResult,
  ChatMessage,
  InsightItem,
  PlanGoal,
  RawData,
  ReviewState,
} from "@/types/review";

interface ReviewContextValue extends ReviewState {
  setRawData: (data: RawData) => void;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  updateInsight: (id: string, updated: Partial<InsightItem>) => void;
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  togglePrivacy: (id: string) => void;
  setFinalPlan: (goals: PlanGoal[]) => void;
  setShareableStory: (story: string) => void;
  resetAll: () => void;
}

const initialState: ReviewState = {
  rawData: {
    csvRows: [],
    csvRawText: "",
    journalNotes: "",
  },
  analysisResult: null,
  conversationHistory: [],
  privacyFlags: {},
  finalPlan: [],
  shareableStory: "",
};

const ReviewContext = createContext<ReviewContextValue | undefined>(undefined);

export function ReviewProvider({ children }: { children: React.ReactNode }) {
  const [rawData, setRawData] = useState<RawData>(initialState.rawData);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null
  );
  const [conversationHistory, setConversationHistory] = useState<ChatMessage[]>(
    []
  );
  const [privacyFlags, setPrivacyFlags] = useState<Record<string, boolean>>({});
  const [finalPlan, setFinalPlan] = useState<PlanGoal[]>([]);
  const [shareableStory, setShareableStory] = useState<string>("");

  const updateInsight = (id: string, updated: Partial<InsightItem>) => {
    setAnalysisResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        insights: prev.insights.map((item) =>
          item.id === id ? { ...item, ...updated } : item
        ),
      };
    });
  };

  const addChatMessage = (msg: ChatMessage) => {
    setConversationHistory((prev) => [...prev, msg]);
  };

  const clearChat = () => setConversationHistory([]);

  const togglePrivacy = (id: string) => {
    setPrivacyFlags((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const resetAll = () => {
    setRawData(initialState.rawData);
    setAnalysisResult(null);
    setConversationHistory([]);
    setPrivacyFlags({});
    setFinalPlan([]);
    setShareableStory("");
  };

  return (
    <ReviewContext.Provider
      value={{
        rawData,
        analysisResult,
        conversationHistory,
        privacyFlags,
        finalPlan,
        shareableStory,
        setRawData,
        setAnalysisResult,
        updateInsight,
        addChatMessage,
        clearChat,
        togglePrivacy,
        setFinalPlan,
        setShareableStory,
        resetAll,
      }}
    >
      {children}
    </ReviewContext.Provider>
  );
}

export function useReview() {
  const ctx = useContext(ReviewContext);
  if (!ctx) {
    throw new Error("useReview must be used within a ReviewProvider");
  }
  return ctx;
}
