"use client";

import React from "react";
import { CheckCircle2, Lock, Sparkles } from "lucide-react";
import { badgeGold } from "@/lib/rewards/rules";
import type { BadgeDefinition } from "@/types/learning";

export interface BadgeVisualTheme {
  accentHex: string;
  glowClass: string;
  pillClass: string;
}

export const BADGE_THEMES: Record<string, BadgeVisualTheme> = {
  streak_days: {
    accentHex: "#F97316",
    glowClass: "from-orange-500/30 via-red-500/15 to-transparent",
    pillClass: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
  },
  reading_hours: {
    accentHex: "#F59E0B",
    glowClass: "from-amber-400/30 via-yellow-500/15 to-transparent",
    pillClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  chapters_read: {
    accentHex: "#10B981",
    glowClass: "from-emerald-500/30 via-teal-500/15 to-transparent",
    pillClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  },
  stories_completed: {
    accentHex: "#3B82F6",
    glowClass: "from-blue-500/30 via-sky-500/15 to-transparent",
    pillClass: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
  },
  hsk_all_levels: {
    accentHex: "#8B5CF6",
    glowClass: "from-violet-500/30 via-purple-500/15 to-transparent",
    pillClass: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
  },
  vocab_saved: {
    accentHex: "#06B6D4",
    glowClass: "from-cyan-500/30 via-teal-400/15 to-transparent",
    pillClass: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
  },
  cards_reviewed: {
    accentHex: "#EC4899",
    glowClass: "from-pink-500/30 via-fuchsia-500/15 to-transparent",
    pillClass: "bg-pink-500/15 text-pink-600 dark:text-pink-400 border-pink-500/30",
  },
  cards_mastered: {
    accentHex: "#EAB308",
    glowClass: "from-yellow-400/35 via-amber-500/15 to-transparent",
    pillClass: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
  },
  night_or_early: {
    accentHex: "#6366F1",
    glowClass: "from-indigo-500/30 via-purple-500/15 to-transparent",
    pillClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  },
  weekend_reader: {
    accentHex: "#F43F5E",
    glowClass: "from-rose-500/30 via-pink-500/15 to-transparent",
    pillClass: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  },
  etymology_explorer: {
    accentHex: "#EA580C",
    glowClass: "from-orange-500/30 via-amber-600/15 to-transparent",
    pillClass: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
  },
  font_explorer: {
    accentHex: "#14B8A6",
    glowClass: "from-teal-500/30 via-emerald-500/15 to-transparent",
    pillClass: "bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30",
  },
};

interface AchievementBadgeCardProps {
  badge: BadgeDefinition;
  unlockedMap: Map<string, string>;
  onSelect?: (badge: BadgeDefinition) => void;
}

export function AchievementBadgeCard({
  badge,
  unlockedMap,
  onSelect,
}: AchievementBadgeCardProps) {
  const theme = BADGE_THEMES[badge.id] || BADGE_THEMES.streak_days;
  const earnedTiers = badge.tiers.filter((t) =>
    unlockedMap.has(`${badge.id}:${t.tier}`)
  );
  const highestEarned = earnedTiers[earnedTiers.length - 1];
  const nextTier = badge.tiers[earnedTiers.length];
  const isUnlocked = earnedTiers.length > 0;
  const isMaxed = earnedTiers.length === badge.tiers.length;

  const displayThreshold = highestEarned
    ? highestEarned.threshold
    : badge.tiers[0]?.threshold ?? 1;

  const progressPct = Math.round(
    (earnedTiers.length / badge.tiers.length) * 100
  );

  return (
    <button
      type="button"
      onClick={() => onSelect?.(badge)}
      className="group relative flex flex-col items-center text-center p-4 sm:p-5 rounded-2xl border border-border/80 bg-surface/70 hover:bg-surface hover:border-jade-border/80 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-jade"
    >
      {/* Top Tier Pill */}
      <div className="h-5 mb-1 flex items-center justify-center">
        {highestEarned ? (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${theme.pillClass}`}
          >
            {isMaxed && <Sparkles className="w-2.5 h-2.5" />}
            {highestEarned.label}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-canvas/80 text-muted border border-border">
            <Lock className="w-2.5 h-2.5" />
            Bloqueada
          </span>
        )}
      </div>

      {/* Badge Artwork + Overlaid Number */}
      <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center my-1">
        {/* Radial Glow */}
        {isUnlocked && (
          <div
            className={`absolute inset-2 rounded-full bg-gradient-radial ${theme.glowClass} blur-xl opacity-80 group-hover:opacity-100 transition-opacity`}
          />
        )}

        <img
          src={`/badges/${badge.id}.png`}
          alt={badge.namePt}
          className={`relative z-10 w-full h-full object-contain select-none transition-transform duration-200 ${
            isUnlocked
              ? "drop-shadow-[0_8px_14px_rgba(0,0,0,0.28)] group-hover:scale-105"
              : "grayscale opacity-45 contrast-90 group-hover:opacity-60"
          }`}
          loading="lazy"
        />

        {/* Chunky Duolingo-style threshold number at the bottom of the shield */}
        <div
          className="relative z-20 -mt-7 pointer-events-none select-none"
          style={{ position: "absolute", bottom: "2px", left: "50%", transform: "translateX(-50%)" }}
        >
          <span
            className="font-black tracking-tight leading-none text-2xl sm:text-[28px]"
            style={{
              color: "#FFFFFF",
              WebkitTextStroke: isUnlocked
                ? `5px ${theme.accentHex}`
                : "5px #4B5563",
              paintOrder: "stroke fill",
              textShadow: isUnlocked
                ? "0 3px 6px rgba(0,0,0,0.45)"
                : "0 2px 4px rgba(0,0,0,0.35)",
            }}
          >
            {displayThreshold}
          </span>
        </div>
      </div>

      {/* Title */}
      <h2 className="mt-2 text-sm sm:text-base font-bold text-ink leading-tight">
        {badge.namePt}
      </h2>

      {/* Progress Count (e.g., "2 de 5") */}
      <div className="mt-1 text-xs font-medium text-muted">
        {earnedTiers.length} de {badge.tiers.length}
      </div>

      {/* Subtle Progress Bar */}
      <div className="w-full max-w-[140px] h-1.5 rounded-full bg-border/80 overflow-hidden mt-2">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${progressPct}%`,
            backgroundColor: isUnlocked ? theme.accentHex : "transparent",
          }}
        />
      </div>

      {/* Next goal hint */}
      <p className="mt-2 text-[11px] text-muted line-clamp-1">
        {nextTier
          ? `Próximo (+${badgeGold(nextTier.tier)} 金): ${nextTier.descriptionPt}`
          : "Nível máximo alcançado!"}
      </p>
    </button>
  );
}

interface BadgeDetailModalProps {
  badge: BadgeDefinition | null;
  unlockedMap: Map<string, string>;
  onClose: () => void;
}

export function BadgeDetailModal({
  badge,
  unlockedMap,
  onClose,
}: BadgeDetailModalProps) {
  if (!badge) return null;

  const theme = BADGE_THEMES[badge.id] || BADGE_THEMES.streak_days;
  const earnedTiers = badge.tiers.filter((t) =>
    unlockedMap.has(`${badge.id}:${t.tier}`)
  );
  const isUnlocked = earnedTiers.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-border bg-canvas shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <img
              src={`/badges/${badge.id}.png`}
              alt={badge.namePt}
              className={`w-full h-full object-contain ${
                isUnlocked
                  ? "drop-shadow-[0_8px_14px_rgba(0,0,0,0.28)]"
                  : "grayscale opacity-50"
              }`}
            />
          </div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted mt-1">
            {badge.category}
          </div>
          <h3 className="text-xl font-bold text-ink mt-0.5">{badge.namePt}</h3>
          <p className="text-xs text-muted mt-1">
            {earnedTiers.length} de {badge.tiers.length} níveis desbloqueados
          </p>
        </div>

        <div className="space-y-2">
          {badge.tiers.map((tierDef) => {
            const unlockedAt = unlockedMap.get(`${badge.id}:${tierDef.tier}`);
            const tierUnlocked = Boolean(unlockedAt);
            return (
              <div
                key={tierDef.tier}
                className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                  tierUnlocked
                    ? "border-jade-border bg-jade-soft/50 text-ink"
                    : "border-border bg-surface/60 text-muted"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {tierUnlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-jade shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-muted/60 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="font-bold">{tierDef.label}:</span>{" "}
                    <span>{tierDef.descriptionPt}</span>
                    {badgeGold(tierDef.tier) > 0 && (
                      <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded bg-ginkgo-soft text-ginkgo font-mono font-semibold text-[10px]">
                        +{badgeGold(tierDef.tier)} 金
                      </span>
                    )}
                  </div>
                </div>
                {tierUnlocked && unlockedAt && (
                  <span className="text-[10px] font-medium text-muted shrink-0">
                    {new Date(unlockedAt).toLocaleDateString("pt-BR")}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl text-xs font-bold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: theme.accentHex }}
        >
          Fechar
        </button>
      </div>
    </div>
  );
}

