"use client";

import React, { useEffect, useState } from "react";
import { HskExamRunner } from "@/components/hsk/HskExamRunner";
import { generateDynamicHsk1Exam } from "@/lib/hsk1-generator";
import type { HskExamDefinition, HskExamMode } from "@/types/hsk-exam";

export function DynamicHsk1ExamClient({ initialMode }: { initialMode?: HskExamMode }) {
  const [runNumber, setRunNumber] = useState(1);
  const [exam, setExam] = useState<HskExamDefinition | null>(null);

  useEffect(() => {
    setExam(generateDynamicHsk1Exam(runNumber));
  }, [runNumber]);

  if (!exam) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-muted">
        Montando prova inédita de HSK 1 (40 questões)...
      </div>
    );
  }

  return (
    <HskExamRunner
      key={runNumber}
      exam={exam}
      initialMode={initialMode}
      onRegenerate={() => setRunNumber((n) => n + 1)}
    />
  );
}

