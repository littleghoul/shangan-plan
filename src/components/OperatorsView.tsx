import React, { useState } from 'react';
import { Check, Lock, Sparkles, Zap } from 'lucide-react';
import { OPERATORS } from '../data/gameData';
import { PlayerProfile } from '../types';
import { sfx } from '../utils/sound';
import { OperatorAvatar } from './OperatorAvatar';

interface Props {
  profile: PlayerProfile;
  onSelectOperator: (id: string) => void;
  onConfirmAndReturn: (id: string) => void;
  onUnlockOperator: (id: string, cost: number) => void;
}

export const OperatorsView: React.FC<Props> = ({ profile, onSelectOperator, onConfirmAndReturn, onUnlockOperator }) => {
  const [inspectId, setInspectId] = useState(profile.selectedOperatorId);
  const op = OPERATORS.find((o) => o.id === inspectId) || OPERATORS[0];
  const isUnlocked = profile.unlockedOperators.includes(op.id);
  const isSelected = profile.selectedOperatorId === op.id;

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
        </div>
        <div className="operator-roster-list">
          {OPERATORS.map((item) => {
            const unlocked = profile.unlockedOperators.includes(item.id);
            const active = item.id === op.id;
            return (
              <button
                key={item.id}
                className={`operator-roster-btn${active ? ' active' : ''}`}
                onClick={() => {
                  sfx.playTab();
                  setInspectId(item.id);
                }}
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
                  </div>
                  <div className="operator-roster-spec">{item.specialty}</div>
                </div>
                <div className="operator-roster-status">
                  {profile.selectedOperatorId === item.id ? (
                    <span style={{ fontSize: 10, color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>出战</span>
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
          <OperatorAvatar operator={op} height="100%" className="operator-spotlight-avatar" />
        </div>

        <div className="operator-info-col">
          <div className="operator-header">
            <div className="operator-title-row">
              <h2 className="operator-name">{op.name}</h2>
              <span className="operator-role-tag" style={{ color: op.accent, borderColor: `${op.accent}55` }}>
                {op.code} // {op.role}
              </span>
            </div>
            <p className="operator-quote">“{op.quote}”</p>
          </div>

          <div className="operator-details-body">
            <div className="operator-skills-grid">
              <div className="operator-skill-card">
                <div className="operator-skill-title" style={{ color: 'var(--amber)' }}>
                  <Sparkles size={13} /> 被动天赋 · {op.passiveTitle}
                </div>
                <div className="operator-skill-desc">{op.passiveDesc}</div>
              </div>

              <div
                className="operator-skill-card"
                style={{ background: 'rgba(34,255,102,0.06)', borderColor: `${op.accent}55` }}
              >
                <div className="operator-skill-title" style={{ color: op.accent }}>
                  <Zap size={13} /> 主动技能 · {op.skillTitle}（连击 3 充能）
                </div>
                <div className="operator-skill-desc" style={{ color: '#d7ece0' }}>
                  {op.skillDesc}
                </div>
              </div>
            </div>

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
                    sfx.playSkill();
                    onConfirmAndReturn(op.id);
                  }}
                >
                  <Check size={15} />
                  {isSelected ? '确认出战并返回大厅' : `确认切换 ${op.name} 并返回`}
                </button>
                {!isSelected && (
                  <button
                    className="btn-secondary operator-secondary-btn"
                    onClick={() => {
                      sfx.playClick();
                      onSelectOperator(op.id);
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
