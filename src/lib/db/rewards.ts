import { getDb } from "@/lib/db/client";
import { ensureInLeagueGroup } from "@/lib/db/leagues";
import { BADGE_MAP } from "@/data/badges";
import { STORIES } from "@/data/stories";
import {
  CHAPTER_QUIZ_BONUS_GOLD,
  CHAPTER_QUIZ_BONUS_XP,
  CHAPTER_QUIZ_MIN_RATIO,
  DAILY_GOAL_GOLD,
  DAILY_GOAL_XP,
  REWARDS_LAUNCH_AT,
  STORY_COMPLETE_XP,
  STREAK_MILESTONES,
} from "@/lib/rewards/config";
import {
  badgeGold,
  chapterGold,
  chapterXp,
  isChapterReadVerified,
  readingTimeXp,
  requiredChapterSeconds,
  requiredDailyGoalSeconds,
  reviewRewards,
  sanitizeClientDay,
  storyGold,
} from "@/lib/rewards/rules";
import {
  leagueWeekStart,
  rereadChapterXp,
  weekEndsAt,
} from "@/lib/leagues/rules";
import type { UnlockedBadge } from "@/types/learning";
import type {
  GoldSource,
  LedgerEntry,
  PendingChapterReward,
  RewardGrant,
  WalletSummary,
  XpSource,
} from "@/types/rewards";

const STORY_MAP = new Map(STORIES.map((s) => [s.slug, s]));

export interface RewardActivityContext {
  day: string;
  chapter?: { storySlug: string; chapterId: string };
  chapterQuiz?: { storySlug: string; chapterId: string; score: number; total: number };
  newlyUnlockedBadges?: UnlockedBadge[];
  streakDays?: number;
  checkReviews?: boolean;
  checkReadingTime?: boolean;
}

export async function ensureWallet(username: string): Promise<void> {
  const sql = getDb();
  await sql`
    INSERT INTO user_wallet (username)
    VALUES (${username})
    ON CONFLICT (username) DO NOTHING
  `;
}

export async function grantGold(
  username: string,
  source: GoldSource,
  refKey: string,
  amount: number,
  metadata: Record<string, unknown> = {}
): Promise<boolean> {
  if (amount <= 0) return false;
  const sql = getDb();
  await ensureWallet(username);
  const metadataJson = JSON.stringify(metadata);

  const rows = await sql`
    WITH ins AS (
      INSERT INTO gold_ledger (username, amount, source, ref_key, metadata)
      VALUES (${username}, ${amount}, ${source}, ${refKey}, ${metadataJson}::jsonb)
      ON CONFLICT (username, source, ref_key) DO NOTHING
      RETURNING amount
    )
    UPDATE user_wallet
       SET gold_balance = gold_balance + (SELECT amount FROM ins),
           gold_lifetime = gold_lifetime + GREATEST(0, (SELECT amount FROM ins)),
           updated_at = NOW()
     WHERE username = ${username} AND EXISTS (SELECT 1 FROM ins)
    RETURNING gold_balance
  `;

  return rows.length > 0;
}

