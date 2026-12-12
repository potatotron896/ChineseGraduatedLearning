import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/db/client";
import { countRegisteredUsers } from "@/lib/user-storage";

export async function GET() {
  try {
    const count = await countRegisteredUsers();
    return NextResponse.json(
      { ok: true, count },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    return handleApiError(err, "Erro ao contar usuários cadastrados.");
  }
}

