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
      <div className="tac-panel">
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
              className="operator-roster-btn"
              onClick={() => {
                sfx.playTab();
                setInspectId(item.id);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                background: active ? 'rgba(34,255,102,0.14)' : 'rgba(255,255,255,0.02)',
                border: active ? `1px solid ${item.accent}` : '1px solid var(--border-subtle)',
                color: '#fff',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', color: item.accent, marginRight: 6 }}>{item.code}</span>
                  {item.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{item.specialty}</div>
              </div>
              <div>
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
        <OperatorAvatar operator={op} height={390} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: op.accent, letterSpacing: 2 }}>
              {op.code} // {op.role}
            </div>
            <h2 style={{ fontSize: 32, fontWeight: 900, color: '#fff', marginTop: 4 }}>{op.name}</h2>
            <p style={{ color: '#b7ccc0', fontSize: 14, fontStyle: 'italic', marginTop: 8 }}>“{op.quote}”</p>
          </div>

          <div className="operator-skills-grid">
            <div style={{ padding: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--amber)', fontSize: 12, fontWeight: 700 }}>
                <Sparkles size={14} /> 被动天赋 · {op.passiveTitle}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 6, lineHeight: 1.6 }}>{op.passiveDesc}</div>
            </div>

            <div style={{ padding: 14, background: 'rgba(34,255,102,0.06)', border: `1px solid ${op.accent}55` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: op.accent, fontSize: 12, fontWeight: 700 }}>
                <Zap size={14} /> 主动技能 · {op.skillTitle}（连击 3 充能）
              </div>
              <div style={{ fontSize: 13, color: '#d7ece0', marginTop: 6, lineHeight: 1.6 }}>{op.skillDesc}</div>
            </div>
          </div>

          <div style={{ padding: 14, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
              <span>专精领域：{op.specialty}</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>
                实战 {relatedStats.answered} 题 · 命中率 {accPct}%
              </span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${accPct}%`, background: op.accent }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
            {isUnlocked ? (
              <>
                <button
                  className="btn-primary pulse-green"
                  onClick={() => {
                    sfx.playSkill();
                    onConfirmAndReturn(op.id);
                  }}
                >
                  <Check size={16} />
                  {isSelected ? '确认出战并返回大厅' : `确认切换 ${op.name} 并返回`}
                </button>
                {!isSelected && (
                  <button
                    className="btn-secondary"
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
                className="btn-primary"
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
