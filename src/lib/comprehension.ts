import type { SrsCard } from "@/types/learning";
import type { HskLevel, StoryIndexItem, UserProfileData } from "@/types/story";

/**
 * Official HSK 3.0 vocabulary targets per level (new words introduced at each level).
 * Source: Chinese Proficiency Grading Standards for International Chinese Language Education (2021).
 */
export const HSK3_WORD_TARGETS: Record<number, number> = {
  1: 500,
  2: 772,
  3: 973,
};

export interface KnownVocabularySets {
  allKnown: Set<string>;
  savedOrSrs: Set<string>;
  mastered: Set<string>;
  byHskSeen: Record<number, Set<string>>;
  byHskSaved: Record<number, Set<string>>;
}

export type ComprehensionBand =
  | "starter"
  | "fluent"
  | "ideal"
  | "challenging"
  | "above";

export type ComprehensionTone = "jade" | "sky" | "amber" | "cinnabar" | "muted";

export interface StoryComprehensionResult {
  knownCount: number;
  totalUniqueCount: number;
  unknownCount: number;
  coveragePct: number;
  band: ComprehensionBand;
  shortBadgePt: string;
  labelPt: string;
  descriptionPt: string;
  tone: ComprehensionTone;
  isStarterMode: boolean;
}

export interface HskReadinessLevel {
  level: HskLevel;
  targetWords: number;
  catalogWordsCount: number;
  seenCount: number;
  savedCount: number;
  seenPct: number;
  savedPct: number;
}

export interface RecommendedStoryResult {
  story: StoryIndexItem;
  nextChapterId: string;
  nextChapterNumber: number;
  nextChapterTitlePt: string;
  comprehension: StoryComprehensionResult;
  reasonPt: string;
}

export interface HskReadinessReport {
  levels: HskReadinessLevel[];
  totalKnownWords: number;
  totalSavedWords: number;
  recommended: RecommendedStoryResult | null;
}

/**
 * Builds the user's known vocabulary sets from completed chapters, saved vocabulary,
 * and (when available) FSRS cards. Pure & fast for client-side memoization.
 */
export function buildKnownVocabulary(
  stories: StoryIndexItem[],
  profile: UserProfileData,
  srsCards?: SrsCard[]
): KnownVocabularySets {
  const allKnown = new Set<string>();
  const savedOrSrs = new Set<string>();
  const mastered = new Set<string>();
  const byHskSeen: Record<number, Set<string>> = { 1: new Set(), 2: new Set(), 3: new Set() };
  const byHskSaved: Record<number, Set<string>> = { 1: new Set(), 2: new Set(), 3: new Set() };

  const addSeen = (lvl: number, word: string) => {
    if (!word) return;
    allKnown.add(word);
    if (!byHskSeen[lvl]) byHskSeen[lvl] = new Set();
    byHskSeen[lvl].add(word);
  };

  const addSaved = (lvl: number, word: string) => {
    if (!word) return;
    allKnown.add(word);
    savedOrSrs.add(word);
    if (!byHskSeen[lvl]) byHskSeen[lvl] = new Set();
    byHskSeen[lvl].add(word);
    if (!byHskSaved[lvl]) byHskSaved[lvl] = new Set();
    byHskSaved[lvl].add(word);
  };

  // 1. Words encountered in completed chapters
  for (const story of stories) {
    for (const ch of story.chapters) {
      const key = `${story.slug}:${ch.id}`;
      if (!profile.chapterProgress[key]?.completed) continue;
      if (!ch.uniqueWordsByHsk) continue;
      for (const [lvlStr, words] of Object.entries(ch.uniqueWordsByHsk)) {
        const lvl = Number(lvlStr) || 1;
        for (const w of words) {
          addSeen(lvl, w);
        }
      }
    }
  }

  // 2. Saved vocabulary
  for (const item of Object.values(profile.savedVocabulary)) {
    const lvl = item.hskLevel || 1;
    addSaved(lvl, item.hanzi);
  }

  // 3. Optional FSRS cards (e.g. guest local store or fetched cards)
  if (srsCards && srsCards.length > 0) {
    for (const card of srsCards) {
      if (card.suspended) continue;
      const lvl = card.snapshot?.hskLevel || 1;
      addSaved(lvl, card.hanzi);
      if (card.state === 2 && card.scheduledDays >= 21) {
        mastered.add(card.hanzi);
      }
    }
  }

  return { allKnown, savedOrSrs, mastered, byHskSeen, byHskSaved };
}

