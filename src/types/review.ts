export type ConfidenceLevel = "high" | "medium" | "low";

export type InsightCategory = "pattern" | "turning_point" | "blind_spot";

export interface ActivityRow {
  date: string;
  category: string;
  description: string;
  amount_or_duration?: string;
}

export interface RawData {
  csvRows: ActivityRow[];
  csvRawText: string;
  journalNotes: string;
}

export interface InsightItem {
  id: string;
  category: InsightCategory;
  insight: string;
  evidence_quote_or_datapoint: string;
  confidence_level: ConfidenceLevel;
  caveat?: string;
  isRevised?: boolean;
  challengeDecision?: "revised" | "defended";
  previousInsight?: string;
  revisionNote?: string;
}

export interface AnalysisResult {
  summary: string;
  data_coverage_note: string;
  insights: InsightItem[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface PlanGoal {
  id: string;
  title: string;
  rationale_pattern: string;
  concrete_action: string;
  timeframe: string;
}

export interface ReviewState {
  rawData: RawData;
  analysisResult: AnalysisResult | null;
  conversationHistory: ChatMessage[];
  privacyFlags: Record<string, boolean>;
  finalPlan: PlanGoal[];
  shareableStory: string;
}
