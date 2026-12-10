/**
 * evals/graders/deterministic.mjs
 * Grader determinístico (custo zero) que transforma as regras do story-core
 * + cobertura de léxico/etimologia/frases/quiz em notas mensuráveis (0-100).
 */
import fs from "node:fs";
import path from "node:path";
import {
  ROOT,
  getStorySpec,
  computeHskDistribution,
  validateChapterMetrics,
  validateQuiz,
} from "../../scripts/lib/story-core.mjs";

const HANZI_CHAR_RE = /[\u4e00-\u9fff]/;

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Avalia um único capítulo nas 4 dimensões determinísticas.
 */
export function gradeChapterDeterministic(story, chapter, { WORD_LEXICON, CHARACTER_DICTIONARY }) {
  const spec = getStorySpec(story);
  const metrics = validateChapterMetrics(chapter, spec, story.themeWords || []);
  const allTokens = chapter.sentences.flatMap((s) => s.tokens || []);
  const { distribution, totalWords } = computeHskDistribution(allTokens);

  // 1. Pedagógico (HSK, tamanho, frases, palavras-alvo/revisão, temáticas)
  const pedagogicalIssues = [...metrics.warnings];
  const pedagogicalScore = clamp(100 - pedagogicalIssues.length * 15);

  // 2. Léxico & Etimologia (cobertura de palavras, caracteres e explicações)
  const lexiconIssues = [];
  const wordTokens = allTokens.filter((t) => !t.isPunctuation && HANZI_CHAR_RE.test(t.hanzi || ""));
  const uniqueWords = [...new Set(wordTokens.map((t) => t.hanzi))];
  const missingWords = [];
  const missingCompoundLogic = [];

  for (const w of uniqueWords) {
    const entry = WORD_LEXICON[w];
    if (!entry) {
      missingWords.push(w);
    } else if (Array.from(w).length > 1 && !entry.compoundLogicPt?.trim()) {
      missingCompoundLogic.push(w);
    }
  }

  const uniqueChars = [
    ...new Set(
      uniqueWords.flatMap((w) => Array.from(w).filter((ch) => HANZI_CHAR_RE.test(ch)))
    ),
  ];
  const missingChars = [];
  const missingFormation = [];

  for (const ch of uniqueChars) {
    const entry = CHARACTER_DICTIONARY[ch];
    if (!entry) {
      missingChars.push(ch);
    } else if (!entry.formationExplanationPt?.trim()) {
      missingFormation.push(ch);
    }
  }

  if (missingWords.length > 0) {
    lexiconIssues.push(
      `Palavras fora do WORD_LEXICON (${missingWords.length}): ${missingWords.slice(0, 8).join(", ")}${missingWords.length > 8 ? "..." : ""}`
    );
  }
  if (missingChars.length > 0) {
    lexiconIssues.push(
      `Caracteres fora do CHARACTER_DICTIONARY (${missingChars.length}): ${missingChars.slice(0, 10).join(", ")}${missingChars.length > 10 ? "..." : ""}`
    );
  }
  if (missingCompoundLogic.length > 0) {
    lexiconIssues.push(
      `Palavras compostas sem compoundLogicPt (${missingCompoundLogic.length}): ${missingCompoundLogic.slice(0, 6).join(", ")}${missingCompoundLogic.length > 6 ? "..." : ""}`
    );
  }
  if (missingFormation.length > 0) {
    lexiconIssues.push(
      `Caracteres sem formationExplanationPt (${missingFormation.length}): ${missingFormation.slice(0, 6).join(", ")}${missingFormation.length > 6 ? "..." : ""}`
    );
  }

  const wordCov = uniqueWords.length ? (uniqueWords.length - missingWords.length) / uniqueWords.length : 1;
  const charCov = uniqueChars.length ? (uniqueChars.length - missingChars.length) / uniqueChars.length : 1;
  const multiCharCount = uniqueWords.filter((w) => Array.from(w).length > 1 && WORD_LEXICON[w]).length;
  const compoundCov = multiCharCount ? (multiCharCount - missingCompoundLogic.length) / multiCharCount : 1;
  const knownCharCount = uniqueChars.length - missingChars.length;
  const formationCov = knownCharCount ? (knownCharCount - missingFormation.length) / knownCharCount : 1;

  const lexiconScore = clamp(
    (wordCov * 0.4 + charCov * 0.35 + compoundCov * 0.15 + formationCov * 0.1) * 100
  );

  // 3. Integridade das frases (zhText, pinyinText, translationPt, tokens)
  const sentenceIssues = [];
  let cleanSentences = 0;
  for (const s of chapter.sentences) {
    const sProblems = [];
    if (!s.zhText?.trim()) sProblems.push("sem zhText");
    if (!s.pinyinText?.trim()) sProblems.push("sem pinyinText");
    if (!s.translationPt?.trim()) sProblems.push("sem translationPt");
    if (!Array.isArray(s.tokens) || s.tokens.length === 0) sProblems.push("sem tokens");
    if (sProblems.length === 0) {
      cleanSentences += 1;
    } else if (sentenceIssues.length < 10) {
      sentenceIssues.push(`Frase ${s.id}: ${sProblems.join(", ")}`);
    }
  }
  const sentencesScore = chapter.sentences.length
    ? clamp((cleanSentences / chapter.sentences.length) * 100)
    : 0;

  // 4. Quiz (regras do story-core + integridade básica das opções/explicação)
  const quizIssues = [...validateQuiz(chapter)];
  const quiz = chapter.comprehensionQuiz || [];
  let quizScore;

  if (quiz.length === 0) {
    quizIssues.push("Sem comprehensionQuiz autoral (usando fallback automático)");
    quizScore = 50;
  } else {
    if (quiz.length < 3) {
      quizIssues.push(`Quiz com apenas ${quiz.length} pergunta(s) (recomendado ≥ 3)`);
    }
    for (const q of quiz) {
      if (!q.explanationPt?.trim()) {
        quizIssues.push(`Quiz ${q.id}: sem explanationPt`);
      }
      const opts = q.options || [];
      if (opts.length < 3) {
        quizIssues.push(`Quiz ${q.id}: menos de 3 opções (${opts.length})`);
      }
      const labels = opts.map((o) => `${o.labelZh || ""}|${o.labelPt || ""}`.trim().toLowerCase());
      if (new Set(labels).size !== labels.length) {
        quizIssues.push(`Quiz ${q.id}: opções duplicadas`);
      }
    }
    quizScore = clamp(100 - quizIssues.length * 20);
  }

  const overallScore = clamp(
    pedagogicalScore * 0.4 + lexiconScore * 0.25 + sentencesScore * 0.15 + quizScore * 0.2
  );

  const pass =
    pedagogicalIssues.length === 0 &&
    quizIssues.length === 0 &&
    sentenceIssues.length === 0 &&
    missingWords.length === 0 &&
    missingChars.length === 0 &&
    overallScore >= 85;

  return {
    slug: story.slug,
    storyTitle: story.titlePt || story.titleZh || story.slug,
    chapterId: chapter.id,
    chapterNumber: chapter.chapterNumber,
    specLabel: spec.label,
    specMode: spec.mode,
    stats: {
      sentences: metrics.sentenceCount,
      hanzi: metrics.totalHanzi,
      totalWords,
      uniqueWords: uniqueWords.length,
      uniqueChars: uniqueChars.length,
      distribution,
    },
    scores: {
      overall: overallScore,
      pedagogical: pedagogicalScore,
      lexicon: lexiconScore,
      sentences: sentencesScore,
      quiz: quizScore,
    },
    pass,
    issues: {
      pedagogical: pedagogicalIssues,
      lexicon: lexiconIssues,
      sentences: sentenceIssues,
      quiz: quizIssues,
    },
  };
}

