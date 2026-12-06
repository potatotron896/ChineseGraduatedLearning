// Lista básica de termos impróprios ou reservados para nomes públicos de exibição.
// Normaliza acentos, maiúsculas e substituições simples (leetspeak) antes de checar.

const BLOCKED_EXACT = new Set([
  "admin",
  "administrador",
  "administrator",
  "moderador",
  "moderator",
  "mod",
  "staff",
  "suporte",
  "support",
  "sistema",
  "system",
  "wendu",
  "oficial",
  "official",
]);

const BLOCKED_SUBSTRINGS = [
  "porra",
  "caralho",
  "buceta",
  "piroca",
  "puta",
  "merda",
  "foda",
  "foder",
  "foda-se",
  "cuzao",
  "arrombado",
  "viado",
  "bicha",
  "macaco",
  "nazi",
  "hitler",
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "nigger",
  "faggot",
  "caonima",
  "shabi",
];

function normalizeForModeration(input: string): string {
  const noAccents = input
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

  const deLeet = noAccents
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t");

  return deLeet.replace(/[^a-z0-9\u4e00-\u9fff]/g, "");
}

export function isDisplayNameBlocked(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;

  const normalized = normalizeForModeration(trimmed);
  if (!normalized) return true;

  if (BLOCKED_EXACT.has(normalized)) return true;

  for (const word of BLOCKED_SUBSTRINGS) {
    if (normalized.includes(word)) {
      return true;
    }
  }

  return false;
}

