import * as React from "react";
import { cn } from "@/lib/utils";

export interface BrutalBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "mint" | "acid" | "hotred" | "electric" | "ink" | "hatched";
}

const VARIANT_CLASSES: Record<
  NonNullable<BrutalBadgeProps["variant"]>,
  string
> = {
  default: "bg-paper text-ink",
  mint: "bg-mint text-ink",
  acid: "bg-acid text-ink",
  hotred: "bg-hotred text-white",
  electric: "bg-electric text-white",
  ink: "bg-ink text-paper",
  hatched: "bg-hatched-red text-ink",
};

export function BrutalBadge({
  className,
  variant = "default",
  ...props
}: BrutalBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border-2 border-ink px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
