"use client";

import React from "react";
import { COUNTRY_MAP, countryCodeToFlag } from "@/data/countries";
import { SHOP_ITEM_MAP } from "@/data/shop-items";
import { LeagueEmblem } from "@/components/LeagueEmblem";
import type { EquippedCosmetics } from "@/types/rewards";

interface ProfileCardProps {
  displayName?: string | null;
  username?: string | null;
  countryCode?: string | null;
  avatarHanzi?: string;
  equipped?: EquippedCosmetics;
  weekXp?: number;
  streakDays?: number;
  highestLeague?: number;
  isPublic?: boolean;
  compact?: boolean;
}

export function ProfileCard({
  displayName,
  username,
  countryCode,
  avatarHanzi = "读",
  equipped = {},
  weekXp,
  streakDays,
  highestLeague,
  isPublic,
  compact = false,
}: ProfileCardProps) {
  const frameItem = equipped.frame ? SHOP_ITEM_MAP.get(equipped.frame) : undefined;
  const titleItem = equipped.title ? SHOP_ITEM_MAP.get(equipped.title) : undefined;
  const nameColorItem = equipped.nameColor
    ? SHOP_ITEM_MAP.get(equipped.nameColor)
    : undefined;
  const bgItem = equipped.background
    ? SHOP_ITEM_MAP.get(equipped.background)
    : undefined;
  const sealItem = equipped.seal ? SHOP_ITEM_MAP.get(equipped.seal) : undefined;

  const flag = countryCodeToFlag(countryCode);
  const countryName = countryCode ? COUNTRY_MAP.get(countryCode)?.namePt : null;
  const visibleName = displayName?.trim() || (username ? `@${username}` : "Estudante WenDu");

  const cardBgClass = bgItem?.style.cardClass || "bg-surface border-border";
  const frameRingClass =
    frameItem?.style.ringClass || "border-2 border-border ring-1 ring-border/40";
  const nameTextClass = nameColorItem?.style.textClass || "text-ink font-bold";

  return (
    <div
      className={`relative overflow-hidden rounded-xl border transition-colors ${cardBgClass} ${
        compact ? "p-4" : "p-5 sm:p-6"
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          {/* Avatar Hanzi Circle + Frame */}
          <div
            className={`relative shrink-0 rounded-full bg-canvas flex items-center justify-center font-zh-book select-none ${frameRingClass} ${
              compact ? "w-14 h-14 text-2xl" : "w-16 h-16 sm:w-20 sm:h-20 text-3xl sm:text-4xl"
            }`}
            aria-label={`Avatar hanzi ${avatarHanzi}`}
          >
            <span className="text-ink leading-none">{avatarHanzi || "读"}</span>
          </div>

          <div className="min-w-0 space-y-1">
            {/* Display name + country */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`truncate tracking-tight ${nameTextClass} ${
                  compact ? "text-base" : "text-lg sm:text-xl"
                }`}
              >
                {visibleName}
              </span>
              {flag && (
                <span
                  className="text-sm leading-none shrink-0"
                  title={countryName || countryCode || ""}
                >
                  {flag}
                </span>
              )}
              {typeof isPublic === "boolean" && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                    isPublic
                      ? "bg-jade-soft text-jade border-jade-border"
                      : "bg-canvas/80 text-muted border-border"
                  }`}
                >
                  {isPublic ? "Público" : "Privado"}
                </span>
              )}
            </div>

            {/* Title badge + optional League emblem */}
            {(titleItem || highestLeague) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {titleItem && (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                      titleItem.style.badgeClass || "bg-canvas text-muted border-border"
                    }`}
                  >
                    {titleItem.style.badgeText || titleItem.namePt}
                  </span>
                )}
                {typeof highestLeague === "number" && highestLeague >= 1 && (
                  <LeagueEmblem tier={highestLeague} size="sm" />
                )}
              </div>
            )}

            {/* Country label & Stats */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted pt-0.5">
              {countryName && <span>{countryName}</span>}
              {typeof weekXp === "number" && (
                <span className="font-mono font-semibold text-jade">
                  {weekXp.toLocaleString("pt-BR")} XP esta semana
                </span>
              )}
              {typeof streakDays === "number" && streakDays > 0 && (
                <span className="font-mono font-semibold text-cinnabar">
                  {streakDays}d sequência
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Traditional Seal 印章 */}
        {sealItem && (
          <div
            className={`shrink-0 flex items-center justify-center font-zh-book font-bold select-none ${
              sealItem.style.sealClass || ""
            } ${
              sealItem.style.shape === "oval"
                ? "w-10 h-12 sm:w-11 sm:h-14 text-lg"
                : "w-11 h-11 sm:w-12 sm:h-12 text-lg sm:text-xl"
            }`}
            title={sealItem.namePt}
          >
            {avatarHanzi || "读"}
          </div>
        )}
      </div>
    </div>
  );
}
