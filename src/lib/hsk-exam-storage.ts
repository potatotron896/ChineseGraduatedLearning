import type { HskExamAttempt, HskExamDefinition } from "@/types/hsk-exam";

const STORAGE_KEY = "wendu_hsk1_attempts_v1";

export function loadHskExamAttempts(): HskExamAttempt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHskExamAttempt(attempt: HskExamAttempt): HskExamAttempt[] {
  const current = loadHskExamAttempts();
  const next = [attempt, ...current].slice(0, 50);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

export function scoreHskExam(
  exam: HskExamDefinition,
  answers: Record<number, string>
): {
  listeningCorrect: number;
  readingCorrect: number;
  listeningScore: number;
  readingScore: number;
  totalScore: number;
  passed: boolean;
  partBreakdown: {
    key: string;
    titlePt: string;
    section: "listening" | "reading";
    correct: number;
    total: number;
  }[];
} {
  let listeningCorrect = 0;
  let readingCorrect = 0;

  for (const q of exam.questions) {
    const isCorrect = answers[q.number] === q.correctAnswer;
    if (isCorrect) {
      if (q.section === "listening") listeningCorrect++;
      else readingCorrect++;
    }
  }

  const listeningScore = listeningCorrect * 5;
  const readingScore = readingCorrect * 5;
  const totalScore = listeningScore + readingScore;

  const partBreakdown = exam.parts.map((part) => {
    const partQuestions = exam.questions.filter((q) =>
      part.questionNumbers.includes(q.number)
    );
    const correct = partQuestions.filter(
      (q) => answers[q.number] === q.correctAnswer
    ).length;
    return {
      key: `${part.section}-p${part.partNumber}`,
      titlePt: part.titlePt,
      section: part.section,
      correct,
      total: partQuestions.length,
    };
  });

  return {
    listeningCorrect,
    readingCorrect,
    listeningScore,
    readingScore,
    totalScore,
    passed: totalScore >= exam.passingScore,
    partBreakdown,
  };
}

