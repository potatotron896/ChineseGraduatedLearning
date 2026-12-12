import type {
  GameSaveState,
  MinigameCompletion,
  MinigameEpisode,
  MinigameRank,
  PlayerMinigameProfile,
} from "@/types/minigame";

const COMPLETIONS_KEY = "wendu:minigame:completions";
const PROFILE_KEY = "wendu:minigame:profile";
const saveKey = (episodeId: string) => `wendu:minigame:save:${episodeId}`;

const RANK_ORDER: Record<MinigameRank, number> = { S: 4, A: 3, B: 2, C: 1 };

export function computeRank(params: {
  deaths: number;
  hintsUsed: number;
  damageTaken: number;
  elapsedSeconds: number;
  targetTimeSeconds: number;
}): MinigameRank {
  const { deaths, hintsUsed, damageTaken, elapsedSeconds, targetTimeSeconds } = params;
  if (deaths === 0 && hintsUsed <= 2 && damageTaken < 30 && elapsedSeconds <= targetTimeSeconds) {
    return "S";
  }
  if (deaths === 0 && hintsUsed <= 6) {
    return "A";
  }
  if (deaths <= 1 && hintsUsed <= 12) {
    return "B";
  }
  return "C";
}

export function getDifficultyMultipliers(profile: PlayerMinigameProfile): {
  ammoMult: number;
  enemySpeedMult: number;
  enemyDamageMult: number;
  batteryDrainMult: number;
  effectiveTier: 1 | 2 | 3 | 4 | 5;
} {
  let tier: 1 | 2 | 3 | 4 | 5 = profile.difficultyTier;
  if (profile.difficultyMode === "easy") tier = 1;
  else if (profile.difficultyMode === "normal") tier = 2;
  else if (profile.difficultyMode === "hard") tier = 4;

  if (tier === 1) {
    return { ammoMult: 1.25, enemySpeedMult: 0.85, enemyDamageMult: 0.85, batteryDrainMult: 0.85, effectiveTier: 1 };
  }
  if (tier <= 3) {
    return { ammoMult: 1.0, enemySpeedMult: 1.0, enemyDamageMult: 1.0, batteryDrainMult: 1.0, effectiveTier: tier };
  }
  return {
    ammoMult: 0.85,
    enemySpeedMult: tier === 5 ? 1.15 : 1.1,
    enemyDamageMult: tier === 5 ? 1.15 : 1.1,
    batteryDrainMult: 1.15,
    effectiveTier: tier,
  };
}

export function defaultProfile(): PlayerMinigameProfile {
  return {
    profileVersion: 1,
    episodesCompleted: 0,
    zeroDeathStreak: 0,
    totalDeaths: 0,
    avgHintsPerEpisode: 0,
    difficultyMode: "adaptive",
    difficultyTier: 2,
    updatedAt: new Date().toISOString(),
  };
}

export function loadPlayerMinigameProfile(): PlayerMinigameProfile {
  if (typeof window === "undefined") return defaultProfile();
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return defaultProfile();
    const parsed = JSON.parse(raw) as Partial<PlayerMinigameProfile>;
    return { ...defaultProfile(), ...parsed };
  } catch {
    return defaultProfile();
  }
}

export function savePlayerMinigameProfile(profile: PlayerMinigameProfile): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...profile, updatedAt: new Date().toISOString() }));
  } catch {
    // ignore storage quota
  }
}

export function updateProfileAfterRun(params: {
  deaths: number;
  hintsUsed: number;
  rank: MinigameRank;
}): PlayerMinigameProfile {
  const prev = loadPlayerMinigameProfile();
  const episodesCompleted = prev.episodesCompleted + 1;
  const zeroDeathStreak = params.deaths === 0 ? prev.zeroDeathStreak + 1 : 0;
  const totalDeaths = prev.totalDeaths + params.deaths;
  const avgHintsPerEpisode =
    (prev.avgHintsPerEpisode * prev.episodesCompleted + params.hintsUsed) / episodesCompleted;

  let tier = prev.difficultyTier;
  if (params.deaths === 0 && (params.rank === "S" || params.rank === "A") && zeroDeathStreak >= 2) {
    tier = Math.min(5, tier + 1) as 1 | 2 | 3 | 4 | 5;
  } else if (params.deaths >= 2) {
    tier = Math.max(1, tier - 1) as 1 | 2 | 3 | 4 | 5;
  }

  const next: PlayerMinigameProfile = {
    ...prev,
    episodesCompleted,
    zeroDeathStreak,
    totalDeaths,
    avgHintsPerEpisode: Math.round(avgHintsPerEpisode * 10) / 10,
    difficultyTier: tier,
    updatedAt: new Date().toISOString(),
  };
  savePlayerMinigameProfile(next);
  return next;
}

