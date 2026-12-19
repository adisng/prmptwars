import { describe, it, expect } from "vitest";
import { parseActivityCsv } from "../csv";
import { validateAnalysisResult } from "../gemini";
import { SAMPLE_CSV } from "../sampleData";

describe("parseActivityCsv", () => {
  it("parses valid sample CSV rows", () => {
    const result = parseActivityCsv(SAMPLE_CSV);
    expect(result.error).toBeNull();
    expect(result.rows.length).toBeGreaterThan(5);
    expect(result.rows[0]).toMatchObject({
      date: "2026-01-12",
      category: "Work",
    });
  });

  it("returns an error when required columns are missing", () => {
    const badCsv = "date,notes\n2026-01-01,hello";
    const result = parseActivityCsv(badCsv);
    expect(result.rows).toEqual([]);
    expect(result.error).toContain("Missing required CSV column(s)");
  });

  it("handles empty CSV input gracefully", () => {
    expect(parseActivityCsv("   ")).toEqual({ rows: [], error: null });
  });

  it("returns an error when headers exist but no data rows are present", () => {
    const result = parseActivityCsv("date,category,description\n");
    expect(result.rows).toEqual([]);
    expect(result.error).toContain("no data rows");
  });

  it("maps alternate duration and amount columns", () => {
    const csv = "date,category,description,duration\n2026-05-01,Health,Run,30m";
    const result = parseActivityCsv(csv);
    expect(result.error).toBeNull();
    expect(result.rows[0].amount_or_duration).toBe("30m");
  });
});

describe("validateAnalysisResult", () => {
  it("accepts a valid structured analysis response", () => {
    const valid = {
      summary: "A productive year with Q2 burnout.",
      data_coverage_note: "March had only 1 entry.",
      insights: [
        {
          id: "ins-1",
          category: "pattern",
          insight: "Workload spiked in Feb and Apr.",
          evidence_quote_or_datapoint: "2026-02-08 (11h), 2026-04-14 (12h)",
          confidence_level: "high",
        },
        {
          id: "ins-2",
          category: "blind_spot",
          insight: "March activity is largely unrecorded.",
          evidence_quote_or_datapoint: "Only 1 entry on 2026-03-04",
          confidence_level: "low",
          caveat: "Based on only 1 data point in March, this pattern is tentative.",
        },
      ],
    };
    expect(validateAnalysisResult(valid)).toBe(true);
  });

  it("rejects malformed analysis responses", () => {
    expect(validateAnalysisResult({ summary: "Missing fields" })).toBe(false);
    expect(validateAnalysisResult(null)).toBe(false);
  });
});
