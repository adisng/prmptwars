import * as React from "react";
import { cn } from "@/lib/utils";

export interface BrutalCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: "none" | "acid" | "hotred" | "electric" | "mint";
}

const ACCENT_BG: Record<NonNullable<BrutalCardProps["accent"]>, string> = {
  none: "bg-white",
  acid: "bg-acid/20",
  hotred: "bg-hotred/10",
  electric: "bg-electric/10",
  mint: "bg-mint/20",
};

export const BrutalCard = React.forwardRef<HTMLDivElement, BrutalCardProps>(
  ({ className, accent = "none", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "border-3 border-ink p-5 text-ink shadow-brutal-sm sm:shadow-brutal",
        ACCENT_BG[accent],
        className
      )}
      {...props}
    />
  )
);
BrutalCard.displayName = "BrutalCard";
