"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";

/**
 * Client-side NextAuth SessionProvider wrapper for the App Router layout.
 */
export function SessionProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SessionProvider>{children}</SessionProvider>;
}
