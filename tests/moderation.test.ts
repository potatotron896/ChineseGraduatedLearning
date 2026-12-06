import test from "node:test";
import assert from "node:assert/strict";
import { isDisplayNameBlocked } from "../src/lib/moderation.ts";

test("isDisplayNameBlocked bloqueia termos impróprios e reservados inclusive com acentos/maiúsculas/leetspeak", () => {
  assert.equal(isDisplayNameBlocked("Admin"), true);
  assert.equal(isDisplayNameBlocked("WenDu Oficial"), false); // "wenduoficial" != "wendu" exact
  assert.equal(isDisplayNameBlocked("WenDu"), true);
  assert.equal(isDisplayNameBlocked("PÔRRA_123"), true);
  assert.equal(isDisplayNameBlocked("m3rd4"), true);
  assert.equal(isDisplayNameBlocked("   "), true);
});

test("isDisplayNameBlocked permite nomes normais de estudantes", () => {
  assert.equal(isDisplayNameBlocked("Lucas Silva"), false);
  assert.equal(isDisplayNameBlocked("小明_HSK2"), false);
  assert.equal(isDisplayNameBlocked("Ana Beatriz"), false);
});