export async function grantXp(
  username: string,
  source: XpSource,
  refKey: string,
  amount: number,
  day: string,
  isDailyUpsert = false
): Promise<number> {
  if (amount <= 0) return 0;
  const sql = getDb();
  const safeDay = sanitizeClientDay(day);
  const weekStart = leagueWeekStart(new Date());

  let delta = 0;

  if (!isDailyUpsert) {
    const rows = await sql`
      WITH ins AS (
        INSERT INTO xp_ledger (username, amount, source, ref_key, day, week_start)
        VALUES (${username}, ${amount}, ${source}, ${refKey}, ${safeDay}::date, ${weekStart}::date)
        ON CONFLICT (username, source, ref_key) DO NOTHING
        RETURNING amount
      ),
      wk AS (
        INSERT INTO user_weekly_xp (username, week_start, xp, last_xp_at)
        SELECT ${username}, ${weekStart}::date, amount, NOW()
        FROM ins
        ON CONFLICT (username, week_start) DO UPDATE SET
          xp = user_weekly_xp.xp + EXCLUDED.xp,
          last_xp_at = NOW()
      ),
      wl AS (
        INSERT INTO user_wallet (username, xp_lifetime)
        SELECT ${username}, amount
        FROM ins
        ON CONFLICT (username) DO UPDATE SET
          xp_lifetime = user_wallet.xp_lifetime + EXCLUDED.xp_lifetime,
          updated_at = NOW()
      )
      SELECT COALESCE((SELECT amount FROM ins), 0)::int AS delta
    `;
    delta = Number(rows[0]?.delta || 0);
  } else {
    const rows = await sql`
      WITH prev AS (
        SELECT amount
        FROM xp_ledger
        WHERE username = ${username} AND source = ${source} AND ref_key = ${refKey}
      ),
      up AS (
        INSERT INTO xp_ledger (username, amount, source, ref_key, day, week_start)
        VALUES (${username}, ${amount}, ${source}, ${refKey}, ${safeDay}::date, ${weekStart}::date)
        ON CONFLICT (username, source, ref_key) DO UPDATE SET
          amount = GREATEST(xp_ledger.amount, EXCLUDED.amount)
        RETURNING amount
      ),
      diff AS (
        SELECT GREATEST(
          0,
          (SELECT amount FROM up) - COALESCE((SELECT amount FROM prev), 0)
        )::int AS delta
      ),
      wk AS (
        INSERT INTO user_weekly_xp (username, week_start, xp, last_xp_at)
        SELECT ${username}, ${weekStart}::date, delta, NOW()
        FROM diff
        WHERE delta > 0
        ON CONFLICT (username, week_start) DO UPDATE SET
          xp = user_weekly_xp.xp + EXCLUDED.xp,
          last_xp_at = NOW()
      ),
      wl AS (
        INSERT INTO user_wallet (username, xp_lifetime)
        SELECT ${username}, delta
        FROM diff
        WHERE delta > 0
        ON CONFLICT (username) DO UPDATE SET
          xp_lifetime = user_wallet.xp_lifetime + EXCLUDED.xp_lifetime,
          updated_at = NOW()
      )
      SELECT delta FROM diff
    `;
    delta = Number(rows[0]?.delta || 0);
  }

  if (delta > 0) {
    await ensureInLeagueGroup(username, weekStart);
  }

  return delta;
}

async function isChapterAlreadyRewarded(
  username: string,
  storySlug: string,
  chapterId: string
): Promise<boolean> {
  const sql = getDb();
  const refKey = `${storySlug}:${chapterId}`;
  const backfillKey = `chapter:${refKey}`;
  const rows = await sql`
    SELECT 1
    FROM gold_ledger
    WHERE username = ${username}
      AND (
        (source = 'chapter' AND ref_key = ${refKey})
        OR (source = 'backfill' AND ref_key = ${backfillKey})
      )
    LIMIT 1
  `;
  return rows.length > 0;
}

async function isStoryAlreadyRewarded(
  username: string,
  storySlug: string
): Promise<boolean> {
  const sql = getDb();
  const backfillKey = `story:${storySlug}`;
  const rows = await sql`
    SELECT 1
    FROM gold_ledger
    WHERE username = ${username}
      AND (
        (source = 'story' AND ref_key = ${storySlug})
        OR (source = 'backfill' AND ref_key = ${backfillKey})
      )
    LIMIT 1
  `;
  return rows.length > 0;
}

