/**
 * evals/lib/storage.mjs
 * Persistência em JSONL (history.jsonl), comparação contra baseline e geração de relatório Markdown.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { ROOT } from "../../scripts/lib/story-core.mjs";
import { buildQualityReport } from "../../scripts/build-quality-data.mjs";

export const RESULTS_DIR = path.join(ROOT, "evals/results");
export const HISTORY_PATH = path.join(RESULTS_DIR, "history.jsonl");
export const LATEST_REPORT_PATH = path.join(RESULTS_DIR, "latest-report.md");

export function getGitCommit() {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "unknown";
  }
}

export function readHistory() {
  if (!fs.existsSync(HISTORY_PATH)) return [];
  const lines = fs.readFileSync(HISTORY_PATH, "utf8").split(/\r?\n/).filter((l) => l.trim());
  const records = [];
  for (const line of lines) {
    try {
      records.push(JSON.parse(line));
    } catch {
      // ignora linha corrompida
    }
  }
  return records;
}

export function appendHistory(record) {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  fs.appendFileSync(HISTORY_PATH, JSON.stringify(record) + "\n", "utf8");
}

export function findPreviousDeterministic(history, scope) {
  for (let i = history.length - 1; i >= 0; i--) {
    const r = history[i];
    if (r.type === "deterministic" && r.scope === scope) return r;
  }
  return null;
}

export function findPreviousQualitative(history, slug, chapterId) {
  for (let i = history.length - 1; i >= 0; i--) {
    const r = history[i];
    if (r.type === "qualitative" && r.slug === slug && r.chapterId === chapterId) return r;
  }
  return null;
}

export function findPreviousDraftGate(history, slug, chapterId) {
  for (let i = history.length - 1; i >= 0; i--) {
    const r = history[i];
    if (r.type === "draft-gate" && r.slug === slug && r.chapterId === chapterId) return r;
  }
  return null;
}

export function formatDelta(current, previous, suffix = "", decimals = 1) {
  if (previous === null || previous === undefined) return "baseline";
  const diff = Number((current - previous).toFixed(decimals));
  if (diff === 0) return `=0${suffix}`;
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff.toFixed(decimals).replace(/\.0$/, "")}${suffix}`;
}

export function avg(nums, decimals = 1) {
  if (!nums.length) return 0;
  const sum = nums.reduce((a, b) => a + b, 0);
  return Number((sum / nums.length).toFixed(decimals));
}

/**
 * Gera evals/results/latest-report.md consolidando a última rodada determinística
 * e as avaliações qualitativas (IDE judge) mais recentes de cada capítulo.
 */
