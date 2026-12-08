import { AirdropItemKind, OperatorStarLevel, Rarity } from '../types';

export interface AirdropPoolItem {
  id: string;
  name: string;
  shortName: string;
  kind: AirdropItemKind;
  rarity: Rarity;
  weight: number; // Relative percentage weight; sum of all pool items = 100
  quantity: number;
  image: string;
  desc: string;
  operatorId?: string; // For skins
  duplicateVouchers?: number; // Conversion when already owned
  exchangeCost?: number; // Direct voucher exchange price
  featured?: boolean;
}

export interface OperatorStarTierConfig {
  star: OperatorStarLevel;
  summary: string;
  passiveText: string;
  skillText: string;
  // Concrete gameplay parameters applied in CombatRaidView
  skillChargeNeed: number;
  yanyuCoinBonusMult?: number; // op-01 logic_filling multiplier
  luojiFreezeSec?: number; // op-02 freeze duration
  luojiLootComboNeed?: number; // op-02 combo threshold for loot bonus
  luojiLootComboBonus?: number; // op-02 extra loot combo weight
  fazhengHintSentences?: number; // op-03 sentences revealed
  fazhengHintExtraSec?: number; // op-03 extra timer on hint
  fazhengHintEliminateCount?: number; // op-03 wrong options eliminated on hint
  kexingSkipCoins?: number; // op-04 skipSafe coins
  kexingNextExtraSec?: number; // op-04 next question extra seconds
  wenmoLootValueMult?: number; // op-05 loot value multiplier
  wenmoDoubleLootBonusCoins?: number; // op-05 extra coins when doubleLoot triggers
  wenmoDoubleLootQualityBoost?: number; // op-05 extra combo weight when doubleLoot triggers
  anlanExtractCoins?: number; // op-06 extraction bonus coins
  anlanExtractXp?: number; // op-06 extraction bonus XP
  anlanHealExtraSec?: number; // op-06 timer extension on healArmor
}

export const AIRDROP_ASSETS = {
  banner: './assets/nightflight/banner.webp',
  crate: './assets/nightflight/crate.webp',
  key: './assets/nightflight/key.webp',
  voucher: './assets/nightflight/voucher.webp',
  chip: './assets/nightflight/chip.webp',
  yanyuSkin: './assets/nightflight/yanyu.webp',
  pen: './assets/nightflight/pen.webp',
  recorder: './assets/nightflight/recorder.webp',
  frame: './assets/nightflight/frame.webp',
  badge: './assets/nightflight/badge.webp'
} as const;

