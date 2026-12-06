"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getLocalDayString } from "@/lib/client-day";
import {
  clearGuestLearningQueues,
  ensureGuestCardForWord,
  getGuestSrsQueue,
  getGuestTelemetrySummary,
  loadGuestStore,
  recordGuestEvent,
  recordGuestSession,
} from "@/lib/local-store";
import type {
  ReadingSessionInput,
  TelemetrySummary,
  UnlockedBadge,
  UserEventType,
} from "@/types/learning";
import type {
  LeagueSnapshot,
  RewardGrant,
  SocialProfile,
  WalletSummary,
} from "@/types/rewards";
import type {
  ChapterProgress,
  ReaderPreferences,
  SavedVocabularyItem,
  UserProfileData,
} from "@/types/story";

const STORAGE_KEY = "wendu_user_profile_v1";
const SESSION_KEY = "wendu_auth_session_v1";

export const DEFAULT_PREFERENCES: ReaderPreferences = {
  zhFont: "app",
  fontSizeStep: "lg",
  pinyinMode: "on",
  highlightAboveLevel: true,
  audioSpeed: 1.0,
  darkMode: false,
  dailyGoalMinutes: 10,
  srsNewPerDay: 10,
  srsReviewsPerDay: 100,
  srsEnableMeaningToHanzi: false,
};

const DEFAULT_PROFILE: UserProfileData = {
  preferences: DEFAULT_PREFERENCES,
  chapterProgress: {},
  savedVocabulary: {},
  updatedAt: new Date(0).toISOString(),
};

interface AuthSession {
  username: string;
  needsPasswordUpgrade?: boolean;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  errors?: string[];
  retryAfterSeconds?: number;
  needsPasswordUpgrade?: boolean;
}

export interface RewardToastItem {
  id: string;
  totalGold: number;
  totalXp: number;
  summaryPt: string;
}

