import {
  AIRDROP_POOL_CONFIG,
  AirdropPoolItem,
  OPERATOR_STAR_CONFIG,
  OperatorStarTierConfig,
  getAirdropItemById
} from '../data/airdropConfig';
import { OPERATORS } from '../data/gameData';
import {
  AirdropPullBatch,
  AirdropPullRecord,
  Operator,
  OperatorStarLevel,
  PlayerProfile,
  Rarity
} from '../types';

const RARITY_RANK: Record<Rarity, number> = {
  common: 0,
  rare: 1,
  epic: 2,
  gold: 3,
  red: 4
};

export function isGoldOrHigher(rarity: Rarity): boolean {
  return RARITY_RANK[rarity] >= RARITY_RANK.gold;
}

export function isPurpleOrHigher(rarity: Rarity): boolean {
  return RARITY_RANK[rarity] >= RARITY_RANK.epic;
}

export function getOperatorStarLevel(profile: PlayerProfile, operatorId: string): OperatorStarLevel {
  const star = profile.operatorStars?.[operatorId];
  if (star === 2 || star === 3) return star;
  return 1;
}

export function areAllOperatorsMaxStar(profile: PlayerProfile): boolean {
  return OPERATORS.every((op) => getOperatorStarLevel(profile, op.id) >= AIRDROP_POOL_CONFIG.maxOperatorStar);
}

export function getOperatorStarBonuses(operatorId: string, star: OperatorStarLevel): OperatorStarTierConfig {
  const opMap = OPERATOR_STAR_CONFIG[operatorId] || OPERATOR_STAR_CONFIG['op-01'];
  return opMap[star] || opMap[1];
}

export function getEffectiveOperatorImage(operator: Operator, profile?: PlayerProfile): string {
  if (!profile) return operator.image;
  const equippedSkinId = profile.equippedSkins?.[operator.id];
  if (!equippedSkinId) return operator.image;
  if (!profile.unlockedSkins.includes(equippedSkinId)) return operator.image;
  const skin = getAirdropItemById(equippedSkinId);
  if (skin && skin.kind === 'skin' && skin.operatorId === operator.id) {
    return skin.image;
  }
  return operator.image;
}

export function getEquippedFrameImage(profile?: PlayerProfile): string | null {
  if (!profile?.equippedFrameId) return null;
  if (!profile.unlockedFrames.includes(profile.equippedFrameId)) return null;
  const frame = getAirdropItemById(profile.equippedFrameId);
  return frame && frame.kind === 'frame' ? frame.image : null;
}

export function getEquippedTitleItem(profile?: PlayerProfile): AirdropPoolItem | null {
  if (!profile?.equippedTitleId) return null;
  if (!profile.unlockedTitles.includes(profile.equippedTitleId)) return null;
  const title = getAirdropItemById(profile.equippedTitleId);
  return title && title.kind === 'title' ? title : null;
}

export function getShowcasedCollectible(profile?: PlayerProfile): AirdropPoolItem | null {
  if (!profile?.showcasedCollectibleId) return null;
  if (!profile.unlockedCollectibles.includes(profile.showcasedCollectibleId)) return null;
  const col = getAirdropItemById(profile.showcasedCollectibleId);
  return col && col.kind === 'collectible' ? col : null;
}

function pickWeightedItem(items: AirdropPoolItem[], rng: () => number): AirdropPoolItem {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  let cursor = rng() * totalWeight;
  for (const item of items) {
    cursor -= item.weight;
    if (cursor <= 0) return item;
  }
  return items[items.length - 1];
}

export interface PullExecutionResult {
  ok: boolean;
  error?: string;
  nextProfile: PlayerProfile;
  batch?: AirdropPullBatch;
}

/**
 * Atomic, pure tactical airdrop pull settlement.
 * Handles currency/key check, sequential pull-by-pull pity (30-pull gold+ & 10-pull purple+),
 * duplicate conversion, all-max-star chip conversion, and lastAirdropResult recording.
 */
