"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Sparkles, X } from "lucide-react";
import { useUser } from "@/context/UserContext";

export function RewardToastContainer() {
  const { rewardToasts, dismissRewardToast } = useUser();

  useEffect(() => {
    if (rewardToasts.length === 0) return;
    const timers = rewardToasts.map((toast) =>
      setTimeout(() => {
        dismissRewardToast(toast.id);
      }, 6500)
    );
    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [rewardToasts, dismissRewardToast]);

  if (rewardToasts.length === 0) return null;

  return (
    <div
      className="fixed top-16 sm:top-20 right-3 sm:right-4 z-[78] flex flex-col gap-2 max-w-sm w-[calc(100vw-1.5rem)] pointer-events-none"
      aria-live="polite"
    >
      {rewardToasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto rounded-xl border border-ginkgo/45 bg-canvas shadow-lg p-3.5 flex items-start gap-3 animate-in fade-in slide-in-from-top-2"
        >
          <div className="w-10 h-10 rounded-lg bg-ginkgo-soft border border-ginkgo/30 flex items-center justify-center shrink-0 text-ginkgo font-zh text-lg font-bold">
            金
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ginkgo">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>Recompensa Recebida</span>
            </div>
            <div className="text-sm font-bold text-ink mt-0.5 flex flex-wrap items-center gap-2">
              {toast.totalGold > 0 && (
                <span className="font-mono text-ginkgo">
                  +{toast.totalGold.toLocaleString("pt-BR")} 金
                </span>
              )}
              {toast.totalXp > 0 && (
                <span className="font-mono text-jade text-xs">
                  +{toast.totalXp.toLocaleString("pt-BR")} XP
                </span>
              )}
            </div>
            <p className="text-xs text-muted mt-0.5 leading-snug line-clamp-2">
              {toast.summaryPt}
            </p>
            <Link
              href="/loja"
              onClick={() => dismissRewardToast(toast.id)}
              className="inline-block mt-1.5 text-[11px] font-semibold text-jade hover:underline"
            >
              Visitar Loja →
            </Link>
          </div>
          <button
            type="button"
            onClick={() => dismissRewardToast(toast.id)}
            className="p-1 rounded-md text-muted hover:text-ink hover:bg-surface"
            aria-label="Fechar notificação de recompensa"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
