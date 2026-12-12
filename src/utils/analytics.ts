import { getTodayKey } from './storage';

const BASE = 'https://abacus.jasoncameron.dev';
const localPreview = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const NS = 'quanneng-starpath-v1';

const KEY_INSTALLED = 'qn_analytics_installed_v1';
const KEY_DAU_DATE = 'qn_analytics_dau_date_v1';

async function hit(key: string): Promise<number | null> {
  if (localPreview) return 0;
  try {
    const res = await fetch(`${BASE}/hit/${NS}/${key}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.value === 'number' ? data.value : null;
  } catch {
    return null;
  }
}

async function get(key: string): Promise<number> {
  if (localPreview) return 0;
  try {
    const res = await fetch(`${BASE}/get/${NS}/${key}`, { cache: 'no-store' });
    if (!res.ok) return 0;
    const data = await res.json();
    return typeof data.value === 'number' ? data.value : 0;
  } catch {
    return 0;
  }
}

function getTodayDauKey(): string {
  return `dau_${getTodayKey().replace(/-/g, '_')}`;
}

/** Call once on app startup to anonymously record unique device install & daily active user */
export function trackAppLaunch(): void {
  if (localPreview) return;
  try {
    if (!localStorage.getItem(KEY_INSTALLED)) {
      localStorage.setItem(KEY_INSTALLED, '1');
      void hit('installs');
    }
    const today = getTodayKey();
    if (localStorage.getItem(KEY_DAU_DATE) !== today) {
      localStorage.setItem(KEY_DAU_DATE, today);
      void hit(getTodayDauKey());
    }
  } catch {
    // Ignore storage errors
  }
}

export function trackQuestionAnswered(): void {
  void hit('total_answers');
}

export function trackExtractionSuccess(): void {
  void hit('total_extractions');
}

export interface GlobalStats {
  installs: number;
  todayDau: number;
  totalAnswers: number;
  totalExtractions: number;
  todayDate: string;
}

export async function fetchGlobalStats(): Promise<GlobalStats> {
  const todayDate = getTodayKey();
  const [installs, todayDau, totalAnswers, totalExtractions] = await Promise.all([
    get('installs'),
    get(getTodayDauKey()),
    get('total_answers'),
    get('total_extractions')
  ]);
  return { installs, todayDau, totalAnswers, totalExtractions, todayDate };
}
