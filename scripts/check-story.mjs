/**
 * scripts/check-story.mjs — validação rápida, SEM áudio e SEM escrever arquivos.
 *
 * Uso:
 *   npm run story:check -- --draft=content/stories/<slug>/ch-1.draft.txt   (rascunho em texto puro)
 *   npm run story:check -- --slug=<slug>                                   (história já tokenizada)
 *   npm run story:check                                                    (todas as histórias)
 *   Adicione --verbose para ver a segmentação de cada frase do rascunho.
 *
 * Formato do rascunho (uma frase por linha):
 *   @story quem-esta-la-fora   → opcional: história existente (herda degrau/themeWords e sugere revisão)
 *   @chapter 2
 *   @step 1                    → 1, 1.5, 2, 2.5, 3 (obrigatório se @story não tiver pedagogicalStep)
 *   @target 机器人 声音 听见
 *   @review 门 找
 *   @theme 机器人              → palavras temáticas acima do nível, máx. 3%
 *   // comentário
 *   门外有一个声音。
 *   我 听见 了 。               → espaços = segmentação manual, mais precisa
 *   (as anotações "→ ..." acima são só documentação; não as coloque no arquivo)
 *
 * Sai com código 1 se houver avisos.
 */
import fs from "node:fs";
import path from "node:path";
import {
  ROOT,
  STEP_SPECS,
  getStorySpec,
  computeHskDistribution,
  validateChapterMetrics,
  validateQuiz,
  loadDataModules,
  formatDistribution,
} from "./lib/story-core.mjs";

const args = process.argv.slice(2);
const VERBOSE = args.includes("--verbose");
const JSON_OUT = args.includes("--json");
const SLUG = args.find((a) => a.startsWith("--slug="))?.slice("--slug=".length) ?? null;
const DRAFTS = args.filter((a) => a.startsWith("--draft=")).map((a) => a.slice("--draft=".length));

const HANZI_RE = /[\u4e00-\u9fff]/;
const UNKNOWN_LEVEL = 6; // conservador: palavra sem nível conhecido conta como "muito acima"

// ---------------------------------------------------------------------------
// Segmentação do rascunho
// ---------------------------------------------------------------------------
function makeLookup(WORD_LEXICON, CHARACTER_DICTIONARY) {
  const maxLen = Math.max(...Object.keys(WORD_LEXICON).map((k) => k.length));
  const levelOf = (word) => {
    const entry = WORD_LEXICON[word];
    if (entry) return { level: entry.hskLevel, known: true };
    // Fallback: maior nível entre os caracteres (estimativa)
    let lvl = 0;
    for (const ch of word) {
      const c = CHARACTER_DICTIONARY[ch];
      lvl = Math.max(lvl, c?.hskLevel ?? UNKNOWN_LEVEL);
    }
    return { level: lvl || UNKNOWN_LEVEL, known: false };
  };
  return { maxLen, levelOf, has: (w) => Boolean(WORD_LEXICON[w]) };
}

function pushHanziRun(run, out, lookup, manual) {
  if (!run) return;
  if (manual) {
    const { level, known } = lookup.levelOf(run);
    out.push({ hanzi: run, hskLevel: level, known });
    return;
  }
  // Maior correspondência à esquerda no WORD_LEXICON
  let i = 0;
  const chars = Array.from(run);
  while (i < chars.length) {
    let matched = null;
    for (let len = Math.min(lookup.maxLen, chars.length - i); len >= 1; len--) {
      const sub = chars.slice(i, i + len).join("");
      if (lookup.has(sub)) {
        matched = sub;
        break;
      }
    }
    const word = matched ?? chars[i];
    const { level, known } = lookup.levelOf(word);
    out.push({ hanzi: word, hskLevel: level, known });
    i += Array.from(word).length;
  }
}

