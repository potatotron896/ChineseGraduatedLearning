"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  Lock,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { BADGE_MAP } from "@/data/badges";
import { SHOP_ITEMS, SHOP_SLOTS } from "@/data/shop-items";
import { getLeagueDef } from "@/lib/leagues/config";
import { useUser } from "@/context/UserContext";
import { GoldBadge } from "@/components/GoldBadge";
import { ProfileCard } from "@/components/ProfileCard";
import { AuthModal } from "@/components/AuthModal";
import type { EquippedCosmetics, ShopItem, ShopRarity, ShopSlot } from "@/types/rewards";

const RARITY_STYLES: Record<ShopRarity, { label: string; badgeClass: string }> = {
  free: {
    label: "Grátis",
    badgeClass: "bg-surface text-muted border-border",
  },
  common: {
    label: "Comum",
    badgeClass: "bg-surface text-ink border-border",
  },
  rare: {
    label: "Raro",
    badgeClass: "bg-jade-soft text-jade border-jade-border",
  },
  epic: {
    label: "Épico",
    badgeClass: "bg-cinnabar-soft text-cinnabar border-cinnabar-border",
  },
  legendary: {
    label: "Lendário",
    badgeClass: "bg-ginkgo-soft text-ginkgo border-ginkgo/45",
  },
};

