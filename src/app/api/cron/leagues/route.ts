import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/db/client";
import { settleWeek } from "@/lib/db/leagues";
import { leagueWeekStart, previousWeekStart } from "@/lib/leagues/rules";

export async function GET(request: NextRequest) {
  try {
    const secret = process.env.CRON_SECRET;
    const authHeader = request.headers.get("authorization");
    if (!secret || authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const weekStart = previousWeekStart(leagueWeekStart(new Date()));
    const result = await settleWeek(weekStart);

    return NextResponse.json({
      ok: true,
      weekStart,
      ...result,
    });
  } catch (err) {
    return handleApiError(err, "Erro ao fechar semana de liga via cron.");
  }
}

