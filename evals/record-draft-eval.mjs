/**
 * evals/record-draft-eval.mjs — Registra o resultado do Eval Gate de rascunho (até 3 tentativas)
 * em evals/results/history.jsonl (type: "draft-gate") e atualiza evals/results/latest-report.md.
 *
 * Uso:
 *   node evals/record-draft-eval.mjs --input=evals/results/draft-eval-output.json
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../scripts/lib/story-core.mjs";
import {
  getGitCommit,
  readHistory,
  appendHistory,
  findPreviousDraftGate,
  formatDelta,
  avg,
  generateMarkdownReport,
} from "./lib/storage.mjs";

const REQUIRED_QUAL_DIMS = ["coherence", "naturalness"];
const PASS_THRESHOLD = 4.0;

const args = process.argv.slice(2);
const INPUT = args.find((a) => a.startsWith("--input="))?.slice("--input=".length) ?? null;

function validateAttempt(raw, index) {
  if (!raw || typeof raw !== "object") {
    throw new Error(`Tentativa #${index + 1} inválida.`);
  }
  const attemptNum = Number(raw.attempt ?? index + 1);
  if (!Number.isInteger(attemptNum) || attemptNum < 1 || attemptNum > 10) {
    throw new Error(`Número de tentativa inválido na posição ${index + 1}.`);
  }

  const det = raw.deterministic;
  if (!det || typeof det !== "object") {
    throw new Error(`Tentativa #${attemptNum}: campo obrigatório ausente: deterministic`);
  }
  const detWarnings = Array.isArray(det.warnings) ? det.warnings.map(String) : [];
  const warningsCount = Number.isFinite(Number(det.warningsCount))
    ? Number(det.warningsCount)
    : detWarnings.length;
  const detPass = typeof det.pass === "boolean" ? det.pass : warningsCount === 0;

  const qual = raw.qualitative;
  if (!qual || typeof qual !== "object") {
    throw new Error(`Tentativa #${attemptNum}: campo obrigatório ausente: qualitative`);
  }

  const scores = {};
  for (const dim of REQUIRED_QUAL_DIMS) {
    const val = Number(qual[dim]);
    if (!Number.isFinite(val) || val < 1 || val > 5) {
      throw new Error(`Tentativa #${attemptNum}: nota inválida em qualitative.${dim} (deve ser 1–5)`);
    }
    scores[dim] = Number(val.toFixed(1));
  }

  let hasRhythm = false;
  if (qual.rhythm !== undefined && qual.rhythm !== null) {
    const rhythmVal = Number(qual.rhythm);
    if (!Number.isFinite(rhythmVal) || rhythmVal < 1 || rhythmVal > 5) {
      throw new Error(`Tentativa #${attemptNum}: nota inválida em qualitative.rhythm (deve ser 1–5)`);
    }
    scores.rhythm = Number(rhythmVal.toFixed(1));
    hasRhythm = true;
  }

  const activeDims = hasRhythm ? [...REQUIRED_QUAL_DIMS, "rhythm"] : REQUIRED_QUAL_DIMS;

  const criticalPlotHoles = Number.isFinite(Number(qual.criticalPlotHoles))
    ? Math.max(0, Math.trunc(Number(qual.criticalPlotHoles)))
    : 0;

  const issues = Array.isArray(qual.issues)
    ? qual.issues
        .filter((i) => i && typeof i.detail === "string")
        .map((i) => ({
          dimension: String(i.dimension || "general"),
          detail: i.detail.trim(),
        }))
    : [];

  const qualAverage = avg(activeDims.map((d) => scores[d]), 2);
  const qualPass =
    activeDims.every((d) => scores[d] >= PASS_THRESHOLD) && criticalPlotHoles === 0;
  const pass = detPass && qualPass;

  return {
    attempt: attemptNum,
    deterministic: {
      pass: detPass,
      warningsCount,
      sentenceCount: Number.isFinite(Number(det.sentenceCount)) ? Number(det.sentenceCount) : null,
      totalHanzi: Number.isFinite(Number(det.totalHanzi)) ? Number(det.totalHanzi) : null,
      distribution: Array.isArray(det.distribution) ? det.distribution : [],
      warnings: detWarnings,
    },
    qualitative: {
      coherence: scores.coherence,
      naturalness: scores.naturalness,
      ...(hasRhythm ? { rhythm: scores.rhythm } : {}),
      average: qualAverage,
      criticalPlotHoles,
      pass: qualPass,
      issues,
    },
    pass,
    changesSummary: typeof raw.changesSummary === "string" ? raw.changesSummary.trim() : "",
  };
}

function validatePayload(data) {
  if (!data || typeof data !== "object") throw new Error("JSON inválido.");
  if (!data.slug || typeof data.slug !== "string") throw new Error("Campo obrigatório ausente: slug");
  if (!data.chapterId || typeof data.chapterId !== "string") {
    throw new Error("Campo obrigatório ausente: chapterId");
  }
  if (!Array.isArray(data.attempts) || data.attempts.length === 0) {
    throw new Error("Campo obrigatório ausente ou vazio: attempts");
  }

  const maxAttempts = Number.isFinite(Number(data.maxAttempts)) ? Number(data.maxAttempts) : 3;
  const attempts = data.attempts.map((a, idx) => validateAttempt(a, idx));
  const last = attempts[attempts.length - 1];
  const rawStep = data.step ?? data.phase;
  const step = rawStep !== undefined && rawStep !== null && rawStep !== "" ? Number(rawStep) : null;

  return {
    slug: data.slug.trim(),
    chapterId: data.chapterId.trim(),
    step: Number.isFinite(step) ? step : null,
    evaluator: String(data.evaluator || "ide-subagents").trim(),
    ...(typeof data.skillVersion === "string" && data.skillVersion.trim()
      ? { skillVersion: data.skillVersion.trim() }
      : {}),
    ...(typeof data.benchmarkCase === "string" && data.benchmarkCase.trim()
      ? { benchmarkCase: data.benchmarkCase.trim() }
      : {}),
    ...(typeof data.model === "string" && data.model.trim() ? { model: data.model.trim() } : {}),
    maxAttempts,
    attemptsUsed: attempts.length,
    finalPass: last.pass,
    finalScores: {
      deterministicPass: last.deterministic.pass,
      warningsCount: last.deterministic.warningsCount,
      coherence: last.qualitative.coherence,
      naturalness: last.qualitative.naturalness,
      ...(last.qualitative.rhythm !== undefined ? { rhythm: last.qualitative.rhythm } : {}),
      qualitativeAverage: last.qualitative.average,
      criticalPlotHoles: last.qualitative.criticalPlotHoles,
    },
    attempts,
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
  let count = 0;

  for (const item of items) {
    const valid = validatePayload(item);
    const prev = findPreviousDraftGate(history, valid.slug, valid.chapterId);

    const record = {
      type: "draft-gate",
      timestamp: new Date().toISOString(),
      commit: getGitCommit(),
      ...valid,
    };

    appendHistory(record);
    history.push(record);
    count++;

    const f = record.finalScores;
    console.log(
      `\n🛡️ Eval Gate de Rascunho registrado: ${record.slug} / ${record.chapterId}` +
        `${record.step !== null ? ` (HSK ${record.step})` : ""}` +
        ` — ${record.finalPass ? "✅ APROVADO" : "⚠️ ESCAPE"} (${record.attemptsUsed}/${record.maxAttempts} tentativa(s))`
    );
    console.log(
      `   Final: Média Qual ${f.qualitativeAverage}/5 (${formatDelta(f.qualitativeAverage, prev?.finalScores?.qualitativeAverage, "", 2)})` +
        ` | Coer: ${f.coherence} | Nat: ${f.naturalness} | Ritmo: ${f.rhythm}` +
        ` | HSK/Det: ${f.deterministicPass ? "✅" : `⚠️ (${f.warningsCount} aviso(s))`}`
    );
    for (const att of record.attempts) {
      console.log(
        `   • Tentativa ${att.attempt}: ${att.pass ? "✅" : "⚠️"} ` +
          `HSK:${att.deterministic.pass ? "OK" : `${att.deterministic.warningsCount}w`} | ` +
          `Coer:${att.qualitative.coherence} Nat:${att.qualitative.naturalness} Ritmo:${att.qualitative.rhythm}`
      );
    }
  }

  const reportPath = generateMarkdownReport(history);
  console.log(`\n💾 ${count} registro(s) salvo(s) em evals/results/history.jsonl`);
  console.log(`📄 Relatório atualizado: ${path.relative(ROOT, reportPath)}`);
}

try {
  main();
} catch (err) {
  console.error(`❌ ${err.message}`);
  process.exit(1);
}

