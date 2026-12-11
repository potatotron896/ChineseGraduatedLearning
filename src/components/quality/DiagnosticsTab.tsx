"use client";

import React, { useState } from "react";
import { Activity, AlertCircle, Check, Copy, History } from "lucide-react";
import type { CatalogHistoryPoint, QualityDiagnostics } from "@/types/quality";

interface DiagnosticsTabProps {
  diagnostics: QualityDiagnostics;
  catalogHistory: CatalogHistoryPoint[];
}

function HistorySvgChart({ points }: { points: CatalogHistoryPoint[] }) {
  if (points.length === 0) return null;

  const width = 720;
  const height = 200;
  const padL = 36;
  const padR = 20;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xFor = (i: number) =>
    points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
  const yFor = (val: number) => padT + plotH - (Math.max(0, Math.min(100, val)) / 100) * plotH;

  const overallPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(p.scores.overall).toFixed(1)}`)
    .join(" ");

  const passPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(p.passRate).toFixed(1)}`)
    .join(" ");

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-48 min-w-[460px]"
        role="img"
        aria-label="Evolução histórica da nota geral e taxa de aprovação"
      >
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="currentColor"
                className="text-border"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-muted font-mono text-[10px]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {points.length > 1 && (
          <>
            <path
              d={overallPath}
              fill="none"
              stroke="var(--color-jade)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={passPath}
              fill="none"
              stroke="var(--color-ginkgo)"
              strokeWidth="2"
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {points.map((p, i) => {
          const cx = xFor(i);
          return (
            <g key={`${p.commit}-${i}`}>
              <circle cx={cx} cy={yFor(p.scores.overall)} r="4" fill="var(--color-jade)" />
              <circle cx={cx} cy={yFor(p.passRate)} r="3.5" fill="var(--color-ginkgo)" />
              <text
                x={cx}
                y={height - 8}
                textAnchor="middle"
                className="fill-muted font-mono text-[10px]"
              >
                {p.commit}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center gap-4 text-xs text-muted mt-1 px-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-jade inline-block" />
          Nota Média Geral (0–100)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-ginkgo inline-block" />
          Taxa de Aprovação (%)
        </span>
      </div>
    </div>
  );
}

export function DiagnosticsTab({ diagnostics, catalogHistory }: DiagnosticsTabProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyMissing = async () => {
    const chars = diagnostics.missingCharacters.map((c) => c.hanzi).join(" ");
    if (!chars) return;
    try {
      await navigator.clipboard.writeText(chars);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Evolução Histórica do Catálogo */}
      <section className="bg-surface border border-border rounded-[10px] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
              <History className="w-4 h-4 text-jade" />
              Evolução Histórica do Catálogo (Rodadas Completas)
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Todas as rodadas determinísticas com escopo <code>all</code> registradas em{" "}
              <code>history.jsonl</code>.
            </p>
          </div>
          <span className="font-mono text-xs text-muted">
            {catalogHistory.length} rodada(s)
          </span>
        </div>

        <HistorySvgChart points={catalogHistory} />

        {catalogHistory.length > 0 && (
          <div className="overflow-x-auto border border-border rounded-[8px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-canvas text-muted font-mono">
                  <th className="py-2 px-3">Data</th>
                  <th className="py-2 px-3">Commit</th>
                  <th className="py-2 px-3 text-right">Capítulos</th>
                  <th className="py-2 px-3 text-right">Pass Rate</th>
                  <th className="py-2 px-3 text-right">Geral</th>
                  <th className="py-2 px-3 text-right">Pedag.</th>
                  <th className="py-2 px-3 text-right">Léxico</th>
                  <th className="py-2 px-3 text-right">Frases</th>
                  <th className="py-2 px-3 text-right">Quiz</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-canvas/50 font-mono">
                {[...catalogHistory].reverse().map((row, idx) => (
                  <tr key={`${row.timestamp}-${idx}`}>
                    <td className="py-2 px-3 text-muted">
                      {row.timestamp.slice(0, 16).replace("T", " ")}
                    </td>
                    <td className="py-2 px-3 text-ink">{row.commit}</td>
                    <td className="py-2 px-3 text-right text-ink">
                      {row.passedChapters}/{row.totalChapters}
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-ink">
                      {row.passRate}%
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-jade">
                      {row.scores.overall}
                    </td>
                    <td className="py-2 px-3 text-right text-muted">{row.scores.pedagogical}</td>
                    <td className="py-2 px-3 text-right text-muted">{row.scores.lexicon}</td>
                    <td className="py-2 px-3 text-right text-muted">{row.scores.sentences}</td>
                    <td className="py-2 px-3 text-right text-muted">{row.scores.quiz}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 2. Principais Gargalos & Caracteres Ausentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-surface border border-border rounded-[10px] p-4 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
              <Activity className="w-4 h-4 text-ginkgo" />
              Principais Gargalos do Catálogo
            </h3>
            <p className="text-xs text-muted mt-0.5">
              Dimensões com mais capítulos pendentes na última rodada determinística.
            </p>
          </div>

          {diagnostics.bottlenecks.length === 0 ? (
            <p className="text-xs text-jade">Nenhum gargalo encontrado.</p>
          ) : (
            <div className="space-y-3">
              {diagnostics.bottlenecks.map((b) => (
                <div
                  key={b.dimension}
                  className="bg-canvas border border-border rounded-[8px] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-ink">{b.label}</span>
                    <span className="font-mono text-ginkgo font-semibold">
                      {b.count} cap. ({b.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-surface rounded-full overflow-hidden border border-border">
                    <div
                      className="h-full bg-ginkgo"
                      style={{ width: `${Math.min(100, b.percentage)}%` }}
                    />
                  </div>
                  {b.topExamples.length > 0 && (
                    <ul className="text-[11px] text-muted space-y-0.5">
                      {b.topExamples.map((ex, i) => (
                        <li key={i} className="truncate">
                          • {ex}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-surface border border-border rounded-[10px] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-cinnabar" />
                Caracteres Ausentes no <code>CHARACTER_DICTIONARY</code>
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Ranking de Hanzi sem entrada etimológica detectados nos capítulos.
              </p>
            </div>
            {diagnostics.missingCharacters.length > 0 && (
              <button
                type="button"
                onClick={handleCopyMissing}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-[6px] bg-canvas border border-border text-ink hover:border-jade transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-jade" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-muted" />
                    Copiar lista
                  </>
                )}
              </button>
            )}
          </div>

          {diagnostics.missingCharacters.length === 0 ? (
            <p className="text-xs text-jade bg-canvas border border-border rounded-[8px] p-4">
              Todos os caracteres do catálogo estão cobertos pelo dicionário etimológico.
            </p>
          ) : (
            <div className="bg-canvas border border-border rounded-[8px] divide-y divide-border max-h-80 overflow-y-auto">
              {diagnostics.missingCharacters.map((item) => (
                <div
                  key={item.hanzi}
                  className="px-3 py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-zh text-lg font-medium text-ink w-7 text-center shrink-0">
                      {item.hanzi}
                    </span>
                    <span className="font-mono text-[11px] text-muted truncate">
                      {item.chapters.join(", ")}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-cinnabar shrink-0">
                    {item.count}×
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

