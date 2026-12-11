"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GitCompare,
  Layers,
} from "lucide-react";
import type {
  SkillBenchmarkRun,
  SkillPhaseMatrixRow,
  SkillVersionSummary,
} from "@/types/quality";

interface SkillVersionsTabProps {
  versions: SkillVersionSummary[];
  byPhase: SkillPhaseMatrixRow[];
  runs: SkillBenchmarkRun[];
}

function fmtNum(val: number | null | undefined, decimals = 2): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return "—";
  return val.toFixed(decimals).replace(/\.00$/, "");
}

function DeltaPill({ delta, suffix = "" }: { delta: number | null | undefined; suffix?: string }) {
  if (delta === null || delta === undefined || !Number.isFinite(delta)) {
    return <span className="font-mono text-xs text-muted">—</span>;
  }
  if (delta === 0) {
    return <span className="font-mono text-xs text-muted">=0{suffix}</span>;
  }
  const pos = delta > 0;
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded font-mono text-[11px] font-medium border ${
        pos
          ? "bg-jade-soft text-jade border-jade-border"
          : "bg-cinnabar-soft text-cinnabar border-cinnabar-border"
      }`}
    >
      {pos ? "+" : ""}
      {delta}
      {suffix}
    </span>
  );
}

export function SkillVersionsTab({ versions, byPhase, runs }: SkillVersionsTabProps) {
  const [selectedPhase, setSelectedPhase] = useState<string>("all");
  const [versionA, setVersionA] = useState<string>(() => versions[0]?.version || "");
  const [versionB, setVersionB] = useState<string>(
    () => versions[versions.length - 1]?.version || ""
  );
  const [filterVersion, setFilterVersion] = useState<string>("all");
  const [filterPhase, setFilterPhase] = useState<string>("all");
  const [expandedRuns, setExpandedRuns] = useState<Record<string, boolean>>({});

  const toggleRun = (id: string) => {
    setExpandedRuns((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Compute comparison metrics for A vs B (either across all runs or for a specific phase)
  const abStats = useMemo(() => {
    const getStats = (ver: string) => {
      if (!ver) return null;
      if (selectedPhase === "all") {
        const v = versions.find((item) => item.version === ver);
        if (!v) return null;
        return {
          version: v.version,
          sampleCount: v.sampleCount,
          passRate: v.passRate,
          avgScore: v.avgScore,
          dimensions: v.dimensions,
        };
      }
      const row = byPhase.find((p) => p.phase === selectedPhase);
      const cell = row?.byVersion[ver];
      if (!cell) return null;
      return {
        version: ver,
        sampleCount: cell.sampleCount,
        passRate: cell.passRate,
        avgScore: cell.avgScore,
        dimensions: cell.dimensions,
      };
    };
    return { a: getStats(versionA), b: getStats(versionB) };
  }, [versions, byPhase, selectedPhase, versionA, versionB]);

  const filteredRuns = useMemo(() => {
    return runs.filter((r) => {
      if (filterVersion !== "all" && r.skillVersion !== filterVersion) return false;
      const rPhase = r.phase || "unassigned";
      if (filterPhase !== "all" && rPhase !== filterPhase) return false;
      return true;
    });
  }, [runs, filterVersion, filterPhase]);

  if (versions.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-[10px] p-8 text-center text-sm text-muted">
        Nenhum benchmark de versão da skill registrado ainda em <code>evals/results/history.jsonl</code>.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Tabela Comparativa de Versões da Skill */}
      <section className="bg-surface border border-border rounded-[10px] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
              <Layers className="w-4 h-4 text-jade" />
              Evolução das Versões da Skill (<code>create-story</code>)
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Agregação de todos os benchmarks qualitativos e Draft Gates por versão.
            </p>
          </div>
          <span className="font-mono text-xs text-muted">
            {versions.length} versão(ões) · {runs.length} execução(ões)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-canvas text-muted font-mono">
                <th className="py-2.5 px-3">Versão</th>
                <th className="py-2.5 px-3 text-right">Amostras</th>
                <th className="py-2.5 px-3 text-right">Pass Rate</th>
                <th className="py-2.5 px-3 text-right">Média</th>
                <th className="py-2.5 px-3 text-right">Nat.</th>
                <th className="py-2.5 px-3 text-right">Coer.</th>
                <th className="py-2.5 px-3 text-right">Quiz</th>
                <th className="py-2.5 px-3 text-right">PT/Etim</th>
                <th className="py-2.5 px-3 text-right">Ritmo</th>
                <th className="py-2.5 px-3 text-right">Draft Gate (1ª→Final)</th>
                <th className="py-2.5 px-3 text-right">vs. Anterior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {versions.map((v) => {
                const barWidth = v.avgScore ? Math.min(100, Math.max(8, (v.avgScore / 5) * 100)) : 0;
                return (
                  <tr key={v.version} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="py-3 px-3 align-top">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-ink px-2 py-0.5 rounded bg-canvas border border-border">
                          {v.version}
                        </span>
                        {v.commit && (
                          <span className="font-mono text-[11px] text-muted">{v.commit}</span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted mt-1 max-w-xs line-clamp-2">
                        {v.description}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-ink align-top">
                      {v.sampleCount}
                      <div className="text-[10px] text-muted">
                        {v.qualitativeCount}Q / {v.draftGateCount}D
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono align-top">
                      <span className={v.passRate >= 70 ? "text-jade font-semibold" : "text-ginkgo font-semibold"}>
                        {v.passRate}%
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono align-top">
                      <div className="font-semibold text-ink">{fmtNum(v.avgScore, 2)}/5</div>
                      <div className="w-20 ml-auto mt-1 h-1.5 bg-canvas border border-border rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            (v.avgScore ?? 0) >= 4 ? "bg-jade" : "bg-ginkgo"
                          }`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-ink align-top">
                      {fmtNum(v.dimensions.naturalness, 1)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-ink align-top">
                      {fmtNum(v.dimensions.coherence, 1)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-ink align-top">
                      {fmtNum(v.dimensions.quizQuality, 1)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-ink align-top">
                      {fmtNum(v.dimensions.ptAndEtymology, 1)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-ink align-top">
                      {fmtNum(v.dimensions.rhythm, 1)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-muted align-top">
                      {v.draftGateCount > 0 ? (
                        <div>
                          <span className="text-ink">
                            {fmtNum(v.draftStats.firstPassWarningsAvg, 1)}w →{" "}
                            {fmtNum(v.draftStats.finalWarningsAvg, 1)}w
                          </span>
                          <div className="text-[10px]">
                            {fmtNum(v.draftStats.avgAttempts, 1)} tent.
                          </div>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3 px-3 text-right align-top">
                      <DeltaPill delta={v.deltaVsPrevious.avgScore} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Comparação Lado a Lado (A vs. B) & Matriz Fase x Versão */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* A vs B */}
        <div className="lg:col-span-5 bg-surface border border-border rounded-[10px] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-jade" />
              Comparação A vs. B
            </h3>
            <select
              value={selectedPhase}
              onChange={(e) => setSelectedPhase(e.target.value)}
              aria-label="Filtrar comparação por fase"
              className="text-xs bg-canvas border border-border rounded-[6px] px-2 py-1 text-ink focus:outline-none focus:border-jade"
            >
              <option value="all">Todas as Fases</option>
              {byPhase.map((p) => (
                <option key={p.phase} value={p.phase}>
                  {p.phaseLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={versionA}
              onChange={(e) => setVersionA(e.target.value)}
              aria-label="Versão A"
              className="flex-1 text-xs font-mono bg-canvas border border-border rounded-[6px] px-2.5 py-1.5 text-ink focus:outline-none focus:border-jade"
            >
              {versions.map((v) => (
                <option key={v.version} value={v.version}>
                  A: {v.version}
                </option>
              ))}
            </select>
            <ArrowRight className="w-4 h-4 text-muted shrink-0" />
            <select
              value={versionB}
              onChange={(e) => setVersionB(e.target.value)}
              aria-label="Versão B"
              className="flex-1 text-xs font-mono bg-canvas border border-border rounded-[6px] px-2.5 py-1.5 text-ink focus:outline-none focus:border-jade"
            >
              {versions.map((v) => (
                <option key={v.version} value={v.version}>
                  B: {v.version}
                </option>
              ))}
            </select>
          </div>

          {abStats.a && abStats.b ? (
            <div className="bg-canvas border border-border rounded-[8px] divide-y divide-border text-xs">
              {(
                [
                  ["Amostras", abStats.a.sampleCount, abStats.b.sampleCount, false, ""],
                  ["Pass Rate", abStats.a.passRate, abStats.b.passRate, true, "%"],
                  ["Média Geral", abStats.a.avgScore, abStats.b.avgScore, true, ""],
                  [
                    "Naturalidade",
                    abStats.a.dimensions.naturalness,
                    abStats.b.dimensions.naturalness,
                    true,
                    "",
                  ],
                  [
                    "Coerência",
                    abStats.a.dimensions.coherence,
                    abStats.b.dimensions.coherence,
                    true,
                    "",
                  ],
                  [
                    "Ritmo",
                    abStats.a.dimensions.rhythm,
                    abStats.b.dimensions.rhythm,
                    true,
                    "",
                  ],
                  [
                    "Quiz",
                    abStats.a.dimensions.quizQuality,
                    abStats.b.dimensions.quizQuality,
                    true,
                    "",
                  ],
                  [
                    "PT / Etimologia",
                    abStats.a.dimensions.ptAndEtymology,
                    abStats.b.dimensions.ptAndEtymology,
                    true,
                    "",
                  ],
                ] as [string, number | null, number | null, boolean, string][]
              ).map(([label, valA, valB, showDelta, suffix]) => {
                const delta =
                  showDelta && valA !== null && valB !== null
                    ? Number((valB - valA).toFixed(2))
                    : null;
                return (
                  <div key={label} className="px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-muted">{label}</span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-muted">
                        {valA !== null ? `${valA}${suffix}` : "—"}
                      </span>
                      <span className="text-muted">→</span>
                      <span className="font-semibold text-ink">
                        {valB !== null ? `${valB}${suffix}` : "—"}
                      </span>
                      {showDelta && <DeltaPill delta={delta} suffix={suffix} />}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-canvas border border-border rounded-[8px] p-4 text-xs text-muted text-center">
              Uma das versões selecionadas não possui amostras nesta fase.
            </div>
          )}
        </div>

        {/* Matriz Fase x Versão */}
        <div className="lg:col-span-7 bg-surface border border-border rounded-[10px] p-4 space-y-3 overflow-hidden">
          <div>
            <h3 className="text-sm font-semibold text-ink">Matriz Fase HSK × Versão da Skill</h3>
            <p className="text-xs text-muted mt-0.5">
              Média qualitativa, intervalo (mín–máx) e número de histórias testadas por degrau.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-canvas text-muted font-mono">
                  <th className="py-2 px-2.5">Fase / Degrau</th>
                  {versions.map((v) => (
                    <th key={v.version} className="py-2 px-2.5 text-center">
                      {v.version}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {byPhase.map((row) => (
                  <tr key={row.phase}>
                    <td className="py-2.5 px-2.5 font-mono font-medium text-ink">
                      {row.phaseLabel}
                    </td>
                    {versions.map((v) => {
                      const cell = row.byVersion[v.version];
                      if (!cell) {
                        return (
                          <td key={v.version} className="py-2.5 px-2.5 text-center text-muted font-mono">
                            —
                          </td>
                        );
                      }
                      return (
                        <td key={v.version} className="py-2.5 px-2.5 text-center font-mono">
                          <div
                            className={`inline-flex flex-col items-center px-2 py-1 rounded-[6px] border ${
                              (cell.avgScore ?? 0) >= 4
                                ? "bg-jade-soft text-jade border-jade-border"
                                : "bg-ginkgo-soft text-ink border-ginkgo/40"
                            }`}
                          >
                            <span className="font-semibold">{fmtNum(cell.avgScore, 2)}/5</span>
                            <span className="text-[10px] opacity-80">
                              n={cell.sampleCount} · {cell.passRate}%
                            </span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. Drill-down de Execuções & Eval Gates */}
      <section className="bg-surface border border-border rounded-[10px] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-ink">
              Execuções Individuais & Timeline de Eval Gates ({filteredRuns.length})
            </h3>
            <p className="text-xs text-muted mt-0.5">
              Clique em uma execução para inspecionar tentativas (1 → 2 → 3), avisos determinísticos e notas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterVersion}
              onChange={(e) => setFilterVersion(e.target.value)}
              aria-label="Filtrar execuções por versão"
              className="text-xs font-mono bg-canvas border border-border rounded-[6px] px-2.5 py-1 text-ink"
            >
              <option value="all">Todas versões</option>
              {versions.map((v) => (
                <option key={v.version} value={v.version}>
                  {v.version}
                </option>
              ))}
            </select>
            <select
              value={filterPhase}
              onChange={(e) => setFilterPhase(e.target.value)}
              aria-label="Filtrar execuções por fase"
              className="text-xs font-mono bg-canvas border border-border rounded-[6px] px-2.5 py-1 text-ink"
            >
              <option value="all">Todas fases</option>
              {byPhase.map((p) => (
                <option key={p.phase} value={p.phase}>
                  {p.phaseLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="divide-y divide-border">
          {filteredRuns.map((run) => {
            const isOpen = Boolean(expandedRuns[run.id]);
            return (
              <div key={run.id}>
                <button
                  type="button"
                  onClick={() => toggleRun(run.id)}
                  className="w-full px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2 text-left hover:bg-surface-elevated/40 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-muted shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted shrink-0" />
                    )}
                    <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded bg-canvas border border-border text-ink shrink-0">
                      {run.skillVersion}
                    </span>
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface-elevated text-muted shrink-0">
                      {run.type === "draft-gate" ? "Draft Gate" : "Qualitativa"}
                    </span>
                    {run.phase && (
                      <span className="font-mono text-[11px] text-jade shrink-0">
                        HSK {run.phase}
                      </span>
                    )}
                    <span className="font-mono text-xs text-ink truncate">{run.slug}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono pl-6 md:pl-0">
                    <span className="text-muted">{run.timestamp.slice(0, 10)}</span>
                    <span>
                      Média: <strong className="text-ink">{fmtNum(run.averageScore, 2)}/5</strong>
                    </span>
                    {run.draftGate && (
                      <span className="text-muted">
                        {run.draftGate.attemptsUsed}/{run.draftGate.maxAttempts} tent. ·{" "}
                        {run.draftGate.finalWarnings}w
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                        run.pass
                          ? "bg-jade-soft text-jade border-jade-border"
                          : "bg-ginkgo-soft text-ink border-ginkgo/40"
                      }`}
                    >
                      {run.pass ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          Aprovado
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3 h-3 text-ginkgo" />
                          Atenção
                        </>
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="bg-canvas border-t border-border px-4 py-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4 font-mono text-muted">
                      <span>Commit: {run.commit}</span>
                      <span>Avaliador: {run.evaluator}</span>
                      {run.benchmarkCase && <span>Caso: {run.benchmarkCase}</span>}
                      {run.model && <span>Modelo: {run.model}</span>}
                    </div>

                    {run.draftGate && run.draftGate.attempts.length > 0 && (
                      <div className="space-y-2">
                        <p className="font-medium text-ink">
                          Timeline de Tentativas (Draft Gate)
                        </p>
                        <div className="space-y-2">
                          {run.draftGate.attempts.map((att) => (
                            <div
                              key={att.attempt}
                              className="bg-surface border border-border rounded-[8px] p-3 space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                                <span className="font-semibold text-ink">
                                  Tentativa #{att.attempt}{" "}
                                  <span className={att.pass ? "text-jade" : "text-ginkgo"}>
                                    ({att.pass ? "APROVADO" : "AJUSTE NECESSÁRIO"})
                                  </span>
                                </span>
                                <span className="text-muted">
                                  Det:{" "}
                                  {att.deterministic.pass
                                    ? "OK"
                                    : `${att.deterministic.warningsCount}w`}{" "}
                                  · Coer:{att.qualitative.coherence} · Nat:{att.qualitative.naturalness}{" "}
                                  · Ritmo:{att.qualitative.rhythm} · Furos:{" "}
                                  {att.qualitative.criticalPlotHoles}
                                </span>
                              </div>

                              {att.deterministic.warnings.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {att.deterministic.warnings.map((w, i) => (
                                    <span
                                      key={i}
                                      className="px-2 py-0.5 rounded bg-ginkgo-soft border border-ginkgo/40 text-ink font-mono text-[11px]"
                                    >
                                      {w}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {att.qualitative.issues.length > 0 && (
                                <ul className="space-y-1 pl-2 border-l-2 border-border text-muted">
                                  {att.qualitative.issues.map((iss, i) => (
                                    <li key={i}>
                                      <span className="font-mono text-ink">[{iss.dimension}]</span>{" "}
                                      {iss.detail}
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {att.changesSummary && (
                                <p className="text-muted italic">
                                  <strong className="not-italic text-ink">Mudanças:</strong>{" "}
                                  {att.changesSummary}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!run.draftGate && run.issues.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-medium text-ink">Observações Qualitativas</p>
                        <ul className="space-y-1 pl-2 border-l-2 border-border text-muted">
                          {run.issues.map((iss, i) => (
                            <li key={i}>
                              <span className="font-mono text-ink">[{iss.dimension}]</span>{" "}
                              {iss.detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

