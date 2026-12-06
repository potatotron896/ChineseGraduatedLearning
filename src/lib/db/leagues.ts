import { getDb } from "@/lib/db/client";
import { GROUP_SIZE, PROMOTE_TOP, getLeagueDef } from "@/lib/leagues/config";
import {
  computeGroupOutcomes,
  leagueWeekStart,
  previousWeekStart,
  rankMembers,
  weekEndsAt,
} from "@/lib/leagues/rules";
import type {
  EquippedCosmetics,
  LeagueMemberEntry,
  LeagueOutcome,
  LeagueResultEntry,
  LeagueSnapshot,
  LeagueTier,
} from "@/types/rewards";

export async function ensureUserLeague(username: string): Promise<void> {
  const sql = getDb();
  await sql`
    INSERT INTO user_league (username)
    VALUES (${username})
    ON CONFLICT (username) DO NOTHING
  `;
}

/**
 * Coloca o usuário no grupo da semana atual (tier atual) ao ganhar o 1º XP da semana.
 * Usa advisory transaction lock por (semana, tier) para impedir grupos > 30 em concorrência.
 */
export async function ensureInLeagueGroup(
  username: string,
  weekStart = leagueWeekStart(new Date())
): Promise<void> {
  const sql = getDb();

  // Fast path sem lock: se já está num grupo desta semana ou em calm_mode, sai logo
  const [memberRows, profileRows] = await Promise.all([
    sql`
      SELECT 1
      FROM league_members
      WHERE username = ${username} AND week_start = ${weekStart}::date
      LIMIT 1
    `,
    sql`
      SELECT calm_mode
      FROM user_profile
      WHERE username = ${username}
      LIMIT 1
    `,
  ]);

  if (memberRows.length > 0) return;
  if (profileRows[0]?.calm_mode) return;

  await ensureUserLeague(username);
  const leagueRows = await sql`
    SELECT tier
    FROM user_league
    WHERE username = ${username}
    LIMIT 1
  `;
  const tier = Number(leagueRows[0]?.tier || 1);

  await sql.transaction((txn) => [
    txn`SELECT pg_advisory_xact_lock(hashtext('league:' || ${weekStart} || ':' || ${String(tier)}))`,
    txn`
      WITH already AS (
        SELECT 1
        FROM league_members
        WHERE username = ${username} AND week_start = ${weekStart}::date
      ),
      existing_group AS (
        SELECT id
        FROM league_groups
        WHERE week_start = ${weekStart}::date
          AND tier = ${tier}
          AND member_count < ${GROUP_SIZE}
          AND NOT EXISTS (SELECT 1 FROM already)
        ORDER BY member_count DESC, id ASC
        LIMIT 1
        FOR UPDATE
      ),
      new_group AS (
        INSERT INTO league_groups (week_start, tier, member_count)
        SELECT ${weekStart}::date, ${tier}, 1
        WHERE NOT EXISTS (SELECT 1 FROM already)
          AND NOT EXISTS (SELECT 1 FROM existing_group)
        RETURNING id
      ),
      bumped_existing AS (
        UPDATE league_groups
           SET member_count = member_count + 1
         WHERE id = (SELECT id FROM existing_group)
        RETURNING id
      ),
      chosen_group AS (
        SELECT id FROM bumped_existing
        UNION ALL
        SELECT id FROM new_group
      )
      INSERT INTO league_members (group_id, username, week_start)
      SELECT id, ${username}, ${weekStart}::date
      FROM chosen_group
      ON CONFLICT (username, week_start) DO NOTHING
    `,
  ]);
}

export async function leaveCurrentLeagueGroup(
  username: string,
  weekStart = leagueWeekStart(new Date())
): Promise<void> {
  const sql = getDb();
  await sql.transaction((txn) => [
    txn`
      WITH removed AS (
        DELETE FROM league_members
        WHERE username = ${username} AND week_start = ${weekStart}::date
        RETURNING group_id
      )
      UPDATE league_groups
         SET member_count = GREATEST(0, member_count - 1)
       WHERE id IN (SELECT group_id FROM removed)
    `,
  ]);
}

