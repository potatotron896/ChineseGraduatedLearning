export type Vec3 = { x: number; y: number; z: number };
export type Rect = { minX: number; maxX: number; minZ: number; maxZ: number };
export type MinigameFormat = "survival" | "escape" | "mystery";
export type MinigameSaveMode = "none" | "save-room";
export type MinigameRank = "S" | "A" | "B" | "C";

export type GamePhase =
  | "intro"
  | "exploring"
  | "hiding"
  | "reading"
  | "dialogue"
  | "puzzle"
  | "inventory"
  | "map"
  | "door-transition"
  | "paused"
  | "dead"
  | "victory";

export type RoomTheme = "police_station" | "old_apartment" | "hospital" | "bookstore";

export type WeaponId = "knife" | "pistol" | "shotgun";
export type UpgradeKind = "laser_sight" | "tactical_flashlight" | "extended_mag";

export type PropPreset =
  | "desk"
  | "cabinet"
  | "locker"
  | "crate"
  | "radio_table"
  | "generator"
  | "counter"
  | "pillar"
  | "chair_fallen"
  | "monitor_desk"
  | "shelf"
  | "server_rack"
  | "vending_machine"
  | "poster_board";

export type EnemyArchetype = "infected_walker" | "crawler" | "robot_stalker" | "alien_lurker";

export type ItemCategory =
  | "key"
  | "ammo"
  | "shotgun_ammo"
  | "heal"
  | "battery"
  | "weapon"
  | "upgrade"
  | "quest";

export interface HidingSpotDef {
  peekPos: Vec3;
  peekYaw: number;
  maxYawOffsetDeg?: number; // default 25
}

export interface RoomProp {
  id: string;
  preset: PropPreset;
  pos: Vec3; // center X, Z; bottom Y (usually 0)
  size: { w: number; h: number; d: number };
  yaw?: number;
  label?: string; // optional sign text on prop
  hidingSpot?: HidingSpotDef;
  modelUrl?: string;
}

export interface RoomSign {
  id: string;
  text: string; // native language text
  tokens: string[]; // segmented words for LanguageAdapter
  pos: Vec3;
  yaw: number; // facing direction in radians
  width?: number;
  height?: number;
  style?: "exit" | "warning" | "room" | "note";
}

export interface RoomDoor {
  id: string;
  toRoomId: string;
  toSpawn: { x: number; z: number; yaw: number };
  pos: Vec3; // center on wall
  yaw: number;
  label?: string; // sign above/beside door (native language)
  labelTokens?: string[];
  lockedByItemId?: string;
  lockedByPuzzleId?: string;
  lockedByFlag?: string;
  lockedHintPt?: string;
  isExitGoal?: boolean;
}

export type FloorSurfaceMaterial = "wood" | "tile" | "concrete" | "asphalt" | "carpet" | "metal" | "water";

export interface CameraDef {
  id: string;
  pos: Vec3;
  target: Vec3;
  fov: number;
  zone: Rect;
  // 2.5D Pre-Rendered Backdrop Pipeline (RE2 / RE1 Remake style)
  backdropUrl?: string;
  backdropAltUrl?: string;
  ambientCharacterTint?: string;
  characterLightDir?: Vec3;
}

export interface RoomDef {
  id: string;
  namePt: string;
  nameNative: string;
  theme: RoomTheme;
  environment?: "indoor" | "outdoor";
  floorMaterial?: FloorSurfaceMaterial;
  size: { w: number; d: number; h: number };
  props: RoomProp[];
  signs: RoomSign[];
  doors: RoomDoor[];
  cameras: CameraDef[];
  lighting: {
    ambient: number;
    fogDensity: number;
    fogColor?: string;
    accentColor?: string;
    flickerLight?: boolean;
  };
  weather?: "rain" | "none";
  isSaveRoom?: boolean;
  savePointPos?: Vec3;
  storageBoxPos?: Vec3;
}

