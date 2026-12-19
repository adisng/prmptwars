const MAX_TEXT_LENGTH = 50000;
const MAX_PROMPT_INPUT_LENGTH = 4000;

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
