/**
 * Núcleo compartilhado entre `story:build` (build-story.mjs) e `story:check` (check-story.mjs).
 * Fonte única das metas de cada degrau pedagógico — a skill create-story aponta para cá.
 */
import fs from "node:fs";
import path from "node:path";

export const ROOT = process.cwd();

export function countHanzi(text) {
  return (text.match(/[\u4e00-\u9fff]/g) || []).length;
}

// ---------------------------------------------------------------------------
// Metas por degrau pedagógico (story.pedagogicalStep)
// ---------------------------------------------------------------------------
// vocab: cada regra soma a % dos níveis listados (levels) ou de todos >= minLevel.
export const STEP_SPECS = {
  1: {
    label: "HSK 1.0",
    minSentences: 30, maxSentences: 40, minChars: 280, maxChars: 400,
    maxSentenceHanzi: 14,
    vocab: [
      { label: "HSK 1", levels: [1], min: 95 },
      { label: "HSK 2", levels: [2], max: 5 },
      { label: "HSK 3+", minLevel: 3, max: 0 },
    ],
  },
  1.5: {
    label: "HSK 1.5",
    minSentences: 32, maxSentences: 45, minChars: 350, maxChars: 500,
    maxSentenceHanzi: 18,
    vocab: [
      { label: "HSK 1", levels: [1], min: 88 },
      { label: "HSK 2", levels: [2], max: 12 },
      { label: "HSK 3+", minLevel: 3, max: 0 },
    ],
  },
  2: {
    label: "HSK 2.0",
    minSentences: 40, maxSentences: 50, minChars: 480, maxChars: 680,
    maxSentenceHanzi: 18,
    vocab: [
      { label: "HSK 1", levels: [1], min: 80, max: 85 },
      { label: "HSK 2", levels: [2], min: 15, max: 20 },
      { label: "HSK 3+", minLevel: 3, max: 0 },
    ],
  },
  2.5: {
    label: "HSK 2.5",
    minSentences: 45, maxSentences: 55, minChars: 550, maxChars: 780,
    maxSentenceHanzi: 22,
    vocab: [
      { label: "HSK 1", levels: [1], min: 75, max: 80 },
      { label: "HSK 2", levels: [2], min: 18, max: 22 },
      { label: "HSK 3", levels: [3], max: 5 },
      { label: "HSK 4+", minLevel: 4, max: 0 },
    ],
  },
  3: {
    label: "HSK 3.0",
    minSentences: 55, maxSentences: 75, minChars: 800, maxChars: 1200,
    maxSentenceHanzi: 26,
    vocab: [
      { label: "HSK 1+2", levels: [1, 2], min: 75 },
      { label: "HSK 3", levels: [3], min: 15, max: 20 },
      { label: "HSK 4", levels: [4], max: 5 },
      { label: "HSK 5+", minLevel: 5, max: 0 },
    ],
  },
};

/** Limite de palavras temáticas (themeWords) acima do nível, em % das palavras do capítulo. */
export const THEME_WORDS_MAX_PCT = 3;

// Histórias antigas sem pedagogicalStep: limites por targetHsk + targetRule da história.
const LEGACY_CHAPTER_LIMITS = {
  1: { minSentences: 30, maxSentences: 40, minChars: 300, maxChars: 450 },
  2: { minSentences: 40, maxSentences: 55, minChars: 500, maxChars: 750 },
  3: { minSentences: 55, maxSentences: 75, minChars: 800, maxChars: 1200 },
};
const LEGACY_MAX_HANZI_PER_SENTENCE = 18;

/**
 * Resolve a especificação aplicável a uma história.
 * @param {{ pedagogicalStep?: number, targetHsk: number, targetRule?: { minBasePercentage: number, maxAbovePercentage: number } }} story
 */
export function getStorySpec(story) {
  const step = story.pedagogicalStep;
  if (step !== undefined && step !== null) {
    const spec = STEP_SPECS[step];
    if (!spec) throw new Error(`pedagogicalStep inválido: ${step} (use 1, 1.5, 2, 2.5 ou 3)`);
    return { ...spec, mode: "step" };
  }
  const t = story.targetHsk;
  const limits = LEGACY_CHAPTER_LIMITS[t] || LEGACY_CHAPTER_LIMITS[3];
  const rule = story.targetRule;
  const vocab = rule
    ? [
        { label: `HSK ≤${t}`, maxLevelInclusive: t, min: rule.minBasePercentage },
        { label: `HSK >${t}`, minLevel: t + 1, max: rule.maxAbovePercentage },
      ]
    : [];
  return {
    label: `legado targetHsk ${t}`,
    ...limits,
    maxSentenceHanzi: LEGACY_MAX_HANZI_PER_SENTENCE,
    vocab,
    mode: "legacy",
  };
}