export function generateMarkdownReport(history) {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });

  const detRuns = history.filter((r) => r.type === "deterministic");
  const qualRuns = history.filter((r) => r.type === "qualitative");
  const draftRuns = history.filter((r) => r.type === "draft-gate");

  // Última avaliação qualitativa por capítulo (slug::chapterId)
  const latestQualByChapter = new Map();
  for (const q of qualRuns) {
    latestQualByChapter.set(`${q.slug}::${q.chapterId}`, q);
  }

  // Último Eval Gate de rascunho por capítulo (slug::chapterId)
  const latestDraftByChapter = new Map();
  for (const d of draftRuns) {
    latestDraftByChapter.set(`${d.slug}::${d.chapterId}`, d);
  }

  const lines = [];
  lines.push("# Relatório de Evals — WenDu (文读)");
  lines.push("");
  lines.push(`> Atualizado em: ${new Date().toISOString()}`);
  lines.push("");

  // 1. Última rodada determinística
  const latestDet = detRuns[detRuns.length - 1] || null;
  if (latestDet) {
    const prevDet = [...detRuns]
      .slice(0, -1)
      .reverse()
      .find((r) => r.scope === latestDet.scope) || null;

    lines.push("## 1. Resumo Determinístico (Última Rodada)");
    lines.push("");
    lines.push(
      `- **Escopo:** \`${latestDet.scope}\` · **Commit:** \`${latestDet.commit}\` · **Data:** ${latestDet.timestamp}`
    );
    lines.push(
      `- **Capítulos avaliados:** ${latestDet.summary.totalChapters} · **Aprovados:** ${latestDet.summary.passedChapters}/${latestDet.summary.totalChapters} (**${latestDet.summary.passRate}%**, ${formatDelta(latestDet.summary.passRate, prevDet?.summary.passRate, "%")})`
    );
    lines.push("");
    lines.push("| Dimensão | Nota Média (0–100) | vs. Anterior |");
    lines.push("|---|---:|---:|");
    for (const [key, label] of [
      ["overall", "Geral"],
      ["pedagogical", "Pedagógico (HSK / Tamanho / Alvos)"],
      ["lexicon", "Léxico & Etimologia"],
      ["sentences", "Integridade das Frases"],
      ["quiz", "Quiz (Estrutura & Áudio)"],
    ]) {
      const cur = latestDet.summary.scores[key];
      const prev = prevDet?.summary.scores[key];
      lines.push(`| ${label} | **${cur}** | ${formatDelta(cur, prev)} |`);
    }
    lines.push("");

    // Tabela por capítulo
    lines.push("## 2. Detalhamento por Capítulo");
    lines.push("");
    lines.push("| História | Capítulo | Degrau | Geral | Pedag. | Léxico | Frases | Quiz | Status | Qualitativo (IDE) |");
    lines.push("|---|---|---|---:|---:|---:|---:|---:|---|---|");

    for (const ch of latestDet.chapters) {
      const q = latestQualByChapter.get(`${ch.slug}::${ch.chapterId}`);
      const qualStr = q
        ? `${q.pass ? "✅" : "⚠️"} ${q.average}/5 (N:${q.scores.naturalness} C:${q.scores.coherence} Q:${q.scores.quizQuality} E:${q.scores.ptAndEtymology})`
        : "—";
      lines.push(
        `| \`${ch.slug}\` | \`${ch.chapterId}\` | ${ch.specLabel} | **${ch.scores.overall}** | ${ch.scores.pedagogical} | ${ch.scores.lexicon} | ${ch.scores.sentences} | ${ch.scores.quiz} | ${ch.pass ? "✅" : "⚠️"} | ${qualStr} |`
      );
    }
    lines.push("");

    // Principais avisos encontrados
    const chaptersWithIssues = latestDet.chapters.filter(
      (c) =>
        c.issues.pedagogical.length +
          c.issues.lexicon.length +
          c.issues.sentences.length +
          c.issues.quiz.length >
        0
    );
    if (chaptersWithIssues.length > 0) {
      lines.push("## 3. Pontos de Atenção (Determinístico)");
      lines.push("");
      for (const ch of chaptersWithIssues) {
        lines.push(`### \`${ch.slug}\` / \`${ch.chapterId}\` (Nota ${ch.scores.overall})`);
        for (const [dim, list] of Object.entries(ch.issues)) {
          for (const item of list) {
            lines.push(`- **[${dim}]** ${item}`);
          }
        }
        lines.push("");
      }
    }
  } else {
    lines.push("_Nenhuma rodada determinística registrada ainda. Execute `node evals/run.mjs`._");
    lines.push("");
  }

  // 4. Avaliações qualitativas (IDE LLM-as-a-Judge)
  lines.push("## 4. Avaliações Qualitativas (IDE Judge)");
  lines.push("");
  if (latestQualByChapter.size === 0) {
    lines.push(
      "_Nenhuma avaliação qualitativa registrada ainda. Peça no chat da IDE para rodar a eval qualitativa de um capítulo usando `evals/rubrics/story-rubric.md`._"
    );
    lines.push("");
  } else {
    lines.push("| História | Capítulo | Média | Naturalidade | Coerência | Quiz | PT/Etimol. | Status | Avaliador | Data |");
    lines.push("|---|---|---:|---:|---:|---:|---:|---|---|---|");
    for (const q of latestQualByChapter.values()) {
      lines.push(
        `| \`${q.slug}\` | \`${q.chapterId}\` | **${q.average}/5** | ${q.scores.naturalness} | ${q.scores.coherence} | ${q.scores.quizQuality} | ${q.scores.ptAndEtymology} | ${q.pass ? "✅" : "⚠️"} | ${q.evaluator || "ide-agent"} | ${q.timestamp.slice(0, 10)} |`
      );
    }
    lines.push("");

    for (const q of latestQualByChapter.values()) {
      if (q.issues && q.issues.length > 0) {
        lines.push(`### Observações qualitativas — \`${q.slug}\` / \`${q.chapterId}\``);
        for (const iss of q.issues) {
          lines.push(`- **[${iss.dimension}]** ${iss.detail}`);
        }
        lines.push("");
      }
    }
  }

  // 5. Eval Gates de Rascunho (3 tentativas)
  lines.push("## 5. Eval Gates de Rascunho (até 3 tentativas)");
  lines.push("");
  if (latestDraftByChapter.size === 0) {
    lines.push(
      "_Nenhum Eval Gate de rascunho registrado ainda. Use `evals/rubrics/draft-rubric.md` durante a criação de capítulos e registre com `node evals/record-draft-eval.mjs`._"
    );
    lines.push("");
  } else {
    lines.push(
      "| História | Capítulo | Degrau | Tentativas | HSK/Det | Coerência | Mandarim | Ritmo | Média | Status | Data |"
    );
    lines.push("|---|---|---|---:|---|---:|---:|---:|---:|---|---|");
    for (const d of latestDraftByChapter.values()) {
      const f = d.finalScores;
      lines.push(
        `| \`${d.slug}\` | \`${d.chapterId}\` | ${d.step !== null && d.step !== undefined ? `HSK ${d.step}` : "—"} | ${d.attemptsUsed}/${d.maxAttempts} | ${f.deterministicPass ? "✅" : `⚠️ (${f.warningsCount}w)`} | ${f.coherence} | ${f.naturalness} | ${f.rhythm ?? "—"} | **${f.qualitativeAverage}/5** | ${d.finalPass ? "✅" : "⚠️"} | ${d.timestamp.slice(0, 10)} |`
      );
    }
    lines.push("");
  }

  // 6. Histórico recente (últimas 10 rodadas determinísticas)
  if (detRuns.length > 0) {
    lines.push("## 6. Histórico Recente (Determinístico)");
    lines.push("");
    lines.push("| Data | Commit | Escopo | Pass Rate | Geral | Pedag. | Léxico | Quiz |");
    lines.push("|---|---|---|---:|---:|---:|---:|---:|");
    for (const r of detRuns.slice(-10).reverse()) {
      lines.push(
        `| ${r.timestamp.slice(0, 16).replace("T", " ")} | \`${r.commit}\` | \`${r.scope}\` | ${r.summary.passRate}% | ${r.summary.scores.overall} | ${r.summary.scores.pedagogical} | ${r.summary.scores.lexicon} | ${r.summary.scores.quiz} |`
      );
    }
    lines.push("");
  }

  const content = lines.join("\n");
  fs.writeFileSync(LATEST_REPORT_PATH, content, "utf8");
  try {
    buildQualityReport({ historyRecords: history });
  } catch (err) {
    console.warn(`⚠️ Falha ao atualizar src/data/quality-report.json: ${err.message}`);
  }
  return LATEST_REPORT_PATH;
}
