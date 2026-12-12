"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Gamepad2, Play, Shield, Trophy } from "lucide-react";
import { MINIGAME_EPISODES } from "@/data/minigames";
import { loadAllCompletions, loadPlayerMinigameProfile } from "@/lib/minigames/storage";
import type { MinigameCompletion, PlayerMinigameProfile } from "@/types/minigame";

const FORMAT_LABELS = {
  survival: "Survival Horror PS1",
  escape: "Escape",
  mystery: "Mistério",
};

export default function JogosHubPage() {
  const [completions, setCompletions] = useState<Record<string, MinigameCompletion>>({});
  const [profile, setProfile] = useState<PlayerMinigameProfile | null>(null);

  useEffect(() => {
    setCompletions(loadAllCompletions());
    setProfile(loadPlayerMinigameProfile());
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-jade">WenDu · Episódios Jogáveis</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Jogos 3D em Mandarim</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Entre nos cenários das histórias em formato survival horror estilo PS1. Leia placas, bilhetes e rádios para
            sobreviver — com suporte a teclado, celular e controles Xbox / PS5.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/jogos/inspetor"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink hover:border-jade/60 transition-colors"
          >
            <Gamepad2 className="h-4 w-4 text-jade" />
            Inspetor 3D (GLBs & Props)
          </Link>

          {profile && (
            <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs">
              <Shield className="h-4 w-4 text-jade" />
              <div>
                <div className="font-semibold text-ink">
                  Dificuldade: {profile.difficultyMode === "adaptive" ? `Adaptativa (Tier ${profile.difficultyTier}/5)` : profile.difficultyMode}
                </div>
                <div className="text-ink-muted">
                  {profile.episodesCompleted} concluídos · {profile.zeroDeathStreak} sem morrer
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {MINIGAME_EPISODES.map((ep) => {
          const comp = completions[ep.id];
          return (
            <div
              key={ep.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-sm transition-colors hover:border-jade/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    <span className="rounded bg-jade-soft px-2 py-0.5 font-semibold text-jade">
                      HSK {ep.level}
                    </span>
                    <span className="rounded border border-border px-2 py-0.5 text-ink-muted">
                      {FORMAT_LABELS[ep.format]}
                    </span>
                    <span className="flex items-center gap-1 text-ink-muted">
                      <Clock className="h-3 w-3" /> {ep.estimatedMinutes} min
                    </span>
                  </div>

                  {comp && (
                    <span className="flex items-center gap-1 rounded border border-jade/40 bg-jade-soft px-2 py-0.5 font-mono text-xs font-bold text-jade">
                      <Trophy className="h-3.5 w-3.5" /> Rank {comp.bestRank}
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-xl font-bold text-ink">
                  {ep.titlePt}{" "}
                  <span className="ml-1 font-serif text-base font-normal text-ink-muted">{ep.titleNative}</span>
                </h2>
                <p className="mt-1.5 text-sm text-ink-muted">{ep.subtitlePt}</p>

                <div className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs text-ink-muted border border-border/60">
                  <strong className="text-ink">Mistério:</strong> {ep.mysteryQuestionPt}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 pt-3 border-t border-border/60">
                <Link
                  href={`/jogos/${ep.slug}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-jade px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                >
                  <Play className="h-4 w-4" /> Jogar Episódio (RE2)
                </Link>
                <Link
                  href={`/jogos/${ep.slug}?mode=2d`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2.5 text-sm text-ink-muted hover:text-ink hover:border-jade/60"
                  title="Modo alternativo Top-Down 2D"
                >
                  2D
                </Link>
                <Link
                  href={`/stories/${ep.storySlug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2.5 text-sm text-ink-muted hover:text-ink hover:border-ink/30"
                >
                  <BookOpen className="h-4 w-4" /> História
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center gap-2 rounded-lg border border-border/70 bg-surface/60 px-4 py-3 text-xs text-ink-muted">
        <Gamepad2 className="h-4 w-4 shrink-0 text-jade" />
        <span>
          Controles: <strong>WASD / Setas</strong> para mover, <strong>E</strong> interagir, <strong>Q / Botão Dir.</strong> mirar com lock-on, <strong>F / Botão Esq.</strong> atirar, <strong>I</strong> inventário. Controles <strong>Xbox e PS5</strong> são detectados automaticamente.
        </span>
      </div>
    </div>
  );
}

