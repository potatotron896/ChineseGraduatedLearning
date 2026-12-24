"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  BookOpen,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { ColoredPinyin } from "@/components/ColoredPinyin";
import { useUser } from "@/context/UserContext";
import { HSK1_IMAGE_BANK } from "@/data/hsk1/image-bank";
import { saveHskExamAttempt, scoreHskExam } from "@/lib/hsk-exam-storage";
import type {
  HskAudioLine,
  HskExamAttempt,
  HskExamDefinition,
  HskExamMode,
  HskKeyVocab,
  HskQuestion,
} from "@/types/hsk-exam";

interface HskExamRunnerProps {
  exam: HskExamDefinition;
  initialMode?: HskExamMode;
  onRegenerate?: () => void;
}

type ExamPhase = "intro" | "running" | "results";

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function ImageCard({
  imageId,
  label,
  selected,
  usedByQuestion,
  onClick,
  compact = false,
}: {
  imageId: string;
  label?: string;
  selected?: boolean;
  usedByQuestion?: number | null;
  onClick?: () => void;
  compact?: boolean;
}) {
  const asset = HSK1_IMAGE_BANK[imageId];
  const interactive = Boolean(onClick);
  const Tag = interactive ? "button" : "div";

  return (
    <Tag
      type={interactive ? "button" : undefined}
      onClick={onClick}
      className={`group relative flex flex-col overflow-hidden rounded-lg border transition-all text-left ${
        selected
          ? "border-jade ring-2 ring-jade/30 bg-jade-soft/40"
          : "border-border bg-surface hover:border-jade/50"
      } ${interactive ? "cursor-pointer" : ""}`}
    >
      {label && (
        <div
          className={`absolute top-2 left-2 z-10 flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold shadow-sm transition-colors ${
            selected
              ? "bg-jade text-canvas"
              : "bg-canvas/95 text-ink border border-border"
          }`}
        >
          {label}
        </div>
      )}
      {usedByQuestion && !selected && (
        <div className="absolute top-2 right-2 z-10 rounded-md bg-canvas/90 border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted">
          Q{usedByQuestion}
        </div>
      )}
      <div
        className={`w-full bg-white flex items-center justify-center overflow-hidden ${
          compact ? "aspect-square p-2" : "aspect-square p-3"
        }`}
      >
        {asset ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset.src}
            alt={asset.altPt}
            className="h-full w-full object-contain select-none"
            loading="lazy"
          />
        ) : (
          <span className="text-xs text-muted">{imageId}</span>
        )}
      </div>
    </Tag>
  );
}

