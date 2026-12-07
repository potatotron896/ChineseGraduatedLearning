import type {
  ChapterQuizOption,
  ChapterQuizQuestion,
  HskLevel,
  StoryChapter,
  StorySentence,
  StoryToken,
} from "@/types/story";

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let s = hashSeed(seedStr) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface CandidateTokenEntry {
  token: StoryToken;
  sentence: StorySentence;
  isKey: boolean;
}

function normalizeMeaning(m: string | undefined): string {
  return (m || "").trim().toLowerCase();
}

function maskPinyinToken(pinyinText: string, tokenPinyin: string | undefined): string | undefined {
  if (!tokenPinyin) return undefined;
  const parts = tokenPinyin.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return pinyinText;
  const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = parts.map(escapeRe).join("\\s*");
  const boundaryRe = new RegExp(`(?<![\\p{L}])${pattern}(?![\\p{L}])`, "iu");
  if (boundaryRe.test(pinyinText)) {
    return pinyinText.replace(boundaryRe, "____");
  }
  const fallbackRe = new RegExp(pattern, "i");
  return pinyinText.replace(fallbackRe, "____");
}

function countHanzi(text: string): number {
  return (text.match(/[\u4e00-\u9fff]/g) || []).length;
}

/**
 * Returns authored comprehensionQuiz if present on the chapter,
 * or deterministically generates 3 contextual challenges (Cloze, Listening, Vocab-in-Context)
 * directly from the chapter's own sentences, vocabulary, and audio timestamps.
 */