export async function settleWeek(weekStart: string): Promise<{
  settled: boolean;
  alreadySettled: boolean;
  processedGroups: number;
  processedUsers: number;
}> {
  const sql = getDb();

  const weekRows = await sql`
    SELECT settled_at
    FROM league_weeks
    WHERE week_start = ${weekStart}::date
    LIMIT 1
  `;
  if (weekRows[0]?.settled_at) {
    return {
      settled: false,
      alreadySettled: true,
      processedGroups: 0,
      processedUsers: 0,
    };
  }

  const [groupRows, memberRows] = await Promise.all([
    sql`
      SELECT id, tier
      FROM league_groups
      WHERE week_start = ${weekStart}::date
      ORDER BY id ASC
    `,
    sql`
      SELECT
        m.group_id,
        m.username,
        m.joined_at,
        COALESCE(w.xp, 0)::int AS xp,
        COALESCE(w.last_xp_at, m.joined_at) AS last_xp_at
      FROM league_members m
      LEFT JOIN user_weekly_xp w
        ON w.username = m.username AND w.week_start = m.week_start
      WHERE m.week_start = ${weekStart}::date
    `,
  ]);

  const membersByGroup = new Map<
    number,
    { username: string; xp: number; lastXpAt: string }[]
  >();
  for (const r of memberRows) {
    const gid = Number(r.group_id);
    const list = membersByGroup.get(gid) || [];
    list.push({
      username: String(r.username),
      xp: Number(r.xp || 0),
      lastXpAt: new Date(r.last_xp_at as string | Date).toISOString(),
    });
    membersByGroup.set(gid, list);
  }

  const allOutcomes: {
    groupId: number;
    tier: LeagueTier;
    username: string;
    rank: number;
    xp: number;
    outcome: LeagueOutcome;
    nextTier: LeagueTier;
    goldReward: number;
  }[] = [];

  for (const g of groupRows) {
    const gid = Number(g.id);
    const tier = Number(g.tier || 1) as LeagueTier;
    const rawMembers = membersByGroup.get(gid) || [];
    if (rawMembers.length === 0) continue;

    const ranked = rankMembers(rawMembers);
    const outcomes = computeGroupOutcomes(ranked, tier);
    for (const o of outcomes) {
      allOutcomes.push({
        groupId: gid,
        tier,
        ...o,
      });
    }
  }

  const allUsernames = allOutcomes.map((o) => o.username);
  const allGroupIds = allOutcomes.map((o) => o.groupId);
  const allTiers = allOutcomes.map((o) => o.tier);
  const allRanks = allOutcomes.map((o) => o.rank);
  const allXps = allOutcomes.map((o) => o.xp);
  const allOutcomeKinds = allOutcomes.map((o) => o.outcome);
  const allGoldRewards = allOutcomes.map((o) => o.goldReward);
  const allNextTiers = allOutcomes.map((o) => o.nextTier);

  const goldOutcomes = allOutcomes.filter((o) => o.goldReward > 0);
  const goldUsernames = goldOutcomes.map((o) => o.username);
  const goldAmounts = goldOutcomes.map((o) => o.goldReward);
  const goldMetas = goldOutcomes.map((o) => {
    const def = getLeagueDef(o.tier);
    return JSON.stringify({
      weekStart,
      tier: o.tier,
      leagueNamePt: def.namePt,
      rank: o.rank,
      outcome: o.outcome,
    });
  });

  // Garante existência de user_league e user_wallet em lote (1 round-trip em vez de N sequenciais)
  if (allUsernames.length > 0) {
    const ensureOps = [
      sql`
        INSERT INTO user_league (username)
        SELECT UNNEST(${allUsernames}::text[])
        ON CONFLICT (username) DO NOTHING
      `,
    ];
    if (goldUsernames.length > 0) {
      ensureOps.push(
        sql`
          INSERT INTO user_wallet (username)
          SELECT UNNEST(${goldUsernames}::text[])
          ON CONFLICT (username) DO NOTHING
        `
      );
    }
    await Promise.all(ensureOps);
  }

  // Transação atômica com operações em massa (O(1) queries em vez de O(N) queries)
  await sql.transaction((txn) => {
    const queries = [
      txn`
        INSERT INTO league_weeks (week_start, settled_at)
        VALUES (${weekStart}::date, NULL)
        ON CONFLICT (week_start) DO NOTHING
      `,
      txn`SELECT pg_advisory_xact_lock(hashtext('settle:' || ${weekStart}))`,
    ];

    if (allOutcomes.length > 0) {
      queries.push(
        txn`
          INSERT INTO league_results (
            username, week_start, group_id, tier, rank, xp, outcome, gold_reward
          )
          SELECT
            d.username,
            ${weekStart}::date,
            d.group_id,
            d.tier,
            d.rank,
            d.xp,
            d.outcome,
            d.gold_reward
          FROM UNNEST(
            ${allUsernames}::text[],
            ${allGroupIds}::bigint[],
            ${allTiers}::smallint[],
            ${allRanks}::smallint[],
            ${allXps}::integer[],
            ${allOutcomeKinds}::text[],
            ${allGoldRewards}::integer[]
          ) AS d(username, group_id, tier, rank, xp, outcome, gold_reward)
          WHERE NOT EXISTS (
            SELECT 1 FROM league_weeks
            WHERE week_start = ${weekStart}::date AND settled_at IS NOT NULL
          )
          ON CONFLICT (username, week_start) DO NOTHING
        `
      );

      queries.push(
        txn`
          UPDATE user_league AS ul
             SET tier = d.next_tier,
                 highest_tier = GREATEST(ul.highest_tier, d.next_tier)
            FROM UNNEST(
              ${allUsernames}::text[],
              ${allNextTiers}::smallint[]
            ) AS d(username, next_tier)
           WHERE ul.username = d.username
             AND NOT EXISTS (
               SELECT 1 FROM league_weeks
               WHERE week_start = ${weekStart}::date AND settled_at IS NOT NULL
             )
        `
      );
    }

    if (goldOutcomes.length > 0) {
      queries.push(
        txn`
          WITH ins AS (
            INSERT INTO gold_ledger (username, amount, source, ref_key, metadata)
            SELECT
              d.username,
              d.amount,
              'league',
              ${weekStart},
              d.metadata::jsonb
            FROM UNNEST(
              ${goldUsernames}::text[],
              ${goldAmounts}::integer[],
              ${goldMetas}::text[]
            ) AS d(username, amount, metadata)
            WHERE NOT EXISTS (
              SELECT 1 FROM league_weeks
              WHERE week_start = ${weekStart}::date AND settled_at IS NOT NULL
            )
            ON CONFLICT (username, source, ref_key) DO NOTHING
            RETURNING username, amount
          )
          UPDATE user_wallet AS w
             SET gold_balance = w.gold_balance + ins.amount,
                 gold_lifetime = w.gold_lifetime + ins.amount,
                 updated_at = NOW()
            FROM ins
           WHERE w.username = ins.username
        `
      );
    }

    queries.push(
      txn`
        UPDATE league_weeks
           SET settled_at = NOW()
         WHERE week_start = ${weekStart}::date AND settled_at IS NULL
      `
    );

    return queries;
  });

  return {
    settled: true,
    alreadySettled: false,
    processedGroups: groupRows.length,
    processedUsers: allOutcomes.length,
  };
}

