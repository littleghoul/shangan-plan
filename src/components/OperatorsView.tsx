import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpCircle, Check, Lock, Sparkles, Star, Zap } from 'lucide-react';
import { AIRDROP_POOL_CONFIG, AIRDROP_SKINS } from '../data/airdropConfig';
import { OPERATORS } from '../data/gameData';
import { OperatorStarLevel, PlayerProfile } from '../types';
import {
  getEffectiveOperatorImage,
  getEquippedFrameImage,
  getOperatorStarBonuses,
  getOperatorStarLevel
} from '../utils/airdropEngine';
import { sfx } from '../utils/sound';
import { voice } from '../utils/voice';
import { OperatorAvatar } from './OperatorAvatar';

interface Props {
  profile: PlayerProfile;
  onSelectOperator: (id: string) => void;
  onConfirmAndReturn: (id: string) => void;
  onUnlockOperator: (id: string, cost: number) => void;
  onUpgradeOperatorStar: (operatorId: string) => void;
  onEquipSkin: (operatorId: string, skinId: string | null) => void;
}

export const OperatorsView: React.FC<Props> = ({
  profile,
  onSelectOperator,
  onConfirmAndReturn,
  onUnlockOperator,
  onUpgradeOperatorStar,
  onEquipSkin
}) => {
  const [inspectId, setInspectId] = useState(profile.selectedOperatorId);
  const pendingVoice = useRef<number | undefined>(undefined);
  const cancelPreview = () => {
    window.clearTimeout(pendingVoice.current);
    voice.stop();
  };
  useEffect(() => () => window.clearTimeout(pendingVoice.current), []);

  const inspect = (id: string) => {
    setInspectId(id);
    cancelPreview();
    pendingVoice.current = window.setTimeout(() => {
      voice.playOperator(id, 'select', profile.equippedSkins?.[id], { priority: 'low' });
    }, 130);
  };

  const op = OPERATORS.find((o) => o.id === inspectId) || OPERATORS[0];
  const isUnlocked = profile.unlockedOperators.includes(op.id);
  const isSelected = profile.selectedOperatorId === op.id;

  const currentStar = getOperatorStarLevel(profile, op.id);
  const currentTier = getOperatorStarBonuses(op.id, currentStar);
  const nextStar = currentStar < 3 ? ((currentStar + 1) as OperatorStarLevel) : null;
  const nextTier = nextStar ? getOperatorStarBonuses(op.id, nextStar) : null;
  const nextChipCost = nextStar ? AIRDROP_POOL_CONFIG.chipCostsByTargetStar[nextStar as 2 | 3] : 0;
  const canUpgrade = isUnlocked && nextStar !== null && profile.operatorChips >= nextChipCost;

  const opSkins = AIRDROP_SKINS.filter((s) => s.operatorId === op.id && profile.unlockedSkins.includes(s.id));
  const equippedSkinId = profile.equippedSkins?.[op.id] || null;
  const effectiveImage = getEffectiveOperatorImage(op, profile);
  const equippedFrame = getEquippedFrameImage(profile);

  const relatedStats = op.bankIds.reduce(
    (acc, bid) => {
      const st = profile.bankStats[bid];
      if (st) {
        acc.answered += st.answered;
        acc.correct += st.correct;
      }
      return acc;
    },
    { answered: 0, correct: 0 }
  );
  const accPct = relatedStats.answered > 0 ? Math.round((relatedStats.correct / relatedStats.answered) * 100) : 0;

  return (
    <div className="operators-grid">
      {/* Left Roster List */}
      <div className="tac-panel operator-roster-panel">
        <div className="tac-panel-title">
          <span>特战干员名录 // 6 OPERATORS</span>
          <span style={{ color: 'var(--amber)' }}>芯片 ×{profile.operatorChips}</span>
        </div>
        <div className="operator-roster-list">
          {OPERATORS.map((item) => {
            const unlocked = profile.unlockedOperators.includes(item.id);
            const active = item.id === op.id;
            const star = getOperatorStarLevel(profile, item.id);
            return (
              <button
                key={item.id}
                className={`operator-roster-btn${active ? ' active' : ''}`}
                aria-pressed={active}
                onClick={() => inspect(item.id)}
                style={{
                  background: active ? 'rgba(34,255,102,0.14)' : 'rgba(255,255,255,0.02)',
                  border: active ? `1px solid ${item.accent}` : '1px solid var(--border-subtle)'
                }}
              >
                <div className="operator-roster-meta">
                  <div className="operator-roster-name">
                    <span className="operator-roster-code" style={{ color: item.accent }}>
                      {item.code}
                    </span>
                    {item.name}
                    <span style={{ fontSize: 10, color: '#f5b041', marginLeft: 4 }}>{'★'.repeat(star)}</span>
                  </div>
                  <div className="operator-roster-spec">{item.specialty}</div>
                </div>
                <div className="operator-roster-status">
                  {profile.selectedOperatorId === item.id ? (
                    <span style={{ fontSize: 10, color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>出战</span>
                  ) : active ? (
                    <span style={{ fontSize: 10, color: item.accent }}>{unlocked ? '预览' : '未招募'}</span>
                  ) : !unlocked ? (
                    <Lock size={13} color="#8aa095" />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Operator Spotlight */}
      <div className="tac-panel operator-spotlight">
        <div className="operator-avatar-col">
          <OperatorAvatar
            operator={op}
            imageSrc={effectiveImage}
            frameImage={equippedFrame}
            starLevel={currentStar}
            height="100%"
            className="operator-spotlight-avatar"
          />
        </div>

        <div className="operator-info-col">
          <div className="operator-header">
            <div className="operator-title-row">
              <h2 className="operator-name">{op.name}</h2>
              <span className="operator-role-tag" style={{ color: op.accent, borderColor: `${op.accent}55` }}>
                {op.code} // {op.role}{op.id === 'op-01' ? ' · 李由老师配音' : ''}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: '#f5b041',
                  padding: '2px 7px',
                  border: '1px solid rgba(245, 176, 65, 0.45)',
                  background: 'rgba(245, 176, 65, 0.1)'
                }}
              >
                {currentStar}★ {'★'.repeat(currentStar)}
              </span>
            </div>
            <p className="operator-quote">“{op.quote}”</p>
          </div>

          <div className="operator-details-body" key={op.id}>
            <div className="operator-skills-grid">
              <div className="operator-skill-card">
                <div className="operator-skill-title" style={{ color: 'var(--amber)' }}>
                  <Sparkles size={13} /> 被动天赋 · {op.passiveTitle}
                </div>
                <div className="operator-skill-desc">{currentTier.passiveText}</div>
              </div>

              <div
                className="operator-skill-card"
                style={{ background: 'rgba(34,255,102,0.06)', borderColor: `${op.accent}55` }}
              >
                <div className="operator-skill-title" style={{ color: op.accent }}>
                  <Zap size={13} /> 主动技能 · {op.skillTitle}（{currentTier.skillChargeNeed} 连击充能）
                </div>
                <div className="operator-skill-desc" style={{ color: '#d7ece0' }}>
                  {currentTier.skillText}
                </div>
              </div>
            </div>

            {/* Star Progression Panel */}
            <div className="operator-star-panel">
              <div className="operator-star-header">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#f5b041', fontWeight: 800 }}>
                  <Star size={13} fill="#f5b041" /> 干员升星（通用芯片 ×{profile.operatorChips}）
                </span>
                {nextStar && nextTier ? (
                  <button
                    className={canUpgrade ? 'btn-primary' : 'btn-secondary'}
                    disabled={!canUpgrade}
                    style={{ padding: '4px 10px', fontSize: 11 }}
                    onClick={() => {
                      cancelPreview();
                      sfx.playExtract();
                      voice.playOperator(op.id, 'upgrade', equippedSkinId, { priority: 'high' });
                      onUpgradeOperatorStar(op.id);
                    }}
                  >
                    <ArrowUpCircle size={12} />
                    消耗 {nextChipCost} 芯片升至 {nextStar}★
                  </button>
                ) : (
                  <span style={{ fontSize: 11, color: 'var(--green)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    MAX 3★ 已满星
                  </span>
                )}
              </div>
              <div className="operator-star-preview">
                {nextStar && nextTier ? (
                  <>
                    <span style={{ color: 'var(--text-dim)' }}>升至 {nextStar}★ 实战变化：</span>
                    <span style={{ color: '#e8f5ee', fontWeight: 700 }}>{nextTier.summary}</span>
                  </>
                ) : (
                  <span style={{ color: 'var(--text-dim)' }}>已解锁全部星级实战成长：{currentTier.summary}</span>
                )}
              </div>
            </div>

            {/* Unlocked Skin Switcher (e.g. 言羽 · 夜航) */}
            {opSkins.length > 0 && (
              <div className="operator-skin-row">
                <span style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>干员涂装：</span>
                <button
                  className={!equippedSkinId ? 'btn-primary' : 'btn-secondary'}
                  style={{ padding: '3px 9px', fontSize: 11 }}
                  onClick={() => {
                    cancelPreview();
                    onEquipSkin(op.id, null);
                    voice.playOperator(op.id, 'select', null, { priority: 'normal' });
                  }}
                >
                  默认涂装
                </button>
                {opSkins.map((skin) => {
                  const isEq = equippedSkinId === skin.id;
                  return (
                    <button
                      key={skin.id}
                      className={isEq ? 'btn-primary' : 'btn-secondary'}
                      style={{ padding: '3px 9px', fontSize: 11 }}
                      onClick={() => {
                        cancelPreview();
                        onEquipSkin(op.id, skin.id);
                        voice.playOperator(op.id, 'select', skin.id, { priority: 'normal' });
                      }}
                    >
                      {skin.shortName}
                      {isEq ? ' · 已装备' : ''}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="operator-mastery-box">
              <div className="operator-mastery-row">
                <span>专精领域：{op.specialty}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>
                  实战 {relatedStats.answered} 题 · 命中率 {accPct}%
                </span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${accPct}%`, background: op.accent }} />
              </div>
            </div>
          </div>

          <div className="operator-actions">
            {isUnlocked ? (
              <>
                <button
                  className="btn-primary pulse-green operator-confirm-btn"
                  onClick={() => {
                    cancelPreview();
                    onConfirmAndReturn(op.id);
                    voice.playOperator(op.id, 'select', equippedSkinId, { priority: 'normal' });
                  }}
                >
                  <Check size={15} />
                  {isSelected ? '确认出战并返回大厅' : `确认切换 ${op.name} 并返回`}
                </button>
                {!isSelected && (
                  <button
                    className="btn-secondary operator-secondary-btn"
                    onClick={() => {
                      cancelPreview();
                      onSelectOperator(op.id);
                      voice.playOperator(op.id, 'select', equippedSkinId, { priority: 'normal' });
                    }}
                  >
                    仅设为出战
                  </button>
                )}
              </>
            ) : (
              <button
                className="btn-primary operator-confirm-btn"
                disabled={profile.hafuCoins < op.unlockCost}
                onClick={() => {
                  sfx.playExtract();
                  onUnlockOperator(op.id, op.unlockCost);
                }}
              >
                <Lock size={15} />
                消耗 {op.unlockCost} 小星币招募干员
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
