import { describe, it, expect } from "vitest";
import { stripScriptTags, sanitizeText, sanitizeShortInput } from "../sanitize";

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

  it("returns empty string for non-string inputs", () => {
    expect(sanitizeText(null as unknown as string)).toBe("");
  });

  it("caps short prompt inputs via sanitizeShortInput", () => {
    expect(sanitizeShortInput("x".repeat(5000))).toHaveLength(4000);
  });
});
