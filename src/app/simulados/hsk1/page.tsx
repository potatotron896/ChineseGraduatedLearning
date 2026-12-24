"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Headphones,
  Play,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { HSK1_EXAMS } from "@/data/hsk1";
import { loadHskExamAttempts } from "@/lib/hsk-exam-storage";
import type { HskExamAttempt } from "@/types/hsk-exam";

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function Hsk1HubPage() {
  const [attempts, setAttempts] = useState<HskExamAttempt[]>([]);

  useEffect(() => {
    setAttempts(loadHskExamAttempts());
  }, []);

  const bestScore = attempts.reduce((max, a) => Math.max(max, a.totalScore), 0);
  const passedCount = attempts.filter((a) => a.passed).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-jade-soft border border-jade-border px-2.5 py-1 text-xs font-semibold text-jade">
            <ClipboardCheck className="h-3.5 w-3.5" />
            Simulados Oficiais · HSK 1 (3.0)
          </span>
          <span className="rounded-md bg-surface border border-border px-2.5 py-1 text-xs font-medium text-muted">
            40 questões · 200 pontos · aprovação ≥ 120
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          Teste Completo de HSK 1
        </h1>
        <p className="text-sm sm:text-base text-muted max-w-2xl leading-relaxed">
          Pratique no formato oficial do exame HSK 1 (padrão 3.0) com compreensão auditiva
          em áudio neural de duas vozes, ilustrações limpas, gabarito comentado em português e
          envio direto das palavras erradas para sua fila de revisão SRS.
        </p>
      </div>

      {/* Personal Summary Metrics */}
      {attempts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-border bg-surface p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-jade-soft text-jade">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Melhor nota</p>
              <p className="text-xl font-bold text-ink">{bestScore} / 200</p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-canvas border border-border text-ink">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Simulados concluídos</p>
              <p className="text-xl font-bold text-ink">{attempts.length}</p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-jade-soft text-jade">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Aprovações (≥ 120)</p>
              <p className="text-xl font-bold text-ink">
                {passedCount} / {attempts.length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Anti-Memorization Exam Hero Card */}
      <div className="rounded-xl border-2 border-jade bg-surface p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-jade text-canvas px-2.5 py-0.5 text-[11px] font-bold">
                <Shuffle className="h-3 w-3" />
                ANTI-DECOREBA · NOVO A CADA TENTATIVA
              </span>
              <span className="text-xs text-muted inline-flex items-center gap-1">
                <Headphones className="h-3.5 w-3.5" /> 20 Audição
              </span>
              <span className="text-xs text-muted inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" /> 20 Leitura
              </span>
            </div>
            <h2 className="text-2xl font-bold text-ink">
              Prova Dinâmica — HSK 1 (3.0)
            </h2>
            <p className="font-zh text-sm text-muted">HSK（一级）随机模拟试卷</p>
            <p className="text-sm text-muted max-w-2xl leading-relaxed pt-1">
              Sorteia 40 questões inéditas do banco expandido HSK 1 (3.0) a cada tentativa,
              alternando automaticamente quais afirmações são Verdadeiras ou Falsas, adicionando
              opção distratora extra (A–F) nas associações e embaralhando todas as alternativas.
            </p>
          </div>
          {attempts.some((a) => a.examId === "dinamico") && (
            <div className="shrink-0 rounded-lg border border-jade-border bg-canvas px-3.5 py-2 text-right">
              <p className="text-[11px] text-muted">Melhor nota dinâmica</p>
              <p className="text-lg font-bold text-jade">
                {attempts
                  .filter((a) => a.examId === "dinamico")
                  .reduce((m, a) => Math.max(m, a.totalScore), 0)}{" "}
                / 200
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/simulados/hsk1/dinamico?mode=official"
            className="inline-flex items-center gap-2 rounded-lg bg-jade px-4 py-2.5 text-sm font-semibold text-canvas hover:bg-jade-deep transition-colors"
          >
            <ShieldCheck className="h-4 w-4" />
            Gerar Simulado Oficial
          </Link>
          <Link
            href="/simulados/hsk1/dinamico?mode=practice"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:border-jade transition-colors"
          >
            <Sparkles className="h-4 w-4 text-jade" />
            Gerar Prática Guiada
          </Link>
        </div>
      </div>

      {/* Available Fixed Reference Exams */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-ink">Simulados Fixos de Referência</h2>
        <div className="grid grid-cols-1 gap-4">
          {HSK1_EXAMS.map((exam) => {
            const examAttempts = attempts.filter((a) => a.examId === exam.id);
            const examBest = examAttempts.reduce((m, a) => Math.max(m, a.totalScore), 0);

            return (
              <div
                key={exam.id}
                className="rounded-xl border border-border bg-surface p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="rounded bg-jade-soft border border-jade-border px-2 py-0.5 text-[11px] font-bold text-jade">
                        HSK 1 · {exam.standard}
                      </span>
                      <span className="text-xs text-muted inline-flex items-center gap-1">
                        <Headphones className="h-3.5 w-3.5" /> 20 Audição
                      </span>
                      <span className="text-xs text-muted inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" /> 20 Leitura
                      </span>
                      <span className="text-xs text-muted inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> 32 min
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-ink">{exam.titlePt}</h3>
                    <p className="font-zh text-sm text-muted">{exam.titleZh}</p>
                    <p className="text-sm text-muted mt-2 max-w-2xl">{exam.subtitlePt}</p>
                  </div>

                  {examAttempts.length > 0 && (
                    <div className="shrink-0 rounded-lg border border-border bg-canvas px-3.5 py-2 text-right">
                      <p className="text-[11px] text-muted">Melhor resultado</p>
                      <p className="text-lg font-bold text-ink">{examBest} / 200</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={`/simulados/hsk1/${exam.id}?mode=official`}
                    className="inline-flex items-center gap-2 rounded-lg bg-jade px-4 py-2.5 text-sm font-semibold text-canvas hover:bg-jade-deep transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Iniciar Simulado Oficial
                  </Link>
                  <Link
                    href={`/simulados/hsk1/${exam.id}?mode=practice`}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:border-jade transition-colors"
                  >
                    <Sparkles className="h-4 w-4 text-jade" />
                    Modo Prática Guiada
                  </Link>
                  <Link
                    href={`/simulados/hsk1/${exam.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink transition-colors ml-auto"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Ver instruções completas
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Exam Structure Reference */}
      <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-ink">Como funciona a pontuação oficial</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-muted">
          <div className="rounded-lg border border-border bg-canvas p-4 space-y-1.5">
            <p className="font-semibold text-ink">听力 · Compreensão Auditiva (100 pts)</p>
            <p className="text-xs leading-relaxed">
              20 questões divididas em 4 partes (5 pts cada). No modo oficial, cada faixa toca
              automaticamente 2 vezes com vozes masculina e feminina calibradas para HSK 1.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-canvas p-4 space-y-1.5">
            <p className="font-semibold text-ink">阅读 · Leitura (100 pts)</p>
            <p className="text-xs leading-relaxed">
              20 questões em 4 partes (5 pts cada) com Pinyin opcional acima dos Hanzi e suporte
              às 3 fontes chinesas do WenDu (App, Escola e Livro).
            </p>
          </div>
        </div>
      </div>

      {/* Recent Attempts History */}
      {attempts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-ink">Histórico Recente</h2>
          <div className="rounded-xl border border-border bg-surface divide-y divide-border overflow-hidden">
            {attempts.slice(0, 8).map((att) => (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  {att.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-jade shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-cinnabar shrink-0" />
                  )}
                  <div>
                    <p className="font-semibold text-ink">
                      {att.examId === "dinamico"
                        ? "Prova Dinâmica — HSK 1 (3.0)"
                        : HSK1_EXAMS.find((e) => e.id === att.examId)?.titlePt || att.examId}
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(att.completedAt).toLocaleDateString("pt-BR")} · Modo{" "}
                      {att.mode === "official" ? "Oficial" : "Prática"} ·{" "}
                      {formatClock(att.durationSeconds)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-muted">Audição: {att.listeningScore}/100</span>
                  <span className="text-muted">Leitura: {att.readingScore}/100</span>
                  <span
                    className={`font-bold text-sm ${
                      att.passed ? "text-jade" : "text-cinnabar"
                    }`}
                  >
                    {att.totalScore} / 200
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

