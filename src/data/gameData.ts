import { LootItem, Operator, SupplyItem, ZoneMap } from '../types';

export const OPERATORS: Operator[] = [
  {
    id: 'op-01',
    code: 'OP-01',
    name: '言羽',
    role: '言语侦察兵',
    specialty: '逻辑填空',
    bankIds: ['logic_filling'],
    quote: '语境不会撒谎，每一个空位都有唯一的战术坐标。',
    passiveTitle: '语感锁定',
    passiveDesc: '逻辑填空题答对时，额外获得 +20% 小星币加成。',
    skillTitle: '双项排除',
    skillDesc: '立即锁定并排除 2 个错误干扰选项。',
    skillType: 'eliminate2',
    unlockCost: 0,
    image: './assets/operators/op-01-yanyu.jpg',
    accent: '#22ff66'
  },
  {
    id: 'op-02',
    code: 'OP-02',
    name: '逻辑',
    role: '逻辑破门手',
    specialty: '类比推理',
    bankIds: ['analogy_reasoning'],
    quote: '词项关系一旦看穿，防线瞬间瓦解。',
    passiveTitle: '连击破甲',
    passiveDesc: '连击达到 ×3 及以上时，掉落紫色以上物资概率大幅提升。',
    skillTitle: '时间冻结',
    skillDesc: '冻结当前题目倒计时 25 秒，从容拆解逻辑关系。',
    skillType: 'freezeTime',
    unlockCost: 0,
    image: './assets/operators/op-02-luoren.jpg',
    accent: '#38bdf8'
  },
  {
    id: 'op-03',
    code: 'OP-03',
    name: '法正',
    role: '战术指挥官',
    specialty: '法律常识 / 常识判断',
    bankIds: ['common_sense', 'law_sense'],
    quote: '法条即准星，常识即弹药，绝不打无准备之仗。',
    passiveTitle: '纪律护盾',
    passiveDesc: '开局自带 +1 安全箱格位，确保核心机密不遗失。',
    skillTitle: '情报解码',
    skillDesc: '提前透视本题解析的首句核心提示。',
    skillType: 'showHint',
    unlockCost: 300,
    image: './assets/operators/op-03-fazheng.jpg',
    accent: '#f5b041'
  },
  {
    id: 'op-04',
    code: 'OP-04',
    name: '科星',
    role: '电子战专家',
    specialty: '科技常识',
    bankIds: ['tech_sense'],
    quote: '掌握硬核科技情报，才能在航天基地全身而退。',
    passiveTitle: '高频扫描',
    passiveDesc: '科技常识题答对时，技能充能速度翻倍。',
    skillTitle: '战术跃迁',
    skillDesc: '无伤跳过当前棘手题目，保留当前连击并获基础补给。',
    skillType: 'skipSafe',
    unlockCost: 450,
    image: './assets/operators/op-04-kexin.jpg',
    accent: '#a78bfa'
  },
  {
    id: 'op-05',
    code: 'OP-05',
    name: '文墨',
    role: '情报分析官',
    specialty: '人文常识',
    bankIds: ['humanities_sense'],
    quote: '历史与人文的脉络，藏着通往岸边的暗道。',
    passiveTitle: '典籍鉴宝',
    passiveDesc: '每次摸金开箱获得的物资估值额外 +15%。',
    skillTitle: '双倍摸金',
    skillDesc: '本题答对后，必定触发双倍物资箱掉落！',
    skillType: 'doubleLoot',
    unlockCost: 500,
    image: './assets/operators/op-05-wenmo.jpg',
    accent: '#f472b6'
  },
  {
    id: 'op-06',
    code: 'OP-06',
    name: '安澜',
    role: '战地支援兵',
    specialty: '社区实务 / 学前教育',
    bankIds: ['community_worker', 'preschool_edu'],
    quote: '守住底线，稳扎稳打，把每一位战友安全送上岸。',
    passiveTitle: '稳健后勤',
    passiveDesc: '每次成功撤离额外奖励 80 小星币与 20 行动经验。',
    skillTitle: '护甲急救',
    skillDesc: '立即修复 1 格受损防弹护甲并补充 10 秒倒计时。',
    skillType: 'healArmor',
    unlockCost: 350,
    image: './assets/operators/op-06-anlan.jpg',
    accent: '#34d399'
  }
];

