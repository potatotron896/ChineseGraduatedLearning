"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Search,
} from "lucide-react";
import type { QualityChapter, QualityStory } from "@/types/quality";
import type { HskDistributionItem } from "@/types/story";
import { HskDistributionBar } from "@/components/HskDistributionBar";

interface CatalogQualityTabProps {
  stories: QualityStory[];
}

type StatusFilter = "all" | "passed" | "attention" | "with-delta";
type ModeFilter = "all" | "graduated" | "legacy";
type SortMode = "default" | "score-asc" | "score-desc";

function DeltaBadge({ delta, suffix = "" }: { delta: number | null; suffix?: string }) {
  if (delta === null || delta === undefined) return null;
  if (delta === 0) {
    return (
      <span className="font-mono text-[11px] text-muted ml-1" title="Sem alteração vs. rodada anterior">
        (=0)
      </span>
    );
  }
  const isPos = delta > 0;
  return (
    <span
      className={`font-mono text-[11px] font-medium ml-1 ${
        isPos ? "text-jade" : "text-cinnabar"
      }`}
      title="Variação vs. rodada anterior"
    >
      ({isPos ? "+" : ""}
      {delta}
      {suffix})
    </span>
  );
}

function ChapterDetailPanel({
  chapter,
  slug,
}: {
  chapter: QualityChapter;
  slug: string;
}) {
  const allIssues = [
    ...chapter.issues.pedagogical.map((d) => ({ dim: "Pedagógico", detail: d })),
    ...chapter.issues.lexicon.map((d) => ({ dim: "Léxico", detail: d })),
    ...chapter.issues.sentences.map((d) => ({ dim: "Frases", detail: d })),
    ...chapter.issues.quiz.map((d) => ({ dim: "Quiz", detail: d })),
  ];

  return (
    <div className="bg-canvas border-t border-border px-4 py-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted font-mono">
          <span>{chapter.stats.sentences} frases</span>
          <span>·</span>
          <span>{chapter.stats.hanzi} hanzi</span>
          <span>·</span>
          <span>{chapter.stats.uniqueWords} palavras únicas</span>
          <span>·</span>
          <span>{chapter.stats.uniqueChars} caracteres únicos</span>
        </div>
        <Link
          href={`/stories/${slug}/chapter/${chapter.chapterId}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-jade hover:text-jade-deep underline underline-offset-4"
        >
          Abrir no leitor
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {chapter.stats.distribution && chapter.stats.distribution.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted mb-1.5">Distribuição HSK 3.0</p>
          <HskDistributionBar distribution={chapter.stats.distribution as HskDistributionItem[]} />
        </div>
      )}

      {allIssues.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-ink">Pendências Determinísticas ({allIssues.length})</p>
          <ul className="space-y-1">
            {allIssues.map((iss, idx) => (
              <li
                key={idx}
                className="text-xs text-muted flex items-start gap-2 bg-surface rounded-[6px] px-2.5 py-1.5 border border-border"
              >
                <span className="font-mono text-[11px] font-semibold text-ginkgo shrink-0">
                  [{iss.dim}]
                </span>
                <span>{iss.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-xs text-jade flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Nenhuma pendência determinística encontrada neste capítulo.
        </p>
      )}

      {chapter.qualitativeHistory.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-border">
          <p className="text-xs font-medium text-ink">
            Histórico de Avaliações Qualitativas ({chapter.qualitativeHistory.length})
          </p>
          <div className="space-y-2">
            {chapter.qualitativeHistory.map((q, idx) => (
              <div
                key={idx}
                className="bg-surface rounded-[6px] border border-border p-2.5 text-xs space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono">
                    <span className={q.pass ? "text-jade font-semibold" : "text-ginkgo font-semibold"}>
                      {q.pass ? "APROVADO" : "ATENÇÃO"} · {q.average}/5
                    </span>
                    <span className="text-muted">({q.commit})</span>
                    <span className="text-muted">{q.timestamp.slice(0, 10)}</span>
                  </div>
                  <div className="font-mono text-[11px] text-muted">
                    Nat:{q.scores.naturalness} · Coer:{q.scores.coherence} · Quiz:{q.scores.quizQuality} · PT/Etim:{q.scores.ptAndEtymology}
                  </div>
                </div>
                {q.issues.length > 0 && (
                  <ul className="space-y-1 pl-2 border-l-2 border-border">
                    {q.issues.map((iss, i) => (
                      <li key={i} className="text-muted">
                        <span className="font-mono text-[11px] text-ink">[{iss.dimension}]</span>{" "}
                        {iss.detail}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function CatalogQualityTab({ stories }: CatalogQualityTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [expandedStories, setExpandedStories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (stories[0]) initial[stories[0].slug] = true;
    return initial;
  });
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});

  const filteredStories = useMemo(() => {
    const q = search.trim().toLowerCase();

    const mapped = stories
      .filter((story) => {
        if (modeFilter !== "all" && story.specMode !== modeFilter) return false;
        if (!q) return true;
        const matchStory =
          story.titlePt.toLowerCase().includes(q) ||
          story.titleZh.toLowerCase().includes(q) ||
          story.slug.toLowerCase().includes(q);
        const matchChapter = story.chapters.some(
          (c) =>
            c.chapterTitlePt.toLowerCase().includes(q) ||
            c.chapterId.toLowerCase().includes(q)
        );
        return matchStory || matchChapter;
      })
      .map((story) => {
        const chapters = story.chapters.filter((c) => {
          if (statusFilter === "passed") return c.pass;
          if (statusFilter === "attention") return !c.pass;
          if (statusFilter === "with-delta") {
            return c.deltas.overall !== null && c.deltas.overall !== 0;
          }
          return true;
        });
        return { ...story, chapters };
      })
      .filter((story) => story.chapters.length > 0);

    if (sortMode === "score-asc") {
      mapped.sort((a, b) => a.averageOverall - b.averageOverall);
    } else if (sortMode === "score-desc") {
      mapped.sort((a, b) => b.averageOverall - a.averageOverall);
    }

    return mapped;
  }, [stories, search, statusFilter, modeFilter, sortMode]);

  const toggleStory = (slug: string) => {
    setExpandedStories((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const toggleChapter = (key: string) => {
    setExpandedChapters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      {/* Barra de Filtros */}
      <div className="bg-surface border border-border rounded-[10px] p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar história, slug ou capítulo..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-canvas border border-border rounded-[6px] text-ink placeholder:text-muted focus:outline-none focus:border-jade"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[6px] border border-border bg-canvas p-0.5 text-xs">
            {(
              [
                ["all", "Todos"],
                ["passed", "Aprovados"],
                ["attention", "Com Atenção"],
                ["with-delta", "Com Delta"],
              ] as [StatusFilter, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`px-2.5 py-1 rounded-[4px] font-medium transition-colors ${
                  statusFilter === val
                    ? "bg-jade text-canvas"
                    : "text-muted hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-[6px] border border-border bg-canvas p-0.5 text-xs">
            {(
              [
                ["all", "Todos Modos"],
                ["graduated", "HSK Graduado"],
                ["legacy", "Legado"],
              ] as [ModeFilter, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setModeFilter(val)}
                className={`px-2.5 py-1 rounded-[4px] font-medium transition-colors ${
                  modeFilter === val
                    ? "bg-jade text-canvas"
                    : "text-muted hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Ordenar histórias"
            className="text-xs bg-canvas border border-border rounded-[6px] px-2.5 py-1.5 text-ink focus:outline-none focus:border-jade"
          >
            <option value="default">Ordem do Catálogo</option>
            <option value="score-asc">Menor Nota Média</option>
            <option value="score-desc">Maior Nota Média</option>
          </select>
        </div>
      </div>

      {/* Lista de Histórias */}
      {filteredStories.length === 0 ? (
        <div className="bg-surface border border-border rounded-[10px] p-8 text-center text-sm text-muted">
          Nenhum capítulo encontrado para os filtros selecionados.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredStories.map((story) => {
            const isOpen = Boolean(expandedStories[story.slug]);
            return (
              <div
                key={story.slug}
                className="bg-surface border border-border rounded-[10px] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleStory(story.slug)}
                  className="w-full px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-surface-elevated/60 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-muted shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-ink truncate">
                          {story.titlePt}
                        </span>
                        {story.titleZh && (
                          <span className="font-zh text-sm text-muted">{story.titleZh}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-muted">
                        <span className="font-mono">{story.slug}</span>
                        <span>·</span>
                        <span>HSK {story.targetHsk}</span>
                        <span>·</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[11px] font-medium border ${
                            story.specMode === "graduated"
                              ? "bg-jade-soft text-jade border-jade-border"
                              : "bg-ginkgo-soft text-ink border-ginkgo/40"
                          }`}
                        >
                          {story.specMode === "graduated" ? "HSK Graduado" : "Legado"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-xs text-muted">Aprovados</div>
                      <div className="font-mono text-sm font-semibold text-ink">
                        {story.passedChapters}/{story.totalChapters}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted">Média</div>
                      <div
                        className={`font-mono text-sm font-semibold ${
                          story.averageOverall >= 90 ? "text-jade" : "text-ginkgo"
                        }`}
                      >
                        {story.averageOverall}
                      </div>
                    </div>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-border divide-y divide-border">
                    {story.chapters.map((ch) => {
                      const chKey = `${story.slug}::${ch.chapterId}`;
                      const chOpen = Boolean(expandedChapters[chKey]);
                      const issueCount =
                        ch.issues.pedagogical.length +
                        ch.issues.lexicon.length +
                        ch.issues.sentences.length +
                        ch.issues.quiz.length;

                      return (
                        <div key={chKey}>
                          <button
                            type="button"
                            onClick={() => toggleChapter(chKey)}
                            className="w-full px-4 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-left bg-canvas/50 hover:bg-surface-elevated/40 transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {chOpen ? (
                                <ChevronDown className="w-3.5 h-3.5 text-muted shrink-0" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-muted shrink-0" />
                              )}
                              <span className="font-mono text-xs text-muted shrink-0">
                                {ch.chapterId}
                              </span>
                              <span className="text-xs font-medium text-ink truncate">
                                {ch.chapterTitlePt}
                              </span>
                              <span className="hidden sm:inline-block text-[11px] font-mono text-muted px-1.5 py-0.5 bg-surface rounded border border-border">
                                {ch.specLabel}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-xs font-mono pl-5 md:pl-0">
                              <span>
                                Geral:{" "}
                                <strong className="text-ink">{ch.scores.overall}</strong>
                                <DeltaBadge delta={ch.deltas.overall} />
                              </span>
                              <span className="text-muted">
                                Ped:{ch.scores.pedagogical} · Léx:{ch.scores.lexicon} · Fras:{ch.scores.sentences} · Quiz:{ch.scores.quiz}
                              </span>
                              {ch.latestQualitative && (
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[11px] border ${
                                    ch.latestQualitative.pass
                                      ? "bg-jade-soft text-jade border-jade-border"
                                      : "bg-ginkgo-soft text-ink border-ginkgo/40"
                                  }`}
                                >
                                  Qual: {ch.latestQualitative.average}/5
                                </span>
                              )}
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                  ch.pass
                                    ? "bg-jade-soft text-jade border-jade-border"
                                    : "bg-ginkgo-soft text-ink border-ginkgo/40"
                                }`}
                              >
                                {ch.pass ? (
                                  <>
                                    <CheckCircle2 className="w-3 h-3" />
                                    OK
                                  </>
                                ) : (
                                  <>
                                    <AlertTriangle className="w-3 h-3 text-ginkgo" />
                                    {issueCount} aviso{issueCount !== 1 ? "s" : ""}
                                  </>
                                )}
                              </span>
                            </div>
                          </button>

                          {chOpen && <ChapterDetailPanel chapter={ch} slug={story.slug} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
