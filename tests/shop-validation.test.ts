import test from "node:test";
import assert from "node:assert/strict";
import { SHOP_ITEM_MAP } from "../src/data/shop-items.ts";
import {
  validateAvatarHanzi,
  validateCountryCode,
  validateDisplayName,
  validateEquipped,
} from "../src/lib/shop-validation.ts";

test("validateDisplayName aceita nomes válidos incluindo hanzi e acentos", () => {
  assert.deepEqual(validateDisplayName("  Lucas  Silva ", "lucassilva"), {
    ok: true,
    value: "Lucas Silva",
  });
  assert.deepEqual(validateDisplayName("小明_HSK1", "xiaoming"), {
    ok: true,
    value: "小明_HSK1",
  });
});

test("validateDisplayName rejeita curto, longo, caracteres inválidos e igual ao login", () => {
  assert.equal(validateDisplayName("ab", "other").ok, false);
  assert.equal(validateDisplayName("a".repeat(21), "other").ok, false);
  assert.equal(validateDisplayName("Lucas@123", "other").ok, false);
  assert.equal(validateDisplayName("Marlo", "marlo").ok, false);
});

test("validateAvatarHanzi exige exatamente 1 caractere CJK", () => {
  assert.deepEqual(validateAvatarHanzi("读"), { ok: true, value: "读" });
  assert.deepEqual(validateAvatarHanzi(" 山 "), { ok: true, value: "山" });
  assert.equal(validateAvatarHanzi("文读").ok, false);
  assert.equal(validateAvatarHanzi("A").ok, false);
  assert.equal(validateAvatarHanzi("").ok, false);
  assert.equal(validateAvatarHanzi("😀").ok, false);
});

test("validateCountryCode valida códigos ISO e permite null/vazio", () => {
  assert.deepEqual(validateCountryCode(null), { ok: true, value: null });
  assert.deepEqual(validateCountryCode(""), { ok: true, value: null });
  assert.deepEqual(validateCountryCode("br"), { ok: true, value: "BR" });
  assert.deepEqual(validateCountryCode("CN"), { ok: true, value: "CN" });
  assert.equal(validateCountryCode("XX").ok, false);
  assert.equal(validateCountryCode("BRA").ok, false);
});

test("validateEquipped valida propriedade e slot correto", () => {
  const owned = new Set(["frame_bamboo", "title_reader"]);

  const okRes = validateEquipped(
    {
      frame: "frame_bamboo",
      title: "title_student", // grátis, não precisa estar no owned
      seal: null,
    },
    owned,
    SHOP_ITEM_MAP
  );
  assert.equal(okRes.ok, true);
  assert.deepEqual(okRes.value, {
    frame: "frame_bamboo",
    title: "title_student",
  });

  // Slot errado
  const wrongSlot = validateEquipped(
    { frame: "title_reader" },
    owned,
    SHOP_ITEM_MAP
  );
  assert.equal(wrongSlot.ok, false);

  // Item não possuído
  const notOwned = validateEquipped(
    { frame: "frame_dragon" },
    owned,
    SHOP_ITEM_MAP
  );
  assert.equal(notOwned.ok, false);

  // Slot desconhecido
  const badSlot = validateEquipped(
    { unknownSlot: "frame_bamboo" },
    owned,
    SHOP_ITEM_MAP
  );
  assert.equal(badSlot.ok, false);
});
