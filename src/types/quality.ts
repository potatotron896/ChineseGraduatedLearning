export interface QualityMeta {
  generatedAt: string;
  latestCommit: string | null;
  latestDeterministicAt: string | null;
  totalRuns: {
    deterministic: number;
    qualitative: number;
    draftGate: number;
  };
}

export interface QualityDimensionScores {
  overall: number;
  pedagogical: number;
  lexicon: number;
  sentences: number;
  quiz: number;
}

export interface QualityDimensionDeltas {
  overall: number | null;
  pedagogical: number | null;
  lexicon: number | null;
  sentences: number | null;
  quiz: number | null;
}

export interface QualitySummary {
  totalChapters: number;
  passedChapters: number;
  passRate: number;
  passRateDelta: number | null;
  scores: QualityDimensionScores;
  deltas: QualityDimensionDeltas;
}

export interface QualityIssueItem {
  dimension: string;
  detail: string;
}

export interface QualityQualitativeEval {
  timestamp: string;
  commit: string;
  evaluator: string;
  average: number;
  pass: boolean;
  scores: {
    naturalness: number;
    coherence: number;
    quizQuality: number;
    ptAndEtymology: number;
  };
  issues: QualityIssueItem[];
}

export interface QualityDraftAttempt {
  attempt: number;
  pass: boolean;
  changesSummary: string;
  deterministic: {
    pass: boolean;
    warningsCount: number;
    sentenceCount: number | null;
    totalHanzi: number | null;
    warnings: string[];
  };
  qualitative: {
    coherence: number;
    naturalness: number;
    rhythm: number;
    average: number;
    criticalPlotHoles: number;
    pass: boolean;
    issues: QualityIssueItem[];
  };
}

export interface QualityDraftGateEval {
  timestamp: string;
  commit: string;
  evaluator: string;
  step: number | null;
  maxAttempts: number;
  attemptsUsed: number;
  finalPass: boolean;
  finalScores: {
    deterministicPass: boolean;
    warningsCount: number;
    coherence: number;
    naturalness: number;
    rhythm: number;
    qualitativeAverage: number;
    criticalPlotHoles: number;
  };
  attempts: QualityDraftAttempt[];
}

export interface QualityChapter {
  slug: string;
  storyTitle: string;
  chapterId: string;
  chapterNumber: number;
  chapterTitlePt: string;
  specLabel: string;
  specMode: "graduated" | "legacy" | string;
  pass: boolean;
  scores: QualityDimensionScores;
  deltas: QualityDimensionDeltas;
  stats: {
    sentences: number;
    hanzi: number;
    totalWords: number;
    uniqueWords: number;
    uniqueChars: number;
    distribution: Array<{ level: number; count: number; percentage: number }>;
  };
  issues: {
    pedagogical: string[];
    lexicon: string[];
    sentences: string[];
    quiz: string[];
  };
  latestQualitative: QualityQualitativeEval | null;
  qualitativeHistory: QualityQualitativeEval[];
  latestDraftGate: QualityDraftGateEval | null;
}

export interface QualityStory {
  slug: string;
  titlePt: string;
  titleZh: string;
  targetHsk: number;
  category: string;
  specMode: "graduated" | "legacy" | string;
  averageOverall: number;
  passedChapters: number;
  totalChapters: number;
  chapters: QualityChapter[];
}

export interface SkillDimensionsAverage {
  naturalness: number | null;
  coherence: number | null;
  quizQuality: number | null;
  ptAndEtymology: number | null;
  rhythm: number | null;
}

export interface SkillVersionSummary {
  version: string;
  versionNumber: number;
  commit: string | null;
  date: string | null;
  description: string;
  sampleCount: number;
  qualitativeCount: number;
  draftGateCount: number;
  passRate: number;
  avgScore: number | null;
  dimensions: SkillDimensionsAverage;
  draftStats: {
    avgAttempts: number | null;
    firstPassWarningsAvg: number | null;
    finalWarningsAvg: number | null;
    firstPassRate: number | null;
  };
  deltaVsPrevious: {
    passRate: number | null;
    avgScore: number | null;
    naturalness: number | null;
    coherence: number | null;
  };
}

export interface SkillPhaseVersionCell {
  version: string;
  sampleCount: number;
  passRate: number;
  avgScore: number | null;
  minScore: number | null;
  maxScore: number | null;
  dimensions: SkillDimensionsAverage;
}

export interface SkillPhaseMatrixRow {
  phase: string;
  phaseLabel: string;
  byVersion: Record<string, SkillPhaseVersionCell | undefined>;
}

export interface SkillBenchmarkRun {
  id: string;
  type: "qualitative" | "draft-gate";
  timestamp: string;
  commit: string;
  slug: string;
  chapterId: string;
  skillVersion: string;
  benchmarkCase: string | null;
  phase: string | null;
  model: string | null;
  evaluator: string;
  pass: boolean;
  averageScore: number;
  scores: {
    naturalness?: number;
    coherence?: number;
    quizQuality?: number;
    ptAndEtymology?: number;
    rhythm?: number;
  };
  issues: QualityIssueItem[];
  draftGate?: {
    attemptsUsed: number;
    maxAttempts: number;
    firstPassWarnings: number | null;
    finalWarnings: number;
    criticalPlotHoles: number;
    attempts: QualityDraftAttempt[];
  };
}

export interface QualityBottleneck {
  dimension: string;
  label: string;
  count: number;
  percentage: number;
  topExamples: string[];
}

export interface MissingCharacterStat {
  hanzi: string;
  count: number;
  chapters: string[];
}

export interface QualityDiagnostics {
  bottlenecks: QualityBottleneck[];
  missingCharacters: MissingCharacterStat[];
}

export interface CatalogHistoryPoint {
  timestamp: string;
  commit: string;
  totalChapters: number;
  passedChapters: number;
  passRate: number;
  scores: QualityDimensionScores;
}

export interface QualityReport {
  meta: QualityMeta;
  summary: QualitySummary | null;
  stories: QualityStory[];
  skillComparison: {
    versions: SkillVersionSummary[];
    byPhase: SkillPhaseMatrixRow[];
    runs: SkillBenchmarkRun[];
  };
  diagnostics: QualityDiagnostics;
  catalogHistory: CatalogHistoryPoint[];
}