export interface ItemDef {
  id: string;
  category: ItemCategory;
  nameNative: string;
  nameTokens: string[];
  namePt: string;
  descriptionPt: string;
  roomId: string;
  pos: Vec3;
  quantity?: number; // e.g., ammo count (6) or heal amount (50)
  weaponId?: WeaponId;
  upgradeKind?: UpgradeKind;
  modelUrl?: string;
}

export interface DocumentDef {
  id: string;
  titleNative: string;
  titlePt: string;
  roomId: string;
  pos: Vec3;
  lines: Array<{
    text: string;
    tokens: string[];
    translationPt: string;
  }>;
  isSecret?: boolean;
  setsFlag?: string;
}

export interface RadioDef {
  id: string;
  titlePt: string;
  roomId: string;
  pos: Vec3;
  lines: Array<{
    text: string;
    tokens: string[];
    translationPt: string;
    audioUrl?: string;
  }>;
  setsFlag?: string;
}

export interface DialogueChoice {
  id: string;
  text: string;
  tokens: string[];
  nextNodeId: string | null;
  requiresFlag?: string;
  setsFlag?: string;
  grantsItemId?: string;
  wrongAnswerPenalty?: {
    sound?: "static" | "knock" | "alarm";
    batteryLoss?: number;
  };
}

export interface DialogueNode {
  id: string;
  speakerId: string;
  speakerName: string;
  portraitStyle?: "radio" | "silhouette" | "none";
  text: string;
  tokens: string[];
  translationPt: string;
  audioUrl?: string;
  nextNodeId?: string | null;
  setsFlag?: string;
  choices?: DialogueChoice[];
}

export interface DialogueDef {
  id: string;
  trigger: "interact" | "room_enter" | "flag";
  triggerTargetId?: string;
  roomId: string;
  pos?: Vec3;
  once?: boolean;
  startNodeId: string;
  nodes: DialogueNode[];
}

export interface PuzzleDef {
  id: string;
  type: "glyph-panel" | "choose-door" | "sequence";
  roomId: string;
  pos: Vec3;
  titlePt: string;
  promptNative: string;
  promptTokens: string[];
  options: Array<{
    id: string;
    labelNative: string;
    tokens: string[];
    sublabelPt?: string;
  }>;
  solutionIds: string[]; // 1 id for choose-door, N ordered ids for glyph-panel/sequence
  requiredClueIds: string[]; // documents/radios/dialogues that reveal the answer
  unlocksDoorId?: string;
  setsFlag?: string;
}

export interface EnemyDef {
  id: string;
  archetype: EnemyArchetype;
  roomId: string;
  spawn: Vec3;
  patrolPoints?: Vec3[];
  hp?: number; // overrides archetype default
  speed?: number;
  damage?: number;
  tint?: number;
  modelUrl?: string;
}

export interface MinigameEpisode {
  schemaVersion: number;
  episodeVersion: number;
  id: string;
  slug: string;
  storySlug: string;
  language: string; // "zh", "ja", ...
  level: number; // HSK level
  estimatedMinutes: number;
  playerModelUrl?: string;
  titlePt: string;
  titleNative: string;
  subtitlePt: string;
  mysteryQuestionPt: string;
  revelationPt: string;
  format: MinigameFormat;
  saveMode: MinigameSaveMode;
  goal: {
    type: "escape" | "restore-power" | "retrieve-item" | "follow-instructions" | "solve-mystery";
    descriptionPt: string;
  };
  startRoomId: string;
  startSpawn: { x: number; z: number; yaw: number };
  startingAmmo: number;
  startingWeapon: boolean;
  targetTimeSeconds: number;
  rooms: RoomDef[];
  items: ItemDef[];
  documents: DocumentDef[];
  radios: RadioDef[];
  dialogues?: DialogueDef[];
  puzzles: PuzzleDef[];
  enemies: EnemyDef[];
  rewards: {
    coins: number;
    achievementId?: string;
  };
}

