import React from "react";

interface SectionHeaderProps {
  number: string;
  title: string;
  subtitle?: string;
}

export function SectionHeader({ number, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="border-b-4 border-ink pb-3">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="border-2 border-ink bg-ink px-2 py-0.5 font-mono text-xs font-bold text-acid">
          {number}
        </span>
        <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl">
          {title}
        </h2>
      </div>
      {subtitle && (
        <p className="mt-1.5 font-mono text-sm text-neutral-700">{subtitle}</p>
      )}
    </div>
  );
}
