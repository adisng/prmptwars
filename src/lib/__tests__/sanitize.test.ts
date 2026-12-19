import { describe, it, expect } from "vitest";
import {
  stripScriptTags,
  sanitizeText,
  sampleContextWindow,
  compactDatasetContext,
} from "../sanitize";

describe("sanitize utilities", () => {
  it("strips script tags and inline event handlers", () => {
    const dirty = `Hello <script>alert(1)</script><img onerror="evil()" src="x"> world`;
    const clean = stripScriptTags(dirty);
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("onerror=");
    expect(clean).toContain("Hello");
    expect(clean).toContain("world");
  });

  it("caps text length via sanitizeText", () => {
    expect(sanitizeText("a".repeat(20), 10)).toHaveLength(10);
  });

  it("preserves both start and end with an omission marker when sampling oversized text", () => {
    const text = `JAN_START_${"x".repeat(500)}_DEC_END`;
    const sampled = sampleContextWindow(text, 120);
    expect(sampled).toContain("JAN_START_");
    expect(sampled).toContain("_DEC_END");
    expect(sampled).toContain("omitted for context budget");
  });

  it("leaves compact inputs untouched", () => {
    const result = compactDatasetContext("date,category,description\n2026-01-01,Work,Init", "Good year");
    expect(result.csvContext).toContain("2026-01-01");
    expect(result.journalContext).toBe("Good year");
  });
});
