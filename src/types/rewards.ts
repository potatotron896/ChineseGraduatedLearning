export type GoldSource =
  | "chapter"
  | "chapter_quiz"
  | "story"
  | "badge"
  | "daily_goal"
  | "streak"
  | "reviews"
  | "purchase"
  | "backfill"
  | "league";

export type XpSource =
  | "chapter"
  | "chapter_quiz"
  | "chapter_reread"
  | "story"
  | "reading_time"
  | "reviews"
  | "daily_goal";

export interface RewardGrant {
  source: GoldSource | "reading_time" | "chapter_reread";
  refKey: string;
  gold: number;
  xp: number;
  labelPt: string;
}

export interface PendingChapterReward {
  storySlug: string;
  chapterId: string;
  secondsRead: number;
  secondsRequired: number;
  potentialGold: number;
  potentialXp: number;
}

export interface LedgerEntry {
  id: number;
  amount: number;
  source: GoldSource;
  refKey: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  labelPt: string;
}

export interface WalletSummary {
  goldBalance: number;
  goldLifetime: number;
  weekXp: number;
  totalXp: number;
  recent: LedgerEntry[];
}

export type ShopSlot =
  | "frame"
  | "title"
  | "nameColor"
  | "background"
  | "seal"
  | "readerTheme";

export type ShopRarity = "free" | "common" | "rare" | "epic" | "legendary";

export interface ShopItemRequirement {
  badge?: { badgeId: string; tier: number };
  highestLeague?: number;
}

export interface ShopItem {
  id: string;
  slot: ShopSlot;
  namePt: string;
  nameZh?: string;
  descriptionPt: string;
  rarity: ShopRarity;
  price: number;
  requiresBadge?: { badgeId: string; tier: number };
  requires?: ShopItemRequirement;
  style: Record<string, string>;
}

export type EquippedCosmetics = Partial<Record<ShopSlot, string>>;

export interface SocialProfile {
  username: string;
  displayName: string | null;
  countryCode: string | null;
  isPublic: boolean;
  calmMode: boolean;
  avatarHanzi: string;
  equipped: EquippedCosmetics;
  updatedAt: string;
}

export type LeagueTier = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type LeagueOutcome = "promoted" | "stayed" | "demoted";

export interface LeagueDefinition {
  id: LeagueTier;
  hanzi: string;
  namePt: string;
  descriptionPt: string;
  accentColor: string;
  badgeClass: string;
}

export interface LeagueMemberEntry {
  rank: number;
  displayName: string;
  countryCode: string | null;
  avatarHanzi: string;
  equipped: EquippedCosmetics;
  isPublic: boolean;
  xp: number;
  lastXpAt: string;
  isMe: boolean;
  zone: "promote" | "safe" | "demote";
}

export interface LeagueResultEntry {
  weekStart: string;
  groupId: number;
  tier: LeagueTier;
  rank: number;
  xp: number;
  outcome: LeagueOutcome;
  goldReward: number;
}

export interface LeagueSnapshot {
  weekStart: string;
  endsAt: string;
  tier: LeagueTier;
  highestTier: LeagueTier;
  calmMode: boolean;
  inGroup: boolean;
  groupId: number | null;
  groupSize: number;
  myRank: number | null;
  myXp: number;
  xpToPromote: number | null;
  members: LeagueMemberEntry[];
  pendingResult: LeagueResultEntry | null;
  history: LeagueResultEntry[];
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  countryCode: string | null;
  avatarHanzi: string;
  equipped: EquippedCosmetics;
  xp: number;
  highestLeague?: LeagueTier;
  isMe: boolean;
}

export interface CountryCupEntry {
  rank: number;
  countryCode: string;
  activeReaders: number;
  avgXp: number;
  totalXp: number;
}
