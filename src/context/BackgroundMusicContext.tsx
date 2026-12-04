"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useUser } from "@/context/UserContext";
import {
  BGM_TRACKS,
  getBgmTrackById,
  type BgmPlayMode,
  type BgmTrack,
} from "@/data/bgm-tracks";

export type { BgmTrack, BgmPlayMode };
export { BGM_TRACKS };

const DEFAULT_BGM_VOLUME = 0.22;
const DUCK_MULTIPLIER = 0.25;

// Perceptual curve so 0–100% slider feels natural to human hearing
function toPerceptualGain(volume: number, ducked: boolean): number {
  const clamped = Math.max(0, Math.min(1, volume));
  if (clamped <= 0.001) return 0;
  const baseGain = Math.pow(clamped, 1.5);
  return Math.max(0, Math.min(1, ducked ? baseGain * DUCK_MULTIPLIER : baseGain));
}

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export interface StoryBgmSuggestion {
  track: BgmTrack;
  storySlug: string;
  storyTitlePt?: string;
}

interface BackgroundMusicContextValue {
  tracks: BgmTrack[];
  currentTrack: BgmTrack;
  isPlaying: boolean;
  volume: number;
  autoDuck: boolean;
  playMode: BgmPlayMode;
  autoPlayStoryTrack: boolean;
  isNarrationPlaying: boolean;
  storySuggestion: StoryBgmSuggestion | null;
  isSuggestionDismissed: boolean;
  togglePlay: () => void;
  selectTrack: (trackId: string, options?: { autoplay?: boolean }) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setVolume: (volume: number) => void;
  setAutoDuck: (enabled: boolean) => void;
  setPlayMode: (mode: BgmPlayMode) => void;
  setAutoPlayStoryTrack: (enabled: boolean) => void;
  setNarrationPlaying: (playing: boolean) => void;
  setStorySuggestedBgm: (
    trackId: string | null,
    storySlug?: string,
    storyTitlePt?: string
  ) => void;
  dismissStorySuggestion: (storySlug: string) => void;
}

const BackgroundMusicContext = createContext<BackgroundMusicContextValue | null>(null);

