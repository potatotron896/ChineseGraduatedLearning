import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireAuthOr401 } from "@/lib/db/client";
import {
  getSocialProfileAndInventory,
  ProfileValidationError,
  updateSocialProfile,
} from "@/lib/db/profile-shop";

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuthOr401(request);
    if ("error" in auth) return auth.error;

    const data = await getSocialProfileAndInventory(auth.username);
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    return handleApiError(err, "Erro ao carregar perfil.");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = requireAuthOr401(request);
    if ("error" in auth) return auth.error;

    const body = (await request.json()) as {
      displayName?: string | null;
      countryCode?: string | null;
      isPublic?: boolean;
      calmMode?: boolean;
      avatarHanzi?: string;
      equipped?: Record<string, string | null>;
    };

    const profile = await updateSocialProfile(auth.username, body);
    return NextResponse.json({ ok: true, profile });
  } catch (err) {
    if (err instanceof ProfileValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return handleApiError(err, "Erro ao atualizar perfil.");
  }
}