export async function reconcileChapterReward(
  username: string,
  storySlug: string,
  chapterId: string,
  day: string
): Promise<RewardGrant[]> {
  const story = STORY_MAP.get(storySlug);
  const chapter = story?.chapters.find((c) => c.id === chapterId);
  if (!story || !chapter) return [];

  const sql = getDb();
  const progressKey = `${storySlug}:${chapterId}`;

  if (await isChapterAlreadyRewarded(username, storySlug, chapterId)) {
    // Releitura verificada: 30% do XP do capítulo, no máximo 1x por semana (sem ouro)
    const currentWeek = leagueWeekStart(new Date());
    const rereadRef = `${progressKey}:${currentWeek}`;
    const weekStartUtc = new Date(
      weekEndsAt(currentWeek).getTime() - 7 * 86400 * 1000
    ).toISOString();

    const [firstReadThisWeekRows, alreadyRereadRows, weekSessionRows] = await Promise.all([
      sql`
        SELECT 1
        FROM xp_ledger
        WHERE username = ${username}
          AND source = 'chapter'
          AND ref_key = ${progressKey}
          AND week_start = ${currentWeek}::date
        LIMIT 1
      `,
      sql`
        SELECT 1
        FROM xp_ledger
        WHERE username = ${username}
          AND source = 'chapter_reread'
          AND ref_key = ${rereadRef}
        LIMIT 1
      `,
      sql`
        SELECT COALESCE(SUM(active_seconds), 0)::int AS secs
        FROM reading_sessions
        WHERE username = ${username}
          AND story_slug = ${storySlug}
          AND chapter_id = ${chapterId}
          AND ended_at >= ${weekStartUtc}::timestamptz
      `,
    ]);

    if (firstReadThisWeekRows.length > 0 || alreadyRereadRows.length > 0) {
      return [];
    }

    const weekSeconds = Number(weekSessionRows[0]?.secs || 0);
    if (!isChapterReadVerified(weekSeconds, chapter.audioDurationMs)) {
      return [];
    }

    const rrXp = rereadChapterXp(chapterXp(story.targetHsk));
    const granted = await grantXp(username, "chapter_reread", rereadRef, rrXp, day, false);
    if (granted > 0) {
      return [
        {
          source: "chapter_reread",
          refKey: rereadRef,
          gold: 0,
          xp: granted,
          labelPt: `Releitura: ${chapter.titlePt}`,
        },
      ];
    }
    return [];
  }

  const [progressRows, eventRows, sessionRows] = await Promise.all([
    sql`
      SELECT completed
      FROM user_chapter_progress
      WHERE username = ${username} AND progress_key = ${progressKey}
      LIMIT 1
    `,
    sql`
      SELECT 1
      FROM user_events
      WHERE username = ${username}
        AND type = 'chapter_completed'
        AND payload->>'storySlug' = ${storySlug}
        AND payload->>'chapterId' = ${chapterId}
      LIMIT 1
    `,
    sql`
      SELECT COALESCE(SUM(active_seconds), 0)::int AS secs
      FROM reading_sessions
      WHERE username = ${username}
        AND story_slug = ${storySlug}
        AND chapter_id = ${chapterId}
    `,
  ]);

  // If progress row exists and was explicitly unmarked, respect that
  const isCompleted =
    progressRows.length > 0
      ? Boolean(progressRows[0].completed)
      : eventRows.length > 0;

  if (!isCompleted) return [];

  const activeSeconds = Number(sessionRows[0]?.secs || 0);
  if (!isChapterReadVerified(activeSeconds, chapter.audioDurationMs)) {
    return [];
  }

  const grants: RewardGrant[] = [];
  const goldAmt = chapterGold(story.targetHsk);
  const xpAmt = chapterXp(story.targetHsk);

  const [goldGranted, xpGranted] = await Promise.all([
    grantGold(username, "chapter", progressKey, goldAmt, {
      storySlug,
      storyTitlePt: story.titlePt,
      chapterId,
      chapterTitlePt: chapter.titlePt,
      hsk: story.targetHsk,
    }),
    grantXp(username, "chapter", progressKey, xpAmt, day, false),
  ]);

  if (goldGranted || xpGranted > 0) {
    grants.push({
      source: "chapter",
      refKey: progressKey,
      gold: goldGranted ? goldAmt : 0,
      xp: xpGranted,
      labelPt: `Capítulo concluído: ${chapter.titlePt}`,
    });
  }

  // Check if all chapters of this story have now been rewarded
  if (story.chapters.length > 0 && !(await isStoryAlreadyRewarded(username, storySlug))) {
    const rewardedRows = await sql`
      SELECT source, ref_key
      FROM gold_ledger
      WHERE username = ${username}
        AND (
          (source = 'chapter' AND ref_key LIKE ${`${storySlug}:%`})
          OR (source = 'backfill' AND ref_key LIKE ${`chapter:${storySlug}:%`})
        )
    `;
    const rewardedKeys = new Set(
      rewardedRows.map((r) => {
        const ref = String(r.ref_key);
        return String(r.source) === "backfill" ? ref.replace(/^chapter:/, "") : ref;
      })
    );
    const allChaptersRewarded = story.chapters.every((c) =>
      rewardedKeys.has(`${storySlug}:${c.id}`)
    );

    if (allChaptersRewarded) {
      const sGold = storyGold(story.targetHsk);
      const [sGoldGranted, sXpGranted] = await Promise.all([
        grantGold(username, "story", storySlug, sGold, {
          storySlug,
          storyTitlePt: story.titlePt,
          hsk: story.targetHsk,
        }),
        grantXp(username, "story", storySlug, STORY_COMPLETE_XP, day, false),
      ]);

      if (sGoldGranted || sXpGranted > 0) {
        grants.push({
          source: "story",
          refKey: storySlug,
          gold: sGoldGranted ? sGold : 0,
          xp: sXpGranted,
          labelPt: `História completa: ${story.titlePt}`,
        });
      }
    }
  }

  return grants;
}

