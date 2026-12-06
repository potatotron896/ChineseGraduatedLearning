import type { LeagueOutcome, LeagueTier } from "../../types/rewards.ts";
import {
  DEMOTE_BOTTOM,
  LEAGUE_GOLD_BY_RANK,
  LEAGUE_TZ,
  MIN_GROUP_FOR_DEMOTION,
  MIN_XP_TO_PROMOTE,
  PROMOTE_TOP,
  REREAD_XP_RATIO,
} from "./config.ts";

export interface MemberScoreInput {
  username: string;
  xp: number;
  lastXpAt: string;
}

export interface RankedMember extends MemberScoreInput {
  rank: number;
}

export interface GroupOutcome {
  username: string;
  rank: number;
  xp: number;
  outcome: LeagueOutcome;
  nextTier: LeagueTier;
  goldReward: number;
}

function addDaysUtc(dayStr: string, delta: number): string {
  const [y, m, d] = dayStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function getDatePartsInTz(now: Date, timeZone: string): { year: number; month: number; day: number } {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = fmt.formatToParts(now);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
  };
}

/**
 * Segunda-feira (YYYY-MM-DD) da semana atual no horário de Brasília (America/Sao_Paulo).
 */
export function leagueWeekStart(now = new Date()): string {
  const { year, month, day } = getDatePartsInTz(now, LEAGUE_TZ);
  const dayStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const dt = new Date(Date.UTC(year, month - 1, day));
  const dow = dt.getUTCDay(); // 0=Dom, 1=Seg, ...
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  return addDaysUtc(dayStr, diffToMonday);
}

export function previousWeekStart(weekStart: string): string {
  return addDaysUtc(weekStart, -7);
}

/**
 * Instante UTC correspondente ao fechamento da semana (próxima segunda 00:00 BRT = 03:00 UTC).
 */
export function weekEndsAt(weekStart: string): Date {
  const nextMonday = addDaysUtc(weekStart, 7);
  return new Date(`${nextMonday}T03:00:00.000Z`);
}

export function rereadChapterXp(baseChapterXp: number): number {
  return Math.max(1, Math.round(baseChapterXp * REREAD_XP_RATIO));
}

export function rankMembers(members: MemberScoreInput[]): RankedMember[] {
  const sorted = [...members].sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    const ta = new Date(a.lastXpAt).getTime();
    const tb = new Date(b.lastXpAt).getTime();
    if (ta !== tb) return ta - tb; // quem chegou primeiro ao XP vence o desempate
    return a.username.localeCompare(b.username);
  });

  return sorted.map((m, idx) => ({
    ...m,
    rank: idx + 1,
  }));
}

export function leagueGold(
  rank: number,
  tier: number,
  promoted: boolean,
  xp: number
): number {
  if (xp < MIN_XP_TO_PROMOTE) return 0;

  let base: number = LEAGUE_GOLD_BY_RANK.participated;
  if (rank === 1) base = LEAGUE_GOLD_BY_RANK.first;
  else if (rank === 2) base = LEAGUE_GOLD_BY_RANK.second;
  else if (rank === 3) base = LEAGUE_GOLD_BY_RANK.third;
  else if (rank <= 10) base = LEAGUE_GOLD_BY_RANK.top10;

  if (promoted) {
    base += LEAGUE_GOLD_BY_RANK.promotionBonus;
  }

  const safeTier = Math.max(1, Math.min(7, Math.round(tier || 1)));
  const multiplier = 1 + 0.15 * (safeTier - 1);
  return Math.round(base * multiplier);
}

export function computeGroupOutcomes(
  ranked: RankedMember[],
  tier: number
): GroupOutcome[] {
  const safeTier = Math.max(1, Math.min(7, Math.round(tier || 1))) as LeagueTier;
  const count = ranked.length;
  const canPromote = safeTier < 7;
  const canDemote = safeTier > 1 && count >= MIN_GROUP_FOR_DEMOTION;
  const demoteStartRank = count - DEMOTE_BOTTOM + 1;

  return ranked.map((m) => {
    const promoted =
      canPromote && m.rank <= PROMOTE_TOP && m.xp >= MIN_XP_TO_PROMOTE;
    const demoted =
      !promoted && canDemote && m.rank >= demoteStartRank;

    const outcome: LeagueOutcome = promoted
      ? "promoted"
      : demoted
      ? "demoted"
      : "stayed";

    const nextTier = (
      promoted
        ? Math.min(7, safeTier + 1)
        : demoted
        ? Math.max(1, safeTier - 1)
        : safeTier
    ) as LeagueTier;

    return {
      username: m.username,
      rank: m.rank,
      xp: m.xp,
      outcome,
      nextTier,
      goldReward: leagueGold(m.rank, safeTier, promoted, m.xp),
    };
  });
}

