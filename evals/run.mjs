/**
 * evals/run.mjs — Runner principal de Evals do WenDu (文读)
 *
 * Uso (no PowerShell, prefira `node` direto):
 *   node evals/run.mjs                                     (avalia todas as histórias e grava no histórico)
 *   node evals/run.mjs --slug=<slug>                       (avalia uma história específica)
 *   node evals/run.mjs --slug=<slug> --chapter=<id>        (avalia um capítulo específico)
 *   node evals/run.mjs --no-save                           (não grava em history.jsonl)
 *   node evals/run.mjs --export-judge --slug=<slug> --chapter=<id>
 *                                                          (exporta pacote limpo para Etapa 2 na IDE)
 *   node evals/run.mjs --report                            (apenas regenera latest-report.md do histórico)
 */
import fs from "node:fs";
import path from "node:path";
import { loadDataModules, ROOT } from "../scripts/lib/story-core.mjs";
import { gradeChapterDeterministic, extractQualitativeContext } from "./graders/deterministic.mjs";
import {
  RESULTS_DIR,
  getGitCommit,
  readHistory,
  appendHistory,
  findPreviousDeterministic,
  formatDelta,
  avg,
  generateMarkdownReport,
} from "./lib/storage.mjs";

const args = process.argv.slice(2);
const SLUG = args.find((a) => a.startsWith("--slug="))?.slice("--slug=".length) ?? null;
const CHAPTER = args.find((a) => a.startsWith("--chapter="))?.slice("--chapter=".length) ?? null;
const NO_SAVE = args.includes("--no-save");
const REPORT_ONLY = args.includes("--report");
const EXPORT_JUDGE = args.includes("--export-judge");

async function main() {
  if (REPORT_ONLY) {
    const history = readHistory();
    const reportPath = generateMarkdownReport(history);
    console.log(`📄 Relatório atualizado em: ${path.relative(ROOT, reportPath)}`);
    return;
  }

  const modules = await loadDataModules();
  const stories = SLUG ? modules.RAW_STORIES.filter((s) => s.slug === SLUG) : modules.RAW_STORIES;
  if (SLUG && stories.length === 0) {
    throw new Error(`--slug=${SLUG} não encontrado em RAW_STORIES`);
  }

  const targets = [];
  for (const story of stories) {
    const chapters = CHAPTER
      ? story.chapters.filter((c) => c.id === CHAPTER || String(c.chapterNumber) === CHAPTER)
      : story.chapters;
    for (const ch of chapters) targets.push({ story, chapter: ch });
  }

  if (targets.length === 0) {
    throw new Error(`Nenhum capítulo encontrado para slug=${SLUG || "all"} chapter=${CHAPTER || "all"}`);
  }

  // Modo --export-judge: gera pacote limpo para o agente/subagentes da IDE avaliarem a Etapa 2
  if (EXPORT_JUDGE) {
    fs.mkdirSync(RESULTS_DIR, { recursive: true });
    const packets = targets.map(({ story, chapter }) => extractQualitativeContext(story, chapter));
    const outPath = path.join(RESULTS_DIR, "judge-input.json");
    fs.writeFileSync(outPath, JSON.stringify(packets.length === 1 ? packets[0] : packets, null, 2), "utf8");
    console.log(`📦 Pacote qualitativo exportado (${packets.length} capítulo(s)) em: ${path.relative(ROOT, outPath)}`);
    return;
  }

  const chapterResults = targets.map(({ story, chapter }) =>
    gradeChapterDeterministic(story, chapter, modules)
  );

  const totalChapters = chapterResults.length;
  const passedChapters = chapterResults.filter((c) => c.pass).length;
  const passRate = Number(((passedChapters / totalChapters) * 100).toFixed(1));

  const summary = {
    totalChapters,
    passedChapters,
    passRate,
    scores: {
      overall: avg(chapterResults.map((c) => c.scores.overall)),
      pedagogical: avg(chapterResults.map((c) => c.scores.pedagogical)),
      lexicon: avg(chapterResults.map((c) => c.scores.lexicon)),
      sentences: avg(chapterResults.map((c) => c.scores.sentences)),
      quiz: avg(chapterResults.map((c) => c.scores.quiz)),
    },
  };

  const scope = SLUG ? (CHAPTER ? `${SLUG}/${CHAPTER}` : SLUG) : "all";
  const history = readHistory();
  const prev = findPreviousDeterministic(history, scope);

  const record = {
    type: "deterministic",
    timestamp: new Date().toISOString(),
    commit: getGitCommit(),
    scope,
    summary,
    chapters: chapterResults,
  };

  console.log(`\n🧪 WenDu Evals (Determinístico) — escopo: ${scope} | commit: ${record.commit}`);
  console.log(
    `   Pass Rate: ${passedChapters}/${totalChapters} (${passRate}%, ${formatDelta(passRate, prev?.summary.passRate, "%")})`
  );
  console.log(
    `   Médias: Geral ${summary.scores.overall} (${formatDelta(summary.scores.overall, prev?.summary.scores.overall)})` +
      ` | Pedag ${summary.scores.pedagogical}` +
      ` | Léxico ${summary.scores.lexicon}` +
      ` | Frases ${summary.scores.sentences}` +
      ` | Quiz ${summary.scores.quiz}`
  );
  console.log("");

  for (const ch of chapterResults) {
    const icon = ch.pass ? "✅" : "⚠️ ";
    const totalIssues =
      ch.issues.pedagogical.length +
      ch.issues.lexicon.length +
      ch.issues.sentences.length +
      ch.issues.quiz.length;
    console.log(
      `   ${icon} ${ch.slug} / ${ch.chapterId} [${ch.specLabel}] -> Geral ${ch.scores.overall}` +
        ` (Pedag:${ch.scores.pedagogical} Léx:${ch.scores.lexicon} Fras:${ch.scores.sentences} Quiz:${ch.scores.quiz})` +
        (totalIssues ? ` · ${totalIssues} aviso(s)` : "")
    );
  }

  if (!NO_SAVE) {
    appendHistory(record);
    const updatedHistory = [...history, record];
    const reportPath = generateMarkdownReport(updatedHistory);
    console.log(`\n💾 Histórico atualizado: evals/results/history.jsonl`);
    console.log(`📄 Relatório gerado: ${path.relative(ROOT, reportPath)}`);
  } else {
    console.log(`\nℹ️  Modo --no-save: resultado não gravado em history.jsonl.`);
  }
}

main().catch((err) => {
  console.error(`❌ ${err.message}`);
  process.exit(1);
});
