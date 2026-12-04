"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  ChevronUp,
  ListMusic,
  Music,
  Pause,
  Play,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  useBackgroundMusic,
  type BgmPlayMode,
} from "@/context/BackgroundMusicContext";
import { BGM_MOOD_LABELS } from "@/data/bgm-tracks";

function formatDuration(sec?: number): string | null {
  if (!sec || !Number.isFinite(sec) || sec <= 0) return null;
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

const PLAY_MODE_OPTIONS: {
  id: BgmPlayMode;
  label: string;
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "repeat-one", label: "Repetir", title: "Repetir faixa atual", Icon: Repeat1 },
  { id: "playlist", label: "Lista", title: "Tocar em sequência", Icon: ListMusic },
  { id: "shuffle", label: "Aleatório", title: "Ordem aleatória", Icon: Shuffle },
];

export function BackgroundMusicPlayer() {
  const {
    tracks,
    currentTrack,
    isPlaying,
    volume,
    autoDuck,
    playMode,
    autoPlayStoryTrack,
    isNarrationPlaying,
    storySuggestion,
    togglePlay,
    selectTrack,
    nextTrack,
    prevTrack,
    setVolume,
    setAutoDuck,
    setPlayMode,
    setAutoPlayStoryTrack,
  } = useBackgroundMusic();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mobileModalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close popover/modal on outside click or Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedInsideTrigger = containerRef.current?.contains(target);
      const clickedInsideMobileModal = mobileModalRef.current?.contains(target);
      if (!clickedInsideTrigger && !clickedInsideMobileModal) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // Lock body scroll on mobile when centered modal is open
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    if (window.innerWidth >= 640) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const tracksWithCredits = useMemo(
    () => tracks.filter((t) => Boolean(t.credit)),
    [tracks]
  );

  const volumePercent = Math.round(volume * 100);
  const hasMultipleTracks = tracks.length > 1;
  const hasStorySuggestionPending = Boolean(
    storySuggestion &&
      (!isPlaying || currentTrack.id !== storySuggestion.track.id)
  );

  const renderPanelContent = (isMobileModal: boolean) => (
    <>
      {/* Story Suggested Track Highlight */}
      {storySuggestion && (
        <div className="mb-3 p-2.5 rounded-lg border border-jade-border bg-jade-soft/70 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-jade">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>Trilha desta história</span>
            </div>
            <p className="text-xs font-semibold text-ink truncate mt-0.5">
              {storySuggestion.track.titlePt}{" "}
              <span className="font-zh font-normal text-muted">
                {storySuggestion.track.titleZh}
              </span>
            </p>
          </div>
          {currentTrack.id === storySuggestion.track.id && isPlaying ? (
            <span className="text-[11px] font-semibold text-jade shrink-0 px-2 py-1">
              Tocando
            </span>
          ) : (
            <button
              type="button"
              onClick={() =>
                selectTrack(storySuggestion.track.id, { autoplay: true })
              }
              className="px-2.5 py-1.5 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold shrink-0 inline-flex items-center gap-1 transition-colors"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Ouvir</span>
            </button>
          )}
        </div>
      )}

      {/* Now Playing Header + Transport */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-border">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm sm:text-xs font-semibold text-ink truncate">
              {currentTrack.titlePt}
            </span>
            <span className="text-xs sm:text-[11px] font-zh text-muted shrink-0">
              {currentTrack.titleZh}
            </span>
          </div>
          <p className="text-xs sm:text-[11px] text-muted mt-0.5 truncate">
            {currentTrack.subtitlePt}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hasMultipleTracks && (
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Faixa anterior"
              title="Faixa anterior"
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-md text-muted hover:text-ink hover:bg-surface flex items-center justify-center transition-colors"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={togglePlay}
            className={`w-9 h-9 sm:w-8 sm:h-8 rounded-md flex items-center justify-center shrink-0 transition-colors ${
              isPlaying
                ? "bg-jade text-canvas hover:bg-jade-deep"
                : "bg-surface border border-border text-ink hover:bg-jade-soft hover:text-jade"
            }`}
            aria-label={isPlaying ? "Pausar trilha" : "Tocar trilha"}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 sm:w-3.5 sm:h-3.5 fill-current" />
            ) : (
              <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5 fill-current ml-0.5" />
            )}
          </button>

          {hasMultipleTracks && (
            <button
              type="button"
              onClick={nextTrack}
              aria-label="Próxima faixa"
              title="Próxima faixa"
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-md text-muted hover:text-ink hover:bg-surface flex items-center justify-center transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          )}

          {isMobileModal && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-9 h-9 rounded-md text-muted hover:text-ink hover:bg-surface flex items-center justify-center shrink-0 transition-colors ml-0.5"
              aria-label="Fechar controles da trilha sonora"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Play Mode Selector (shown when multiple tracks exist) */}
      {hasMultipleTracks && (
        <div className="py-2.5 border-b border-border flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-muted">Modo</span>
          <div
            role="group"
            aria-label="Modo de reprodução"
            className="inline-flex items-center bg-surface border border-border rounded-md p-0.5"
          >
            {PLAY_MODE_OPTIONS.map(({ id, label, title, Icon }) => {
              const active = playMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPlayMode(id)}
                  title={title}
                  aria-pressed={active}
                  className={`px-2 py-1 rounded-[5px] text-[11px] font-medium inline-flex items-center gap-1 transition-colors ${
                    active
                      ? "bg-jade text-canvas font-semibold"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Track selector */}
      {hasMultipleTracks && (
        <div className="py-2.5 border-b border-border">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-[11px] font-medium text-muted">
              Faixas ({tracks.length})
            </p>
          </div>
          <div
            role="listbox"
            aria-label="Lista de trilhas sonoras"
            className="max-h-48 overflow-y-auto space-y-1 pr-0.5"
          >
            {tracks.map((track) => {
              const selected = track.id === currentTrack.id;
              const durationLabel = formatDuration(track.durationSec);
              return (
                <button
                  key={track.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => selectTrack(track.id, { autoplay: true })}
                  className={`w-full text-left px-2.5 py-2 sm:px-2 sm:py-1.5 rounded-md text-xs flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? "bg-jade-soft text-jade font-semibold border border-jade-border/60"
                      : "text-ink hover:bg-surface border border-transparent"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate">{track.titlePt}</span>
                      <span className="font-zh text-[11px] text-muted shrink-0">
                        {track.titleZh}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-muted font-normal">
                      <span>{BGM_MOOD_LABELS[track.mood]}</span>
                      {track.storyTitlePt && (
                        <>
                          <span>•</span>
                          <span className="truncate">
                            De: {track.storyTitlePt}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {durationLabel && (
                    <span className="font-mono text-[10px] text-muted shrink-0">
                      {durationLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Volume Control & Preferences */}
      <div className="pt-3 space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs sm:text-[11px] mb-2 sm:mb-1.5">
            <span className="font-medium text-muted flex items-center gap-1.5">
              {volumePercent === 0 ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              Volume da trilha
            </span>
            <span className="font-mono text-ink font-medium">
              {volumePercent}%
              {autoDuck && isNarrationPlaying && isPlaying ? " (reduzido)" : ""}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={volumePercent}
            onChange={(e) => setVolume(Number(e.target.value) / 100)}
            aria-label="Volume da trilha sonora"
            className="w-full accent-[var(--color-jade)] cursor-pointer h-2 sm:h-1.5 rounded-lg"
          />
        </div>

        {/* Auto-ducking toggle */}
        <label className="flex items-start gap-2.5 sm:gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoDuck}
            onChange={(e) => setAutoDuck(e.target.checked)}
            className="mt-0.5 rounded border-border accent-[var(--color-jade)] cursor-pointer"
          />
          <span className="text-xs sm:text-[11px] leading-snug text-muted">
            Abaixar automaticamente quando a narração da história estiver tocando
          </span>
        </label>

        {/* Auto-play story suggested track toggle */}
        <label className="flex items-start gap-2.5 sm:gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoPlayStoryTrack}
            onChange={(e) => setAutoPlayStoryTrack(e.target.checked)}
            className="mt-0.5 rounded border-border accent-[var(--color-jade)] cursor-pointer"
          />
          <span className="text-xs sm:text-[11px] leading-snug text-muted">
            Tocar automaticamente a trilha sugerida ao abrir uma história
          </span>
        </label>

        {/* Track Credits (if any track has attribution metadata) */}
        {tracksWithCredits.length > 0 && (
          <div className="pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => setShowCredits((prev) => !prev)}
              className="w-full flex items-center justify-between text-[11px] text-muted hover:text-ink transition-colors"
            >
              <span>Créditos das faixas</span>
              {showCredits ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
            {showCredits && (
              <ul className="mt-2 space-y-1.5 max-h-28 overflow-y-auto text-[10px] text-muted">
                {tracksWithCredits.map((t) => (
                  <li key={t.id} className="leading-snug">
                    <strong className="text-ink">{t.titlePt}:</strong>{" "}
                    {t.credit?.author} ({t.credit?.license})
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </>
  );

  return (
    <div ref={containerRef} className="relative flex items-center">
      {/* Compact Header Control: 1-click Play/Pause + Popover/Modal Trigger */}
      <div
        className={`flex items-center rounded-md border transition-colors ${
          isPlaying
            ? "bg-jade-soft border-jade-border text-jade"
            : "bg-surface border-border text-muted hover:text-ink"
        }`}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pausar trilha sonora" : "Tocar trilha sonora"}
          title={
            isPlaying
              ? `Pausar trilha (${currentTrack.titlePt})`
              : `Ouvir trilha de fundo (${currentTrack.titlePt})`
          }
          className="h-9 sm:h-8 px-2 flex items-center gap-1.5 text-xs font-medium rounded-l-md hover:opacity-85 transition-opacity"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 shrink-0 fill-current" />
          ) : (
            <Music className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Configurar trilha sonora"
          aria-expanded={open}
          title={
            hasStorySuggestionPending
              ? `Trilha sugerida disponível: ${storySuggestion?.track.titlePt}`
              : "Volume e opções da trilha sonora"
          }
          className={`relative h-9 sm:h-8 px-1.5 flex items-center justify-center border-l rounded-r-md transition-colors ${
            isPlaying
              ? "border-jade-border/70 hover:bg-jade/10"
              : "border-border hover:bg-canvas/60"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {hasStorySuggestionPending && (
            <span
              className="absolute top-1.5 right-1 w-1.5 h-1.5 rounded-full bg-jade"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {/* Desktop Popover Panel (sm+) */}
      {open && (
        <div
          role="dialog"
          aria-label="Controles da trilha sonora"
          className="hidden sm:block absolute right-0 top-full mt-2 w-80 rounded-lg border border-border bg-canvas shadow-lg p-3.5 z-50"
        >
          {renderPanelContent(false)}
        </div>
      )}

      {/* Mobile Centered Modal (< sm), rendered in portal to escape header backdrop-filter */}
      {open &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-50 sm:hidden flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Controles da trilha sonora"
          >
            <div
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] modal-backdrop-anim"
              aria-hidden="true"
            />
            <div
              ref={mobileModalRef}
              className="relative z-10 w-full max-w-sm rounded-xl border border-border bg-canvas shadow-2xl p-4 modal-sheet-anim"
            >
              {renderPanelContent(true)}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
