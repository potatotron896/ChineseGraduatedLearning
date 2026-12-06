import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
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

async function main() {
  if (!process.argv.includes("--i-know-this-is-dev")) {
    console.error(
      "Recusado: este script cria ~80 usuários fictícios e só deve rodar em banco de desenvolvimento. Passe --i-know-this-is-dev para confirmar."
    );
    process.exit(1);
  }

  loadEnvFile(path.join(process.cwd(), ".env.local"));
  loadEnvFile(path.join(process.cwd(), ".env"));

  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL não configurada.");
    process.exit(1);
  }

  if (/prod/i.test(databaseUrl)) {
    console.error("Recusado: DATABASE_URL contém 'prod'. Use apenas em banco de desenvolvimento.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = Object.fromEntries(
    fmt.formatToParts(now).filter((p) => p.type !== "literal").map((p) => [p.type, p.value])
  );
  const dt = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  const diff = dt.getUTCDay() === 0 ? -6 : 1 - dt.getUTCDay();
  dt.setUTCDate(dt.getUTCDate() + diff);
  const weekStart = dt.toISOString().slice(0, 10);

  const countries = ["BR", "BR", "BR", "PT", "CN", "US", "JP", "ES", "AR"];
  const hanzis = ["读", "学", "书", "山", "茶", "龙", "风", "心", "明", "道"];

  const groupRows = await sql`
    INSERT INTO league_groups (week_start, tier, member_count)
    VALUES (${weekStart}::date, 1, 0)
    RETURNING id
  `;
  let currentGroupId = Number(groupRows[0].id);
  let countInGroup = 0;

  for (let i = 1; i <= 80; i++) {
    if (countInGroup >= 30) {
      const nextGroup = await sql`
        INSERT INTO league_groups (week_start, tier, member_count)
        VALUES (${weekStart}::date, 1, 0)
        RETURNING id
      `;
      currentGroupId = Number(nextGroup[0].id);
      countInGroup = 0;
    }

    const uname = `demo_reader_${i}`;
    const xp = Math.floor(Math.random() * 450) + 10;
    const country = countries[i % countries.length];
    const hanzi = hanzis[i % hanzis.length];
    const salt = crypto.randomBytes(8).toString("hex");
    const hash = crypto.randomBytes(16).toString("hex");

    await sql`
      INSERT INTO users (username, password_salt, password_hash, preferences)
      VALUES (${uname}, ${salt}, ${hash}, '{"zhFont":"app","darkMode":false}'::jsonb)
      ON CONFLICT (username) DO NOTHING
    `;
    await sql`
      INSERT INTO user_profile (username, display_name, country_code, is_public, avatar_hanzi)
      VALUES (${uname}, ${`Leitor Demo ${i}`}, ${country}, ${i % 5 !== 0}, ${hanzi})
      ON CONFLICT (username) DO NOTHING
    `;
    await sql`
      INSERT INTO user_wallet (username, xp_lifetime)
      VALUES (${uname}, ${xp * 3})
      ON CONFLICT (username) DO UPDATE SET xp_lifetime = EXCLUDED.xp_lifetime
    `;
    await sql`
      INSERT INTO user_weekly_xp (username, week_start, xp, last_xp_at)
      VALUES (${uname}, ${weekStart}::date, ${xp}, NOW())
      ON CONFLICT (username, week_start) DO UPDATE SET xp = EXCLUDED.xp
    `;
    await sql`
      INSERT INTO user_league (username, tier, highest_tier)
      VALUES (${uname}, 1, 1)
      ON CONFLICT (username) DO NOTHING
    `;
    await sql`
      INSERT INTO league_members (group_id, username, week_start)
      VALUES (${currentGroupId}, ${uname}, ${weekStart}::date)
      ON CONFLICT (username, week_start) DO NOTHING
    `;
    await sql`
      UPDATE league_groups SET member_count = member_count + 1 WHERE id = ${currentGroupId}
    `;
    countInGroup++;
  }

  console.log(`✓ Seed de 80 leitores demo criado para a semana ${weekStart}.`);
}

main().catch((err) => {
  console.error("Erro no seed demo:", err);
  process.exit(1);
});

