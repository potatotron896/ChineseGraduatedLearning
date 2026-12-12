import type { Story } from "../../types/story";
import { PARQUE_PART1 } from "./parque-dos-dinossauros-part1";
import { PARQUE_PART2 } from "./parque-dos-dinossauros-part2";

export const STORY_PARQUE_DINOSSAUROS: Omit<Story, "hskDistribution" | "totalWords" | "totalUniqueWords"> = {
  id: "story-13",
  slug: "parque-dos-dinossauros",
  titleZh: "恐龙公园之夜",
  titlePinyin: "Kǒnglóng gōngyuán zhī yè",
  titlePt: "Noite no Parque dos Dinossauros",
  subtitlePt:
    "Presos em uma ilha após uma tempestade apagar a energia, quatro sobreviventes fogem de um T-Rex e de raptores no escuro.",
  synopsisPt:
    "Durante uma noite de chuva forte em uma ilha de dinossauros, a energia cai, os carros param e os portões se abrem. Com o último barco já partido, David, Anna e Peter ficam encurralados por um T-Rex gigante — e descobrem que dentro do prédio escuro há caçadores ainda mais rápidos à espreita.",
  category: "Mistério & Suspense",
  targetHsk: 1,
  pedagogicalStep: 1.5,
  themeWords: ["恐龙", "血"],
  targetRule: {
    descriptionPt: "Degrau 1.5: ≥ 88% HSK 1 · ≤ 12% HSK 2 · 0% HSK 3+ (temáticas ≤ 3%)",
    minBasePercentage: 88,
    maxAbovePercentage: 12,
  },
  estimatedMinutes: 20,
  tags: ["Jurassic Park", "Terror", "Sobrevivência", "HSK 1.5", "5 Capítulos"],
  chapters: [...PARQUE_PART1, ...PARQUE_PART2],
};

