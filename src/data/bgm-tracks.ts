export type BgmMood =
  | "classico"
  | "calmo"
  | "ambiente"
  | "lofi"
  | "meditativo";

export type BgmPlayMode = "repeat-one" | "playlist" | "shuffle";

export interface BgmTrackCredit {
  author: string;
  license: string;
  url?: string;
}

export interface BgmTrack {
  id: string;
  titlePt: string;
  titleZh: string;
  subtitlePt: string;
  mood: BgmMood;
  src: string;
  durationSec?: number;
  /** Optional story slug/title when the track was composed/selected for a specific story */
  storySlug?: string;
  storyTitlePt?: string;
  credit?: BgmTrackCredit;
}

export const BGM_MOOD_LABELS: Record<BgmMood, string> = {
  classico: "Clássico",
  calmo: "Calmo",
  ambiente: "Ambiente",
  lofi: "Lo-fi",
  meditativo: "Meditativo",
};

export const BGM_TRACKS: BgmTrack[] = [
  {
    id: "trilha-classica",
    titlePt: "Brisa Clássica",
    titleZh: "古风雅韵",
    subtitlePt: "Instrumental chinês suave",
    mood: "classico",
    src: "/audio/bgm/trilha-classica.mp3",
  },
];

export function getBgmTrackById(id?: string | null): BgmTrack | undefined {
  if (!id) return undefined;
  return BGM_TRACKS.find((track) => track.id === id);
}

