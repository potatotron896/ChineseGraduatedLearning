/**
 * scripts/build-quality-data.mjs
 * Consolida evals/results/history.jsonl, src/data/stories-index.json e evals/skill-versions/INDEX.md
 * em src/data/quality-report.json para alimentar a página /qualidade.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT = path.resolve(__dirname, "..");

const DEFAULT_HISTORY_PATH = path.join(ROOT, "evals/results/history.jsonl");
const DEFAULT_STORIES_INDEX_PATH = path.join(ROOT, "src/data/stories-index.json");
const DEFAULT_SKILL_INDEX_PATH = path.join(ROOT, "evals/skill-versions/INDEX.md");
const DEFAULT_OUTPUT_PATH = path.join(ROOT, "src/data/quality-report.json");

function round(num, decimals = 1) {
  if (num === null || num === undefined || !Number.isFinite(num)) return null;
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

function avgOrNull(nums, decimals = 2) {
  const valid = nums.filter((n) => typeof n === "number" && Number.isFinite(n));
  if (valid.length === 0) return null;
  const sum = valid.reduce((a, b) => a + b, 0);
  return round(sum / valid.length, decimals);
}

function calcDelta(current, previous, decimals = 1) {
  if (
    current === null ||
    current === undefined ||
    previous === null ||
    previous === undefined ||
    !Number.isFinite(current) ||
    !Number.isFinite(previous)
  ) {
    return null;
  }
  return round(current - previous, decimals);
}

export function readHistoryFile(historyPath = DEFAULT_HISTORY_PATH) {
  if (!fs.existsSync(historyPath)) return [];
  const lines = fs
    .readFileSync(historyPath, "utf8")
    .split(/\r?\n/)
    .filter((l) => l.trim());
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

export function parseSkillVersionsIndex(mdText) {
  const map = new Map();
  if (!mdText) return map;

  const lines = mdText.split(/\r?\n/);
  for (const line of lines) {
    if (!line.trim().startsWith("|")) continue;
    const cols = line
      .split("|")
      .slice(1, -1)
      .map((c) => c.trim());
    if (cols.length < 5) continue;

    const versionMatch = cols[0].match(/\b(v\d+)\b/i);
    if (!versionMatch) continue;
    const version = versionMatch[1].toLowerCase();
    const commitMatch = cols[1].match(/`([^`]+)`/);
    const commit = commitMatch ? commitMatch[1] : cols[1] || null;
    const date = cols[2] || null;
    const description = cols[4]
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .trim();

    map.set(version, { version, commit, date, description });
  }
  return map;
}

export function detectBenchmarkMetadata(record) {
  const slug = String(record.slug || "");
  const explicitVersion =
    typeof record.skillVersion === "string" && record.skillVersion.trim()
      ? record.skillVersion.trim().toLowerCase()
      : null;
  const slugVersionMatch = slug.match(/(?:^|[-_])(v\d+)(?:[-_]|$)/i);
  const skillVersion = explicitVersion || (slugVersionMatch ? slugVersionMatch[1].toLowerCase() : null);

  const explicitCase =
    typeof record.benchmarkCase === "string" && record.benchmarkCase.trim()
      ? record.benchmarkCase.trim()
      : null;
  const slugCaseMatch = slug.match(/(?:^|[-_])(caso\d+)(?:[-_]|$)/i);
  const benchmarkCase = explicitCase || (slugCaseMatch ? slugCaseMatch[1].toLowerCase() : null);

  let phase = null;
  const rawPhase = record.step ?? record.phase;
  if (rawPhase !== undefined && rawPhase !== null && rawPhase !== "") {
    const num = Number(rawPhase);
    phase = Number.isFinite(num) ? num.toFixed(1) : String(rawPhase).trim();
  } else {
    const slugPhaseMatch = slug.match(/(?:fase|step|hsk)[-_]?(\d+(?:\.\d+)?)/i);
    if (slugPhaseMatch) {
      const num = Number(slugPhaseMatch[1]);
      phase = Number.isFinite(num) ? num.toFixed(1) : slugPhaseMatch[1];
    }
  }

  const model =
    typeof record.model === "string" && record.model.trim() ? record.model.trim() : null;

  return { skillVersion, benchmarkCase, phase, model };
}

function isBenchmarkRecord(record, meta, publishedSlugs) {
  const slug = String(record.slug || "");
  if (slug.startsWith("bench-")) return true;
  if ((meta.skillVersion || meta.benchmarkCase) && !publishedSlugs.has(slug)) return true;
  return false;
}

function buildDiagnostics(latestDet) {
  const dimLabels = {
    pedagogical: "Pedagógico (HSK / Tamanho / Alvos)",
    lexicon: "Léxico & Etimologia",
    sentences: "Integridade das Frases",
    quiz: "Quiz (Estrutura & Áudio)",
  };

  if (!latestDet || !Array.isArray(latestDet.chapters) || latestDet.chapters.length === 0) {
    return { bottlenecks: [], missingCharacters: [] };
  }

  const totalChapters = latestDet.chapters.length;
  const bottlenecks = [];

  for (const dim of Object.keys(dimLabels)) {
    const affected = [];
    const exampleCounts = new Map();

    for (const ch of latestDet.chapters) {
      const list = ch.issues?.[dim] || [];
      if (list.length > 0) {
        affected.push(ch);
        for (const msg of list) {
          const normalized = msg.replace(/\s*\([^)]*\)\s*$/, "").trim();
          exampleCounts.set(normalized, (exampleCounts.get(normalized) || 0) + 1);
        }
      }
    }

    if (affected.length > 0) {
      const topExamples = [...exampleCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([text, count]) => `${text} (${count}×)`);

      bottlenecks.push({
        dimension: dim,
        label: dimLabels[dim],
        count: affected.length,
        percentage: round((affected.length / totalChapters) * 100, 1),
        topExamples,
      });
    }
  }

  bottlenecks.sort((a, b) => b.count - a.count);

  const missingMap = new Map();
  for (const ch of latestDet.chapters) {
    const lexIssues = ch.issues?.lexicon || [];
    for (const msg of lexIssues) {
      const match = msg.match(/CHARACTER_DICTIONARY:\s*(.+)$/);
      if (!match) continue;
      const charsPart = match[1].replace(/\(\+\d+\s*outros?\)/gi, "");
      const chars = charsPart
        .split(/[,，\s]+/)
        .map((c) => c.trim())
        .filter((c) => /[\u4e00-\u9fff]/.test(c));
      const chRef = `${ch.slug}/${ch.chapterId}`;
      for (const hanzi of chars) {
        if (!missingMap.has(hanzi)) {
          missingMap.set(hanzi, { hanzi, count: 0, chapters: [] });
        }
        const entry = missingMap.get(hanzi);
        entry.count += 1;
        if (!entry.chapters.includes(chRef)) entry.chapters.push(chRef);
      }
    }
  }

  const missingCharacters = [...missingMap.values()].sort(
    (a, b) => b.count - a.count || a.hanzi.localeCompare(b.hanzi)
  );

  return { bottlenecks, missingCharacters };
}

function summarizeRunList(runs) {
  const passCount = runs.filter((r) => r.pass).length;
  const sampleCount = runs.length;
  const passRate = sampleCount > 0 ? round((passCount / sampleCount) * 100, 1) : 0;
  const avgScore = avgOrNull(runs.map((r) => r.averageScore), 2);
  const scoresList = runs.map((r) => r.averageScore).filter((n) => Number.isFinite(n));
  const minScore = scoresList.length > 0 ? round(Math.min(...scoresList), 2) : null;
  const maxScore = scoresList.length > 0 ? round(Math.max(...scoresList), 2) : null;

  const dimensions = {
    naturalness: avgOrNull(runs.map((r) => r.scores.naturalness), 2),
    coherence: avgOrNull(runs.map((r) => r.scores.coherence), 2),
    quizQuality: avgOrNull(runs.map((r) => r.scores.quizQuality), 2),
    ptAndEtymology: avgOrNull(runs.map((r) => r.scores.ptAndEtymology), 2),
    rhythm: avgOrNull(runs.map((r) => r.scores.rhythm), 2),
  };

  return { passRate, avgScore, minScore, maxScore, dimensions };
}

function buildSkillComparison(benchRuns, skillIndexMap) {
  const versionBuckets = new Map();

  for (const run of benchRuns) {
    const v = run.skillVersion || "unversioned";
    if (!versionBuckets.has(v)) versionBuckets.set(v, []);
    versionBuckets.get(v).push(run);
  }

  const parseVerNum = (v) => {
    const m = v.match(/^v(\d+)$/i);
    return m ? Number(m[1]) : 9999;
  };

  const sortedVersions = [...versionBuckets.keys()].sort((a, b) => parseVerNum(a) - parseVerNum(b));

  const versions = sortedVersions.map((version, idx) => {
    const runs = versionBuckets.get(version);
    const meta = skillIndexMap.get(version);
    const stats = summarizeRunList(runs);

    const qualCount = runs.filter((r) => r.type === "qualitative").length;
    const draftRuns = runs.filter((r) => r.type === "draft-gate");
    const draftCount = draftRuns.length;

    const draftStats = {
      avgAttempts: avgOrNull(draftRuns.map((r) => r.draftGate?.attemptsUsed), 2),
      firstPassWarningsAvg: avgOrNull(draftRuns.map((r) => r.draftGate?.firstPassWarnings), 1),
      finalWarningsAvg: avgOrNull(draftRuns.map((r) => r.draftGate?.finalWarnings), 1),
      firstPassRate:
        draftCount > 0
          ? round(
              (draftRuns.filter((r) => r.draftGate?.attempts?.[0]?.pass).length / draftCount) * 100,
              1
            )
          : null,
    };

    const prevSummary = idx > 0 ? null : null; // computed after map
    void prevSummary;

    return {
      version,
      versionNumber: parseVerNum(version),
      commit: meta?.commit ?? null,
      date: meta?.date ?? null,
      description: meta?.description ?? "Versão registrada em benchmark",
      sampleCount: runs.length,
      qualitativeCount: qualCount,
      draftGateCount: draftCount,
      passRate: stats.passRate,
      avgScore: stats.avgScore,
      dimensions: stats.dimensions,
      draftStats,
      deltaVsPrevious: {
        passRate: null,
        avgScore: null,
        naturalness: null,
        coherence: null,
      },
    };
  });

  for (let i = 1; i < versions.length; i++) {
    const cur = versions[i];
    const prev = versions[i - 1];
    cur.deltaVsPrevious = {
      passRate: calcDelta(cur.passRate, prev.passRate, 1),
      avgScore: calcDelta(cur.avgScore, prev.avgScore, 2),
      naturalness: calcDelta(cur.dimensions.naturalness, prev.dimensions.naturalness, 2),
      coherence: calcDelta(cur.dimensions.coherence, prev.dimensions.coherence, 2),
    };
  }

  // Matrix: Phase x Version
  const phaseBuckets = new Map();
  for (const run of benchRuns) {
    const phaseKey = run.phase || "unassigned";
    if (!phaseBuckets.has(phaseKey)) phaseBuckets.set(phaseKey, new Map());
    const verMap = phaseBuckets.get(phaseKey);
    const v = run.skillVersion || "unversioned";
    if (!verMap.has(v)) verMap.set(v, []);
    verMap.get(v).push(run);
  }

  const sortedPhases = [...phaseBuckets.keys()].sort((a, b) => {
    if (a === "unassigned") return 1;
    if (b === "unassigned") return -1;
    return Number(a) - Number(b);
  });

  const byPhase = sortedPhases.map((phase) => {
    const verMap = phaseBuckets.get(phase);
    const byVersion = {};
    for (const [version, runs] of verMap.entries()) {
      const stats = summarizeRunList(runs);
      byVersion[version] = {
        version,
        sampleCount: runs.length,
        passRate: stats.passRate,
        avgScore: stats.avgScore,
        minScore: stats.minScore,
        maxScore: stats.maxScore,
        dimensions: stats.dimensions,
      };
    }
    return {
      phase,
      phaseLabel: phase === "unassigned" ? "Sem Fase" : `HSK ${phase}`,
      byVersion,
    };
  });

  const runsSorted = [...benchRuns].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return { versions, byPhase, runs: runsSorted };
}

export function buildQualityReport(options = {}) {
  const historyRecords = options.historyRecords ?? readHistoryFile(options.historyPath);

  let storiesIndex = options.storiesIndex;
  if (!storiesIndex) {
    const idxPath = options.storiesIndexPath ?? DEFAULT_STORIES_INDEX_PATH;
    storiesIndex = fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath, "utf8")) : [];
  }

  let skillIndexMd = options.skillIndexMd;
  if (skillIndexMd === undefined) {
    const skillPath = options.skillIndexPath ?? DEFAULT_SKILL_INDEX_PATH;
    skillIndexMd = fs.existsSync(skillPath) ? fs.readFileSync(skillPath, "utf8") : "";
  }
  const skillIndexMap = parseSkillVersionsIndex(skillIndexMd);

  const storyMetaMap = new Map();
  const chapterMetaMap = new Map();
  for (const s of storiesIndex) {
    storyMetaMap.set(s.slug, s);
    for (const ch of s.chapters || []) {
      chapterMetaMap.set(`${s.slug}::${ch.id}`, ch);
    }
  }
  const publishedSlugs = new Set(storyMetaMap.keys());

  const detAllRuns = historyRecords.filter((r) => r.type === "deterministic" && r.scope === "all");
  const detAnyRuns = historyRecords.filter((r) => r.type === "deterministic");
  const qualRuns = historyRecords.filter((r) => r.type === "qualitative");
  const draftRuns = historyRecords.filter((r) => r.type === "draft-gate");

  const catalogHistory = detAllRuns.map((r) => ({
    timestamp: r.timestamp,
    commit: r.commit || "unknown",
    totalChapters: r.summary?.totalChapters ?? 0,
    passedChapters: r.summary?.passedChapters ?? 0,
    passRate: r.summary?.passRate ?? 0,
    scores: {
      overall: r.summary?.scores?.overall ?? 0,
      pedagogical: r.summary?.scores?.pedagogical ?? 0,
      lexicon: r.summary?.scores?.lexicon ?? 0,
      sentences: r.summary?.scores?.sentences ?? 0,
      quiz: r.summary?.scores?.quiz ?? 0,
    },
  }));

  const latestDet =
    detAllRuns.length > 0
      ? detAllRuns[detAllRuns.length - 1]
      : detAnyRuns.length > 0
        ? detAnyRuns[detAnyRuns.length - 1]
        : null;
  const prevDet = detAllRuns.length >= 2 ? detAllRuns[detAllRuns.length - 2] : null;

  const summary = latestDet
    ? {
        totalChapters: latestDet.summary.totalChapters,
        passedChapters: latestDet.summary.passedChapters,
        passRate: latestDet.summary.passRate,
        passRateDelta: calcDelta(latestDet.summary.passRate, prevDet?.summary?.passRate, 1),
        scores: { ...latestDet.summary.scores },
        deltas: {
          overall: calcDelta(latestDet.summary.scores.overall, prevDet?.summary?.scores?.overall, 1),
          pedagogical: calcDelta(
            latestDet.summary.scores.pedagogical,
            prevDet?.summary?.scores?.pedagogical,
            1
          ),
          lexicon: calcDelta(latestDet.summary.scores.lexicon, prevDet?.summary?.scores?.lexicon, 1),
          sentences: calcDelta(
            latestDet.summary.scores.sentences,
            prevDet?.summary?.scores?.sentences,
            1
          ),
          quiz: calcDelta(latestDet.summary.scores.quiz, prevDet?.summary?.scores?.quiz, 1),
        },
      }
    : null;

  // Separate catalog qualitative/draft runs from benchmark runs
  const catalogQualByChapter = new Map();
  const catalogDraftByChapter = new Map();
  const benchRuns = [];

  qualRuns.forEach((q, idx) => {
    const meta = detectBenchmarkMetadata(q);
    if (isBenchmarkRecord(q, meta, publishedSlugs)) {
      benchRuns.push({
        id: `qual-${idx}-${q.slug}-${q.chapterId}`,
        type: "qualitative",
        timestamp: q.timestamp,
        commit: q.commit || "unknown",
        slug: q.slug,
        chapterId: q.chapterId,
        skillVersion: meta.skillVersion || "unversioned",
        benchmarkCase: meta.benchmarkCase,
        phase: meta.phase,
        model: meta.model,
        evaluator: q.evaluator || "ide-agent",
        pass: Boolean(q.pass),
        averageScore: q.average ?? 0,
        scores: {
          naturalness: q.scores?.naturalness,
          coherence: q.scores?.coherence,
          quizQuality: q.scores?.quizQuality,
          ptAndEtymology: q.scores?.ptAndEtymology,
        },
        issues: Array.isArray(q.issues) ? q.issues : [],
      });
    } else {
      const key = `${q.slug}::${q.chapterId}`;
      if (!catalogQualByChapter.has(key)) catalogQualByChapter.set(key, []);
      catalogQualByChapter.get(key).push({
        timestamp: q.timestamp,
        commit: q.commit || "unknown",
        evaluator: q.evaluator || "ide-agent",
        average: q.average ?? 0,
        pass: Boolean(q.pass),
        scores: {
          naturalness: q.scores?.naturalness ?? 0,
          coherence: q.scores?.coherence ?? 0,
          quizQuality: q.scores?.quizQuality ?? 0,
          ptAndEtymology: q.scores?.ptAndEtymology ?? 0,
        },
        issues: Array.isArray(q.issues) ? q.issues : [],
      });
    }
  });

  draftRuns.forEach((d, idx) => {
    const meta = detectBenchmarkMetadata(d);
    if (isBenchmarkRecord(d, meta, publishedSlugs)) {
      const firstAtt = Array.isArray(d.attempts) && d.attempts.length > 0 ? d.attempts[0] : null;
      const allIssues = [];
      for (const att of d.attempts || []) {
        for (const iss of att.qualitative?.issues || []) {
          allIssues.push(iss);
        }
      }
      benchRuns.push({
        id: `draft-${idx}-${d.slug}-${d.chapterId}`,
        type: "draft-gate",
        timestamp: d.timestamp,
        commit: d.commit || "unknown",
        slug: d.slug,
        chapterId: d.chapterId,
        skillVersion: meta.skillVersion || "unversioned",
        benchmarkCase: meta.benchmarkCase,
        phase: meta.phase,
        model: meta.model,
        evaluator: d.evaluator || "ide-subagents",
        pass: Boolean(d.finalPass),
        averageScore: d.finalScores?.qualitativeAverage ?? 0,
        scores: {
          naturalness: d.finalScores?.naturalness,
          coherence: d.finalScores?.coherence,
          rhythm: d.finalScores?.rhythm,
        },
        issues: allIssues,
        draftGate: {
          attemptsUsed: d.attemptsUsed ?? (d.attempts ? d.attempts.length : 0),
          maxAttempts: d.maxAttempts ?? 3,
          firstPassWarnings: firstAtt?.deterministic?.warningsCount ?? null,
          finalWarnings: d.finalScores?.warningsCount ?? 0,
          criticalPlotHoles: d.finalScores?.criticalPlotHoles ?? 0,
          attempts: Array.isArray(d.attempts) ? d.attempts : [],
        },
      });
    } else {
      const key = `${d.slug}::${d.chapterId}`;
      catalogDraftByChapter.set(key, d);
    }
  });

  // Map previous deterministic chapters for per-chapter deltas
  const prevChapterMap = new Map();
  if (prevDet && Array.isArray(prevDet.chapters)) {
    for (const ch of prevDet.chapters) {
      prevChapterMap.set(`${ch.slug}::${ch.chapterId}`, ch);
    }
  }

  // Group chapters into stories
  const storiesMap = new Map();
  if (latestDet && Array.isArray(latestDet.chapters)) {
    for (const ch of latestDet.chapters) {
      const key = `${ch.slug}::${ch.chapterId}`;
      const prevCh = prevChapterMap.get(key);
      const storyMeta = storyMetaMap.get(ch.slug);
      const chMeta = chapterMetaMap.get(key);
      const qualHistory = catalogQualByChapter.get(key) || [];
      const latestQual = qualHistory.length > 0 ? qualHistory[qualHistory.length - 1] : null;
      const latestDraft = catalogDraftByChapter.get(key) || null;

      const enrichedChapter = {
        slug: ch.slug,
        storyTitle: ch.storyTitle || storyMeta?.titlePt || ch.slug,
        chapterId: ch.chapterId,
        chapterNumber: ch.chapterNumber,
        chapterTitlePt: chMeta?.titlePt || `Capítulo ${ch.chapterNumber}`,
        specLabel: ch.specLabel,
        specMode: ch.specMode || "legacy",
        pass: Boolean(ch.pass),
        scores: { ...ch.scores },
        deltas: {
          overall: calcDelta(ch.scores.overall, prevCh?.scores?.overall, 1),
          pedagogical: calcDelta(ch.scores.pedagogical, prevCh?.scores?.pedagogical, 1),
          lexicon: calcDelta(ch.scores.lexicon, prevCh?.scores?.lexicon, 1),
          sentences: calcDelta(ch.scores.sentences, prevCh?.scores?.sentences, 1),
          quiz: calcDelta(ch.scores.quiz, prevCh?.scores?.quiz, 1),
        },
        stats: ch.stats,
        issues: ch.issues || { pedagogical: [], lexicon: [], sentences: [], quiz: [] },
        latestQualitative: latestQual,
        qualitativeHistory: qualHistory,
        latestDraftGate: latestDraft,
      };

      if (!storiesMap.has(ch.slug)) {
        storiesMap.set(ch.slug, {
          slug: ch.slug,
          titlePt: storyMeta?.titlePt || ch.storyTitle || ch.slug,
          titleZh: storyMeta?.titleZh || "",
          targetHsk: storyMeta?.targetHsk ?? 1,
          category: storyMeta?.category || "Geral",
          specMode: ch.specMode || "legacy",
          averageOverall: 0,
          passedChapters: 0,
          totalChapters: 0,
          chapters: [],
        });
      }
      storiesMap.get(ch.slug).chapters.push(enrichedChapter);
    }
  }

  const stories = [...storiesMap.values()].map((story) => {
    story.chapters.sort((a, b) => a.chapterNumber - b.chapterNumber);
    story.totalChapters = story.chapters.length;
    story.passedChapters = story.chapters.filter((c) => c.pass).length;
    story.averageOverall = avgOrNull(story.chapters.map((c) => c.scores.overall), 1) ?? 0;
    return story;
  });

  const latestRecord = historyRecords.length > 0 ? historyRecords[historyRecords.length - 1] : null;

  const report = {
    meta: {
      generatedAt: new Date().toISOString(),
      latestCommit: latestDet?.commit || latestRecord?.commit || null,
      latestDeterministicAt: latestDet?.timestamp || null,
      totalRuns: {
        deterministic: detAnyRuns.length,
        qualitative: qualRuns.length,
        draftGate: draftRuns.length,
      },
    },
    summary,
    stories,
    skillComparison: buildSkillComparison(benchRuns, skillIndexMap),
    diagnostics: buildDiagnostics(latestDet),
    catalogHistory,
  };

  if (options.writeOutput !== false) {
    const outPath = options.outputPath ?? DEFAULT_OUTPUT_PATH;
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2), "utf8");
  }

  return report;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  const report = buildQualityReport();
  console.log(
    `✅ quality-report.json gerado: ${report.stories.length} história(s), ` +
      `${report.summary?.totalChapters ?? 0} capítulo(s), ` +
      `${report.skillComparison.versions.length} versão(ões) da skill, ` +
      `${report.skillComparison.runs.length} benchmark(s).`
  );
}

