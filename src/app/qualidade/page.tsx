import React from "react";
import type { Metadata } from "next";
import qualityReportData from "@/data/quality-report.json";
import type { QualityReport } from "@/types/quality";
import { QualityDashboard } from "@/components/quality/QualityDashboard";

export const metadata: Metadata = {
  title: "Qualidade & Evals — WenDu (文读)",
  description:
    "Painel de auditoria pedagógica, evolução do catálogo HSK 3.0 e comparativo de versões da skill create-story.",
};

export default function QualidadePage() {
  const report = qualityReportData as unknown as QualityReport;
  return <QualityDashboard report={report} />;
}
