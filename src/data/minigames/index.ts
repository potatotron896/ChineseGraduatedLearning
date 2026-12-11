import type { MinigameEpisode } from "@/types/minigame";
import { MINIGAME_RACCOON_CITY } from "./noite-de-chuva-em-raccoon-city";

export const MINIGAME_EPISODES: MinigameEpisode[] = [MINIGAME_RACCOON_CITY];

export function getMinigameBySlug(slug: string): MinigameEpisode | undefined {
  return MINIGAME_EPISODES.find((ep) => ep.slug === slug);
}

export function getMinigameByStorySlug(storySlug: string): MinigameEpisode | undefined {
  return MINIGAME_EPISODES.find((ep) => ep.storySlug === storySlug);
}

