import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outFile = path.join(rootDir, '.tmp-airdrop-test-bundle.mjs');

await build({
  entryPoints: [
    path.join(rootDir, 'src/utils/airdropEngine.ts'),
    path.join(rootDir, 'src/utils/storage.ts'),
    path.join(rootDir, 'src/data/airdropConfig.ts')
  ],
  outdir: path.join(rootDir, '.tmp-test-out'),
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  logLevel: 'silent'
});

const engine = await import(pathToFileURL(path.join(rootDir, '.tmp-test-out/utils/airdropEngine.js')).href);
const storage = await import(pathToFileURL(path.join(rootDir, '.tmp-test-out/utils/storage.js')).href);
const config = await import(pathToFileURL(path.join(rootDir, '.tmp-test-out/data/airdropConfig.js')).href);

const {
  executeAirdropPull,
  exchangeAirdropItem,
  upgradeOperatorStar,
  getOperatorStarBonuses,
  isGoldOrHigher,
  isPurpleOrHigher
} = engine;
const { DEFAULT_PROFILE, normalizeProfile } = storage;
const { AIRDROP_POOL_CONFIG } = config;

function makeProfile(overrides = {}) {
  return normalizeProfile({ ...DEFAULT_PROFILE, ...overrides });
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Config weights sum to 100%
test('Pool item weights sum to 100%', () => {
  const sum = AIRDROP_POOL_CONFIG.items.reduce((s, i) => s + i.weight, 0);
  assert.equal(Math.round(sum * 100) / 100, 100);
});

// 2. Insufficient balance leaves state unchanged
test('Insufficient balance leaves profile unchanged', () => {
  const p = makeProfile({ hafuCoins: 50, airdropKeys: 0, airdropPityCount: 7 });
  const r1 = executeAirdropPull(p, 'single');
  assert.equal(r1.ok, false);
  assert.deepEqual(r1.nextProfile, p);

  const p2 = makeProfile({ hafuCoins: 899, airdropKeys: 5, airdropPityCount: 12 });
  const r10 = executeAirdropPull(p2, 'ten');
  assert.equal(r10.ok, false);
  assert.deepEqual(r10.nextProfile, p2);
});

// 3. Single pull uses free key first before coins
test('Single pull consumes airdrop key before coins', () => {
  const p = makeProfile({ hafuCoins: 420, airdropKeys: 1 });
  const res = executeAirdropPull(p, 'single', () => 0.99);
  assert.equal(res.ok, true);
  assert.equal(res.batch.costType, 'key');
  assert.equal(res.nextProfile.airdropKeys, 0);
  assert.equal(res.nextProfile.hafuCoins, 420);
  assert.equal(res.nextProfile.airdropTotalPulls, 1);
});

// 4. Single pull crossing 30th pull boundary guarantees gold+ and resets pity
test('Single pull at pity 29 guarantees gold/red and resets pity to 0', () => {
  const p = makeProfile({ hafuCoins: 100, airdropPityCount: 29 });
  const res = executeAirdropPull(p, 'single', () => 0.99); // Even worst roll hits gold+ pity
  assert.equal(res.ok, true);
  assert.equal(isGoldOrHigher(res.batch.results[0].rarity), true);
  assert.equal(res.batch.results[0].pityTriggered, 'gold');
  assert.equal(res.nextProfile.airdropPityCount, 0);
});

// 5. 10-pull crossing 30th pull boundary continues counting remaining pulls
test('10-pull crossing 30th pull resets on hit and counts remaining pulls', () => {
  const p = makeProfile({ hafuCoins: 900, airdropPityCount: 25 });
  // rng = 0.99 always picks rare (voucher_pack_10) unless pity forces gold+
  const res = executeAirdropPull(p, 'ten', () => 0.99);
  assert.equal(res.ok, true);
  // Pulls 0..3 -> pity 26,27,28,29; Pull 4 (5th pull) -> gold+ pity -> resets to 0; Pulls 5..9 -> 5 non-gold pulls -> pity = 5
  assert.equal(isGoldOrHigher(res.batch.results[4].rarity), true);
  assert.equal(res.batch.results[4].pityTriggered, 'gold');
  assert.equal(res.nextProfile.airdropPityCount, 5);
  assert.equal(res.batch.pityAfter, 5);
});

// 6. 10-pull early gold/red resets pity and counts remaining pulls
test('10-pull early red on pull #3 resets pity and counts remaining 7 pulls', () => {
  const p = makeProfile({ hafuCoins: 900, airdropPityCount: 10 });
  let call = 0;
  // Pull 0,1 -> rare (0.99); Pull 2 -> red skin (0.001); Pulls 3..9 -> rare (0.99)
  const rng = () => {
    const c = call++;
    return c === 2 ? 0.001 : 0.99;
  };
  const res = executeAirdropPull(p, 'ten', rng);
  assert.equal(res.ok, true);
  assert.equal(res.batch.results[2].rarity, 'red');
  assert.equal(res.batch.results[2].itemId, 'skin_yanyu_nightflight');
  assert.equal(res.batch.results[2].isNew, true);
  assert.equal(res.nextProfile.airdropPityCount, 7);
});

// 7. 10-pull pull #10 simultaneous purple+ & gold+ pity -> gold+ takes precedence
test('10-pull pull #10 simultaneous purple+ and gold+ pity uses gold+', () => {
  const p = makeProfile({ hafuCoins: 900, airdropPityCount: 20 });
  // Pulls 0..8 all rare (pity 21..29, no purple+); Pull 9 triggers BOTH 10-pull purple+ and 30-pull gold+
  const res = executeAirdropPull(p, 'ten', () => 0.99);
  assert.equal(res.ok, true);
  const tenth = res.batch.results[9];
  assert.equal(tenth.pityTriggered, 'gold');
  assert.equal(isGoldOrHigher(tenth.rarity), true);
  assert.equal(res.nextProfile.airdropPityCount, 0);
});

// 8. 10-pull without gold+ pity guarantees purple+ on 10th pull
test('10-pull without purple+ triggers purple+ pity on 10th pull', () => {
  const p = makeProfile({ hafuCoins: 900, airdropPityCount: 0 });
  const res = executeAirdropPull(p, 'ten', () => 0.99);
  assert.equal(res.ok, true);
  const tenth = res.batch.results[9];
  assert.equal(tenth.pityTriggered, 'purple');
  assert.equal(isPurpleOrHigher(tenth.rarity), true);
});

// 9. Duplicate skin & collectible convert to vouchers
test('Duplicate skin converts to +120 vouchers', () => {
  const p = makeProfile({
    hafuCoins: 100,
    unlockedSkins: ['skin_yanyu_nightflight'],
    starVouchers: 50
  });
  const res = executeAirdropPull(p, 'single', () => 0.001); // hits skin_yanyu_nightflight (weight 1.0)
  assert.equal(res.ok, true);
  assert.equal(res.batch.results[0].itemId, 'skin_yanyu_nightflight');
  assert.equal(res.batch.results[0].isNew, false);
  assert.equal(res.batch.results[0].convertedVouchers, 120);
  assert.equal(res.batch.results[0].conversionReason, 'duplicate');
  assert.equal(res.nextProfile.starVouchers, 170);
});

// 10. All 6 operators max star (3★) converts drawn chips to vouchers
test('All 6 operators at 3★ auto-converts drawn chips to vouchers', () => {
  const p = makeProfile({
    hafuCoins: 100,
    operatorChips: 5,
    starVouchers: 10,
    operatorStars: {
      'op-01': 3,
      'op-02': 3,
      'op-03': 3,
      'op-04': 3,
      'op-05': 3,
      'op-06': 3
    }
  });
  // chip_pack_1 sits in weight 32..78 -> rng 0.5 hits chip_pack_1 (qty 1 -> +12 vouchers)
  const res = executeAirdropPull(p, 'single', () => 0.5);
  assert.equal(res.ok, true);
  assert.equal(res.batch.results[0].kind, 'chip');
  assert.equal(res.batch.results[0].convertedVouchers, 12);
  assert.equal(res.batch.results[0].conversionReason, 'max_stars');
  assert.equal(res.nextProfile.operatorChips, 5);
  assert.equal(res.nextProfile.starVouchers, 22);
});

// 11. Voucher exchange & operator star upgrade
test('Voucher exchange unlocks skin and operator star upgrade updates combat params', () => {
  const p = makeProfile({ starVouchers: 300, operatorChips: 12 });
  const ex = exchangeAirdropItem(p, 'skin_yanyu_nightflight');
  assert.equal(ex.ok, true);
  assert.equal(ex.nextProfile.starVouchers, 0);
  assert.equal(ex.nextProfile.unlockedSkins.includes('skin_yanyu_nightflight'), true);

  const u2 = upgradeOperatorStar(ex.nextProfile, 'op-01');
  assert.equal(u2.ok, true);
  assert.equal(u2.newStar, 2);
  assert.equal(u2.nextProfile.operatorChips, 8);
  assert.equal(getOperatorStarBonuses('op-01', 2).yanyuCoinBonusMult, 1.3);

  const u3 = upgradeOperatorStar(u2.nextProfile, 'op-01');
  assert.equal(u3.ok, true);
  assert.equal(u3.newStar, 3);
  assert.equal(u3.nextProfile.operatorChips, 0);
  assert.equal(getOperatorStarBonuses('op-01', 3).skillChargeNeed, 2);
});

// 12. Legacy save migration & JSON round-trip
test('Legacy save migrates safely and new fields survive JSON round-trip', () => {
  const legacy = {
    callsign: '老指挥官',
    hafuCoins: 1580,
    unlockedOperators: ['op-01', 'op-02', 'op-03'],
    stash: [{ id: 'l1', name: '旧藏品', rarity: 'gold', value: 200, tag: '旧', desc: '测试' }],
    wrongIds: ['q-101']
  };
  const migrated = normalizeProfile(legacy);
  assert.equal(migrated.hafuCoins, 1580);
  assert.equal(migrated.callsign, '老指挥官');
  assert.equal(migrated.stash.length, 1);
  assert.equal(migrated.airdropPityCount, 0);
  assert.equal(migrated.operatorStars['op-01'], 1);

  const updated = {
    ...migrated,
    starVouchers: 145,
    airdropPityCount: 18,
    unlockedSkins: ['skin_yanyu_nightflight'],
    equippedSkins: { 'op-01': 'skin_yanyu_nightflight' },
    unlockedCollectibles: ['col_gold_pen'],
    showcasedCollectibleId: 'col_gold_pen',
    unlockedTitles: ['title_night_navigator'],
    equippedTitleId: 'title_night_navigator',
    unlockedFrames: ['frame_nightflight'],
    equippedFrameId: 'frame_nightflight'
  };
  const roundTrip = normalizeProfile(JSON.parse(JSON.stringify(updated)));
  assert.equal(roundTrip.starVouchers, 145);
  assert.equal(roundTrip.airdropPityCount, 18);
  assert.equal(roundTrip.equippedSkins['op-01'], 'skin_yanyu_nightflight');
  assert.equal(roundTrip.showcasedCollectibleId, 'col_gold_pen');
  assert.equal(roundTrip.equippedTitleId, 'title_night_navigator');
  assert.equal(roundTrip.equippedFrameId, 'frame_nightflight');
});

console.log(`\nALL ${passed} TESTS PASSED!`);
