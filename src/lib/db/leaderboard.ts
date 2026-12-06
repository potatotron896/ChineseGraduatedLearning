import { getDb } from "@/lib/db/client";
import { COUNTRY_CUP_MIN_READERS } from "@/lib/leagues/config";
import { leagueWeekStart } from "@/lib/leagues/rules";
import type {
  CountryCupEntry,
  EquippedCosmetics,
  LeaderboardEntry,
  LeagueTier,
} from "@/types/rewards";

export interface LeaderboardMe {
  rank: number | null;
  totalEligible: number;
  xp: number;
  isPublic: boolean;
  calmMode: boolean;
  countryCode: string | null;
}

export async function getPublicLeaderboard(opts: {
  period: "week" | "all";
  scope: string; // "global" | ISO country code
  viewerUsername?: string | null;
  limit?: number;
}): Promise<{
  weekStart: string;
  entries: LeaderboardEntry[];
  countryCup: CountryCupEntry[];
}> {
  const sql = getDb();
  const weekStart = leagueWeekStart(new Date());
  const limit = Math.min(100, Math.max(10, opts.limit ?? 100));
  const scope = opts.scope.toUpperCase() === "GLOBAL" ? "global" : opts.scope.toUpperCase();
  const isCountryScope = scope !== "global" && /^[A-Z]{2}$/.test(scope);

  const rows =
    opts.period === "week"
      ? isCountryScope
        ? await sql`
            SELECT
              w.username,
              w.xp,
              w.last_xp_at,
              p.display_name,
              p.country_code,
              p.avatar_hanzi,
              p.equipped,
              COALESCE(l.highest_tier, 1)::int AS highest_tier
            FROM user_weekly_xp w
            JOIN user_profile p ON p.username = w.username
            LEFT JOIN user_league l ON l.username = w.username
            WHERE w.week_start = ${weekStart}::date
              AND w.xp > 0
              AND p.is_public = TRUE
              AND p.calm_mode = FALSE
              AND p.flagged_at IS NULL
              AND p.country_code = ${scope}
            ORDER BY w.xp DESC, w.last_xp_at ASC, w.username ASC
            LIMIT ${limit}
          `
        : await sql`
            SELECT
              w.username,
              w.xp,
              w.last_xp_at,
              p.display_name,
              p.country_code,
              p.avatar_hanzi,
              p.equipped,
              COALESCE(l.highest_tier, 1)::int AS highest_tier
            FROM user_weekly_xp w
            JOIN user_profile p ON p.username = w.username
            LEFT JOIN user_league l ON l.username = w.username
            WHERE w.week_start = ${weekStart}::date
              AND w.xp > 0
              AND p.is_public = TRUE
              AND p.calm_mode = FALSE
              AND p.flagged_at IS NULL
            ORDER BY w.xp DESC, w.last_xp_at ASC, w.username ASC
            LIMIT ${limit}
          `
      : isCountryScope
      ? await sql`
          SELECT
            uw.username,
            uw.xp_lifetime AS xp,
            uw.updated_at AS last_xp_at,
            p.display_name,
            p.country_code,
            p.avatar_hanzi,
            p.equipped,
            COALESCE(l.highest_tier, 1)::int AS highest_tier
          FROM user_wallet uw
          JOIN user_profile p ON p.username = uw.username
          LEFT JOIN user_league l ON l.username = uw.username
          WHERE uw.xp_lifetime > 0
            AND p.is_public = TRUE
            AND p.calm_mode = FALSE
            AND p.flagged_at IS NULL
            AND p.country_code = ${scope}
          ORDER BY uw.xp_lifetime DESC, uw.updated_at ASC, uw.username ASC
          LIMIT ${limit}
        `
      : await sql`
          SELECT
            uw.username,
            uw.xp_lifetime AS xp,
            uw.updated_at AS last_xp_at,
            p.display_name,
            p.country_code,
            p.avatar_hanzi,
            p.equipped,
            COALESCE(l.highest_tier, 1)::int AS highest_tier
          FROM user_wallet uw
          JOIN user_profile p ON p.username = uw.username
          LEFT JOIN user_league l ON l.username = uw.username
          WHERE uw.xp_lifetime > 0
            AND p.is_public = TRUE
            AND p.calm_mode = FALSE
            AND p.flagged_at IS NULL
          ORDER BY uw.xp_lifetime DESC, uw.updated_at ASC, uw.username ASC
          LIMIT ${limit}
        `;

  const entries: LeaderboardEntry[] = rows.map((r, idx) => ({
    rank: idx + 1,
    displayName: r.display_name ? String(r.display_name) : `@${String(r.username)}`,
    countryCode: r.country_code ? String(r.country_code).trim() : null,
    avatarHanzi: r.avatar_hanzi ? String(r.avatar_hanzi) : "读",
    equipped: (r.equipped as EquippedCosmetics) || {},
    xp: Number(r.xp || 0),
    highestLeague: Number(r.highest_tier || 1) as LeagueTier,
    isMe: Boolean(opts.viewerUsername && String(r.username) === opts.viewerUsername),
  }));

  // Copa dos Países (média semanal de XP por país com >= COUNTRY_CUP_MIN_READERS leitores ativos)
  const cupRows = await sql`
    SELECT
      p.country_code,
      COUNT(*)::int AS active_readers,
      ROUND(AVG(w.xp))::int AS avg_xp,
      SUM(w.xp)::int AS total_xp
    FROM user_weekly_xp w
    JOIN user_profile p ON p.username = w.username
    WHERE w.week_start = ${weekStart}::date
      AND w.xp > 0
      AND p.calm_mode = FALSE
      AND p.flagged_at IS NULL
      AND p.country_code IS NOT NULL
    GROUP BY p.country_code
    HAVING COUNT(*) >= ${COUNTRY_CUP_MIN_READERS}
    ORDER BY AVG(w.xp) DESC, SUM(w.xp) DESC
    LIMIT 30
  `;

  const countryCup: CountryCupEntry[] = cupRows.map((r, idx) => ({
    rank: idx + 1,
    countryCode: String(r.country_code).trim(),
    activeReaders: Number(r.active_readers || 0),
    avgXp: Number(r.avg_xp || 0),
    totalXp: Number(r.total_xp || 0),
  }));

  return { weekStart, entries, countryCup };
}

