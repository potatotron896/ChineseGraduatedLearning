import { NextRequest, NextResponse } from "next/server";
import { getDb, getDatabaseUrl } from "@/lib/db/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth-session";
import type { GameSaveState } from "@/types/minigame";

async function ensureSaveTable() {
  const sql = getDb();
  await sql`
    CREATE TABLE IF NOT EXISTS minigame_saves (
      username TEXT NOT NULL,
      episode_id TEXT NOT NULL,
      save_json JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (username, episode_id)
    )
  `;
  return sql;
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const username = verifySessionToken(token);
  const episodeId = String(request.nextUrl.searchParams.get("episodeId") || "").slice(0, 80);

  if (!episodeId) {
    return NextResponse.json({ error: "Missing episodeId" }, { status: 400 });
  }
  if (!username || !getDatabaseUrl()) {
    return NextResponse.json({ ok: true, synced: false, save: null });
  }

  try {
    const sql = await ensureSaveTable();
    const rows = await sql`
      SELECT save_json
      FROM minigame_saves
      WHERE username = ${username} AND episode_id = ${episodeId}
      LIMIT 1
    `;
    const row = rows[0] as { save_json: GameSaveState } | undefined;
    return NextResponse.json({ ok: true, synced: true, save: row?.save_json ?? null });
  } catch (err) {
    console.error("[minigames/save GET] DB error:", err);
    return NextResponse.json({ ok: true, synced: false, save: null });
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const username = verifySessionToken(token);
  if (!username || !getDatabaseUrl()) {
    return NextResponse.json({ ok: true, synced: false });
  }

  let body: { save?: GameSaveState };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const save = body.save;
  const episodeId = String(save?.episodeId || "").slice(0, 80);
  if (!save || !episodeId) {
    return NextResponse.json({ error: "Missing save or episodeId" }, { status: 400 });
  }

  try {
    const sql = await ensureSaveTable();
    await sql`
      INSERT INTO minigame_saves (username, episode_id, save_json, updated_at)
      VALUES (${username}, ${episodeId}, ${JSON.stringify(save)}::jsonb, NOW())
      ON CONFLICT (username, episode_id)
      DO UPDATE SET
        save_json = ${JSON.stringify(save)}::jsonb,
        updated_at = NOW()
    `;
    return NextResponse.json({ ok: true, synced: true });
  } catch (err) {
    console.error("[minigames/save POST] DB error:", err);
    return NextResponse.json({ ok: true, synced: false });
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const username = verifySessionToken(token);
  const episodeId = String(request.nextUrl.searchParams.get("episodeId") || "").slice(0, 80);

  if (!episodeId || !username || !getDatabaseUrl()) {
    return NextResponse.json({ ok: true, synced: false });
  }

  try {
    const sql = await ensureSaveTable();
    await sql`
      DELETE FROM minigame_saves
      WHERE username = ${username} AND episode_id = ${episodeId}
    `;
    return NextResponse.json({ ok: true, synced: true });
  } catch (err) {
    console.error("[minigames/save DELETE] DB error:", err);
    return NextResponse.json({ ok: true, synced: false });
  }
}

