import { NextRequest, NextResponse } from "next/server";
import { getDb, handleApiError, requireAuthOr401 } from "@/lib/db/client";
import type { ReaderPreferences } from "@/types/story";

export async function PATCH(request: NextRequest) {
  try {
    const auth = requireAuthOr401(request);
    if ("error" in auth) return auth.error;

    const body = (await request.json()) as { preferences?: ReaderPreferences };
    if (!body?.preferences || typeof body.preferences !== "object" || Array.isArray(body.preferences)) {
      return NextResponse.json(
        { error: "Preferências inválidas." },
        { status: 400 }
      );
    }

    const sql = getDb();
    const prefsJson = JSON.stringify(body.preferences);

    await sql`
      UPDATE users
         SET preferences = ${prefsJson}::jsonb,
             updated_at = NOW()
       WHERE username = ${auth.username}
    `;

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Erro ao salvar preferências.");
  }
}

