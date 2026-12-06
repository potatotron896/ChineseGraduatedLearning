import { NextRequest, NextResponse } from "next/server";
import { getDb, handleApiError, requireAuthOr401 } from "@/lib/db/client";
import type { ChapterProgress } from "@/types/story";

export async function PATCH(request: NextRequest) {
  try {
    const auth = requireAuthOr401(request);
    if ("error" in auth) return auth.error;

    const body = (await request.json()) as { progress?: ChapterProgress };
    const item = body?.progress;
    if (!item?.storySlug || !item?.chapterId) {
      return NextResponse.json(
        { error: "Progresso de capítulo inválido." },
        { status: 400 }
      );
    }

    const progressKey = `${item.storySlug}:${item.chapterId}`;
    const updatedAt = item.updatedAt || new Date().toISOString();
    const lastAudioMs =
      typeof item.lastAudioMs === "number" && Number.isFinite(item.lastAudioMs)
        ? Math.max(0, Math.round(item.lastAudioMs))
        : null;

    const sql = getDb();
    await sql`
      INSERT INTO user_chapter_progress (
        username, progress_key, story_slug, chapter_id, completed, last_sentence_id, last_audio_ms, updated_at
      )
      VALUES (
        ${auth.username},
        ${progressKey},
        ${item.storySlug},
        ${item.chapterId},
        ${Boolean(item.completed)},
        ${item.lastSentenceId ?? null},
        ${lastAudioMs},
        ${updatedAt}::timestamptz
      )
      ON CONFLICT (username, progress_key) DO UPDATE SET
        completed = user_chapter_progress.completed OR EXCLUDED.completed,
        last_sentence_id = COALESCE(EXCLUDED.last_sentence_id, user_chapter_progress.last_sentence_id),
        last_audio_ms = COALESCE(EXCLUDED.last_audio_ms, user_chapter_progress.last_audio_ms),
        updated_at = GREATEST(user_chapter_progress.updated_at, EXCLUDED.updated_at)
    `;

    return NextResponse.json({ ok: true, progressKey });
  } catch (err) {
    return handleApiError(err, "Erro ao salvar progresso de capítulo.");
  }
}