export async function grantRewardsAfterActivity(
  username: string,
  ctx: RewardActivityContext
): Promise<RewardGrant[]> {
  const safeDay = sanitizeClientDay(ctx.day);
  const grants: RewardGrant[] = [];

  // 1. Reconcile chapter & story rewards
  if (ctx.chapter?.storySlug && ctx.chapter?.chapterId) {
    const chGrants = await reconcileChapterReward(
      username,
      ctx.chapter.storySlug,
      ctx.chapter.chapterId,
      safeDay
    );
    grants.push(...chGrants);
  }

  // 1b. Chapter comprehension quiz bonus (1x per chapter when >= 2/3 correct)
  if (
    ctx.chapterQuiz?.storySlug &&
    ctx.chapterQuiz?.chapterId &&
    ctx.chapterQuiz.total > 0 &&
    ctx.chapterQuiz.score / ctx.chapterQuiz.total >= CHAPTER_QUIZ_MIN_RATIO
  ) {
    const refKey = `${ctx.chapterQuiz.storySlug}:${ctx.chapterQuiz.chapterId}`;
    const storyObj = STORY_MAP.get(ctx.chapterQuiz.storySlug);
    const chObj = storyObj?.chapters.find((c) => c.id === ctx.chapterQuiz!.chapterId);
    const paidGold = await grantGold(
      username,
      "chapter_quiz",
      refKey,
      CHAPTER_QUIZ_BONUS_GOLD,
      {
        storySlug: ctx.chapterQuiz.storySlug,
        chapterId: ctx.chapterQuiz.chapterId,
        chapterTitlePt: chObj?.titlePt || ctx.chapterQuiz.chapterId,
        score: ctx.chapterQuiz.score,
        total: ctx.chapterQuiz.total,
      }
    );
    const paidXp = await grantXp(
      username,
      "chapter_quiz",
      refKey,
      CHAPTER_QUIZ_BONUS_XP,
      safeDay
    );
    if (paidGold || paidXp > 0) {
      grants.push({
        source: "chapter_quiz",
        refKey,
        gold: paidGold ? CHAPTER_QUIZ_BONUS_GOLD : 0,
        xp: paidXp,
        labelPt: chObj
          ? `Mini-Desafio: ${chObj.titlePt}`
          : "Mini-Desafio de Compreensão",
      });
    }
  }

  // 2. Newly unlocked badges
  if (ctx.newlyUnlockedBadges && ctx.newlyUnlockedBadges.length > 0) {
    const sql = getDb();
    const backfilledBadges = await sql`
      SELECT ref_key
      FROM gold_ledger
      WHERE username = ${username} AND source = 'backfill' AND ref_key LIKE 'badge:%'
    `;
    const backfilledSet = new Set(
      backfilledBadges.map((r) => String(r.ref_key).replace(/^badge:/, ""))
    );

    for (const b of ctx.newlyUnlockedBadges) {
      const refKey = `${b.badgeId}:${b.tier}`;
      if (backfilledSet.has(refKey)) continue;
      const g = badgeGold(b.tier);
      if (g <= 0) continue;
      const def = BADGE_MAP.get(b.badgeId);
      const tierDef = def?.tiers.find((t) => t.tier === b.tier);
      const paid = await grantGold(username, "badge", refKey, g, {
        badgeId: b.badgeId,
        badgeNamePt: def?.namePt || b.badgeId,
        tier: b.tier,
        tierLabel: tierDef?.label || "",
      });
      if (paid) {
        grants.push({
          source: "badge",
          refKey,
          gold: g,
          xp: 0,
          labelPt: `Conquista: ${def?.namePt || b.badgeId}${tierDef ? ` (${tierDef.label})` : ""}`,
        });
      }
    }
  }

  const sql = getDb();

  // 3. Daily stats, user preferences & already-paid daily_goal/streak checks in a single round-trip
  const [dailyRows, userRows, paidCheckRows] = await Promise.all([
    sql`
      SELECT active_seconds, cards_reviewed
      FROM user_daily_stats
      WHERE username = ${username} AND day = ${safeDay}::date
      LIMIT 1
    `,
    sql`
      SELECT preferences
      FROM users
      WHERE username = ${username}
      LIMIT 1
    `,
    sql`
      SELECT source, ref_key
      FROM gold_ledger
      WHERE username = ${username}
        AND (
          (source = 'daily_goal' AND ref_key = ${safeDay})
          OR source = 'streak'
        )
    `,
  ]);

  const paidDailyGoalToday = paidCheckRows.some(
    (r) => String(r.source) === "daily_goal" && String(r.ref_key) === safeDay
  );
  const paidStreakMilestones = new Set(
    paidCheckRows
      .filter((r) => String(r.source) === "streak")
      .map((r) => String(r.ref_key))
  );

  const activeSecondsToday = Number(dailyRows[0]?.active_seconds || 0);
  const prefs = (userRows[0]?.preferences || {}) as { dailyGoalMinutes?: number };
  const requiredGoalSec = requiredDailyGoalSeconds(prefs.dailyGoalMinutes);

  if (!paidDailyGoalToday && activeSecondsToday >= requiredGoalSec) {
    const [goalGoldPaid, goalXpPaid] = await Promise.all([
      grantGold(username, "daily_goal", safeDay, DAILY_GOAL_GOLD, {
        day: safeDay,
        activeSecondsToday,
      }),
      grantXp(username, "daily_goal", safeDay, DAILY_GOAL_XP, safeDay, false),
    ]);
    if (goalGoldPaid || goalXpPaid > 0) {
      grants.push({
        source: "daily_goal",
        refKey: safeDay,
        gold: goalGoldPaid ? DAILY_GOAL_GOLD : 0,
        xp: goalXpPaid,
        labelPt: "Meta diária concluída",
      });
    }
  }

  if (ctx.checkReadingTime && activeSecondsToday >= 60) {
    const targetTimeXp = readingTimeXp(activeSecondsToday);
    if (targetTimeXp > 0) {
      const deltaXp = await grantXp(
        username,
        "reading_time",
        safeDay,
        targetTimeXp,
        safeDay,
        true
      );
      if (deltaXp > 0) {
        grants.push({
          source: "reading_time",
          refKey: safeDay,
          gold: 0,
          xp: deltaXp,
          labelPt: "Tempo de leitura",
        });
      }
    }
  }

  // 4. Streak milestones (7, 30, 100, 365) — só dispara grantGold para marcos ainda não pagos
  if (typeof ctx.streakDays === "number" && ctx.streakDays >= 7) {
    const milestones = Object.entries(STREAK_MILESTONES)
      .map(([days, gold]) => ({ days: Number(days), gold }))
      .sort((a, b) => a.days - b.days);

    for (const m of milestones) {
      if (ctx.streakDays >= m.days && !paidStreakMilestones.has(String(m.days))) {
        const paid = await grantGold(username, "streak", String(m.days), m.gold, {
          days: m.days,
        });
        if (paid) {
          grants.push({
            source: "streak",
            refKey: String(m.days),
            gold: m.gold,
            xp: 0,
            labelPt: `Marco de sequência: ${m.days} dias`,
          });
        }
      }
    }
  }

  // 5. SRS Reviews rewards (gold every 10 reviews up to 10/day; XP 1 per review up to 50/day)
  if (ctx.checkReviews) {
    const reviewCountRows = await sql`
      SELECT COUNT(*)::int AS cnt
      FROM review_logs
      WHERE username = ${username} AND client_day = ${safeDay}::date
    `;
    const reviewsToday = Number(reviewCountRows[0]?.cnt || 0);
    if (reviewsToday > 0) {
      const { gold: targetGold, xp: targetXp } = reviewRewards(reviewsToday);
      const xpDelta =
        targetXp > 0
          ? await grantXp(username, "reviews", safeDay, targetXp, safeDay, true)
          : 0;

      let goldDelta = 0;
      for (let milestoneIdx = 1; milestoneIdx <= targetGold; milestoneIdx++) {
        const milestone = milestoneIdx * 10;
        const paid = await grantGold(
          username,
          "reviews",
          `${safeDay}:${milestone}`,
          1,
          { day: safeDay, milestone }
        );
        if (paid) goldDelta += 1;
      }

      if (goldDelta > 0 || xpDelta > 0) {
        grants.push({
          source: "reviews",
          refKey: safeDay,
          gold: goldDelta,
          xp: xpDelta,
          labelPt: "Revisões de flashcards",
        });
      }
    }
  }

  return grants;
}