/**
 * Extracts all unique words of a story from its chapter index metadata.
 */
export function getStoryUniqueWords(story: StoryIndexItem): Set<string> {
  const unique = new Set<string>();
  for (const ch of story.chapters) {
    if (!ch.uniqueWordsByHsk) continue;
    for (const words of Object.values(ch.uniqueWordsByHsk)) {
      for (const w of words) {
        if (w) unique.add(w);
      }
    }
  }
  return unique;
}

/**
 * Estimates how much of a story's vocabulary the user already knows (i+1 comprehensible input).
 */
export function computeStoryComprehension(
  story: StoryIndexItem,
  known: KnownVocabularySets
): StoryComprehensionResult {
  const storyWords = getStoryUniqueWords(story);
  const totalUniqueCount = storyWords.size || story.totalUniqueWords || 1;

  let knownCount = 0;
  for (const w of storyWords) {
    if (known.allKnown.has(w)) knownCount++;
  }

  const unknownCount = Math.max(0, totalUniqueCount - knownCount);
  const coveragePct = Math.min(100, Math.round((knownCount / totalUniqueCount) * 100));

  // New user with very little reading history: show encouraging guidance instead of "0% conhecido"
  if (known.allKnown.size < 15) {
    if (story.targetHsk === 1) {
      return {
        knownCount,
        totalUniqueCount,
        unknownCount,
        coveragePct,
        band: "starter",
        shortBadgePt: "Ótima para começar",
        labelPt: "Ponto de partida ideal (HSK 1)",
        descriptionPt: `${totalUniqueCount} palavras únicas focadas na base do HSK 1.`,
        tone: "jade",
        isStarterMode: true,
      };
    }
    return {
      knownCount,
      totalUniqueCount,
      unknownCount,
      coveragePct,
      band: "above",
      shortBadgePt: `Recomendada após HSK ${story.targetHsk - 1}`,
      labelPt: `Nível HSK ${story.targetHsk}`,
      descriptionPt: `${totalUniqueCount} palavras únicas · conclua histórias HSK 1 para destravar sua estimativa.`,
      tone: "muted",
      isStarterMode: true,
    };
  }

  if (coveragePct >= 93) {
    return {
      knownCount,
      totalUniqueCount,
      unknownCount,
      coveragePct,
      band: "fluent",
      shortBadgePt: `${coveragePct}% · Leitura fluida`,
      labelPt: "Leitura fluida e rápida",
      descriptionPt: `Você já conhece ${knownCount} de ${totalUniqueCount} palavras únicas (${unknownCount} novas). Ótima para treinar velocidade e escuta.`,
      tone: "sky",
      isStarterMode: false,
    };
  }

  if (coveragePct >= 82) {
    return {
      knownCount,
      totalUniqueCount,
      unknownCount,
      coveragePct,
      band: "ideal",
      shortBadgePt: `${coveragePct}% · Ideal (i+1)`,
      labelPt: "Zona ideal de aquisição (i+1)",
      descriptionPt: `Você já conhece ${knownCount} de ${totalUniqueCount} palavras únicas e vai aprender ${unknownCount} novas no contexto.`,
      tone: "jade",
      isStarterMode: false,
    };
  }

  if (coveragePct >= 65) {
    return {
      knownCount,
      totalUniqueCount,
      unknownCount,
      coveragePct,
      band: "challenging",
      shortBadgePt: `${coveragePct}% · Desafiador`,
      labelPt: "Leitura desafiadora",
      descriptionPt: `Você conhece ${knownCount} de ${totalUniqueCount} palavras únicas (${unknownCount} novas). Bom para estudo ativo com o inspetor.`,
      tone: "amber",
      isStarterMode: false,
    };
  }

  return {
    knownCount,
    totalUniqueCount,
    unknownCount,
    coveragePct,
    band: "above",
    shortBadgePt: `${coveragePct}% · Acima do nível`,
    labelPt: "Acima do seu vocabulário atual",
    descriptionPt: `Você conhece ${knownCount} de ${totalUniqueCount} palavras únicas (${unknownCount} novas). Considere ler mais histórias HSK ${Math.max(1, story.targetHsk - 1)} antes.`,
    tone: "cinnabar",
    isStarterMode: false,
  };
}

/**
 * Computes HSK 3.0 readiness across levels 1-3 and recommends the best next unread story.
 */
