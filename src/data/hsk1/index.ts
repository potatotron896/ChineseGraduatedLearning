import type { HskExamDefinition } from "@/types/hsk-exam";
import { HSK1_SIMULADO_01 } from "./simulado-01";

export const HSK1_EXAMS: HskExamDefinition[] = [HSK1_SIMULADO_01];

export function getHsk1ExamById(id: string): HskExamDefinition | undefined {
  return HSK1_EXAMS.find((exam) => exam.id === id);
}

