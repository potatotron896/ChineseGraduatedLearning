import { getDb } from "@/lib/db/client";
import { BADGE_MAP } from "@/data/badges";
import { SHOP_ITEM_MAP, SHOP_ITEMS } from "@/data/shop-items";
import { getLeagueDef } from "@/lib/leagues/config";
import { leagueWeekStart } from "@/lib/leagues/rules";
import {
  ensureInLeagueGroup,
  leaveCurrentLeagueGroup,
} from "@/lib/db/leagues";
import { ensureWallet, runRetroactiveBackfillOnce } from "@/lib/db/rewards";
import { isDisplayNameBlocked } from "@/lib/moderation";
import {
  validateAvatarHanzi,
  validateCountryCode,
  validateDisplayName,
  validateEquipped,
} from "@/lib/shop-validation";
import type { UnlockedBadge } from "@/types/learning";
import type { EquippedCosmetics, SocialProfile } from "@/types/rewards";

export async function ensureSocialProfile(username: string): Promise<void> {
  const sql = getDb();
  await sql`
    INSERT INTO user_profile (username)
    VALUES (${username})
    ON CONFLICT (username) DO NOTHING
  `;
}

function mapSocialProfileRow(r: Record<string, unknown>): SocialProfile {
  return {
    username: String(r.username),
    displayName: r.display_name ? String(r.display_name) : null,
    countryCode: r.country_code ? String(r.country_code).trim() : null,
    isPublic: Boolean(r.is_public),
    calmMode: Boolean(r.calm_mode),
    avatarHanzi: r.avatar_hanzi ? String(r.avatar_hanzi) : "读",
    equipped: (r.equipped as EquippedCosmetics) || {},
    updatedAt: new Date(r.updated_at as string | Date).toISOString(),
  };
}

export async function getSocialProfileAndInventory(username: string): Promise<{
  profile: SocialProfile;
  owned: string[];
}> {
  const sql = getDb();
  await ensureSocialProfile(username);

  const [profileRows, invRows] = await Promise.all([
    sql`
      SELECT username, display_name, country_code, is_public, calm_mode, avatar_hanzi, equipped, updated_at
      FROM user_profile
      WHERE username = ${username}
      LIMIT 1
    `,
    sql`
      SELECT item_id
      FROM user_inventory
      WHERE username = ${username}
    `,
  ]);

  return {
    profile: mapSocialProfileRow(profileRows[0]),
    owned: invRows.map((r) => String(r.item_id)),
  };
}