export function computeHskReadiness(
  stories: StoryIndexItem[],
  profile: UserProfileData,
  srsCards?: SrsCard[]
): HskReadinessReport {
  const known = buildKnownVocabulary(stories, profile, srsCards);

  // Total unique words per HSK level available in the catalog
  const catalogByHsk: Record<number, Set<string>> = { 1: new Set(), 2: new Set(), 3: new Set() };
  for (const story of stories) {
    for (const ch of story.chapters) {
      if (!ch.uniqueWordsByHsk) continue;
      for (const [lvlStr, words] of Object.entries(ch.uniqueWordsByHsk)) {
        const lvl = Number(lvlStr);
        if (!catalogByHsk[lvl]) catalogByHsk[lvl] = new Set();
        for (const w of words) catalogByHsk[lvl].add(w);
      }
    }
  }

  const levels: HskReadinessLevel[] = ([1, 2, 3] as HskLevel[]).map((lvl) => {
    const targetWords = HSK3_WORD_TARGETS[lvl] || 500;
    const seenCount = known.byHskSeen[lvl]?.size || 0;
    const savedCount = known.byHskSaved[lvl]?.size || 0;
    const catalogWordsCount = catalogByHsk[lvl]?.size || 0;
    return {
      level: lvl,
      targetWords,
      catalogWordsCount,
      seenCount,
      savedCount,
      seenPct: Math.min(100, Math.round((seenCount / targetWords) * 100)),
      savedPct: Math.min(100, Math.round((savedCount / targetWords) * 100)),
    };
  });

  // Find best next unfinished story
  let bestCandidate: {
    score: number;
    result: RecommendedStoryResult;
  } | null = null;

  for (const story of stories) {
    const firstUnfinished = story.chapters.find(
      (ch) => !profile.chapterProgress[`${story.slug}:${ch.id}`]?.completed
    );
    if (!firstUnfinished) continue; // already completed entire story

    const comp = computeStoryComprehension(story, known);

    let score = 0;
    let reasonPt = "";

    if (comp.isStarterMode) {
      // Prefer shortest HSK 1 story first
      score = (story.targetHsk === 1 ? 100 : 20 - story.targetHsk * 10) - story.estimatedMinutes * 0.5;
      reasonPt =
        story.targetHsk === 1
          ? "Curta e focada na base do HSK 1 — excelente primeira leitura."
          : `História HSK ${story.targetHsk} para expandir seu vocabulário.`;
    } else {
      // Sweet spot is 87% coverage (i+1 range: 82% - 92%)
      const distFromSweetSpot = Math.abs(comp.coveragePct - 87);
      const bandBonus =
        comp.band === "ideal"
          ? 40
          : comp.band === "challenging"
            ? 20
            : comp.band === "fluent"
              ? 15
              : 0;
      const newWordsBonus = Math.min(15, comp.unknownCount * 0.25);
      score = 100 - distFromSweetSpot * 1.6 + bandBonus + newWordsBonus - story.targetHsk * 2;

      if (comp.band === "ideal") {
        reasonPt = `Você já conhece ${comp.coveragePct}% das palavras — zona ideal i+1 com ${comp.unknownCount} palavras novas.`;
      } else if (comp.band === "fluent") {
        reasonPt = `Você já conhece ${comp.coveragePct}% das palavras — ótima para consolidar leitura e escuta.`;
      } else if (comp.band === "challenging") {
        reasonPt = `Você já conhece ${comp.coveragePct}% das palavras — desafio equilibrado para avançar no HSK ${story.targetHsk}.`;
      } else {
        reasonPt = `Próximo degrau disponível no catálogo (${comp.coveragePct}% conhecido).`;
      }
    }

    if (!bestCandidate || score > bestCandidate.score) {
      bestCandidate = {
        score,
        result: {
          story,
          nextChapterId: firstUnfinished.id,
          nextChapterNumber: firstUnfinished.chapterNumber,
          nextChapterTitlePt: firstUnfinished.titlePt,
          comprehension: comp,
          reasonPt,
        },
      };
    }
  }

  return {
    levels,
    totalKnownWords: known.allKnown.size,
    totalSavedWords: known.savedOrSrs.size,
    recommended: bestCandidate?.result || null,
  };
}

export function getComprehensionBadgeClass(tone: ComprehensionTone): string {
  switch (tone) {
    case "jade":
      return "bg-jade-soft text-jade border-jade-border";
    case "sky":
      return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60";
    case "amber":
      return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60";
    case "cinnabar":
      return "bg-cinnabar-soft text-cinnabar border-cinnabar-border";
    default:
      return "bg-surface-muted text-muted border-border";
  }
}

