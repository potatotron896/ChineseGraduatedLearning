import type { MinigameEpisode } from "@/types/minigame";
import { MINIGAME_RACCOON_CITY } from "./noite-de-chuva-em-raccoon-city";
import { MINIGAME_SEXTO_ANDAR } from "./a-ultima-chave-do-sexto-andar";

export const MINIGAME_EPISODES: MinigameEpisode[] = [MINIGAME_RACCOON_CITY, MINIGAME_SEXTO_ANDAR];

export function getMinigameBySlug(slug: string): MinigameEpisode | undefined {
  return MINIGAME_EPISODES.find((ep) => ep.slug === slug);
}

export function getMinigameByStorySlug(storySlug: string): MinigameEpisode | undefined {
  return MINIGAME_EPISODES.find((ep) => ep.storySlug === storySlug);
}