export async function getMyLeague(username: string): Promise<LeagueSnapshot> {
  const sql = getDb();
  const now = new Date();
  const currentWeek = leagueWeekStart(now);
  const prevWeek = previousWeekStart(currentWeek);

  // Lazy settlement fallback para a semana anterior
  const prevWeekCheck = await sql`
    SELECT settled_at
    FROM league_weeks
    WHERE week_start = ${prevWeek}::date
    LIMIT 1
  `;
  if (!prevWeekCheck[0]?.settled_at) {
    await settleWeek(prevWeek);
  }

  await ensureUserLeague(username);

  const [leagueRows, profileRows, myMemberRows, myXpRows, historyRows] = await Promise.all([
    sql`
      SELECT tier, highest_tier, last_seen_result_week
      FROM user_league
      WHERE username = ${username}
      LIMIT 1
    `,
    sql`
      SELECT calm_mode
      FROM user_profile
      WHERE username = ${username}
      LIMIT 1
    `,
    sql`
      SELECT m.group_id, g.tier
      FROM league_members m
      JOIN league_groups g ON g.id = m.group_id
      WHERE m.username = ${username} AND m.week_start = ${currentWeek}::date
      LIMIT 1
    `,
    sql`
      SELECT xp
      FROM user_weekly_xp
      WHERE username = ${username} AND week_start = ${currentWeek}::date
      LIMIT 1
    `,
    sql`
      SELECT week_start, group_id, tier, rank, xp, outcome, gold_reward
      FROM league_results
      WHERE username = ${username}
      ORDER BY week_start DESC
      LIMIT 8
    `,
  ]);

  const tier = Number(
    myMemberRows[0]?.tier || leagueRows[0]?.tier || 1
  ) as LeagueTier;
  const highestTier = Number(leagueRows[0]?.highest_tier || tier) as LeagueTier;
  const calmMode = Boolean(profileRows[0]?.calm_mode);
  const lastSeenWeek = leagueRows[0]?.last_seen_result_week
    ? new Date(leagueRows[0].last_seen_result_week as string | Date)
        .toISOString()
        .slice(0, 10)
    : null;
  const myXp = Number(myXpRows[0]?.xp || 0);
  const groupId = myMemberRows[0]?.group_id ? Number(myMemberRows[0].group_id) : null;

  const history: LeagueResultEntry[] = historyRows.map((r) => ({
    weekStart: new Date(r.week_start as string | Date).toISOString().slice(0, 10),
    groupId: Number(r.group_id),
    tier: Number(r.tier) as LeagueTier,
    rank: Number(r.rank),
    xp: Number(r.xp),
    outcome: String(r.outcome) as LeagueOutcome,
    goldReward: Number(r.gold_reward || 0),
  }));

  const latestResult = history[0] || null;
  const pendingResult =
    !calmMode &&
    latestResult &&
    (!lastSeenWeek || latestResult.weekStart > lastSeenWeek)
      ? latestResult
      : null;

  let members: LeagueMemberEntry[] = [];
  let myRank: number | null = null;
  let xpToPromote: number | null = null;

  if (groupId && !calmMode) {
    const rows = await sql`
      SELECT
        m.username,
        m.joined_at,
        COALESCE(w.xp, 0)::int AS xp,
        COALESCE(w.last_xp_at, m.joined_at) AS last_xp_at,
        p.display_name,
        p.country_code,
        p.is_public,
        p.avatar_hanzi,
        p.equipped
      FROM league_members m
      LEFT JOIN user_weekly_xp w
        ON w.username = m.username AND w.week_start = m.week_start
      LEFT JOIN user_profile p
        ON p.username = m.username
      WHERE m.group_id = ${groupId}
    `;

    const ranked = rankMembers(
      rows.map((r) => ({
        username: String(r.username),
        xp: Number(r.xp || 0),
        lastXpAt: new Date(r.last_xp_at as string | Date).toISOString(),
      }))
    );

    const rowMap = new Map(rows.map((r) => [String(r.username), r]));
    const outcomes = computeGroupOutcomes(ranked, tier);
    const outcomeMap = new Map(outcomes.map((o) => [o.username, o]));

    members = ranked.map((r) => {
      const info = rowMap.get(r.username);
      const isMe = r.username === username;
      const isPublic = Boolean(info?.is_public);
      const out = outcomeMap.get(r.username);
      const zone =
        out?.outcome === "promoted"
          ? "promote"
          : out?.outcome === "demoted"
          ? "demote"
          : "safe";

      if (isMe) {
        myRank = r.rank;
      }

      return {
        rank: r.rank,
        displayName:
          isPublic || isMe
            ? info?.display_name
              ? String(info.display_name)
              : isMe
              ? `@${username}`
              : "Leitor anônimo"
            : "Leitor anônimo",
        countryCode:
          isPublic || isMe
            ? info?.country_code
              ? String(info.country_code).trim()
              : null
            : null,
        avatarHanzi:
          isPublic || isMe
            ? info?.avatar_hanzi
              ? String(info.avatar_hanzi)
              : "读"
            : "读",
        equipped:
          isPublic || isMe
            ? ((info?.equipped as EquippedCosmetics) || {})
            : {},
        isPublic,
        xp: r.xp,
        lastXpAt: r.lastXpAt,
        isMe,
        zone,
      };
    });

    if (tier < 7 && myRank !== null) {
      const myMember = members.find((m) => m.isMe);
      if (myMember && myMember.zone !== "promote") {
        const targetIdx = Math.min(PROMOTE_TOP - 1, members.length - 1);
        const cutoffXp = members[targetIdx]?.xp ?? 0;
        const needed = Math.max(50, cutoffXp + 1);
        xpToPromote = Math.max(1, needed - myMember.xp);
      } else if (myMember?.zone === "promote") {
        xpToPromote = 0;
      }
    }
  }

  return {
    weekStart: currentWeek,
    endsAt: weekEndsAt(currentWeek).toISOString(),
    tier,
    highestTier,
    calmMode,
    inGroup: Boolean(groupId && !calmMode),
    groupId,
    groupSize: members.length,
    myRank,
    myXp,
    xpToPromote,
    members,
    pendingResult,
    history,
  };
}

export async function acknowledgeLeagueResult(
  username: string,
  weekStart: string
): Promise<void> {
  const sql = getDb();
  await ensureUserLeague(username);
  await sql`
    UPDATE user_league
       SET last_seen_result_week = GREATEST(
         COALESCE(last_seen_result_week, '1970-01-01'::date),
         ${weekStart}::date
       )
     WHERE username = ${username}
  `;
}

