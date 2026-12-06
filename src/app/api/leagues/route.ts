import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireAuthOr401 } from "@/lib/db/client";
import { acknowledgeLeagueResult, getMyLeague } from "@/lib/db/leagues";

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuthOr401(request);
    if ("error" in auth) return auth.error;

    const league = await getMyLeague(auth.username);
    return NextResponse.json({ ok: true, league });
  } catch (err) {
    return handleApiError(err, "Erro ao carregar liga semanal.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = requireAuthOr401(request);
    if ("error" in auth) return auth.error;

    const body = (await request.json()) as {
      action?: string;
      weekStart?: string;
    };

    if (
      body.action === "ack_result" &&
      typeof body.weekStart === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(body.weekStart)
    ) {
      await acknowledgeLeagueResult(auth.username, body.weekStart);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch (err) {
    return handleApiError(err, "Erro ao atualizar resultado da liga.");
  }
}

