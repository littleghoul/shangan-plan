import React, { useState } from 'react';
import { ArrowRight, Check, Crosshair, Package, Shield, X } from 'lucide-react';
import { SUPPLIES, ZONE_MAPS } from '../data/gameData';
import { BankManifestItem, Operator, PlayerProfile, ZoneMap } from '../types';
import { sfx } from '../utils/sound';

export interface RaidConfig {
  zone: ZoneMap;
  bankId: string;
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
  const [showSupplyDrawer, setShowSupplyDrawer] = useState(false);

  const zone = ZONE_MAPS.find((z) => z.id === zoneId) || ZONE_MAPS[0];
  const canAffordEntry = profile.hafuCoins >= zone.entryFee;
  const wrongDisabled = bankId === 'wrong' && profile.wrongIds.length === 0;

  const toggleSupply = (id: string) => {
    if ((profile.supplies[id] || 0) <= 0) return;
    sfx.playClick();
    setEquipped((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="single-screen-deploy">
      {/* Left: Zones (top) + Pill Question Banks (bottom) — fits 100% in 1 landscape screen */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0, height: '100%' }}>
        {/* 01 Zone Maps */}
        <div className="tac-panel" style={{ padding: '10px 12px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div className="tac-panel-title" style={{ marginBottom: 6 }}>
            <span>01 // 选择空降战区</span>
            <span>倍率 · 护甲 · 限时</span>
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
                    padding: '8px 10px',
                    minHeight: 88,
                    background: active
                      ? 'linear-gradient(160deg, rgba(34,255,102,0.18), rgba(8,14,11,0.95))'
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
                      opacity: 0.28,
                      pointerEvents: 'none'
                    }}
                  />
                  <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', padding: '1px 5px', background: `${diffColor}22`, border: `1px solid ${diffColor}`, color: diffColor }}>
                      {m.difficulty}
                    </span>
                    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--amber)', fontWeight: 700 }}>
                      ×{m.rewardMultiplier}
                    </span>
                  </div>
                  <div style={{ position: 'relative', zIndex: 2, fontSize: 15, fontWeight: 900, marginTop: 4 }}>{m.name}</div>
                  <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 10, color: '#b7ccc0', marginTop: 4 }}>
                    <span>甲{m.baseArmor} · {m.timePerQuestion}s</span>
                    <span style={{ color: m.entryFee > 0 ? 'var(--amber)' : 'var(--green)' }}>
                      {m.entryFee > 0 ? `${m.entryFee}币` : '免费'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 02 Compact Pill Bank Selector (All 10 choices visible on 1 screen!) */}
        <div className="tac-panel" style={{ padding: '8px 10px', flex: 1 }}>
          <div className="tac-panel-title" style={{ marginBottom: 6 }}>
            <span>02 // 选择交火题库池</span>
            <span style={{ color: selectedOperator.accent }}>★ 为当前干员专精</span>
          </div>
          <div className="bank-pill-grid">
            <button
              className={`bank-pill ${bankId === 'all' ? 'active' : ''}`}
              onClick={() => {
                sfx.playClick();
                setBankId('all');
              }}
            >
              <span>全模块混合</span>
              <span className="pill-count">{banks.reduce((s, b) => s + b.count, 0)}</span>
            </button>

            <button
              className={`bank-pill wrong ${bankId === 'wrong' ? 'active' : ''}`}
              onClick={() => {
                sfx.playClick();
                setBankId('wrong');
              }}
            >
              <span>错题清剿</span>
              <span className="pill-count">{profile.wrongIds.length}</span>
            </button>

            {banks.map((b) => {
              const active = bankId === b.id;
              const isSpec = selectedOperator.bankIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  className={`bank-pill ${active ? 'active' : ''} ${isSpec ? 'spec' : ''}`}
                  onClick={() => {
                    sfx.playClick();
                    setBankId(b.id);
                  }}
                >
                  <span>{isSpec ? `★${b.shortName}` : b.shortName}</span>
                  <span className="pill-count">{b.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Fixed Action Column: Loadout Summary + Secondary Supply Drawer + Deploy CTA */}
      <aside className="tac-panel" style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <div className="tac-panel-title" style={{ marginBottom: 6 }}>
            <span>03 // 战备清单</span>
            <span>LOADOUT</span>
          </div>

          <div style={{ padding: '7px 9px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', marginBottom: 8 }}>
            <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>出战干员</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#fff', marginTop: 2 }}>
              {selectedOperator.code} {selectedOperator.name} ·{' '}
              <span style={{ color: selectedOperator.accent, fontSize: 11 }}>{selectedOperator.skillTitle}</span>
            </div>
          </div>

          {/* Compact 2x2 Quick Supply Toggles + Detail Drawer Trigger */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>携带补给（已选 {equipped.length}）</span>
            <button
              onClick={() => {
                sfx.playClick();
                setShowSupplyDrawer(true);
              }}
              style={{ background: 'none', border: 'none', color: 'var(--green)', fontSize: 11, cursor: 'pointer' }}
            >
              详情说明 →
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {SUPPLIES.map((s) => {
              const owned = profile.supplies[s.id] || 0;
              const checked = equipped.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggleSupply(s.id)}
                  disabled={owned <= 0}
                  style={{
                    padding: '6px 7px',
                    background: checked ? 'rgba(34,255,102,0.16)' : 'rgba(255,255,255,0.025)',
                    border: checked ? '1px solid var(--green)' : '1px solid var(--border-subtle)',
                    color: owned > 0 ? '#fff' : '#586c63',
                    cursor: owned > 0 ? 'pointer' : 'not-allowed',
                    textAlign: 'left',
                    fontSize: 11
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>{s.name.slice(0, 4)}</span>
                    {checked ? <Check size={12} color="#22ff66" /> : <span style={{ color: 'var(--amber)' }}>×{owned}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
            <span style={{ color: 'var(--text-dim)' }}>{zone.name} · 战备费</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: canAffordEntry ? 'var(--amber)' : 'var(--red)', fontWeight: 700 }}>
              {zone.entryFee} 小星币
            </span>
          </div>

          {wrongDisabled && (
            <div style={{ fontSize: 11, color: 'var(--red)', marginBottom: 6 }}>错题本为空，请先切换题库</div>
          )}

          <button
            className="btn-primary pulse-green"
            style={{ width: '100%', padding: '11px 12px', fontSize: 14 }}
            disabled={!canAffordEntry || wrongDisabled}
            onClick={() => {
              sfx.playSkill();
              onStartRaid({ zone, bankId, equippedSupplies: equipped });
            }}
          >
            <Crosshair size={15} />
            立即空降部署
            <ArrowRight size={15} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
            <Shield size={11} />
            <span>安全箱物资撤离失败不掉</span>
          </div>
        </div>
      </aside>

      {/* Secondary Modal: Supply Details */}
      {showSupplyDrawer && (
        <div className="modal-backdrop" onClick={() => setShowSupplyDrawer(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontWeight: 900, fontSize: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Package size={16} color="#22ff66" /> 战术补给详情与勾选
              </div>
              <button className="icon-btn" onClick={() => { sfx.playClose(); setShowSupplyDrawer(false); }}>
                <X size={16} />
              </button>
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
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 10,
                      background: checked ? 'rgba(34,255,102,0.14)' : 'rgba(255,255,255,0.03)',
                      border: checked ? '1px solid var(--green)' : '1px solid var(--border-subtle)',
                      color: owned > 0 ? '#fff' : '#586c63',
                      cursor: owned > 0 ? 'pointer' : 'not-allowed',
                      textAlign: 'left'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{s.name}（库存 ×{owned}）</div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{s.desc}</div>
                    </div>
                    <span style={{ fontSize: 11, color: checked ? 'var(--green)' : 'var(--text-muted)' }}>
                      {checked ? '已装备' : owned > 0 ? '点击装备' : '需黑市购买'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
