import test from "node:test";
import assert from "node:assert/strict";
import { buildQualityReport, detectBenchmarkMetadata } from "../scripts/build-quality-data.mjs";

test("auto-detects skillVersion, benchmarkCase, and phase for legacy benchmark slugs", () => {
  const m1 = detectBenchmarkMetadata({ slug: "bench-caso2-v4-8307d9f" });
  assert.equal(m1.skillVersion, "v4");
  assert.equal(m1.benchmarkCase, "caso2");
  assert.equal(m1.phase, null);

  const m2 = detectBenchmarkMetadata({ slug: "bench-caso2-v7-2f9cd90", step: 1.5 });
  assert.equal(m2.skillVersion, "v7");
  assert.equal(m2.benchmarkCase, "caso2");
  assert.equal(m2.phase, "1.5");

  const m3 = detectBenchmarkMetadata({
    slug: "custom-story-test",
    skillVersion: "v8",
    benchmarkCase: "fase2.0-hist3",
    phase: 2,
    model: "gemini-pro",
  });
  assert.equal(m3.skillVersion, "v8");
  assert.equal(m3.benchmarkCase, "fase2.0-hist3");
  assert.equal(m3.phase, "2.0");
  assert.equal(m3.model, "gemini-pro");
});

test("handles empty history gracefully", () => {
  const report = buildQualityReport({
    historyRecords: [],
    storiesIndex: [],
    skillIndexMd: "",
    writeOutput: false,
  });

  assert.equal(report.summary, null);
  assert.deepEqual(report.stories, []);
  assert.deepEqual(report.catalogHistory, []);
  assert.deepEqual(report.skillComparison.versions, []);
  assert.deepEqual(report.skillComparison.byPhase, []);
  assert.deepEqual(report.skillComparison.runs, []);
  assert.deepEqual(report.diagnostics.bottlenecks, []);
  assert.deepEqual(report.diagnostics.missingCharacters, []);
});

test("computes global and per-chapter deltas across multiple deterministic runs", () => {
  const storiesIndex = [
    {
      slug: "historia-teste",
      titlePt: "História Teste",
      titleZh: "测试故事",
      targetHsk: 1,
      category: "Cotidiano",
      chapters: [{ id: "ch-1", titlePt: "Capítulo 1" }],
    },
  ];

  const makeDet = (timestamp, commit, overall, quiz, pass) => ({
    type: "deterministic",
    timestamp,
    commit,
    scope: "all",
    summary: {
      totalChapters: 1,
      passedChapters: pass ? 1 : 0,
      passRate: pass ? 100 : 0,
      scores: { overall, pedagogical: 95, lexicon: 90, sentences: 100, quiz },
    },
    chapters: [
      {
        slug: "historia-teste",
        storyTitle: "História Teste",
        chapterId: "ch-1",
        chapterNumber: 1,
        specLabel: "HSK 1.0",
        specMode: "graduated",
        pass,
        scores: { overall, pedagogical: 95, lexicon: 90, sentences: 100, quiz },
        stats: {
          sentences: 20,
          hanzi: 250,
          totalWords: 180,
          uniqueWords: 80,
          uniqueChars: 95,
          distribution: [{ level: 1, count: 180, percentage: 100 }],
        },
        issues: {
          pedagogical: [],
          lexicon: pass ? [] : ["Caracteres sem entrada em CHARACTER_DICTIONARY: 茶, 馆"],
          sentences: [],
          quiz: pass ? [] : ["Sem comprehensionQuiz autoral"],
        },
      },
    ],
  });

  const historyRecords = [
    makeDet("2026-12-01T10:00:00.000Z", "aaa1111", 80, 50, false),
    makeDet("2026-12-02T10:00:00.000Z", "bbb2222", 95, 100, true),
  ];

  const report = buildQualityReport({
    historyRecords,
    storiesIndex,
    skillIndexMd: "",
    writeOutput: false,
  });

  assert.equal(report.catalogHistory.length, 2);
  assert.equal(report.summary.scores.overall, 95);
  assert.equal(report.summary.deltas.overall, 15);
  assert.equal(report.summary.deltas.quiz, 50);
  assert.equal(report.summary.passRateDelta, 100);

  const ch = report.stories[0].chapters[0];
  assert.equal(ch.deltas.overall, 15);
  assert.equal(ch.deltas.quiz, 50);
  assert.equal(ch.chapterTitlePt, "Capítulo 1");
});