export class ProfileValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function updateSocialProfile(
  username: string,
  patch: {
    displayName?: string | null;
    countryCode?: string | null;
    isPublic?: boolean;
    calmMode?: boolean;
    avatarHanzi?: string;
    equipped?: Record<string, string | null>;
  }
): Promise<SocialProfile> {
  const sql = getDb();
  const { profile: current, owned } = await getSocialProfileAndInventory(username);
  const ownedSet = new Set(owned);

  let nextDisplayName = current.displayName;
  if (patch.displayName !== undefined) {
    if (patch.displayName === null || patch.displayName.trim() === "") {
      nextDisplayName = null;
    } else {
      const check = validateDisplayName(patch.displayName, username);
      if (!check.ok) {
        throw new ProfileValidationError(check.error || "Nome de exibição inválido.", 400);
      }
      if (isDisplayNameBlocked(check.value)) {
        throw new ProfileValidationError(
          "Este nome de exibição não é permitido. Escolha outro.",
          400
        );
      }
      nextDisplayName = check.value;
    }
  }

  let nextCountryCode = current.countryCode;
  if (patch.countryCode !== undefined) {
    const check = validateCountryCode(patch.countryCode);
    if (!check.ok) {
      throw new ProfileValidationError(check.error || "País inválido.", 400);
    }
    nextCountryCode = check.value;
  }

  let nextIsPublic = current.isPublic;
  if (patch.isPublic !== undefined) {
    if (typeof patch.isPublic !== "boolean") {
      throw new ProfileValidationError("Valor inválido para visibilidade pública.", 400);
    }
    nextIsPublic = patch.isPublic;
  }

  if (nextIsPublic && !nextDisplayName) {
    throw new ProfileValidationError(
      "Defina um nome de exibição antes de tornar seu perfil público.",
      400
    );
  }

  let nextCalmMode = current.calmMode;
  if (patch.calmMode !== undefined) {
    if (typeof patch.calmMode !== "boolean") {
      throw new ProfileValidationError("Valor inválido para modo leitura tranquila.", 400);
    }
    nextCalmMode = patch.calmMode;
  }

  let nextAvatarHanzi = current.avatarHanzi;
  if (patch.avatarHanzi !== undefined) {
    const check = validateAvatarHanzi(patch.avatarHanzi);
    if (!check.ok) {
      throw new ProfileValidationError(check.error || "Avatar hanzi inválido.", 400);
    }
    nextAvatarHanzi = check.value;
  }

  let nextEquipped = current.equipped;
  if (patch.equipped !== undefined) {
    const mergedEquipped: Record<string, unknown> = {
      ...current.equipped,
      ...patch.equipped,
    };
    const check = validateEquipped(mergedEquipped, ownedSet, SHOP_ITEM_MAP);
    if (!check.ok) {
      throw new ProfileValidationError(check.error || "Itens equipados inválidos.", 400);
    }
    nextEquipped = check.value;
  }

  try {
    const rows = await sql`
      UPDATE user_profile
         SET display_name = ${nextDisplayName},
             country_code = ${nextCountryCode},
             is_public = ${nextIsPublic},
             calm_mode = ${nextCalmMode},
             avatar_hanzi = ${nextAvatarHanzi},
             equipped = ${JSON.stringify(nextEquipped)}::jsonb,
             updated_at = NOW()
       WHERE username = ${username}
      RETURNING username, display_name, country_code, is_public, calm_mode, avatar_hanzi, equipped, updated_at
    `;

    if (nextCalmMode && !current.calmMode) {
      await leaveCurrentLeagueGroup(username);
    } else if (!nextCalmMode && current.calmMode) {
      const weekStart = leagueWeekStart(new Date());
      const xpRows = await sql`
        SELECT xp FROM user_weekly_xp
        WHERE username = ${username} AND week_start = ${weekStart}::date
        LIMIT 1
      `;
      if (Number(xpRows[0]?.xp || 0) > 0) {
        await ensureInLeagueGroup(username, weekStart);
      }
    }

    return mapSocialProfileRow(rows[0]);
  } catch (err) {
    const pgErr = err as { code?: string; message?: string };
    if (pgErr?.code === "23505" || pgErr?.message?.includes("idx_user_profile_display_name")) {
      throw new ProfileValidationError(
        "Este nome de exibição já está em uso por outro estudante.",
        409
      );
    }
    throw err;
  }
}

export async function getShopState(username: string): Promise<{
  items: typeof SHOP_ITEMS;
  owned: string[];
  goldBalance: number;
  unlockedBadges: UnlockedBadge[];
  highestLeague: number;
}> {
  const sql = getDb();
  await runRetroactiveBackfillOnce(username);

  const [invRows, walletRows, badgeRows, leagueRows] = await Promise.all([
    sql`SELECT item_id FROM user_inventory WHERE username = ${username}`,
    sql`SELECT gold_balance FROM user_wallet WHERE username = ${username} LIMIT 1`,
    sql`SELECT badge_id, tier, unlocked_at FROM user_badges WHERE username = ${username}`,
    sql`SELECT highest_tier FROM user_league WHERE username = ${username} LIMIT 1`,
  ]);

  return {
    items: SHOP_ITEMS,
    owned: invRows.map((r) => String(r.item_id)),
    goldBalance: Number(walletRows[0]?.gold_balance || 0),
    unlockedBadges: badgeRows.map((r) => ({
      badgeId: String(r.badge_id),
      tier: Number(r.tier),
      unlockedAt: new Date(r.unlocked_at as string | Date).toISOString(),
    })),
    highestLeague: Number(leagueRows[0]?.highest_tier || 1),
  };
}