export async function getPendingChapterRewards(
  username: string
): Promise<PendingChapterReward[]> {
  const sql = getDb();

  const [completedRows, rewardedRows, sessionRows] = await Promise.all([
    sql`
      SELECT story_slug, chapter_id
      FROM user_chapter_progress
      WHERE username = ${username} AND completed = TRUE
    `,
    sql`
      SELECT source, ref_key
      FROM gold_ledger
      WHERE username = ${username}
        AND (source = 'chapter' OR (source = 'backfill' AND ref_key LIKE 'chapter:%'))
    `,
    sql`
      SELECT story_slug, chapter_id, COALESCE(SUM(active_seconds), 0)::int AS secs
      FROM reading_sessions
      WHERE username = ${username}
      GROUP BY story_slug, chapter_id
    `,
  ]);

  const rewardedSet = new Set(
    rewardedRows.map((r) => {
      const ref = String(r.ref_key);
      return String(r.source) === "backfill" ? ref.replace(/^chapter:/, "") : ref;
    })
  );

  const secondsMap = new Map<string, number>();
  for (const r of sessionRows) {
    secondsMap.set(`${r.story_slug}:${r.chapter_id}`, Number(r.secs || 0));
  }

  const pending: PendingChapterReward[] = [];
  for (const r of completedRows) {
    const storySlug = String(r.story_slug);
    const chapterId = String(r.chapter_id);
    const key = `${storySlug}:${chapterId}`;
    if (rewardedSet.has(key)) continue;

    const story = STORY_MAP.get(storySlug);
    const ch = story?.chapters.find((c) => c.id === chapterId);
    if (!story || !ch) continue;

    const secondsRead = secondsMap.get(key) || 0;
    const secondsRequired = requiredChapterSeconds(ch.audioDurationMs);
    pending.push({
      storySlug,
      chapterId,
      secondsRead,
      secondsRequired,
      potentialGold: chapterGold(story.targetHsk),
      potentialXp: chapterXp(story.targetHsk),
    });
  }

  return pending;
}

