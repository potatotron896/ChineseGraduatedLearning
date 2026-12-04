import storiesIndexData from "./stories-index.json";
import type { StoryIndexItem } from "@/types/story";

export const STORIES: StoryIndexItem[] = storiesIndexData as unknown as StoryIndexItem[];

export function getStoryBySlug(slug: string): StoryIndexItem | undefined {
  return STORIES.find((s) => s.slug === slug);
}

