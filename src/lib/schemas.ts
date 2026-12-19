import { z } from "zod";

export const AnalyzeRequestSchema = z
  .object({
    csvRawText: z.string().max(60_000).optional().default(""),
    journalNotes: z.string().max(60_000).optional().default(""),
  })
  .strict();

export const ChatRequestSchema = z
  .object({
    question: z.string().min(1, "Please enter a question.").max(4_000),
    csvRawText: z.string().max(60_000).optional().default(""),
    journalNotes: z.string().max(60_000).optional().default(""),
    analysisResult: z.unknown().optional(),
    conversationHistory: z
      .array(
        z.object({
          id: z.string().optional(),
          role: z.string().optional(),
          content: z.string().max(4_000).optional(),
          timestamp: z.number().optional(),
        })
      )
      .max(50)
      .optional()
      .default([]),
  })
  .strict();

export const ChallengeRequestSchema = z
  .object({
    insight: z.record(z.string(), z.unknown()),
    pushback: z.string().min(1, "Challenge pushback is required.").max(4_000),
    csvRawText: z.string().max(60_000).optional().default(""),
    journalNotes: z.string().max(60_000).optional().default(""),
  })
  .strict();

export const PlanRequestSchema = z
  .object({
    insights: z.array(z.record(z.string(), z.unknown())).min(1).max(25),
  })
  .strict();

export const StoryRequestSchema = z
  .object({
    publicInsights: z.array(z.record(z.string(), z.unknown())).min(1).max(25),
  })
  .strict();