export function executeAirdropPull(
  profile: PlayerProfile,
  mode: 'single' | 'ten',
  rng: () => number = Math.random
): PullExecutionResult {
  const pullCount = mode === 'ten' ? 10 : 1;
  let costType: 'coins' | 'key' = 'coins';
  let costAmount = mode === 'ten' ? AIRDROP_POOL_CONFIG.tenCost : AIRDROP_POOL_CONFIG.singleCost;

  if (mode === 'single' && profile.airdropKeys >= 1) {
    costType = 'key';
    costAmount = 1;
  } else if (profile.hafuCoins < costAmount) {
    return {
      ok: false,
      error: `小星币不足，需要 ${costAmount} 小星币`,
      nextProfile: profile
    };
  }

  let nextCoins = profile.hafuCoins - (costType === 'coins' ? costAmount : 0);
  let nextKeys = profile.airdropKeys - (costType === 'key' ? costAmount : 0);
  let nextVouchers = profile.starVouchers;
  let nextChips = profile.operatorChips;
  let pity = profile.airdropPityCount;
  const unlockedSkins = new Set(profile.unlockedSkins);
  const unlockedCollectibles = new Set(profile.unlockedCollectibles);
  const unlockedTitles = new Set(profile.unlockedTitles);
  const unlockedFrames = new Set(profile.unlockedFrames);
  let showcasedCollectibleId = profile.showcasedCollectibleId;
  const allMaxStars = areAllOperatorsMaxStar(profile);

  const goldPlusPool = AIRDROP_POOL_CONFIG.items.filter((i) => isGoldOrHigher(i.rarity));
  const purplePlusPool = AIRDROP_POOL_CONFIG.items.filter((i) => isPurpleOrHigher(i.rarity));

  const results: AirdropPullRecord[] = [];
  let hasPurpleOrHigherInTen = false;

  for (let idx = 0; idx < pullCount; idx++) {
    const isGoldPity = pity >= AIRDROP_POOL_CONFIG.goldPityThreshold - 1;
    const isLastOfTen = mode === 'ten' && idx === 9;
    const isPurplePity = isLastOfTen && !hasPurpleOrHigherInTen;

    let chosen: AirdropPoolItem;
    let pityTriggered: 'gold' | 'purple' | undefined;

    // If pull #10 triggers both 30-pull gold+ pity AND 10-pull purple+ pity, higher rarity (gold+) takes precedence
    if (isGoldPity) {
      chosen = pickWeightedItem(goldPlusPool, rng);
      pityTriggered = 'gold';
    } else if (isPurplePity) {
      chosen = pickWeightedItem(purplePlusPool, rng);
      pityTriggered = 'purple';
    } else {
      chosen = pickWeightedItem(AIRDROP_POOL_CONFIG.items, rng);
    }

    // Update sequential pity counters
    if (isGoldOrHigher(chosen.rarity)) {
      pity = 0;
    } else {
      pity += 1;
    }

    if (isPurpleOrHigher(chosen.rarity)) {
      hasPurpleOrHigherInTen = true;
    }

    // Resolve grant / duplicate conversion
    let isNew = false;
    let convertedVouchers = 0;
    let conversionReason: 'duplicate' | 'max_stars' | undefined;

    if (chosen.kind === 'skin') {
      if (unlockedSkins.has(chosen.id)) {
        convertedVouchers = chosen.duplicateVouchers ?? 120;
        nextVouchers += convertedVouchers;
        conversionReason = 'duplicate';
      } else {
        unlockedSkins.add(chosen.id);
        isNew = true;
      }
    } else if (chosen.kind === 'collectible') {
      if (unlockedCollectibles.has(chosen.id)) {
        convertedVouchers = chosen.duplicateVouchers ?? 80;
        nextVouchers += convertedVouchers;
        conversionReason = 'duplicate';
      } else {
        unlockedCollectibles.add(chosen.id);
        if (!showcasedCollectibleId) {
          showcasedCollectibleId = chosen.id;
        }
        isNew = true;
      }
    } else if (chosen.kind === 'title') {
      if (unlockedTitles.has(chosen.id)) {
        convertedVouchers = chosen.duplicateVouchers ?? 35;
        nextVouchers += convertedVouchers;
        conversionReason = 'duplicate';
      } else {
        unlockedTitles.add(chosen.id);
        isNew = true;
      }
    } else if (chosen.kind === 'frame') {
      if (unlockedFrames.has(chosen.id)) {
        convertedVouchers = chosen.duplicateVouchers ?? 35;
        nextVouchers += convertedVouchers;
        conversionReason = 'duplicate';
      } else {
        unlockedFrames.add(chosen.id);
        isNew = true;
      }
    } else if (chosen.kind === 'chip') {
      if (allMaxStars) {
        convertedVouchers = chosen.quantity * AIRDROP_POOL_CONFIG.maxStarChipToVoucherRate;
        nextVouchers += convertedVouchers;
        conversionReason = 'max_stars';
      } else {
        nextChips += chosen.quantity;
      }
    } else if (chosen.kind === 'voucher') {
      nextVouchers += chosen.quantity;
    }

    results.push({
      itemId: chosen.id,
      name: chosen.name,
      kind: chosen.kind,
      rarity: chosen.rarity,
      quantity: chosen.quantity,
      image: chosen.image,
      isNew,
      convertedVouchers,
      conversionReason,
      pityTriggered
    });
  }

  const batch: AirdropPullBatch = {
    id: `pull-${Date.now()}-${Math.floor(rng() * 100000)}`,
    poolId: AIRDROP_POOL_CONFIG.id,
    mode,
    timestamp: Date.now(),
    costType,
    costAmount,
    results,
    pityAfter: pity
  };

  const nextProfile: PlayerProfile = {
    ...profile,
    hafuCoins: nextCoins,
    airdropKeys: nextKeys,
    starVouchers: nextVouchers,
    operatorChips: nextChips,
    airdropPityCount: pity,
    airdropTotalPulls: profile.airdropTotalPulls + pullCount,
    lastAirdropResult: batch,
    unlockedSkins: Array.from(unlockedSkins),
    unlockedCollectibles: Array.from(unlockedCollectibles),
    showcasedCollectibleId,
    unlockedTitles: Array.from(unlockedTitles),
    unlockedFrames: Array.from(unlockedFrames)
  };

  return {
    ok: true,
    nextProfile,
    batch
  };
}