export default function ShopPage() {
  const {
    profile,
    wallet,
    socialProfile,
    leagueSnapshot,
    ownedItems,
    telemetrySummary,
    refreshWallet,
    refreshSocialProfile,
    applyShopPurchase,
    applySocialProfile,
  } = useUser();

  const [selectedSlot, setSelectedSlot] = useState<ShopSlot | "all">("all");
  const [previewEquipped, setPreviewEquipped] = useState<EquippedCosmetics>({});
  const [confirmItem, setConfirmItem] = useState<ShopItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  const isLoggedIn = Boolean(profile.username);
  const goldBalance = wallet?.goldBalance ?? 0;

  useEffect(() => {
    if (isLoggedIn) {
      refreshWallet();
      refreshSocialProfile();
    }
  }, [isLoggedIn, refreshSocialProfile, refreshWallet]);

  useEffect(() => {
    if (socialProfile?.equipped) {
      setPreviewEquipped(socialProfile.equipped);
    }
  }, [socialProfile]);

  const unlockedSet = useMemo(() => {
    const list = telemetrySummary?.unlockedBadges || [];
    return new Map<string, number>(
      list.map((b) => [b.badgeId, Math.max(b.tier)])
    );
  }, [telemetrySummary?.unlockedBadges]);

  const highestBadgeTier = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of telemetrySummary?.unlockedBadges || []) {
      const prev = map.get(b.badgeId) || 0;
      if (b.tier > prev) map.set(b.badgeId, b.tier);
    }
    return map;
  }, [telemetrySummary?.unlockedBadges]);

  const ownedSet = useMemo(() => new Set(ownedItems), [ownedItems]);

  const filteredItems = useMemo(() => {
    if (selectedSlot === "all") return SHOP_ITEMS;
    return SHOP_ITEMS.filter((i) => i.slot === selectedSlot);
  }, [selectedSlot]);

  const hasPreviewChanges = useMemo(() => {
    const cur = socialProfile?.equipped || {};
    const keys = new Set([...Object.keys(cur), ...Object.keys(previewEquipped)]);
    for (const k of keys) {
      if ((cur as Record<string, string | undefined>)[k] !== (previewEquipped as Record<string, string | undefined>)[k]) {
        return true;
      }
    }
    return false;
  }, [previewEquipped, socialProfile?.equipped]);

  const highestLeagueTier = leagueSnapshot?.highestTier ?? 1;

  function meetsItemReq(item: ShopItem): boolean {
    const badgeReq = item.requiresBadge || item.requires?.badge;
    if (badgeReq) {
      const tier = highestBadgeTier.get(badgeReq.badgeId) || 0;
      if (tier < badgeReq.tier) return false;
    }
    if (item.requires?.highestLeague) {
      if (highestLeagueTier < item.requires.highestLeague) return false;
    }
    return true;
  }

  function itemReqLabel(item: ShopItem): string {
    const badgeReq = item.requiresBadge || item.requires?.badge;
    if (badgeReq) {
      const def = BADGE_MAP.get(badgeReq.badgeId);
      const tierDef = def?.tiers.find((t) => t.tier === badgeReq.tier);
      return `${def?.namePt || badgeReq.badgeId}${
        tierDef ? ` (${tierDef.label})` : ""
      }`;
    }
    if (item.requires?.highestLeague) {
      const def = getLeagueDef(item.requires.highestLeague);
      return `Liga ${def.hanzi} ${def.namePt}`;
    }
    return "";
  }

  async function handleEquip(item: ShopItem, equip: boolean) {
    if (!isLoggedIn) {
      setAuthOpen(true);
      return;
    }
    setBusyId(item.id);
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
        setPreviewEquipped(data.profile.equipped || {});
      }
      setFeedback({
        type: "ok",
        text: equip ? `"${item.namePt}" equipado!` : `"${item.namePt}" desequipado.`,
      });
    } catch {
      setFeedback({ type: "err", text: "Erro de conexão ao atualizar equipamento." });
    } finally {
      setBusyId(null);
    }
  }

  async function handlePurchase(item: ShopItem) {
    if (!isLoggedIn) {
      setAuthOpen(true);
      return;
    }
    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/shop/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Não foi possível comprar." });
        return;
      }
      applyShopPurchase(data.goldBalance, item.id);
      setConfirmItem(null);
      refreshWallet();
      setFeedback({
        type: "ok",
        text: `Compra concluída: "${item.namePt}"! Você já pode equipá-lo.`,
      });
    } catch {
      setFeedback({ type: "err", text: "Erro de conexão ao comprar item." });
    } finally {
      setBusyId(null);
    }
  }

  // Keep unused warning quiet if needed
  void unlockedSet;

  const previewThemeItem = previewEquipped.readerTheme
    ? SHOP_ITEMS.find((i) => i.id === previewEquipped.readerTheme)
    : undefined;

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-8">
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
            <ShoppingBag className="w-6 h-6 sm:w-7 sm:h-7 text-ginkgo shrink-0" />
            <span>Loja do Estúdio</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Troque o ouro (金币) ganho nas leituras e revisões por molduras, títulos, selos e temas de papel.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {isLoggedIn ? (
            <>
              <GoldBadge balance={goldBalance} href="" />
              <Link
                href="/perfil"
                className="px-3 py-1.5 rounded-md border border-border bg-surface hover:border-jade text-xs font-semibold text-ink transition-colors"
              >
                Meu Perfil
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="px-4 py-2 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold transition-colors"
            >
              Crie uma conta para ganhar ouro lendo
            </button>
          )}
        </div>
      </div>

      {/* Guest Banner */}
      {!isLoggedIn && (
        <div className="rounded-xl border border-ginkgo/40 bg-ginkgo-soft/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-ink">
              Você está navegando como visitante
            </div>
            <p className="text-xs text-muted">
              Crie uma conta gratuita para ganhar ouro (金币) com capítulos, conquistas e revisões — e qualquer capítulo que você já leu como visitante será validado ao entrar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="px-3.5 py-2 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold shrink-0"
          >
            Criar Conta / Entrar
          </button>
        </div>
      )}

      {/* Live Preview Section */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-jade" />
            <h2 className="text-sm sm:text-base font-bold text-ink">
              Pré-visualização ao vivo do seu Cartão
            </h2>
          </div>
          {hasPreviewChanges && (
            <button
              type="button"
              onClick={() => setPreviewEquipped(socialProfile?.equipped || {})}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface hover:text-ink text-xs text-muted transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restaurar atual</span>
            </button>
          )}
        </div>

        <ProfileCard
          displayName={socialProfile?.displayName}
          username={profile.username}
          countryCode={socialProfile?.countryCode}
          avatarHanzi={socialProfile?.avatarHanzi || "读"}
          equipped={previewEquipped}
          weekXp={wallet?.weekXp}
          streakDays={telemetrySummary?.streak.currentStreak}
          isPublic={socialProfile?.isPublic}
        />

        {previewThemeItem && (
          <div
            className="rounded-lg border p-3.5 flex items-center justify-between gap-3 transition-colors"
            style={{
              backgroundColor: profile.preferences.darkMode
                ? previewThemeItem.style.darkBg
                : previewThemeItem.style.lightBg,
              color: profile.preferences.darkMode
                ? previewThemeItem.style.darkInk
                : previewThemeItem.style.lightInk,
              borderColor: profile.preferences.darkMode
                ? previewThemeItem.style.darkBorder
                : previewThemeItem.style.lightBorder,
            }}
          >
            <div className="text-xs">
              <span className="font-semibold">Prévia do Tema do Leitor:</span>{" "}
              {previewThemeItem.namePt}
            </div>
            <div className="font-zh text-lg">学而时习之，不亦说乎</div>
          </div>
        )}
      </section>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-3 text-xs font-medium flex items-center justify-between ${
            feedback.type === "ok"
              ? "border-jade-border bg-jade-soft text-jade"
              : "border-cinnabar-border bg-cinnabar-soft text-cinnabar"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="underline ml-3 shrink-0"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedSlot("all")}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold border whitespace-nowrap transition-colors ${
            selectedSlot === "all"
              ? "bg-jade text-canvas border-jade"
              : "bg-surface text-muted border-border hover:text-ink"
          }`}
        >
          Todos ({SHOP_ITEMS.length})
        </button>
        {SHOP_SLOTS.map((slot) => {
          const count = SHOP_ITEMS.filter((i) => i.slot === slot.id).length;
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => setSelectedSlot(slot.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border whitespace-nowrap transition-colors ${
                selectedSlot === slot.id
                  ? "bg-jade text-canvas border-jade"
                  : "bg-surface text-muted border-border hover:text-ink"
              }`}
            >
              {slot.labelPt} ({count})
            </button>
          );
        })}
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const isFree = item.rarity === "free" || item.price === 0;
          const isOwned = isFree || ownedSet.has(item.id);
          const isEquipped = socialProfile?.equipped?.[item.slot] === item.id;
          const isPreviewing = previewEquipped[item.slot] === item.id;
          const reqOk = meetsItemReq(item);
          const reqText = itemReqLabel(item);
          const canAfford = goldBalance >= item.price;
          const rarity = RARITY_STYLES[item.rarity];
          const slotMeta = SHOP_SLOTS.find((s) => s.id === item.slot);

          return (
            <div
              key={item.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
                isEquipped
                  ? "border-jade bg-jade-soft/25"
                  : isPreviewing
                  ? "border-ginkgo/60 bg-surface"
                  : "border-border bg-surface/60 hover:border-jade-border"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                    {slotMeta?.labelPt}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${rarity.badgeClass}`}
                  >
                    {rarity.label}
                  </span>
                </div>

                {/* Visual swatch/sample */}
                <div className="flex items-center gap-3">
                  {item.slot === "frame" && (
                    <div
                      className={`w-10 h-10 rounded-full bg-canvas flex items-center justify-center font-zh-book text-lg text-ink shrink-0 ${item.style.ringClass}`}
                    >
                      {socialProfile?.avatarHanzi || "读"}
                    </div>
                  )}
                  {item.slot === "seal" && (
                    <div
                      className={`w-10 h-10 flex items-center justify-center font-zh-book text-lg font-bold shrink-0 ${item.style.sealClass}`}
                    >
                      {socialProfile?.avatarHanzi || "读"}
                    </div>
                  )}
                  {item.slot === "background" && (
                    <div
                      className={`w-10 h-10 rounded-lg border shrink-0 ${item.style.cardClass}`}
                    />
                  )}
                  {item.slot === "readerTheme" && (
                    <div
                      className="w-10 h-10 rounded-lg border flex items-center justify-center font-zh text-sm font-semibold shrink-0"
                      style={{
                        backgroundColor: profile.preferences.darkMode
                          ? item.style.darkBg
                          : item.style.lightBg,
                        color: profile.preferences.darkMode
                          ? item.style.darkInk
                          : item.style.lightInk,
                        borderColor: profile.preferences.darkMode
                          ? item.style.darkBorder
                          : item.style.lightBorder,
                      }}
                    >
                      文
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3
                      className={`text-sm font-bold leading-tight ${
                        item.slot === "nameColor" ? item.style.textClass : "text-ink"
                      }`}
                    >
                      {item.namePt}
                    </h3>
                    {item.nameZh && (
                      <div className="text-[11px] font-zh text-muted">
                        {item.nameZh}
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs text-muted leading-relaxed">
                  {item.descriptionPt}
                </p>

                {reqText && !reqOk && (
                  <div className="flex items-center gap-1.5 text-[11px] text-cinnabar font-medium bg-cinnabar-soft/60 border border-cinnabar-border/60 rounded-md px-2.5 py-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Requer: {reqText}</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-2 border-t border-border/70 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewEquipped((prev) => ({
                      ...prev,
                      [item.slot]: prev[item.slot] === item.id ? undefined : item.id,
                    }))
                  }
                  className={`px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors inline-flex items-center gap-1 ${
                    isPreviewing
                      ? "border-ginkgo bg-ginkgo-soft text-ginkgo"
                      : "border-border bg-canvas text-muted hover:text-ink"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isPreviewing ? "Prévia ativa" : "Testar"}</span>
                </button>

                {isLoggedIn ? (
                  isEquipped ? (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleEquip(item, false)}
                      className="px-3 py-1.5 rounded-md bg-jade-soft border border-jade-border text-jade text-xs font-semibold inline-flex items-center gap-1 hover:opacity-90 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Equipado</span>
                    </button>
                  ) : isOwned ? (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleEquip(item, true)}
                      className="px-3 py-1.5 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Equipar</span>
                    </button>
                  ) : !reqOk ? (
                    <button
                      type="button"
                      disabled
                      className="px-3 py-1.5 rounded-md bg-surface border border-border text-muted text-xs font-semibold inline-flex items-center gap-1 opacity-70 cursor-not-allowed"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Bloqueado</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === item.id || !canAfford}
                      onClick={() => setConfirmItem(item)}
                      className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold inline-flex items-center gap-1 transition-colors ${
                        canAfford
                          ? "bg-ginkgo text-white hover:opacity-90"
                          : "bg-surface border border-border text-muted opacity-70 cursor-not-allowed"
                      }`}
                      title={
                        canAfford
                          ? `Comprar por ${item.price} ouro`
                          : `Faltam ${item.price - goldBalance} ouro`
                      }
                    >
                      <span>{item.price} 金</span>
                    </button>
                  )
                ) : (
                  <span className="text-xs font-mono font-semibold text-ginkgo">
                    {isFree ? "Grátis" : `${item.price} 金`}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Purchase Confirmation Modal */}
      {confirmItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => !busyId && setConfirmItem(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-canvas shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 text-ginkgo text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Confirmar Compra</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-ink">{confirmItem.namePt}</h3>
              <p className="text-xs text-muted mt-1">{confirmItem.descriptionPt}</p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-3 flex items-center justify-between text-xs">
              <span className="text-muted">Preço:</span>
              <span className="font-mono font-bold text-ginkgo text-sm">
                {confirmItem.price.toLocaleString("pt-BR")} 金
              </span>
            </div>
            <div className="rounded-lg border border-border bg-surface p-3 flex items-center justify-between text-xs">
              <span className="text-muted">Saldo após compra:</span>
              <span className="font-mono font-semibold text-ink">
                {(goldBalance - confirmItem.price).toLocaleString("pt-BR")} 金
              </span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setConfirmItem(null)}
                className="flex-1 py-2.5 rounded-md border border-border bg-surface text-xs font-semibold text-ink hover:bg-surface-elevated"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => handlePurchase(confirmItem)}
                className="flex-1 py-2.5 rounded-md bg-jade text-canvas hover:bg-jade-deep text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>{busyId ? "Comprando..." : "Confirmar"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