function segmentLine(line, lookup) {
  const manual = /\s/.test(line);
  const pieces = manual ? line.split(/\s+/).filter(Boolean) : [line];
  const tokens = [];
  for (const piece of pieces) {
    let run = "";
    for (const ch of piece) {
      if (HANZI_RE.test(ch)) {
        run += ch;
      } else {
        pushHanziRun(run, tokens, lookup, manual);
        run = "";
        tokens.push({ hanzi: ch, isPunctuation: true });
      }
    }
    pushHanziRun(run, tokens, lookup, manual);
  }
  return tokens;
}

function parseDraft(file, lookup) {
  const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const meta = { target: [], review: [], theme: [] };
  const sentences = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("//") || line.startsWith("#")) continue;
    if (line.startsWith("@")) {
      const [key, ...rest] = line.slice(1).split(/\s+/);
      if (["target", "review", "theme"].includes(key)) meta[key].push(...rest);
      else meta[key] = rest.join(" ");
      continue;
    }
    const id = `s${sentences.length + 1}`;
    const tokens = segmentLine(line, lookup);
    sentences.push({ id, zhText: line.replace(/\s+/g, ""), tokens });
  }
  return { meta, sentences };
}

// ---------------------------------------------------------------------------
// Relatórios
// ---------------------------------------------------------------------------
function printMetrics(prefix, metrics, distribution) {
  console.log(`${prefix}${metrics.sentenceCount} frases, ${metrics.totalHanzi} hanzi | ${formatDistribution(distribution)}`);
  if (metrics.targetReport.length) console.log(`   🎯 Alvo: ${metrics.targetReport.join(", ")}`);
  if (metrics.reviewReport.length) console.log(`   🔁 Revisão: ${metrics.reviewReport.join(", ")}`);
  if (metrics.aboveLevel.length) console.log(`   ⬆️  Acima do nível: ${metrics.aboveLevel.join(", ")}`);
}

function checkDraft(file, modules, lookup) {
  const abs = path.resolve(ROOT, file);
  if (!fs.existsSync(abs)) throw new Error(`Rascunho não encontrado: ${file}`);
  const { meta, sentences } = parseDraft(abs, lookup);
  const story = meta.story ? modules.RAW_STORIES.find((s) => s.slug === meta.story) : null;
  if (!JSON_OUT && meta.story && !story) {
    console.log(`ℹ️  @story ${meta.story} ainda não existe em RAW_STORIES (ok para história nova)`);
  }

  const stepRaw = meta.step ?? story?.pedagogicalStep;
  const step = stepRaw !== undefined ? Number(stepRaw) : undefined;
  if (step === undefined || !STEP_SPECS[step]) {
    throw new Error(`${file}: defina "@step" (1, 1.5, 2, 2.5 ou 3)`);
  }
  const spec = getStorySpec({ pedagogicalStep: step, targetHsk: Math.floor(step) });
  const themeWords = [...new Set([...(story?.themeWords || []), ...meta.theme])];
  const chapter = { sentences, targetWords: meta.target, reviewWords: meta.review };

  const metrics = validateChapterMetrics(chapter, spec, themeWords);
  const { distribution } = computeHskDistribution(sentences.flatMap((s) => s.tokens));

  // Palavras fora do léxico → precisam de entrada em WORD_LEXICON antes de tokenizar
  const unknown = new Map();
  for (const s of sentences) {
    for (const t of s.tokens) {
      if (!t.isPunctuation && !t.known) unknown.set(t.hanzi, (unknown.get(t.hanzi) || 0) + 1);
    }
  }

  if (JSON_OUT) {
    return {
      warningsCount: metrics.warnings.length,
      result: {
        file: path.relative(ROOT, abs),
        slug: meta.story || null,
        chapter: meta.chapter ? Number(meta.chapter) : null,
        step,
        specLabel: spec.label,
        pass: metrics.warnings.length === 0,
        warningsCount: metrics.warnings.length,
        sentenceCount: metrics.sentenceCount,
        totalHanzi: metrics.totalHanzi,
        distribution,
        targetReport: metrics.targetReport,
        reviewReport: metrics.reviewReport,
        aboveLevel: metrics.aboveLevel,
        unknownWords: [...unknown.entries()].map(([word, count]) => ({ word, count })),
        warnings: metrics.warnings,
      },
    };
  }

  console.log(`\n📝 Rascunho: ${path.relative(ROOT, abs)} — metas ${spec.label}${meta.chapter ? ` · capítulo ${meta.chapter}` : ""}`);
  printMetrics("   ", metrics, distribution);

  if (unknown.size) {
    console.log(
      `   🆕 Fora do WORD_LEXICON (nível estimado pelo caractere; adicionar antes de tokenizar): ${[...unknown.entries()]
        .map(([w, c]) => `${w}×${c}`)
        .join(", ")}`
    );
  }

  // Continuidade: vocabulário introduzido em capítulos anteriores
  if (story && meta.chapter) {
    const n = Number(meta.chapter);
    const prev = [...new Set(story.chapters.filter((c) => c.chapterNumber < n).flatMap((c) => c.targetWords || []))];
    if (prev.length) {
      console.log(
        `   📚 Já introduzidas antes (candidatas a @review): ${prev.map((w) => `${w}:${metrics.countOccurrences(w)}`).join(", ")}`
      );
    }
  }

  if (VERBOSE) {
    for (const s of sentences) {
      console.log(`   ${s.id}: ${s.tokens.map((t) => (t.isPunctuation ? t.hanzi : `${t.hanzi}${t.hskLevel > 1 ? `[${t.hskLevel}]` : ""}`)).join(" ")}`);
    }
  }

  for (const w of metrics.warnings) console.warn(`   ⚠️  ${w}`);
  if (metrics.warnings.length === 0) console.log("   ✅ Dentro das metas do degrau.");
  return { warningsCount: metrics.warnings.length, result: null };
}