export async function getMyLeaderboardRank(opts: {
  period: "week" | "all";
  scope: string;
  viewerUsername: string;
}): Promise<{ weekStart: string; me: LeaderboardMe }> {
  const sql = getDb();
  const weekStart = leagueWeekStart(new Date());
  const scope = opts.scope.toUpperCase() === "GLOBAL" ? "global" : opts.scope.toUpperCase();
  const isCountryScope = scope !== "global" && /^[A-Z]{2}$/.test(scope);
  const viewer = opts.viewerUsername;

  const [myProfileRows, myXpRows] = await Promise.all([
    sql`
      SELECT is_public, calm_mode, country_code
      FROM user_profile
      WHERE username = ${viewer}
      LIMIT 1
    `,
    opts.period === "week"
      ? sql`
          SELECT xp, last_xp_at
          FROM user_weekly_xp
          WHERE username = ${viewer} AND week_start = ${weekStart}::date
          LIMIT 1
        `
      : sql`
          SELECT xp_lifetime AS xp, updated_at AS last_xp_at
          FROM user_wallet
          WHERE username = ${viewer}
          LIMIT 1
        `,
  ]);

  const isPublic = Boolean(myProfileRows[0]?.is_public);
  const calmMode = Boolean(myProfileRows[0]?.calm_mode);
  const myCountry = myProfileRows[0]?.country_code
    ? String(myProfileRows[0].country_code).trim()
    : null;
  const myXp = Number(myXpRows[0]?.xp || 0);
  const myLastXpAt = myXpRows[0]?.last_xp_at
    ? new Date(myXpRows[0].last_xp_at as string | Date).toISOString()
    : new Date().toISOString();

  let totalEligible = 0;
  let rank: number | null = null;

  if (opts.period === "week") {
    const countRows = isCountryScope
      ? await sql`
          SELECT
            COUNT(*)::int AS total,
            COUNT(*) FILTER (
              WHERE w.xp > ${myXp}
                 OR (w.xp = ${myXp} AND w.last_xp_at < ${myLastXpAt}::timestamptz)
            )::int AS above
          FROM user_weekly_xp w
          JOIN user_profile p ON p.username = w.username
          WHERE w.week_start = ${weekStart}::date
            AND w.xp > 0
            AND p.is_public = TRUE
            AND p.calm_mode = FALSE
            AND p.flagged_at IS NULL
            AND p.country_code = ${scope}
        `
      : await sql`
          SELECT
            COUNT(*)::int AS total,
            COUNT(*) FILTER (
              WHERE w.xp > ${myXp}
                 OR (w.xp = ${myXp} AND w.last_xp_at < ${myLastXpAt}::timestamptz)
            )::int AS above
          FROM user_weekly_xp w
          JOIN user_profile p ON p.username = w.username
          WHERE w.week_start = ${weekStart}::date
            AND w.xp > 0
            AND p.is_public = TRUE
            AND p.calm_mode = FALSE
            AND p.flagged_at IS NULL
        `;
    totalEligible = Number(countRows[0]?.total || 0);
    if (myXp > 0 && !calmMode && (!isCountryScope || myCountry === scope)) {
      rank = Number(countRows[0]?.above || 0) + 1;
    }
  } else {
    const countRows = isCountryScope
      ? await sql`
          SELECT
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE uw.xp_lifetime > ${myXp})::int AS above
          FROM user_wallet uw
          JOIN user_profile p ON p.username = uw.username
          WHERE uw.xp_lifetime > 0
            AND p.is_public = TRUE
            AND p.calm_mode = FALSE
            AND p.flagged_at IS NULL
            AND p.country_code = ${scope}
        `
      : await sql`
          SELECT
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE uw.xp_lifetime > ${myXp})::int AS above
          FROM user_wallet uw
          JOIN user_profile p ON p.username = uw.username
          WHERE uw.xp_lifetime > 0
            AND p.is_public = TRUE
            AND p.calm_mode = FALSE
            AND p.flagged_at IS NULL
        `;
    totalEligible = Number(countRows[0]?.total || 0);
    if (myXp > 0 && !calmMode && (!isCountryScope || myCountry === scope)) {
      rank = Number(countRows[0]?.above || 0) + 1;
    }
  }

  return {
    weekStart,
    me: {
      rank,
      totalEligible,
      xp: myXp,
      isPublic,
      calmMode,
      countryCode: myCountry,
    },
  };
}

export async function getLeaderboard(opts: {
  period: "week" | "all";
  scope: string; // "global" | ISO country code
  viewerUsername?: string | null;
  limit?: number;
}): Promise<{
  weekStart: string;
  entries: LeaderboardEntry[];
  me: LeaderboardMe | null;
  countryCup: CountryCupEntry[];
}> {
  const [pub, myRank] = await Promise.all([
    getPublicLeaderboard(opts),
    opts.viewerUsername
      ? getMyLeaderboardRank({
          period: opts.period,
          scope: opts.scope,
          viewerUsername: opts.viewerUsername,
        })
      : Promise.resolve(null),
  ]);

  return {
    weekStart: pub.weekStart,
    entries: pub.entries,
    me: myRank?.me ?? null,
    countryCup: pub.countryCup,
  };
}

