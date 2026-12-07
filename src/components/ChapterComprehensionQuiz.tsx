"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  ChevronRight,
  Eye,
  Headphones,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";
import { getChapterQuizQuestions } from "@/lib/chapter-quiz";
import {
  CHAPTER_QUIZ_BONUS_GOLD,
  CHAPTER_QUIZ_BONUS_XP,
  CHAPTER_QUIZ_MIN_RATIO,
} from "@/lib/rewards/config";
import type {
  ChapterProgress,
  PinyinDisplayMode,
  SavedVocabularyItem,
  StoryChapter,
} from "@/types/story";

interface ChapterComprehensionQuizProps {
  storySlug: string;
  storyTitlePt: string;
  chapter: StoryChapter;
  zhFontClass: string;
  pinyinMode: PinyinDisplayMode;
  isLoggedIn: boolean;
  existingProgress?: ChapterProgress;
  isWordSaved: (hanzi: string) => boolean;
  onToggleSaveWord: (item: Omit<SavedVocabularyItem, "addedAt">) => void;
  onQuizComplete: (result: { score: number; total: number; passed: boolean }) => void;
}

const TYPE_LABELS: Record<string, string> = {
  cloze: "Complete a Lacuna",
  listening: "Compreensão Auditiva",
  comprehension: "Compreensão & Contexto",
};

