import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { getMinigameBySlug } from "@/data/minigames";
import { Ps1GameCanvas } from "@/components/minigames/Ps1GameCanvas";
import { TopDownGameCanvas } from "@/components/minigames/TopDownGameCanvas";

export default async function MinigamePlayPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { slug } = await params;
  const { mode } = await searchParams;
  const episode = getMinigameBySlug(slug);
  if (!episode) notFound();

  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black font-mono text-xs tracking-widest text-zinc-400">
          CARREGANDO EPISÓDIO...
        </div>
      }
    >
      {mode === "2d" ? <TopDownGameCanvas episode={episode} /> : <Ps1GameCanvas episode={episode} />}
    </Suspense>
  );
}

