import { type AnswerRecord, waveInfo, raidRewards } from '../utils/raidRules';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  LogOut,
  Package,
  Shield,
  Sparkles,
  Star,
  X,
  Zap
} from 'lucide-react';
import { MISS_ROASTS, RARITY_META, rollLoot } from '../data/gameData';
import { getDeployVoiceCueForZone } from '../data/voiceManifest';
import { LootItem, Operator, OperatorStarLevel, Question, ZoneMap } from '../types';
import { getOperatorStarBonuses } from '../utils/airdropEngine';
import { sfx } from '../utils/sound';
import { voice } from '../utils/voice';
import { trackExtractionSuccess, trackQuestionAnswered } from '../utils/analytics';
import { OperatorAvatar } from './OperatorAvatar';

export interface RaidResult {
  extracted: boolean;
  keptLoot: LootItem[];
  lostLoot: LootItem[];
  bonusCoins: number;
  xpGained: number;
  maxCombo: number;
  answeredRecords: AnswerRecord[];
}

interface Props {
  zone: ZoneMap;
  operator: Operator;
  operatorStar: OperatorStarLevel;
  operatorImage: string;
  equippedSkinId?: string | null;
  frameImage: string | null;
  willGrantFirstRaidKey?: boolean;
  questions: Question[];
  equippedSupplies: string[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onFinishRaid: (result: RaidResult) => void;
  onReturn: () => void;
  saveError: boolean;
}

export const CombatRaidView: React.FC<Props> = ({
  zone,
  operator,
  operatorStar,
  operatorImage,
  equippedSkinId = null,
  frameImage,
  willGrantFirstRaidKey = false,
  questions,
  equippedSupplies,
  favoriteIds,
  onToggleFavorite,
  onFinishRaid,
  onReturn,
  saveError
}) => {
  const firstRaid = useRef(willGrantFirstRaidKey).current;
  const settled = useRef(false);
  const starBonuses = useMemo(() => getOperatorStarBonuses(operator.id, operatorStar), [operator.id, operatorStar]);
  const skillChargeNeed = starBonuses.skillChargeNeed;
  const maxArmor = zone.baseArmor + (equippedSupplies.includes('plate') ? 1 : 0);
  const safeSlots = 1 + (operator.id === 'op-03' ? 1 : 0) + (equippedSupplies.includes('safebox') ? 1 : 0);

  const [qIndex, setQIndex] = useState(0);
  const [wave, setWave] = useState(1);
  const [armor, setArmor] = useState(maxArmor);
  const [timeLeft, setTimeLeft] = useState(zone.timePerQuestion);
  const [frozenSec, setFrozenSec] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [skillCharge, setSkillCharge] = useState(equippedSupplies.includes('stim') ? skillChargeNeed : 0);
  const [doubleLootActive, setDoubleLootActive] = useState(false);
  const [roastLine, setRoastLine] = useState<string | null>(null);

  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [eliminatedOpts, setEliminatedOpts] = useState<string[]>([]);
  const [hintText, setHintText] = useState<string | null>(null);
  const [recentLoot, setRecentLoot] = useState<LootItem[]>([]);
  const [shake, setShake] = useState(false);

  const [backpack, setBackpack] = useState<LootItem[]>([]);
  const [safeBox, setSafeBox] = useState<LootItem[]>([]);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [bonusCoins, setBonusCoins] = useState(0);

  const [phase, setPhase] = useState<'fighting' | 'extractChoice' | 'summary'>('fighting');
  const [finalOutcome, setFinalOutcome] = useState<'extracted' | 'mia' | null>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [showBagModal, setShowBagModal] = useState(false);

  const currentQ = questions[qIndex];
  const [paused, setPaused] = useState(false);
  const locked = useRef(-1);
  const info = waveInfo(qIndex, questions.length, zone.waveSize);
  const blocked = phase !== 'fighting' || paused || showAnalysisModal || showBagModal;
  const correctCount = records.filter(r => r.correct).length;
  const mistakes = records.filter(r => !r.correct);
  const rewards = raidRewards(correctCount, finalOutcome === 'extracted', bonusCoins,
    operator.id === 'op-06' ? starBonuses.anlanExtractCoins ?? 80 : 0,
    operator.id === 'op-06' ? starBonuses.anlanExtractXp ?? 20 : 0);
  useEffect(() => {
    const hide = () => { if (document.hidden && phase === 'fighting' && !showBagModal && !showAnalysisModal) setPaused(true); };
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, [phase, showBagModal, showAnalysisModal]);
  useEffect(() => {
    const body = document.querySelector('.combat-body');
    if (body) body.scrollTop = 0;
    const stem = document.querySelector('.question-stem-box');
    if (stem) stem.scrollTop = 0;
  }, [qIndex]);
  const isBossQuestion = info.boss;
  const isOverdrive = combo >= 3;
  const isAnswered = selectedOpt !== null;
  const isCorrect = isAnswered && selectedOpt === currentQ.answer;

  // Deploy voice briefing on raid start
  useEffect(() => {
    voice.playHq(getDeployVoiceCueForZone(zone.id), { priority: 'normal' });
    return () => {
      voice.stop();
    };
  }, [zone.id]);

  // Radar supply effect on question 0
  useEffect(() => {
    if (qIndex === 0 && equippedSupplies.includes('radar') && currentQ) {
      const wrongs = (['A', 'B', 'C', 'D'] as const).filter((k) => k !== currentQ.answer && currentQ[k]);
      if (wrongs.length > 0) {
        setEliminatedOpts([wrongs[Math.floor(Math.random() * wrongs.length)]]);
      }
    }
  }, [qIndex, equippedSupplies, currentQ]);

  const handleTimeoutOrAnswer = useCallback(
    (choice: string) => {
      if (selectedOpt !== null || phase !== 'fighting' || locked.current === qIndex) return;
      locked.current = qIndex;
      setSelectedOpt(choice);

      const hit = choice === currentQ.answer;
      trackQuestionAnswered();
      setRecords((prev) => [...prev, { questionId: currentQ.id, bankId: currentQ.bankId, correct: hit, choice }]);

      if (hit) {
        sfx.playHit();
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setRoastLine(null);

        const chargeGain = operator.id === 'op-04' && currentQ.bankId === 'tech_sense' ? 2 : 1;
        setSkillCharge((c) => Math.min(skillChargeNeed, c + chargeGain));

        const yanyuMult = starBonuses.yanyuCoinBonusMult ?? 1.2;
        const coinBonus =
          operator.id === 'op-01' && currentQ.bankId === 'logic_filling'
            ? Math.round(15 * zone.rewardMultiplier * yanyuMult)
            : Math.round(15 * zone.rewardMultiplier);
        const overdriveMult = nextCombo >= 3 ? 1.5 : 1;
        const doubleLootCoinBonus =
          doubleLootActive && operator.id === 'op-05' ? (starBonuses.wenmoDoubleLootBonusCoins ?? 0) : 0;
        setBonusCoins(
          (b) => b + Math.round((coinBonus + (isBossQuestion ? 25 : 0)) * overdriveMult) + doubleLootCoinBonus
        );

        // Roll loot box! Boss question guarantees Epic/Gold/Red
        const valBonus = operator.id === 'op-05' ? (starBonuses.wenmoLootValueMult ?? 1.15) : 1;
        const lootCount = doubleLootActive ? 2 : 1;
        const doubleLootQualityBoost =
          doubleLootActive && operator.id === 'op-05' ? (starBonuses.wenmoDoubleLootQualityBoost ?? 0) : 0;
        if (doubleLootActive) setDoubleLootActive(false);

        const luojiNeed = starBonuses.luojiLootComboNeed ?? 3;
        const luojiBonus = starBonuses.luojiLootComboBonus ?? 3;
        const effectiveCombo =
          nextCombo + (operator.id === 'op-02' && nextCombo >= luojiNeed ? luojiBonus : 0) + doubleLootQualityBoost;

        const drops: LootItem[] = [];
        for (let i = 0; i < lootCount; i++) {
          const drop = rollLoot(zone, effectiveCombo, wave, valBonus, isBossQuestion);
          drops.push(drop);
        }
        setRecentLoot(drops);
        const hasRed = drops.some((d) => d.rarity === 'red');
        const hasGold = drops.some((d) => d.rarity === 'gold');
        sfx.playLoot(hasRed ? 'red' : hasGold ? 'gold' : 'common');
        if (hasRed) {
          voice.playHq('loot_red', { priority: 'critical' });
        } else if (hasGold) {
          voice.playHq('loot_gold', { priority: 'high' });
        } else if (nextCombo === 3 || nextCombo === 5 || nextCombo === 8) {
          voice.playOperator(operator.id, 'combo', equippedSkinId, {
            priority: 'normal',
            cooldownKey: 'combat_combo',
            cooldownMs: 8000
          });
        }

        // Auto-place into SafeBox if there's an empty slot, else Backpack
        const free = Math.max(0, safeSlots - safeBox.length);
        setSafeBox(prev => [...prev, ...drops.slice(0, free)]);
        if (drops.length > free) setBackpack(prev => [...drops.slice(free), ...prev]);
      } else {
        sfx.playMiss();
        const roast = choice === 'TIMEOUT' ? '先看问题，再带着关键词回到材料。'
          : currentQ.bankId === 'logic_filling' ? '把正确选项代回原文，再读一遍转折前后。'
          : currentQ.bankId === 'analogy_reasoning' ? '用一句话连接题干词语，再对照选项的顺序。'
          : MISS_ROASTS[Math.floor(Math.random() * MISS_ROASTS.length)];
        setRoastLine(roast);
        setCombo(0);
        setRecentLoot([]);
        setShake(true);
        window.setTimeout(() => setShake(false), 400);

        setDoubleLootActive(false);
        const nextArmor = armor - 1;
        setArmor(nextArmor);
        if (nextArmor <= 0) {
          voice.playHq('mia', { priority: 'critical' });
          setFinalOutcome('mia');
          setPhase('summary');
        } else if (nextArmor === 1) {
          voice.playHq('low_armor', { priority: 'high' });
        } else {
          voice.playOperator(operator.id, 'miss', equippedSkinId, {
            priority: 'normal', cooldownKey: 'combat_miss', cooldownMs: 12000
          });
        }
      }
    },
    [qIndex, selectedOpt, phase, currentQ, combo, operator.id, equippedSkinId, zone, wave, doubleLootActive,
     safeSlots, safeBox.length, skillChargeNeed, starBonuses, armor, isBossQuestion]
  );

  useEffect(() => {
    if (phase !== 'fighting' || isAnswered || paused || showBagModal) return;
    const t = window.setTimeout(() => {
      if (frozenSec > 0) setFrozenSec(frozenSec - 1);
      else if (timeLeft <= 1) {
        setTimeLeft(0);
        handleTimeoutOrAnswer('TIMEOUT');
      } else setTimeLeft(timeLeft - 1);
    }, 1000);
    return () => window.clearTimeout(t);
  }, [qIndex, phase, isAnswered, paused, showBagModal, timeLeft, frozenSec, handleTimeoutOrAnswer]);

  const handleActivateSkill = useCallback(() => {
    if (skillCharge < skillChargeNeed || isAnswered || phase !== 'fighting') return;
    sfx.playSkill();
    voice.playOperator(operator.id, 'skill', equippedSkinId, { priority: 'high' });
    setSkillCharge(0);

    if (operator.skillType === 'eliminate2') {
      const wrongs = (['A', 'B', 'C', 'D'] as const).filter(
        (k) => k !== currentQ.answer && currentQ[k] && !eliminatedOpts.includes(k)
      );
      const picked = wrongs.sort(() => Math.random() - 0.5).slice(0, 2);
      setEliminatedOpts((prev) => [...prev, ...picked]);
    } else if (operator.skillType === 'freezeTime') {
      setFrozenSec(starBonuses.luojiFreezeSec ?? 25);
    } else if (operator.skillType === 'showHint') {
      const sentences = currentQ.explanation.split(/[。\n]/).filter((s) => s.trim().length > 0);
      const count = starBonuses.fazhengHintSentences ?? 1;
      const snippet = sentences.slice(0, count).join('。') || currentQ.explanation.slice(0, 60);
      setHintText(`情报解码提示：${snippet}……`);
      if (starBonuses.fazhengHintExtraSec) {
        setTimeLeft((t) => t + (starBonuses.fazhengHintExtraSec || 0));
      }
      if (starBonuses.fazhengHintEliminateCount && starBonuses.fazhengHintEliminateCount > 0) {
        const wrongs = (['A', 'B', 'C', 'D'] as const).filter(
          (k) => k !== currentQ.answer && currentQ[k] && !eliminatedOpts.includes(k)
        );
        const picked = wrongs.sort(() => Math.random() - 0.5).slice(0, starBonuses.fazhengHintEliminateCount);
        setEliminatedOpts((prev) => [...prev, ...picked]);
      }
    } else if (operator.skillType === 'skipSafe') {
      setBonusCoins((b) => b + (starBonuses.kexingSkipCoins ?? 12));
      if (info.checkpoint) {
        setPhase('extractChoice');
        return;
      }
      setQIndex((i) => i + 1);
      setTimeLeft(zone.timePerQuestion + (starBonuses.kexingNextExtraSec ?? 0));
      setEliminatedOpts([]);
      setHintText(null);
    } else if (operator.skillType === 'healArmor') {
      setArmor((a) => Math.min(maxArmor + 1, a + 1));
      setTimeLeft((t) => t + (starBonuses.anlanHealExtraSec ?? 10));
    } else if (operator.skillType === 'doubleLoot') {
      setDoubleLootActive(true);
    }
  }, [info.checkpoint, skillCharge, skillChargeNeed, isAnswered, phase, operator.id, operator.skillType, equippedSkinId, currentQ, eliminatedOpts, zone.timePerQuestion, maxArmor, starBonuses]);

  const handleNextQuestion = useCallback(() => {
    if (!isAnswered || armor <= 0) return;
    sfx.playClick();

    const completedInWave = info.checkpoint;
    if (completedInWave) {
      sfx.playExtract();
      voice.playHq('extract_ready', { priority: 'high' });
      setPhase('extractChoice');
      return;
    }

    setQIndex((i) => i + 1);
    setSelectedOpt(null);
    setEliminatedOpts([]);
    setHintText(null);
    setRecentLoot([]);
    setShowAnalysisModal(false);
    setFrozenSec(0);
    setTimeLeft(zone.timePerQuestion);
  }, [info.checkpoint, isAnswered, armor, qIndex, zone.waveSize, zone.timePerQuestion]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'fighting' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') {
        if (showAnalysisModal) setShowAnalysisModal(false);
        else if (showBagModal) setShowBagModal(false);
        else setPaused(v => !v);
        return;
      }
      if (paused || showAnalysisModal || showBagModal || (e.key === 'Enter' && e.target instanceof HTMLButtonElement && !e.target.disabled)) return;
      const k = e.key.toUpperCase();
      if (!isAnswered && ['A', 'B', 'C', 'D'].includes(k) && !eliminatedOpts.includes(k) && currentQ[k as 'A'|'B'|'C'|'D']) {
        handleTimeoutOrAnswer(k);
      } else if (!isAnswered && k === 'Q') {
        handleActivateSkill();
      } else if (isAnswered && e.key === 'Enter') {
        e.preventDefault();
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, showAnalysisModal, showBagModal, currentQ, phase, isAnswered, eliminatedOpts, handleTimeoutOrAnswer, handleActivateSkill, handleNextQuestion]);

  const moveToSafeBox = (item: LootItem) => {
    sfx.playClick();
    if (safeBox.length < safeSlots) {
      setBackpack((bp) => bp.filter((x) => x.instanceId !== item.instanceId));
      setSafeBox((sb) => [...sb, item]);
    } else if (safeBox.length > 0) {
      // Swap with lowest-value item in safeBox
      const sorted = [...safeBox].sort((a, b) => a.value - b.value);
      const evicted = sorted[0];
      setSafeBox((sb) => [...sb.filter((x) => x.instanceId !== evicted.instanceId), item]);
      setBackpack((bp) => [evicted, ...bp.filter((x) => x.instanceId !== item.instanceId)]);
    }
  };

  const totalBagValue = useMemo(
    () => [...safeBox, ...backpack].reduce((s, item) => s + item.value, 0),
    [safeBox, backpack]
  );

  const confirmExtraction = () => {
    sfx.playExtract();
    if (equippedSkinId === 'skin_yanyu_nightflight') {
      voice.playOperator(operator.id, 'extract_ok', equippedSkinId, { priority: 'critical' });
    } else {
      voice.playHq('extract_ok', { priority: 'critical' });
    }
    trackExtractionSuccess();
    setFinalOutcome('extracted');
    setPhase('summary');
  };

  const pushDeeper = () => {
    sfx.playSkill();
    setWave((w) => w + 1);
    setQIndex((i) => i + 1);
    setSelectedOpt(null);
    setEliminatedOpts([]);
    setHintText(null);
    setRecentLoot([]);
    setShowAnalysisModal(false);
    setFrozenSec(0);
    setTimeLeft(zone.timePerQuestion);
    setPhase('fighting');
  };

  // Settle once on reaching the debrief, even when the player reloads before leaving it.
  useEffect(() => {
    if (phase !== 'summary' || !finalOutcome || settled.current) return;
    settled.current = true;
    const extracted = finalOutcome === 'extracted';
    onFinishRaid({
      extracted,
      keptLoot: extracted ? [...safeBox, ...backpack] : [...safeBox],
      lostLoot: extracted ? [] : [...backpack],
      ...rewards,
      maxCombo,
      answeredRecords: records
    });
  }, [phase, finalOutcome, onFinishRaid, safeBox, backpack, rewards, maxCombo, records]);

  return (
    <div className={`combat-shell ${shake ? 'hit-shake' : ''}`}>
      <img
        src={zone.image}
        alt=""
        className="combat-bg"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />

      {/* Top Combat HUD */}
      <header className="combat-hud-top" inert={blocked}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              padding: '4px 10px',
              background: 'rgba(34,255,102,0.14)',
              border: '1px solid var(--green)',
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              color: 'var(--green)',
              fontWeight: 800
            }}
          >
            {zone.name} · WAVE {wave}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 800 }}>
            接敌 {String(info.position).padStart(2, '0')} / {String(info.size).padStart(2, '0')}
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>[{currentQ.bankName}]</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            className="stat-pill"
            style={{
              borderColor: frozenSec > 0 ? 'var(--blue)' : timeLeft <= 10 ? 'var(--red)' : 'var(--border-subtle)',
              color: frozenSec > 0 ? 'var(--blue)' : timeLeft <= 10 ? 'var(--red)' : '#fff'
            }}
          >
            <Clock size={14} />
            {frozenSec > 0 ? `冻结 ${frozenSec}s` : `${timeLeft}s`}
          </div>

          <div className="stat-pill" style={{ color: isOverdrive ? 'var(--amber)' : '#fff', borderColor: isOverdrive ? 'var(--amber)' : undefined }}>
            <Flame size={14} color={isOverdrive ? '#ff3b4e' : '#f5b041'} />
            {isOverdrive ? `火力全开 ×${combo}` : `连击 ×${combo}`}
          </div>

          <button className="stat-pill gold field-bag" onClick={() => setShowBagModal(true)}>
            <Package size={14} /> 背包 {totalBagValue} 币
          </button>

          <button className="btn-secondary" style={{padding:'6px 10px'}} onClick={() => setPaused(true)}>暂停</button>
        </div>
      </header>

      {/* Main Combat Body */}
      <div className="combat-body" inert={blocked}>
        {/* Left Operator + Armor + Skill + SafeBox/Backpack */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="tac-panel" style={{ padding: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '84px 1fr', gap: 12, alignItems: 'center' }}>
              <OperatorAvatar
                operator={operator}
                imageSrc={operatorImage}
                frameImage={frameImage}
                starLevel={operatorStar}
                height={104}
                compact
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>
                  {operator.name}{' '}
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: operator.accent }}>
                    {operator.code}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                  <Shield size={14} color={armor <= 1 ? '#ff3b4e' : '#22ff66'} />
                  <div style={{ display: 'flex', gap: 4, flex: 1 }}>
                    {Array.from({ length: Math.max(maxArmor, armor) }).map((_, idx) => (
                      <div
                        key={idx}
                        style={{
                          flex: 1,
                          height: 10,
                          background: idx < armor ? (armor <= 1 ? 'var(--red)' : 'var(--green)') : 'rgba(255,255,255,0.1)',
                          boxShadow: idx < armor ? '0 0 8px rgba(34,255,102,0.35)' : 'none'
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 6 }}>
                  护甲：{armor} / {maxArmor}
                </div>
              </div>
            </div>

            {/* Active Skill Button */}
            <button
              className={skillCharge >= skillChargeNeed && !isAnswered ? 'btn-primary pulse-green' : 'btn-secondary'}
              disabled={skillCharge < skillChargeNeed || isAnswered}
              onClick={handleActivateSkill}
              style={{ width: '100%', marginTop: 12, padding: '9px 12px', fontSize: 12 }}
            >
              <Zap size={14} />
              [Q] {operator.skillTitle} ({skillCharge}/{skillChargeNeed})
            </button>
            {doubleLootActive && (
              <div style={{ fontSize: 11, color: 'var(--amber)', marginTop: 6, textAlign: 'center' }}>
                ★ 双倍摸金已激活：本题答对必出 2 箱！
              </div>
            )}
          </div>

          {/* Compact Bag & SafeBox Trigger (Opens Secondary Manager Drawer!) */}
          <button
            className="tac-panel"
            onClick={() => {
              sfx.playClick();
              setShowBagModal(true);
            }}
            style={{
              padding: 10,
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: 'rgba(245,176,65,0.45)',
              color: '#fff'
            }}
          >
            <div className="tac-panel-title" style={{ color: 'var(--amber)', marginBottom: 6 }}>
              <span>
                <Lock size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
                安全箱 {safeBox.length}/{safeSlots} · 背包 {backpack.length}
              </span>
              <span style={{ color: 'var(--green)' }}>管理 →</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', display: 'flex', justifyContent: 'space-between' }}>
              <span>
                {safeBox.length > 0 ? `保底：${safeBox[0].name}` : '答对开箱自动塞入安全箱'}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--amber)', fontWeight: 700 }}>
                {totalBagValue}币
              </span>
            </div>
          </button>
        </aside>

        {/* Right Question & Combat Feedback Area */}
        <main
          className={`tac-panel combat-main-col ${isOverdrive ? 'overdrive-glow' : ''}`}
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}
        >
          <div>
            {/* Mobile Compact Armor + Skill Bar */}
            <div className="mobile-combat-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Shield size={15} color={armor <= 1 ? '#ff3b4e' : '#22ff66'} />
                <div style={{ display: 'flex', gap: 3 }}>
                  {Array.from({ length: Math.max(maxArmor, armor) }).map((_, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: 16,
                        height: 8,
                        display: 'inline-block',
                        background: idx < armor ? (armor <= 1 ? 'var(--red)' : 'var(--green)') : 'rgba(255,255,255,0.12)'
                      }}
                    />
                  ))}
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
                  {operator.name}
                </span>
              </div>
              <button
                className={skillCharge >= skillChargeNeed && !isAnswered ? 'btn-primary pulse-green' : 'btn-secondary'}
                disabled={skillCharge < skillChargeNeed || isAnswered}
                onClick={handleActivateSkill}
                style={{ padding: '6px 10px', fontSize: 11 }}
              >
                <Zap size={13} />
                {operator.skillTitle} ({skillCharge}/{skillChargeNeed})
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--green)' }}>
                  TARGET INTEL // {currentQ.bankName}
                </span>
                {isBossQuestion && (
                  <span
                    style={{
                      padding: '2px 8px',
                      background: 'rgba(255,59,78,0.18)',
                      border: '1px solid var(--red)',
                      color: '#ff6b7a',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      fontWeight: 800
                    }}
                  >
                    ★ 撤离点守卫 · 必出紫装以上
                  </span>
                )}
              </div>
              <button
                className="icon-btn"
                onClick={() => {
                  sfx.playClick();
                  onToggleFavorite(currentQ.id);
                }}
              >
                <Star
                  size={14}
                  fill={favoriteIds.includes(currentQ.id) ? '#f5b041' : 'none'}
                  color={favoriteIds.includes(currentQ.id) ? '#f5b041' : '#8aa095'}
                />
                收藏
              </button>
            </div>

            <div className="question-stem-box" key={currentQ.id}>
              {currentQ.question}
            </div>

            {hintText && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 12px',
                  background: 'rgba(245,176,65,0.12)',
                  border: '1px solid var(--amber)',
                  color: 'var(--amber)',
                  fontSize: 13
                }}
              >
                <Sparkles size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
                {hintText}
              </div>
            )}

            {/* Options A/B/C/D */}
            <div className="options-grid" style={{ marginTop: 14 }}>
              {(['A', 'B', 'C', 'D'] as const)
                .filter((k) => Boolean(currentQ[k]))
                .map((k) => {
                  const eliminated = eliminatedOpts.includes(k);
                  let cls = 'option-btn';
                  if (eliminated && !isAnswered) cls += ' eliminated';
                  if (isAnswered) {
                    if (k === currentQ.answer) cls += ' correct';
                    else if (k === selectedOpt) cls += ' wrong';
                  }
                  return (
                    <button
                      key={k}
                      className={cls}
                      disabled={isAnswered || eliminated}
                      onClick={() => handleTimeoutOrAnswer(k)}
                    >
                      <span className="opt-key">{k}</span>
                      <span>{currentQ[k]}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Post-Answer Compact Single-Screen Feedback + Analysis Modal Trigger */}
          {isAnswered && (
            <div
              className="loot-pop answer-strip" role="status"
              style={{
                padding: '10px 12px',
                background: isCorrect ? 'rgba(34,255,102,0.08)' : 'rgba(255,59,78,0.1)',
                border: `1px solid ${isCorrect ? 'var(--green)' : 'var(--red)'}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {isCorrect ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--green)', fontWeight: 900, fontSize: 13 }}>
                      <CheckCircle2 size={16} /> 命中！
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#ff6b7a', fontWeight: 900, fontSize: 13 }}>
                      <AlertTriangle size={16} /> {selectedOpt === 'TIMEOUT' ? '超时' : '未命中'} · 正解 {currentQ.answer}
                    </span>
                  )}

                  {recentLoot.map((item) => {
                    const meta = RARITY_META[item.rarity];
                    return (
                      <span
                        key={item.instanceId}
                        onClick={() => {
                          sfx.playClick();
                          setShowBagModal(true);
                        }}
                        style={{
                          padding: '3px 8px',
                          background: meta.bg,
                          border: `1px solid ${meta.color}`,
                          fontSize: 11,
                          fontWeight: 800,
                          color: '#fff',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ color: meta.color }}>[{meta.label}]</span> {item.name} +{item.value}
                      </span>
                    );
                  })}

                  {roastLine && !isCorrect && (
                    <span style={{ fontSize: 11, color: '#ffb4bc' }}>“{roastLine}”</span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 10px', fontSize: 12 }}
                    onClick={() => {
                      sfx.playClick();
                      setShowAnalysisModal(true);
                    }}
                  >
                    <BookOpen size={13} /> 解析
                  </button>

                  {armor > 0 && (
                    <button className="btn-primary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={handleNextQuestion}>
                      {info.checkpoint ? '前往撤离点' : '继续接敌'}
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {paused && phase === 'fighting' && (
        <div className="modal-backdrop">
          <div className="modal-card field-pause" role="dialog" aria-label="暂停行动">
            <h2>行动暂停</h2>
            <p>倒计时已停止。弃包将失去背包物资，安全箱内的物品会保留。</p>
            <p>A–D 选择答案　 Q 技能　 Enter 下一题　 Esc 暂停</p>
            <button className="btn-danger" onClick={() => { setPaused(false); setFinalOutcome('mia'); setPhase('summary'); }}><LogOut size={14}/> 确认弃包</button>
            <button className="btn-primary" onClick={() => setPaused(false)}>继续行动</button>
          </div>
        </div>
      )}
      {/* Secondary Modal: Full Tactical Analysis */}
      {showAnalysisModal && (
        <div className="modal-backdrop" onClick={() => setShowAnalysisModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--amber)' }}>
                战术复盘 · 正确答案 {currentQ.answer}
              </div>
              <button className="icon-btn" onClick={() => { sfx.playClose(); setShowAnalysisModal(false); }}>
                <X size={16} />
              </button>
            </div>
            <div data-scroll style={{ fontSize: 13, color: '#d7ece0', lineHeight: 1.75, whiteSpace: 'pre-line', maxHeight: '55vh', overflowY: 'auto' }}>
              {currentQ.explanation}
            </div>
          </div>
        </div>
      )}

      {/* Secondary Modal: SafeBox & Backpack Manager */}
      {showBagModal && (
        <div className="modal-backdrop" onClick={() => setShowBagModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--amber)' }}>
                战利品整理 · 安全箱 ({safeBox.length}/{safeSlots}) / 背包 ({backpack.length})
              </div>
              <button className="icon-btn" onClick={() => { sfx.playClose(); setShowBagModal(false); }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ fontSize: 11, color: 'var(--green)', marginBottom: 6 }}>安全箱（撤离失败 100% 保留）：</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 12 }}>
              {safeBox.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>空</div>
              ) : (
                safeBox.map((item) => {
                  const meta = RARITY_META[item.rarity];
                  return (
                    <div key={item.instanceId} style={{ padding: '6px 10px', background: meta.bg, borderLeft: `3px solid ${meta.color}`, display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span>[{meta.label}] {item.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--amber)' }}>{item.value} 币</span>
                    </div>
                  );
                })
              )}
            </div>

            <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 6 }}>战术背包（点击任意物品一键移入/置换进安全箱）：</div>
            <div data-scroll style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 160, overflowY: 'auto' }}>
              {backpack.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>背包暂无物资</div>
              ) : (
                backpack.map((item) => {
                  const meta = RARITY_META[item.rarity];
                  return (
                    <button
                      key={item.instanceId}
                      onClick={() => moveToSafeBox(item)}
                      style={{
                        padding: '6px 10px',
                        background: meta.bg,
                        border: `1px solid ${meta.color}55`,
                        borderLeft: `3px solid ${meta.color}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12,
                        color: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      <span>[{meta.label}] {item.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--amber)' }}>移入安全箱 ({item.value}币)</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Wave Clear Extraction Decision Modal */}
      {phase === 'extractChoice' && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ borderColor: 'var(--green)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--green)', letterSpacing: 2 }}>
              EXTRACTION BEACON ACTIVE // WAVE {wave} CLEARED
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>撤离点已开放！</h2>
            <p style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 8, lineHeight: 1.6 }}>
              当前你携带有 <strong style={{ color: 'var(--amber)' }}>{safeBox.length + backpack.length}</strong> 件物资（总估值{' '}
              <strong style={{ color: 'var(--amber)' }}>{totalBagValue} 小星币</strong>），剩余护甲{' '}
              <strong style={{ color: 'var(--green)' }}>{armor} 格</strong>。
            </p>
            {!info.last && <div className="risk-line">
              <span>安全箱保底 <b>{safeBox.reduce((sum, i) => sum + i.value, 0)}</b> 币</span>
              <span>失败损失 <b>{backpack.reduce((sum, i) => sum + i.value, 0)}</b> 币</span>
              <button className="icon-btn" onClick={() => {
                const sorted = [...safeBox, ...backpack].sort((a,b) => b.value - a.value);
                setSafeBox(sorted.slice(0, safeSlots));
                setBackpack(sorted.slice(safeSlots));
                sfx.playClick();
              }} disabled={!backpack.length || Math.max(...backpack.map(i => i.value)) <= Math.min(...safeBox.map(i => i.value))}>
                优先保护高价物资
              </button>
            </div>}
            <p className="risk-tip">{info.last ? '本组题目已全部完成，可以撤离。' :
              '下一波还有 ' + Math.min(zone.waveSize, questions.length - qIndex - 1) + ' 题，金色与红色物资掉落机会提升。'}</p>
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <button className="btn-primary" style={{flex:1}} onClick={confirmExtraction}>呼叫撤离 · 带出全部</button>
              {!info.last && <button className="btn-secondary" onClick={pushDeeper}>深入第 {wave + 1} 波 →</button>}
            </div>
          </div>
        </div>
      )}

      {/* Final Raid Summary Modal */}
      {phase === 'summary' && (
        <div className="modal-backdrop">
          <div
            className="modal-card"
            style={{ borderColor: finalOutcome === 'extracted' ? 'var(--green)' : 'var(--red)' }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                letterSpacing: 2,
                color: finalOutcome === 'extracted' ? 'var(--green)' : 'var(--red)'
              }}
            >
              {finalOutcome === 'extracted' ? 'MISSION ACCOMPLISHED // 撤离成功' : 'MISSING IN ACTION // 行动失败'}
            </div>
            <h2 style={{ fontSize: 28, fontWeight: 900, marginTop: 6 }}>
              {finalOutcome === 'extracted' ? '满载上岸！' : armor <= 0 ? '护甲击穿 · 仅保住安全箱' : '行动中止 · 已弃包'}
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 16 }}>
              <div style={{ padding: 10, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>本局答题</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 800 }}>
                  {records.filter((r) => r.correct).length} / {records.length}
                </div>
              </div>
              <div style={{ padding: 10, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>带出藏品</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 800, color: 'var(--green)' }}>
                  {finalOutcome === 'extracted' ? safeBox.length + backpack.length : safeBox.length} 件
                </div>
              </div>
              <div style={{ padding: 10, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>击杀赏金</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 800, color: 'var(--amber)' }}>
                  +{rewards.bonusCoins} 币
                </div>
              </div>
            </div>

            {finalOutcome === 'mia' && backpack.length > 0 && (
              <div style={{ marginTop: 12, fontSize: 12, color: '#ff6b7a' }}>
                背包内 {backpack.length} 件未放进安全箱的物资已遗失，安全箱内 {safeBox.length} 件已成功带回仓库。
              </div>
            )}

            <div className="debrief">
              <strong>战后复盘　{records.length ? Math.round(correctCount / records.length * 100) + '% 命中' : '未作答'}　·　+{rewards.xpGained} XP</strong>
              {mistakes.length > 0 && <p>展开回看错题，回到基地后可重新挑战。</p>}
              {mistakes.map(r => {
                const q = questions.find(item => item.id === r.questionId)!;
                return <details key={q.id}>
                  <summary>{q.bankName}　{r.choice === 'TIMEOUT' ? '超时' : '选了 '+r.choice}　→　正确 {q.answer}</summary>
                  <p>{q.question}</p>
                  {(['A','B','C','D'] as const).filter(k => k === q.answer || k === r.choice).map(k =>
                    <p key={k} style={{color:k === q.answer ? 'var(--green)' : '#ffa497'}}>{k}　{q[k]}</p>)}
                  <p>{q.explanation}</p>
                </details>;
              })}
            </div>
            {firstRaid && records.length > 0 && (
              <div
                style={{
                  marginTop: 12,
                  padding: '8px 12px',
                  background: 'rgba(245, 176, 65, 0.14)',
                  border: '1px solid rgba(245, 176, 65, 0.55)',
                  color: '#f5b041',
                  fontSize: 12,
                  fontWeight: 700
                }}
              >
                首局行动奖励：额外获赠「空投密钥 ×1」，可前往「战利品仓 → 战术空投」免费体验一次开箱！
              </div>
            )}

            {saveError && <p className="bank-alert" role="alert">本机保存失败，请返回基地并在设置中导出存档。</p>}
            <button className="btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={onReturn}>
              返回行动基地
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