export const AIRDROP_POOL_CONFIG = {
  id: 'dam-nightflight-s1',
  name: '零号大坝·夜航',
  subtitle: 'PHASE 01 // TACTICAL AIRDROP',
  tagline: '夜色蓄水，精准破晓。抽取消耗现有小星币，含限定皮肤、限定大红藏品与通用干员升星芯片。',
  bannerImage: AIRDROP_ASSETS.banner,
  crateImage: AIRDROP_ASSETS.crate,
  singleCost: 100,
  tenCost: 900,
  goldPityThreshold: 30, // 连续 29 抽未出金/大红，第 30 抽必出金/大红
  tenPullMinRarity: 'epic' as Rarity, // 十连至少 1 件紫装及以上
  maxOperatorStar: 3 as OperatorStarLevel,
  chipCostsByTargetStar: {
    2: 4, // 1★ -> 2★ 需要 4 枚通用芯片
    3: 8 // 2★ -> 3★ 需要 8 枚通用芯片
  } as Record<2 | 3, number>,
  maxStarChipToVoucherRate: 12, // 全员 3★ 满星后，每 1 枚芯片自动转化为 12 星途凭证
  rarityRates: [
    { rarity: 'red' as Rarity, label: '绝密大红 / 限定主奖', rate: 2.0 },
    { rarity: 'gold' as Rarity, label: '金色 / 装扮与高阶芯片', rate: 8.0 },
    { rarity: 'epic' as Rarity, label: '紫色 / 战术精选', rate: 22.0 },
    { rarity: 'rare' as Rarity, label: '蓝色 / 常规补给', rate: 68.0 }
  ],
  items: [
    {
      id: 'skin_yanyu_nightflight',
      name: '言羽 · 夜航',
      shortName: '言羽·夜航',
      kind: 'skin',
      rarity: 'red',
      weight: 1.0,
      quantity: 1,
      image: AIRDROP_ASSETS.yanyuSkin,
      desc: '零号大坝夜航限定涂装。防风夜战冲锋衣配航标肩灯，装备后在大厅、干员页与实战中同步生效。',
      operatorId: 'op-01',
      duplicateVouchers: 120,
      exchangeCost: 300,
      featured: true
    },
    {
      id: 'col_gold_pen',
      name: '国考黄金钢笔',
      shortName: '黄金钢笔',
      kind: 'collectible',
      rarity: 'red',
      weight: 0.5,
      quantity: 1,
      image: AIRDROP_ASSETS.pen,
      desc: '第一期限定大红藏品。精雕金笔尖象征一笔定乾坤，抽到即永久点亮并可在战利品仓与大厅陈列。',
      duplicateVouchers: 80,
      exchangeCost: 240,
      featured: true
    },
    {
      id: 'col_dam_recorder',
      name: '大坝夜航记录仪',
      shortName: '夜航记录仪',
      kind: 'collectible',
      rarity: 'red',
      weight: 0.5,
      quantity: 1,
      image: AIRDROP_ASSETS.recorder,
      desc: '第一期限定大红藏品。记录零号大坝深夜每一波刷题航迹，永久收藏且独立于局内可售物资。',
      duplicateVouchers: 80,
      exchangeCost: 240,
      featured: true
    },
    {
      id: 'frame_nightflight',
      name: '夜航头像框',
      shortName: '夜航头像框',
      kind: 'frame',
      rarity: 'gold',
      weight: 2.0,
      quantity: 1,
      image: AIRDROP_ASSETS.frame,
      desc: '暗金航标战术边框。装备后立即在大厅、干员面板与实战头像生效。',
      duplicateVouchers: 35,
      exchangeCost: 120
    },
    {
      id: 'title_night_navigator',
      name: '夜航领航员',
      shortName: '夜航领航员',
      kind: 'title',
      rarity: 'gold',
      weight: 2.0,
      quantity: 1,
      image: AIRDROP_ASSETS.badge,
      desc: '第一期限定战术称号。装备后立即在大厅与底部呼号栏展示。',
      duplicateVouchers: 35,
      exchangeCost: 120
    },
    {
      id: 'chip_pack_3',
      name: '通用干员芯片 ×3',
      shortName: '干员芯片×3',
      kind: 'chip',
      rarity: 'gold',
      weight: 4.0,
      quantity: 3,
      image: AIRDROP_ASSETS.chip,
      desc: '六位干员通用的升星核心芯片，可自由分配给任意干员提升至 2★ / 3★。'
    },
    {
      id: 'chip_pack_2',
      name: '通用干员芯片 ×2',
      shortName: '干员芯片×2',
      kind: 'chip',
      rarity: 'epic',
      weight: 14.0,
      quantity: 2,
      image: AIRDROP_ASSETS.chip,
      desc: '六位干员通用的升星芯片，可用于推进任意干员星级成长。'
    },
    {
      id: 'voucher_pack_25',
      name: '星途凭证 ×25',
      shortName: '星途凭证×25',
      kind: 'voucher',
      rarity: 'epic',
      weight: 8.0,
      quantity: 25,
      image: AIRDROP_ASSETS.voucher,
      desc: '可在凭证兑换中定向兑换「言羽·夜航」皮肤、限定藏品或装扮。'
    },
    {
      id: 'chip_pack_1',
      name: '通用干员芯片 ×1',
      shortName: '干员芯片×1',
      kind: 'chip',
      rarity: 'rare',
      weight: 46.0,
      quantity: 1,
      image: AIRDROP_ASSETS.chip,
      desc: '基础干员升星芯片，积攒即可为心仪干员升星。'
    },
    {
      id: 'voucher_pack_10',
      name: '星途凭证 ×10',
      shortName: '星途凭证×10',
      kind: 'voucher',
      rarity: 'rare',
      weight: 22.0,
      quantity: 10,
      image: AIRDROP_ASSETS.voucher,
      desc: '基础兑换凭证，长期积攒可直接兑换本期主题皮肤。'
    }
  ] as AirdropPoolItem[]
};

export const AIRDROP_EXCHANGE_ITEMS: AirdropPoolItem[] = AIRDROP_POOL_CONFIG.items.filter(
  (item) => typeof item.exchangeCost === 'number'
);

export const AIRDROP_COLLECTIBLES: AirdropPoolItem[] = AIRDROP_POOL_CONFIG.items.filter(
  (item) => item.kind === 'collectible'
);

