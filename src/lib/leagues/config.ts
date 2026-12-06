import type { LeagueDefinition, LeagueTier } from "../../types/rewards.ts";

export const LEAGUE_TZ = "America/Sao_Paulo";
export const GROUP_SIZE = 30;
export const PROMOTE_TOP = 7;
export const DEMOTE_BOTTOM = 5;
export const MIN_GROUP_FOR_DEMOTION = 10;
export const MIN_XP_TO_PROMOTE = 50;
export const REREAD_XP_RATIO = 0.3;
export const COUNTRY_CUP_MIN_READERS = 5;

export const LEAGUE_GOLD_BY_RANK = {
  first: 300,
  second: 200,
  third: 150,
  top10: 50,
  participated: 20,
  promotionBonus: 100,
} as const;

export const LEAGUES: LeagueDefinition[] = [
  {
    id: 1,
    hanzi: "竹",
    namePt: "Bambu",
    descriptionPt: "Primeiros brotos na leitura em Mandarim.",
    accentColor: "#3D7A52",
    badgeClass: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
  },
  {
    id: 2,
    hanzi: "铜",
    namePt: "Bronze",
    descriptionPt: "Disciplina forjada capítulo a capítulo.",
    accentColor: "#A6633C",
    badgeClass: "bg-amber-700/12 text-amber-800 dark:text-amber-300 border-amber-700/35",
  },
  {
    id: 3,
    hanzi: "银",
    namePt: "Prata",
    descriptionPt: "Leitura constante e vocabulário em expansão.",
    accentColor: "#64748B",
    badgeClass: "bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/35",
  },
  {
    id: 4,
    hanzi: "玉",
    namePt: "Jade",
    descriptionPt: "Serenidade e foco do estúdio de Jade.",
    accentColor: "#4A6B3C",
    badgeClass: "bg-jade-soft text-jade border-jade-border",
  },
  {
    id: 5,
    hanzi: "珠",
    namePt: "Pérola",
    descriptionPt: "Domínio refinado de leitura e memória.",
    accentColor: "#0E7490",
    badgeClass: "bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-500/35",
  },
  {
    id: 6,
    hanzi: "龙",
    namePt: "Dragão",
    descriptionPt: "Ritmo elevado entre os leitores mais dedicados.",
    accentColor: "#C6422C",
    badgeClass: "bg-cinnabar-soft text-cinnabar border-cinnabar-border",
  },
  {
    id: 7,
    hanzi: "文",
    namePt: "Mestre das Letras",
    descriptionPt: "O ápice da erudição no WenDu.",
    accentColor: "#B87818",
    badgeClass: "bg-ginkgo-soft text-ginkgo border-ginkgo/45",
  },
];

export const LEAGUE_MAP = new Map<LeagueTier, LeagueDefinition>(
  LEAGUES.map((l) => [l.id, l])
);

export function getLeagueDef(tier: number): LeagueDefinition {
  const safe = Math.max(1, Math.min(7, Math.round(tier || 1))) as LeagueTier;
  return LEAGUE_MAP.get(safe) || LEAGUES[0];
}