interface UserContextValue {
  profile: UserProfileData;
  isHydrated: boolean;
  syncStatus: "idle" | "syncing" | "synced" | "error";
  needsPasswordUpgrade: boolean;
  telemetrySummary: TelemetrySummary | null;
  wallet: WalletSummary | null;
  socialProfile: SocialProfile | null;
  leagueSnapshot: LeagueSnapshot | null;
  ownedItems: string[];
  srsDueCount: number;
  badgeToasts: UnlockedBadge[];
  rewardToasts: RewardToastItem[];
  dismissBadgeToast: (key: string) => void;
  dismissRewardToast: (id: string) => void;
  pushUnlockedBadges: (list: UnlockedBadge[] | undefined) => void;
  pushRewards: (list: RewardGrant[] | undefined, opts?: { isMerge?: boolean }) => void;
  refreshTelemetry: () => Promise<void>;
  refreshWallet: () => Promise<void>;
  refreshSocialProfile: () => Promise<void>;
  refreshLeagueSnapshot: () => Promise<void>;
  ackLeagueResult: (weekStart: string) => Promise<void>;
  refreshSrsDueCount: () => Promise<void>;
  applyShopPurchase: (goldBalance: number, itemId: string) => void;
  applySocialProfile: (next: SocialProfile) => void;
  recordEvent: (type: UserEventType, payload?: Record<string, unknown>) => Promise<void>;
  recordReadingSession: (session: ReadingSessionInput, useBeacon?: boolean) => Promise<void>;
  updatePreferences: (patch: Partial<ReaderPreferences>) => void;
  updateChapterProgress: (progress: Omit<ChapterProgress, "updatedAt">) => void;
  toggleVocabularyItem: (item: Omit<SavedVocabularyItem, "addedAt">) => void;
  isWordSaved: (hanzi: string) => boolean;
  loginOrRegister: (
    action: "login" | "register",
    username: string,
    password: string,
    passwordConfirm?: string
  ) => Promise<AuthActionResult>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
    newPasswordConfirm: string
  ) => Promise<AuthActionResult>;
  logout: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfileData>(DEFAULT_PROFILE);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle");
  const [telemetrySummary, setTelemetrySummary] = useState<TelemetrySummary | null>(null);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [socialProfile, setSocialProfile] = useState<SocialProfile | null>(null);
  const [leagueSnapshot, setLeagueSnapshot] = useState<LeagueSnapshot | null>(null);
  const [ownedItems, setOwnedItems] = useState<string[]>([]);
  const [srsDueCount, setSrsDueCount] = useState(0);
  const [badgeToasts, setBadgeToasts] = useState<UnlockedBadge[]>([]);
  const [rewardToasts, setRewardToasts] = useState<RewardToastItem[]>([]);

  const prefsSyncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const progressSyncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingProgressRef = useRef<ChapterProgress | null>(null);
  const lastSessionSecondsRef = useRef<Map<string, number>>(new Map());
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const pushUnlockedBadges = useCallback((list: UnlockedBadge[] | undefined) => {
    if (!list || list.length === 0) return;
    setBadgeToasts((prev) => {
      const existing = new Set(prev.map((b) => `${b.badgeId}:${b.tier}`));
      const additions = list.filter((b) => !existing.has(`${b.badgeId}:${b.tier}`));
      return additions.length > 0 ? [...prev, ...additions] : prev;
    });
  }, []);

  const dismissBadgeToast = useCallback((key: string) => {
    setBadgeToasts((prev) => prev.filter((b) => `${b.badgeId}:${b.tier}` !== key));
  }, []);

  const dismissRewardToast = useCallback((id: string) => {
    setRewardToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshWallet = useCallback(async () => {
    const curSession = sessionRef.current;
    if (!curSession?.username) {
      setWallet(null);
      return;
    }
    try {
      const today = getLocalDayString();
      const res = await fetch(`/api/wallet?today=${encodeURIComponent(today)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.wallet) {
          setWallet(data.wallet);
        }
      }
    } catch {
      // ignore offline
    }
  }, []);

  const refreshSocialProfile = useCallback(async () => {
    const curSession = sessionRef.current;
    if (!curSession?.username) {
      setSocialProfile(null);
      setOwnedItems([]);
      return;
    }
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        if (data.profile) setSocialProfile(data.profile);
        if (Array.isArray(data.owned)) setOwnedItems(data.owned);
      }
    } catch {
      // ignore offline
    }
  }, []);

  const refreshLeagueSnapshot = useCallback(async () => {
    const curSession = sessionRef.current;
    if (!curSession?.username) {
      setLeagueSnapshot(null);
      return;
    }
    try {
      const res = await fetch("/api/leagues");
      if (res.ok) {
        const data = await res.json();
        if (data.league) {
          setLeagueSnapshot(data.league);
        }
      }
    } catch {
      // ignore offline
    }
  }, []);

  const ackLeagueResult = useCallback(async (weekStart: string) => {
    setLeagueSnapshot((prev) => (prev ? { ...prev, pendingResult: null } : prev));
    try {
      await fetch("/api/leagues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ack_result", weekStart }),
      });
    } catch {
      // ignore offline
    }
  }, []);

  const pushRewards = useCallback(
    (list: RewardGrant[] | undefined, opts?: { isMerge?: boolean }) => {
      if (!list || list.length === 0) return;
      if (list.some((r) => (r.gold || 0) > 0)) {
        refreshWallet();
      }
      if (list.some((r) => (r.xp || 0) > 0)) {
        refreshLeagueSnapshot();
      }

      const toastable = list.filter(
        (r) =>
          r.gold > 0 ||
          r.source === "chapter" ||
          r.source === "chapter_reread" ||
          r.source === "story" ||
          r.source === "daily_goal"
      );
      if (toastable.length === 0) return;

      const totalGold = toastable.reduce((acc, r) => acc + (r.gold || 0), 0);
      const totalXp = list.reduce((acc, r) => acc + (r.xp || 0), 0);
      if (totalGold <= 0 && totalXp <= 0) return;

      const summaryPt = opts?.isMerge
        ? "Recompensas pelo seu progresso sincronizado"
        : toastable.map((r) => r.labelPt).slice(0, 3).join(" · ");

      setRewardToasts((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          totalGold,
          totalXp,
          summaryPt,
        },
      ]);
    },
    [refreshLeagueSnapshot, refreshWallet]
  );

  const applyShopPurchase = useCallback((goldBalance: number, itemId: string) => {
    setWallet((prev) =>
      prev
        ? {
            ...prev,
            goldBalance,
          }
        : prev
    );
    setOwnedItems((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
  }, []);

  const applySocialProfile = useCallback((next: SocialProfile) => {
    setSocialProfile(next);
  }, []);

  const refreshTelemetry = useCallback(async () => {
    const today = getLocalDayString();
    const curSession = sessionRef.current;
    const curProfile = profileRef.current;

    if (curSession?.username) {
      try {
        const res = await fetch(`/api/telemetry?today=${encodeURIComponent(today)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.summary) {
            setTelemetrySummary(data.summary);
            return;
          }
        }
      } catch {
        // fallback below if offline
      }
    }

    const guestSummary = getGuestTelemetrySummary(
      curProfile.chapterProgress,
      Object.keys(curProfile.savedVocabulary).length
    );
    setTelemetrySummary(guestSummary);
  }, []);

  const refreshSrsDueCount = useCallback(async () => {
    const today = getLocalDayString();
    const curSession = sessionRef.current;
    const curProfile = profileRef.current;
    const newPerDay = curProfile.preferences.srsNewPerDay ?? 10;
    const reviewsPerDay = curProfile.preferences.srsReviewsPerDay ?? 100;

    if (curSession?.username) {
      try {
        const res = await fetch(
          `/api/srs/queue?today=${encodeURIComponent(today)}&newPerDay=${newPerDay}&reviewsPerDay=${reviewsPerDay}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.stats) {
            setSrsDueCount(data.stats.dueNow || 0);
            return;
          }
        }
      } catch {
        // fallback below
      }
    }

    const { stats } = getGuestSrsQueue(curProfile.savedVocabulary, newPerDay, reviewsPerDay);
    setSrsDueCount(stats.dueNow);
  }, []);

  // Hydrate from localStorage on mount and refresh from server cookie if active
  useEffect(() => {
    let active = true;
    let initialProfile = DEFAULT_PROFILE;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserProfileData;
        initialProfile = {
          ...DEFAULT_PROFILE,
          ...parsed,
          preferences: {
            ...DEFAULT_PREFERENCES,
            ...(parsed.preferences || {}),
          },
        };
        setProfile(initialProfile);
      }
      const rawSession = localStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const parsedSession = JSON.parse(rawSession) as {
          username?: string;
          needsPasswordUpgrade?: boolean;
        };
        if (parsedSession?.username) {
          const cleanSession: AuthSession = {
            username: parsedSession.username,
            needsPasswordUpgrade: Boolean(parsedSession.needsPasswordUpgrade),
          };
          setSession(cleanSession);
          sessionRef.current = cleanSession;
          localStorage.setItem(SESSION_KEY, JSON.stringify(cleanSession));
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      profileRef.current = initialProfile;
      setIsHydrated(true);
    }

    fetch("/api/auth")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.ok || !data.username || !data.profile) return;
        const serverSession: AuthSession = {
          username: data.username,
          needsPasswordUpgrade: sessionRef.current?.needsPasswordUpgrade,
        };
        const mergedPrefs = {
          ...DEFAULT_PREFERENCES,
          ...(data.profile.preferences || {}),
        };
        const serverProfile: UserProfileData = {
          ...data.profile,
          preferences: mergedPrefs,
        };
        setSession(serverSession);
        sessionRef.current = serverSession;
        setProfile(serverProfile);
        profileRef.current = serverProfile;
        try {
          localStorage.setItem(SESSION_KEY, JSON.stringify(serverSession));
          localStorage.setItem(STORAGE_KEY, JSON.stringify(serverProfile));
        } catch {
          // ignore storage quota error
        }
        setSyncStatus("synced");
      })
      .catch(() => {
        // ignore offline/network errors during initial hydration
      })
      .finally(() => {
        if (active) {
          refreshTelemetry();
          refreshSrsDueCount();
          refreshWallet();
          refreshSocialProfile();
          refreshLeagueSnapshot();
        }
      });

    return () => {
      active = false;
    };
  }, [refreshLeagueSnapshot, refreshSocialProfile, refreshSrsDueCount, refreshTelemetry, refreshWallet]);

  // Apply Dark Mode, Chinese Font attribute, and iOS/Safari theme-color meta tag
  useEffect(() => {
    if (!isHydrated) return;
    const root = document.documentElement;
    if (profile.preferences.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.setAttribute("data-zh-font", profile.preferences.zhFont);

    const themeColor = profile.preferences.darkMode ? "#040404" : "#ffffff";
    const existingMetas = document.querySelectorAll('meta[name="theme-color"]');
    if (existingMetas.length > 0) {
      existingMetas.forEach((meta, idx) => {
        if (idx === 0) {
          meta.removeAttribute("media");
          meta.setAttribute("content", themeColor);
        } else {
          meta.remove();
        }
      });
    } else {
      const meta = document.createElement("meta");
      meta.name = "theme-color";
      meta.content = themeColor;
      document.head.appendChild(meta);
    }
  }, [isHydrated, profile.preferences.darkMode, profile.preferences.zhFont]);

  const persistLocalProfile = useCallback((nextProfile: UserProfileData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
    } catch {
      // ignore storage quota error
    }
  }, []);

  const schedulePreferencesSync = useCallback(
    (nextProfile: UserProfileData, activeSession: AuthSession | null) => {
      persistLocalProfile(nextProfile);
      if (!activeSession?.username) return;

      if (prefsSyncTimeoutRef.current) {
        clearTimeout(prefsSyncTimeoutRef.current);
      }
      setSyncStatus("syncing");
      prefsSyncTimeoutRef.current = setTimeout(async () => {
        try {
          const res = await fetch("/api/preferences", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ preferences: nextProfile.preferences }),
          });
          setSyncStatus(res.ok ? "synced" : "error");
        } catch {
          setSyncStatus("error");
        }
      }, 800);
    },
    [persistLocalProfile]
  );

  const scheduleProgressSync = useCallback(
    (
      nextProfile: UserProfileData,
      progressItem: ChapterProgress,
      activeSession: AuthSession | null,
      immediate = false
    ) => {
      persistLocalProfile(nextProfile);
      if (!activeSession?.username) return;

      pendingProgressRef.current = progressItem;
      if (progressSyncTimeoutRef.current) {
        clearTimeout(progressSyncTimeoutRef.current);
      }
      setSyncStatus("syncing");
      progressSyncTimeoutRef.current = setTimeout(
        async () => {
          const payload = pendingProgressRef.current;
          pendingProgressRef.current = null;
          if (!payload) return;
          try {
            const res = await fetch("/api/progress", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ progress: payload }),
            });
            setSyncStatus(res.ok ? "synced" : "error");
          } catch {
            setSyncStatus("error");
          }
        },
        immediate ? 300 : 4000
      );
    },
    [persistLocalProfile]
  );

  const recordEvent = useCallback(
    async (type: UserEventType, payload: Record<string, unknown> = {}) => {
      const event = {
        clientEventId: crypto.randomUUID(),
        type,
        payload,
        occurredAt: new Date().toISOString(),
        clientDay: getLocalDayString(),
      };

      const curSession = sessionRef.current;
      const curProfile = profileRef.current;

      if (curSession?.username) {
        try {
          const res = await fetch("/api/telemetry", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ kind: "event", event }),
          });
          if (res.ok) {
            const data = await res.json();
            pushUnlockedBadges(data.newlyUnlocked);
            pushRewards(data.rewards);
            // Eventos leves (clique em palavra / troca de fonte) não alteram contadores
            // do resumo no Header — evita disparar GET /api/telemetry (17 queries) a cada clique.
            if (
              type !== "etymology_inspected" &&
              type !== "font_changed"
            ) {
              refreshTelemetry();
            }
            return;
          }
        } catch {
          // fallback to guest store
        }
      }

      const unlocked = recordGuestEvent(
        event,
        curProfile.chapterProgress,
        Object.keys(curProfile.savedVocabulary).length
      );
      pushUnlockedBadges(unlocked);
      if (type !== "etymology_inspected" && type !== "font_changed") {
        refreshTelemetry();
      }
    },
    [pushRewards, pushUnlockedBadges, refreshTelemetry]
  );

  const recordReadingSession = useCallback(
    async (readingSession: ReadingSessionInput, useBeacon = false) => {
      const curSession = sessionRef.current;
      const curProfile = profileRef.current;

      if (curSession?.username) {
        const bodyStr = JSON.stringify({ kind: "session", session: readingSession });
        if (useBeacon && typeof navigator !== "undefined" && "sendBeacon" in navigator) {
          const blob = new Blob([bodyStr], { type: "application/json" });
          navigator.sendBeacon("/api/telemetry", blob);
          return;
        }
        try {
          const res = await fetch("/api/telemetry", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: bodyStr,
          });
          if (res.ok) {
            const data = await res.json();
            pushUnlockedBadges(data.newlyUnlocked);
            pushRewards(data.rewards);
            // Só refaz GET /api/telemetry (17 queries) quando houve conquista/recompensa;
            // no heartbeat rotineiro de 60s, atualiza o anel diário otimisticamente pelo delta exato.
            const prevSent = lastSessionSecondsRef.current.get(readingSession.id) || 0;
            const deltaSec = Math.max(0, Math.round(readingSession.activeSeconds || 0) - prevSent);
            lastSessionSecondsRef.current.set(readingSession.id, Math.max(prevSent, Math.round(readingSession.activeSeconds || 0)));

            if (
              (data.newlyUnlocked && data.newlyUnlocked.length > 0) ||
              (data.rewards && data.rewards.length > 0)
            ) {
              refreshTelemetry();
            } else if (deltaSec > 0) {
              setTelemetrySummary((prev) =>
                prev
                  ? {
                      ...prev,
                      todaySeconds: prev.todaySeconds + deltaSec,
                      weekSeconds: prev.weekSeconds + deltaSec,
                      totalSeconds: prev.totalSeconds + deltaSec,
                    }
                  : prev
              );
            }
            return;
          }
        } catch {
          // fallback below
        }
      }

      const unlocked = recordGuestSession(
        readingSession,
        curProfile.chapterProgress,
        Object.keys(curProfile.savedVocabulary).length
      );
      pushUnlockedBadges(unlocked);
      refreshTelemetry();
    },
    [pushRewards, pushUnlockedBadges, refreshTelemetry]
  );

  const updatePreferences = useCallback(
    (patch: Partial<ReaderPreferences>) => {
      setProfile((prev) => {
        const next: UserProfileData = {
          ...prev,
          preferences: { ...prev.preferences, ...patch },
          updatedAt: new Date().toISOString(),
        };
        schedulePreferencesSync(next, session);
        return next;
      });
      if (patch.zhFont) {
        recordEvent("font_changed", { font: patch.zhFont });
      }
    },
    [recordEvent, schedulePreferencesSync, session]
  );

  const updateChapterProgress = useCallback(
    (progress: Omit<ChapterProgress, "updatedAt">) => {
      const key = `${progress.storySlug}:${progress.chapterId}`;
      const wasCompletedBefore = Boolean(profileRef.current.chapterProgress[key]?.completed);
      const becameCompleted = !wasCompletedBefore && Boolean(progress.completed);

      setProfile((prev) => {
        const existing = prev.chapterProgress[key];
        const wasCompleted = Boolean(existing?.completed);
        const nowCompleted = progress.completed || wasCompleted;
        const nowIso = new Date().toISOString();
        const updatedItem: ChapterProgress = {
          ...existing,
          ...progress,
          completed: nowCompleted,
          updatedAt: nowIso,
        };
        const next: UserProfileData = {
          ...prev,
          chapterProgress: {
            ...prev.chapterProgress,
            [key]: updatedItem,
          },
          updatedAt: nowIso,
        };
        profileRef.current = next;
        scheduleProgressSync(next, updatedItem, session, becameCompleted);
        return next;
      });

      if (becameCompleted) {
        recordEvent("chapter_completed", {
          storySlug: progress.storySlug,
          chapterId: progress.chapterId,
        });
      }
    },
    [recordEvent, scheduleProgressSync, session]
  );

  const toggleVocabularyItem = useCallback(
    (item: Omit<SavedVocabularyItem, "addedAt">) => {
      const currentlySaved = Boolean(profileRef.current.savedVocabulary[item.hanzi]);
      const nowIso = new Date().toISOString();
      const fullItem: SavedVocabularyItem = {
        ...item,
        addedAt: nowIso,
      };

      setProfile((prev) => {
        const nextVocab = { ...prev.savedVocabulary };
        if (nextVocab[item.hanzi]) {
          delete nextVocab[item.hanzi];
        } else {
          nextVocab[item.hanzi] = fullItem;
        }
        const next: UserProfileData = {
          ...prev,
          savedVocabulary: nextVocab,
          updatedAt: nowIso,
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      const curSession = sessionRef.current;
      if (curSession?.username) {
        if (currentlySaved) {
          fetch(`/api/vocabulary?hanzi=${encodeURIComponent(item.hanzi)}`, {
            method: "DELETE",
          })
            .then(() => {
              refreshTelemetry();
              refreshSrsDueCount();
            })
            .catch(() => {});
        } else {
          fetch("/api/vocabulary", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              item: fullItem,
              clientDay: getLocalDayString(),
              clientEventId: crypto.randomUUID(),
            }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
              if (data?.newlyUnlocked) pushUnlockedBadges(data.newlyUnlocked);
              if (data?.rewards) pushRewards(data.rewards);
              refreshTelemetry();
              refreshSrsDueCount();
            })
            .catch(() => {});
        }
      } else {
        if (!currentlySaved) {
          ensureGuestCardForWord(fullItem);
          recordEvent("word_saved", {
            hanzi: item.hanzi,
            hskLevel: item.hskLevel,
            storySlug: item.storySlug,
          });
        }
        refreshTelemetry();
        refreshSrsDueCount();
      }
    },
    [pushRewards, pushUnlockedBadges, refreshSrsDueCount, refreshTelemetry, recordEvent]
  );

  const isWordSaved = useCallback(
    (hanzi: string) => Boolean(profile.savedVocabulary[hanzi]),
    [profile.savedVocabulary]
  );

  const loginOrRegister = useCallback(
    async (
      action: "login" | "register",
      username: string,
      password: string,
      passwordConfirm?: string
    ): Promise<AuthActionResult> => {
      setSyncStatus("syncing");
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            username,
            password,
            passwordConfirm,
            profile,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setSyncStatus("error");
          return {
            ok: false,
            error: data.error || "Falha na autenticação.",
            errors: Array.isArray(data.errors) ? data.errors : undefined,
            retryAfterSeconds:
              typeof data.retryAfterSeconds === "number"
                ? data.retryAfterSeconds
                : undefined,
          };
        }

        const newSession: AuthSession = {
          username: data.username,
          needsPasswordUpgrade: Boolean(data.needsPasswordUpgrade),
        };
        setSession(newSession);
        sessionRef.current = newSession;
        localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
        setProfile(data.profile);
        profileRef.current = data.profile;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.profile));

        // Merge guest telemetry, cards, and pending reviews idempotently
        const guest = loadGuestStore();
        if (
          guest.sessions.length > 0 ||
          guest.events.length > 0 ||
          Object.keys(guest.cards).length > 0 ||
          guest.pendingReviews.length > 0
        ) {
          try {
            const mergeRes = await fetch("/api/merge", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                sessions: guest.sessions,
                events: guest.events,
                cards: Object.values(guest.cards),
                pendingReviews: guest.pendingReviews,
                today: getLocalDayString(),
              }),
            });
            if (mergeRes.ok) {
              const mergeData = await mergeRes.json();
              pushUnlockedBadges(mergeData.newlyUnlocked);
              pushRewards(mergeData.rewards, { isMerge: true });
              clearGuestLearningQueues();
            }
          } catch {
            // ignore non-fatal merge error; pendingReviews remain queued
          }
        }

        setSyncStatus("synced");
        refreshTelemetry();
        refreshSrsDueCount();
        refreshWallet();
        refreshSocialProfile();
        refreshLeagueSnapshot();
        return {
          ok: true,
          needsPasswordUpgrade: Boolean(data.needsPasswordUpgrade),
        };
      } catch {
        setSyncStatus("error");
        return { ok: false, error: "Erro de conexão ao autenticar." };
      }
    },
    [profile, pushRewards, pushUnlockedBadges, refreshLeagueSnapshot, refreshSocialProfile, refreshSrsDueCount, refreshTelemetry, refreshWallet]
  );

  const changePassword = useCallback(
    async (
      currentPassword: string,
      newPassword: string,
      newPasswordConfirm: string
    ): Promise<AuthActionResult> => {
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "change-password",
            currentPassword,
            newPassword,
            newPasswordConfirm,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            ok: false,
            error: data.error || "Não foi possível alterar a senha.",
            errors: Array.isArray(data.errors) ? data.errors : undefined,
            retryAfterSeconds:
              typeof data.retryAfterSeconds === "number"
                ? data.retryAfterSeconds
                : undefined,
          };
        }

        if (sessionRef.current) {
          const updatedSession: AuthSession = {
            ...sessionRef.current,
            needsPasswordUpgrade: false,
          };
          setSession(updatedSession);
          sessionRef.current = updatedSession;
          localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
        }

        return { ok: true };
      } catch {
        return { ok: false, error: "Erro de conexão ao alterar a senha." };
      }
    },
    []
  );

  const logout = useCallback(() => {
    setSession(null);
    sessionRef.current = null;
    localStorage.removeItem(SESSION_KEY);
    setWallet(null);
    setSocialProfile(null);
    setLeagueSnapshot(null);
    setOwnedItems([]);
    setRewardToasts([]);
    setProfile((prev) => {
      const next = { ...prev, username: undefined };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    setSyncStatus("idle");
    fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    })
      .finally(() => {
        refreshTelemetry();
        refreshSrsDueCount();
      })
      .catch(() => {
        // ignore network error on logout
      });
  }, [refreshSrsDueCount, refreshTelemetry]);

  return (
    <UserContext.Provider
      value={{
        profile,
        isHydrated,
        syncStatus,
        needsPasswordUpgrade: Boolean(session?.needsPasswordUpgrade),
        telemetrySummary,
        wallet,
        socialProfile,
        leagueSnapshot,
        ownedItems,
        srsDueCount,
        badgeToasts,
        rewardToasts,
        dismissBadgeToast,
        dismissRewardToast,
        pushUnlockedBadges,
        pushRewards,
        refreshTelemetry,
        refreshWallet,
        refreshSocialProfile,
        refreshLeagueSnapshot,
        ackLeagueResult,
        refreshSrsDueCount,
        applyShopPurchase,
        applySocialProfile,
        recordEvent,
        recordReadingSession,
        updatePreferences,
        updateChapterProgress,
        toggleVocabularyItem,
        isWordSaved,
        loginOrRegister,
        changePassword,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return ctx;
}
