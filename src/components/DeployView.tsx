import React, { useState } from 'react';
import { ArrowRight, CheckSquare, Crosshair, Shield, Square } from 'lucide-react';
import { SUPPLIES, ZONE_MAPS } from '../data/gameData';
import { BankManifestItem, Operator, PlayerProfile, ZoneMap } from '../types';
import { sfx } from '../utils/sound';

export interface RaidConfig {
  zone: ZoneMap;
  bankId: string; // 'all' | 'wrong' | specific bank id
  equippedSupplies: string[];
}

interface Props {
  profile: PlayerProfile;
  banks: BankManifestItem[];
  selectedOperator: Operator;
  onStartRaid: (cfg: RaidConfig) => void;
}

export const DeployView: React.FC<Props> = ({ profile, banks, selectedOperator, onStartRaid }) => {
  const [zoneId, setZoneId] = useState<string>(ZONE_MAPS[0].id);
  const [bankId, setBankId] = useState<string>('all');
  const [equipped, setEquipped] = useState<string[]>([]);

  const zone = ZONE_MAPS.find((z) => z.id === zoneId) || ZONE_MAPS[0];
  const canAffordEntry = profile.hafuCoins >= zone.entryFee;
  const wrongDisabled = bankId === 'wrong' && profile.wrongIds.length === 0;

  const toggleSupply = (id: string) => {
    if ((profile.supplies[id] || 0) <= 0) return;
    sfx.playClick();
    setEquipped((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="deploy-grid">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Step 1: Zone Map Selection */}
        <div className="tac-panel">
          <div className="tac-panel-title">
            <span>01 // 选择空降战区（难度与爆率）</span>
            <span>SELECT EXTRACTION ZONE</span>
          </div>
          <div className="zone-grid">
            {ZONE_MAPS.map((m) => {
              const active = m.id === zone.id;
              const diffColor =
                m.difficulty === '绝密' ? 'var(--red)' : m.difficulty === '机密' ? 'var(--amber)' : 'var(--green)';
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    sfx.playTab();
                    setZoneId(m.id);
                  }}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    textAlign: 'left',
                    padding: 14,
                    minHeight: 168,
                    background: active
                      ? 'linear-gradient(160deg, rgba(34,255,102,0.16), rgba(8,14,11,0.95))'
                      : 'rgba(12,18,15,0.92)',
                    border: active ? '1.5px solid var(--green)' : '1px solid var(--border-subtle)',
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <img
                    src={m.image}
                    alt=""
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      opacity: 0.25,
                      pointerEvents: 'none'
                    }}
                  />
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontFamily: 'var(--font-mono)',
                          padding: '2px 7px',
                          background: `${diffColor}22`,
                          border: `1px solid ${diffColor}`,
                          color: diffColor
                        }}
                      >
                        {m.difficulty}
                      </span>
                      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--amber)' }}>
                        倍率 ×{m.rewardMultiplier}
                      </span>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 900, marginTop: 10 }}>{m.name}</div>
                    <div style={{ fontSize: 12, color: '#b7ccc0', marginTop: 6, lineHeight: 1.5 }}>{m.desc}</div>
                  </div>

                  <div
                    style={{
                      position: 'relative',
                      zIndex: 2,
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      color: 'var(--text-dim)',
                      marginTop: 12,
                      paddingTop: 8,
                      borderTop: '1px solid rgba(255,255,255,0.08)'
                    }}
                  >
                    <span>护甲 {m.baseArmor} / 限时 {m.timePerQuestion}s</span>
                    <span style={{ color: m.entryFee > 0 ? 'var(--amber)' : 'var(--green)' }}>
                      {m.entryFee > 0 ? `战备费 ${m.entryFee}` : '免费入场'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Question Bank Pool */}
        <div className="tac-panel">
          <div className="tac-panel-title">
            <span>02 // 选择交火题库弹药池</span>
            <span>QUESTION POOL</span>
          </div>
          <div className="bank-grid">
            <button
              onClick={() => {
                sfx.playClick();
                setBankId('all');
              }}
              className="mode-card"
              style={{
                padding: 12,
                borderColor: bankId === 'all' ? 'var(--green)' : undefined,
                background: bankId === 'all' ? 'rgba(34,255,102,0.12)' : undefined
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 14 }}>全模块混合实战</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>
                8 大题库随机混出 · 共 {banks.reduce((s, b) => s + b.count, 0)} 题
              </div>
            </button>

            <button
              onClick={() => {
                sfx.playClick();
                setBankId('wrong');
              }}
              className="mode-card"
              style={{
                padding: 12,
                borderColor: bankId === 'wrong' ? 'var(--red)' : undefined,
                background: bankId === 'wrong' ? 'rgba(255,59,78,0.12)' : undefined
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 14, color: '#ff6b7a' }}>错题复仇清剿</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>
                专项消灭错题本 · 当前 {profile.wrongIds.length} 题
              </div>
            </button>

            {banks.map((b) => {
              const active = bankId === b.id;
              const isSpec = selectedOperator.bankIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  onClick={() => {
                    sfx.playClick();
                    setBankId(b.id);
                  }}
                  className="mode-card"
                  style={{
                    padding: 12,
                    borderColor: active ? 'var(--green)' : isSpec ? `${selectedOperator.accent}88` : undefined,
                    background: active ? 'rgba(34,255,102,0.12)' : undefined
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontWeight: 800, fontSize: 14 }}>{b.name}</span>
                    {isSpec && (
                      <span style={{ fontSize: 10, color: selectedOperator.accent, fontFamily: 'var(--font-mono)' }}>
                        ★专精
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>
                    专项突破 · {b.count} 题
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Summary & Tactical Supplies */}
      <aside className="tac-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <div className="tac-panel-title">
            <span>03 // 携带战术补给</span>
            <span>LOADOUT</span>
          </div>

          <div style={{ padding: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>出战干员</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#fff', marginTop: 2 }}>
              {selectedOperator.code} {selectedOperator.name} ·{' '}
              <span style={{ color: selectedOperator.accent, fontSize: 12 }}>{selectedOperator.skillTitle}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SUPPLIES.map((s) => {
              const owned = profile.supplies[s.id] || 0;
              const checked = equipped.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggleSupply(s.id)}
                  disabled={owned <= 0}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: 10,
                    background: checked ? 'rgba(34,255,102,0.12)' : 'rgba(255,255,255,0.02)',
                    border: checked ? '1px solid var(--green)' : '1px solid var(--border-subtle)',
                    color: owned > 0 ? '#fff' : '#586c63',
                    cursor: owned > 0 ? 'pointer' : 'not-allowed',
                    textAlign: 'left'
                  }}
                >
                  {checked ? <CheckSquare size={16} color="#22ff66" /> : <Square size={16} />}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
                      <span>{s.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: owned > 0 ? 'var(--amber)' : '#586c63' }}>
                        库存 ×{owned}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 3 }}>{s.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
            <span style={{ color: 'var(--text-dim)' }}>部署战区</span>
            <span style={{ fontWeight: 700 }}>{zone.name}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 12 }}>
            <span style={{ color: 'var(--text-dim)' }}>入场战备费</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: canAffordEntry ? 'var(--amber)' : 'var(--red)' }}>
              {zone.entryFee} 哈夫币
            </span>
          </div>

          {wrongDisabled && (
            <div style={{ fontSize: 12, color: 'var(--red)', marginBottom: 10 }}>
              当前错题本为空，请先去战区刷题或切换其他题库。
            </div>
          )}

          <button
            className="btn-primary pulse-green"
            style={{ width: '100%' }}
            disabled={!canAffordEntry || wrongDisabled}
            onClick={() => {
              sfx.playSkill();
              onStartRaid({ zone, bankId, equippedSupplies: equipped });
            }}
          >
            <Crosshair size={16} />
            立即空降部署
            <ArrowRight size={16} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
            <Shield size={13} />
            <span>安全箱物资即使撤离失败也不会遗失</span>
          </div>
        </div>
      </aside>
    </div>
  );
};
