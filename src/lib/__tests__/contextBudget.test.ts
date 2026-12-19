import { describe, it, expect } from "vitest";
import {
  allocateContextBudget,
  trimHistoryToBudget,
  hashDataset,
  getCachedDatasetDigest,
  setCachedDatasetDigest,
} from "../contextBudget";

describe("contextBudget", () => {
  it("allocates proportional context and marks omitted rows when oversized", () => {
    const csv = [
      "date,category,description",
      ...Array.from({ length: 40 }, (_, i) => `2026-01-${i + 1},Work,Entry ${i}`),
    ].join("\n");
    const result = allocateContextBudget(csv, "Short journal note", 200, 50);
    expect(result.csvContext).toContain("omitted");
    expect(result.remainingHistoryChars).toBeGreaterThanOrEqual(0);
  });

  it("trims conversation history dynamically to fit remaining budget", () => {
    const history = Array.from({ length: 20 }, (_, i) => ({
      role: "user",
      content: `Message ${i} ${"x".repeat(30)}`,
    }));
    const trimmed = trimHistoryToBudget(history, 150);
    expect(trimmed.length).toBeGreaterThan(0);
    expect(trimmed.length).toBeLessThan(history.length);
    expect(trimmed[trimmed.length - 1].content).toContain("Message 19");
  });

  it("hashes and caches dataset digests deterministically", () => {
    const h1 = hashDataset("csv-a", "journal-a");
    const h2 = hashDataset("csv-a", "journal-a");
    expect(h1).toBe(h2);
    setCachedDatasetDigest(h1, "Digest summary");
    expect(getCachedDatasetDigest(h1)).toBe("Digest summary");
  });
});
