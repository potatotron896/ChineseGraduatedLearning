"use client";

import React, { useState } from "react";
import { Volume2, X } from "lucide-react";
import type { GameTextToken, LanguageAdapter } from "@/types/minigame";

interface TokenInspectorBarProps {
  tokens: string[];
  adapter: LanguageAdapter;
  onInspectToken: (token: GameTextToken) => void;
  onSpeak: (text: string) => void;
  className?: string;
}

export function InteractiveTokenLine({
  tokens,
  adapter,
  onInspectToken,
  className = "",
}: Omit<TokenInspectorBarProps, "onSpeak">) {
  const resolved = adapter.resolveTokens(tokens);

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-0.5 leading-relaxed ${className}`}>
      {resolved.map((tok, i) => {
        const clickable = Boolean(tok.meaningPt);
        if (!clickable) {
          return (
            <span key={`${tok.surface}-${i}`} className="select-text">
              {tok.surface}
            </span>
          );
        }
        return (
          <button
            key={`${tok.surface}-${i}`}
            type="button"
            onClick={() => onInspectToken(tok)}
            className="px-0.5 border-b border-emerald-500/35 hover:bg-emerald-500/25 hover:text-[#4ade80] hover:border-[#4ade80] focus:outline-none focus:bg-emerald-500/30 transition-colors cursor-pointer"
            title="Clique para inspecionar (conta no Rank)"
          >
            {tok.surface}
          </button>
        );
      })}
    </span>
  );
}

export function MiniWordInspector({
  token,
  onClose,
  onSpeak,
}: {
  token: GameTextToken | null;
  onClose: () => void;
  onSpeak: (text: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!token) return null;

  return (
    <div className="mt-3 ps1-frame p-3.5 text-left text-base text-zinc-100">
      <div className="flex items-start justify-between gap-2 border-b border-zinc-800/90 pb-2">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span className="ps1-zh text-2xl sm:text-3xl font-bold text-[#4ade80]">{token.surface}</span>
          {token.phonetic && (
            <span className="ps1-mono text-sm text-emerald-200">{token.phonetic}</span>
          )}
          {token.level && (
            <span className="ps1-frame-inset px-2 py-0.5 text-xs ps1-mono text-amber-300">
              HSK {token.level}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSpeak(token.surface)}
            className="ps1-btn p-2 text-zinc-200 cursor-pointer"
            aria-label="Ouvir pronúncia"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ps1-btn p-2 text-zinc-300 cursor-pointer"
            aria-label="Fechar inspetor"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mt-2 ps1-body text-base text-white font-medium">{token.meaningPt}</p>

      {token.compoundLogicPt && (
        <p className="mt-1 ps1-body text-sm text-zinc-300 leading-relaxed">{token.compoundLogicPt}</p>
      )}

      {token.components && token.components.length > 0 && (
        <div className="mt-2.5">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="ps1-mono text-xs text-[#4ade80] hover:underline cursor-pointer"
          >
            {expanded ? "▼ Ocultar caracteres" : `▶ Ver decomposição (${token.components.length})`}
          </button>
          {expanded && (
            <div className="mt-2 ps1-frame-inset p-2.5 space-y-1.5 text-sm text-zinc-200">
              {token.components.map((c, idx) => (
                <div key={`${c.char}-${idx}`}>
                  <span className="ps1-zh font-bold text-white text-base">{c.char}</span>{" "}
                  {c.pinyin && <span className="ps1-mono text-emerald-300 text-xs">({c.pinyin})</span>} —{" "}
                  <span className="ps1-body">{c.meaningPt}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

