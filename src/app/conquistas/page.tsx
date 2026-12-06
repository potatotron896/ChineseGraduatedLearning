"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  BookmarkCheck,
  Clock,
  Flame,
} from "lucide-react";
import { BADGE_DEFINITIONS } from "@/data/badges";
import { useUser } from "@/context/UserContext";
import { GoldBadge } from "@/components/GoldBadge";
import type { BadgeDefinition } from "@/types/learning";
import {
  AchievementBadgeCard,
  BadgeDetailModal,
} from "@/components/AchievementBadge";

export default function AchievementsPage() {
  const { profile, telemetrySummary, wallet } = useUser();
  const [selectedBadge, setSelectedBadge] = useState<BadgeDefinition | null>(
    null
  );

  const unlocked = telemetrySummary?.unlockedBadges || [];
  const unlockedMap = new Map(
    unlocked.map((b) => [`${b.badgeId}:${b.tier}`, b.unlockedAt])
  );

  const totalTiers = BADGE_DEFINITIONS.reduce(
    (acc, b) => acc + b.tiers.length,
    0
  );

  const longestStreak = telemetrySummary?.streak?.longestStreak ?? 0;
  const totalHours =
    Math.round(((telemetrySummary?.totalSeconds ?? 0) / 3600) * 10) / 10;
  const totalChapters = telemetrySummary?.totalChaptersCompleted ?? 0;
  const totalWords = telemetrySummary?.totalWordsSaved ?? 0;

  const personalRecords = [
    {
      id: "streak",
      label: "Maior Sequência",
      value: `${longestStreak}`,
      sublabel: longestStreak === 1 ? "dia seguido" : "dias seguidos",
      icon: Flame,
      cardClass:
        "from-[#3B1810] via-[#2A120D] to-[#1A0D0B] border-orange-500/30",
      glowClass: "bg-orange-500/25",
      iconClass: "text-orange-400",
      valueClass: "text-orange-300",
    },
    {
      id: "hours",
      label: "Tempo de Leitura",
      value: `${totalHours}h`,
      sublabel: "horas acumuladas",
      icon: Clock,
      cardClass:
        "from-[#122D1A] via-[#0F2415] to-[#0B180E] border-emerald-500/30",
      glowClass: "bg-emerald-500/25",
      iconClass: "text-emerald-400",
      valueClass: "text-emerald-300",
    },
    {
      id: "chapters",
      label: "Capítulos Lidos",
      value: `${totalChapters}`,
      sublabel: totalChapters === 1 ? "capítulo concluído" : "capítulos concluídos",
      icon: BookOpen,
      cardClass:
        "from-[#33240B] via-[#261B09] to-[#171107] border-amber-500/30",
      glowClass: "bg-amber-400/25",
      iconClass: "text-amber-400",
      valueClass: "text-amber-300",
    },
    {
      id: "words",
      label: "Vocabulário Salvo",
      value: `${totalWords}`,
      sublabel: totalWords === 1 ? "palavra salva" : "palavras salvas",
      icon: BookmarkCheck,
      cardClass:
        "from-[#1D1B3F] via-[#171532] to-[#100E22] border-indigo-500/30",
      glowClass: "bg-indigo-500/25",
      iconClass: "text-indigo-400",
      valueClass: "text-indigo-300",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-jade hover:underline mb-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para as Histórias</span>
          </Link>
          <h1 className="text-xl sm:text-3xl font-bold text-ink flex items-center gap-2.5">
            <Award className="w-6 h-6 sm:w-7 sm:h-7 text-jade shrink-0" />
            <span>Conquistas & Badges</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Desbloqueie medalhas por consistência, leitura, vocabulário e revisões de flashcards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {profile.username && <GoldBadge balance={wallet?.goldBalance ?? 0} />}
          <div className="px-4 py-2.5 rounded-xl border border-jade-border bg-jade-soft text-jade text-xs font-bold shrink-0">
            {unlocked.length} / {totalTiers} níveis desbloqueados
          </div>
        </div>
      </div>

      {/* Personal Records Section (Duolingo-inspired) */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-ink">
          Recordes Pessoais
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {personalRecords.map((rec) => {
            const IconComp = rec.icon;
            return (
              <div
                key={rec.id}
                className={`relative overflow-hidden rounded-2xl border bg-gradient-to-b p-4 sm:p-5 flex flex-col items-center text-center shadow-sm ${rec.cardClass}`}
              >
                <div className="relative mb-2 flex items-center justify-center w-12 h-12">
                  <div
                    className={`absolute inset-0 rounded-full blur-md ${rec.glowClass}`}
                  />
                  <IconComp
                    className={`relative w-7 h-7 ${rec.iconClass}`}
                  />
                </div>
                <div
                  className={`text-2xl sm:text-3xl font-black tracking-tight ${rec.valueClass}`}
                >
                  {rec.value}
                </div>
                <div className="mt-1.5 text-xs sm:text-sm font-bold text-white">
                  {rec.label}
                </div>
                <div className="text-[11px] text-white/60 mt-0.5">
                  {rec.sublabel}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Awards Grid (3 columns on desktop, 2 on mobile) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-ink">
            Medalhas
          </h2>
          <span className="text-xs text-muted">
            Toque em uma medalha para ver todos os níveis
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
          {BADGE_DEFINITIONS.map((badge) => (
            <AchievementBadgeCard
              key={badge.id}
              badge={badge}
              unlockedMap={unlockedMap}
              onSelect={setSelectedBadge}
            />
          ))}
        </div>
      </section>

      <BadgeDetailModal
        badge={selectedBadge}
        unlockedMap={unlockedMap}
        onClose={() => setSelectedBadge(null)}
      />
    </div>
  );
}