export async function runRetroactiveBackfillOnce(
  username: string
): Promise<{ backfilled: boolean; goldGranted: number }> {
  const sql = getDb();
  await ensureWallet(username);

  const walletRows = await sql`
    SELECT backfilled_at
    FROM user_wallet
    WHERE username = ${username}
    LIMIT 1
  `;
  if (walletRows[0]?.backfilled_at) {
    return { backfilled: false, goldGranted: 0 };
  }

  const [completedBeforeRows, badgesBeforeRows] = await Promise.all([
    sql`
      SELECT story_slug, chapter_id
      FROM user_chapter_progress
      WHERE username = ${username}
        AND completed = TRUE
        AND updated_at < ${REWARDS_LAUNCH_AT}::timestamptz
    `,
    sql`
      SELECT badge_id, tier
      FROM user_badges
      WHERE username = ${username}
        AND unlocked_at < ${REWARDS_LAUNCH_AT}::timestamptz
    `,
  ]);

  let goldGranted = 0;

  // Backfill chapters completed prior to launch (no reading time check)
  for (const r of completedBeforeRows) {
    const storySlug = String(r.story_slug);
    const chapterId = String(r.chapter_id);
    const story = STORY_MAP.get(storySlug);
    const ch = story?.chapters.find((c) => c.id === chapterId);
    if (!story || !ch) continue;

    if (await isChapterAlreadyRewarded(username, storySlug, chapterId)) continue;
    const amt = chapterGold(story.targetHsk);
    const paid = await grantGold(username, "backfill", `chapter:${storySlug}:${chapterId}`, amt, {
      type: "chapter",
      storySlug,
      storyTitlePt: story.titlePt,
      chapterId,
      chapterTitlePt: ch.titlePt,
    });
    if (paid) goldGranted += amt;
  }

  // Backfill stories whose chapters were all completed prior to launch
  const beforeChapterSet = new Set(
    completedBeforeRows.map((r) => `${r.story_slug}:${r.chapter_id}`)
  );
  for (const story of STORIES) {
    if (story.chapters.length === 0) continue;
    const allCompletedBefore = story.chapters.every((c) =>
      beforeChapterSet.has(`${story.slug}:${c.id}`)
    );
    if (!allCompletedBefore) continue;
    if (await isStoryAlreadyRewarded(username, story.slug)) continue;

    const amt = storyGold(story.targetHsk);
    const paid = await grantGold(username, "backfill", `story:${story.slug}`, amt, {
      type: "story",
      storySlug: story.slug,
      storyTitlePt: story.titlePt,
    });
    if (paid) goldGranted += amt;
  }

  // Backfill badges unlocked prior to launch
  for (const b of badgesBeforeRows) {
    const badgeId = String(b.badge_id);
    const tier = Number(b.tier);
    const amt = badgeGold(tier);
    if (amt <= 0) continue;

    const existingBadgeRows = await sql`
      SELECT 1 FROM gold_ledger
      WHERE username = ${username} AND source = 'badge' AND ref_key = ${`${badgeId}:${tier}`}
      LIMIT 1
    `;
    if (existingBadgeRows.length > 0) continue;

    const def = BADGE_MAP.get(badgeId);
    const paid = await grantGold(username, "backfill", `badge:${badgeId}:${tier}`, amt, {
      type: "badge",
      badgeId,
      badgeNamePt: def?.namePt || badgeId,
      tier,
    });
    if (paid) goldGranted += amt;
  }

  await sql`
    UPDATE user_wallet
       SET backfilled_at = NOW(), updated_at = NOW()
     WHERE username = ${username} AND backfilled_at IS NULL
  `;

  return { backfilled: true, goldGranted };
}

