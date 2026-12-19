"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface BrutalButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "mint" | "electric";
  working?: boolean;
}

const VARIANT_CLASSES: Record<
  NonNullable<BrutalButtonProps["variant"]>,
  string
> = {
  primary: "bg-acid text-ink hover:bg-acid",
  secondary: "bg-paper text-ink hover:bg-white",
  danger: "bg-hotred text-white hover:bg-hotred",
  mint: "bg-mint text-ink hover:bg-mint",
  electric: "bg-electric text-white hover:bg-electric",
};

export const BrutalButton = React.forwardRef<
  HTMLButtonElement,
  BrutalButtonProps
>(
  (
    {
      className,
      variant = "primary",
      working = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || working}
        className={cn(
          "inline-flex min-h-[44px] items-center justify-center gap-2 border-3 border-ink px-4 py-2 font-mono text-sm font-bold uppercase tracking-wider shadow-brutal-sm transition-transform sm:shadow-brutal",
          "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg",
          "active:translate-x-1 active:translate-y-1 active:shadow-none",
          "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-brutal-sm",
          working ? "bg-stripes-working text-ink" : VARIANT_CLASSES[variant],
          className
        )}
        {...props}
      >
        {working ? "WORKING..." : children}
      </button>
    );
  }
);
BrutalButton.displayName = "BrutalButton";
