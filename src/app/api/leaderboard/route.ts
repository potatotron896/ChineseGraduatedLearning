import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireUser } from "@/lib/db/client";
import {
  getLeaderboard,
  getMyLeaderboardRank,
  getPublicLeaderboard,
} from "@/lib/db/leaderboard";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const periodParam = searchParams.get("period");
    const period = periodParam === "all" ? "all" : "week";
    const scope = (searchParams.get("scope") || "global").trim();
    const mode = searchParams.get("mode");

    // Modo público: 100% cacheável na CDN (inclusive para usuários logados)
    if (mode === "public") {
      const data = await getPublicLeaderboard({
        period,
        scope,
        limit: 100,
      });
      return NextResponse.json(
        { ok: true, ...data },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
          },
        }
      );
    }

    // Modo pessoal: apenas a posição/elegibilidade do usuário logado
    if (mode === "me") {
      const viewer = requireUser(request);
      if (!viewer) {
        return NextResponse.json(
          { ok: true, me: null },
          { headers: { "Cache-Control": "private, no-store" } }
        );
      }
      const data = await getMyLeaderboardRank({
        period,
        scope,
        viewerUsername: viewer,
      });
      return NextResponse.json(
        { ok: true, ...data },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const viewer = requireUser(request);

    const data = await getLeaderboard({
      period,
      scope,
      viewerUsername: viewer,
      limit: 100,
    });

    return NextResponse.json(
      { ok: true, ...data },
      {
        headers: {
          "Cache-Control": viewer
            ? "private, no-store"
            : "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (err) {
    return handleApiError(err, "Erro ao carregar ranking.");
  }
}

