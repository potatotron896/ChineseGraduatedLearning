import React from "react";
import { notFound } from "next/navigation";
import { HskExamRunner } from "@/components/hsk/HskExamRunner";
import { getHsk1ExamById } from "@/data/hsk1";
import type { HskExamMode } from "@/types/hsk-exam";

export default async function Hsk1ExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { id } = await params;
  const { mode } = await searchParams;
  const exam = getHsk1ExamById(id);

  if (!exam) {
    notFound();
  }

  const initialMode: HskExamMode | undefined =
    mode === "official" || mode === "practice" ? mode : undefined;

  return <HskExamRunner exam={exam} initialMode={initialMode} />;
}