export function HskExamRunner({ exam, initialMode, onRegenerate }: HskExamRunnerProps) {
  const { toggleVocabularyItem, isWordSaved } = useUser();

  const [phase, setPhase] = useState<ExamPhase>(initialMode ? "running" : "intro");
  const [mode, setMode] = useState<HskExamMode>(initialMode || "official");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showPinyin, setShowPinyin] = useState(true);
  const [practiceSpeed, setPracticeSpeed] = useState<number>(1.0);
  const [showTranscriptInPractice, setShowTranscriptInPractice] = useState<Record<number, boolean>>({});

  // Timer state
  const totalOfficialSeconds = exam.listeningDurationSeconds + exam.readingDurationSeconds;
  const [remainingSeconds, setRemainingSeconds] = useState(totalOfficialSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Audio playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingPass, setPlayingPass] = useState<1 | 2>(1);
  const [playingLineIdx, setPlayingLineIdx] = useState<number>(-1);
  const [playCounts, setPlayCounts] = useState<Record<number, number>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playAbortRef = useRef<{ cancelled: boolean }>({ cancelled: false });

  // Results state
  const [savedAttempt, setSavedAttempt] = useState<HskExamAttempt | null>(null);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "listening" | "reading">("all");
  const [reviewPlayingQ, setReviewPlayingQ] = useState<number | null>(null);

  const currentQuestion = exam.questions[currentIndex];
  const currentPart = useMemo(
    () =>
      exam.parts.find((p) => p.questionNumbers.includes(currentQuestion.number)) ||
      exam.parts[0],
    [exam.parts, currentQuestion.number]
  );

  const stopAudio = useCallback(() => {
    playAbortRef.current.cancelled = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsPlaying(false);
    setPlayingLineIdx(-1);
    setReviewPlayingQ(null);
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // Stop audio whenever changing question
  useEffect(() => {
    stopAudio();
  }, [currentIndex, stopAudio]);

  const finishExam = useCallback(() => {
    stopAudio();
    const scored = scoreHskExam(exam, answers);
    const attempt: HskExamAttempt = {
      id: `${exam.id}-${Date.now()}`,
      examId: exam.id,
      mode,
      completedAt: new Date().toISOString(),
      durationSeconds: elapsedSeconds,
      listeningScore: scored.listeningScore,
      readingScore: scored.readingScore,
      totalScore: scored.totalScore,
      passed: scored.passed,
      answers: { ...answers },
    };
    saveHskExamAttempt(attempt);
    setSavedAttempt(attempt);
    setPhase("results");
  }, [answers, elapsedSeconds, exam, mode, stopAudio]);

  // Timer tick
  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (mode === "official") {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            window.clearInterval(id);
            finishExam();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, mode, finishExam]);

  const playSingleUrl = (url: string, rate: number, token: { cancelled: boolean }) =>
    new Promise<void>((resolve) => {
      if (token.cancelled) return resolve();
      const audio = new Audio(url);
      audio.playbackRate = rate;
      audioRef.current = audio;
      const done = () => {
        audio.removeEventListener("ended", done);
        audio.removeEventListener("error", done);
        resolve();
      };
      audio.addEventListener("ended", done);
      audio.addEventListener("error", done);
      audio.play().catch(done);
    });

  const sleep = (ms: number, token: { cancelled: boolean }) =>
    new Promise<void>((resolve) => {
      if (token.cancelled) return resolve();
      const t = window.setTimeout(resolve, ms);
      const check = window.setInterval(() => {
        if (token.cancelled) {
          window.clearTimeout(t);
          window.clearInterval(check);
          resolve();
        }
      }, 60);
      window.setTimeout(() => window.clearInterval(check), ms + 80);
    });

  const playQuestionAudio = useCallback(
    async (
      qNumber: number,
      lines: HskAudioLine[],
      opts: { passes: 1 | 2; rate: number; isReview?: boolean }
    ) => {
      stopAudio();
      const token = { cancelled: false };
      playAbortRef.current = token;
      setIsPlaying(true);
      if (opts.isReview) {
        setReviewPlayingQ(qNumber);
      } else {
        setPlayCounts((prev) => ({ ...prev, [qNumber]: (prev[qNumber] || 0) + 1 }));
      }

      for (let pass = 1; pass <= opts.passes; pass++) {
        if (token.cancelled) break;
        setPlayingPass(pass as 1 | 2);
        for (let i = 0; i < lines.length; i++) {
          if (token.cancelled) break;
          setPlayingLineIdx(i);
          await playSingleUrl(lines[i].audioUrl, opts.rate, token);
          if (i < lines.length - 1 && !token.cancelled) {
            await sleep(420, token);
          }
        }
        if (pass < opts.passes && !token.cancelled) {
          setPlayingLineIdx(-1);
          await sleep(1600, token);
        }
      }

      if (!token.cancelled) {
        setIsPlaying(false);
        setPlayingLineIdx(-1);
        setReviewPlayingQ(null);
      }
    },
    [stopAudio]
  );

  const startExam = (selectedMode: HskExamMode) => {
    stopAudio();
    setMode(selectedMode);
    setAnswers({});
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setRemainingSeconds(totalOfficialSeconds);
    setPlayCounts({});
    setShowTranscriptInPractice({});
    setSavedAttempt(null);
    setPhase("running");
  };

  const selectAnswer = (qNumber: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [qNumber]: value }));
  };

  const saveVocabWord = (v: HskKeyVocab) => {
    if (isWordSaved(v.hanzi)) return;
    toggleVocabularyItem({
      hanzi: v.hanzi,
      pinyin: v.pinyin,
      meaningPt: v.meaningPt,
      hskLevel: v.hskLevel,
      storySlug: `hsk1-${exam.id}`,
      storyTitlePt: exam.titlePt,
    });
  };

  const saveAllWrongWords = () => {
    for (const q of exam.questions) {
      if (answers[q.number] !== q.correctAnswer) {
        for (const v of q.keyVocab) {
          saveVocabWord(v);
        }
      }
    }
  };

  const answeredCount = Object.keys(answers).length;
  const scoreSummary = useMemo(() => scoreHskExam(exam, answers), [exam, answers]);

  // =========================================================================
  // PHASE 1: INTRO
  // =========================================================================
  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Link
          href="/simulados/hsk1"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar aos simulados
        </Link>

        <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-md bg-jade-soft border border-jade-border px-2.5 py-1 text-xs font-semibold text-jade">
              HSK 1 · Padrão {exam.standard}
            </span>
            <span className="rounded-md bg-canvas border border-border px-2.5 py-1 text-xs font-medium text-muted">
              40 questões · 200 pontos
            </span>
            <span className="rounded-md bg-canvas border border-border px-2.5 py-1 text-xs font-medium text-muted">
              Aprovação ≥ {exam.passingScore} pts
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {exam.titlePt}
          </h1>
          <p className="font-zh text-lg text-muted mt-1">{exam.titleZh}</p>
          <p className="text-sm sm:text-base text-muted mt-3 leading-relaxed">
            {exam.subtitlePt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <div className="rounded-lg border border-border bg-canvas p-4">
              <div className="flex items-center gap-2 font-semibold text-ink">
                <Headphones className="h-4 w-4 text-jade" />
                Seção 1 · Compreensão Auditiva (听力)
              </div>
              <p className="text-xs text-muted mt-1">
                20 questões · 4 partes · 15 minutos · 100 pontos
              </p>
              <ul className="mt-3 space-y-1 text-xs text-muted">
                <li>• Parte 1 (Q1–5): Frase falada + imagem (✓ / ✕)</li>
                <li>• Parte 2 (Q6–10): Frase falada + 3 imagens (A–C)</li>
                <li>• Parte 3 (Q11–15): 5 diálogos + 6 imagens (A–F)</li>
                <li>• Parte 4 (Q16–20): Fala + pergunta + 3 opções texto</li>
              </ul>
            </div>

            <div className="rounded-lg border border-border bg-canvas p-4">
              <div className="flex items-center gap-2 font-semibold text-ink">
                <BookOpen className="h-4 w-4 text-jade" />
                Seção 2 · Leitura (阅读)
              </div>
              <p className="text-xs text-muted mt-1">
                20 questões · 4 partes · 17 minutos · 100 pontos
              </p>
              <ul className="mt-3 space-y-1 text-xs text-muted">
                <li>• Parte 1 (Q21–25): Palavra/frase + imagem (✓ / ✕)</li>
                <li>• Parte 2 (Q26–30): 5 frases + 6 imagens (A–F)</li>
                <li>• Parte 3 (Q31–35): 5 perguntas + 6 respostas (A–F)</li>
                <li>• Parte 4 (Q36–40): 5 lacunas + banco de 6 palavras (A–F)</li>
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <button
              type="button"
              onClick={() => startExam("official")}
              className="flex flex-col items-start rounded-lg border-2 border-jade bg-jade text-canvas p-5 text-left hover:bg-jade-deep transition-colors"
            >
              <div className="flex items-center gap-2 font-bold text-base">
                <ShieldCheck className="h-5 w-5" />
                Modo Simulado Oficial
              </div>
              <p className="text-xs text-canvas/85 mt-1.5 leading-relaxed">
                Cronômetro regressivo de 32 minutos. Cada questão de áudio reproduz
                automaticamente 2× em sequência, fiel ao exame real.
              </p>
            </button>

            <button
              type="button"
              onClick={() => startExam("practice")}
              className="flex flex-col items-start rounded-lg border border-border bg-canvas text-ink p-5 text-left hover:border-jade transition-colors"
            >
              <div className="flex items-center gap-2 font-bold text-base">
                <Sparkles className="h-5 w-5 text-jade" />
                Modo Prática Guiada
              </div>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Sem limite de tempo, replay livre de áudio, controle de velocidade
                (0.8× / 1.0×) e opção de conferir a transcrição.
              </p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // PHASE 3: RESULTS & COMMENTED REVIEW
  // =========================================================================
  if (phase === "results") {
    const wrongCount = exam.questions.length - (scoreSummary.listeningCorrect + scoreSummary.readingCorrect);
    const wrongWordsCount = new Set(
      exam.questions
        .filter((q) => answers[q.number] !== q.correctAnswer)
        .flatMap((q) => q.keyVocab.map((v) => v.hanzi))
    ).size;

    const filteredQuestions = exam.questions.filter((q) => {
      if (reviewFilter === "wrong") return answers[q.number] !== q.correctAnswer;
      if (reviewFilter === "listening") return q.section === "listening";
      if (reviewFilter === "reading") return q.section === "reading";
      return true;
    });

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/simulados/hsk1"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar aos simulados
          </Link>
          <button
            type="button"
            onClick={() => {
              if (onRegenerate) {
                onRegenerate();
              } else {
                setPhase("intro");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-jade transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {onRegenerate ? "Gerar nova prova inédita" : "Refazer simulado"}
          </button>
        </div>

        {/* Official Score Report */}
        <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
                  scoreSummary.passed
                    ? "bg-jade-soft text-jade border border-jade-border"
                    : "bg-cinnabar-soft text-cinnabar border border-cinnabar-border"
                }`}
              >
                {scoreSummary.passed ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    APROVADO NO HSK 1 (≥ {exam.passingScore} pts)
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    EM PREPARAÇÃO (mínimo {exam.passingScore} pts)
                  </>
                )}
              </span>
              <h1 className="text-2xl font-bold text-ink mt-2">{exam.titlePt}</h1>
              <p className="text-xs text-muted mt-1">
                Modo {mode === "official" ? "Simulado Oficial" : "Prática Guiada"} · Tempo:{" "}
                {formatClock(savedAttempt?.durationSeconds ?? elapsedSeconds)}
              </p>
            </div>

            <div className="flex items-baseline gap-1 sm:text-right">
              <span className="text-5xl font-bold tracking-tight text-ink">
                {scoreSummary.totalScore}
              </span>
              <span className="text-lg font-medium text-muted">/ {exam.maxScore}</span>
            </div>
          </div>

          {/* Section Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <div className="rounded-lg border border-border bg-canvas p-4">
              <div className="flex items-center justify-between text-sm font-semibold text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <Headphones className="h-4 w-4 text-jade" />
                  Audição (听力)
                </span>
                <span>{scoreSummary.listeningScore} / 100</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-elevated mt-2.5 overflow-hidden">
                <div
                  className="h-full bg-jade rounded-full transition-all"
                  style={{ width: `${scoreSummary.listeningScore}%` }}
                />
              </div>
              <p className="text-xs text-muted mt-1.5">
                {scoreSummary.listeningCorrect} de 20 questões corretas
              </p>
            </div>

            <div className="rounded-lg border border-border bg-canvas p-4">
              <div className="flex items-center justify-between text-sm font-semibold text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-jade" />
                  Leitura (阅读)
                </span>
                <span>{scoreSummary.readingScore} / 100</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-elevated mt-2.5 overflow-hidden">
                <div
                  className="h-full bg-jade rounded-full transition-all"
                  style={{ width: `${scoreSummary.readingScore}%` }}
                />
              </div>
              <p className="text-xs text-muted mt-1.5">
                {scoreSummary.readingCorrect} de 20 questões corretas
              </p>
            </div>
          </div>

          {/* Part Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
            {scoreSummary.partBreakdown.map((pb) => (
              <div
                key={pb.key}
                className="rounded-md border border-border bg-canvas px-3 py-2.5"
              >
                <p className="text-[11px] font-medium text-muted truncate">{pb.titlePt}</p>
                <p className="text-sm font-bold text-ink mt-0.5">
                  {pb.correct} / {pb.total}
                </p>
              </div>
            ))}
          </div>

          {/* SRS Integration CTA */}
          {wrongWordsCount > 0 && (
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-jade-border bg-jade-soft/50 p-4">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Transforme seus erros em cartões SRS
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Envie as {wrongWordsCount} palavras-chave das {wrongCount} questões erradas
                  direto para sua fila de revisão em /revisar.
                </p>
              </div>
              <button
                type="button"
                onClick={saveAllWrongWords}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-md bg-jade px-4 py-2 text-xs font-semibold text-canvas hover:bg-jade-deep transition-colors"
              >
                <BookmarkPlus className="h-4 w-4" />
                Salvar palavras erradas no SRS
              </button>
            </div>
          )}
        </div>

        {/* Commented Answer Key */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">Gabarito Comentado</h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: `Todas (${exam.questions.length})` },
                  { id: "wrong", label: `Erradas (${wrongCount})` },
                  { id: "listening", label: "Audição (20)" },
                  { id: "reading", label: "Leitura (20)" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    reviewFilter === tab.id
                      ? "bg-jade text-canvas"
                      : "bg-surface border border-border text-muted hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredQuestions.map((q) => {
            const userAns = answers[q.number];
            const isCorrect = userAns === q.correctAnswer;
            const partMeta = exam.parts.find((p) => p.questionNumbers.includes(q.number));
            const formatAns = (v?: string) => {
              if (!v) return "Em branco";
              if (v === "T") return "✓ Verdadeiro";
              if (v === "F") return "✕ Falso";
              return v;
            };

            return (
              <div
                key={q.number}
                className="rounded-lg border border-border bg-surface p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        isCorrect
                          ? "bg-jade-soft text-jade"
                          : "bg-cinnabar-soft text-cinnabar"
                      }`}
                    >
                      {isCorrect ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                    </span>
                    <span className="text-sm font-bold text-ink">Questão {q.number}</span>
                    <span className="text-xs text-muted">· {partMeta?.titlePt}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className={isCorrect ? "text-jade font-semibold" : "text-cinnabar font-semibold"}>
                      Sua resposta: {formatAns(userAns)}
                    </span>
                    {!isCorrect && (
                      <span className="text-jade font-semibold">
                        Gabarito: {formatAns(q.correctAnswer)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Audio transcript & replay for listening questions */}
                {"audioLines" in q && (
                  <div className="rounded-md border border-border bg-canvas p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Transcrição do áudio
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          reviewPlayingQ === q.number
                            ? stopAudio()
                            : playQuestionAudio(q.number, q.audioLines, {
                                passes: 1,
                                rate: 1.0,
                                isReview: true,
                              })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-jade"
                      >
                        {reviewPlayingQ === q.number ? (
                          <>
                            <Square className="h-3 w-3 text-cinnabar" />
                            Parar
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5 text-jade" />
                            Ouvir
                          </>
                        )}
                      </button>
                    </div>
                    {q.audioLines.map((line, idx) => (
                      <div key={idx} className="text-sm space-y-0.5">
                        <p className="font-zh text-base text-ink">
                          {q.audioLines.length > 1 && (
                            <span className="text-xs font-sans font-semibold text-muted mr-1.5">
                              {line.speaker === "F" ? "女:" : "男:"}
                            </span>
                          )}
                          {line.text}
                        </p>
                        <p className="text-xs">
                          <ColoredPinyin pinyin={line.pinyin} />
                        </p>
                        <p className="text-xs text-muted">{line.translationPt}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reading prompt display */}
                {"promptHanzi" in q && (
                  <div className="rounded-md border border-border bg-canvas p-3 space-y-1">
                    <p className="font-zh text-base text-ink">{q.promptHanzi}</p>
                    <p className="text-xs">
                      <ColoredPinyin pinyin={q.promptPinyin} />
                    </p>
                    {"secondLineHanzi" in q && q.secondLineHanzi && (
                      <>
                        <p className="font-zh text-base text-ink pt-1">{q.secondLineHanzi}</p>
                        <p className="text-xs">
                          <ColoredPinyin pinyin={q.secondLinePinyin} />
                        </p>
                      </>
                    )}
                    <p className="text-xs text-muted pt-0.5">{q.promptTranslationPt}</p>
                  </div>
                )}

                <p className="text-sm text-ink/90 leading-relaxed">{q.explanationPt}</p>

                {/* Key Vocabulary Chips */}
                {q.keyVocab.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {q.keyVocab.map((v) => {
                      const saved = isWordSaved(v.hanzi);
                      return (
                        <button
                          key={v.hanzi}
                          type="button"
                          onClick={() => saveVocabWord(v)}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors ${
                            saved
                              ? "border-jade-border bg-jade-soft text-jade"
                              : "border-border bg-canvas text-ink hover:border-jade"
                          }`}
                          title={saved ? "Já salvo no seu Vocabulário/SRS" : "Salvar no Vocabulário/SRS"}
                        >
                          <span className="font-zh font-semibold">{v.hanzi}</span>
                          <span className="text-muted">({v.pinyin})</span>
                          <span className="text-muted">— {v.meaningPt}</span>
                          {saved ? (
                            <BookmarkCheck className="h-3.5 w-3.5 text-jade" />
                          ) : (
                            <BookmarkPlus className="h-3.5 w-3.5 text-muted" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // PHASE 2: RUNNING THE EXAM
  // =========================================================================
  const currentAnswer = answers[currentQuestion.number];
  const officialPlayUsed = (playCounts[currentQuestion.number] || 0) >= 1;
  const canPlayAudio = mode === "practice" || !officialPlayUsed;

  // Map which shared option letter is already used by another question in the current part
  const sharedUsageMap = new Map<string, number>();
  if (
    currentQuestion.partType === "listening_match_img" ||
    currentQuestion.partType === "reading_match_img" ||
    currentQuestion.partType === "reading_match_dialogue" ||
    currentQuestion.partType === "reading_fill_blank"
  ) {
    for (const qNum of currentPart.questionNumbers) {
      if (qNum !== currentQuestion.number && answers[qNum]) {
        sharedUsageMap.set(answers[qNum], qNum);
      }
    }
  }

  const renderAudioControls = (q: Extract<HskQuestion, { audioLines: HskAudioLine[] }>) => (
    <div className="rounded-lg border border-border bg-canvas p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={!isPlaying && !canPlayAudio}
            onClick={() => {
              if (isPlaying) {
                stopAudio();
              } else {
                playQuestionAudio(q.number, q.audioLines, {
                  passes: mode === "official" ? 2 : 1,
                  rate: mode === "practice" ? practiceSpeed : 1.0,
                });
              }
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              isPlaying
                ? "bg-cinnabar text-canvas"
                : canPlayAudio
                  ? "bg-jade text-canvas hover:bg-jade-deep"
                  : "bg-surface-elevated text-muted cursor-not-allowed"
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-4 w-4" />
                Parar áudio
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                {mode === "official"
                  ? officialPlayUsed
                    ? "Áudio reproduzido (2×)"
                    : "Ouvir questão (toca 2×)"
                  : "Ouvir áudio"}
              </>
            )}
          </button>

          <div className="text-xs text-muted">
            {isPlaying ? (
              <span className="font-semibold text-cinnabar inline-flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 animate-pulse" />
                Reproduzindo{mode === "official" ? ` (${playingPass}/2)` : ""}
                {q.audioLines.length > 1 && playingLineIdx >= 0
                  ? ` · ${q.audioLines[playingLineIdx].speaker === "F" ? "Voz feminina" : "Voz masculina"}`
                  : ""}
              </span>
            ) : (
              <span>
                {q.audioLines.length > 1
                  ? `${q.audioLines.length} falas (diálogo / pergunta)`
                  : "1 frase falada"}
              </span>
            )}
          </div>
        </div>

        {mode === "practice" && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPracticeSpeed((s) => (s === 1.0 ? 0.8 : 1.0))}
              className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-jade"
            >
              {practiceSpeed === 1.0 ? "1.0×" : "0.8× lento"}
            </button>
            <button
              type="button"
              onClick={() =>
                setShowTranscriptInPractice((prev) => ({
                  ...prev,
                  [q.number]: !prev[q.number],
                }))
              }
              className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-jade"
            >
              {showTranscriptInPractice[q.number] ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Ocultar texto
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Ver transcrição
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {mode === "practice" && showTranscriptInPractice[q.number] && (
        <div className="border-t border-border pt-3 space-y-2">
          {q.audioLines.map((line, i) => (
            <div key={i} className="text-sm">
              <p className="font-zh text-base text-ink">
                {q.audioLines.length > 1 && (
                  <span className="font-sans text-xs font-semibold text-muted mr-1.5">
                    {line.speaker === "F" ? "女:" : "男:"}
                  </span>
                )}
                {line.text}
              </p>
              {showPinyin && (
                <p className="text-xs">
                  <ColoredPinyin pinyin={line.pinyin} />
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderTfButtons = () => (
    <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
      <button
        type="button"
        onClick={() => selectAnswer(currentQuestion.number, "T")}
        className={`flex items-center justify-center gap-2 rounded-lg border-2 py-4 text-base font-bold transition-all ${
          currentAnswer === "T"
            ? "border-jade bg-jade text-canvas"
            : "border-border bg-canvas text-ink hover:border-jade"
        }`}
      >
        <Check className="h-5 w-5" />
        Verdadeiro (✓)
      </button>
      <button
        type="button"
        onClick={() => selectAnswer(currentQuestion.number, "F")}
        className={`flex items-center justify-center gap-2 rounded-lg border-2 py-4 text-base font-bold transition-all ${
          currentAnswer === "F"
            ? "border-cinnabar bg-cinnabar text-canvas"
            : "border-border bg-canvas text-ink hover:border-cinnabar"
        }`}
      >
        <X className="h-5 w-5" />
        Falso (✕)
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-5">
      {/* Top Exam Bar */}
      <div className="rounded-xl border border-border bg-surface p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
              currentQuestion.section === "listening"
                ? "bg-jade-soft text-jade border border-jade-border"
                : "bg-ginkgo-soft text-ginkgo border border-border"
            }`}
          >
            {currentQuestion.section === "listening" ? (
              <Headphones className="h-3.5 w-3.5" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" />
            )}
            {currentPart.titlePt}
          </span>
          <span className="text-sm font-semibold text-ink">
            Questão {currentQuestion.number} <span className="text-muted font-normal">/ 40</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
              showPinyin
                ? "border-jade-border bg-jade-soft text-jade"
                : "border-border bg-canvas text-muted"
            }`}
          >
            Pinyin {showPinyin ? "ON" : "OFF"}
          </button>

          <div
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-mono font-semibold ${
              mode === "official" && remainingSeconds < 300
                ? "border-cinnabar-border bg-cinnabar-soft text-cinnabar"
                : "border-border bg-canvas text-ink"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {mode === "official" ? formatClock(remainingSeconds) : formatClock(elapsedSeconds)}
          </div>

          <button
            type="button"
            onClick={() => {
              if (
                answeredCount < 40 &&
                !window.confirm(
                  `Você respondeu ${answeredCount} de 40 questões. Deseja entregar a prova mesmo assim?`
                )
              ) {
                return;
              }
              finishExam();
            }}
            className="rounded-md bg-ink text-canvas px-3 py-1.5 text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Entregar ({answeredCount}/40)
          </button>
        </div>
      </div>

      {/* Part Instruction Banner */}
      <div className="rounded-lg border border-border bg-surface/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm text-muted">{currentPart.instructionPt}</p>
        <span className="font-zh text-xs font-medium text-subtle">{currentPart.titleZh}</span>
      </div>

      {/* Main Question Stage */}
      <div className="rounded-xl border border-border bg-surface p-5 sm:p-7 space-y-6">
        {/* 1. LISTENING PART 1: TF + 1 IMAGE */}
        {currentQuestion.partType === "listening_tf" && (
          <>
            {renderAudioControls(currentQuestion)}
            <div className="max-w-xs mx-auto">
              <ImageCard imageId={currentQuestion.imageId} />
            </div>
            {renderTfButtons()}
          </>
        )}

        {/* 2. LISTENING PART 2: AUDIO + 3 IMAGES */}
        {currentQuestion.partType === "listening_img3" && (
          <>
            {renderAudioControls(currentQuestion)}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {currentQuestion.imageOptions.map((opt) => (
                <ImageCard
                  key={opt.label}
                  imageId={opt.imageId}
                  label={opt.label}
                  selected={currentAnswer === opt.label}
                  onClick={() => selectAnswer(currentQuestion.number, opt.label)}
                />
              ))}
            </div>
          </>
        )}

        {/* 3. LISTENING PART 3: DIALOGUE + SHARED IMAGES (A-F) */}
        {currentQuestion.partType === "listening_match_img" && (
          <>
            {renderAudioControls(currentQuestion)}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {(currentPart.sharedImages || []).map((opt) => (
                <ImageCard
                  key={opt.label}
                  imageId={opt.imageId}
                  label={opt.label}
                  compact
                  selected={currentAnswer === opt.label}
                  usedByQuestion={sharedUsageMap.get(opt.label) ?? null}
                  onClick={() => selectAnswer(currentQuestion.number, opt.label)}
                />
              ))}
            </div>
          </>
        )}

        {/* 4. LISTENING PART 4: AUDIO + 3 TEXT OPTIONS */}
        {currentQuestion.partType === "listening_mcq" && (
          <>
            {renderAudioControls(currentQuestion)}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {currentQuestion.textOptions.map((opt) => {
                const selected = currentAnswer === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => selectAnswer(currentQuestion.number, opt.label)}
                    className={`flex flex-col items-center justify-center rounded-lg border-2 p-5 transition-all ${
                      selected
                        ? "border-jade bg-jade-soft text-ink"
                        : "border-border bg-canvas text-ink hover:border-jade/60"
                    }`}
                  >
                    <span
                      className={`mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        selected ? "bg-jade text-canvas" : "bg-surface text-muted"
                      }`}
                    >
                      {opt.label}
                    </span>
                    {showPinyin && (
                      <span className="text-xs mb-1">
                        <ColoredPinyin pinyin={opt.pinyin} />
                      </span>
                    )}
                    <span className="font-zh text-2xl font-medium">{opt.hanzi}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* 5. READING PART 1: WORD/SENTENCE + 1 IMAGE -> TF */}
        {currentQuestion.partType === "reading_tf" && (
          <>
            <div className="max-w-xs mx-auto">
              <ImageCard imageId={currentQuestion.imageId} />
            </div>
            <div className="text-center space-y-1">
              {showPinyin && (
                <p className="text-sm sm:text-base">
                  <ColoredPinyin pinyin={currentQuestion.promptPinyin} />
                </p>
              )}
              <p className="font-zh text-2xl sm:text-3xl font-medium text-ink">
                {currentQuestion.promptHanzi}
              </p>
            </div>
            {renderTfButtons()}
          </>
        )}

        {/* 6. READING PART 2: SENTENCE + SHARED 5 IMAGES (A-E) */}
        {currentQuestion.partType === "reading_match_img" && (
          <>
            <div className="rounded-lg border border-border bg-canvas p-5 text-center space-y-1.5">
              {showPinyin && (
                <p className="text-sm sm:text-base">
                  <ColoredPinyin pinyin={currentQuestion.promptPinyin} />
                </p>
              )}
              <p className="font-zh text-2xl sm:text-3xl font-medium text-ink">
                {currentQuestion.promptHanzi}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {(currentPart.sharedImages || []).map((opt) => (
                <ImageCard
                  key={opt.label}
                  imageId={opt.imageId}
                  label={opt.label}
                  compact
                  selected={currentAnswer === opt.label}
                  usedByQuestion={sharedUsageMap.get(opt.label) ?? null}
                  onClick={() => selectAnswer(currentQuestion.number, opt.label)}
                />
              ))}
            </div>
          </>
        )}

        {/* 7. READING PART 3: DIALOGUE PROMPT + SHARED RESPONSES (A-F) */}
        {currentQuestion.partType === "reading_match_dialogue" && (
          <>
            <div className="rounded-lg border border-border bg-canvas p-5 space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                Fala / Pergunta
              </span>
              {showPinyin && (
                <p className="text-sm sm:text-base">
                  <ColoredPinyin pinyin={currentQuestion.promptPinyin} />
                </p>
              )}
              <p className="font-zh text-2xl sm:text-3xl font-medium text-ink">
                {currentQuestion.promptHanzi}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Escolha a resposta correspondente (A–{(currentPart.sharedTextOptions || []).length === 6 ? "F · 1 opção sobra" : "E"})
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {(currentPart.sharedTextOptions || []).map((opt) => {
                  const selected = currentAnswer === opt.label;
                  const usedBy = sharedUsageMap.get(opt.label);
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => selectAnswer(currentQuestion.number, opt.label)}
                      className={`flex items-center justify-between gap-4 rounded-lg border-2 px-4 py-3.5 text-left transition-all ${
                        selected
                          ? "border-jade bg-jade-soft"
                          : "border-border bg-canvas hover:border-jade/60"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                            selected ? "bg-jade text-canvas" : "bg-surface text-ink border border-border"
                          }`}
                        >
                          {opt.label}
                        </span>
                        <div>
                          {showPinyin && (
                            <p className="text-xs">
                              <ColoredPinyin pinyin={opt.pinyin} />
                            </p>
                          )}
                          <p className="font-zh text-xl text-ink">{opt.hanzi}</p>
                        </div>
                      </div>
                      {usedBy && !selected && (
                        <span className="rounded bg-surface px-2 py-0.5 text-[11px] font-medium text-muted">
                          usada na Q{usedBy}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* 8. READING PART 4: FILL BLANK + SHARED 5 WORDS (A-E) */}
        {currentQuestion.partType === "reading_fill_blank" && (
          <>
            <div className="rounded-lg border border-border bg-canvas p-5 space-y-2.5">
              {(() => {
                const chosenOpt = (currentPart.sharedTextOptions || []).find(
                  (o) => o.label === currentAnswer
                );
                const renderWithBlank = (hanzi: string) => {
                  const parts = hanzi.split("（  ）");
                  if (parts.length === 1) return hanzi;
                  return (
                    <>
                      {parts[0]}
                      <span
                        className={`mx-1 inline-block min-w-[3.5rem] rounded-md border-b-2 px-2 py-0.5 text-center ${
                          chosenOpt
                            ? "border-jade bg-jade-soft text-jade font-semibold"
                            : "border-cinnabar bg-cinnabar-soft/50 text-cinnabar"
                        }`}
                      >
                        {chosenOpt ? chosenOpt.hanzi : "____"}
                      </span>
                      {parts[1]}
                    </>
                  );
                };

                return (
                  <>
                    <div>
                      {showPinyin && (
                        <p className="text-sm">
                          <ColoredPinyin pinyin={currentQuestion.promptPinyin} />
                        </p>
                      )}
                      <p className="font-zh text-2xl sm:text-3xl text-ink leading-relaxed">
                        {renderWithBlank(currentQuestion.promptHanzi)}
                      </p>
                    </div>
                    {currentQuestion.secondLineHanzi && (
                      <div className="pt-2 border-t border-border/60">
                        {showPinyin && (
                          <p className="text-sm">
                            <ColoredPinyin pinyin={currentQuestion.secondLinePinyin} />
                          </p>
                        )}
                        <p className="font-zh text-2xl sm:text-3xl text-ink leading-relaxed">
                          {renderWithBlank(currentQuestion.secondLineHanzi)}
                        </p>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {(currentPart.sharedTextOptions || []).map((opt) => {
                const selected = currentAnswer === opt.label;
                const usedBy = sharedUsageMap.get(opt.label);
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => selectAnswer(currentQuestion.number, opt.label)}
                    className={`relative flex flex-col items-center justify-center rounded-lg border-2 p-4 transition-all ${
                      selected
                        ? "border-jade bg-jade-soft"
                        : "border-border bg-canvas hover:border-jade/60"
                    }`}
                  >
                    <span
                      className={`mb-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                        selected ? "bg-jade text-canvas" : "bg-surface text-muted border border-border"
                      }`}
                    >
                      {opt.label}
                    </span>
                    {showPinyin && (
                      <span className="text-xs">
                        <ColoredPinyin pinyin={opt.pinyin} />
                      </span>
                    )}
                    <span className="font-zh text-2xl font-medium text-ink mt-0.5">
                      {opt.hanzi}
                    </span>
                    {usedBy && !selected && (
                      <span className="mt-1 text-[10px] font-medium text-muted">
                        Q{usedBy}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Prev / Next Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-4 py-2 text-sm font-semibold text-ink hover:border-jade disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Anterior
          </button>

          {currentIndex < exam.questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(exam.questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-jade px-5 py-2 text-sm font-semibold text-canvas hover:bg-jade-deep transition-colors"
            >
              Próxima
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finishExam}
              className="inline-flex items-center gap-1.5 rounded-lg bg-jade px-5 py-2 text-sm font-semibold text-canvas hover:bg-jade-deep transition-colors"
            >
              Finalizar e corrigir
              <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Question Navigator Grid (1-40) */}
      <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span className="font-semibold text-ink">Mapa da Prova (1–40)</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm bg-jade inline-block" /> Respondida
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm border border-cinnabar bg-cinnabar-soft inline-block" /> Atual
            </span>
          </div>
        </div>
        <div className="grid grid-cols-10 sm:grid-cols-20 gap-1.5">
          {exam.questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = Boolean(answers[q.number]);
            return (
              <button
                key={q.number}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-8 rounded-md text-xs font-semibold transition-all ${
                  isCurrent
                    ? "bg-cinnabar-soft text-cinnabar border-2 border-cinnabar"
                    : isAnswered
                      ? "bg-jade text-canvas"
                      : "bg-canvas text-muted border border-border hover:border-jade/60"
                }`}
                title={`Questão ${q.number} (${q.section === "listening" ? "Audição" : "Leitura"})`}
              >
                {q.number}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

