import {
  BADGE_GOLD_BY_TIER,
  CHAPTER_BASE_XP,
  CHAPTER_GOLD_BY_HSK,
  DAILY_GOAL_MIN_MINUTES,
  MIN_CHAPTER_READ_RATIO,
  MIN_CHAPTER_READ_SECONDS,
  READING_TIME_MAX_XP_PER_DAY,
  REVIEWS_MAX_GOLD_PER_DAY,
  REVIEWS_MAX_XP_PER_DAY,
  REVIEWS_PER_GOLD,
  STREAK_MILESTONES,
  XP_HSK_MULTIPLIER,
} from "./config.ts";

const DAY_STRING_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDay(day: string): boolean {
  if (!DAY_STRING_REGEX.test(day)) return false;
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function formatUtcDay(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addUtcDays(day: string, delta: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return formatUtcDay(dt);
}

export function chapterGold(hsk: number): number {
  const level = Math.max(1, Math.min(9, Math.round(hsk || 1)));
  return CHAPTER_GOLD_BY_HSK[level] ?? 5 * (level + 1);
}

export function chapterXp(hsk: number): number {
  const level = Math.max(1, Math.min(9, Math.round(hsk || 1)));
  const mult = XP_HSK_MULTIPLIER[level] ?? 1 + (level - 1) * 0.25;
  return Math.round(CHAPTER_BASE_XP * mult);
}

export function storyGold(hsk: number): number {
  const level = Math.max(1, Math.min(9, Math.round(hsk || 1)));
  return 50 + 25 * level;
}

export function badgeGold(tier: number): number {
  return BADGE_GOLD_BY_TIER[tier] ?? 0;
}

export function streakMilestoneGold(days: number): number {
  return STREAK_MILESTONES[days] ?? 0;
}

export function requiredDailyGoalSeconds(userDailyGoalMinutes?: number): number {
  const mins = Math.max(
    DAILY_GOAL_MIN_MINUTES,
    Math.round(userDailyGoalMinutes || DAILY_GOAL_MIN_MINUTES)
  );
  return mins * 60;
}

export function requiredChapterSeconds(audioDurationMs: number): number {
  const safeMs = Math.max(0, Number(audioDurationMs) || 0);
  const ratioSeconds = Math.ceil((safeMs / 1000) * MIN_CHAPTER_READ_RATIO);
  return Math.max(MIN_CHAPTER_READ_SECONDS, ratioSeconds);
}

export function isChapterReadVerified(
  activeSeconds: number,
  audioDurationMs: number
): boolean {
  return Math.max(0, activeSeconds) >= requiredChapterSeconds(audioDurationMs);
}

export function readingTimeXp(activeSecondsToday: number): number {
  const safeSec = Math.max(0, Math.floor(activeSecondsToday || 0));
  return Math.min(READING_TIME_MAX_XP_PER_DAY, Math.floor(safeSec / 60));
}

export function reviewRewards(reviewsToday: number): { gold: number; xp: number } {
  const safeCount = Math.max(0, Math.floor(reviewsToday || 0));
  const gold = Math.min(REVIEWS_MAX_GOLD_PER_DAY, Math.floor(safeCount / REVIEWS_PER_GOLD));
  const xp = Math.min(REVIEWS_MAX_XP_PER_DAY, safeCount);
  return { gold, xp };
}

export function isoWeekStart(day: string): string {
  const safeDay = isValidCalendarDay(day) ? day : formatUtcDay(new Date());
  const [y, m, d] = safeDay.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = dt.getUTCDay(); // 0=Dom, 1=Seg, ...
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  return addUtcDays(safeDay, diffToMonday);
}

export function sanitizeClientDay(clientDay: string, now = new Date()): string {
  const serverDay = formatUtcDay(now);
  if (!isValidCalendarDay(clientDay)) {
    return serverDay;
  }
  const minDay = addUtcDays(serverDay, -1);
  const maxDay = addUtcDays(serverDay, 1);
  if (clientDay < minDay) return minDay;
  if (clientDay > maxDay) return maxDay;
  return clientDay;
}