// ---------------------------------------------------------------------------
// Distribuição HSK
// ---------------------------------------------------------------------------
export function computeHskDistribution(tokens) {
  const wordTokens = tokens.filter((t) => !t.isPunctuation && t.hskLevel);
  const total = wordTokens.length || 1;
  const counts = new Map();

  for (const t of wordTokens) {
    const lvl = t.hskLevel || 1;
    counts.set(lvl, (counts.get(lvl) || 0) + 1);
  }

  const distribution = Array.from(counts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([level, count]) => ({
      level,
      count,
      percentage: Number(((count / total) * 100).toFixed(1)),
    }));

  return { distribution, totalWords: wordTokens.length };
}

function ruleMatches(rule, level) {
  if (rule.levels) return rule.levels.includes(level);
  if (rule.maxLevelInclusive !== undefined) return level <= rule.maxLevelInclusive;
  if (rule.minLevel !== undefined) return level >= rule.minLevel;
  return false;
}

/** Nível mais alto permitido sem ressalvas (usado para listar palavras "acima do nível"). */
function highestAllowedLevel(spec) {
  let maxOk = 1;
  for (const r of spec.vocab) {
    const allowsSome = r.max === undefined || r.max > 0;
    if (!allowsSome) continue;
    if (r.levels) maxOk = Math.max(maxOk, ...r.levels);
    if (r.maxLevelInclusive !== undefined) maxOk = Math.max(maxOk, r.maxLevelInclusive);
  }
  return maxOk;
}

/**
 * Valida as porcentagens de vocabulário de um conjunto de tokens contra a spec.
 * themeWords acima do nível ficam fora da conta do degrau, mas somadas devem ser ≤ THEME_WORDS_MAX_PCT.
 */
export function validateVocabulary(tokens, spec, themeWords = []) {
  const warnings = [];
  const words = tokens.filter((t) => !t.isPunctuation && t.hskLevel);
  const total = words.length;
  if (total === 0 || spec.vocab.length === 0) return { warnings, aboveLevel: [], themeCount: 0 };

  const theme = new Set(themeWords);
  const topLevel = highestAllowedLevel(spec);
  const isTheme = (t) => theme.has(t.hanzi) && t.hskLevel > topLevel;
  const themeTokens = words.filter(isTheme);
  const counted = words.filter((t) => !isTheme(t));
  const countedTotal = counted.length || 1;

  const themePct = (themeTokens.length / total) * 100;
  if (themePct > THEME_WORDS_MAX_PCT) {
    warnings.push(
      `Palavras temáticas somam ${themePct.toFixed(1)}% (máx. ${THEME_WORDS_MAX_PCT}%): ${[...new Set(themeTokens.map((t) => t.hanzi))].join(", ")}`
    );
  }

  const violatedMax = [];
  for (const rule of spec.vocab) {
    const n = counted.filter((t) => ruleMatches(rule, t.hskLevel)).length;
    const pct = (n / countedTotal) * 100;
    const pctStr = pct.toFixed(1);
    if (rule.min !== undefined && pct < rule.min) {
      warnings.push(`${rule.label}: ${pctStr}% (meta ≥ ${rule.min}%)`);
    }
    if (rule.max !== undefined && pct > rule.max) {
      warnings.push(`${rule.label}: ${pctStr}% (meta ≤ ${rule.max}%)`);
      // Faixas que incluem HSK 1 (ex.: "HSK 1 ≤ 85%" no degrau 2.0) não geram lista — o problema é falta de HSK 2
      if (!(rule.levels?.includes(1) || rule.maxLevelInclusive !== undefined)) violatedMax.push(rule);
    }
  }

  // Palavras acima do nível ou em faixas que estouraram o máximo (excluindo temáticas) — guia de reescrita
  const aboveMap = new Map();
  for (const t of counted) {
    if (t.hskLevel > topLevel || violatedMax.some((r) => ruleMatches(r, t.hskLevel))) {
      const key = `${t.hanzi}(HSK${t.known === false ? "?" : t.hskLevel})`;
      aboveMap.set(key, (aboveMap.get(key) || 0) + 1);
    }
  }
  const aboveLevel = [...aboveMap.entries()].sort((a, b) => b[1] - a[1]).map(([k, c]) => `${k}×${c}`);

  return { warnings, aboveLevel, themeCount: themeTokens.length };
}

