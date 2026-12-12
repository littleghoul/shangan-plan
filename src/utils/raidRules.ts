import type { BankManifestItem, PlayerProfile, Question } from '../types';

export type AnswerRecord = {
  questionId: string;
  bankId: string;
  correct: boolean;
  choice: string;
};

export function weakestBank(stats: PlayerProfile['bankStats'], available: Set<string>) {
  return Object.entries(stats)
    .filter(([id, s]) => available.has(id) && s.answered >= 5)
    .sort(([, a], [, b]) => a.correct / a.answered - b.correct / b.answered || b.answered - a.answered)[0]?.[0];
}

export function createDeck(questions: Question[], mode: string, profile: PlayerProfile, rng = Math.random) {
  const missed = new Set(profile.wrongIds);
  const pool = questions.filter(q => mode === 'all' || mode === 'focus' ||
    (mode === 'wrong' ? missed.has(q.id) : q.bankId === mode));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (mode !== 'focus') return pool;
  // Reserve two spots for review. Fill the rest with the weakest practiced bank, then mixed questions.
  const weak = weakestBank(profile.bankStats, new Set(pool.map(q => q.bankId)));
  const review = pool.filter(q => missed.has(q.id)).slice(0, 2);
  const fresh = pool.filter(q => !missed.has(q.id));
  return [...new Set([...review, ...fresh.filter(q => q.bankId === weak), ...fresh, ...pool])].slice(0, 5);
}

export function waveInfo(index: number, length: number, waveSize: number) {
  const start = index - index % waveSize;
  const size = Math.min(waveSize, length - start);
  const position = index - start + 1;
  return { size, position, checkpoint: position === size, boss: position === waveSize, last: index + 1 === length };
}

export function raidRewards(correct: number, extracted: boolean, coins: number, extraCoins: number, extraXp: number) {
  return {
    bonusCoins: coins + (extracted ? extraCoins : 0),
    xpGained: correct * 12 + (extracted ? 25 + extraXp : 0)
  };
}

export function usableQuestion(q: Question) {
  return !!q && typeof q.id === 'string' && !!q.id && typeof q.question === 'string' && !!q.question.trim() &&
    !!q.A && !!q.B && /^[ABCD]$/.test(q.answer) && !!q[q.answer as 'A'|'B'|'C'|'D'] &&
    typeof q.explanation === 'string';
}

export async function loadBanks(signal: AbortSignal) {
  async function get<T>(url: string): Promise<T> {
    const res = await fetch(url, { signal });
    if (!res.ok) throw Error(String(res.status));
    return res.json();
  }
  const manifest = await get<BankManifestItem[]>('./banks/index.json');
  const results = await Promise.allSettled(manifest.map(async bank => {
    const list = await get<Question[]>(bank.file.replace(/^\//, './'));
    if (!Array.isArray(list) || !list.length || !list.every(q => usableQuestion(q) && q.bankId === bank.id))
      throw Error(bank.name);
    return { bank: { ...bank, count: list.length }, list };
  }));
  const banks: BankManifestItem[] = [], questions: Question[] = [], failed: string[] = [];
  results.forEach((res, i) => {
    if (res.status === 'fulfilled') {
      banks.push(res.value.bank);
      questions.push(...res.value.list);
    } else failed.push(manifest[i].name);
  });
  if (!questions.length) throw Error('题库不可用');
  return { banks, questions, failed };
}
