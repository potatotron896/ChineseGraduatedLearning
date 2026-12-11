/**
 * evals/record-judge.mjs — Registra uma avaliação qualitativa (Etapa 2, via IDE) no histórico
 * e atualiza evals/results/latest-report.md.
 *
 * Uso:
 *   node evals/record-judge.mjs --input=evals/results/judge-output.json
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../scripts/lib/story-core.mjs";
import {
  getGitCommit,
  readHistory,
  appendHistory,
  findPreviousQualitative,
  formatDelta,
  avg,
  generateMarkdownReport,
} from "./lib/storage.mjs";

const REQUIRED_DIMS = ["naturalness", "coherence", "quizQuality", "ptAndEtymology"];
const PASS_THRESHOLD = 4.0;

const args = process.argv.slice(2);
const INPUT = args.find((a) => a.startsWith("--input="))?.slice("--input=".length) ?? null;

function validatePayload(data) {
  if (!data || typeof data !== "object") throw new Error("JSON inválido.");
  if (!data.slug || typeof data.slug !== "string") throw new Error("Campo obrigatório ausente: slug");
  if (!data.chapterId || typeof data.chapterId !== "string") throw new Error("Campo obrigatório ausente: chapterId");
  if (!data.scores || typeof data.scores !== "object") throw new Error("Campo obrigatório ausente: scores");

  const normalizedScores = {};
  for (const dim of REQUIRED_DIMS) {
    const val = Number(data.scores[dim]);
    if (!Number.isFinite(val) || val < 1 || val > 5) {
      throw new Error(`Nota inválida em scores.${dim}: deve ser um número entre 1 e 5`);
    }
    normalizedScores[dim] = Number(val.toFixed(1));
  }

  const issues = Array.isArray(data.issues)
    ? data.issues
        .filter((i) => i && typeof i.detail === "string")
        .map((i) => ({
          dimension: String(i.dimension || "general"),
          detail: i.detail.trim(),
        }))
    : [];

  const rawStep = data.step ?? data.phase;
  const parsedStep = rawStep !== undefined && rawStep !== null && rawStep !== "" ? Number(rawStep) : null;

  return {
    slug: data.slug.trim(),
    chapterId: data.chapterId.trim(),
    evaluator: String(data.evaluator || "ide-agent").trim(),
    ...(typeof data.skillVersion === "string" && data.skillVersion.trim()
      ? { skillVersion: data.skillVersion.trim() }
      : {}),
    ...(typeof data.benchmarkCase === "string" && data.benchmarkCase.trim()
      ? { benchmarkCase: data.benchmarkCase.trim() }
      : {}),
    ...(Number.isFinite(parsedStep) ? { step: parsedStep } : {}),
    ...(typeof data.model === "string" && data.model.trim() ? { model: data.model.trim() } : {}),
    scores: normalizedScores,
    issues,
  };
}

function main() {
  if (!INPUT) {
    throw new Error("Informe o arquivo JSON com --input=caminho/do/arquivo.json");
  }
  const abs = path.isAbsolute(INPUT) ? INPUT : path.join(ROOT, INPUT);
  if (!fs.existsSync(abs)) {
    throw new Error(`Arquivo não encontrado: ${abs}`);
  }

  const raw = JSON.parse(fs.readFileSync(abs, "utf8"));
  const items = Array.isArray(raw) ? raw : [raw];

  const history = readHistory();
  const added = [];

  for (const item of items) {
    const valid = validatePayload(item);
    const values = REQUIRED_DIMS.map((d) => valid.scores[d]);
    const average = avg(values, 2);
    const pass = values.every((v) => v >= PASS_THRESHOLD);
    const prev = findPreviousQualitative(history, valid.slug, valid.chapterId);

    const record = {
      type: "qualitative",
      timestamp: new Date().toISOString(),
      commit: getGitCommit(),
      slug: valid.slug,
      chapterId: valid.chapterId,
      evaluator: valid.evaluator,
      ...(valid.skillVersion ? { skillVersion: valid.skillVersion } : {}),
      ...(valid.benchmarkCase ? { benchmarkCase: valid.benchmarkCase } : {}),
      ...(valid.step !== undefined ? { step: valid.step } : {}),
      ...(valid.model ? { model: valid.model } : {}),
      scores: valid.scores,
      average,
      pass,
      issues: valid.issues,
    };

    appendHistory(record);
    history.push(record);
    added.push({ record, prev });

    console.log(
      `\n🧑‍⚖️ Eval Qualitativa registrada: ${record.slug} / ${record.chapterId} (${record.pass ? "✅ APROVADO" : "⚠️ ATENÇÃO"})`
    );
    console.log(
      `   Média: ${record.average}/5 (${formatDelta(record.average, prev?.average, "", 2)})` +
        ` | Nat: ${record.scores.naturalness}` +
        ` | Coer: ${record.scores.coherence}` +
        ` | Quiz: ${record.scores.quizQuality}` +
        ` | PT/Etim: ${record.scores.ptAndEtymology}`
    );
    if (record.issues.length > 0) {
      for (const iss of record.issues) {
        console.log(`   - [${iss.dimension}] ${iss.detail}`);
      }
    }
  }

  const reportPath = generateMarkdownReport(history);
  console.log(`\n💾 ${added.length} registro(s) salvo(s) em evals/results/history.jsonl`);
  console.log(`📄 Relatório atualizado: ${path.relative(ROOT, reportPath)}`);
}

try {
  main();
} catch (err) {
  console.error(`❌ ${err.message}`);
  process.exit(1);
}
