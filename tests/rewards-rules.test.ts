import test from "node:test";
import assert from "node:assert/strict";
import {
  badgeGold,
  chapterGold,
  chapterXp,
  isChapterReadVerified,
  isoWeekStart,
  readingTimeXp,
  requiredChapterSeconds,
  requiredDailyGoalSeconds,
  reviewRewards,
  sanitizeClientDay,
  storyGold,
  streakMilestoneGold,
} from "../src/lib/rewards/rules.ts";

test("chapterGold, chapterXp e storyGold escalam por nível HSK", () => {
  assert.equal(chapterGold(1), 10);
  assert.equal(chapterGold(2), 15);
  assert.equal(chapterGold(3), 20);

  assert.equal(chapterXp(1), 20);
  assert.equal(chapterXp(2), 25);
  assert.equal(chapterXp(3), 30);

  assert.equal(storyGold(1), 75);
  assert.equal(storyGold(2), 100);
  assert.equal(storyGold(3), 125);
});

test("requiredChapterSeconds respeita mínimo de 30s e 40% da duração do áudio", () => {
  assert.equal(requiredChapterSeconds(0), 30);
  assert.equal(requiredChapterSeconds(20_000), 30); // 40% de 20s = 8s -> clamp 30s
  assert.equal(requiredChapterSeconds(100_000), 40); // 40% de 100s = 40s
  assert.equal(requiredChapterSeconds(250_000), 100); // 40% de 250s = 100s

  assert.equal(isChapterReadVerified(29, 20_000), false);
  assert.equal(isChapterReadVerified(30, 20_000), true);
  assert.equal(isChapterReadVerified(99, 250_000), false);
  assert.equal(isChapterReadVerified(100, 250_000), true);
});

test("tetos diários de XP de tempo, revisões e meta diária", () => {
  assert.equal(readingTimeXp(59), 0);
  assert.equal(readingTimeXp(60), 1);
  assert.equal(readingTimeXp(3600), 60);
  assert.equal(readingTimeXp(7200), 60); // teto 60/dia

  assert.deepEqual(reviewRewards(9), { gold: 0, xp: 9 });
  assert.deepEqual(reviewRewards(10), { gold: 1, xp: 10 });
  assert.deepEqual(reviewRewards(55), { gold: 5, xp: 50 }); // XP teto 50/dia
  assert.deepEqual(reviewRewards(150), { gold: 10, xp: 50 }); // Ouro teto 10/dia

  assert.equal(requiredDailyGoalSeconds(5), 600); // mínimo 10 min
  assert.equal(requiredDailyGoalSeconds(15), 900);
});

test("badgeGold e streakMilestoneGold", () => {
  assert.equal(badgeGold(1), 25);
  assert.equal(badgeGold(3), 100);
  assert.equal(badgeGold(5), 400);
  assert.equal(streakMilestoneGold(7), 50);
  assert.equal(streakMilestoneGold(30), 200);
  assert.equal(streakMilestoneGold(100), 500);
  assert.equal(streakMilestoneGold(365), 1500);
  assert.equal(streakMilestoneGold(15), 0);
});

test("isoWeekStart calcula segunda-feira inclusive na virada de ano e domingo", () => {
  // Domingo 2026-12-06 -> segunda 2026-11-30
  assert.equal(isoWeekStart("2026-12-06"), "2026-11-30");
  // Segunda 2026-11-30 -> própria segunda
  assert.equal(isoWeekStart("2026-11-30"), "2026-11-30");
  // Quinta 2026-01-01 -> segunda 2025-12-29 (virada de ano)
  assert.equal(isoWeekStart("2026-01-01"), "2025-12-29");
});

test("sanitizeClientDay rejeita datas distantes e faz clamp para ±1 dia do servidor", () => {
  const now = new Date("2026-12-06T15:00:00.000Z");
  assert.equal(sanitizeClientDay("2026-12-06", now), "2026-12-06");
  assert.equal(sanitizeClientDay("2026-12-05", now), "2026-12-05");
  assert.equal(sanitizeClientDay("2026-12-07", now), "2026-12-07");
  // +5 dias -> clamp para +1 dia
  assert.equal(sanitizeClientDay("2026-12-11", now), "2026-12-07");
  // -5 dias -> clamp para -1 dia
  assert.equal(sanitizeClientDay("2026-12-01", now), "2026-12-05");
  // inválida -> dia do servidor
  assert.equal(sanitizeClientDay("invalid-date", now), "2026-12-06");
});
