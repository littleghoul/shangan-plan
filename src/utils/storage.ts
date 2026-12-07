import { PlayerProfile } from '../types';

const STORAGE_KEY = 'shangan_plan_profile_v2';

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
  examDate: '2026-11-29',
  soundEnabled: true,
  voiceEnabled: true,
  lastCheckInDate: '',
  todayAnswered: 0,
  todayMaxCombo: 0,
  todayExtracted: 0,
  claimedQuestsDate: '',
  claimedQuestIds: []
};

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      supplies: { ...DEFAULT_PROFILE.supplies, ...(parsed.supplies || {}) },
      bankStats: { ...(parsed.bankStats || {}) }
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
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