/**
 * Extrai o pacote limpo de contexto para a Etapa 2 (LLM-as-a-Judge na IDE):
 * - chineseOnly: apenas o texto em mandarim (para avaliar naturalidade sem viés do PT)
 * - fullContext: frases com tradução, notas gramaticais, quiz e bíblia da série (se existir)
 */
export function extractQualitativeContext(story, chapter) {
  const biblePath = path.join(ROOT, "content/stories", story.slug, "bible.md");
  const bible = fs.existsSync(biblePath) ? fs.readFileSync(biblePath, "utf8") : null;

  return {
    slug: story.slug,
    storyTitle: story.titlePt || story.titleZh || story.slug,
    pedagogicalStep: story.pedagogicalStep ?? null,
    targetHsk: story.targetHsk,
    chapterId: chapter.id,
    chapterNumber: chapter.chapterNumber,
    chapterTitlePt: chapter.titlePt,
    chapterTitleZh: chapter.titleZh,
    hasBible: Boolean(bible),
    bible,
    chineseOnly: chapter.sentences.map((s) => `${s.id}: ${s.zhText}`).join("\n"),
    sentences: chapter.sentences.map((s) => ({
      id: s.id,
      zhText: s.zhText,
      pinyinText: s.pinyinText,
      translationPt: s.translationPt,
      literalPt: s.literalPt || null,
      grammarNotes: s.grammarNotes || [],
    })),
    quiz: chapter.comprehensionQuiz || [],
  };
}
