"use client";

import React from "react";
import type { MinigameEpisode } from "@/types/minigame";

interface RetroMapModalProps {
  episode: MinigameEpisode;
  currentRoomId: string;
  visitedRooms: Set<string>;
  unlockedDoors: Set<string>;
  solvedPuzzles: Set<string>;
  onClose: () => void;
}

export function RetroMapModal({
  episode,
  currentRoomId,
  visitedRooms,
  unlockedDoors,
  solvedPuzzles,
  onClose,
}: RetroMapModalProps) {
  return (
    <div className="ps1-ui-root ps1-inventory-bg fixed inset-0 z-40 flex items-center justify-center p-4">
      <div className="ps1-frame w-full max-w-lg p-5 text-zinc-200">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="ps1-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
              MAPA TÁTICO · {episode.titleNative}
            </p>
            <h2 className="ps1-serif text-base font-semibold text-white mt-0.5">
              {episode.titlePt}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ps1-btn px-3 py-1.5 ps1-mono text-[11px] uppercase tracking-wider text-zinc-200 cursor-pointer"
          >
            Fechar [M / Esc]
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {episode.rooms.map((room) => {
            const isCurrent = room.id === currentRoomId;
            const visited = visitedRooms.has(room.id);
            return (
              <div
                key={room.id}
                className={`border p-3 rounded-[2px] transition-colors ${
                  isCurrent
                    ? "border-emerald-400/70 bg-emerald-950/25"
                    : visited
                      ? "border-white/15 bg-white/[0.03]"
                      : "border-white/5 bg-black/40 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isCurrent
                          ? "bg-emerald-400 animate-pulse"
                          : visited
                            ? "bg-zinc-400"
                            : "bg-zinc-700"
                      }`}
                    />
                    <span className="ps1-body text-sm font-medium text-white">
                      {visited ? (
                        <>
                          <span className="ps1-zh mr-1.5">{room.nameNative}</span>
                          <span className="text-zinc-400">· {room.namePt}</span>
                        </>
                      ) : (
                        "??? (Área não explorada)"
                      )}
                    </span>
                  </div>
                  {isCurrent && (
                    <span className="border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 ps1-mono text-[10px] tracking-wider text-emerald-300">
                      ATUAL
                    </span>
                  )}
                </div>

                {visited && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 ps1-mono text-[11px]">
                    {room.doors.map((d) => {
                      const locked =
                        !unlockedDoors.has(d.id) &&
                        Boolean(
                          d.lockedByItemId ||
                            (d.lockedByPuzzleId && !solvedPuzzles.has(d.lockedByPuzzleId)) ||
                            d.lockedByFlag
                        );
                      return (
                        <span
                          key={d.id}
                          className={`border px-2 py-0.5 rounded-[2px] ${
                            d.isExitGoal
                              ? locked
                                ? "border-amber-500/50 bg-amber-950/30 text-amber-300"
                                : "border-emerald-400/60 bg-emerald-950/40 text-emerald-200 font-semibold"
                              : locked
                                ? "border-red-500/50 bg-red-950/30 text-red-300"
                                : "border-white/15 bg-white/5 text-zinc-300"
                          }`}
                        >
                          {d.isExitGoal ? "SAÍDA " : ""}
                          {d.label ?? d.toRoomId}: {locked ? "TRANCADA" : "ABERTA"}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-white/10 pt-3 ps1-mono text-[10px] uppercase tracking-wider text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-zinc-400" /> Aberta
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-400" /> Trancada
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Saída Final (出口)
          </span>
        </div>
      </div>
    </div>
  );
}
