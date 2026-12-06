"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Minus, Trophy, X } from "lucide-react";
import { getLeagueDef } from "@/lib/leagues/config";
import { useUser } from "@/context/UserContext";
import { LeagueEmblem } from "@/components/LeagueEmblem";

export function LeagueResultModal() {
  const { leagueSnapshot, ackLeagueResult } = useUser();
  const [closing, setClosing] = useState(false);

  const pending = leagueSnapshot?.pendingResult;
  if (!pending || leagueSnapshot?.calmMode) return null;

  const prevDef = getLeagueDef(pending.tier);
  const nextTier =
    pending.outcome === "promoted"
      ? Math.min(7, pending.tier + 1)
      : pending.outcome === "demoted"
      ? Math.max(1, pending.tier - 1)
      : pending.tier;
  const nextDef = getLeagueDef(nextTier);

  async function handleDismiss() {
    if (!pending || closing) return;
    setClosing(true);
    await ackLeagueResult(pending.weekStart);
    setClosing(false);
  }

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm modal-backdrop-anim"
      role="dialog"
      aria-modal="true"
      aria-label="Resultado da Liga Semanal"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-canvas shadow-2xl p-6 space-y-5">
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Fechar resultado"
          className="absolute top-4 right-4 p-1.5 rounded-md text-muted hover:text-ink hover:bg-surface transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-jade">
            <Trophy className="w-3.5 h-3.5" />
            <span>Resultado da Semana ({pending.weekStart})</span>
          </div>

          <LeagueEmblem tier={nextTier} size="lg" showName={false} />

          <div className="space-y-1">
            <h2 className="text-lg font-bold text-ink">
              Você terminou em <span className="font-mono">#{pending.rank}</span> na Liga{" "}
              {prevDef.hanzi} {prevDef.namePt}
            </h2>

            {pending.outcome === "promoted" && (
              <p className="text-sm font-semibold text-jade inline-flex items-center gap-1">
                <ArrowUp className="w-4 h-4" />
                <span>
                  Subiu para {nextDef.hanzi} {nextDef.namePt}!
                </span>
              </p>
            )}
            {pending.outcome === "stayed" && (
              <p className="text-sm font-medium text-muted inline-flex items-center gap-1">
                <Minus className="w-4 h-4" />
                <span>
                  Permaneceu em {nextDef.hanzi} {nextDef.namePt}.
                </span>
              </p>
            )}
            {pending.outcome === "demoted" && (
              <p className="text-sm font-semibold text-cinnabar inline-flex items-center gap-1">
                <ArrowDown className="w-4 h-4" />
                <span>
                  Desceu para {nextDef.hanzi} {nextDef.namePt}.
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-lg border border-border bg-surface p-3">
            <div className="text-[11px] text-muted">XP na semana</div>
            <div className="text-lg font-bold font-mono text-ink mt-0.5">
              {pending.xp.toLocaleString("pt-BR")} XP
            </div>
          </div>
          <div className="rounded-lg border border-ginkgo/40 bg-ginkgo-soft/60 p-3">
            <div className="text-[11px] text-ginkgo font-semibold">Recompensa</div>
            <div className="text-lg font-bold font-mono text-ginkgo mt-0.5">
              +{pending.goldReward.toLocaleString("pt-BR")} 金
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={closing}
            onClick={handleDismiss}
            className="flex-1 py-2.5 rounded-md border border-border bg-surface text-xs font-semibold text-ink hover:bg-surface-elevated"
          >
            Fechar
          </button>
          <Link
            href="/ligas"
            onClick={handleDismiss}
            className="flex-1 py-2.5 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold text-center"
          >
            Ver Nova Semana
          </Link>
        </div>
      </div>
    </div>
  );
}

