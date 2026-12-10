export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type ChineseFontMode = "app" | "school" | "book";
export type PinyinDisplayMode = "on" | "hover" | "off";

export type StoryCategory =
  | "Cotidiano"
  | "Cultura & Folclore"
  | "Mistério & Aventura"
  | "Mistério & Suspense"
  | "Mistério & Sci-Fi"
  | "Viagem & Gastronomia"
  | "Diálogos Práticos";

/**
 * Radial / Component breakdown of a single Chinese Character (Hanzi)
 */
export interface CharacterComponent {
  symbol: string;       // e.g., "月 (肉)" or "氵"
  pinyin: string;       // e.g., "ròu" or "shuǐ"
  meaningPt: string;    // e.g., "carne / órgão do corpo" or "água (radical de 3 gotas)"
  role: "semântico" | "fonético" | "pictográfico" | "estrutural";
}

/**
 * Deep breakdown of a single Hanzi character
 */
export interface CharacterEtymology {
  char: string;                     // e.g., "脑"
  pinyin: string;                   // e.g., "nǎo"
  hskLevel: HskLevel;               // e.g., 1
  isolatedMeaningPt: string;        // O que significa isoladamente: "cérebro / mente / cabeça"
  formationExplanationPt: string;   // Como o símbolo é formado: "Ideograma fono-semântico: radical 月 (carne/órgão) à esquerda indicando parte do corpo + componente 亠/凶 à direita representando a calota craniana."
  components: CharacterComponent[]; // Decomposição em radicais/partes
  commonExamples?: {
    word: string;
    pinyin: string;
    meaningPt: string;
  }[];
}

/**
 * A word token inside a sentence (can be 1 or multiple characters, or punctuation)
 */
export interface StoryToken {
  id: string;                       // Unique token ID in chapter (e.g. "s1-t0")
  hanzi: string;                    // e.g., "电脑" or "。"
  isPunctuation?: boolean;
  pinyin?: string;                  // e.g., "diànnǎo"
  hskLevel?: HskLevel;              // e.g., 1 (in HSK 3.0)
  meaningPt?: string;               // O que significam juntos no contexto: "computador"
  partOfSpeech?: string;            // e.g., "substantivo", "verbo", "classificador (量词)"
  compoundLogicPt?: string;         // A partir de quais palavras é formado e por que juntas significam isso: "电 (eletricidade) + 脑 (cérebro) = 'cérebro elétrico' → computador."
  characters?: CharacterEtymology[]; // Detalhes de cada caractere que compõe a palavra
  startMs?: number;                 // Audio start timestamp in milliseconds
  endMs?: number;                   // Audio end timestamp in milliseconds
}

export interface GrammarNote {
  pattern: string;                  // e.g., "Sujeito + Tempo + Lugar + Verbo" ou "Classificador 本 (běn)"
  explanationPt: string;            // Explicação clara da estrutura gramatical na frase
  hskLevel: HskLevel;
}

export interface StorySentence {
  id: string;
  zhText: string;                   // Frase completa em chinês
  pinyinText: string;               // Frase completa em Pinyin
  translationPt: string;            // Tradução natural para o Português
  literalPt?: string;               // Tradução estrutural literal opcional para estudo
  grammarNotes?: GrammarNote[];     // Notas gramaticais que garantem clareza sintática
  startMs: number;
  endMs: number;
  tokens: StoryToken[];
}

export interface HskDistributionItem {
  level: HskLevel;
  count: number;
  percentage: number;               // e.g., 86.4
}

/**
 * Degrau pedagógico (create-story skill, Seção "Degraus").
 * Quando presente, o validador usa as metas do degrau em vez de targetRule.
 */
export type PedagogicalStep = 1 | 1.5 | 2 | 2.5 | 3;

export interface HskTargetRule {
  descriptionPt: string;            // e.g., "Meta Iniciante HSK 1: ≥85% HSK 1 e ≤15% HSK 2"
  minBasePercentage: number;
  maxAbovePercentage: number;
}

export interface ChapterQuizOption {
  id: string;
  labelZh?: string;
  labelPinyin?: string;
  labelPt?: string;
}

export interface ChapterQuizQuestion {
  id: string;
  type: "comprehension" | "cloze" | "listening";
  promptZh?: string;
  promptPinyin?: string;
  promptPt: string;
  /** Optional hint (e.g. Portuguese translation of a cloze sentence) */
  hintPt?: string;
  options: ChapterQuizOption[];
  correctOptionId: string;
  explanationPt: string;
  /** Optional audio clip from the chapter's own narration */
  audioStartMs?: number;
  audioEndMs?: number;
  /**
   * Preferred way to attach audio: id of a sentence of this chapter (e.g. "s12").
   * `npm run story:build` fills audioStartMs/audioEndMs from that sentence's timestamps.
   * Use audioSentenceEndId to span several consecutive sentences.
   */
  audioSentenceId?: string;
  audioSentenceEndId?: string;
  /** Optional target vocabulary word so the user can save it to SRS in 1 click */
  targetVocab?: {
    hanzi: string;
    pinyin: string;
    meaningPt: string;
    compoundLogicPt?: string;
    hskLevel: HskLevel;
    exampleSentenceZh?: string;
    exampleSentencePt?: string;
  };
}

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  titleZh: string;
  titlePinyin: string;
  titlePt: string;
  summaryPt: string;
  estimatedMinutes: number;
  audioUrl: string;                 // e.g., "/audio/stories/cha-da-manha/chapter-1.mp3"
  audioDurationMs: number;
  voiceName: string;                // e.g., "zh-CN-XiaoxiaoNeural"
  hskDistribution: HskDistributionItem[];
  targetWords?: string[];
  reviewWords?: string[];
  keyVocabulary: {
    hanzi: string;
    pinyin: string;
    meaningPt: string;
    hskLevel: HskLevel;
  }[];
  /** Optional authored comprehension questions; if omitted, auto-generated from chapter content */
  comprehensionQuiz?: ChapterQuizQuestion[];
  sentences: StorySentence[];
}

