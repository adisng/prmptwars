import type { InsightItem } from "@/types/review";

export interface PartitionedInsights {
  publicInsights: InsightItem[];
  privateInsights: InsightItem[];
}

/**
 * Splits insights into shareable (public) and redacted (private) arrays
 * based on the user's privacy flags.
 */
export function partitionInsightsByPrivacy(
  insights: InsightItem[],
  privacyFlags: Record<string, boolean>
): PartitionedInsights {
  const publicInsights: InsightItem[] = [];
  const privateInsights: InsightItem[] = [];
  for (const item of insights) {
    if (privacyFlags[item.id]) {
      privateInsights.push(item);
    } else {
      publicInsights.push(item);
    }
  }
  return { publicInsights, privateInsights };
}
