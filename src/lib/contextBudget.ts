import crypto from "crypto";
import { stripScriptTags } from "./sanitize";

export const MODEL_CONTEXT_WINDOW_TOKENS = 32768;
export const RESERVED_OUTPUT_TOKENS = 4096;
export const CHARS_PER_TOKEN = 4;
const MAX_CACHE_ENTRIES = 100;
const CACHE_TTL_MS = 30 * 60 * 1000;

export interface AllocatedContext {
  csvContext: string;
  journalContext: string;
  remainingHistoryChars: number;
}

const datasetDigestCache = new Map<
  string,
  { digest: string; expiresAt: number }
>();

/**
 * Computes a deterministic SHA-256 hash for a dataset (CSV + journal notes).
 */
export function hashDataset(csvRawText: string, journalNotes: string): string {
  return crypto
    .createHash("sha256")
    .update(`${csvRawText}\n---\n${journalNotes}`)
    .digest("hex");
}

/**
 * Retrieves a cached dataset digest by hash key if present and not expired.
 * Promotes the entry to most-recently-used position in the Map.
 */
export function getCachedDatasetDigest(hash: string): string | undefined {
  const entry = datasetDigestCache.get(hash);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    datasetDigestCache.delete(hash);
    return undefined;
  }
  // Promote on hit for true LRU eviction order
  datasetDigestCache.delete(hash);
  datasetDigestCache.set(hash, entry);
  return entry.digest;
}

/**
 * Stores a dataset digest in a bounded LRU/TTL cache keyed by hash.
 */
export function setCachedDatasetDigest(hash: string, digest: string): void {
  if (datasetDigestCache.has(hash)) {
    datasetDigestCache.delete(hash);
  } else if (datasetDigestCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = datasetDigestCache.keys().next().value;
    if (oldestKey) datasetDigestCache.delete(oldestKey);
  }
  datasetDigestCache.set(hash, {
    digest,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

/**
 * Truncates line-oriented CSV text keeping head and tail rows with an explicit omission marker.
 */
function truncateLines(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const lines = text.split("\n");
  if (lines.length <= 2) {
    const half = Math.max(0, Math.floor((maxChars - 40) / 2));
    return `${text.slice(0, half)}\n[... ${text.length - maxChars} chars omitted ...]\n${text.slice(text.length - half)}`;
  }
  const head = [lines[0]];
  let used = lines[0].length + 1;
  const tail: string[] = [];
  let i = 1;
  let j = lines.length - 1;
  const reserveForMarker = 40;

  while (i <= j && used + reserveForMarker < maxChars) {
    const lineStart = lines[i];
    if (used + lineStart.length + 1 + reserveForMarker <= maxChars) {
      head.push(lineStart);
      used += lineStart.length + 1;
      i++;
    } else {
      break;
    }
    if (i <= j) {
      const lineEnd = lines[j];
      if (used + lineEnd.length + 1 + reserveForMarker <= maxChars) {
        tail.unshift(lineEnd);
        used += lineEnd.length + 1;
        j--;
      } else {
        break;
      }
    }
  }

  const omittedCount = Math.max(0, j - i + 1);
  return [...head, `[... ${omittedCount} rows omitted ...]`, ...tail].join("\n");
}

/**
 * Allocates character budget across CSV and journal text proportionally from
 * the model context window minus reserved output tokens (~4 chars/token).
 */
export function allocateContextBudget(
  csvRawText: string,
  journalNotes: string,
  contextWindowTokens = MODEL_CONTEXT_WINDOW_TOKENS,
  reservedOutputTokens = RESERVED_OUTPUT_TOKENS
): AllocatedContext {
  const cleanCsv = stripScriptTags(typeof csvRawText === "string" ? csvRawText : "").trim();
  const cleanJournal = stripScriptTags(typeof journalNotes === "string" ? journalNotes : "").trim();

  const totalCharBudget = Math.max(
    0,
    (contextWindowTokens - reservedOutputTokens) * CHARS_PER_TOKEN
  );
  // Reserve 25% for system prompt, analysis JSON, and follow-up question
  const dataBudget = Math.floor(totalCharBudget * 0.5);
  const totalLen = cleanCsv.length + cleanJournal.length;

  let csvContext = cleanCsv;
  let journalContext = cleanJournal;

  if (totalLen > dataBudget && totalLen > 0) {
    const csvShare = Math.floor((cleanCsv.length / totalLen) * dataBudget);
    const journalShare = dataBudget - csvShare;
    csvContext = truncateLines(cleanCsv, csvShare);
    journalContext = truncateLines(cleanJournal, journalShare);
  }

  const usedChars = csvContext.length + journalContext.length;
  const remainingHistoryChars = Math.max(0, Math.floor(totalCharBudget * 0.25) - Math.max(0, usedChars - dataBudget));

  return { csvContext, journalContext, remainingHistoryChars };
}

/**
 * Keeps the most recent conversation turns that fit within the remaining character budget.
 */
export function trimHistoryToBudget(
  history: Array<{ role?: string; content?: string }>,
  maxChars: number
): Array<{ role?: string; content?: string }> {
  const selected: Array<{ role?: string; content?: string }> = [];
  let used = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    const len = (msg.content ?? "").length + 12;
    if (used + len > maxChars && selected.length > 0) break;
    selected.unshift(msg);
    used += len;
  }
  return selected;
}
