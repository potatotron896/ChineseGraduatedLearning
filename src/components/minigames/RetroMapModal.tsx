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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
      <div className="w-full max-w-lg rounded-lg border border-emerald-500/50 bg-[#050d08] p-5 font-mono text-emerald-200 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
        <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2.5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-emerald-400">
              MAPA TÁTICO · {episode.titleNative}
            </p>
            <h2 className="text-sm font-bold text-white">{episode.titlePt}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-emerald-500/40 px-2.5 py-1 text-xs text-emerald-200 hover:bg-emerald-950"
          >
            Fechar [M / Esc]
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {episode.rooms.map((room) => {
            const isCurrent = room.id === currentRoomId;
            const visited = visitedRooms.has(room.id);
            return (
              <div
                key={room.id}
                className={`rounded border p-3 transition-colors ${
                  isCurrent
                    ? "border-emerald-400 bg-emerald-950/50 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                    : visited
                      ? "border-emerald-800/70 bg-emerald-950/20"
                      : "border-zinc-800 bg-zinc-950/60 opacity-55"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isCurrent ? "bg-emerald-300 animate-pulse" : visited ? "bg-emerald-700" : "bg-zinc-700"
                      }`}
                    />
                    <span className="text-sm font-bold text-white">
                      {visited ? `${room.nameNative} · ${room.namePt}` : "??? (Área não explorada)"}
                    </span>
                  </div>
                  {isCurrent && (
                    <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      VOCÊ ESTÁ AQUI
                    </span>
                  )}
                </div>

                {visited && (
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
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
                          className={`rounded border px-2 py-0.5 ${
                            d.isExitGoal
                              ? locked
                                ? "border-amber-500/70 bg-amber-950/40 text-amber-300"
                                : "border-emerald-400 bg-emerald-900/50 text-emerald-200 font-bold"
                              : locked
                                ? "border-red-500/70 bg-red-950/40 text-red-300"
                                : "border-emerald-700/60 bg-emerald-950/40 text-emerald-300"
                          }`}
                        >
                          {d.isExitGoal ? "SAÍDA " : "Porta "}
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

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-emerald-500/20 pt-3 text-[10px] text-emerald-400/80">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Aberta
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-400" /> Trancada
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Saída Final (出口)
          </span>
        </div>
      </div>
    </div>
  );
}