// ---------------------------------------------------------------------------
// Métricas do capítulo (tamanho, frases, palavras-alvo/revisão, vocabulário)
// ---------------------------------------------------------------------------
/**
 * @param {{ sentences: { id: string, zhText: string, tokens: any[] }[], targetWords?: string[], reviewWords?: string[] }} chapter
 */
export function validateChapterMetrics(chapter, spec, themeWords = []) {
  const warnings = [];
  const sentenceCount = chapter.sentences.length;
  const totalHanzi = chapter.sentences.reduce((sum, s) => sum + countHanzi(s.zhText), 0);

  if (sentenceCount < spec.minSentences || sentenceCount > spec.maxSentences) {
    warnings.push(`Frases: ${sentenceCount} (meta ${spec.label}: ${spec.minSentences}-${spec.maxSentences})`);
  }
  if (totalHanzi < spec.minChars || totalHanzi > spec.maxChars) {
    warnings.push(`Caracteres: ${totalHanzi} (meta ${spec.label}: ${spec.minChars}-${spec.maxChars})`);
  }

  const longSentences = chapter.sentences
    .map((s) => ({ id: s.id, len: countHanzi(s.zhText) }))
    .filter((s) => s.len > spec.maxSentenceHanzi);
  if (longSentences.length > 0) {
    warnings.push(
      `Frases > ${spec.maxSentenceHanzi} hanzi: ${longSentences.map((s) => `${s.id}(${s.len})`).join(", ")}`
    );
  }

  const fullText = chapter.sentences.map((s) => s.zhText).join("\n");
  const tokenCounts = new Map();
  const allTokens = [];
  for (const s of chapter.sentences) {
    for (const t of s.tokens) {
      allTokens.push(t);
      if (!t.isPunctuation) tokenCounts.set(t.hanzi, (tokenCounts.get(t.hanzi) || 0) + 1);
    }
  }

  const countOccurrences = (word) => {
    const byToken = tokenCounts.get(word) || 0;
    const byText = fullText.split(word).length - 1;
    return Math.max(byToken, byText);
  };

  const targetReport = [];
  for (const word of chapter.targetWords || []) {
    const c = countOccurrences(word);
    targetReport.push(`${word}:${c}`);
    if (c < 5) warnings.push(`Palavra-alvo "${word}" apareceu ${c}x (mínimo 5)`);
  }

  const reviewReport = [];
  for (const word of chapter.reviewWords || []) {
    const c = countOccurrences(word);
    reviewReport.push(`${word}:${c}`);
    if (c < 2) warnings.push(`Palavra de revisão "${word}" apareceu ${c}x (mínimo 2)`);
  }

  const vocab = validateVocabulary(allTokens, spec, themeWords);
  warnings.push(...vocab.warnings);

  return {
    sentenceCount,
    totalHanzi,
    warnings,
    targetReport,
    reviewReport,
    aboveLevel: vocab.aboveLevel,
    countOccurrences,
  };
}

