"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Flag, Globe, Lock, Medal, Trophy } from "lucide-react";
import { COUNTRIES, COUNTRY_MAP, countryCodeToFlag } from "@/data/countries";
import { COUNTRY_CUP_MIN_READERS } from "@/lib/leagues/config";
import { useUser } from "@/context/UserContext";
import { ProfileCard } from "@/components/ProfileCard";
import type { CountryCupEntry, LeaderboardEntry } from "@/types/rewards";

type RankingTab = "week" | "all" | "cup";

interface LeaderboardResponse {
  weekStart: string;
  entries: LeaderboardEntry[];
  me: {
    rank: number | null;
    totalEligible: number;
    xp: number;
    isPublic: boolean;
    calmMode: boolean;
    countryCode: string | null;
  } | null;
  countryCup: CountryCupEntry[];
}

export default function RankingPage() {
  const { profile, socialProfile } = useUser();
  const [tab, setTab] = useState<RankingTab>("week");
  const [scope, setScope] = useState<string>("global");
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const myCountry = socialProfile?.countryCode || null;

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const period = tab === "all" ? "all" : "week";
      const qs = `period=${period}&scope=${encodeURIComponent(scope)}`;
      const [pubRes, meRes] = await Promise.all([
        fetch(`/api/leaderboard?mode=public&${qs}`),
        profile.username
          ? fetch(`/api/leaderboard?mode=me&${qs}`)
          : Promise.resolve(null),
      ]);

      if (pubRes.ok) {
        const pubJson = (await pubRes.json()) as {
          weekStart: string;
          entries: LeaderboardEntry[];
          countryCup: CountryCupEntry[];
        };
        const meJson =
          meRes && meRes.ok
            ? ((await meRes.json()) as { me: LeaderboardResponse["me"] })
            : null;

        const myDisplayName = socialProfile?.displayName || (profile.username ? `@${profile.username}` : null);
        const entries = (pubJson.entries || []).map((e) => ({
          ...e,
          isMe: Boolean(myDisplayName && e.displayName === myDisplayName),
        }));

        setData({
          weekStart: pubJson.weekStart,
          entries,
          me: meJson?.me || null,
          countryCup: pubJson.countryCup || [],
        });
      }
    } catch {
      // ignore offline
    } finally {
      setLoading(false);
    }
  }, [profile.username, scope, socialProfile?.displayName, tab]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  const top3 = data?.entries.slice(0, 3) || [];
  const rest = data?.entries.slice(3) || [];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-jade hover:underline mb-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para as Histórias</span>
          </Link>
          <h1 className="text-xl sm:text-3xl font-bold text-ink flex items-center gap-2.5">
            <Trophy className="w-6 h-6 sm:w-7 sm:h-7 text-ginkgo shrink-0" />
            <span>Ranking de Leitores</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Apenas leitores com perfil público aparecem aqui. O ranking semanal reinicia domingo às 23:59 (Brasília).
          </p>
        </div>

        <Link
          href="/ligas"
          className="px-4 py-2 rounded-md border border-jade-border bg-jade-soft text-jade text-xs font-semibold self-start sm:self-auto hover:opacity-90"
        >
          Ver Minha Liga →
        </Link>
      </div>

      {/* Private profile banner */}
      {profile.username && data?.me && !data.me.isPublic && (
        <div className="rounded-xl border border-ginkgo/40 bg-ginkgo-soft/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs">
            <Lock className="w-4 h-4 text-ginkgo shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink">Seu perfil é privado.</strong>{" "}
              <span className="text-muted">
                Torne-o público em Perfil para aparecer no ranking global e por país.
              </span>
            </div>
          </div>
          <Link
            href="/perfil"
            className="px-3.5 py-2 rounded-md bg-jade text-canvas text-xs font-semibold shrink-0 self-start sm:self-auto"
          >
            Ir para Perfil
          </Link>
        </div>
      )}

      {/* Tabs + Scope Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center bg-surface border border-border rounded-lg p-1 self-start max-w-full overflow-x-auto no-scrollbar">
          {[
            { id: "week" as const, label: "Esta semana" },
            { id: "all" as const, label: "Todos os tempos" },
            { id: "cup" as const, label: "Copa dos Países" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === t.id
                  ? "bg-jade text-canvas"
                  : "text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab !== "cup" && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setScope("global")}
              className={`px-3 py-1.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 ${
                scope === "global"
                  ? "border-jade bg-jade-soft text-jade"
                  : "border-border bg-surface text-muted hover:text-ink"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Global</span>
            </button>

            {myCountry && (
              <button
                type="button"
                onClick={() => setScope(myCountry)}
                className={`px-3 py-1.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 ${
                  scope === myCountry
                    ? "border-jade bg-jade-soft text-jade"
                    : "border-border bg-surface text-muted hover:text-ink"
                }`}
              >
                <span>{countryCodeToFlag(myCountry)}</span>
                <span>Meu país ({myCountry})</span>
              </button>
            )}

            <select
              value={scope === "global" ? "" : scope}
              onChange={(e) => setScope(e.target.value || "global")}
              aria-label="Filtrar por país"
              className="px-3 py-1.5 rounded-md border border-border bg-surface text-xs text-ink focus:outline-none focus:border-jade"
            >
              <option value="">Outro país...</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.namePt} ({c.code})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-14 text-center space-y-2">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-jade border-t-transparent" />
          <p className="text-xs text-muted">Carregando ranking...</p>
        </div>
      ) : tab === "cup" ? (
        /* Copa dos Países */
        <section className="space-y-4">
          <div className="rounded-lg border border-border bg-surface p-4 text-xs text-muted flex items-center gap-2">
            <Flag className="w-4 h-4 text-jade shrink-0" />
            <span>
              Classificação semanal pela <strong>média de XP</strong> entre países com pelo menos{" "}
              {COUNTRY_CUP_MIN_READERS} leitores ativos na semana.
            </span>
          </div>

          {!data || data.countryCup.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-8 text-center text-xs text-muted">
              Ainda não há países com {COUNTRY_CUP_MIN_READERS} ou mais leitores ativos nesta semana.
            </div>
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border bg-canvas overflow-hidden">
              {data.countryCup.map((c) => {
                const info = COUNTRY_MAP.get(c.countryCode);
                return (
                  <div
                    key={c.countryCode}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 font-mono font-bold text-sm text-ink">
                        #{c.rank}
                      </span>
                      <span className="text-xl leading-none">
                        {countryCodeToFlag(c.countryCode)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-ink truncate">
                          {info?.namePt || c.countryCode}
                        </div>
                        <div className="text-[11px] text-muted">
                          {c.activeReaders} leitores ativos · {c.totalXp.toLocaleString("pt-BR")} XP total
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-sm text-jade">
                        {c.avgXp.toLocaleString("pt-BR")} XP
                      </div>
                      <div className="text-[10px] text-muted">média/leitor</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : !data || data.entries.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-10 text-center text-xs sm:text-sm text-muted">
          Nenhum leitor público pontuou neste filtro ainda.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Podium Top 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {top3.map((entry) => {
              const medalColor =
                entry.rank === 1
                  ? "text-ginkgo border-ginkgo/50 bg-ginkgo-soft/40"
                  : entry.rank === 2
                  ? "text-slate-600 dark:text-slate-300 border-border bg-surface"
                  : "text-amber-700 dark:text-amber-400 border-border bg-surface";
              return (
                <div
                  key={`${entry.rank}-${entry.displayName}`}
                  className={`rounded-xl border p-4 space-y-3 ${medalColor}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 font-mono font-black text-base">
                      <Medal className="w-4 h-4" />
                      #{entry.rank}
                    </span>
                    <span className="font-mono font-bold text-sm text-ink">
                      {entry.xp.toLocaleString("pt-BR")} XP
                    </span>
                  </div>
                  <ProfileCard
                    displayName={entry.displayName}
                    countryCode={entry.countryCode}
                    avatarHanzi={entry.avatarHanzi}
                    equipped={entry.equipped}
                    highestLeague={entry.highestLeague}
                    compact
                  />
                </div>
              );
            })}
          </div>

          {/* Remaining 4..100 */}
          {rest.length > 0 && (
            <div className="divide-y divide-border rounded-xl border border-border bg-canvas overflow-hidden">
              {rest.map((entry) => (
                <div
                  key={`${entry.rank}-${entry.displayName}`}
                  className={`px-3 sm:px-4 py-2.5 flex items-center gap-3 ${
                    entry.isMe ? "bg-jade-soft/50" : ""
                  }`}
                >
                  <div className="w-10 shrink-0 font-mono font-bold text-sm text-muted">
                    #{entry.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <ProfileCard
                      displayName={entry.displayName}
                      countryCode={entry.countryCode}
                      avatarHanzi={entry.avatarHanzi}
                      equipped={entry.equipped}
                      highestLeague={entry.highestLeague}
                      compact
                    />
                  </div>
                  <div className="shrink-0 font-mono font-bold text-sm text-ink">
                    {entry.xp.toLocaleString("pt-BR")} XP
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sticky Footer with Viewer's Rank */}
      {tab !== "cup" && profile.username && data?.me && (
        <div className="fixed bottom-3 inset-x-0 z-30 px-3 sm:px-6 pointer-events-none">
          <div className="max-w-5xl mx-auto pointer-events-auto rounded-xl border border-jade-border bg-canvas/95 backdrop-blur-md shadow-lg px-4 py-3 flex items-center justify-between gap-3 text-xs">
            <div className="font-semibold text-ink">
              Sua posição:{" "}
              {data.me.rank ? (
                <strong className="font-mono text-jade">
                  #{data.me.rank} de {data.me.totalEligible}
                </strong>
              ) : (
                <span className="text-muted">Fora do ranking atual</span>
              )}
            </div>
            <div className="font-mono font-bold text-jade">
              {data.me.xp.toLocaleString("pt-BR")} XP
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

