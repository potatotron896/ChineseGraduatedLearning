"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Globe,
  History,
  Package,
  Save,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import { COUNTRIES } from "@/data/countries";
import { SHOP_ITEMS, SHOP_SLOTS } from "@/data/shop-items";
import { getLeagueDef } from "@/lib/leagues/config";
import { useUser } from "@/context/UserContext";
import { LeagueEmblem } from "@/components/LeagueEmblem";
import { ProfileCard } from "@/components/ProfileCard";
import { AuthModal } from "@/components/AuthModal";
import type { ShopItem } from "@/types/rewards";

const SUGGESTED_HANZI = ["读", "学", "书", "山", "茶", "龙", "风", "心", "明", "道", "剑", "星"];

export default function ProfilePage() {
  const {
    profile,
    wallet,
    socialProfile,
    leagueSnapshot,
    ownedItems,
    telemetrySummary,
    refreshWallet,
    refreshSocialProfile,
    refreshLeagueSnapshot,
    applySocialProfile,
  } = useUser();

  const isLoggedIn = Boolean(profile.username);

  const [displayName, setDisplayName] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [avatarHanzi, setAvatarHanzi] = useState("读");
  const [isPublic, setIsPublic] = useState(false);
  const [calmMode, setCalmMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [equippingId, setEquippingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      refreshWallet();
      refreshSocialProfile();
      refreshLeagueSnapshot();
    }
  }, [isLoggedIn, refreshLeagueSnapshot, refreshSocialProfile, refreshWallet]);

  useEffect(() => {
    if (socialProfile) {
      setDisplayName(socialProfile.displayName || "");
      setCountryCode(socialProfile.countryCode || "");
      setAvatarHanzi(socialProfile.avatarHanzi || "读");
      setIsPublic(socialProfile.isPublic);
      setCalmMode(Boolean(socialProfile.calmMode));
    }
  }, [socialProfile]);

  const ownedSet = useMemo(() => new Set(ownedItems), [ownedItems]);

  const inventoryBySlot = useMemo(() => {
    return SHOP_SLOTS.map((slot) => ({
      slot,
      items: SHOP_ITEMS.filter(
        (i) => i.slot === slot.id && (i.rarity === "free" || ownedSet.has(i.id))
      ),
    }));
  }, [ownedSet]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim() || null,
          countryCode: countryCode || null,
          avatarHanzi: avatarHanzi.trim(),
          isPublic,
          calmMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Erro ao salvar perfil." });
        return;
      }
      if (data.profile) {
        applySocialProfile(data.profile);
        refreshLeagueSnapshot();
      }
      setFeedback({ type: "ok", text: "Perfil atualizado com sucesso!" });
    } catch {
      setFeedback({ type: "err", text: "Erro de conexão ao salvar perfil." });
    } finally {
      setSaving(false);
    }
  }

  async function handleEquip(item: ShopItem, equip: boolean) {
    setEquippingId(item.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipped: { [item.slot]: equip ? item.id : null },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Não foi possível equipar." });
        return;
      }
      if (data.profile) {
        applySocialProfile(data.profile);
      }
    } catch {
      setFeedback({ type: "err", text: "Erro de conexão ao equipar item." });
    } finally {
      setEquippingId(null);
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-jade-soft border border-jade-border flex items-center justify-center font-zh-book text-2xl text-jade">
          读
        </div>
        <h1 className="text-2xl font-bold text-ink">Seu Perfil no WenDu</h1>
        <p className="text-sm text-muted max-w-md mx-auto">
          Entre ou crie sua conta para personalizar seu avatar-hanzi, acompanhar seu saldo de ouro (金币), XP semanal e equipar itens da loja.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="px-5 py-2.5 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold"
          >
            Entrar / Criar Conta
          </button>
          <Link
            href="/loja"
            className="px-4 py-2.5 rounded-md border border-border bg-surface hover:border-jade text-xs font-semibold text-ink"
          >
            Ver Loja
          </Link>
        </div>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-8">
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
            <User className="w-6 h-6 sm:w-7 sm:h-7 text-jade shrink-0" />
            <span>Perfil & Economia</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Personalize sua identidade pública, equipe cosméticos e acompanhe seu histórico de ouro e XP.
          </p>
        </div>

        <Link
          href="/loja"
          className="px-4 py-2 rounded-md bg-ginkgo text-white hover:opacity-90 text-xs font-semibold self-start sm:self-auto"
        >
          Ir para a Loja
        </Link>
      </div>

      {/* Live Card Preview */}
      <ProfileCard
        displayName={displayName || socialProfile?.displayName}
        username={profile.username}
        countryCode={countryCode || null}
        avatarHanzi={avatarHanzi || "读"}
        equipped={socialProfile?.equipped || {}}
        weekXp={wallet?.weekXp}
        streakDays={telemetrySummary?.streak.currentStreak}
        isPublic={isPublic}
      />

      {/* Economy Stats Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-ginkgo/40 bg-ginkgo-soft/50 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-ginkgo">
            Saldo Atual
          </div>
          <div className="text-2xl font-bold font-mono text-ginkgo mt-1">
            {(wallet?.goldBalance ?? 0).toLocaleString("pt-BR")} 金
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Ouro Total Ganho
          </div>
          <div className="text-2xl font-bold font-mono text-ink mt-1">
            {(wallet?.goldLifetime ?? 0).toLocaleString("pt-BR")} 金
          </div>
        </div>
        <div className="rounded-xl border border-jade-border bg-jade-soft/50 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-jade">
            XP desta Semana
          </div>
          <div className="text-2xl font-bold font-mono text-jade mt-1">
            {(wallet?.weekXp ?? 0).toLocaleString("pt-BR")} XP
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            XP Total
          </div>
          <div className="text-2xl font-bold font-mono text-ink mt-1">
            {(wallet?.totalXp ?? 0).toLocaleString("pt-BR")} XP
          </div>
        </div>
      </section>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-jade-border bg-jade-soft text-jade"
              : "border-cinnabar-border bg-cinnabar-soft text-cinnabar"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Profile Edit Form & Inventory */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-border bg-surface p-5 space-y-4 h-fit"
        >
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Globe className="w-4 h-4 text-jade" />
            <span>Identidade do Perfil</span>
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="displayName" className="block text-xs font-semibold text-ink">
              Nome de exibição (3–20 caracteres)
            </label>
            <input
              id="displayName"
              type="text"
              maxLength={20}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ex: Leitor de Pequim"
              className="w-full px-3 py-2 rounded-md border border-border bg-canvas text-sm text-ink focus:outline-none focus:border-jade"
            />
            <p className="text-[11px] text-muted">
              Separado do seu login (@{profile.username}). Letras, números, espaço, _ ou hanzi.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="countryCode" className="block text-xs font-semibold text-ink">
              País
            </label>
            <select
              id="countryCode"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-border bg-canvas text-sm text-ink focus:outline-none focus:border-jade"
            >
              <option value="">Não informado</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.namePt} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="avatarHanzi" className="block text-xs font-semibold text-ink">
              Avatar-Hanzi (exatamente 1 caractere chinês)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="avatarHanzi"
                type="text"
                value={avatarHanzi}
                onChange={(e) => setAvatarHanzi(e.target.value)}
                className="w-20 px-3 py-2 rounded-md border border-border bg-canvas text-center font-zh-book text-xl text-ink focus:outline-none focus:border-jade"
              />
              <div className="flex flex-wrap gap-1">
                {SUGGESTED_HANZI.map((hz) => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => setAvatarHanzi(hz)}
                    className={`w-8 h-8 rounded-md border font-zh-book text-base transition-colors ${
                      avatarHanzi === hz
                        ? "border-jade bg-jade-soft text-jade font-bold"
                        : "border-border bg-canvas text-ink hover:border-jade-border"
                    }`}
                  >
                    {hz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-canvas p-3.5 flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-ink">Perfil público</div>
              <p className="text-[11px] text-muted mt-0.5 leading-snug">
                Quando ativado, seu nome de exibição, país e cartão aparecem nos rankings global e por país.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              aria-label="Tornar perfil público"
              className="w-4 h-4 mt-0.5 accent-jade shrink-0 cursor-pointer"
            />
          </div>

          <div className="rounded-lg border border-border bg-canvas p-3.5 flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-ink">Modo leitura tranquila</div>
              <p className="text-[11px] text-muted mt-0.5 leading-snug">
                Oculta ligas e rankings e retira você do grupo da semana atual. Seu XP pessoal e ouro continuam normalmente.
              </p>
            </div>
            <input
              type="checkbox"
              checked={calmMode}
              onChange={(e) => setCalmMode(e.target.checked)}
              aria-label="Ativar modo leitura tranquila"
              className="w-4 h-4 mt-0.5 accent-jade shrink-0 cursor-pointer"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 px-4 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Salvando..." : "Salvar Alterações"}</span>
          </button>
        </form>

        {/* Inventory & Equip */}
        <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Package className="w-4 h-4 text-jade" />
              <span>Meu Inventário</span>
            </h2>
            <Link href="/loja" className="text-xs font-semibold text-jade hover:underline">
              Comprar mais →
            </Link>
          </div>

          <div className="space-y-4">
            {inventoryBySlot.map(({ slot, items }) => (
              <div key={slot.id} className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  {slot.labelPt}
                </div>
                {items.length === 0 ? (
                  <p className="text-xs text-muted italic">
                    Nenhum item comprado nesta categoria ainda.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => {
                      const equipped = socialProfile?.equipped?.[item.slot] === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={equippingId === item.id}
                          onClick={() => handleEquip(item, !equipped)}
                          className={`px-3 py-1.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            equipped
                              ? "border-jade bg-jade-soft text-jade"
                              : "border-border bg-canvas text-ink hover:border-jade-border"
                          }`}
                        >
                          {equipped ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 text-muted shrink-0" />
                          )}
                          <span>{item.namePt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* League History (last 8 weeks) */}
      {leagueSnapshot && (
        <section className="rounded-xl border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Trophy className="w-4 h-4 text-jade" />
              <span>Histórico de Ligas (últimas 8 semanas)</span>
            </h2>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>Maior liga alcançada:</span>
              <LeagueEmblem tier={leagueSnapshot.highestTier} size="sm" />
            </div>
          </div>

          {leagueSnapshot.history.length === 0 ? (
            <p className="text-xs text-muted py-3 text-center">
              Nenhuma semana fechada registrada ainda.
            </p>
          ) : (
            <div className="divide-y divide-border rounded-lg border border-border bg-canvas overflow-hidden">
              {leagueSnapshot.history.map((res) => {
                const def = getLeagueDef(res.tier);
                const outcomeLabel =
                  res.outcome === "promoted"
                    ? "Promovido ↑"
                    : res.outcome === "demoted"
                    ? "Rebaixado ↓"
                    : "Mantido";
                const outcomeClass =
                  res.outcome === "promoted"
                    ? "text-jade font-semibold"
                    : res.outcome === "demoted"
                    ? "text-cinnabar font-semibold"
                    : "text-muted";
                return (
                  <div
                    key={res.weekStart}
                    className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-muted">{res.weekStart}</span>
                      <LeagueEmblem tier={res.tier} rank={res.rank} size="sm" />
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-ink">{res.xp} XP</span>
                      <span className={outcomeClass}>{outcomeLabel}</span>
                      {res.goldReward > 0 && (
                        <span className="font-mono font-bold text-ginkgo">
                          +{res.goldReward} 金
                        </span>
                      )}
                    </div>
                    <span className="sr-only">{def.namePt}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Ledger History (last 20) */}
      <section className="rounded-xl border border-border bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <History className="w-4 h-4 text-ginkgo" />
            <span>Histórico Recente de Ouro (últimos 20)</span>
          </h2>
          <Coins className="w-4 h-4 text-ginkgo" />
        </div>

        {!wallet || wallet.recent.length === 0 ? (
          <p className="text-xs text-muted py-4 text-center">
            Nenhuma movimentação registrada ainda. Leia capítulos ou revise flashcards para começar a ganhar ouro!
          </p>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border bg-canvas overflow-hidden">
            {wallet.recent.map((entry) => {
              const positive = entry.amount >= 0;
              return (
                <div
                  key={entry.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-ink truncate">
                      {entry.labelPt}
                    </div>
                    <div className="text-[11px] text-muted">
                      {new Date(entry.createdAt).toLocaleString("pt-BR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </div>
                  </div>
                  <div
                    className={`font-mono font-bold shrink-0 ${
                      positive ? "text-ginkgo" : "text-cinnabar"
                    }`}
                  >
                    {positive ? `+${entry.amount}` : entry.amount} 金
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
