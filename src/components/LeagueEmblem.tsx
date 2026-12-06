"use client";

import React from "react";
import { getLeagueDef } from "@/lib/leagues/config";

interface LeagueEmblemProps {
  tier: number;
  rank?: number | null;
  size?: "xs" | "sm" | "md" | "lg";
  showName?: boolean;
  className?: string;
}

export function LeagueEmblem({
  tier,
  rank,
  size = "sm",
  showName = true,
  className = "",
}: LeagueEmblemProps) {
  const def = getLeagueDef(tier);

  if (size === "xs") {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-semibold ${def.badgeClass} ${className}`}
        title={`Liga ${def.hanzi} ${def.namePt}${rank ? ` · #${rank}` : ""}`}
      >
        <span className="font-zh-book text-[13px] leading-none">{def.hanzi}</span>
        {typeof rank === "number" && rank > 0 && (
          <span className="font-mono tabular-nums">#{rank}</span>
        )}
      </span>
    );
  }

  if (size === "lg") {
    return (
      <div className={`inline-flex items-center gap-3.5 ${className}`}>
        <div
          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 flex items-center justify-center font-zh-book text-3xl sm:text-4xl font-bold shadow-sm shrink-0 ${def.badgeClass}`}
        >
          {def.hanzi}
        </div>
        {showName && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Divisão {def.id} de 7
            </div>
            <div className="text-xl sm:text-2xl font-bold text-ink leading-tight">
              Liga {def.namePt}
            </div>
            <div className="text-xs text-muted mt-0.5">{def.descriptionPt}</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${def.badgeClass} ${className}`}
    >
      <span className="font-zh-book text-sm leading-none">{def.hanzi}</span>
      {showName && <span>{def.namePt}</span>}
      {typeof rank === "number" && rank > 0 && (
        <span className="font-mono text-[11px] opacity-90">#{rank}</span>
      )}
    </span>
  );
}

