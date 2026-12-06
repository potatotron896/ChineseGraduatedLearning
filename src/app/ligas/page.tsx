"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Clock,
  Shield,
  Sparkles,
  Swords,
} from "lucide-react";
import { LEAGUES, MIN_XP_TO_PROMOTE, getLeagueDef } from "@/lib/leagues/config";
import { useUser } from "@/context/UserContext";
import { LeagueEmblem } from "@/components/LeagueEmblem";
import { ProfileCard } from "@/components/ProfileCard";
import { AuthModal } from "@/components/AuthModal";

function formatCountdown(endsAtIso: string, nowMs: number): string {
  const diff = Math.max(0, new Date(endsAtIso).getTime() - nowMs);
  const totalMin = Math.floor(diff / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export default function LeaguesPage() {
  const { profile, leagueSnapshot, refreshLeagueSnapshot } = useUser();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [authOpen, setAuthOpen] = useState(false);

  const isLoggedIn = Boolean(profile.username);

  useEffect(() => {
    if (isLoggedIn) {
      refreshLeagueSnapshot();
    }
  }, [isLoggedIn, refreshLeagueSnapshot]);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  if (!isLoggedIn) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl border-2 border-jade-border bg-jade-soft flex items-center justify-center font-zh-book text-3xl text-jade">
          竹
        </div>
        <h1 className="text-2xl font-bold text-ink">Ligas Semanais do WenDu</h1>
        <p className="text-sm text-muted max-w-md mx-auto">
          Entre ou crie sua conta gratuita para competir em grupos semanais de até 30 leitores, subir nas 7 divisões e ganhar ouro (金币).
        </p>
        <button
          type="button"
          onClick={() => setAuthOpen(true)}
          className="px-5 py-2.5 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold"
        >
          Entrar / Criar Conta
        </button>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    );
  }

  const tier = leagueSnapshot?.tier ?? 1;
  const currentDef = getLeagueDef(tier);
  const mult = (1 + 0.15 * (tier - 1)).toFixed(2).replace(".", ",");

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-jade hover:underline py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para as Histórias</span>
          </Link>
          <div>
            <LeagueEmblem tier={tier} size="lg" />
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2 self-start sm:self-auto">
          {leagueSnapshot?.endsAt && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface text-xs font-medium text-ink">
              <Clock className="w-3.5 h-3.5 text-cinnabar" />
              <span>
                Termina em{" "}
                <strong className="font-mono">
                  {formatCountdown(leagueSnapshot.endsAt, nowMs)}
                </strong>
              </span>
            </div>
          )}
          <div className="text-[11px] text-muted">
            Multiplicador desta liga:{" "}
            <strong className="font-mono text-ginkgo">{mult}× ouro</strong>
          </div>
        </div>
      </div>

      {/* Calm Mode Active */}
      {leagueSnapshot?.calmMode ? (
        <div className="rounded-xl border border-jade-border bg-jade-soft/50 p-6 text-center space-y-3">
          <Shield className="w-8 h-8 text-jade mx-auto" />
          <h2 className="text-lg font-bold text-ink">Modo leitura tranquila ativo</h2>
          <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
            Você optou por estudar sem competições. Seu XP e ouro pessoais continuam sendo contabilizados normalmente.
          </p>
          <Link
            href="/perfil"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-jade text-canvas text-xs font-semibold hover:bg-jade-deep"
          >
            Gerenciar em Perfil
          </Link>
        </div>
      ) : !leagueSnapshot?.inGroup ? (
        /* Empty state: hasn't earned XP this week yet */
        <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-4">
          <Swords className="w-9 h-9 text-jade mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-ink">
              Você ainda não entrou num grupo esta semana
            </h2>
            <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
              Leia um capítulo ou revise seus flashcards para ganhar seu primeiro XP da semana e entrar em um grupo da Liga {currentDef.hanzi} {currentDef.namePt}.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold"
          >
            <BookOpen className="w-4 h-4" />
            <span>Escolher uma História</span>
          </Link>
        </div>
      ) : (
        /* Active Group Table */
        <div className="space-y-4">
          {/* Status / Promotion Callout */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Sua Posição
              </div>
              <div className="text-2xl font-bold font-mono text-ink mt-1">
                #{leagueSnapshot.myRank ?? "—"}{" "}
                <span className="text-xs font-normal text-muted">
                  de {leagueSnapshot.groupSize}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-jade-border bg-jade-soft/50 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-jade">
                Seu XP na Semana
              </div>
              <div className="text-2xl font-bold font-mono text-jade mt-1">
                {leagueSnapshot.myXp.toLocaleString("pt-BR")} XP
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 flex flex-col justify-center">
              {tier === 7 ? (
                <div className="text-xs font-semibold text-ginkgo">
                  Você já está na divisão máxima ({currentDef.hanzi} {currentDef.namePt})!
                </div>
              ) : leagueSnapshot.xpToPromote === 0 ? (
                <div className="text-xs font-semibold text-jade flex items-center gap-1.5">
                  <ArrowUp className="w-4 h-4 shrink-0" />
                  <span>Você está na zona de promoção!</span>
                </div>
              ) : (
                <div className="text-xs text-ink">
                  Faltam{" "}
                  <strong className="font-mono text-jade">
                    {leagueSnapshot.xpToPromote ?? MIN_XP_TO_PROMOTE} XP
                  </strong>{" "}
                  para entrar na zona de promoção (mín. {MIN_XP_TO_PROMOTE} XP).
                </div>
              )}
            </div>
          </div>

          {/* Group Members List */}
          <div className="rounded-xl border border-border bg-canvas overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-surface flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-ink">
                Grupo da Semana ({leagueSnapshot.groupSize} / 30 leitores)
              </span>
              <div className="flex items-center gap-3 text-[11px]">
                {tier < 7 && (
                  <span className="inline-flex items-center gap-1 text-jade font-semibold">
                    <ArrowUp className="w-3 h-3" /> Top 7 sobem
                  </span>
                )}
                {tier > 1 && leagueSnapshot.groupSize >= 10 && (
                  <span className="inline-flex items-center gap-1 text-cinnabar font-semibold">
                    <ArrowDown className="w-3 h-3" /> Últimos 5 descem
                  </span>
                )}
              </div>
            </div>

            <div className="divide-y divide-border">
              {leagueSnapshot.members.map((m) => {
                const rowBg =
                  m.zone === "promote"
                    ? "bg-jade-soft/35"
                    : m.zone === "demote"
                    ? "bg-cinnabar-soft/35"
                    : "bg-canvas";

                return (
                  <div
                    key={`${m.rank}-${m.displayName}-${m.isMe}`}
                    className={`px-3 sm:px-4 py-2.5 flex items-center gap-3 transition-colors ${rowBg} ${
                      m.isMe
                        ? "sticky top-14 sm:top-16 bottom-0 z-10 ring-1 ring-inset ring-jade bg-jade-soft/85 backdrop-blur-sm"
                        : ""
                    }`}
                  >
                    {/* Rank + Zone Indicator */}
                    <div className="w-11 shrink-0 flex items-center gap-1 font-mono text-sm font-bold text-ink">
                      <span>#{m.rank}</span>
                      {m.zone === "promote" && (
                        <ArrowUp className="w-3.5 h-3.5 text-jade shrink-0" />
                      )}
                      {m.zone === "demote" && (
                        <ArrowDown className="w-3.5 h-3.5 text-cinnabar shrink-0" />
                      )}
                    </div>

                    {/* Compact ProfileCard */}
                    <div className="flex-1 min-w-0">
                      <ProfileCard
                        displayName={m.displayName}
                        countryCode={m.countryCode}
                        avatarHanzi={m.avatarHanzi}
                        equipped={m.equipped}
                        compact
                      />
                    </div>

                    {/* Weekly XP */}
                    <div className="shrink-0 text-right">
                      <div className="font-mono font-bold text-sm text-ink">
                        {m.xp.toLocaleString("pt-BR")} XP
                      </div>
                      {m.isMe && (
                        <div className="text-[10px] font-bold uppercase tracking-wider text-jade">
                          Você
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 7 Leagues Ladder & Gold Rewards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-base font-bold text-ink">As 7 Divisões</h2>
          <div className="space-y-2">
            {LEAGUES.map((l) => {
              const active = l.id === tier;
              return (
                <div
                  key={l.id}
                  className={`px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-3 ${
                    active
                      ? "border-jade bg-jade-soft/60"
                      : "border-border bg-canvas"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <LeagueEmblem tier={l.id} size="sm" />
                    <span className="text-xs text-muted truncate">
                      {l.descriptionPt}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-ginkgo shrink-0">
                    {(1 + 0.15 * (l.id - 1)).toFixed(2).replace(".", ",")}× 金
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-ginkgo" />
            <span>Recompensas Semanais (base × {mult})</span>
          </h2>
          <p className="text-xs text-muted">
            Concedidas ao fechar a semana (domingo 23:59 BRT) para quem atingir pelo menos {MIN_XP_TO_PROMOTE} XP:
          </p>
          <div className="divide-y divide-border rounded-lg border border-border bg-canvas overflow-hidden text-xs">
            {[
              { label: "1º lugar no grupo", base: 300 },
              { label: "2º lugar", base: 200 },
              { label: "3º lugar", base: 150 },
              { label: "4º ao 10º lugar", base: 50 },
              { label: "Participou (≥ 50 XP)", base: 20 },
              { label: "Bônus de promoção", base: 100, prefix: "+" },
            ].map((row) => {
              const scaled = Math.round(row.base * (1 + 0.15 * (tier - 1)));
              return (
                <div
                  key={row.label}
                  className="px-4 py-2.5 flex items-center justify-between"
                >
                  <span className="text-ink font-medium">{row.label}</span>
                  <span className="font-mono font-bold text-ginkgo">
                    {row.prefix || ""}
                    {scaled.toLocaleString("pt-BR")} 金
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