export const ZONE_MAPS: ZoneMap[] = [
  {
    id: 'zero-dam',
    name: '零号大坝',
    enName: 'ZERO DAM // PATROL',
    difficulty: '常规',
    waveSize: 5,
    timePerQuestion: 45,
    baseArmor: 3,
    rewardMultiplier: 1.0,
    redDropBonus: 0.03,
    entryFee: 0,
    desc: '低危日常巡逻区，每 5 题开放一次撤离点，适合热身刷题与稳健攒币。',
    image: './assets/backgrounds/bg-map-dam.jpg'
  },
  {
    id: 'layali-grove',
    name: '长弓溪谷',
    enName: 'LAYALI GROVE // RAID',
    difficulty: '机密',
    waveSize: 5,
    timePerQuestion: 35,
    baseArmor: 3,
    rewardMultiplier: 1.45,
    redDropBonus: 0.08,
    entryFee: 50,
    desc: '中危专项突袭区，倒计时收紧，紫色与金色高频物资爆率显著提升。',
    image: './assets/backgrounds/bg-map-valley.jpg'
  },
  {
    id: 'space-city',
    name: '航天基地',
    enName: 'SPACE CITY // CLASSIFIED',
    difficulty: '绝密',
    waveSize: 5,
    timePerQuestion: 25,
    baseArmor: 2,
    rewardMultiplier: 2.1,
    redDropBonus: 0.16,
    entryFee: 120,
    desc: '高危绝密模考区！初始仅 2 格护甲，但大红「上岸之星」爆率拉满，高风险高回报。',
    image: './assets/backgrounds/bg-map-aerospace.jpg'
  }
];

export const SUPPLIES: SupplyItem[] = [
  {
    id: 'plate',
    name: '5级防弹插板',
    cost: 80,
    desc: '本局行动初始护甲 +1 格，多抗一次答错伤害。',
    effect: 'extraArmor'
  },
  {
    id: 'safebox',
    name: '安全箱扩容卡',
    cost: 120,
    desc: '本局安全箱容量 +1 格，撤离失败也能稳保大红。',
    effect: 'extraSafeSlot'
  },
  {
    id: 'stim',
    name: '肾上腺素注射剂',
    cost: 90,
    desc: '开局直接将干员主动技能充能拉满（3/3）。',
    effect: 'fullCharge'
  },
  {
    id: 'radar',
    name: '便携情报雷达',
    cost: 70,
    desc: '进入战区首题自动排除 1 个干扰选项。',
    effect: 'radarHint'
  }
];

export const LOOT_POOL: LootItem[] = [
  // Common (白)
  { id: 'l-c1', name: '标准涂卡铅笔', rarity: 'common', value: 18, tag: '基础文具', desc: '2B 战术铅笔，涂卡精准不卡顿。' },
  { id: 'l-c2', name: '草稿演算纸卷', rarity: 'common', value: 24, tag: '消耗物资', desc: '写满速算痕迹的草稿纸，暗藏规律。' },
  { id: 'l-c3', name: '便携错题便签', rarity: 'common', value: 28, tag: '基础情报', desc: '记录了 3 个易混成语的荧光贴纸。' },
  // Rare (蓝)
  { id: 'l-r1', name: '高频成语速查卡', rarity: 'rare', value: 55, tag: '言语情报', desc: '浓缩近五年国省考高频实词与成语。' },
  { id: 'l-r2', name: '类比关系解码盘', rarity: 'rare', value: 65, tag: '逻辑配件', desc: '快速拆解种属、对应与并列关系的战术盘。' },
  { id: 'l-r3', name: '法条速记便携本', rarity: 'rare', value: 72, tag: '法律档案', desc: '标注新修订条款的防水战术笔记。' },
  // Epic (紫)
  { id: 'l-e1', name: '高频考点机密函', rarity: 'epic', value: 135, tag: '机密文件', desc: '封存着历年真题命题陷阱的紫色加密档案。', image: '/assets/loot/loot-purple-intel.png' },
  { id: 'l-e2', name: '航天级速算芯片', rarity: 'epic', value: 160, tag: '电子核心', desc: '提升思维运转频率的战术协处理器。' },
  { id: 'l-e3', name: '文史常识全息卷', rarity: 'epic', value: 148, tag: '人文典藏', desc: '收录诸子百家与科技史脉络的全息胶片。' },
  // Gold (金)
  { id: 'l-g1', name: '国考绝密黑匣子', rarity: 'gold', value: 320, tag: '金色重宝', desc: '抗压防水的黄金涂装硬盘，内含核心母题库。', image: '/assets/loot/loot-gold-disk.png' },
  { id: 'l-g2', name: '首席考官黄金怀表', rarity: 'gold', value: 380, tag: '金色藏品', desc: '精准把控行测每一秒节奏的传奇计时器。' },
  // Red (大红)
  { id: 'l-x1', name: '上岸之星 · 非洲之心', rarity: 'red', value: 888, tag: '绝密大红', desc: '象征一次上岸的赤红晶体核心，所有考公特遣队员的终极梦想！', image: '/assets/loot/loot-red-star.png' },
  { id: 'l-x2', name: '金榜题名 · 编制玉玺', rarity: 'red', value: 1088, tag: '绝密大红', desc: '仅在极高连击与绝密战区现身的传奇红物，价值连城。', image: '/assets/loot/loot-red-star.png' }
];