function formatLedgerLabel(
  source: GoldSource,
  refKey: string,
  metadata: Record<string, unknown>
): string {
  switch (source) {
    case "chapter":
      return metadata.chapterTitlePt
        ? `Capítulo: ${String(metadata.chapterTitlePt)}`
        : `Capítulo concluído (${refKey})`;
    case "chapter_quiz":
      return metadata.chapterTitlePt
        ? `Mini-Desafio: ${String(metadata.chapterTitlePt)}`
        : `Mini-Desafio concluído (${refKey})`;
    case "story":
      return metadata.storyTitlePt
        ? `História completa: ${String(metadata.storyTitlePt)}`
        : `História completa (${refKey})`;
    case "badge":
      return metadata.badgeNamePt
        ? `Conquista: ${String(metadata.badgeNamePt)}${
            metadata.tierLabel ? ` (${String(metadata.tierLabel)})` : ""
          }`
        : `Conquista desbloqueada`;
    case "daily_goal":
      return `Meta diária (${refKey})`;
    case "streak":
      return `Marco de sequência: ${refKey} dias`;
    case "reviews":
      return `Revisões SRS (${String(metadata.milestone || "")} cards)`;
    case "purchase":
      return metadata.itemNamePt
        ? `Compra na loja: ${String(metadata.itemNamePt)}`
        : `Compra na loja (${refKey})`;
    case "league":
      return `Liga ${String(metadata.leagueNamePt || "")} — ${String(metadata.rank || "")}º lugar (${refKey})`;
    case "backfill":
      if (metadata.type === "chapter") {
        return `Bônus retroativo: ${String(metadata.chapterTitlePt || refKey)}`;
      }
      if (metadata.type === "story") {
        return `Bônus retroativo: ${String(metadata.storyTitlePt || refKey)}`;
      }
      if (metadata.type === "badge") {
        return `Bônus retroativo: ${String(metadata.badgeNamePt || refKey)}`;
      }
      return "Bônus retroativo";
    default:
      return refKey;
  }
}