export function ChapterComprehensionQuiz({
  storySlug,
  storyTitlePt,
  chapter,
  zhFontClass,
  pinyinMode,
  isLoggedIn,
  existingProgress,
  isWordSaved,
  onToggleSaveWord,
  onQuizComplete,
}: ChapterComprehensionQuizProps) {
  const questions = useMemo(() => getChapterQuizQuestions(chapter), [chapter]);

  const [phase, setPhase] = useState<"idle" | "active" | "done">("idle");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [isPlayingClip, setIsPlayingClip] = useState(false);

  const clipAudioRef = useRef<HTMLAudioElement | null>(null);
  const clipStopTimerRef = useRef<number | null>(null);

  // Reset quiz state when navigating to a different chapter
  useEffect(() => {
    setPhase("idle");
    setCurrentIdx(0);
    setSelectedOptionId(null);
    setShowHint(false);
    setScore(0);
    stopClip();
  }, [chapter.id]);

  useEffect(() => {
    return () => {
      stopClip();
    };
  }, []);

  function stopClip() {
    if (clipStopTimerRef.current !== null) {
      window.clearTimeout(clipStopTimerRef.current);
      clipStopTimerRef.current = null;
    }
    if (clipAudioRef.current) {
      clipAudioRef.current.pause();
    }
    setIsPlayingClip(false);
  }

  function playClip(startMs?: number, endMs?: number) {
    if (!chapter.audioUrl || startMs === undefined || endMs === undefined || endMs <= startMs) {
      return;
    }
    stopClip();

    if (!clipAudioRef.current) {
      clipAudioRef.current = new Audio(chapter.audioUrl);
    } else if (!clipAudioRef.current.src.endsWith(chapter.audioUrl)) {
      clipAudioRef.current.src = chapter.audioUrl;
    }

    const audio = clipAudioRef.current;
    const startSec = Math.max(0, startMs / 1000);
    const durationMs = Math.max(300, endMs - startMs + 120);

    const startPlayback = () => {
      try {
        audio.currentTime = startSec;
      } catch {
        // ignore seek error before metadata
      }
      audio
        .play()
        .then(() => {
          setIsPlayingClip(true);
          clipStopTimerRef.current = window.setTimeout(() => {
            audio.pause();
            setIsPlayingClip(false);
            clipStopTimerRef.current = null;
          }, durationMs);
        })
        .catch(() => {
          setIsPlayingClip(false);
        });
    };

    if (audio.readyState >= 1) {
      startPlayback();
    } else {
      audio.addEventListener("loadedmetadata", startPlayback, { once: true });
      audio.load();
    }
  }

  if (questions.length === 0) return null;

  const currentQuestion = questions[currentIdx];
  const isAnswered = selectedOptionId !== null;
  const isCorrect = isAnswered && selectedOptionId === currentQuestion?.correctOptionId;
  const previouslyClaimed = Boolean(existingProgress?.quizRewardClaimed);
  const bestScore = existingProgress?.quizBestScore;
  const totalQuestions = questions.length;
  const passed = totalQuestions > 0 && score / totalQuestions >= CHAPTER_QUIZ_MIN_RATIO;

  function handleStart() {
    stopClip();
    setCurrentIdx(0);
    setSelectedOptionId(null);
    setShowHint(false);
    setScore(0);
    setPhase("active");
  }

  function handleSelectOption(optionId: string) {
    if (isAnswered || !currentQuestion) return;
    setSelectedOptionId(optionId);
    if (optionId === currentQuestion.correctOptionId) {
      setScore((prev) => prev + 1);
    }
  }

  function handleNext() {
    stopClip();
    if (currentIdx + 1 < totalQuestions) {
      setCurrentIdx((i) => i + 1);
      setSelectedOptionId(null);
      setShowHint(false);
    } else {
      const finalPassed = score / totalQuestions >= CHAPTER_QUIZ_MIN_RATIO;
      setPhase("done");
      onQuizComplete({ score, total: totalQuestions, passed: finalPassed });
    }
  }

  const showPinyin = pinyinMode === "on" || isAnswered;

  // =========================================================
  // IDLE / INVITATION CARD
  // =========================================================
  if (phase === "idle") {
    return (
      <section className="mt-8 rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-jade">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Mini-Desafio do Capítulo</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-canvas border border-border text-[11px] font-mono text-muted">
                {totalQuestions} perguntas
              </span>
              {previouslyClaimed ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-jade-soft border border-jade-border text-jade text-[11px] font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>
                    Concluído{bestScore !== undefined ? ` · Melhor: ${bestScore}/${totalQuestions}` : ""}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ginkgo-soft border border-ginkgo/40 text-ginkgo text-[11px] font-mono font-bold">
                  +{CHAPTER_QUIZ_BONUS_GOLD} 金 · +{CHAPTER_QUIZ_BONUS_XP} XP
                </span>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-ink">
              Teste sua compreensão deste capítulo em 1 minuto
            </h2>
            <p className="text-xs text-muted leading-relaxed">
              Opcional · Pratique lacunas, escuta e vocabulário real do texto. Acerte pelo menos{" "}
              <strong className="text-ink">
                {Math.ceil(totalQuestions * CHAPTER_QUIZ_MIN_RATIO)} de {totalQuestions}
              </strong>{" "}
              para ganhar o bônus.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="w-full sm:w-auto shrink-0 justify-center px-4 py-2.5 min-h-[42px] rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>{previouslyClaimed ? "Refazer Mini-Desafio" : "Iniciar Mini-Desafio"}</span>
          </button>
        </div>
      </section>
    );
  }

  // =========================================================
  // FINAL RESULT VIEW
  // =========================================================
  if (phase === "done") {
    return (
      <section className="mt-8 rounded-lg border border-jade-border bg-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-jade">
              <Award className="w-3.5 h-3.5" />
              <span>Resultado do Mini-Desafio</span>
            </div>
            <h2 className="text-lg font-bold text-ink">
              Você acertou {score} de {totalQuestions}{" "}
              {score === totalQuestions
                ? "— Compreensão Perfeita!"
                : passed
                  ? "— Excelente trabalho!"
                  : "— Quase lá!"}
            </h2>
            <p className="text-xs text-muted">
              {passed
                ? isLoggedIn
                  ? previouslyClaimed
                    ? "Ótima revisão! O bônus deste capítulo já havia sido resgatado anteriormente."
                    : `Bônus desbloqueado: +${CHAPTER_QUIZ_BONUS_GOLD} 金 e +${CHAPTER_QUIZ_BONUS_XP} XP!`
                  : `Entre ou crie uma conta gratuita para receber +${CHAPTER_QUIZ_BONUS_GOLD} 金 e +${CHAPTER_QUIZ_BONUS_XP} XP nos desafios.`
                : `Acerte pelo menos ${Math.ceil(totalQuestions * CHAPTER_QUIZ_MIN_RATIO)} de ${totalQuestions} para desbloquear +${CHAPTER_QUIZ_BONUS_GOLD} 金 e +${CHAPTER_QUIZ_BONUS_XP} XP.`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleStart}
              className="px-3.5 py-2 rounded-md border border-border bg-canvas hover:bg-surface text-xs font-semibold text-ink inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tentar Novamente</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase("idle")}
              className="px-3.5 py-2 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold"
            >
              Fechar
            </button>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================
  // ACTIVE QUESTION VIEW
  // =========================================================
  if (!currentQuestion) return null;

  const hasAudioClip =
    Boolean(chapter.audioUrl) &&
    currentQuestion.audioStartMs !== undefined &&
    currentQuestion.audioEndMs !== undefined &&
    currentQuestion.audioEndMs > currentQuestion.audioStartMs;

  const vocabSaved = currentQuestion.targetVocab
    ? isWordSaved(currentQuestion.targetVocab.hanzi)
    : false;

  return (
    <section className="mt-8 rounded-lg border border-jade-border bg-surface p-4 sm:p-6 space-y-4">
      {/* Header & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-jade-soft border border-jade-border text-jade text-[11px] font-semibold">
            {TYPE_LABELS[currentQuestion.type] || "Compreensão"}
          </span>
          <span className="text-xs font-mono text-muted">
            Pergunta {currentIdx + 1} de {totalQuestions}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {questions.map((q, idx) => (
            <span
              key={q.id}
              className={`h-1.5 w-6 rounded-full transition-colors ${
                idx < currentIdx
                  ? "bg-jade"
                  : idx === currentIdx
                    ? "bg-jade/60"
                    : "bg-border"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Prompt */}
      <div className="space-y-2.5">
        <p className="text-sm font-semibold text-ink">{currentQuestion.promptPt}</p>

        {/* Listening audio player or optional sentence audio button */}
        {hasAudioClip && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                isPlayingClip
                  ? stopClip()
                  : playClip(currentQuestion.audioStartMs, currentQuestion.audioEndMs)
              }
              className={`px-3.5 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
                currentQuestion.type === "listening"
                  ? "bg-jade text-canvas border-jade hover:bg-jade-deep"
                  : "bg-canvas text-ink border-border hover:border-jade-border"
              }`}
            >
              {currentQuestion.type === "listening" ? (
                <Headphones className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4 text-jade" />
              )}
              <span>
                {isPlayingClip
                  ? "Parar áudio"
                  : currentQuestion.type === "listening"
                    ? "Ouvir frase do capítulo"
                    : "Ouvir frase"}
              </span>
            </button>

            {currentQuestion.hintPt && !showHint && !isAnswered && (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="px-3 py-2 rounded-md border border-border bg-canvas hover:bg-surface text-xs font-medium text-muted hover:text-ink inline-flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {currentQuestion.type === "listening" ? "Ver Hanzi (dica)" : "Ver tradução (dica)"}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Chinese Sentence Box */}
        {currentQuestion.promptZh && (
          <div className="p-3.5 rounded-md bg-canvas border border-border space-y-1">
            <p className={`text-xl sm:text-2xl ${zhFontClass} text-ink leading-relaxed`}>
              {currentQuestion.promptZh}
            </p>
            {showPinyin && currentQuestion.promptPinyin && (
              <p className="text-xs font-mono text-muted">{currentQuestion.promptPinyin}</p>
            )}
          </div>
        )}

        {/* Optional Hint Box */}
        {showHint && currentQuestion.hintPt && !isAnswered && (
          <div className="px-3 py-2 rounded-md bg-canvas border border-border text-xs text-muted flex items-start gap-2">
            <HelpCircle className="w-3.5 h-3.5 text-jade shrink-0 mt-0.5" />
            <span className={currentQuestion.type === "listening" ? `${zhFontClass} text-base text-ink` : ""}>
              {currentQuestion.hintPt}
            </span>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {currentQuestion.options.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          const isThisCorrect = opt.id === currentQuestion.correctOptionId;

          let styleClass =
            "border-border bg-canvas hover:border-jade-border text-ink";
          if (isAnswered) {
            if (isThisCorrect) {
              styleClass = "border-jade bg-jade-soft/70 text-ink ring-1 ring-jade";
            } else if (isSelected && !isThisCorrect) {
              styleClass = "border-cinnabar bg-cinnabar-soft/70 text-ink";
            } else {
              styleClass = "border-border bg-canvas/50 text-muted opacity-70";
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectOption(opt.id)}
              className={`p-3.5 rounded-md border text-left transition-all flex items-center justify-between gap-2 ${styleClass}`}
            >
              <div className="min-w-0">
                {opt.labelZh && (
                  <div className={`text-lg ${zhFontClass} font-semibold leading-snug`}>
                    {opt.labelZh}
                  </div>
                )}
                {opt.labelPinyin && showPinyin && (
                  <div className="text-[11px] font-mono text-muted">
                    {opt.labelPinyin}
                  </div>
                )}
                {opt.labelPt && (
                  <div className="text-xs sm:text-sm font-medium leading-snug">
                    {opt.labelPt}
                  </div>
                )}
              </div>

              {isAnswered && isThisCorrect && (
                <CheckCircle2 className="w-4 h-4 text-jade shrink-0" />
              )}
              {isAnswered && isSelected && !isThisCorrect && (
                <XCircle className="w-4 h-4 text-cinnabar shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback & Next Action */}
      {isAnswered && (
        <div
          className={`p-3.5 rounded-md border space-y-2.5 ${
            isCorrect
              ? "border-jade-border bg-jade-soft/45"
              : "border-cinnabar-border bg-cinnabar-soft/40"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div
                className={`text-xs font-bold ${
                  isCorrect ? "text-jade" : "text-cinnabar"
                }`}
              >
                {isCorrect ? "Correto!" : "Ops! Veja a explicação:"}
              </div>
              <p className="text-xs text-ink leading-relaxed">
                {currentQuestion.explanationPt}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {currentQuestion.targetVocab ? (
              <button
                type="button"
                onClick={() =>
                  onToggleSaveWord({
                    hanzi: currentQuestion.targetVocab!.hanzi,
                    pinyin: currentQuestion.targetVocab!.pinyin,
                    meaningPt: currentQuestion.targetVocab!.meaningPt,
                    compoundLogicPt: currentQuestion.targetVocab!.compoundLogicPt,
                    hskLevel: currentQuestion.targetVocab!.hskLevel,
                    storySlug,
                    storyTitlePt,
                    exampleSentenceZh: currentQuestion.targetVocab!.exampleSentenceZh,
                    exampleSentencePt: currentQuestion.targetVocab!.exampleSentencePt,
                  })
                }
                className={`px-3 py-1.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  vocabSaved
                    ? "bg-jade-soft border-jade-border text-jade"
                    : "bg-canvas border-border text-ink hover:border-jade-border"
                }`}
              >
                {vocabSaved ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>Salvo no SRS ({currentQuestion.targetVocab.hanzi})</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Salvar 「{currentQuestion.targetVocab.hanzi}」 no SRS</span>
                  </>
                )}
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold inline-flex items-center gap-1.5 ml-auto"
            >
              <span>
                {currentIdx + 1 < totalQuestions ? "Próxima Pergunta" : "Ver Resultado"}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

