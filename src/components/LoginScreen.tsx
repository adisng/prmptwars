"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { ShieldCheck } from "lucide-react";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

/**
 * Neo-Brutalist login gate offering Google OAuth sign-in or signed guest mode.
 */
export function LoginScreen() {
  const [loadingGuest, setLoadingGuest] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  const handleGoogle = () => {
    setLoadingGoogle(true);
    signIn("google", { callbackUrl: "/" });
  };

  const handleGuest = async () => {
    setLoadingGuest(true);
    await signIn("guest", { callbackUrl: "/" });
  };

  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-paper p-6"
    >
      <BrutalCard className="w-full max-w-lg bg-white p-8 shadow-brutal-lg">
        <div className="mb-4 inline-block border-2 border-ink bg-ink px-2.5 py-1 font-mono text-xs font-bold uppercase text-acid">
          GENAI // ANALYST
        </div>

        <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink sm:text-5xl">
          YEAR-IN-REVIEW ANALYST
        </h1>

        <p className="mt-4 flex items-start gap-2 border-2 border-ink bg-mint/30 p-3 font-mono text-xs font-bold text-ink">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            We store nothing about your year. Your data stays in this session.
          </span>
        </p>

        <div className="mt-6 space-y-3">
          <BrutalButton
            type="button"
            variant="primary"
            working={loadingGoogle}
            onClick={handleGoogle}
            className="w-full justify-center py-3.5 text-sm"
          >
            Continue with Google →
          </BrutalButton>

          <BrutalButton
            type="button"
            variant="secondary"
            working={loadingGuest}
            onClick={handleGuest}
            className="w-full justify-center py-3.5 text-sm"
          >
            Try as guest (sample data only)
          </BrutalButton>
        </div>
      </BrutalCard>
    </main>
  );
}
