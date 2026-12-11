"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  GitBranch,
  Layers,
  ShieldCheck,
} from "lucide-react";
import type { QualityReport } from "@/types/quality";
import { CatalogQualityTab } from "./CatalogQualityTab";
import { SkillVersionsTab } from "./SkillVersionsTab";
import { DiagnosticsTab } from "./DiagnosticsTab";

interface QualityDashboardProps {
  report: QualityReport;
}

type ActiveTab = "catalog" | "skill-versions" | "diagnostics";

function KpiDelta({ delta, suffix = "" }: { delta: number | null | undefined; suffix?: string }) {
  if (delta === null || delta === undefined) {
    return <span className="font-mono text-xs text-muted">baseline</span>;
  }
  if (delta === 0) {
    return <span className="font-mono text-xs text-muted">=0{suffix} vs. anterior</span>;
  }
  const pos = delta > 0;
  return (
    <span className={`font-mono text-xs font-medium ${pos ? "text-jade" : "text-cinnabar"}`}>
      {pos ? "+" : ""}
      {delta}
      {suffix} vs. anterior
    </span>
  );
}

export function QualityDashboard({ report }: QualityDashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("catalog");

  const summary = report.summary;
  const versions = report.skillComparison.versions;
  const latestVersion = versions.length > 0 ? versions[versions.length - 1] : null;

  const formattedDate = report.meta.latestDeterministicAt
    ? new Date(report.meta.latestDeterministicAt).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Cabeçalho */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-jade transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar ao catálogo
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-jade" />
              Qualidade & Auditoria Pedagógica
            </h1>
            {report.meta.latestCommit && (
              <span className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded-[6px] bg-surface border border-border text-muted">
                <GitBranch className="w-3 h-3" />
                {report.meta.latestCommit}
              </span>
            )}
          </div>
          <p className="text-sm text-muted max-w-2xl">
            Painel contínuo alimentado por <code>evals/results/history.jsonl</code>. Acompanhe a
            qualidade determinística do catálogo, evolução entre versões da skill{" "}
            <code>create-story</code> e gargalos pedagógicos.
          </p>
        </div>

        <div className="text-left lg:text-right text-xs text-muted font-mono space-y-0.5 shrink-0">
          <div>Última rodada: {formattedDate}</div>
          <div>
            Rodadas: {report.meta.totalRuns.deterministic} det ·{" "}
            {report.meta.totalRuns.qualitative} qual · {report.meta.totalRuns.draftGate} gate
          </div>
        </div>
      </header>

      {/* Faixa de 4 KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface border border-border rounded-[10px] p-4 space-y-1.5">
          <div className="text-xs font-medium text-muted">Nota Média Geral</div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-ink">
              {summary ? summary.scores.overall : "—"}
            </span>
            <span className="font-mono text-xs text-muted">/ 100</span>
          </div>
          <div>
            <KpiDelta delta={summary?.deltas.overall} />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-[10px] p-4 space-y-1.5">
          <div className="text-xs font-medium text-muted">Taxa de Aprovação (Catálogo)</div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-ink">
              {summary ? `${summary.passRate}%` : "—"}
            </span>
            {summary && (
              <span className="font-mono text-xs text-muted">
                ({summary.passedChapters}/{summary.totalChapters} cap.)
              </span>
            )}
          </div>
          <div>
            <KpiDelta delta={summary?.passRateDelta} suffix="%" />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-[10px] p-4 space-y-2">
          <div className="text-xs font-medium text-muted">Dimensões Determinísticas</div>
          {summary ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Pedag:</span>
                <span className="font-semibold text-ink">{summary.scores.pedagogical}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Léxico:</span>
                <span className="font-semibold text-ink">{summary.scores.lexicon}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Frases:</span>
                <span className="font-semibold text-ink">{summary.scores.sentences}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Quiz:</span>
                <span
                  className={`font-semibold ${
                    summary.scores.quiz >= 80 ? "text-jade" : "text-ginkgo"
                  }`}
                >
                  {summary.scores.quiz}
                </span>
              </div>
            </div>
          ) : (
            <div className="font-mono text-sm text-muted">—</div>
          )}
        </div>

        <div className="bg-surface border border-border rounded-[10px] p-4 space-y-1.5">
          <div className="text-xs font-medium text-muted">Versões da Skill Testadas</div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-ink">{versions.length}</span>
            <span className="font-mono text-xs text-muted">
              ({report.skillComparison.runs.length} benchmark
              {report.skillComparison.runs.length !== 1 ? "s" : ""})
            </span>
          </div>
          <div className="font-mono text-xs text-muted truncate">
            {latestVersion
              ? `Mais recente: ${latestVersion.version} (${latestVersion.avgScore ?? "—"}/5)`
              : "Sem benchmarks"}
          </div>
        </div>
      </section>

      {/* Navegação por Abas */}
      <nav
        className="flex flex-wrap items-center gap-1.5 border-b border-border pb-3"
        aria-label="Seções do painel de qualidade"
      >
        {(
          [
            {
              id: "catalog",
              label: "Catálogo",
              count: report.stories.length,
              icon: BookOpen,
            },
            {
              id: "skill-versions",
              label: "Versões da Skill & Benchmarks",
              count: versions.length,
              icon: Layers,
            },
            {
              id: "diagnostics",
              label: "Diagnóstico & Histórico",
              count: report.catalogHistory.length,
              icon: Activity,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[6px] text-xs sm:text-sm font-medium border transition-colors ${
                active
                  ? "bg-jade text-canvas border-jade"
                  : "bg-surface text-muted border-border hover:text-ink hover:border-jade/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[11px] px-1.5 py-0.2 rounded-full ${
                  active ? "bg-canvas/20 text-canvas" : "bg-canvas text-muted border border-border"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Conteúdo da Aba */}
      {activeTab === "catalog" && <CatalogQualityTab stories={report.stories} />}
      {activeTab === "skill-versions" && (
        <SkillVersionsTab
          versions={report.skillComparison.versions}
          byPhase={report.skillComparison.byPhase}
          runs={report.skillComparison.runs}
        />
      )}
      {activeTab === "diagnostics" && (
        <DiagnosticsTab
          diagnostics={report.diagnostics}
          catalogHistory={report.catalogHistory}
        />
      )}
    </div>
  );
}

