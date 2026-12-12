import type { Story } from "../../types/story";
import { SEXTO_ANDAR_PART1 } from "./sexto-andar-part1";
import { SEXTO_ANDAR_PART2 } from "./sexto-andar-part2";

export const STORY_SEXTO_ANDAR_RACCOON: Omit<Story, "hskDistribution" | "totalWords" | "totalUniqueWords"> = {
  id: "story-11",
  slug: "a-ultima-chave-do-sexto-andar",
  titleZh: "六楼的最后一把钥匙",
  titlePinyin: "Liùlóu de zuìhòu yì bǎ yàoshi",
  titlePt: "A Última Chave do Sexto Andar",
  subtitlePt:
    "Um chaveiro comum de Raccoon City tenta sobreviver à noite do surto sem armas — apenas com suas chaves, seu ouvido e um aviso silencioso.",
  synopsisPt:
    "Em 28 de setembro, Paul — um discreto técnico de portas e fechaduras que mora no sexto andar de um prédio antigo em Raccoon City — nota um gosto estranho na água da torneira e ouve um aviso sussurrado de um vizinho pálido no elevador. Na noite seguinte, quando a luz acaba e o caos toma o prédio, ele e a vizinha Sarah fogem pelo telhado — apenas para descobrir ao amanhecer que a Grande Empresa cercou a cidade e que a única saída cruza a montanha.",
  category: "Mistério & Suspense",
  targetHsk: 1,
  pedagogicalStep: 1.5,
  themeWords: ["铁丝"],
  targetRule: {
    descriptionPt: "Padrão HSK 1.5 (Ponte Gramatical): ≥ 88% HSK 1 · ≤ 12% HSK 2 · 0% HSK 3+",
    minBasePercentage: 88,
    maxAbovePercentage: 0,
  },
  estimatedMinutes: 42,
  tags: ["Resident Evil", "Raccoon City", "Thriller", "Sobrevivência", "HSK 1.5", "10 Capítulos"],
  chapters: [...SEXTO_ANDAR_PART1, ...SEXTO_ANDAR_PART2],
};
