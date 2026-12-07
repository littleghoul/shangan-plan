import React from 'react';
import { Coins, Package, ShoppingCart, Sparkles } from 'lucide-react';
import { RARITY_META, SUPPLIES } from '../data/gameData';
import { PlayerProfile } from '../types';
import { sfx } from '../utils/sound';

interface Props {
  profile: PlayerProfile;
  onSellItem: (instanceId: string) => void;
  onSellAllNonRed: () => void;
  onBuySupply: (supplyId: string, cost: number) => void;
}

export const StashView: React.FC<Props> = ({ profile, onSellItem, onSellAllNonRed, onBuySupply }) => {
  const totalStashVal = profile.stash.reduce((sum, item) => sum + item.value, 0);
  const redCount = profile.stash.filter((i) => i.rarity === 'red').length;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 18 }}>
      {/* Extracted Loot Gallery */}
      <div className="tac-panel">
        <div className="tac-panel-title">
          <span>战利品陈列馆 // EXTRACTED STASH ({profile.stash.length} 件)</span>
          <span style={{ color: 'var(--amber)' }}>总估值 {totalStashVal} 哈夫币 · 大红 {redCount} 件</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
            所有从战区成功撤离带出（或安全箱保底）的摸金藏品都会陈列于此。
          </div>
          {profile.stash.some((i) => i.rarity !== 'red') && (
            <button
              className="btn-secondary"
              onClick={() => {
                sfx.playExtract();
                onSellAllNonRed();
              }}
            >
              <Coins size={14} /> 一键出售非大红物资
            </button>
          )}
        </div>

        {profile.stash.length === 0 ? (
          <div
            style={{
              padding: 48,
              textAlign: 'center',
              border: '1px dashed var(--border-subtle)',
              color: 'var(--text-muted)'
            }}
          >
            <Package size={36} style={{ marginBottom: 10, opacity: 0.5 }} />
            <div>战利品仓库暂无藏品，快去「出击配装」空降摸金吧！</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 12 }}>
            {profile.stash.map((item) => {
              const meta = RARITY_META[item.rarity];
              return (
                <div
                  key={item.instanceId || item.id}
                  style={{
                    padding: 12,
                    background: meta.bg,
                    border: `1px solid ${meta.color}66`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 8
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-mono)' }}>
                      <span style={{ color: meta.color, fontWeight: 800 }}>[{meta.label}] {item.tag}</span>
                      <span style={{ color: 'var(--amber)' }}>{item.value} 币</span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#fff', marginTop: 6 }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: '#c4d4cb', marginTop: 4, lineHeight: 1.5 }}>{item.desc}</div>
                  </div>
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 10px', fontSize: 12 }}
                    onClick={() => {
                      sfx.playClick();
                      onSellItem(item.instanceId || item.id);
                    }}
                  >
                    出售变现 (+{item.value} 币)
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tactical Black Market */}
      <aside className="tac-panel">
        <div className="tac-panel-title">
          <span>战术黑市补给 // BLACK MARKET</span>
          <ShoppingCart size={14} />
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 14 }}>
          用哈夫币采购战前装备，高危战区「航天基地」建议必带防弹插板与安全箱扩容卡！
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {SUPPLIES.map((s) => {
            const owned = profile.supplies[s.id] || 0;
            const canBuy = profile.hafuCoins >= s.cost;
            return (
              <div
                key={s.id}
                style={{
                  padding: 14,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 800, fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={14} color="#22ff66" />
                    {s.name}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--green)' }}>
                    持有 ×{owned}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-dim)', margin: '6px 0 10px', lineHeight: 1.5 }}>
                  {s.desc}
                </div>
                <button
                  className="btn-primary"
                  style={{ width: '100%', padding: '8px 12px', fontSize: 12 }}
                  disabled={!canBuy}
                  onClick={() => {
                    sfx.playHit();
                    onBuySupply(s.id, s.cost);
                  }}
                >
                  购买补给 · {s.cost} 哈夫币
                </button>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