export const SECRET_CODES: Record<string, { coins: number; label: string }> = {
  SHANGAN2026: { coins: 300, label: '全能星途径首发补给包' },
  DELTA666: { coins: 200, label: '三角洲战术空投' },
  KAOZONG888: { coins: 500, label: '航天基地机密补贴' },
  HUASHENG13: { coins: 260, label: '老兵致敬补给箱' }
};

export const MOTTO_LIST: string[] = [
  '把大目标小化，小目标细化，每一题都是一次精准点射。',
  '别对你第一眼相中的选项太过宽容，也别对没看中的过于严苛。',
  '今日刷下的每一道错题，都是考场上的防弹插板。',
  '见好就收是纪律，高危摸金是勇气——但上岸是唯一任务目标。',
  '所有坚持到最后的人，都会在撤离点看见属于自己的曙光。'
];

export function rollLoot(zone: ZoneMap, combo: number, wave: number, valueBonus = 1, isBoss = false): LootItem {
  const r = Math.random();
  const redChance = Math.min(0.45, (isBoss ? 0.14 : 0) + zone.redDropBonus + combo * 0.014 + (wave - 1) * 0.03);
  const goldChance = Math.min(0.42, (isBoss ? 0.28 : 0.1) + combo * 0.02 + (wave - 1) * 0.04);
  const epicChance = isBoss ? 1.0 : 0.24;
  const rareChance = 0.3;

  let rarity: LootItem['rarity'] = isBoss ? 'epic' : 'common';
  if (r < redChance) rarity = 'red';
  else if (r < redChance + goldChance) rarity = 'gold';
  else if (r < redChance + goldChance + epicChance) rarity = 'epic';
  else if (!isBoss && r < redChance + goldChance + epicChance + rareChance) rarity = 'rare';

  const candidates = LOOT_POOL.filter((item) => item.rarity === rarity);
  const picked = candidates[Math.floor(Math.random() * candidates.length)] || LOOT_POOL[0];
  return {
    ...picked,
    instanceId: `${picked.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    value: Math.round(picked.value * zone.rewardMultiplier * valueBonus * (isBoss ? 1.25 : 1))
  };
}

export const MISS_ROASTS: string[] = [
  '你是不是对你第一眼相中的那个选项太过宽容了？',
  '别凭感觉蒙，看清题干关键词再扣扳机！',
  '这题掉坑里了，记进错题本，考场绝不二犯。',
  '护甲受损！稳住心态，先看战术复盘。'
];

export const HIT_CALLOUTS: string[] = [
  '精准命中！',
  '漂亮，目标清除！',
  '手感火热，继续推进！',
  '干得漂亮，战利品到手！'
];

export const RARITY_META: Record<LootItem['rarity'], { label: string; color: string; bg: string }> = {
  common: { label: '普通', color: '#9ca3af', bg: 'rgba(156,163,175,0.12)' },
  rare: { label: '精良', color: '#38bdf8', bg: 'rgba(56,189,248,0.14)' },
  epic: { label: '史诗', color: '#c084fc', bg: 'rgba(192,132,252,0.16)' },
  gold: { label: '金色', color: '#f5b041', bg: 'rgba(245,176,65,0.18)' },
  red: { label: '大红', color: '#ff3b4e', bg: 'rgba(255,59,78,0.22)' }
};