function checkStory(story) {
  const spec = getStorySpec(story);
  console.log(`\n📖 ${story.slug} — metas ${spec.label}${spec.mode === "legacy" ? " (sem pedagogicalStep)" : ""}`);
  let total = 0;
  for (const chapter of story.chapters) {
    const metrics = validateChapterMetrics(chapter, spec, story.themeWords);
    metrics.warnings.push(...validateQuiz(chapter));
    const { distribution } = computeHskDistribution(chapter.sentences.flatMap((s) => s.tokens));
    printMetrics(` ├─ ${chapter.id}: `, metrics, distribution);
    for (const w of metrics.warnings) console.warn(`   ⚠️  ${w}`);
    total += metrics.warnings.length;
  }
  return total;
}

async function main() {
  const modules = await loadDataModules();
  let warnings = 0;

  if (DRAFTS.length) {
    const lookup = makeLookup(modules.WORD_LEXICON, modules.CHARACTER_DICTIONARY);
    const jsonResults = [];
    for (const d of DRAFTS) {
      const { warningsCount, result } = checkDraft(d, modules, lookup);
      warnings += warningsCount;
      if (result) jsonResults.push(result);
    }
    if (JSON_OUT) {
      console.log(JSON.stringify(jsonResults.length === 1 ? jsonResults[0] : jsonResults, null, 2));
      process.exit(warnings === 0 ? 0 : 1);
    }
  } else {
    const stories = SLUG ? modules.RAW_STORIES.filter((s) => s.slug === SLUG) : modules.RAW_STORIES;
    if (SLUG && stories.length === 0) throw new Error(`--slug=${SLUG} não encontrado em RAW_STORIES`);
    for (const story of stories) warnings += checkStory(story);
  }

  console.log(`\n${warnings === 0 ? "✅ Nenhum aviso." : `⚠️  ${warnings} aviso(s).`}`);
  process.exit(warnings === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(`❌ ${err.message}`);
  process.exit(2);
});