export function getChapterQuizQuestions(chapter: StoryChapter): ChapterQuizQuestion[] {
  if (chapter.comprehensionQuiz && chapter.comprehensionQuiz.length > 0) {
    return chapter.comprehensionQuiz;
  }

  const sentences = chapter.sentences || [];
  if (sentences.length < 3) return [];

  const keySet = new Set<string>([
    ...(chapter.targetWords || []),
    ...(chapter.keyVocabulary || []).map((k) => k.hanzi),
  ]);

  // Collect all valid word tokens across the chapter
  const uniqueTokensMap = new Map<string, CandidateTokenEntry>();
  const allCandidates: CandidateTokenEntry[] = [];

  for (const s of sentences) {
    if (!s.tokens || s.tokens.length === 0) continue;
    for (const t of s.tokens) {
      if (t.isPunctuation || !t.hanzi || !t.meaningPt || !t.pinyin) continue;
      if (countHanzi(t.hanzi) === 0) continue;
      const isKey = keySet.has(t.hanzi);
      const entry: CandidateTokenEntry = { token: t, sentence: s, isKey };
      allCandidates.push(entry);
      if (!uniqueTokensMap.has(t.hanzi)) {
        uniqueTokensMap.set(t.hanzi, entry);
      } else if (isKey) {
        uniqueTokensMap.set(t.hanzi, entry);
      }
    }
  }

  const uniqueTokens = Array.from(uniqueTokensMap.values());
  const questions: ChapterQuizQuestion[] = [];
  const usedSentenceIds = new Set<string>();
  const usedHanzi = new Set<string>();

  // Prioritize key/target words inside medium-length sentences
  const sortedKeyCandidates = seededShuffle(
    uniqueTokens.filter((e) => e.isKey && countHanzi(e.sentence.zhText) >= 5),
    `${chapter.id}:keys`
  );
  const fallbackCandidates = seededShuffle(
    uniqueTokens.filter(
      (e) => !e.isKey && countHanzi(e.token.hanzi) >= 2 && countHanzi(e.sentence.zhText) >= 5
    ),
    `${chapter.id}:fallback`
  );
  const orderedCandidates = [...sortedKeyCandidates, ...fallbackCandidates];

  // =========================================================
  // 1. CLOZE CONTEXTUAL (complete the blank in a real sentence)
  // =========================================================
  const clozeEntry = orderedCandidates.find(
    (e) => e.sentence.zhText.includes(e.token.hanzi)
  );
  if (clozeEntry) {
    const distractors = seededShuffle(
      uniqueTokens.filter(
        (u) =>
          u.token.hanzi !== clozeEntry.token.hanzi &&
          normalizeMeaning(u.token.meaningPt) !== normalizeMeaning(clozeEntry.token.meaningPt)
      ),
      `${chapter.id}:cloze-dist`
    ).slice(0, 3);

    if (distractors.length >= 2) {
      usedSentenceIds.add(clozeEntry.sentence.id);
      usedHanzi.add(clozeEntry.token.hanzi);

      const blankZh = clozeEntry.sentence.zhText.replace(clozeEntry.token.hanzi, " ____ ");
      const blankPinyin = maskPinyinToken(
        clozeEntry.sentence.pinyinText,
        clozeEntry.token.pinyin
      );

      const rawOptions: ChapterQuizOption[] = [
        {
          id: "opt-correct",
          labelZh: clozeEntry.token.hanzi,
          labelPinyin: clozeEntry.token.pinyin,
        },
        ...distractors.map((d, idx) => ({
          id: `opt-d-${idx}`,
          labelZh: d.token.hanzi,
          labelPinyin: d.token.pinyin,
        })),
      ];

      questions.push({
        id: `${chapter.id}-q-cloze`,
        type: "cloze",
        promptPt: "Complete a lacuna na frase deste capítulo:",
        promptZh: blankZh,
        promptPinyin: blankPinyin,
        hintPt: clozeEntry.sentence.translationPt,
        options: seededShuffle(rawOptions, `${chapter.id}:cloze-opts`),
        correctOptionId: "opt-correct",
        explanationPt: `「${clozeEntry.token.hanzi}」 (${clozeEntry.token.pinyin}) significa "${clozeEntry.token.meaningPt}". Frase completa: "${clozeEntry.sentence.translationPt}"`,
        audioStartMs: clozeEntry.sentence.startMs,
        audioEndMs: clozeEntry.sentence.endMs,
        targetVocab: {
          hanzi: clozeEntry.token.hanzi,
          pinyin: clozeEntry.token.pinyin || "",
          meaningPt: clozeEntry.token.meaningPt || "",
          compoundLogicPt: clozeEntry.token.compoundLogicPt,
          hskLevel: (clozeEntry.token.hskLevel || 1) as HskLevel,
          exampleSentenceZh: clozeEntry.sentence.zhText,
          exampleSentencePt: clozeEntry.sentence.translationPt,
        },
      });
    }
  }

  // =========================================================
  // 2. COMPREENSÃO AUDITIVA (audio clip -> PT translation)
  // =========================================================
  const listeningPool = seededShuffle(
    sentences.filter(
      (s) =>
        !usedSentenceIds.has(s.id) &&
        s.translationPt &&
        s.translationPt.trim().length >= 12 &&
        countHanzi(s.zhText) >= 5 &&
        s.endMs > s.startMs
    ),
    `${chapter.id}:listen`
  );
  const listenSentence = listeningPool[0];
  if (listenSentence) {
    const distSentences = seededShuffle(
      sentences.filter(
        (s) =>
          s.id !== listenSentence.id &&
          s.translationPt &&
          s.translationPt.trim().length >= 10 &&
          normalizeMeaning(s.translationPt) !== normalizeMeaning(listenSentence.translationPt)
      ),
      `${chapter.id}:listen-dist`
    ).slice(0, 3);

    if (distSentences.length >= 2) {
      usedSentenceIds.add(listenSentence.id);

      const rawOptions: ChapterQuizOption[] = [
        {
          id: "opt-correct",
          labelPt: listenSentence.translationPt,
        },
        ...distSentences.map((s, idx) => ({
          id: `opt-d-${idx}`,
          labelPt: s.translationPt,
        })),
      ];

      questions.push({
        id: `${chapter.id}-q-listening`,
        type: "listening",
        promptPt: "Ouça o trecho da narração. Qual é o significado correto desta frase?",
        hintPt: listenSentence.zhText,
        options: seededShuffle(rawOptions, `${chapter.id}:listen-opts`),
        correctOptionId: "opt-correct",
        explanationPt: `Frase ouvida: ${listenSentence.zhText} (${listenSentence.pinyinText}) → "${listenSentence.translationPt}"`,
        audioStartMs: listenSentence.startMs,
        audioEndMs: listenSentence.endMs,
      });
    }
  }

  // =========================================================
  // 3. VOCABULÁRIO EM CONTEXTO (highlighted word -> meaning)
  // =========================================================
  const vocabEntry =
    orderedCandidates.find(
      (e) =>
        !usedHanzi.has(e.token.hanzi) &&
        !usedSentenceIds.has(e.sentence.id) &&
        e.sentence.zhText.includes(e.token.hanzi)
    ) ||
    orderedCandidates.find(
      (e) => !usedHanzi.has(e.token.hanzi) && e.sentence.zhText.includes(e.token.hanzi)
    );

  if (vocabEntry) {
    const distractors = seededShuffle(
      uniqueTokens.filter(
        (u) =>
          u.token.hanzi !== vocabEntry.token.hanzi &&
          normalizeMeaning(u.token.meaningPt) !== normalizeMeaning(vocabEntry.token.meaningPt)
      ),
      `${chapter.id}:vocab-dist`
    ).slice(0, 3);

    if (distractors.length >= 2) {
      const highlightedZh = vocabEntry.sentence.zhText.replace(
        vocabEntry.token.hanzi,
        `【${vocabEntry.token.hanzi}】`
      );

      const rawOptions: ChapterQuizOption[] = [
        {
          id: "opt-correct",
          labelPt: vocabEntry.token.meaningPt,
        },
        ...distractors.map((d, idx) => ({
          id: `opt-d-${idx}`,
          labelPt: d.token.meaningPt,
        })),
      ];

      questions.push({
        id: `${chapter.id}-q-context`,
        type: "comprehension",
        promptPt: `Na frase do capítulo abaixo, o que significa 「${vocabEntry.token.hanzi}」?`,
        promptZh: highlightedZh,
        promptPinyin: vocabEntry.sentence.pinyinText,
        options: seededShuffle(rawOptions, `${chapter.id}:vocab-opts`),
        correctOptionId: "opt-correct",
        explanationPt: `「${vocabEntry.token.hanzi}」 (${vocabEntry.token.pinyin}) = "${vocabEntry.token.meaningPt}".${
          vocabEntry.token.compoundLogicPt ? ` ${vocabEntry.token.compoundLogicPt}` : ""
        }`,
        audioStartMs: vocabEntry.sentence.startMs,
        audioEndMs: vocabEntry.sentence.endMs,
        targetVocab: {
          hanzi: vocabEntry.token.hanzi,
          pinyin: vocabEntry.token.pinyin || "",
          meaningPt: vocabEntry.token.meaningPt || "",
          compoundLogicPt: vocabEntry.token.compoundLogicPt,
          hskLevel: (vocabEntry.token.hskLevel || 1) as HskLevel,
          exampleSentenceZh: vocabEntry.sentence.zhText,
          exampleSentencePt: vocabEntry.sentence.translationPt,
        },
      });
    }
  }

  return questions;
}