export class PurchaseError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function purchaseShopItem(
  username: string,
  itemId: string
): Promise<{ goldBalance: number; itemId: string }> {
  const item = SHOP_ITEM_MAP.get(itemId);
  if (!item) {
    throw new PurchaseError("Item não encontrado na loja.", 404);
  }
  if (item.rarity === "free" || item.price <= 0) {
    throw new PurchaseError(
      "Este item é gratuito e já pode ser equipado no seu perfil.",
      400
    );
  }

  const sql = getDb();

  const badgeReq = item.requiresBadge || item.requires?.badge;
  if (badgeReq) {
    const badgeRows = await sql`
      SELECT 1
      FROM user_badges
      WHERE username = ${username}
        AND badge_id = ${badgeReq.badgeId}
        AND tier >= ${badgeReq.tier}
      LIMIT 1
    `;
    if (badgeRows.length === 0) {
      const badgeDef = BADGE_MAP.get(badgeReq.badgeId);
      const tierDef = badgeDef?.tiers.find((t) => t.tier === badgeReq.tier);
      throw new PurchaseError(
        `Requer conquista: ${badgeDef?.namePt || badgeReq.badgeId}${
          tierDef ? ` (${tierDef.label})` : ` nível ${badgeReq.tier}`
        }.`,
        403
      );
    }
  }

  if (item.requires?.highestLeague) {
    const reqTier = item.requires.highestLeague;
    const leagueRows = await sql`
      SELECT highest_tier FROM user_league WHERE username = ${username} LIMIT 1
    `;
    const userHighest = Number(leagueRows[0]?.highest_tier || 1);
    if (userHighest < reqTier) {
      const def = getLeagueDef(reqTier);
      throw new PurchaseError(
        `Requer alcançar a Liga ${def.hanzi} ${def.namePt}.`,
        403
      );
    }
  }

  await ensureWallet(username);
  const price = item.price;
  const metadataJson = JSON.stringify({
    itemId: item.id,
    itemNamePt: item.namePt,
    slot: item.slot,
  });

  try {
    const rows = await sql`
      WITH inv AS (
        INSERT INTO user_inventory (username, item_id, price_paid)
        VALUES (${username}, ${item.id}, ${price})
        ON CONFLICT DO NOTHING
        RETURNING item_id
      ), debit AS (
        UPDATE user_wallet
           SET gold_balance = gold_balance - ${price}, updated_at = NOW()
         WHERE username = ${username} AND EXISTS (SELECT 1 FROM inv)
        RETURNING gold_balance
      ), led AS (
        INSERT INTO gold_ledger (username, amount, source, ref_key, metadata)
        SELECT ${username}, -${price}, 'purchase', item_id, ${metadataJson}::jsonb FROM inv
      )
      SELECT (SELECT gold_balance FROM debit) AS balance,
             (SELECT COUNT(*) FROM inv)::int AS purchased
    `;

    const purchased = Number(rows[0]?.purchased || 0);
    if (purchased === 0) {
      throw new PurchaseError("Você já possui este item.", 409);
    }

    return {
      goldBalance: Number(rows[0]?.balance ?? 0),
      itemId: item.id,
    };
  } catch (err) {
    if (err instanceof PurchaseError) throw err;
    const pgErr = err as { code?: string; message?: string };
    if (pgErr?.code === "23514" || pgErr?.message?.includes("gold_balance")) {
      throw new PurchaseError("Ouro insuficiente", 402);
    }
    throw err;
  }
}
