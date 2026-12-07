"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart2,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Flame,
  GraduationCap,
  Layers,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Target,
  Headphones,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { STORIES } from "@/data/stories";
import { getHskStyle } from "@/components/HskDistributionBar";
import {
  computeHskReadiness,
  getComprehensionBadgeClass,
} from "@/lib/comprehension";

const GOAL_OPTIONS = [5, 10, 15, 20, 30];

export default function ProgressPage() {
  const { profile, telemetrySummary, updatePreferences, srsDueCount } = useUser();
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const dailyGoalMinutes = profile.preferences.dailyGoalMinutes ?? 10;
  const todaySeconds = telemetrySummary?.todaySeconds || 0;
  const weekSeconds = telemetrySummary?.weekSeconds || 0;
  const totalSeconds = telemetrySummary?.totalSeconds || 0;
  const totalChapters = telemetrySummary?.totalChaptersCompleted || 0;
  const totalWordsSaved = Object.keys(profile.savedVocabulary).length;
  const streak = telemetrySummary?.streak;
  const daily30 = telemetrySummary?.daily30 || [];

  const todayMinutes = Math.floor(todaySeconds / 60);
  const weekMinutes = Math.round(weekSeconds / 60);
  const totalMinutes = Math.round(totalSeconds / 60);
  const todayListenMin = Math.floor((telemetrySummary?.todayListenSeconds || 0) / 60);
  const weekListenMin = Math.round((telemetrySummary?.weekListenSeconds || 0) / 60);
  const totalListenMin = Math.round((telemetrySummary?.totalListenSeconds || 0) / 60);
  const goalPct = Math.min(100, Math.round((todaySeconds / (dailyGoalMinutes * 60)) * 100));

  const maxDailySec = useMemo(() => {
    const m = Math.max(...daily30.map((d) => d.activeSeconds), 60);
    return m;
  }, [daily30]);

  const activeDay = hoveredDay ?? selectedDay;
  const activeDayStat = useMemo(
    () => (activeDay ? daily30.find((d) => d.day === activeDay) ?? null : null),
    [activeDay, daily30]
  );

  function formatDayPt(dayStr: string) {
    const parsed = new Date(`${dayStr}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return dayStr;
    return parsed.toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
  }

  function formatReadMinutes(seconds: number) {
    if (seconds <= 0) return "0 min";
    const mins = Math.round(seconds / 60);
    if (mins === 0) return "< 1 min";
    return `${mins} min`;
  }

  // Radar de Prontidão HSK 3.0 + Recomendação de próxima leitura (i+1)
  const hskReadiness = useMemo(
    () => computeHskReadiness(STORIES, profile),
    [profile]
  );

  function downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleExportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      username: profile.username || "visitante",
      preferences: profile.preferences,
      chapterProgress: profile.chapterProgress,
      savedVocabulary: Object.values(profile.savedVocabulary),
      telemetrySummary,
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `wendu-backup-${new Date().toISOString().slice(0, 10)}.json`,
      "application/json;charset=utf-8"
    );
  }

  function handleExportVocabCsv() {
    const headers = ["hanzi", "pinyin", "meaning_pt", "hsk_level", "story_title_pt", "example_zh", "added_at"];
    const escapeCsv = (val: string | number | undefined) => {
      const s = String(val ?? "").replace(/"/g, '""');
      return `"${s}"`;
    };
    const rows = Object.values(profile.savedVocabulary).map((v) =>
      [
        v.hanzi,
        v.pinyin,
        v.meaningPt,
        v.hskLevel,
        v.storyTitlePt,
        v.exampleSentenceZh || "",
        v.addedAt,
      ]
        .map(escapeCsv)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    downloadFile(
      "\uFEFF" + csv,
      `wendu-vocabulario-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv;charset=utf-8"
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-jade hover:underline mb-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para as Histórias</span>
          </Link>
          <h1 className="text-xl sm:text-3xl font-bold text-ink flex items-center gap-2.5">
            <BarChart2 className="w-6 h-6 sm:w-7 sm:h-7 text-jade shrink-0" />
            <span>Meu Progresso & Estatísticas</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Acompanhe seu ritmo de leitura ativa, sequência diária, distribuição HSK e meta pessoal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportVocabCsv}
            className="px-3 py-2 rounded-md border border-border bg-surface hover:border-jade text-xs font-semibold text-ink inline-flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-jade" />
            <span>Exportar Vocabulário (CSV)</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="px-3 py-2 rounded-md border border-border bg-surface hover:border-jade text-xs font-semibold text-ink inline-flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-jade" />
            <span>Backup Completo (JSON)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Sequência Atual</span>
            <Flame className="w-4 h-4 text-cinnabar" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-ink mt-1 font-mono">
            {streak?.currentStreak || 0} <span className="text-sm font-normal text-muted">dias</span>
          </div>
          <div className="text-[11px] text-muted mt-1 flex items-center gap-1">
            <span>Recorde: {streak?.longestStreak || 0} dias</span>
            <span>·</span>
            <span className="inline-flex items-center gap-0.5" title="1 congelamento automático por semana">
              <Snowflake className="w-3 h-3 text-jade" />
              {streak?.freezeAvailableThisWeek ? "1 disp." : "usado"}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Tempo Lido</span>
            <Clock className="w-4 h-4 text-jade" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-ink mt-1 font-mono">
            {totalMinutes} <span className="text-sm font-normal text-muted">min</span>
          </div>
          <div className="text-[11px] text-muted mt-1">
            Hoje: {todayMinutes} min · 7 dias: {weekMinutes} min
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Tempo de Escuta</span>
            <Headphones className="w-4 h-4 text-jade" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-ink mt-1 font-mono">
            {totalListenMin} <span className="text-sm font-normal text-muted">min</span>
          </div>
          <div className="text-[11px] text-muted mt-1">
            Hoje: {todayListenMin} min · 7 dias: {weekListenMin} min
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Capítulos Concluídos</span>
            <CheckCircle2 className="w-4 h-4 text-jade" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-ink mt-1 font-mono">
            {totalChapters}
          </div>
          <div className="text-[11px] text-muted mt-1">
            {telemetrySummary?.totalCardsReviewed || 0} revisões de flashcards
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Palavras Salvas</span>
            <BookMarked className="w-4 h-4 text-jade" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-ink mt-1 font-mono">
            {totalWordsSaved}
          </div>
          <Link href="/revisar" className="text-[11px] text-jade hover:underline mt-1 inline-flex items-center gap-1">
            <Layers className="w-3 h-3" />
            <span>{srsDueCount} pendentes para revisar</span>
          </Link>
        </div>
      </div>

      {/* Daily Goal & HSK Level Estimation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-lg border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink flex items-center gap-2">
              <Target className="w-4 h-4 text-jade" />
              <span>Meta Diária de Leitura</span>
            </h2>
            <span className="text-xs font-mono font-semibold text-jade">
              {todayMinutes} / {dailyGoalMinutes} min ({goalPct}%)
            </span>
          </div>
          <div className="h-3 rounded-full bg-canvas border border-border overflow-hidden">
            <div
              className="h-full bg-jade transition-all duration-300"
              style={{ width: `${goalPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">Ajustar meta:</span>
            {GOAL_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => updatePreferences({ dailyGoalMinutes: m })}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                  dailyGoalMinutes === m
                    ? "bg-jade text-canvas border-jade"
                    : "bg-canvas text-muted border-border hover:text-ink"
                }`}
              >
                {m} min
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-ink flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-jade" />
              <span>Radar de Prontidão HSK 3.0</span>
            </h2>
            <span className="text-[11px] font-mono text-muted">
              {hskReadiness.totalKnownWords} conhecidas · {hskReadiness.totalSavedWords} no SRS
            </span>
          </div>
          <p className="text-xs text-muted">
            Cobertura do seu vocabulário (capítulos concluídos + flashcards salvos) frente às metas oficiais do HSK 3.0:
          </p>
          <div className="space-y-3">
            {hskReadiness.levels.map((item) => {
              const style = getHskStyle(item.level);
              return (
                <div
                  key={item.level}
                  className="rounded-md border border-border bg-canvas p-3 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${style.badge}`}
                      >
                        HSK {item.level}
                      </span>
                      <span className="text-xs font-mono font-bold text-ink">
                        {item.seenCount} / {item.targetWords}
                      </span>
                      <span className="text-[11px] text-muted">
                        ({item.seenPct}%)
                      </span>
                    </div>
                    <span className="text-[11px] text-muted">
                      {item.savedCount} no SRS
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface border border-border overflow-hidden relative">
                    <div
                      className="h-full bg-jade/35 transition-all duration-300"
                      style={{ width: `${item.seenPct}%` }}
                    />
                    {item.savedPct > 0 && (
                      <div
                        className="h-full bg-jade absolute top-0 left-0 transition-all duration-300"
                        style={{ width: `${item.savedPct}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hskReadiness.recommended && (
            <Link
              href={`/stories/${hskReadiness.recommended.story.slug}/chapter/${hskReadiness.recommended.nextChapterId}`}
              className="group block rounded-md border border-jade-border bg-jade-soft/45 hover:bg-jade-soft p-3.5 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-jade inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Próxima Leitura Recomendada</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getComprehensionBadgeClass(
                        hskReadiness.recommended.comprehension.tone
                      )}`}
                    >
                      {hskReadiness.recommended.comprehension.shortBadgePt}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-ink truncate">
                    <span className="font-zh mr-1.5">
                      {hskReadiness.recommended.story.titleZh}
                    </span>
                    {hskReadiness.recommended.story.titlePt}
                  </div>
                  <p className="text-[11px] text-muted leading-snug">
                    Cap. {hskReadiness.recommended.nextChapterNumber}: {hskReadiness.recommended.nextChapterTitlePt} —{" "}
                    {hskReadiness.recommended.reasonPt}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-jade shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          )}
        </section>
      </div>

      {/* 30-day Activity Chart */}
      <section className="rounded-lg border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-ink">Atividade nos Últimos 30 Dias</h2>
          <span className="text-xs text-muted">Tempo ativo (minutos/dia)</span>
        </div>
        <div
          className="h-40 flex items-end gap-1 sm:gap-1.5 pt-10 relative"
          onMouseLeave={() => setHoveredDay(null)}
        >
          {daily30.map((d, idx) => {
            const readLabel = formatReadMinutes(d.activeSeconds);
            const heightPct = d.activeSeconds > 0 ? Math.max(8, Math.round((d.activeSeconds / maxDailySec) * 100)) : 3;
            const metGoal = d.activeSeconds >= dailyGoalMinutes * 60;
            const isHovered = hoveredDay === d.day;
            const isSelected = selectedDay === d.day;
            const isActive = activeDay === d.day;
            const tooltipAlign =
              idx <= 2
                ? "left-0"
                : idx >= daily30.length - 3
                ? "right-0"
                : "left-1/2 -translate-x-1/2";

            return (
              <button
                key={d.day}
                type="button"
                onMouseEnter={() => setHoveredDay(d.day)}
                onFocus={() => setHoveredDay(d.day)}
                onBlur={() => setHoveredDay((prev) => (prev === d.day ? null : prev))}
                onClick={() => setSelectedDay((prev) => (prev === d.day ? null : d.day))}
                aria-label={`${formatDayPt(d.day)}: ${readLabel} lidos, ${d.chaptersCompleted} capítulos, ${d.cardsReviewed} revisões`}
                aria-pressed={isSelected}
                className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer focus:outline-none"
              >
                {isActive && (
                  <div
                    role="tooltip"
                    className={`pointer-events-none absolute -top-2 -translate-y-full ${tooltipAlign} z-20 whitespace-nowrap rounded-md border border-border bg-canvas px-2.5 py-1.5 text-left shadow-md`}
                  >
                    <div className="text-[11px] font-semibold text-ink capitalize">
                      {formatDayPt(d.day)}
                    </div>
                    <div className="text-xs font-mono font-bold text-jade">
                      {readLabel} {d.activeSeconds > 0 ? "lidos" : ""}
                    </div>
                    {(d.chaptersCompleted > 0 || d.cardsReviewed > 0) && (
                      <div className="text-[10px] text-muted">
                        {d.chaptersCompleted} cap. · {d.cardsReviewed} rev.
                      </div>
                    )}
                  </div>
                )}
                <div
                  className={`w-full rounded-t transition-all ${
                    d.activeSeconds === 0
                      ? "bg-border/60"
                      : metGoal
                      ? "bg-jade"
                      : "bg-cinnabar/80"
                  } ${
                    isHovered || isSelected
                      ? "ring-2 ring-ink/50 brightness-110"
                      : "group-hover:brightness-110"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-muted">
          <span>{daily30[0]?.day || ""}</span>
          <span className="font-sans text-[11px] text-muted">
            {activeDayStat ? (
              <>
                <strong className="text-ink capitalize">{formatDayPt(activeDayStat.day)}:</strong>{" "}
                <span className="font-mono font-semibold text-jade">
                  {formatReadMinutes(activeDayStat.activeSeconds)}
                </span>{" "}
                lidos · {activeDayStat.chaptersCompleted} cap. · {activeDayStat.cardsReviewed} revisões
                {selectedDay === activeDayStat.day && " (clique novamente para limpar)"}
              </>
            ) : (
              "Passe o mouse ou clique em uma barra para ver os minutos lidos"
            )}
          </span>
          <span>Hoje</span>
        </div>
      </section>

      {/* Reading Distribution by HSK */}
      <section className="rounded-lg border border-border bg-surface p-5 space-y-3">
        <h2 className="text-sm font-bold text-ink flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-jade" />
          <span>Distribuição de Leitura por Nível HSK</span>
        </h2>
        {!telemetrySummary?.hskReadDistribution.length ? (
          <p className="text-xs text-muted">
            Leia ou conclua capítulos para visualizar sua distribuição por nível HSK.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {telemetrySummary.hskReadDistribution.map((row) => {
              const style = getHskStyle(row.level);
              return (
                <div
                  key={row.level}
                  className="rounded-md border border-border bg-canvas p-3.5 flex items-center justify-between"
                >
                  <div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${style.badge}`}
                    >
                      HSK {row.level}
                    </span>
                    <div className="text-xs text-muted mt-1.5">
                      {row.chaptersCount} {row.chaptersCount === 1 ? "capítulo" : "capítulos"}
                    </div>
                  </div>
                  <div className="text-lg font-bold font-mono text-ink">
                    {row.minutes} min
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Privacy Notice */}
      <div className="rounded-lg border border-border bg-surface/60 p-4 flex items-start gap-3 text-xs text-muted">
        <ShieldCheck className="w-4 h-4 text-jade shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-ink">Privacidade:</strong> Coletamos apenas o tempo ativo de leitura,
          capítulos concluídos e histórico de revisões necessários para calcular suas estatísticas pessoais e
          conquistas. Visitantes têm os dados armazenados apenas localmente no navegador.
        </p>
      </div>
    </div>
  );
}

