import { COUNTRY_MAP } from "../data/countries.ts";
import { SHOP_ITEM_MAP } from "../data/shop-items.ts";
import type { EquippedCosmetics, ShopItem, ShopSlot } from "../types/rewards.ts";

export const DISPLAY_NAME_MIN_LENGTH = 3;
export const DISPLAY_NAME_MAX_LENGTH = 20;

const VALID_SLOTS = new Set<ShopSlot>([
  "frame",
  "title",
  "nameColor",
  "background",
  "seal",
  "readerTheme",
]);

const DISPLAY_NAME_ALLOWED_REGEX = /^[\p{L}\p{N}_ \u4E00-\u9FFF]+$/u;
const SINGLE_CJK_REGEX = /^[\u4E00-\u9FFF\u3400-\u4DBF]$/u;

export function validateDisplayName(
  raw: unknown,
  loginUsername?: string
): { ok: boolean; value: string; error?: string } {
  if (typeof raw !== "string") {
    return { ok: false, value: "", error: "Nome de exibição inválido." };
  }
  const trimmed = raw.trim().replace(/\s+/g, " ");
  const len = Array.from(trimmed).length;
  if (len < DISPLAY_NAME_MIN_LENGTH || len > DISPLAY_NAME_MAX_LENGTH) {
    return {
      ok: false,
      value: trimmed,
      error: `O nome de exibição deve ter entre ${DISPLAY_NAME_MIN_LENGTH} e ${DISPLAY_NAME_MAX_LENGTH} caracteres.`,
    };
  }
  if (!DISPLAY_NAME_ALLOWED_REGEX.test(trimmed)) {
    return {
      ok: false,
      value: trimmed,
      error: "Use apenas letras, números, espaços, underline (_) ou hanzi.",
    };
  }
  if (
    loginUsername &&
    trimmed.toLowerCase() === loginUsername.trim().toLowerCase()
  ) {
    return {
      ok: false,
      value: trimmed,
      error: "O nome de exibição não pode ser igual ao seu usuário de login.",
    };
  }
  return { ok: true, value: trimmed };
}

export function validateAvatarHanzi(
  raw: unknown
): { ok: boolean; value: string; error?: string } {
  if (typeof raw !== "string") {
    return { ok: false, value: "", error: "Informe um caractere hanzi." };
  }
  const trimmed = raw.trim();
  const chars = Array.from(trimmed);
  if (chars.length !== 1 || !SINGLE_CJK_REGEX.test(chars[0])) {
    return {
      ok: false,
      value: trimmed,
      error: "O avatar deve ser exatamente 1 caractere chinês (hanzi).",
    };
  }
  return { ok: true, value: chars[0] };
}

export function validateCountryCode(
  raw: unknown
): { ok: boolean; value: string | null; error?: string } {
  if (raw === null || raw === undefined || raw === "") {
    return { ok: true, value: null };
  }
  if (typeof raw !== "string") {
    return { ok: false, value: null, error: "Código de país inválido." };
  }
  const upper = raw.trim().toUpperCase();
  if (!COUNTRY_MAP.has(upper)) {
    return {
      ok: false,
      value: null,
      error: "Código de país não reconhecido na lista ISO 3166.",
    };
  }
  return { ok: true, value: upper };
}

export function validateEquipped(
  raw: unknown,
  ownedItemIds: Set<string>,
  itemsMap: Map<string, ShopItem> = SHOP_ITEM_MAP
): { ok: boolean; value: EquippedCosmetics; error?: string } {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, value: {}, error: "Itens equipados inválidos." };
  }

  const result: EquippedCosmetics = {};
  for (const [slotKey, itemIdVal] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_SLOTS.has(slotKey as ShopSlot)) {
      return {
        ok: false,
        value: {},
        error: `Slot inválido: ${slotKey}.`,
      };
    }
    const slot = slotKey as ShopSlot;
    if (itemIdVal === null || itemIdVal === undefined || itemIdVal === "") {
      continue;
    }
    if (typeof itemIdVal !== "string") {
      return {
        ok: false,
        value: {},
        error: `Item inválido para o slot ${slot}.`,
      };
    }
    const item = itemsMap.get(itemIdVal);
    if (!item) {
      return {
        ok: false,
        value: {},
        error: `Item não encontrado no catálogo: ${itemIdVal}.`,
      };
    }
    if (item.slot !== slot) {
      return {
        ok: false,
        value: {},
        error: `O item "${item.namePt}" não pertence ao slot ${slot}.`,
      };
    }
    if (item.rarity !== "free" && !ownedItemIds.has(item.id)) {
      return {
        ok: false,
        value: {},
        error: `Você ainda não possui o item "${item.namePt}".`,
      };
    }
    result[slot] = item.id;
  }

  return { ok: true, value: result };
}
