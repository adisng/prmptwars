import * as React from "react";
import { cn } from "@/lib/utils";

export const BrutalInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "min-h-[44px] w-full border-3 border-ink bg-white px-3 py-2 font-mono text-sm text-ink placeholder:text-neutral-500 focus:outline-none",
      className
    )}
    {...props}
  />
));
BrutalInput.displayName = "BrutalInput";

export const BrutalTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full border-3 border-ink bg-white p-3 font-mono text-sm text-ink placeholder:text-neutral-500 focus:outline-none",
      className
    )}
    {...props}
  />
));
BrutalTextarea.displayName = "BrutalTextarea";
