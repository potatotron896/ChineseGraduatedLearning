import { HSK1_IMAGE_BANK } from "@/data/hsk1/image-bank";
import {
  BANK_LISTENING_DIALOGUE_IMG,
  BANK_LISTENING_IMG3,
  BANK_LISTENING_MCQ,
  BANK_LISTENING_TF,
  BANK_READING_DIALOGUE,
  BANK_READING_FILL_BLANK,
  BANK_READING_MATCH_IMG,
  BANK_READING_TF,
} from "@/data/hsk1/question-bank";
import type {
  HskExamDefinition,
  HskExamPartMeta,
  HskImageOption,
  HskQuestion,
  HskTextOption,
} from "@/types/hsk-exam";

const LETTERS_3: ("A" | "B" | "C")[] = ["A", "B", "C"];
const LETTERS_6: ("A" | "B" | "C" | "D" | "E" | "F")[] = ["A", "B", "C", "D", "E", "F"];

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistinct<T>(arr: readonly T[], count: number, keyFn?: (item: T) => string): T[] {
  const pool = shuffle(arr);
  const picked: T[] = [];
  const seen = new Set<string>();
  for (const item of pool) {
    const key = keyFn ? keyFn(item) : "";
    if (keyFn && seen.has(key)) continue;
    picked.push(item);
    if (keyFn) seen.add(key);
    if (picked.length === count) break;
  }
  return picked;
}

/**
 * Gera uma prova completa e inédita de HSK 1 (3.0) com 40 questões:
 * - Sorteio aleatório de questões a partir do banco expandido
 * - V/F dinâmico equilibrado (2-3 Verdadeiros / 2-3 Falsos) com troca de imagens
 * - Distratores sorteados e embaralhamento completo das letras A-E
 */
