export interface Question {
  id: string;
  bankId: string;
  bankName: string;
  question: string;
  A: string;
  B: string;
  C: string;
  D: string;
  answer: 'A' | 'B' | 'C' | 'D' | string;
  explanation: string;
  sourceNum?: number;
}

export interface BankManifestItem {
  id: string;
  name: string;
  shortName: string;
  operatorId: string;
  count: number;
  file: string;
}

export type Rarity = 'common' | 'rare' | 'epic' | 'gold' | 'red';

export interface LootItem {
  id: string;
  instanceId?: string;
  name: string;
  rarity: Rarity;
  value: number;
  tag: string;
  desc: string;
  image?: string;
}

export interface Operator {
  id: string;
  code: string;
  name: string;
  role: string;
  specialty: string;
  bankIds: string[];
  quote: string;
  passiveTitle: string;
  passiveDesc: string;
  skillTitle: string;
  skillDesc: string;
  skillType: 'eliminate2' | 'freezeTime' | 'showHint' | 'skipSafe' | 'healArmor' | 'doubleLoot';
  unlockCost: number;
  image: string;
  accent: string;
}

export interface ZoneMap {
  id: string;
  name: string;
  enName: string;
  difficulty: '常规' | '机密' | '绝密';
  waveSize: number;
  timePerQuestion: number;
  baseArmor: number;
  rewardMultiplier: number;
  redDropBonus: number;
  entryFee: number;
  desc: string;
  image: string;
}

export interface SupplyItem {
  id: string;
  name: string;
  cost: number;
  desc: string;
  effect: 'extraArmor' | 'extraSafeSlot' | 'fullCharge' | 'radarHint';
}

export interface BankStat {
  answered: number;
  correct: number;
}

export type AirdropItemKind = 'skin' | 'collectible' | 'frame' | 'title' | 'chip' | 'voucher';

export type OperatorStarLevel = 1 | 2 | 3;

export interface AirdropPullRecord {
  itemId: string;
  name: string;
  kind: AirdropItemKind;
  rarity: Rarity;
  quantity: number;
  image: string;
  isNew: boolean;
  convertedVouchers: number;
  conversionReason?: 'duplicate' | 'max_stars';
  pityTriggered?: 'gold' | 'purple';
}

export interface AirdropPullBatch {
  id: string;
  poolId: string;
  mode: 'single' | 'ten';
  timestamp: number;
  costType: 'coins' | 'key';
  costAmount: number;
  results: AirdropPullRecord[];
  pityAfter: number;
}

export interface PlayerProfile {
  callsign: string;
  hafuCoins: number;
  xp: number;
  level: number;
  streakDays: number;
  todayMerit: number;
  totalAnswered: number;
  totalCorrect: number;
  totalExtractions: number;
  totalMias: number;
  bankStats: Record<string, BankStat>;
  wrongIds: string[];
  favoriteIds: string[];
  unlockedOperators: string[];
  selectedOperatorId: string;
  stash: LootItem[];
  supplies: Record<string, number>;
  redeemedCodes: string[];
  dailyGoal: number;
  examTarget: string;
  examDate: string;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  lastCheckInDate: string;
  todayAnswered: number;
  todayMaxCombo: number;
  todayExtracted: number;
  claimedQuestsDate: string;
  claimedQuestIds: string[];
  // Phase 1: Tactical Airdrop & Progression
  airdropKeys: number;
  starVouchers: number;
  airdropPityCount: number;
  airdropTotalPulls: number;
  firstRaidKeyGranted: boolean;
  lastAirdropResult: AirdropPullBatch | null;
  operatorChips: number;
  operatorStars: Record<string, OperatorStarLevel>;
  unlockedSkins: string[];
  equippedSkins: Record<string, string>;
  unlockedCollectibles: string[];
  showcasedCollectibleId: string | null;
  unlockedTitles: string[];
  equippedTitleId: string | null;
  unlockedFrames: string[];
  equippedFrameId: string | null;
}

export type NavTab = 'lobby' | 'deploy' | 'operators' | 'stash' | 'vault';
