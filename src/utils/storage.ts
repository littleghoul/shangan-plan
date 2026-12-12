import { OperatorStarLevel, PlayerProfile } from '../types';

const STORAGE_KEY = 'shangan_plan_profile_v2';

export const DEFAULT_OPERATOR_STARS: Record<string, OperatorStarLevel> = {
  'op-01': 1,
  'op-02': 1,
  'op-03': 1,
  'op-04': 1,
  'op-05': 1,
  'op-06': 1
};

export const DEFAULT_PROFILE: PlayerProfile = {
  callsign: '特遣指挥官',
  hafuCoins: 420,
  xp: 20,
  level: 1,
  streakDays: 1,
  todayMerit: 0,
  totalAnswered: 0,
  totalCorrect: 0,
  totalExtractions: 0,
  totalMias: 0,
  bankStats: {},
  wrongIds: [],
  favoriteIds: [],
  unlockedOperators: ['op-01', 'op-02'],
  selectedOperatorId: 'op-01',
  stash: [],
  supplies: {
    plate: 1,
    safebox: 0,
    stim: 1,
    radar: 1
  },
  redeemedCodes: [],
  dailyGoal: 30,
  examTarget: '2027 国家公务员考试',
  examDate: '',
  soundEnabled: true,
  voiceEnabled: true,
  largeText: false,
  reducedMotion: false,
  lastCheckInDate: '',
  todayAnswered: 0,
  todayMaxCombo: 0,
  todayExtracted: 0,
  claimedQuestsDate: '',
  claimedQuestIds: [],
  // Phase 1: Tactical Airdrop & Progression defaults
  airdropKeys: 0,
  starVouchers: 0,
  airdropPityCount: 0,
  airdropTotalPulls: 0,
  firstRaidKeyGranted: false,
  lastAirdropResult: null,
  operatorChips: 0,
  operatorStars: { ...DEFAULT_OPERATOR_STARS },
  unlockedSkins: [],
  equippedSkins: {},
  unlockedCollectibles: [],
  showcasedCollectibleId: null,
  unlockedTitles: [],
  equippedTitleId: null,
  unlockedFrames: [],
  equippedFrameId: null
};

export function normalizeProfile(parsed: Partial<PlayerProfile> | null | undefined): PlayerProfile {
  const src = parsed || {};
  const mergedStars: Record<string, OperatorStarLevel> = { ...DEFAULT_OPERATOR_STARS };
  if (src.operatorStars && typeof src.operatorStars === 'object') {
    for (const [opId, val] of Object.entries(src.operatorStars)) {
      if (val === 1 || val === 2 || val === 3) {
        mergedStars[opId] = val;
      }
    }
  }

  return {
    ...DEFAULT_PROFILE,
    ...src,
    largeText: src.largeText === true,
    reducedMotion: src.reducedMotion === true,
    ...(src.claimedQuestsDate !== getTodayKey() ? {
      todayAnswered: 0, todayMerit: 0, todayMaxCombo: 0, todayExtracted: 0
    } : {}),
    supplies: { ...DEFAULT_PROFILE.supplies, ...(src.supplies || {}) },
    bankStats: { ...(src.bankStats || {}) },
    wrongIds: Array.isArray(src.wrongIds) ? src.wrongIds : [],
    favoriteIds: Array.isArray(src.favoriteIds) ? src.favoriteIds : [],
    unlockedOperators: Array.isArray(src.unlockedOperators) ? src.unlockedOperators : [...DEFAULT_PROFILE.unlockedOperators],
    stash: Array.isArray(src.stash) ? src.stash : [],
    redeemedCodes: Array.isArray(src.redeemedCodes) ? src.redeemedCodes : [],
    claimedQuestIds: src.claimedQuestsDate === getTodayKey() && Array.isArray(src.claimedQuestIds) ? src.claimedQuestIds : [],
    airdropKeys: typeof src.airdropKeys === 'number' && src.airdropKeys >= 0 ? Math.floor(src.airdropKeys) : 0,
    starVouchers: typeof src.starVouchers === 'number' && src.starVouchers >= 0 ? Math.floor(src.starVouchers) : 0,
    airdropPityCount:
      typeof src.airdropPityCount === 'number' && src.airdropPityCount >= 0
        ? Math.min(29, Math.floor(src.airdropPityCount))
        : 0,
    airdropTotalPulls:
      typeof src.airdropTotalPulls === 'number' && src.airdropTotalPulls >= 0 ? Math.floor(src.airdropTotalPulls) : 0,
    firstRaidKeyGranted: Boolean(src.firstRaidKeyGranted),
    lastAirdropResult: src.lastAirdropResult ?? null,
    operatorChips: typeof src.operatorChips === 'number' && src.operatorChips >= 0 ? Math.floor(src.operatorChips) : 0,
    operatorStars: mergedStars,
    unlockedSkins: Array.isArray(src.unlockedSkins) ? src.unlockedSkins : [],
    equippedSkins: src.equippedSkins && typeof src.equippedSkins === 'object' ? { ...src.equippedSkins } : {},
    unlockedCollectibles: Array.isArray(src.unlockedCollectibles) ? src.unlockedCollectibles : [],
    showcasedCollectibleId: typeof src.showcasedCollectibleId === 'string' ? src.showcasedCollectibleId : null,
    unlockedTitles: Array.isArray(src.unlockedTitles) ? src.unlockedTitles : [],
    equippedTitleId: typeof src.equippedTitleId === 'string' ? src.equippedTitleId : null,
    unlockedFrames: Array.isArray(src.unlockedFrames) ? src.unlockedFrames : [],
    equippedFrameId: typeof src.equippedFrameId === 'string' ? src.equippedFrameId : null
  };
}

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalizeProfile(null);
    const parsed = JSON.parse(raw);
    return normalizeProfile(parsed);
  } catch {
    return normalizeProfile(null);
  }
}

export function saveProfile(profile: PlayerProfile): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function addXpAndLevel(profile: PlayerProfile, gainXp: number): { xp: number; level: number } {
  let xp = profile.xp + gainXp;
  let level = profile.level;
  while (xp >= 100) {
    xp -= 100;
    level += 1;
  }
  return { xp, level };
}