export function loadAllCompletions(): Record<string, MinigameCompletion> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(COMPLETIONS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, MinigameCompletion>) : {};
  } catch {
    return {};
  }
}

export function recordEpisodeCompletion(params: {
  episodeId: string;
  language: string;
  rank: MinigameRank;
  elapsedSeconds: number;
  hintsUsed: number;
}): { completion: MinigameCompletion; firstTimeReward: boolean } {
  const all = loadAllCompletions();
  const prev = all[params.episodeId];
  const firstTimeReward = !prev?.rewardsClaimed;
  const bestRank =
    prev && RANK_ORDER[prev.bestRank] > RANK_ORDER[params.rank] ? prev.bestRank : params.rank;

  const completion: MinigameCompletion = {
    episodeId: params.episodeId,
    language: params.language,
    bestRank,
    bestTimeSeconds: prev ? Math.min(prev.bestTimeSeconds, params.elapsedSeconds) : params.elapsedSeconds,
    fewestHints: prev ? Math.min(prev.fewestHints, params.hintsUsed) : params.hintsUsed,
    completedCount: (prev?.completedCount ?? 0) + 1,
    rewardsClaimed: true,
    lastCompletedAt: new Date().toISOString(),
  };

  all[params.episodeId] = completion;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(all));
    } catch {
      // ignore
    }
  }
  return { completion, firstTimeReward };
}

export function migrateSave(raw: GameSaveState, episode: MinigameEpisode): { save: GameSaveState; relocated: boolean } {
  const roomExists = episode.rooms.some((r) => r.id === raw.player.roomId);
  const migrated: GameSaveState = {
    ...raw,
    saveVersion: 1,
    worldFlags: {
      collectedItems: raw.worldFlags?.collectedItems ?? [],
      unlockedDoors: raw.worldFlags?.unlockedDoors ?? [],
      solvedPuzzles: raw.worldFlags?.solvedPuzzles ?? [],
      defeatedEnemies: raw.worldFlags?.defeatedEnemies ?? [],
      readFiles: raw.worldFlags?.readFiles ?? [],
      heardRadios: raw.worldFlags?.heardRadios ?? [],
      dialogueFlags: raw.worldFlags?.dialogueFlags ?? {},
      customVars: raw.worldFlags?.customVars ?? {},
    },
    storageBox: raw.storageBox ?? [],
    player: roomExists
      ? raw.player
      : {
          ...raw.player,
          roomId: episode.startRoomId,
          x: episode.startSpawn.x,
          z: episode.startSpawn.z,
          yaw: episode.startSpawn.yaw,
        },
  };
  return { save: migrated, relocated: !roomExists };
}

export function loadEpisodeSave(episode: MinigameEpisode): { save: GameSaveState; relocated: boolean } | null {
  if (typeof window === "undefined" || episode.saveMode === "none") return null;
  try {
    const raw = localStorage.getItem(saveKey(episode.id));
    if (!raw) return null;
    return migrateSave(JSON.parse(raw) as GameSaveState, episode);
  } catch {
    return null;
  }
}

export function persistEpisodeSave(save: GameSaveState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(saveKey(save.episodeId), JSON.stringify(save));
  } catch {
    // ignore
  }
}

export function clearEpisodeSave(episodeId: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(saveKey(episodeId));
  } catch {
    // ignore
  }
}

export async function syncEpisodeSaveToServer(save: GameSaveState): Promise<void> {
  try {
    await fetch("/api/minigames/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ save }),
    });
  } catch {
    // offline / guest fallback
  }
}

export async function fetchEpisodeSave(
  episode: MinigameEpisode
): Promise<{ save: GameSaveState; relocated: boolean } | null> {
  if (episode.saveMode === "none") return null;
  const local = loadEpisodeSave(episode);
  try {
    const res = await fetch(`/api/minigames/save?episodeId=${encodeURIComponent(episode.id)}`);
    if (!res.ok) return local;
    const data = (await res.json()) as { save?: GameSaveState | null };
    if (!data?.save) return local;
    const remote = migrateSave(data.save, episode);
    if (!local) return remote;
    const localTime = Date.parse(local.save.savedAt || "") || 0;
    const remoteTime = Date.parse(remote.save.savedAt || "") || 0;
    return remoteTime >= localTime ? remote : local;
  } catch {
    return local;
  }
}

export function deleteEpisodeSaveEverywhere(episodeId: string): void {
  clearEpisodeSave(episodeId);
  if (typeof window === "undefined") return;
  void fetch(`/api/minigames/save?episodeId=${encodeURIComponent(episodeId)}`, {
    method: "DELETE",
  }).catch(() => {});
}