export function isAirdropItemOwned(profile: PlayerProfile, item: AirdropPoolItem): boolean {
  if (item.kind === 'skin') return profile.unlockedSkins.includes(item.id);
  if (item.kind === 'collectible') return profile.unlockedCollectibles.includes(item.id);
  if (item.kind === 'title') return profile.unlockedTitles.includes(item.id);
  if (item.kind === 'frame') return profile.unlockedFrames.includes(item.id);
  return false;
}

export function exchangeAirdropItem(
  profile: PlayerProfile,
  itemId: string
): { ok: boolean; error?: string; nextProfile: PlayerProfile } {
  const item = getAirdropItemById(itemId);
  if (!item || typeof item.exchangeCost !== 'number') {
    return { ok: false, error: '该物品不可兑换', nextProfile: profile };
  }
  if (isAirdropItemOwned(profile, item)) {
    return { ok: false, error: '已拥有该物品', nextProfile: profile };
  }
  if (profile.starVouchers < item.exchangeCost) {
    return {
      ok: false,
      error: `星途凭证不足，还差 ${item.exchangeCost - profile.starVouchers} 凭证`,
      nextProfile: profile
    };
  }

  const nextProfile: PlayerProfile = {
    ...profile,
    starVouchers: profile.starVouchers - item.exchangeCost
  };

  if (item.kind === 'skin') {
    nextProfile.unlockedSkins = [...profile.unlockedSkins, item.id];
  } else if (item.kind === 'collectible') {
    nextProfile.unlockedCollectibles = [...profile.unlockedCollectibles, item.id];
    if (!nextProfile.showcasedCollectibleId) {
      nextProfile.showcasedCollectibleId = item.id;
    }
  } else if (item.kind === 'title') {
    nextProfile.unlockedTitles = [...profile.unlockedTitles, item.id];
  } else if (item.kind === 'frame') {
    nextProfile.unlockedFrames = [...profile.unlockedFrames, item.id];
  }

  return { ok: true, nextProfile };
}

export function upgradeOperatorStar(
  profile: PlayerProfile,
  operatorId: string
): { ok: boolean; error?: string; nextProfile: PlayerProfile; newStar?: OperatorStarLevel } {
  const curStar = getOperatorStarLevel(profile, operatorId);
  if (curStar >= AIRDROP_POOL_CONFIG.maxOperatorStar) {
    return { ok: false, error: '该干员已满星 (3★)', nextProfile: profile };
  }
  const targetStar = (curStar + 1) as 2 | 3;
  const cost = AIRDROP_POOL_CONFIG.chipCostsByTargetStar[targetStar];
  if (profile.operatorChips < cost) {
    return {
      ok: false,
      error: `通用干员芯片不足，需要 ${cost} 枚`,
      nextProfile: profile
    };
  }

  const nextProfile: PlayerProfile = {
    ...profile,
    operatorChips: profile.operatorChips - cost,
    operatorStars: {
      ...profile.operatorStars,
      [operatorId]: targetStar
    }
  };

  return { ok: true, nextProfile, newStar: targetStar };
}
