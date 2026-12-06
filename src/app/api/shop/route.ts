import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireAuthOr401 } from "@/lib/db/client";
import { getShopState } from "@/lib/db/profile-shop";

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuthOr401(request);
    if ("error" in auth) return auth.error;

    const data = await getShopState(auth.username);
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    return handleApiError(err, "Erro ao carregar loja.");
  }
}