test("aggregates multiple skill versions with 5+ tests per phase", () => {
  const historyRecords = [];

  // 5 tests in HSK 1.5 for v6 (3 pass, 2 fail)
  for (let i = 1; i <= 5; i++) {
    const pass = i <= 3;
    historyRecords.push({
      type: "qualitative",
      timestamp: `2026-12-05T10:0${i}:00.000Z`,
      commit: "v6hash",
      slug: `bench-fase1.5-hist${i}-v6`,
      chapterId: "ch-bench",
      skillVersion: "v6",
      step: 1.5,
      benchmarkCase: `hist${i}`,
      scores: {
        naturalness: pass ? 4.2 : 3.5,
        coherence: pass ? 4.0 : 3.5,
        quizQuality: 4.0,
        ptAndEtymology: 4.0,
      },
      average: pass ? 4.05 : 3.75,
      pass,
      issues: [],
    });
  }

  // 5 tests in HSK 1.5 for v7 via draft-gate (5 pass, 1st attempt fails on 2 of them)
  for (let i = 1; i <= 5; i++) {
    const firstPass = i <= 3;
    historyRecords.push({
      type: "draft-gate",
      timestamp: `2026-12-06T10:0${i}:00.000Z`,
      commit: "v7hash",
      slug: `bench-fase1.5-hist${i}-v7`,
      chapterId: "ch-bench",
      skillVersion: "v7",
      step: 1.5,
      benchmarkCase: `hist${i}`,
      maxAttempts: 3,
      attemptsUsed: firstPass ? 1 : 2,
      finalPass: true,
      finalScores: {
        deterministicPass: true,
        warningsCount: 0,
        coherence: 4.5,
        naturalness: 4.5,
        rhythm: 4.4,
        qualitativeAverage: 4.47,
        criticalPlotHoles: 0,
      },
      attempts: [
        {
          attempt: 1,
          deterministic: { pass: firstPass, warningsCount: firstPass ? 0 : 2, warnings: [] },
          qualitative: {
            coherence: 4.0,
            naturalness: 4.0,
            rhythm: 4.0,
            average: 4.0,
            criticalPlotHoles: 0,
            pass: true,
            issues: [],
          },
          pass: firstPass,
          changesSummary: "",
        },
      ],
    });
  }

  const report = buildQualityReport({
    historyRecords,
    storiesIndex: [],
    skillIndexMd: "| **v6** | `b9ff84a` | 2026-12-09 | SKILL | Modular |\n| **v7** | `2f9cd90` | 2026-12-10 | SKILL | Gate |",
    writeOutput: false,
  });

  assert.equal(report.skillComparison.versions.length, 2);
  const [v6, v7] = report.skillComparison.versions;
  assert.equal(v6.version, "v6");
  assert.equal(v6.sampleCount, 5);
  assert.equal(v6.passRate, 60);
  assert.equal(v6.description, "Modular");

  assert.equal(v7.version, "v7");
  assert.equal(v7.sampleCount, 5);
  assert.equal(v7.passRate, 100);
  assert.equal(v7.draftStats.firstPassRate, 60);
  assert.equal(v7.deltaVsPrevious.passRate, 40);

  const phaseRow = report.skillComparison.byPhase.find((p) => p.phase === "1.5");
  assert.ok(phaseRow);
  assert.equal(phaseRow.byVersion.v6.sampleCount, 5);
  assert.equal(phaseRow.byVersion.v7.sampleCount, 5);
  assert.equal(phaseRow.byVersion.v7.passRate, 100);
});

