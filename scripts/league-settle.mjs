import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function getLeagueWeekStartBrt(now = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = Object.fromEntries(
    fmt
      .formatToParts(now)
      .filter((p) => p.type !== "literal")
      .map((p) => [p.type, p.value])
  );
  const y = Number(parts.year);
  const m = Number(parts.month);
  const d = Number(parts.day);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = dt.getUTCDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  dt.setUTCDate(dt.getUTCDate() + diff);
  return dt.toISOString().slice(0, 10);
}

function addDays(dayStr, delta) {
  const [y, m, d] = dayStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

const LEAGUE_NAMES = {
  1: "Bambu",
  2: "Bronze",
  3: "Prata",
  4: "Jade",
  5: "Pérola",
  6: "Dragão",
  7: "Mestre das Letras",
};

function computeGold(rank, tier, promoted, xp) {
  if (xp < 50) return 0;
  let base = 20;
  if (rank === 1) base = 300;
  else if (rank === 2) base = 200;
  else if (rank === 3) base = 150;
  else if (rank <= 10) base = 50;
  if (promoted) base += 100;
  return Math.round(base * (1 + 0.15 * (tier - 1)));
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));
  loadEnvFile(path.join(process.cwd(), ".env"));

  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL não configurada.");
    process.exit(1);
  }

  const weekIdx = process.argv.indexOf("--week");
  const weekArg = weekIdx !== -1 ? process.argv[weekIdx + 1] : null;
  const weekStart = weekArg || addDays(getLeagueWeekStartBrt(new Date()), -7);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
    console.error("Uso: npm run league:settle -- --week YYYY-MM-DD");
    process.exit(1);
  }

  const sql = neon(databaseUrl);

  const existingWeek = await sql`
    SELECT settled_at FROM league_weeks WHERE week_start = ${weekStart}::date LIMIT 1
  `;
  if (existingWeek[0]?.settled_at) {
    console.log(`Semana ${weekStart} já foi fechada em ${existingWeek[0].settled_at}. Nenhuma alteração.`);
    return;
  }

  const [groups, members] = await Promise.all([
    sql`SELECT id, tier FROM league_groups WHERE week_start = ${weekStart}::date ORDER BY id ASC`,
    sql`
      SELECT m.group_id, m.username, m.joined_at,
             COALESCE(w.xp, 0)::int AS xp,
             COALESCE(w.last_xp_at, m.joined_at) AS last_xp_at
      FROM league_members m
      LEFT JOIN user_weekly_xp w ON w.username = m.username AND w.week_start = m.week_start
      WHERE m.week_start = ${weekStart}::date
    `,
  ]);

  const byGroup = new Map();
  for (const r of members) {
    const gid = Number(r.group_id);
    const list = byGroup.get(gid) || [];
    list.push({
      username: String(r.username),
      xp: Number(r.xp || 0),
      lastXpAt: new Date(r.last_xp_at).toISOString(),
    });
    byGroup.set(gid, list);
  }

  const outcomes = [];
  for (const g of groups) {
    const gid = Number(g.id);
    const tier = Number(g.tier || 1);
    const raw = byGroup.get(gid) || [];
    raw.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      const ta = new Date(a.lastXpAt).getTime();
      const tb = new Date(b.lastXpAt).getTime();
      if (ta !== tb) return ta - tb;
      return a.username.localeCompare(b.username);
    });

    const count = raw.length;
    const canPromote = tier < 7;
    const canDemote = tier > 1 && count >= 10;
    const demoteStartRank = count - 5 + 1;

    raw.forEach((m, idx) => {
      const rank = idx + 1;
      const promoted = canPromote && rank <= 7 && m.xp >= 50;
      const demoted = !promoted && canDemote && rank >= demoteStartRank;
      const outcome = promoted ? "promoted" : demoted ? "demoted" : "stayed";
      const nextTier = promoted ? Math.min(7, tier + 1) : demoted ? Math.max(1, tier - 1) : tier;
      const goldReward = computeGold(rank, tier, promoted, m.xp);
      outcomes.push({
        groupId: gid,
        tier,
        username: m.username,
        rank,
        xp: m.xp,
        outcome,
        nextTier,
        goldReward,
      });
    });
  }

  for (const o of outcomes) {
    await sql`INSERT INTO user_league (username) VALUES (${o.username}) ON CONFLICT DO NOTHING`;
    if (o.goldReward > 0) {
      await sql`INSERT INTO user_wallet (username) VALUES (${o.username}) ON CONFLICT DO NOTHING`;
    }
  }

  await sql.transaction((txn) => {
    const queries = [
      txn`INSERT INTO league_weeks (week_start, settled_at) VALUES (${weekStart}::date, NULL) ON CONFLICT DO NOTHING`,
      txn`SELECT pg_advisory_xact_lock(hashtext('settle:' || ${weekStart}))`,
    ];

    for (const o of outcomes) {
      queries.push(
        txn`
          INSERT INTO league_results (username, week_start, group_id, tier, rank, xp, outcome, gold_reward)
          SELECT ${o.username}, ${weekStart}::date, ${o.groupId}, ${o.tier}, ${o.rank}, ${o.xp}, ${o.outcome}, ${o.goldReward}
          WHERE NOT EXISTS (SELECT 1 FROM league_weeks WHERE week_start = ${weekStart}::date AND settled_at IS NOT NULL)
          ON CONFLICT (username, week_start) DO NOTHING
        `,
        txn`
          UPDATE user_league
             SET tier = ${o.nextTier}, highest_tier = GREATEST(highest_tier, ${o.nextTier})
           WHERE username = ${o.username}
             AND NOT EXISTS (SELECT 1 FROM league_weeks WHERE week_start = ${weekStart}::date AND settled_at IS NOT NULL)
        `
      );
      if (o.goldReward > 0) {
        const meta = JSON.stringify({
          weekStart,
          tier: o.tier,
          leagueNamePt: LEAGUE_NAMES[o.tier] || "",
          rank: o.rank,
          outcome: o.outcome,
        });
        queries.push(
          txn`
            WITH ins AS (
              INSERT INTO gold_ledger (username, amount, source, ref_key, metadata)
              SELECT ${o.username}, ${o.goldReward}, 'league', ${weekStart}, ${meta}::jsonb
              WHERE NOT EXISTS (SELECT 1 FROM league_weeks WHERE week_start = ${weekStart}::date AND settled_at IS NOT NULL)
              ON CONFLICT (username, source, ref_key) DO NOTHING
              RETURNING amount
            )
            UPDATE user_wallet
               SET gold_balance = gold_balance + (SELECT amount FROM ins),
                   gold_lifetime = gold_lifetime + (SELECT amount FROM ins),
                   updated_at = NOW()
             WHERE username = ${o.username} AND EXISTS (SELECT 1 FROM ins)
          `
        );
      }
    }

    queries.push(
      txn`UPDATE league_weeks SET settled_at = NOW() WHERE week_start = ${weekStart}::date AND settled_at IS NULL`
    );
    return queries;
  });

  console.log(`✓ Semana ${weekStart} fechada: ${groups.length} grupos, ${outcomes.length} leitores.`);
}

main().catch((err) => {
  console.error("Erro ao fechar semana:", err);
  process.exit(1);
});

