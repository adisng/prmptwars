"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type {
  AnalysisResult,
  ChatMessage,
  InsightItem,
  PlanGoal,
  RawData,
  ReviewState,
} from "@/types/review";

interface ReviewActions {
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

interface ReviewContextValue extends ReviewState, ReviewActions {}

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

const ReviewStateContext = createContext<ReviewState | undefined>(undefined);
const ReviewActionsContext = createContext<ReviewActions | undefined>(
  undefined
);

/**
 * Provides single-session year-in-review state split into state and actions
 * contexts so action-only consumers avoid re-rendering on state updates.
 */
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

  const updateInsight = useCallback(
    (id: string, updated: Partial<InsightItem>) => {
      setAnalysisResult((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          insights: prev.insights.map((item) =>
            item.id === id ? { ...item, ...updated } : item
          ),
        };
      });
    },
    []
  );

  const addChatMessage = useCallback((msg: ChatMessage) => {
    setConversationHistory((prev) => [...prev, msg]);
  }, []);

  const clearChat = useCallback(() => setConversationHistory([]), []);

  const togglePrivacy = useCallback((id: string) => {
    setPrivacyFlags((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const resetAll = useCallback(() => {
    setRawData(initialState.rawData);
    setAnalysisResult(null);
    setConversationHistory([]);
    setPrivacyFlags({});
    setFinalPlan([]);
    setShareableStory("");
  }, []);

  const stateValue = useMemo<ReviewState>(
    () => ({
      rawData,
      analysisResult,
      conversationHistory,
      privacyFlags,
      finalPlan,
      shareableStory,
    }),
    [
      rawData,
      analysisResult,
      conversationHistory,
      privacyFlags,
      finalPlan,
      shareableStory,
    ]
  );

  const actionsValue = useMemo<ReviewActions>(
    () => ({
      setRawData,
      setAnalysisResult,
      updateInsight,
      addChatMessage,
      clearChat,
      togglePrivacy,
      setFinalPlan,
      setShareableStory,
      resetAll,
    }),
    [updateInsight, addChatMessage, clearChat, togglePrivacy, resetAll]
  );

  return (
    <ReviewStateContext.Provider value={stateValue}>
      <ReviewActionsContext.Provider value={actionsValue}>
        {children}
      </ReviewActionsContext.Provider>
    </ReviewStateContext.Provider>
  );
}

/**
 * Returns the full ReviewContext (state + memoized actions).
 */
export function useReview(): ReviewContextValue {
  const state = useContext(ReviewStateContext);
  const actions = useContext(ReviewActionsContext);
  if (!state || !actions) {
    throw new Error("useReview must be used within a ReviewProvider");
  }
  return { ...state, ...actions };
}

/**
 * Returns only memoized state-mutating actions so consumers avoid state-driven re-renders.
 */
export function useReviewActions(): ReviewActions {
  const actions = useContext(ReviewActionsContext);
  if (!actions) {
    throw new Error("useReviewActions must be used within a ReviewProvider");
  }
  return actions;
}
