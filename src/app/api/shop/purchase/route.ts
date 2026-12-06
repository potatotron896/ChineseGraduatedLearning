import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireAuthOr401 } from "@/lib/db/client";
import { PurchaseError, purchaseShopItem } from "@/lib/db/profile-shop";

export async function POST(request: NextRequest) {
  try {
    const auth = requireAuthOr401(request);
    if ("error" in auth) return auth.error;

    const body = (await request.json()) as { itemId?: string };
    if (!body?.itemId || typeof body.itemId !== "string") {
      return NextResponse.json({ error: "itemId inválido." }, { status: 400 });
    }

    const result = await purchaseShopItem(auth.username, body.itemId);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    if (err instanceof PurchaseError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return handleApiError(err, "Erro ao finalizar compra.");
  }
}