export async function getWalletSummary(
  username: string,
  _todayStr?: string
): Promise<WalletSummary> {
  const sql = getDb();
  await runRetroactiveBackfillOnce(username);

  const weekStart = leagueWeekStart(new Date());

  const [walletRows, weeklyRows, ledgerRows] = await Promise.all([
    sql`
      SELECT gold_balance, gold_lifetime, xp_lifetime
      FROM user_wallet
      WHERE username = ${username}
      LIMIT 1
    `,
    sql`
      SELECT xp
      FROM user_weekly_xp
      WHERE username = ${username} AND week_start = ${weekStart}::date
      LIMIT 1
    `,
    sql`
      SELECT id, amount, source, ref_key, metadata, created_at
      FROM gold_ledger
      WHERE username = ${username}
      ORDER BY created_at DESC, id DESC
      LIMIT 20
    `,
  ]);

  const recent: LedgerEntry[] = ledgerRows.map((r) => {
    const source = String(r.source) as GoldSource;
    const refKey = String(r.ref_key);
    const metadata = (r.metadata || {}) as Record<string, unknown>;
    return {
      id: Number(r.id),
      amount: Number(r.amount),
      source,
      refKey,
      metadata,
      createdAt: new Date(r.created_at as string | Date).toISOString(),
      labelPt: formatLedgerLabel(source, refKey, metadata),
    };
  });

  return {
    goldBalance: Number(walletRows[0]?.gold_balance || 0),
    goldLifetime: Number(walletRows[0]?.gold_lifetime || 0),
    weekXp: Number(weeklyRows[0]?.xp || 0),
    totalXp: Number(walletRows[0]?.xp_lifetime || 0),
    recent,
  };
}
