import test from "node:test";
import assert from "node:assert/strict";
import {
  computeGroupOutcomes,
  leagueGold,
  leagueWeekStart,
  previousWeekStart,
  rankMembers,
  rereadChapterXp,
  weekEndsAt,
} from "../src/lib/leagues/rules.ts";

test("leagueWeekStart segue segunda 00:00 BRT independente do fuso do servidor", () => {
  // Domingo 2026-12-06 23:59:00 BRT = 2026-12-07 02:59:00 UTC -> ainda semana de 2026-11-30
  assert.equal(
    leagueWeekStart(new Date("2026-12-07T02:59:00.000Z")),
    "2026-11-30"
  );
  // Segunda 2026-12-07 00:00:00 BRT = 2026-12-07 03:00:00 UTC -> nova semana 2026-12-07
  assert.equal(
    leagueWeekStart(new Date("2026-12-07T03:00:00.000Z")),
    "2026-12-07"
  );
  // Virada de ano: 2026-01-01 01:00 BRT = 2026-01-01 04:00 UTC -> segunda 2025-12-29
  assert.equal(
    leagueWeekStart(new Date("2026-01-01T04:00:00.000Z")),
    "2025-12-29"
  );
  assert.equal(previousWeekStart("2026-12-07"), "2026-11-30");
  assert.equal(
    weekEndsAt("2026-11-30").toISOString(),
    "2026-12-07T03:00:00.000Z"
  );
});

test("rankMembers desempata por lastXpAt mais antigo", () => {
  const ranked = rankMembers([
    { username: "b", xp: 100, lastXpAt: "2026-12-02T12:00:00Z" },
    { username: "a", xp: 100, lastXpAt: "2026-12-01T12:00:00Z" },
    { username: "c", xp: 150, lastXpAt: "2026-12-05T12:00:00Z" },
  ]);
  assert.deepEqual(
    ranked.map((r) => r.username),
    ["c", "a", "b"]
  );
  assert.deepEqual(
    ranked.map((r) => r.rank),
    [1, 2, 3]
  );
});

test("computeGroupOutcomes: grupo de 30 promove top 7 (se >=50 XP) e rebaixa últimos 5", () => {
  const members = Array.from({ length: 30 }, (_, i) => ({
    username: `u${i + 1}`,
    xp: (30 - i) * 10, // u1=300 .. u26=50 .. u30=10
    lastXpAt: "2026-12-01T10:00:00Z",
  }));
  const ranked = rankMembers(members);
  const outcomes = computeGroupOutcomes(ranked, 3); // Liga 3 (Prata)

  assert.equal(outcomes.filter((o) => o.outcome === "promoted").length, 7);
  assert.equal(outcomes.filter((o) => o.outcome === "demoted").length, 5);
  assert.equal(outcomes.filter((o) => o.outcome === "stayed").length, 18);

  assert.equal(outcomes[0].nextTier, 4);
  assert.equal(outcomes[29].nextTier, 2);
});

test("computeGroupOutcomes respeita limites de liga 1, liga 7, grupo <10 e MIN_XP_TO_PROMOTE", () => {
  // Grupo de 6 na liga 2 -> sem rebaixamento; quem tem <50 XP não sobe
  const smallRanked = rankMembers([
    { username: "a", xp: 80, lastXpAt: "2026-12-01T10:00:00Z" },
    { username: "b", xp: 40, lastXpAt: "2026-12-01T10:00:00Z" },
    { username: "c", xp: 20, lastXpAt: "2026-12-01T10:00:00Z" },
    { username: "d", xp: 10, lastXpAt: "2026-12-01T10:00:00Z" },
    { username: "e", xp: 10, lastXpAt: "2026-12-02T10:00:00Z" },
    { username: "f", xp: 5, lastXpAt: "2026-12-01T10:00:00Z" },
  ]);
  const smallOut = computeGroupOutcomes(smallRanked, 2);
  assert.equal(smallOut[0].outcome, "promoted");
  assert.equal(smallOut[1].outcome, "stayed"); // 40 XP < 50
  assert.equal(smallOut.some((o) => o.outcome === "demoted"), false);

  // Liga 1 não rebaixa mesmo com 12 membros
  const l1Members = rankMembers(
    Array.from({ length: 12 }, (_, i) => ({
      username: `u${i + 1}`,
      xp: 100 - i * 5,
      lastXpAt: "2026-12-01T10:00:00Z",
    }))
  );
  assert.equal(
    computeGroupOutcomes(l1Members, 1).some((o) => o.outcome === "demoted"),
    false
  );

  // Liga 7 não promove
  assert.equal(
    computeGroupOutcomes(l1Members, 7).some((o) => o.outcome === "promoted"),
    false
  );
  assert.equal(
    computeGroupOutcomes(l1Members, 7).filter((o) => o.outcome === "demoted").length,
    5
  );
});

test("leagueGold aplica multiplicador por liga e bônus de promoção", () => {
  // 1º no Bambu (tier 1, mult 1.0) com promoção: (300 + 100) * 1.0 = 400
  assert.equal(leagueGold(1, 1, true, 120), 400);
  // 1º no Mestre das Letras (tier 7, mult 1.9) sem promoção: 300 * 1.9 = 570
  assert.equal(leagueGold(1, 7, false, 120), 570);
  // 4º com promoção na liga 4 (mult 1.45): (50 + 100) * 1.45 = 218
  assert.equal(leagueGold(4, 4, true, 90), 218);
  // Abaixo de 50 XP -> 0 ouro
  assert.equal(leagueGold(1, 1, false, 30), 0);
  // Releitura 30%
  assert.equal(rereadChapterXp(20), 6);
  assert.equal(rereadChapterXp(25), 8);
});