export interface GameSaveState {
  saveVersion: number;
  episodeId: string;
  episodeVersion: number;
  language: string;
  savedAt: string;
  player: {
    roomId: string;
    x: number;
    z: number;
    yaw: number;
    hp: number;
    maxHp: number;
    ammo: number;
    shotgunAmmo?: number;
    battery: number;
    hasWeapon: boolean;
    equippedWeapon?: WeaponId;
    unlockedWeapons?: WeaponId[];
    upgrades?: UpgradeKind[];
  };
  inventory: Array<{ itemId: string; quantity: number }>;
  storageBox?: Array<{ itemId: string; quantity: number }>;
  worldFlags: {
    collectedItems: string[];
    unlockedDoors: string[];
    solvedPuzzles: string[];
    defeatedEnemies: string[];
    readFiles: string[];
    heardRadios: string[];
    dialogueFlags?: Record<string, string | boolean>;
    customVars: Record<string, string | number | boolean>;
  };
  stats: {
    elapsedSeconds: number;
    hintsUsed: number;
    deaths: number;
    shotsFired: number;
    damageTaken: number;
    saveCount: number;
  };
}

export interface MinigameCompletion {
  episodeId: string;
  language: string;
  bestRank: MinigameRank;
  bestTimeSeconds: number;
  fewestHints: number;
  completedCount: number;
  rewardsClaimed: boolean;
  lastCompletedAt: string;
}

export interface PlayerMinigameProfile {
  profileVersion: number;
  episodesCompleted: number;
  zeroDeathStreak: number;
  totalDeaths: number;
  avgHintsPerEpisode: number;
  difficultyMode: "adaptive" | "easy" | "normal" | "hard";
  difficultyTier: 1 | 2 | 3 | 4 | 5;
  updatedAt: string;
}

export interface GameTextToken {
  surface: string;
  phonetic?: string;
  meaningPt: string;
  level?: number;
  audioUrl?: string;
  compoundLogicPt?: string;
  components?: Array<{
    char: string;
    pinyin?: string;
    meaningPt: string;
    formationPt?: string;
  }>;
}

export interface LanguageAdapter {
  code: string;
  lookup(word: string): GameTextToken | null;
  resolveTokens(tokens: string[]): GameTextToken[];
}

export const ARCHETYPE_DEFAULTS: Record<
  EnemyArchetype,
  { hp: number; speed: number; damage: number; radius: number; height: number }
> = {
  infected_walker: { hp: 60, speed: 1.15, damage: 22, radius: 0.36, height: 1.72 },
  crawler: { hp: 35, speed: 1.85, damage: 16, radius: 0.34, height: 0.65 },
  robot_stalker: { hp: 85, speed: 1.05, damage: 26, radius: 0.38, height: 1.82 },
  alien_lurker: { hp: 50, speed: 1.6, damage: 20, radius: 0.34, height: 1.65 },
};

export const PISTOL_DAMAGE = 20;
export const SHOTGUN_DAMAGE = 48;
export const KNIFE_DAMAGE = 14;
export const HEAL_AMOUNT = 50;

export const WEAPON_SPECS: Record<
  WeaponId,
  {
    namePt: string;
    damage: number;
    range: number;
    coneRad: number;
    cooldown: number;
    knockback: number;
    usesAmmo: "none" | "pistol" | "shotgun";
  }
> = {
  knife: {
    namePt: "Faca Tática",
    damage: KNIFE_DAMAGE,
    range: 1.65,
    coneRad: 0.9,
    cooldown: 0.42,
    knockback: 0.35,
    usesAmmo: "none",
  },
  pistol: {
    namePt: "Pistola 9mm",
    damage: PISTOL_DAMAGE,
    range: 9.0,
    coneRad: 0.55,
    cooldown: 0.42,
    knockback: 0.28,
    usesAmmo: "pistol",
  },
  shotgun: {
    namePt: "Escopeta 12G",
    damage: SHOTGUN_DAMAGE,
    range: 6.2,
    coneRad: 0.78,
    cooldown: 0.85,
    knockback: 1.15,
    usesAmmo: "shotgun",
  },
};