// ---------------------------------------------------------------------------
// Quiz: referências de áudio por id de frase
// ---------------------------------------------------------------------------
/** Valida o comprehensionQuiz autoral (antes do áudio existir). */
export function validateQuiz(chapter) {
  const warnings = [];
  const quiz = chapter.comprehensionQuiz;
  if (!quiz || quiz.length === 0) return warnings; // app gera automaticamente

  const ids = new Set(chapter.sentences.map((s) => s.id));
  let hasListening = false;
  for (const q of quiz) {
    for (const ref of [q.audioSentenceId, q.audioSentenceEndId]) {
      if (ref && !ids.has(ref)) warnings.push(`Quiz ${q.id}: frase "${ref}" não existe no capítulo`);
    }
    const hasAudio = Boolean(q.audioSentenceId) || (q.audioStartMs !== undefined && q.audioEndMs !== undefined);
    if (q.type === "listening") {
      hasListening = true;
      if (!hasAudio) warnings.push(`Quiz ${q.id}: pergunta listening sem áudio (use audioSentenceId)`);
      if (q.promptZh) warnings.push(`Quiz ${q.id}: listening não deve ter promptZh (entrega a resposta)`);
    }
    if (q.type === "cloze" && !q.targetVocab) {
      warnings.push(`Quiz ${q.id}: cloze sem targetVocab (não dá para salvar no SRS)`);
    }
    if (!q.options?.some((o) => o.id === q.correctOptionId)) {
      warnings.push(`Quiz ${q.id}: correctOptionId "${q.correctOptionId}" não está nas opções`);
    }
  }
  if (!hasListening) warnings.push(`Quiz sem pergunta "listening" (obrigatória)`);
  return warnings;
}

/** Preenche audioStartMs/audioEndMs das perguntas a partir de audioSentenceId (após timestamps). */
export function resolveQuizAudio(chapter) {
  const warnings = [];
  const byId = new Map(chapter.sentences.map((s) => [s.id, s]));
  for (const q of chapter.comprehensionQuiz || []) {
    if (!q.audioSentenceId) {
      if (q.audioStartMs !== undefined && !(q.audioEndMs > q.audioStartMs)) {
        warnings.push(`Quiz ${q.id}: audioEndMs deve ser maior que audioStartMs`);
      }
      continue;
    }
    const first = byId.get(q.audioSentenceId);
    const last = byId.get(q.audioSentenceEndId || q.audioSentenceId);
    if (!first || !last) continue; // já reportado em validateQuiz
    q.audioStartMs = first.startMs;
    q.audioEndMs = last.endMs;
    if (!(q.audioEndMs > q.audioStartMs)) {
      warnings.push(`Quiz ${q.id}: timestamps inválidos para ${q.audioSentenceId} (${q.audioStartMs}-${q.audioEndMs})`);
    }
  }
  return warnings;
}

// ---------------------------------------------------------------------------
// Carregamento dos módulos TS de dados (sem tsx): transpila para .next/cache
// ---------------------------------------------------------------------------
export async function loadDataModules() {
  const ts = await import("typescript");
  const dataDir = path.join(ROOT, "src/data");
  const tempDir = path.join(ROOT, ".next/cache/story-build");
  fs.mkdirSync(tempDir, { recursive: true });

  const files = ["character-dictionary.ts", "word-lexicon.ts", "stories-raw.ts"]
    .map((f) => path.join(dataDir, f))
    .filter((f) => fs.existsSync(f));

  const storiesDir = path.join(dataDir, "stories");
  if (fs.existsSync(storiesDir)) {
    for (const entry of fs.readdirSync(storiesDir)) {
      if (entry.endsWith(".ts")) files.push(path.join(storiesDir, entry));
    }
  }

  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    const transpiled = ts.default.transpileModule(source, {
      compilerOptions: {
        module: ts.default.ModuleKind.ESNext,
        target: ts.default.ScriptTarget.ES2022,
      },
    });
    const code = transpiled.outputText.replace(/from "(\.\.?\/[^"]+)"/g, (m, p1) =>
      p1.endsWith(".mjs") || p1.endsWith(".json") ? m : `from "${p1}.mjs"`
    );
    const rel = path.relative(dataDir, file);
    const outPath = path.join(tempDir, rel.replace(/\.ts$/, ".mjs"));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, code, "utf8");
  }

  const load = (name) => import("file://" + path.join(tempDir, name).replace(/\\/g, "/"));
  const [raw, lexicon, dict] = await Promise.all([
    load("stories-raw.mjs"),
    load("word-lexicon.mjs"),
    load("character-dictionary.mjs"),
  ]);
  return {
    RAW_STORIES: raw.RAW_STORIES,
    WORD_LEXICON: lexicon.WORD_LEXICON,
    PUNCTUATION_SET: lexicon.PUNCTUATION_SET,
    CHARACTER_DICTIONARY: dict.CHARACTER_DICTIONARY,
  };
}

export function formatDistribution(distribution) {
  return distribution.map((d) => `HSK ${d.level}: ${d.percentage}% (${d.count})`).join(" | ");
}
