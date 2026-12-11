import { NextRequest, NextResponse } from "next/server";
import { getDb, getDatabaseUrl } from "@/lib/db/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth-session";

const RANK_SCORE: Record<string, number> = { S: 4, A: 3, B: 2, C: 1 };

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const username = verifySessionToken(token);
  if (!username || !getDatabaseUrl()) {
    return NextResponse.json({ ok: true, synced: false });
  }

  let body: {
    episodeId?: string;
    language?: string;
    rank?: string;
    elapsedSeconds?: number;
    hintsUsed?: number;
    deaths?: number;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const episodeId = String(body.episodeId || "").slice(0, 80);
  const language = String(body.language || "zh").slice(0, 12);
  const rank = ["S", "A", "B", "C"].includes(String(body.rank)) ? String(body.rank) : "C";
  const elapsedSeconds = Math.max(0, Math.min(36000, Math.round(Number(body.elapsedSeconds) || 0)));
  const hintsUsed = Math.max(0, Math.min(500, Math.round(Number(body.hintsUsed) || 0)));

  if (!episodeId) {
    return NextResponse.json({ error: "Missing episodeId" }, { status: 400 });
  }

  try {
    const sql = getDb();
    await sql`
      CREATE TABLE IF NOT EXISTS minigame_completions (
        username TEXT NOT NULL,
        episode_id TEXT NOT NULL,
        language TEXT NOT NULL DEFAULT 'zh',
        best_rank TEXT NOT NULL,
        best_time_sec INTEGER NOT NULL,
        fewest_hints INTEGER NOT NULL,
        completed_count INTEGER NOT NULL DEFAULT 1,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (username, episode_id)
      )
    `;

    const existing = await sql`
      SELECT best_rank, best_time_sec, fewest_hints, completed_count
      FROM minigame_completions
      WHERE username = ${username} AND episode_id = ${episodeId}
      LIMIT 1
    `;

    const prev = existing[0] as
      | { best_rank: string; best_time_sec: number; fewest_hints: number; completed_count: number }
      | undefined;

    const bestRank =
      prev && (RANK_SCORE[prev.best_rank] ?? 0) > (RANK_SCORE[rank] ?? 0) ? prev.best_rank : rank;
    const bestTime = prev ? Math.min(prev.best_time_sec, elapsedSeconds) : elapsedSeconds;
    const fewestHints = prev ? Math.min(prev.fewest_hints, hintsUsed) : hintsUsed;
    const completedCount = (prev?.completed_count ?? 0) + 1;

    await sql`
      INSERT INTO minigame_completions (username, episode_id, language, best_rank, best_time_sec, fewest_hints, completed_count, updated_at)
      VALUES (${username}, ${episodeId}, ${language}, ${bestRank}, ${bestTime}, ${fewestHints}, ${completedCount}, NOW())
      ON CONFLICT (username, episode_id)
      DO UPDATE SET
        best_rank = ${bestRank},
        best_time_sec = ${bestTime},
        fewest_hints = ${fewestHints},
        completed_count = ${completedCount},
        updated_at = NOW()
    `;

    return NextResponse.json({ ok: true, synced: true, bestRank, completedCount });
  } catch (err) {
    console.error("[minigames/complete] DB error:", err);
    return NextResponse.json({ ok: true, synced: false });
  }
}