export function BackgroundMusicProvider({ children }: { children: React.ReactNode }) {
  const { profile, updatePreferences } = useUser();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const webAudioFailedRef = useRef(false);
  const prevDuckedRef = useRef(false);
  const lastAutoAppliedSlugRef = useRef<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isNarrationPlaying, setIsNarrationPlaying] = useState(false);
  const [storySuggestion, setStorySuggestion] = useState<StoryBgmSuggestion | null>(null);
  const [dismissedSlugs, setDismissedSlugs] = useState<Record<string, boolean>>({});

  const volume = profile.preferences.bgmVolume ?? DEFAULT_BGM_VOLUME;
  const autoDuck = profile.preferences.bgmAutoDuck ?? true;
  const playMode: BgmPlayMode = profile.preferences.bgmPlayMode ?? "repeat-one";
  const autoPlayStoryTrack = profile.preferences.bgmAutoPlayStoryTrack ?? false;
  const isDucked = autoDuck && isNarrationPlaying;

  const currentTrack = useMemo(() => {
    const preferred = getBgmTrackById(profile.preferences.bgmTrackId);
    return preferred ?? BGM_TRACKS[0];
  }, [profile.preferences.bgmTrackId]);

  const targetGain = toPerceptualGain(volume, isDucked);

  // Lazily wire <audio> through Web Audio API GainNode so volume works on ALL
  // browsers — including iOS Safari / iPadOS where HTMLAudioElement.volume is read-only.
  const ensureAudioGraph = useCallback((initialGain: number) => {
    const audio = audioRef.current;
    if (!audio || webAudioFailedRef.current) return false;

    if (audioCtxRef.current && gainNodeRef.current) {
      if (audioCtxRef.current.state !== "running") {
        audioCtxRef.current.resume().catch(() => {});
      }
      return true;
    }

    try {
      const AudioCtx =
        window.AudioContext || (window as WebkitWindow).webkitAudioContext;
      if (!AudioCtx) {
        webAudioFailedRef.current = true;
        return false;
      }

      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(initialGain, ctx.currentTime);

      source.connect(gain);
      gain.connect(ctx.destination);

      // Let GainNode be the single source of truth for volume
      audio.volume = 1;

      audioCtxRef.current = ctx;
      sourceNodeRef.current = source;
      gainNodeRef.current = gain;

      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      webAudioFailedRef.current = true;
      return false;
    }
  }, []);

  const applyGain = useCallback((nextGain: number, smoothDuck: boolean) => {
    const audio = audioRef.current;
    const clamped = Math.max(0, Math.min(1, nextGain));

    if (audio) {
      audio.muted = clamped <= 0.0001;
    }

    const ctx = audioCtxRef.current;
    const gainNode = gainNodeRef.current;

    if (ctx && gainNode) {
      const now = ctx.currentTime;
      gainNode.gain.cancelScheduledValues(now);
      if (smoothDuck) {
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.linearRampToValueAtTime(clamped, now + 0.22);
      } else {
        // Short 15ms smoothing prevents zipper noise while feeling instant during slider drag
        gainNode.gain.setTargetAtTime(clamped, now, 0.015);
      }
      return;
    }

    // Fallback for environments without Web Audio API
    if (audio) {
      try {
        audio.volume = clamped;
      } catch {
        // Ignore on platforms where HTMLMediaElement.volume is read-only
      }
    }
  }, []);

  // Sync audio gain whenever volume or ducking state changes
  useEffect(() => {
    const duckingChanged = prevDuckedRef.current !== isDucked;
    prevDuckedRef.current = isDucked;
    applyGain(targetGain, duckingChanged);
  }, [targetGain, isDucked, applyGain]);

  // Clean up AudioContext on provider unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
      audioCtxRef.current = null;
      sourceNodeRef.current = null;
      gainNodeRef.current = null;
    };
  }, []);

  const playAudioElement = useCallback(
    (audio: HTMLAudioElement) => {
      ensureAudioGraph(targetGain);
      applyGain(targetGain, false);
      audio.play().catch(() => {});
    },
    [ensureAudioGraph, applyGain, targetGain]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      playAudioElement(audio);
    } else {
      audio.pause();
    }
  }, [playAudioElement]);

  const selectTrack = useCallback(
    (trackId: string, options?: { autoplay?: boolean }) => {
      const target = getBgmTrackById(trackId);
      if (!target) return;

      const shouldPlay = options?.autoplay ?? isPlaying;
      const isSameTrack = target.id === currentTrack.id;

      if (!isSameTrack) {
        updatePreferences({ bgmTrackId: target.id });
      }

      const audio = audioRef.current;
      if (!audio) return;

      if (!isSameTrack) {
        // Set src imperatively so load() and play() never race React's render cycle
        audio.src = target.src;
        audio.load();
      }

      if (shouldPlay) {
        playAudioElement(audio);
      }
    },
    [currentTrack.id, isPlaying, updatePreferences, playAudioElement]
  );

  const pickAdjacentTrack = useCallback(
    (direction: 1 | -1): BgmTrack => {
      if (BGM_TRACKS.length <= 1) return currentTrack;
      const currentIndex = BGM_TRACKS.findIndex((t) => t.id === currentTrack.id);
      const safeIndex = currentIndex >= 0 ? currentIndex : 0;

      if (playMode === "shuffle") {
        let randomIndex = Math.floor(Math.random() * BGM_TRACKS.length);
        if (randomIndex === safeIndex) {
          randomIndex = (safeIndex + 1) % BGM_TRACKS.length;
        }
        return BGM_TRACKS[randomIndex];
      }

      const nextIndex =
        (safeIndex + direction + BGM_TRACKS.length) % BGM_TRACKS.length;
      return BGM_TRACKS[nextIndex];
    },
    [currentTrack, playMode]
  );

  const nextTrack = useCallback(() => {
    if (BGM_TRACKS.length <= 1) {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        if (isPlaying) playAudioElement(audio);
      }
      return;
    }
    const target = pickAdjacentTrack(1);
    selectTrack(target.id, { autoplay: isPlaying });
  }, [isPlaying, pickAdjacentTrack, playAudioElement, selectTrack]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    // If more than 3 seconds into current track, restart it instead of jumping back
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    if (BGM_TRACKS.length <= 1) {
      if (audio) {
        audio.currentTime = 0;
        if (isPlaying) playAudioElement(audio);
      }
      return;
    }
    const target = pickAdjacentTrack(-1);
    selectTrack(target.id, { autoplay: isPlaying });
  }, [isPlaying, pickAdjacentTrack, playAudioElement, selectTrack]);

  const handleEnded = useCallback(() => {
    if (playMode === "repeat-one" || BGM_TRACKS.length <= 1) {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        playAudioElement(audio);
      }
      return;
    }
    const target = pickAdjacentTrack(1);
    selectTrack(target.id, { autoplay: true });
  }, [playMode, pickAdjacentTrack, playAudioElement, selectTrack]);

  const setVolume = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(1, Math.round(next * 100) / 100));
      const nextGain = toPerceptualGain(clamped, isDucked);
      if (audioRef.current && !audioRef.current.paused) {
        ensureAudioGraph(nextGain);
      }
      applyGain(nextGain, false);
      updatePreferences({ bgmVolume: clamped });
    },
    [isDucked, ensureAudioGraph, applyGain, updatePreferences]
  );

  const setAutoDuck = useCallback(
    (enabled: boolean) => {
      updatePreferences({ bgmAutoDuck: enabled });
    },
    [updatePreferences]
  );

  const setPlayMode = useCallback(
    (mode: BgmPlayMode) => {
      updatePreferences({ bgmPlayMode: mode });
    },
    [updatePreferences]
  );

  const setAutoPlayStoryTrack = useCallback(
    (enabled: boolean) => {
      updatePreferences({ bgmAutoPlayStoryTrack: enabled });
    },
    [updatePreferences]
  );

  const setStorySuggestedBgm = useCallback(
    (trackId: string | null, storySlug?: string, storyTitlePt?: string) => {
      if (!trackId || !storySlug) {
        setStorySuggestion(null);
        lastAutoAppliedSlugRef.current = null;
        return;
      }

      const track = getBgmTrackById(trackId);
      if (!track) {
        setStorySuggestion(null);
        return;
      }

      setStorySuggestion({ track, storySlug, storyTitlePt });

      if (
        autoPlayStoryTrack &&
        lastAutoAppliedSlugRef.current !== storySlug &&
        track.id !== currentTrack.id
      ) {
        lastAutoAppliedSlugRef.current = storySlug;
        selectTrack(track.id, { autoplay: true });
      }
    },
    [autoPlayStoryTrack, currentTrack.id, selectTrack]
  );

  const dismissStorySuggestion = useCallback((storySlug: string) => {
    setDismissedSlugs((prev) => ({ ...prev, [storySlug]: true }));
  }, []);

  const isSuggestionDismissed = storySuggestion
    ? Boolean(dismissedSlugs[storySuggestion.storySlug])
    : false;

  // Media Session API integration (lock-screen / media keys support)
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${currentTrack.titlePt} (${currentTrack.titleZh})`,
        artist: currentTrack.credit?.author ?? "WenDu (文读)",
        album: "Trilha Sonora — WenDu",
      });

      navigator.mediaSession.setActionHandler("play", () => {
        const audio = audioRef.current;
        if (audio && audio.paused) playAudioElement(audio);
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        const audio = audioRef.current;
        if (audio && !audio.paused) audio.pause();
      });
      navigator.mediaSession.setActionHandler("nexttrack", () => {
        nextTrack();
      });
      navigator.mediaSession.setActionHandler("previoustrack", () => {
        prevTrack();
      });
    } catch {
      // Ignore on browsers that don't support all MediaSession actions
    }
  }, [currentTrack, playAudioElement, nextTrack, prevTrack]);

  return (
    <BackgroundMusicContext.Provider
      value={{
        tracks: BGM_TRACKS,
        currentTrack,
        isPlaying,
        volume,
        autoDuck,
        playMode,
        autoPlayStoryTrack,
        isNarrationPlaying,
        storySuggestion,
        isSuggestionDismissed,
        togglePlay,
        selectTrack,
        nextTrack,
        prevTrack,
        setVolume,
        setAutoDuck,
        setPlayMode,
        setAutoPlayStoryTrack,
        setNarrationPlaying: setIsNarrationPlaying,
        setStorySuggestedBgm,
        dismissStorySuggestion,
      }}
    >
      <audio
        ref={audioRef}
        src={currentTrack.src}
        loop={playMode === "repeat-one"}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
      />
      {children}
    </BackgroundMusicContext.Provider>
  );
}

export function useBackgroundMusic() {
  const ctx = useContext(BackgroundMusicContext);
  if (!ctx) {
    throw new Error("useBackgroundMusic must be used within BackgroundMusicProvider");
  }
  return ctx;
}
