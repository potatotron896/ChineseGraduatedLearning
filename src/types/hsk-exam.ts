export type HskStandardVersion = "2.0" | "3.0";

export type HskExamMode = "official" | "practice";

export type HskSectionId = "listening" | "reading";

export type HskPartType =
  | "listening_tf"
  | "listening_img3"
  | "listening_match_img"
  | "listening_mcq"
  | "reading_tf"
  | "reading_match_img"
  | "reading_match_dialogue"
  | "reading_fill_blank";

export interface HskAudioLine {
  /** F = voz feminina, M = voz masculina, N = narrador/pergunta */
  speaker: "F" | "M" | "N";
  text: string;
  pinyin: string;
  translationPt: string;
  audioUrl: string;
}

export interface HskKeyVocab {
  hanzi: string;
  pinyin: string;
  meaningPt: string;
  hskLevel: 1;
}

export interface HskImageAsset {
  id: string;
  src: string;
  altPt: string;
  tagsHsk: string[];
}

export type HskOptionLabel6 = "A" | "B" | "C" | "D" | "E" | "F";

export interface HskTextOption {
  label: HskOptionLabel6;
  hanzi: string;
  pinyin: string;
  translationPt?: string;
}

export interface HskImageOption {
  label: HskOptionLabel6;
  imageId: string;
}

interface HskBaseQuestion {
  /** Número oficial da questão: 1 a 40 */
  number: number;
  section: HskSectionId;
  part: 1 | 2 | 3 | 4;
  partType: HskPartType;
  /** Explicação clara em PT-BR exibida no gabarito */
  explanationPt: string;
  /** Palavras-chave HSK 1 para salvar direto no Vocabulário / SRS */
  keyVocab: HskKeyVocab[];
}

/** Listening Parte 1 (Q1-5): 1 frase falada + 1 imagem -> Verdadeiro (T) ou Falso (F) */
export interface ListeningTfQuestion extends HskBaseQuestion {
  partType: "listening_tf";
  audioLines: HskAudioLine[];
  imageId: string;
  correctAnswer: "T" | "F";
}

/** Listening Parte 2 (Q6-10): 1 frase falada + 3 imagens (A, B, C) */
export interface ListeningImg3Question extends HskBaseQuestion {
  partType: "listening_img3";
  audioLines: HskAudioLine[];
  imageOptions: [HskImageOption, HskImageOption, HskImageOption];
  correctAnswer: "A" | "B" | "C";
}

/** Listening Parte 3 (Q11-15): diálogo curto + banco compartilhado de imagens (A-E ou A-F) */
export interface ListeningMatchImgQuestion extends HskBaseQuestion {
  partType: "listening_match_img";
  audioLines: HskAudioLine[];
  correctAnswer: HskOptionLabel6;
}

/** Listening Parte 4 (Q16-20): fala/diálogo + pergunta + 3 opções de texto (A, B, C) */
export interface ListeningMcqQuestion extends HskBaseQuestion {
  partType: "listening_mcq";
  audioLines: HskAudioLine[];
  textOptions: [HskTextOption, HskTextOption, HskTextOption];
  correctAnswer: "A" | "B" | "C";
}

/** Reading Parte 1 (Q21-25): palavra/frase escrita + 1 imagem -> Verdadeiro (T) ou Falso (F) */
export interface ReadingTfQuestion extends HskBaseQuestion {
  partType: "reading_tf";
  promptHanzi: string;
  promptPinyin: string;
  promptTranslationPt: string;
  imageId: string;
  correctAnswer: "T" | "F";
}

/** Reading Parte 2 (Q26-30): frase escrita + banco compartilhado de imagens (A-E ou A-F) */
export interface ReadingMatchImgQuestion extends HskBaseQuestion {
  partType: "reading_match_img";
  promptHanzi: string;
  promptPinyin: string;
  promptTranslationPt: string;
  correctAnswer: HskOptionLabel6;
}

/** Reading Parte 3 (Q31-35): pergunta/fala escrita + banco compartilhado de respostas (A-E ou A-F) */
export interface ReadingMatchDialogueQuestion extends HskBaseQuestion {
  partType: "reading_match_dialogue";
  promptHanzi: string;
  promptPinyin: string;
  promptTranslationPt: string;
  correctAnswer: HskOptionLabel6;
}

/** Reading Parte 4 (Q36-40): frase/diálogo com lacuna (____) + banco compartilhado de palavras (A-E ou A-F) */
export interface ReadingFillBlankQuestion extends HskBaseQuestion {
  partType: "reading_fill_blank";
  /** Use "（  ）" para marcar a lacuna */
  promptHanzi: string;
  promptPinyin: string;
  promptTranslationPt: string;
  /** Opcional: se for mini-diálogo A/B, linha B separada */
  secondLineHanzi?: string;
  secondLinePinyin?: string;
  correctAnswer: HskOptionLabel6;
}

export type HskQuestion =
  | ListeningTfQuestion
  | ListeningImg3Question
  | ListeningMatchImgQuestion
  | ListeningMcqQuestion
  | ReadingTfQuestion
  | ReadingMatchImgQuestion
  | ReadingMatchDialogueQuestion
  | ReadingFillBlankQuestion;

export interface HskExamPartMeta {
  partNumber: 1 | 2 | 3 | 4;
  section: HskSectionId;
  partType: HskPartType;
  titlePt: string;
  titleZh: string;
  instructionPt: string;
  questionNumbers: number[];
  /** Banco compartilhado para partes de associação (L-P3, R-P2) */
  sharedImages?: HskImageOption[];
  /** Banco compartilhado de textos para R-P3 (respostas) e R-P4 (palavras) */
  sharedTextOptions?: HskTextOption[];
}

export interface HskExamDefinition {
  id: string;
  level: 1;
  standard: HskStandardVersion;
  titlePt: string;
  titleZh: string;
  subtitlePt: string;
  /** Tempo oficial em segundos */
  listeningDurationSeconds: number;
  readingDurationSeconds: number;
  passingScore: number;
  maxScore: number;
  parts: HskExamPartMeta[];
  questions: HskQuestion[];
}

export interface HskExamAttempt {
  id: string;
  examId: string;
  mode: HskExamMode;
  completedAt: string;
  durationSeconds: number;
  listeningScore: number;
  readingScore: number;
  totalScore: number;
  passed: boolean;
  answers: Record<number, string>;
}