export const AIRDROP_SKINS: AirdropPoolItem[] = AIRDROP_POOL_CONFIG.items.filter(
  (item) => item.kind === 'skin'
);

export const AIRDROP_TITLES: AirdropPoolItem[] = AIRDROP_POOL_CONFIG.items.filter(
  (item) => item.kind === 'title'
);

export const AIRDROP_FRAMES: AirdropPoolItem[] = AIRDROP_POOL_CONFIG.items.filter(
  (item) => item.kind === 'frame'
);

export const OPERATOR_STAR_CONFIG: Record<string, Record<OperatorStarLevel, OperatorStarTierConfig>> = {
  'op-01': {
    1: {
      star: 1,
      summary: '言语填空答对小星币 +20%；双项排除需 3 连击充能',
      passiveText: '言语填空题答对时，额外小星币 +20%。',
      skillText: '3 连击充能：立即划掉 2 个错误选项。',
      skillChargeNeed: 3,
      yanyuCoinBonusMult: 1.2
    },
    2: {
      star: 2,
      summary: '言语填空答对小星币 +30%（原 +20%）',
      passiveText: '言语填空题答对时，额外小星币提升至 +30%。',
      skillText: '3 连击充能：立即划掉 2 个错误选项。',
      skillChargeNeed: 3,
      yanyuCoinBonusMult: 1.3
    },
    3: {
      star: 3,
      summary: '言语填空答对小星币 +35%，双项排除降至 2 连击充能',
      passiveText: '言语填空题答对时，额外小星币提升至 +35%。',
      skillText: '2 连击即可充能：立即划掉 2 个错误选项。',
      skillChargeNeed: 2,
      yanyuCoinBonusMult: 1.35
    }
  },
  'op-02': {
    1: {
      star: 1,
      summary: '3 连击起掉落权重 +3；时间冻结持续 25 秒',
      passiveText: '连击达到 3 后，单题掉落高品质权重 +3。',
      skillText: '3 连击充能：冻结本题倒计时 25 秒。',
      skillChargeNeed: 3,
      luojiFreezeSec: 25,
      luojiLootComboNeed: 3,
      luojiLootComboBonus: 3
    },
    2: {
      star: 2,
      summary: '3 连击掉落权重 +4（原 +3），时间冻结延至 30 秒',
      passiveText: '连击达到 3 后，单题掉落高品质权重提升至 +4。',
      skillText: '3 连击充能：冻结本题倒计时延长至 30 秒。',
      skillChargeNeed: 3,
      luojiFreezeSec: 30,
      luojiLootComboNeed: 3,
      luojiLootComboBonus: 4
    },
    3: {
      star: 3,
      summary: '2 连击即可触发掉落加成 +4，时间冻结延至 35 秒',
      passiveText: '连击达到 2 即可提前触发掉落高品质权重 +4。',
      skillText: '3 连击充能：冻结本题倒计时延长至 35 秒。',
      skillChargeNeed: 3,
      luojiFreezeSec: 35,
      luojiLootComboNeed: 2,
      luojiLootComboBonus: 4
    }
  },
  'op-03': {
    1: {
      star: 1,
      summary: '安全箱 +1 格；情报解码展示首句解析提示',
      passiveText: '局内自带安全箱 +1 格（撤离失败照样保底）。',
      skillText: '3 连击充能：展示本题官方解析首句提示。',
      skillChargeNeed: 3,
      fazhengHintSentences: 1,
      fazhengHintExtraSec: 0,
      fazhengHintEliminateCount: 0
    },
    2: {
      star: 2,
      summary: '情报解码展示前 2 句解析，并附带 +5 秒思考时间',
      passiveText: '局内自带安全箱 +1 格（撤离失败照样保底）。',
      skillText: '3 连击充能：展示前 2 句解析提示，且本题倒计时 +5 秒。',
      skillChargeNeed: 3,
      fazhengHintSentences: 2,
      fazhengHintExtraSec: 5,
      fazhengHintEliminateCount: 0
    },
    3: {
      star: 3,
      summary: '情报解码展示前 2 句解析 +5 秒，并同步排除 1 个错项',
      passiveText: '局内自带安全箱 +1 格（撤离失败照样保底）。',
      skillText: '3 连击充能：展示前 2 句解析、倒计时 +5 秒，并排除 1 个错误选项。',
      skillChargeNeed: 3,
      fazhengHintSentences: 2,
      fazhengHintExtraSec: 5,
      fazhengHintEliminateCount: 1
    }
  },
  'op-04': {
    1: {
      star: 1,
      summary: '科技常识答对 +2 充能；战术跃迁跳过本题 +12 币',
      passiveText: '科技常识题答对时，技能充能额外 +1（共 +2）。',
      skillText: '3 连击充能：安全跳过当前难题并获得 +12 小星币。',
      skillChargeNeed: 3,
      kexingSkipCoins: 12,
      kexingNextExtraSec: 0
    },
    2: {
      star: 2,
      summary: '战术跃迁奖励提升至 +25 币，且下题倒计时 +5 秒',
      passiveText: '科技常识题答对时，技能充能额外 +1（共 +2）。',
      skillText: '3 连击充能：安全跳过当前难题，获得 +25 小星币且下题 +5 秒。',
      skillChargeNeed: 3,
      kexingSkipCoins: 25,
      kexingNextExtraSec: 5
    },
    3: {
      star: 3,
      summary: '战术跃迁降至 2 连击充能，奖励 +30 币且下题 +8 秒',
      passiveText: '科技常识题答对时，技能充能额外 +1（共 +2）。',
      skillText: '2 连击即可充能：安全跳过难题，获得 +30 小星币且下题 +8 秒。',
      skillChargeNeed: 2,
      kexingSkipCoins: 30,
      kexingNextExtraSec: 8
    }
  },
  'op-05': {
    1: {
      star: 1,
      summary: '全场战利品估值 +15%；双倍摸金下题答对掉 2 箱',
      passiveText: '本局摸出的全部战利品估值 +15%。',
      skillText: '3 连击充能：下一题答对必定同时掉落 2 件战利品。',
      skillChargeNeed: 3,
      wenmoLootValueMult: 1.15,
      wenmoDoubleLootBonusCoins: 0,
      wenmoDoubleLootQualityBoost: 0
    },
    2: {
      star: 2,
      summary: '战利品估值提升至 +22%，双倍摸金触发额外 +15 币',
      passiveText: '本局摸出的全部战利品估值提升至 +22%。',
      skillText: '3 连击充能：下一题答对掉落 2 件战利品，并额外 +15 小星币。',
      skillChargeNeed: 3,
      wenmoLootValueMult: 1.22,
      wenmoDoubleLootBonusCoins: 15,
      wenmoDoubleLootQualityBoost: 0
    },
    3: {
      star: 3,
      summary: '战利品估值 +30%，双倍摸金额外 +25 币且品质权重 +2',
      passiveText: '本局摸出的全部战利品估值提升至 +30%。',
      skillText: '3 连击充能：下一题答对掉落 2 件更高品质战利品，并额外 +25 小星币。',
      skillChargeNeed: 3,
      wenmoLootValueMult: 1.3,
      wenmoDoubleLootBonusCoins: 25,
      wenmoDoubleLootQualityBoost: 2
    }
  },
  'op-06': {
    1: {
      star: 1,
      summary: '撤离额外 +80 币/+20 经验；护甲急救 +1 甲并 +10 秒',
      passiveText: '撤离成功额外 +80 小星币与 +20 行动经验。',
      skillText: '3 连击充能：恢复 1 格护甲并延长本题倒计时 10 秒。',
      skillChargeNeed: 3,
      anlanExtractCoins: 80,
      anlanExtractXp: 20,
      anlanHealExtraSec: 10
    },
    2: {
      star: 2,
      summary: '撤离额外 +105 币/+25 经验；护甲急救延长至 +15 秒',
      passiveText: '撤离成功额外 +105 小星币与 +25 行动经验。',
      skillText: '3 连击充能：恢复 1 格护甲并延长本题倒计时 15 秒。',
      skillChargeNeed: 3,
      anlanExtractCoins: 105,
      anlanExtractXp: 25,
      anlanHealExtraSec: 15
    },
    3: {
      star: 3,
      summary: '撤离 +130 币/+35 经验；护甲急救降至 2 连击且 +18 秒',
      passiveText: '撤离成功额外 +130 小星币与 +35 行动经验。',
      skillText: '2 连击即可充能：恢复 1 格护甲并延长本题倒计时 18 秒。',
      skillChargeNeed: 2,
      anlanExtractCoins: 130,
      anlanExtractXp: 35,
      anlanHealExtraSec: 18
    }
  }
};

export function getAirdropItemById(itemId: string): AirdropPoolItem | undefined {
  return AIRDROP_POOL_CONFIG.items.find((item) => item.id === itemId);
}
