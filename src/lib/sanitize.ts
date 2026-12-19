const MAX_TEXT_LENGTH = 50000;
const MAX_PROMPT_INPUT_LENGTH = 4000;
const MAX_FOLLOWUP_CONTEXT_CHARS = 8000;

/**
 * Strips script tags and inline event handlers from untrusted user text.
 */
export function stripScriptTags(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "");
}

/**
 * Sanitizes freeform user text and enforces a maximum character length.
 */
export function sanitizeText(input: string, maxLength = MAX_TEXT_LENGTH): string {
  if (typeof input !== "string") return "";
  return stripScriptTags(input).trim().slice(0, maxLength);
}

/**
 * Sanitizes short user prompts (chat questions, challenge pushback).
 */
export function sanitizeShortInput(input: string): string {
  return sanitizeText(input, MAX_PROMPT_INPUT_LENGTH);
}

/**
 * Keeps the start and end of oversized text so follow-up prompts preserve
 * both early-year and late-year evidence with an explicit omission marker.
 */
export function sampleContextWindow(
  text: string,
  maxChars = MAX_FOLLOWUP_CONTEXT_CHARS
): string {
  const clean = stripScriptTags(typeof text === "string" ? text : "").trim();
  if (clean.length <= maxChars) return clean;
  const marker = `\n[...${clean.length - maxChars} chars omitted for context budget...]\n`;
  const sideBudget = Math.max(0, Math.floor((maxChars - marker.length) / 2));
  return `${clean.slice(0, sideBudget)}${marker}${clean.slice(clean.length - sideBudget)}`;
}

/**
 * Compacts CSV and journal text for follow-up Q&A and challenge turns
 * without silently dropping late-year entries.
 */
export function compactDatasetContext(
  csvRawText: string,
  journalNotes: string
): { csvContext: string; journalContext: string } {
  return {
    csvContext: sampleContextWindow(csvRawText, MAX_FOLLOWUP_CONTEXT_CHARS),
    journalContext: sampleContextWindow(
      journalNotes,
      MAX_FOLLOWUP_CONTEXT_CHARS
    ),
  };
}
