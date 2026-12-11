"use client";

import React, { useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import type {
  DocumentDef,
  GameTextToken,
  ItemCategory,
  ItemDef,
  LanguageAdapter,
  MinigameEpisode,
} from "@/types/minigame";
import { InteractiveTokenLine, MiniWordInspector } from "./TokenInspectorBar";

export function getConditionState(hp: number): {
  label: "Fine" | "Caution" | "Danger";
  color: string;
  stroke: string;
  fast: boolean;
} {
  if (hp > 65) {
    return {
      label: "Fine",
      color: "text-[#4ade80]",
      stroke: "#4ade80",
      fast: false,
    };
  }
  if (hp > 30) {
    return {
      label: "Caution",
      color: "text-[#facc15]",
      stroke: "#facc15",
      fast: false,
    };
  }
  return {
    label: "Danger",
    color: "text-[#ef4444]",
    stroke: "#ef4444",
    fast: true,
  };
}

export function Ps1EkgMonitor({
  hp,
  compact = false,
}: {
  hp: number;
  compact?: boolean;
}) {
  const cond = getConditionState(hp);

  return (
    <div
      className={`ps1-ekg-grid ps1-frame-inset relative overflow-hidden ${
        compact ? "h-8 w-24 px-1.5" : "h-16 w-full px-2"
      }`}
    >
      <div className="absolute inset-0 overflow-hidden opacity-90">
        <svg
          viewBox="0 0 200 40"
          preserveAspectRatio="none"
          className={`h-full w-[200%] ${
            cond.fast ? "ps1-ekg-wave-fast" : "ps1-ekg-wave"
          }`}
        >
          <path
            d="M0,22 L18,22 L23,18 L27,24 L31,6 L36,34 L41,19 L46,22 L70,22 L75,18 L79,24 L83,6 L88,34 L93,19 L98,22 L118,22 L123,18 L127,24 L131,6 L136,34 L141,19 L146,22 L170,22 L175,18 L179,24 L183,6 L188,34 L193,19 L200,22"
            fill="none"
            stroke={cond.stroke}
            strokeWidth={compact ? "2.4" : "2"}
            strokeLinejoin="miter"
          />
        </svg>
      </div>
      <div
        className={`relative z-10 flex h-full items-end justify-between ${
          compact ? "pb-0.5" : "pb-1"
        }`}
      >
        <span
          className={`ps1-serif font-bold tracking-wide ${cond.color} ${
            compact ? "text-[11px]" : "text-base"
          }`}
        >
          {cond.label}
        </span>
        <span
          className={`ps1-mono ${cond.color} ${
            compact ? "text-[10px]" : "text-xs"
          }`}
        >
          {hp}%
        </span>
      </div>
    </div>
  );
}

export function Ps1ItemIcon({
  category,
  size = "md",
}: {
  category: ItemCategory;
  size?: "sm" | "md" | "lg";
}) {
  const cls =
    size === "lg"
      ? "h-20 w-20"
      : size === "md"
      ? "h-10 w-10"
      : "h-6 w-6";

  if (category === "key") {
    return (
      <svg viewBox="0 0 48 48" className={cls}>
        <circle cx="15" cy="18" r="8" fill="#d4af37" stroke="#fef08a" strokeWidth="2" />
        <circle cx="15" cy="18" r="3.2" fill="#0f2f20" />
        <rect x="22" y="16" width="19" height="4.5" fill="#d4af37" stroke="#fef08a" strokeWidth="1" />
        <rect x="33" y="20" width="3.5" height="6" fill="#b48a1e" />
        <rect x="38" y="20" width="3" height="8" fill="#d4af37" />
      </svg>
    );
  }

  if (category === "heal") {
    return (
      <svg viewBox="0 0 48 48" className={cls}>
        <rect x="9" y="12" width="30" height="26" rx="1" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        <rect x="18" y="8" width="12" height="5" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
        <rect x="21" y="17" width="6" height="16" fill="#16a34a" />
        <rect x="16" y="22" width="16" height="6" fill="#16a34a" />
      </svg>
    );
  }

  if (category === "battery") {
    return (
      <svg viewBox="0 0 48 48" className={cls}>
        <rect x="13" y="10" width="22" height="30" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
        <rect x="19" y="6" width="10" height="4" fill="#cbd5e1" />
        <rect x="15" y="12" width="18" height="8" fill="#0284c7" />
        <polygon points="25,21 19,29 24,29 22,37 29,27 24,27" fill="#fde047" />
      </svg>
    );
  }

  if (category === "ammo") {
    return (
      <svg viewBox="0 0 48 48" className={cls}>
        <rect x="8" y="14" width="26" height="22" fill="#991b1b" stroke="#fca5a5" strokeWidth="1.5" />
        <rect x="10" y="18" width="22" height="5" fill="#f8fafc" />
        <rect x="35" y="18" width="4" height="16" rx="1.5" fill="#eab308" />
        <rect x="40" y="20" width="4" height="14" rx="1.5" fill="#ca8a04" />
      </svg>
    );
  }

  if (category === "weapon") {
    return (
      <svg viewBox="0 0 48 48" className={cls}>
        <rect x="8" y="13" width="32" height="8" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="10" y="21" width="10" height="16" transform="rotate(-10 15 29)" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="20" y="21" width="8" height="5" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
      </svg>
    );
  }

  // quest / badge
  return (
    <svg viewBox="0 0 48 48" className={cls}>
      <polygon
        points="24,6 29,17 41,19 32,27 34,39 24,33 14,39 16,27 7,19 19,17"
        fill="#eab308"
        stroke="#fef08a"
        strokeWidth="2"
      />
      <circle cx="24" cy="24" r="5" fill="#0f2f20" />
    </svg>
  );
}

interface Ps1InventoryModalProps {
  episode: MinigameEpisode;
  adapter: LanguageAdapter;
  hp: number;
  ammo: number;
  battery: number;
  flashlightOn: boolean;
  currentRoomId: string;
  inventory: Array<{ itemId: string; quantity: number }>;
  readFileIds: string[];
  visitedRoomIds: string[];
  unlockedDoorIds: string[];
  onClose: () => void;
  onUseItem: (itemId: string) => void;
  onInspectToken: (tok: GameTextToken) => void;
  onSpeak: (text: string, audioUrl?: string) => void;
  inspectedToken: GameTextToken | null;
  onClearInspectedToken: () => void;
}

type InventoryTab = "ITEM" | "FILE" | "MAP";

export function Ps1InventoryModal({
  episode,
  adapter,
  hp,
  ammo,
  battery,
  flashlightOn,
  currentRoomId,
  inventory,
  readFileIds,
  visitedRoomIds,
  unlockedDoorIds,
  onClose,
  onUseItem,
  onInspectToken,
  onSpeak,
  inspectedToken,
  onClearInspectedToken,
}: Ps1InventoryModalProps) {
  const [tab, setTab] = useState<InventoryTab>("ITEM");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    inventory[0]?.itemId ?? null
  );
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    readFileIds[0] ?? null
  );
  const [showFileTranslation, setShowFileTranslation] = useState(false);

  const selectedSlot = inventory.find((s) => s.itemId === selectedItemId) ?? null;
  const selectedDef: ItemDef | null = selectedSlot
    ? episode.items.find((i) => i.id === selectedSlot.itemId) ?? null
    : null;

  const selectedDoc: DocumentDef | null = useMemo(() => {
    if (!selectedDocId) return null;
    if (!readFileIds.includes(selectedDocId)) return null;
    return episode.documents.find((d) => d.id === selectedDocId) ?? null;
  }, [episode.documents, readFileIds, selectedDocId]);

  const currentRoom =
    episode.rooms.find((r) => r.id === currentRoomId) ?? episode.rooms[0];

  const totalSlots = 6;
  const paddedSlots = Array.from({ length: totalSlots }, (_, i) => inventory[i] ?? null);

  return (
    <div className="ps1-ui-root ps1-inventory-bg fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-4xl">
        {/* Top RE2-style Tab Bar: FILE | MAP | ITEM | EXIT */}
        <div className="flex items-end justify-end gap-0.5 px-1">
          {(["FILE", "MAP", "ITEM"] as InventoryTab[]).map((t) => (
            <button
              key={t}
              type="button"
              data-active={tab === t}
              onClick={() => {
                setTab(t);
                onClearInspectedToken();
              }}
              className="ps1-tab px-4 sm:px-6 py-2 text-sm sm:text-base font-bold uppercase cursor-pointer"
            >
              {t}
            </button>
          ))}
          <button
            type="button"
            onClick={onClose}
            className="ps1-tab px-4 sm:px-6 py-2 text-sm sm:text-base font-bold uppercase text-red-200 hover:text-white cursor-pointer"
          >
            EXIT
          </button>
        </div>

        {/* Main Frame */}
        <div className="ps1-frame p-2 sm:p-3 space-y-2.5">
          {tab === "ITEM" && (
            <>
              {/* Top Strip: Portrait + Condition EKG + Equip + Flashlight */}
              <div className="grid grid-cols-12 gap-2">
                {/* Portrait */}
                <div className="col-span-4 sm:col-span-2 ps1-frame-inset p-1.5 flex flex-col items-center justify-between">
                  <span className="ps1-serif text-[11px] tracking-widest text-zinc-200 uppercase">
                    SURVIVOR
                  </span>
                  <svg viewBox="0 0 48 48" className="h-12 w-12 my-0.5">
                    <rect width="48" height="48" fill="#10172b" />
                    <circle cx="24" cy="18" r="9" fill="#d6b49c" />
                    <path d="M14,17 Q24,5 34,17 Q32,10 24,10 Q16,10 14,17 Z" fill="#271d18" />
                    <rect x="19" y="17" width="3" height="2" fill="#18181b" />
                    <rect x="26" y="17" width="3" height="2" fill="#18181b" />
                    <path d="M10,48 L14,32 L34,32 L38,48 Z" fill="#1e3a5f" />
                    <path d="M20,32 L24,40 L28,32" fill="#94a3b8" />
                  </svg>
                  <span className="ps1-zh text-xs text-emerald-300 truncate max-w-full">
                    {currentRoom?.nameNative}
                  </span>
                </div>

                {/* CONDITION EKG */}
                <div className="col-span-8 sm:col-span-5 ps1-frame p-1.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between px-1 pb-1">
                    <span className="ps1-serif text-xs tracking-[0.18em] text-zinc-200 uppercase">
                      CONDITION
                    </span>
                    <span className="ps1-mono text-xs text-zinc-300">
                      HP {hp}/100
                    </span>
                  </div>
                  <Ps1EkgMonitor hp={hp} />
                </div>

                {/* EQUIP Weapon & Flashlight */}
                <div className="col-span-12 sm:col-span-5 grid grid-cols-2 gap-2">
                  <div className="ps1-frame p-1.5 flex flex-col justify-between">
                    <span className="ps1-serif text-xs tracking-[0.15em] text-zinc-200 uppercase px-1">
                      EQUIP
                    </span>
                    <div className="ps1-slot flex items-center justify-between px-2.5 py-2 mt-1">
                      <Ps1ItemIcon category="weapon" size="md" />
                      <div className="text-right">
                        <div className="ps1-mono text-[11px] text-zinc-300">AMMO</div>
                        <div className="ps1-mono text-xl font-bold text-[#60a5fa] leading-none">
                          {ammo}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="ps1-frame p-1.5 flex flex-col justify-between">
                    <span className="ps1-serif text-xs tracking-[0.15em] text-zinc-200 uppercase px-1">
                      LIGHT
                    </span>
                    <div className="ps1-slot flex items-center justify-between px-2.5 py-2 mt-1">
                      <Ps1ItemIcon category="battery" size="md" />
                      <div className="text-right">
                        <div className="ps1-mono text-[11px] text-zinc-300">
                          {flashlightOn ? "ON" : "OFF"}
                        </div>
                        <div
                          className={`ps1-mono text-xl font-bold leading-none ${
                            battery <= 20 ? "text-red-400" : "text-emerald-300"
                          }`}
                        >
                          {battery}%
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Body: Green Inspection Box + Bottom Prompt (Left) & 6-Slot Blue Grid (Right) */}
              <div className="grid grid-cols-12 gap-2.5">
                {/* Left: Green Inspection Window + Action/Prompt Box */}
                <div className="col-span-12 md:col-span-7 flex flex-col gap-2">
                  <div className="ps1-inspect-green p-4 min-h-[176px] flex items-center gap-4">
                    {selectedDef && selectedSlot ? (
                      <>
                        <div className="ps1-frame-inset p-3 bg-black/40 shrink-0 flex items-center justify-center">
                          <Ps1ItemIcon category={selectedDef.category} size="lg" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-2.5 flex-wrap">
                            <span className="ps1-zh text-2xl sm:text-3xl font-bold text-[#4ade80]">
                              {selectedDef.nameNative}
                            </span>
                            <span className="ps1-mono text-sm font-bold text-cyan-300">
                              ×{selectedSlot.quantity}
                            </span>
                          </div>
                          <div className="ps1-body text-base sm:text-lg font-bold text-white mt-1">
                            {selectedDef.namePt}
                          </div>
                          <p className="ps1-body text-sm sm:text-base text-zinc-100 mt-1.5 leading-relaxed">
                            {selectedDef.descriptionPt}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="w-full text-center space-y-2">
                        <p className="ps1-body text-base text-emerald-200 font-medium">
                          Nenhum item selecionado.
                        </p>
                        <p className="ps1-body text-sm text-zinc-300">
                          Explore as salas para encontrar chaves, curas e pistas.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Bottom Classic RE Prompt Box */}
                  <div className="ps1-frame p-3.5 min-h-[104px] flex flex-col justify-between">
                    {selectedDef ? (
                      <>
                        <p className="ps1-body text-base sm:text-lg text-zinc-100">
                          O que fazer com{" "}
                          <span className="text-[#4ade80] font-semibold">
                            {selectedDef.namePt}
                          </span>
                          ?
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onUseItem(selectedDef.id)}
                            className="ps1-btn px-4 py-2 ps1-body text-sm sm:text-base font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <span className="text-[#4ade80] ps1-blink">▶</span> Usar / Equipar
                          </button>
                          <button
                            type="button"
                            onClick={onClose}
                            className="ps1-btn px-4 py-2 ps1-body text-sm sm:text-base text-zinc-200 cursor-pointer"
                          >
                            Voltar ao jogo
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="ps1-mono text-xs text-emerald-300 uppercase tracking-wider">
                          Objetivo Atual
                        </div>
                        <p className="ps1-body text-sm sm:text-base text-zinc-100 leading-relaxed">
                          {episode.goal.descriptionPt}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: 6-Slot Classic Blue Grid */}
                <div className="col-span-12 md:col-span-5 ps1-frame p-2.5 flex flex-col justify-between">
                  <div className="grid grid-cols-2 gap-2">
                    {paddedSlots.map((slot, idx) => {
                      const def = slot
                        ? episode.items.find((i) => i.id === slot.itemId)
                        : null;
                      const isSelected = Boolean(slot && slot.itemId === selectedItemId);

                      if (!slot || !def) {
                        return (
                          <div
                            key={`empty-${idx}`}
                            className="ps1-slot h-24 flex items-center justify-center opacity-55"
                          >
                            <span className="ps1-mono text-xs text-blue-300/35">
                              VAZIO
                            </span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={slot.itemId}
                          type="button"
                          data-selected={isSelected}
                          onClick={() => setSelectedItemId(slot.itemId)}
                          onDoubleClick={() => onUseItem(slot.itemId)}
                          className="ps1-slot h-24 p-2.5 flex flex-col items-start justify-between cursor-pointer text-left"
                        >
                          <div className="flex w-full items-start justify-between">
                            <Ps1ItemIcon category={def.category} size="md" />
                            <span className="ps1-mono text-base font-bold text-[#60a5fa]">
                              ×{slot.quantity}
                            </span>
                          </div>
                          <div className="w-full truncate leading-tight">
                            <span className="ps1-zh text-sm font-bold text-white block truncate">
                              {def.nameNative}
                            </span>
                            <span className="ps1-body text-xs text-zinc-200 block truncate">
                              {def.namePt}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-2 px-1">
                    <span className="ps1-mono text-xs text-zinc-300 shrink-0">
                      SLOTS {inventory.length}/{totalSlots}
                    </span>
                    <span className="ps1-body text-xs text-amber-300 truncate">
                      {episode.mysteryQuestionPt}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === "FILE" && (
            <div className="grid grid-cols-12 gap-2.5 min-h-[340px]">
              {/* Left: File List + Objective */}
              <div className="col-span-12 md:col-span-4 flex flex-col gap-2">
                <div className="ps1-frame-inset p-3 space-y-1.5">
                  <div className="ps1-mono text-xs uppercase tracking-widest text-emerald-400">
                    Objetivo & Mistério
                  </div>
                  <p className="ps1-body text-sm text-zinc-100 leading-relaxed">
                    {episode.goal.descriptionPt}
                  </p>
                  <p className="ps1-body text-sm text-amber-300 pt-1 leading-relaxed">
                    ? {episode.mysteryQuestionPt}
                  </p>
                </div>

                <div className="ps1-frame-inset p-2.5 flex-1 space-y-2 overflow-y-auto max-h-[280px]">
                  <div className="ps1-mono text-xs uppercase tracking-widest text-zinc-300 px-1">
                    Arquivos ({readFileIds.length}/{episode.documents.length})
                  </div>
                  {episode.documents.map((doc) => {
                    const isRead = readFileIds.includes(doc.id);
                    const isActive = selectedDocId === doc.id && isRead;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        disabled={!isRead}
                        onClick={() => {
                          setSelectedDocId(doc.id);
                          onClearInspectedToken();
                        }}
                        className={`w-full text-left px-3 py-2.5 border transition-colors ${
                          isActive
                            ? "border-emerald-400 bg-emerald-950/50 text-white"
                            : isRead
                            ? "border-zinc-700/80 bg-zinc-900/60 text-zinc-100 hover:border-zinc-500 cursor-pointer"
                            : "border-zinc-800/60 bg-black/40 text-zinc-500 cursor-not-allowed"
                        }`}
                      >
                        <div className="ps1-zh text-base font-bold">
                          {isRead ? doc.titleNative : "？？？？"}
                        </div>
                        <div className="ps1-body text-xs sm:text-sm text-zinc-300 mt-0.5">
                          {isRead ? doc.titlePt : "Documento ainda não encontrado"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: File Reader */}
              <div className="col-span-12 md:col-span-8 ps1-file-paper p-4 sm:p-5 flex flex-col justify-between">
                {selectedDoc ? (
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-2 border-b border-amber-900/40 pb-2.5">
                        <div>
                          <span className="ps1-mono text-xs uppercase tracking-widest text-amber-400">
                            {selectedDoc.isSecret ? "SECRET FILE" : "CASE FILE"}
                          </span>
                          <h3 className="ps1-zh text-xl sm:text-2xl font-bold text-amber-100 mt-0.5">
                            {selectedDoc.titleNative}{" "}
                            <span className="ps1-body text-sm sm:text-base font-normal text-zinc-200">
                              — {selectedDoc.titlePt}
                            </span>
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowFileTranslation((v) => !v)}
                          className="ps1-btn px-3 py-1.5 ps1-mono text-xs text-emerald-300 cursor-pointer shrink-0"
                        >
                          {showFileTranslation ? "Ocultar PT" : "Ver tradução"}
                        </button>
                      </div>

                      <div className="mt-4 space-y-3 text-xl sm:text-2xl text-zinc-100">
                        {selectedDoc.lines.map((line, i) => (
                          <div key={i} className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <InteractiveTokenLine
                                tokens={line.tokens}
                                adapter={adapter}
                                onInspectToken={onInspectToken}
                                className="ps1-zh leading-relaxed"
                              />
                              <button
                                type="button"
                                onClick={() => onSpeak(line.text)}
                                className="ps1-btn shrink-0 p-2 text-zinc-200 cursor-pointer"
                                title="Ouvir frase"
                              >
                                <Volume2 className="h-4 w-4" />
                              </button>
                            </div>
                            {showFileTranslation && (
                              <p className="ps1-body text-sm sm:text-base text-amber-200/90 leading-relaxed">
                                {line.translationPt}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <MiniWordInspector
                      token={inspectedToken}
                      onClose={onClearInspectedToken}
                      onSpeak={(t) => onSpeak(t)}
                    />
                  </>
                ) : (
                  <div className="flex flex-1 items-center justify-center text-center p-6">
                    <p className="ps1-body text-base text-zinc-300">
                      Selecione um arquivo encontrado à esquerda para reler as pistas.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "MAP" && (
            <div className="ps1-frame-inset p-4 sm:p-5 min-h-[340px] flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                <div>
                  <span className="ps1-mono text-xs uppercase tracking-widest text-emerald-400">
                    FLOORPLAN // {episode.titleNative}
                  </span>
                  <h3 className="ps1-serif text-lg font-bold text-white">
                    {episode.titlePt}
                  </h3>
                </div>
                <div className="flex items-center gap-3 ps1-mono text-xs">
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <span className="inline-block h-2.5 w-2.5 bg-emerald-400" /> Atual
                  </span>
                  <span className="flex items-center gap-1.5 text-sky-300">
                    <span className="inline-block h-2.5 w-2.5 bg-sky-500/50 border border-sky-400" /> Visitada
                  </span>
                  <span className="flex items-center gap-1.5 text-red-400">
                    <span className="inline-block h-2.5 w-2.5 bg-red-500" /> Trancada
                  </span>
                </div>
              </div>

              {/* Room Graph Grid */}
              <div className="my-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {episode.rooms.map((room) => {
                  const isCurrent = room.id === currentRoomId;
                  const isVisited = visitedRoomIds.includes(room.id) || isCurrent;
                  return (
                    <div
                      key={room.id}
                      className={`p-3.5 border-2 transition-all ${
                        isCurrent
                          ? "border-emerald-400 bg-emerald-950/60 shadow-[0_0_16px_rgba(74,222,128,0.22)]"
                          : isVisited
                          ? "border-sky-500/60 bg-sky-950/30"
                          : "border-zinc-800 bg-black/50 opacity-55"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="ps1-zh text-lg font-bold text-white">
                          {isVisited ? room.nameNative : "???"}
                        </span>
                        {isCurrent && (
                          <span className="ps1-mono text-xs font-bold text-emerald-300 ps1-blink">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="ps1-body text-sm text-zinc-200 mt-0.5">
                        {isVisited ? room.namePt : "Área não explorada"}
                      </div>

                      <div className="mt-3 space-y-1.5 border-t border-zinc-800/80 pt-2">
                        {room.doors.map((door) => {
                          const isLocked =
                            (door.lockedByItemId ||
                              door.lockedByPuzzleId ||
                              door.lockedByFlag) &&
                            !unlockedDoorIds.includes(door.id);
                          const targetRoom = episode.rooms.find(
                            (r) => r.id === door.toRoomId
                          );
                          return (
                            <div
                              key={door.id}
                              className="flex items-center justify-between ps1-mono text-xs"
                            >
                              <span className="text-zinc-300 truncate">
                                → {door.isExitGoal ? "SAÍDA" : targetRoom?.namePt ?? door.toRoomId}
                              </span>
                              <span
                                className={
                                  door.isExitGoal
                                    ? isLocked
                                      ? "text-amber-400"
                                      : "text-emerald-400"
                                    : isLocked
                                    ? "text-red-400"
                                    : "text-emerald-400"
                                }
                              >
                                {isLocked ? "LOCKED" : "OPEN"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="ps1-mono text-xs text-zinc-300 flex items-center justify-between">
                <span>Sala atual: {currentRoom?.namePt}</span>
                <span>Pressione [Esc] ou [Tab] para fechar</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