export function generateDynamicHsk1Exam(runNumber = 1): HskExamDefinition {
  const questions: HskQuestion[] = [];
  let qNum = 1;

  // -------------------------------------------------------------------------
  // 1. LISTENING PART 1 (Q1-5): V/F dinâmico
  // -------------------------------------------------------------------------
  const ltfItems = pickDistinct(BANK_LISTENING_TF, 5, (x) => x.trueImageId);
  const ltfTruthPattern = shuffle<"T" | "F">(
    Math.random() < 0.5 ? ["T", "T", "T", "F", "F"] : ["T", "T", "F", "F", "F"]
  );
  const usedLtfImages = new Set<string>();

  ltfItems.forEach((item, idx) => {
    const isTrue = ltfTruthPattern[idx] === "T";
    let imageId = item.trueImageId;
    if (!isTrue) {
      const candidates = shuffle(item.falseImageIds).filter((id) => !usedLtfImages.has(id));
      imageId = candidates[0] || item.falseImageIds[0];
    }
    usedLtfImages.add(imageId);

    const imgAlt = HSK1_IMAGE_BANK[imageId]?.altPt;
    questions.push({
      number: qNum++,
      section: "listening",
      part: 1,
      partType: "listening_tf",
      audioLines: item.audioLines,
      imageId,
      correctAnswer: isTrue ? "T" : "F",
      explanationPt: isTrue
        ? item.trueExplanationPt
        : `${item.falseExplanationPrefixPt}${imgAlt ? ` (A imagem mostra: ${imgAlt.toLowerCase()}.)` : ""}`,
      keyVocab: item.keyVocab,
    });
  });

  // -------------------------------------------------------------------------
  // 2. LISTENING PART 2 (Q6-10): 1 frase + 3 imagens (A/B/C)
  // -------------------------------------------------------------------------
  const li3Items = pickDistinct(BANK_LISTENING_IMG3, 5, (x) => x.correctImageId);
  for (const item of li3Items) {
    const distractors = pickDistinct(
      item.distractorImageIds.filter((id) => id !== item.correctImageId),
      2
    );
    const shuffledImages = shuffle([item.correctImageId, ...distractors]);
    const imageOptions = shuffledImages.map((imgId, idx) => ({
      label: LETTERS_3[idx],
      imageId: imgId,
    })) as [HskImageOption, HskImageOption, HskImageOption];

    const correctOpt = imageOptions.find((o) => o.imageId === item.correctImageId)!;
    questions.push({
      number: qNum++,
      section: "listening",
      part: 2,
      partType: "listening_img3",
      audioLines: item.audioLines,
      imageOptions,
      correctAnswer: correctOpt.label as "A" | "B" | "C",
      explanationPt: `${item.explanationPt} Alternativa correta: ${correctOpt.label}.`,
      keyVocab: item.keyVocab,
    });
  }

  // -------------------------------------------------------------------------
  // 3. LISTENING PART 3 (Q11-15): 5 diálogos + 6 imagens compartilhadas (A-F, 1 distrator)
  // -------------------------------------------------------------------------
  const ldiPicked6 = pickDistinct(BANK_LISTENING_DIALOGUE_IMG, 6, (x) => x.imageId);
  const ldiItems = ldiPicked6.slice(0, 5);
  const ldiShuffledImgs = shuffle(ldiPicked6.map((i) => i.imageId));
  const ldiSharedImages: HskImageOption[] = ldiShuffledImgs.map((imageId, idx) => ({
    label: LETTERS_6[idx],
    imageId,
  }));

  for (const item of ldiItems) {
    const match = ldiSharedImages.find((o) => o.imageId === item.imageId)!;
    questions.push({
      number: qNum++,
      section: "listening",
      part: 3,
      partType: "listening_match_img",
      audioLines: item.audioLines,
      correctAnswer: match.label,
      explanationPt: `${item.explanationPt} Corresponde à imagem ${match.label}.`,
      keyVocab: item.keyVocab,
    });
  }

  // -------------------------------------------------------------------------
  // 4. LISTENING PART 4 (Q16-20): fala + pergunta + 3 opções texto (A/B/C)
  // -------------------------------------------------------------------------
  const lmqItems = pickDistinct(BANK_LISTENING_MCQ, 5, (x) => x.id);
  for (const item of lmqItems) {
    const shuffledOpts = shuffle(item.options);
    const textOptions = shuffledOpts.map((opt, idx) => ({
      label: LETTERS_3[idx],
      hanzi: opt.hanzi,
      pinyin: opt.pinyin,
      translationPt: opt.translationPt,
    })) as [HskTextOption, HskTextOption, HskTextOption];

    const correctIdx = shuffledOpts.findIndex((o) => o.isCorrect);
    const correctLabel = LETTERS_3[correctIdx];

    questions.push({
      number: qNum++,
      section: "listening",
      part: 4,
      partType: "listening_mcq",
      audioLines: item.audioLines,
      textOptions,
      correctAnswer: correctLabel,
      explanationPt: `${item.explanationPt} Resposta correta: ${correctLabel}.`,
      keyVocab: item.keyVocab,
    });
  }

  // -------------------------------------------------------------------------
  // 5. READING PART 1 (Q21-25): Palavra/frase + imagem -> V/F dinâmico
  // -------------------------------------------------------------------------
  const rtfItems = pickDistinct(BANK_READING_TF, 5, (x) => x.trueImageId);
  const rtfTruthPattern = shuffle<"T" | "F">(
    Math.random() < 0.5 ? ["T", "T", "T", "F", "F"] : ["T", "T", "F", "F", "F"]
  );
  const usedRtfImages = new Set<string>();

  rtfItems.forEach((item, idx) => {
    const isTrue = rtfTruthPattern[idx] === "T";
    let imageId = item.trueImageId;
    if (!isTrue) {
      const candidates = shuffle(item.falseImageIds).filter((id) => !usedRtfImages.has(id));
      imageId = candidates[0] || item.falseImageIds[0];
    }
    usedRtfImages.add(imageId);

    const imgAlt = HSK1_IMAGE_BANK[imageId]?.altPt;
    questions.push({
      number: qNum++,
      section: "reading",
      part: 1,
      partType: "reading_tf",
      promptHanzi: item.promptHanzi,
      promptPinyin: item.promptPinyin,
      promptTranslationPt: item.promptTranslationPt,
      imageId,
      correctAnswer: isTrue ? "T" : "F",
      explanationPt: isTrue
        ? item.trueExplanationPt
        : `${item.falseExplanationPrefixPt}${imgAlt ? ` (A imagem mostra: ${imgAlt.toLowerCase()}.)` : ""}`,
      keyVocab: item.keyVocab,
    });
  });

  // -------------------------------------------------------------------------
  // 6. READING PART 2 (Q26-30): 5 frases + 6 imagens compartilhadas (A-F, 1 distrator)
  // -------------------------------------------------------------------------
  const rmiPicked6 = pickDistinct(BANK_READING_MATCH_IMG, 6, (x) => x.imageId);
  const rmiItems = rmiPicked6.slice(0, 5);
  const rmiShuffledImgs = shuffle(rmiPicked6.map((i) => i.imageId));
  const rmiSharedImages: HskImageOption[] = rmiShuffledImgs.map((imageId, idx) => ({
    label: LETTERS_6[idx],
    imageId,
  }));

  for (const item of rmiItems) {
    const match = rmiSharedImages.find((o) => o.imageId === item.imageId)!;
    questions.push({
      number: qNum++,
      section: "reading",
      part: 2,
      partType: "reading_match_img",
      promptHanzi: item.promptHanzi,
      promptPinyin: item.promptPinyin,
      promptTranslationPt: item.promptTranslationPt,
      correctAnswer: match.label,
      explanationPt: `${item.explanationPt} Corresponde à imagem ${match.label}.`,
      keyVocab: item.keyVocab,
    });
  }

  // -------------------------------------------------------------------------
  // 7. READING PART 3 (Q31-35): 5 perguntas + 6 respostas compartilhadas (A-F, 1 distrator)
  // -------------------------------------------------------------------------
  const rdlPicked6 = pickDistinct(BANK_READING_DIALOGUE, 6, (x) => x.topicGroup);
  const rdlItems = rdlPicked6.slice(0, 5);
  const rdlShuffledReplies = shuffle(rdlPicked6);
  const rdlSharedOptions: HskTextOption[] = rdlShuffledReplies.map((item, idx) => ({
    label: LETTERS_6[idx],
    hanzi: item.replyHanzi,
    pinyin: item.replyPinyin,
    translationPt: item.replyTranslationPt,
  }));

  for (const item of rdlItems) {
    const replyIdx = rdlShuffledReplies.findIndex((r) => r.id === item.id);
    const label = LETTERS_6[replyIdx];
    questions.push({
      number: qNum++,
      section: "reading",
      part: 3,
      partType: "reading_match_dialogue",
      promptHanzi: item.promptHanzi,
      promptPinyin: item.promptPinyin,
      promptTranslationPt: item.promptTranslationPt,
      correctAnswer: label,
      explanationPt: `${item.explanationPt} Resposta correta: ${label}.`,
      keyVocab: item.keyVocab,
    });
  }

  // -------------------------------------------------------------------------
  // 8. READING PART 4 (Q36-40): 5 lacunas + banco de 6 palavras (A-F, 1 distrator)
  // -------------------------------------------------------------------------
  const rfbPicked6 = pickDistinct(BANK_READING_FILL_BLANK, 6, (x) => x.slotGroup);
  const rfbItems = rfbPicked6.slice(0, 5);
  const rfbShuffledWords = shuffle(rfbPicked6);
  const rfbSharedOptions: HskTextOption[] = rfbShuffledWords.map((item, idx) => ({
    label: LETTERS_6[idx],
    hanzi: item.wordHanzi,
    pinyin: item.wordPinyin,
    translationPt: item.wordTranslationPt,
  }));

  for (const item of rfbItems) {
    const wordIdx = rfbShuffledWords.findIndex((w) => w.id === item.id);
    const label = LETTERS_6[wordIdx];
    questions.push({
      number: qNum++,
      section: "reading",
      part: 4,
      partType: "reading_fill_blank",
      promptHanzi: item.promptHanzi,
      promptPinyin: item.promptPinyin,
      secondLineHanzi: item.secondLineHanzi,
      secondLinePinyin: item.secondLinePinyin,
      promptTranslationPt: item.promptTranslationPt,
      correctAnswer: label,
      explanationPt: `${item.explanationPt} Palavra correta: ${label} (${item.wordHanzi}).`,
      keyVocab: item.keyVocab,
    });
  }

  const parts: HskExamPartMeta[] = [
    {
      partNumber: 1,
      section: "listening",
      partType: "listening_tf",
      titlePt: "Audição · Parte 1",
      titleZh: "听力 · 第一部分",
      instructionPt:
        "Ouça a frase e observe a imagem. Marque ✓ (Verdadeiro) se corresponderem, ou ✕ (Falso) caso contrário.",
      questionNumbers: [1, 2, 3, 4, 5],
    },
    {
      partNumber: 2,
      section: "listening",
      partType: "listening_img3",
      titlePt: "Audição · Parte 2",
      titleZh: "听力 · 第二部分",
      instructionPt:
        "Ouça a frase e escolha a imagem (A, B ou C) que melhor corresponde ao que foi dito.",
      questionNumbers: [6, 7, 8, 9, 10],
    },
    {
      partNumber: 3,
      section: "listening",
      partType: "listening_match_img",
      titlePt: "Audição · Parte 3",
      titleZh: "听力 · 第三部分",
      instructionPt:
        "Ouça cada diálogo curto entre duas pessoas e associe-o à imagem correspondente (A–F · 1 opção sobra).",
      questionNumbers: [11, 12, 13, 14, 15],
      sharedImages: ldiSharedImages,
    },
    {
      partNumber: 4,
      section: "listening",
      partType: "listening_mcq",
      titlePt: "Audição · Parte 4",
      titleZh: "听力 · 第四部分",
      instructionPt:
        "Ouça a fala e a pergunta em seguida. Escolha a resposta correta (A, B ou C).",
      questionNumbers: [16, 17, 18, 19, 20],
    },
    {
      partNumber: 1,
      section: "reading",
      partType: "reading_tf",
      titlePt: "Leitura · Parte 1",
      titleZh: "阅读 · 第一部分",
      instructionPt:
        "Leia a palavra ou frase e observe a imagem. Marque ✓ (Verdadeiro) se combinarem, ou ✕ (Falso) se não combinarem.",
      questionNumbers: [21, 22, 23, 24, 25],
    },
    {
      partNumber: 2,
      section: "reading",
      partType: "reading_match_img",
      titlePt: "Leitura · Parte 2",
      titleZh: "阅读 · 第二部分",
      instructionPt: "Leia cada frase e associe-a à imagem correta (A–F · 1 opção sobra).",
      questionNumbers: [26, 27, 28, 29, 30],
      sharedImages: rmiSharedImages,
    },
    {
      partNumber: 3,
      section: "reading",
      partType: "reading_match_dialogue",
      titlePt: "Leitura · Parte 3",
      titleZh: "阅读 · 第三部分",
      instructionPt: "Leia cada pergunta ou fala e associe-a à resposta mais natural (A–F · 1 opção sobra).",
      questionNumbers: [31, 32, 33, 34, 35],
      sharedTextOptions: rdlSharedOptions,
    },
    {
      partNumber: 4,
      section: "reading",
      partType: "reading_fill_blank",
      titlePt: "Leitura · Parte 4",
      titleZh: "阅读 · 第四部分",
      instructionPt:
        "Escolha a palavra correta no banco (A–F · 1 palavra sobra) para completar a lacuna de cada frase ou diálogo.",
      questionNumbers: [36, 37, 38, 39, 40],
      sharedTextOptions: rfbSharedOptions,
    },
  ];

  return {
    id: "dinamico",
    level: 1,
    standard: "3.0",
    titlePt: `Prova Dinâmica — HSK 1 (3.0)${runNumber > 1 ? ` #${runNumber}` : ""}`,
    titleZh: "HSK（一级）随机模拟试卷",
    subtitlePt:
      "Prova inédita gerada dinamicamente a partir do banco HSK 1 (3.0), com V/F variável, distratores sorteados e embaralhamento completo para evitar decoreba.",
    listeningDurationSeconds: 15 * 60,
    readingDurationSeconds: 17 * 60,
    passingScore: 120,
    maxScore: 200,
    parts,
    questions,
  };
}

