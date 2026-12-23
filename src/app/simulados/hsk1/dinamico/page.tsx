import React from "react";
import { DynamicHsk1ExamClient } from "@/components/hsk/DynamicHsk1ExamClient";
import type { HskExamMode } from "@/types/hsk-exam";

export default async function Hsk1DynamicExamPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const initialMode: HskExamMode | undefined =
    mode === "official" || mode === "practice" ? mode : undefined;

  return <DynamicHsk1ExamClient initialMode={initialMode} />;
}