export interface StoryChapterSummary {
  id: string;
  chapterNumber: number;
  titleZh: string;
  titlePinyin: string;
  titlePt: string;
  summaryPt: string;
  estimatedMinutes: number;
  audioUrl: string;
  audioDurationMs: number;
  voiceName: string;
  hskDistribution: HskDistributionItem[];
  targetWords?: string[];
  reviewWords?: string[];
  keyVocabulary: {
    hanzi: string;
    pinyin: string;
    meaningPt: string;
    hskLevel: HskLevel;
  }[];
  uniqueWordsByHsk?: Record<string, string[]>;
}

export interface ChapterDataPayload {
  chapter: StoryChapter;
  charactersMap: Record<string, CharacterEtymology>;
}

export interface Story {
  id: string;
  slug: string;
  titleZh: string;
  titlePinyin: string;
  titlePt: string;
  subtitlePt: string;
  synopsisPt: string;
  category: StoryCategory;
  targetHsk: HskLevel;              // Nível principal da história (HSK 3.0)
  /** Degrau pedagógico (1, 1.5, 2, 2.5, 3). Obrigatório em histórias novas. */
  pedagogicalStep?: PedagogicalStep;
  /**
   * Palavras temáticas inevitáveis acima do nível (ex.: 机器人 numa história de robôs).
   * Toleradas fora da meta do degrau, mas juntas devem somar ≤ 3% das palavras.
   */
  themeWords?: string[];
  targetRule: HskTargetRule;
  hskDistribution: HskDistributionItem[]; // Porcentagem consolidada de todos os capítulos
  totalWords: number;
  totalUniqueWords: number;
  estimatedMinutes: number;
  tags: string[];
  /** Optional ID of a soundtrack in BGM_TRACKS suggested for this story */
  bgmTrackId?: string;
  chapters: StoryChapter[];
}

export interface StoryIndexItem extends Omit<Story, "chapters"> {
  chapters: StoryChapterSummary[];
}

/**
 * User Progress, Preferences, and Saved Vocabulary (persisted in LocalStorage + Vercel Blob)
 */
export interface SavedVocabularyItem {
  hanzi: string;
  pinyin: string;
  meaningPt: string;
  compoundLogicPt?: string;
  hskLevel: HskLevel;
  storySlug: string;
  storyTitlePt: string;
  addedAt: string;
  characters?: CharacterEtymology[];
  exampleSentenceZh?: string;
  exampleSentencePt?: string;
}

export interface ChapterProgress {
  storySlug: string;
  chapterId: string;
  completed: boolean;
  lastSentenceId?: string;
  lastAudioMs?: number;
  quizBestScore?: number;
  quizTotal?: number;
  quizRewardClaimed?: boolean;
  updatedAt: string;
}

export interface ReaderPreferences {
  zhFont: ChineseFontMode;          // "app" | "school" | "book"
  fontSizeStep: "sm" | "md" | "lg" | "xl"; // legado: usado só como fallback quando fontSizePx não existe
  fontSizePx?: number;              // tamanho livre dos caracteres da história (botões + / −, sem limite superior)
  pinyinMode: PinyinDisplayMode;    // "on" | "hover" | "off"
  highlightAboveLevel: boolean;
  audioSpeed: number;               // 0.6 | 0.75 | 0.9 | 1.0 | 1.25
  darkMode: boolean;
  bgmVolume?: number;               // 0.0 - 1.0 (default 0.22)
  bgmAutoDuck?: boolean;            // Abaixar trilha automaticamente durante a narração
  bgmTrackId?: string;              // Última trilha sonora selecionada
  bgmPlayMode?: "repeat-one" | "playlist" | "shuffle"; // Modo de reprodução da trilha
  bgmAutoPlayStoryTrack?: boolean;  // Trocar automaticamente para a trilha sugerida da história
  dailyGoalMinutes?: number;        // Meta diária de leitura em minutos (padrão 10)
  srsNewPerDay?: number;            // Limite de cards novos por dia (padrão 10)
  srsReviewsPerDay?: number;        // Limite de revisões por dia (padrão 100)
  srsEnableMeaningToHanzi?: boolean; // Modo produção: Significado -> Hanzi (padrão false)
}

export interface UserProfileData {
  username?: string;
  preferences: ReaderPreferences;
  chapterProgress: Record<string, ChapterProgress>; // key: `${storySlug}:${chapterId}`
  savedVocabulary: Record<string, SavedVocabularyItem>; // key: hanzi
  updatedAt: string;
}

