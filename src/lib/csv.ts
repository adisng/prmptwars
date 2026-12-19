import Papa from "papaparse";
import type { ActivityRow } from "@/types/review";

export interface CsvParseResult {
  rows: ActivityRow[];
  error: string | null;
}

const REQUIRED_COLUMNS = ["date", "category", "description"];

export function parseActivityCsv(csvText: string): CsvParseResult {
  const trimmed = csvText.trim();
  if (!trimmed) {
    return { rows: [], error: null };
  }

  const parsed = Papa.parse<Record<string, string>>(trimmed, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
  });

  if (parsed.errors && parsed.errors.length > 0) {
    const firstErr = parsed.errors[0];
    return {
      rows: [],
      error: `CSV parsing error on row ${firstErr.row ?? "?"}: ${firstErr.message}. Expected columns: date, category, description, amount_or_duration.`,
    };
  }

  const fields = parsed.meta.fields ?? [];
  const missing = REQUIRED_COLUMNS.filter((col) => !fields.includes(col));
  if (missing.length > 0) {
    return {
      rows: [],
      error: `Missing required CSV column(s): ${missing.join(", ")}. Expected format: date, category, description, amount_or_duration.`,
    };
  }

  const rows: ActivityRow[] = parsed.data
    .map((r) => ({
      date: (r.date ?? "").trim(),
      category: (r.category ?? "").trim(),
      description: (r.description ?? "").trim(),
      amount_or_duration: (
        r.amount_or_duration ??
        r.duration ??
        r.amount ??
        ""
      ).trim(),
    }))
    .filter((r) => r.date || r.category || r.description);

  if (rows.length === 0) {
    return {
      rows: [],
      error: "CSV parsed successfully but contained no data rows.",
    };
  }

  return { rows, error: null };
}
