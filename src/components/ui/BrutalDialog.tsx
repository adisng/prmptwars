"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const BrutalDialog = DialogPrimitive.Root;
const BrutalDialogTrigger = DialogPrimitive.Trigger;
const BrutalDialogClose = DialogPrimitive.Close;

const BrutalDialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn("fixed inset-0 z-50 bg-ink/80", className)}
    {...props}
  />
));
BrutalDialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const BrutalDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <BrutalDialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-xl -translate-x-1/2 -translate-y-1/2 border-4 border-ink bg-paper p-6 text-ink shadow-brutal-lg focus:outline-none",
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close
        aria-label="Close dialog"
        className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center border-2 border-ink bg-white text-ink hover:bg-hotred hover:text-white"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
BrutalDialogContent.displayName = DialogPrimitive.Content.displayName;

const BrutalDialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "font-display text-xl font-bold uppercase tracking-tight text-ink",
      className
    )}
    {...props}
  />
));
BrutalDialogTitle.displayName = DialogPrimitive.Title.displayName;

export {
  BrutalDialog,
  BrutalDialogTrigger,
  BrutalDialogContent,
  BrutalDialogTitle,
  BrutalDialogClose,
};
