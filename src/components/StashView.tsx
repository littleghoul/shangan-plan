import React, { useState } from 'react';
import { Award, Check, Coins, Gift, Package, ShoppingCart, Sparkles } from 'lucide-react';
import {
  AIRDROP_COLLECTIBLES,
  AIRDROP_FRAMES,
  AIRDROP_SKINS,
  AIRDROP_TITLES
} from '../data/airdropConfig';
import { RARITY_META, SUPPLIES } from '../data/gameData';
import { AirdropPullBatch, PlayerProfile } from '../types';
import { sfx } from '../utils/sound';
import { voice } from '../utils/voice';
import { AirdropView } from './AirdropView';

interface Props {
  profile: PlayerProfile;
  onSellItem: (instanceId: string) => void;
  onSellAllNonRed: () => void;
  onBuySupply: (supplyId: string, cost: number) => void;
  onExecutePull: (mode: 'single' | 'ten') => { ok: boolean; error?: string; batch?: AirdropPullBatch };
  onExchangeItem: (itemId: string) => { ok: boolean; error?: string };
  onEquipSkin: (operatorId: string, skinId: string | null) => void;
  onEquipTitle: (titleId: string | null) => void;
  onEquipFrame: (frameId: string | null) => void;
  onSelectShowcase: (collectibleId: string | null) => void;
}

export const StashView: React.FC<Props> = ({
  profile,
  onSellItem,
  onSellAllNonRed,
  onBuySupply,
  onExecutePull,
  onExchangeItem,
  onEquipSkin,
  onEquipTitle,
  onEquipFrame,
  onSelectShowcase
}) => {
  const [subTab, setSubTab] = useState<'loot' | 'airdrop' | 'cosmetics'>('loot');
  const totalStashVal = profile.stash.reduce((sum, item) => sum + item.value, 0);
  const redCount = profile.stash.filter((i) => i.rarity === 'red').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Stash Sub-Navigation (No new TopNav entry!) */}
      <div className="stash-subtabs">
        <button
          className={`stash-subtab-btn${subTab === 'loot' ? ' active' : ''}`}
          onClick={() => {
            sfx.playTab();
            setSubTab('loot');
          }}
        >
          <Package size={14} /> 战利品与黑市 ({profile.stash.length})
        </button>

        <button
          className={`stash-subtab-btn${subTab === 'airdrop' ? ' active' : ''}`}
          onClick={() => {
            sfx.playTab();
            setSubTab('airdrop');
          }}
        >
          <Gift size={14} /> 战术空投 · 零号大坝·夜航
          {profile.airdropKeys > 0 && (
            <span className="stash-subtab-pill">密钥 ×{profile.airdropKeys}</span>
          )}
        </button>

        <button
          className={`stash-subtab-btn${subTab === 'cosmetics' ? ' active' : ''}`}
          onClick={() => {
            sfx.playTab();
            setSubTab('cosmetics');
          }}
        >
          <Award size={14} /> 藏品与装扮 ({profile.unlockedCollectibles.length + profile.unlockedSkins.length + profile.unlockedTitles.length + profile.unlockedFrames.length})
        </button>
      </div>

      {subTab === 'airdrop' ? (
        <AirdropView
          profile={profile}
          onExecutePull={onExecutePull}
          onExchangeItem={onExchangeItem}
          onEquipSkin={onEquipSkin}
          onEquipTitle={onEquipTitle}
          onEquipFrame={onEquipFrame}
          onSelectShowcase={onSelectShowcase}
        />
      ) : subTab === 'cosmetics' ? (
        <div className="cosmetics-grid">
          {/* Permanent Limited Red Collectibles */}
          <div className="tac-panel">
            <div className="tac-panel-title">
              <span>限定大红藏品 // LIMITED COLLECTIBLES</span>
              <span style={{ color: '#ff6b7a' }}>
                已点亮 {profile.unlockedCollectibles.length}/{AIRDROP_COLLECTIBLES.length}
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 12 }}>
              独立于可出售的局内物资，抽到即永久点亮。可任选 1 件在大厅与仓库陈列展示。
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {AIRDROP_COLLECTIBLES.map((col) => {
                const owned = profile.unlockedCollectibles.includes(col.id);
                const showcased = profile.showcasedCollectibleId === col.id;
                return (
                  <div
                    key={col.id}
                    style={{
                      padding: 12,
                      background: owned ? 'rgba(255,59,78,0.1)' : 'rgba(255,255,255,0.02)',
                      border: showcased
                        ? '1px solid var(--amber)'
                        : owned
                        ? '1px solid rgba(255,59,78,0.55)'
                        : '1px dashed var(--border-subtle)',
                      opacity: owned ? 1 : 0.65,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8
                    }}
                  >
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <img
                        src={col.image}
                        alt={col.name}
                        style={{ width: 64, height: 64, objectFit: 'contain', background: 'rgba(6,10,8,0.85)', padding: 4 }}
                      />
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>{col.name}</div>
                        <div style={{ fontSize: 11, color: owned ? '#ff6b7a' : 'var(--text-muted)', marginTop: 2 }}>
                          {owned ? '已永久点亮' : '未获得（空投或凭证兑换）'}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: '#c4d4cb', lineHeight: 1.5 }}>{col.desc}</div>
                    {owned && (
                      <button
                        className={showcased ? 'btn-primary' : 'btn-secondary'}
                        style={{ padding: '6px 10px', fontSize: 12 }}
                        onClick={() => {
                          sfx.playClick();
                          onSelectShowcase(showcased ? null : col.id);
                        }}
                      >
                        {showcased ? (
                          <>
                            <Check size={13} /> 当前陈列中（点击取消）
                          </>
                        ) : (
                          '设为大厅/仓库陈列'
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Skins, Titles, Avatar Frames */}
          <div className="tac-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="tac-panel-title">
              <span>干员涂装 / 称号 / 头像框 // COSMETICS</span>
            </div>

            {/* Skins */}
            <div>
              <div style={{ fontSize: 11, color: 'var(--amber)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>
                LIMITED SKIN // 限定皮肤
              </div>
              {AIRDROP_SKINS.map((skin) => {
                const owned = profile.unlockedSkins.includes(skin.id);
                const opId = skin.operatorId || 'op-01';
                const equipped = profile.equippedSkins?.[opId] === skin.id;
                return (
                  <div
                    key={skin.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '56px 1fr auto',
                      gap: 10,
                      alignItems: 'center',
                      padding: 10,
                      background: 'rgba(255,255,255,0.03)',
                      border: equipped ? '1px solid var(--green)' : '1px solid var(--border-subtle)'
                    }}
                  >
                    <img
                      src={skin.image}
                      alt={skin.name}
                      style={{ width: 56, height: 70, objectFit: 'cover', objectPosition: 'top center' }}
                    />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 13 }}>{skin.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{skin.desc}</div>
                    </div>
                    {owned ? (
                      <button
                        className={equipped ? 'btn-primary' : 'btn-secondary'}
                        style={{ padding: '6px 10px', fontSize: 11 }}
                        onClick={() => {
                          sfx.playSkill();
                          if (!equipped) {
                            voice.playOperator(opId, 'select', skin.id, { priority: 'high' });
                          }
                          onEquipSkin(opId, equipped ? null : skin.id);
                        }}
                      >
                        {equipped ? '已装备' : '装备涂装'}
                      </button>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>未解锁</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Titles */}
            <div>
              <div style={{ fontSize: 11, color: 'var(--green)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>
                CALLSIGN TITLE // 战术称号
              </div>
              {AIRDROP_TITLES.map((title) => {
                const owned = profile.unlockedTitles.includes(title.id);
                const equipped = profile.equippedTitleId === title.id;
                return (
                  <div
                    key={title.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '76px 1fr auto',
                      gap: 10,
                      alignItems: 'center',
                      padding: 10,
                      background: 'rgba(255,255,255,0.03)',
                      border: equipped ? '1px solid var(--green)' : '1px solid var(--border-subtle)'
                    }}
                  >
                    <img src={title.image} alt={title.name} style={{ width: 76, height: 28, objectFit: 'contain' }} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 13 }}>{title.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{title.desc}</div>
                    </div>
                    {owned ? (
                      <button
                        className={equipped ? 'btn-primary' : 'btn-secondary'}
                        style={{ padding: '6px 10px', fontSize: 11 }}
                        onClick={() => {
                          sfx.playSkill();
                          onEquipTitle(equipped ? null : title.id);
                        }}
                      >
                        {equipped ? '已佩戴' : '立即佩戴'}
                      </button>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>未解锁</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Avatar Frames */}
            <div>
              <div style={{ fontSize: 11, color: 'var(--blue)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>
                AVATAR FRAME // 头像框
              </div>
              {AIRDROP_FRAMES.map((frame) => {
                const owned = profile.unlockedFrames.includes(frame.id);
                const equipped = profile.equippedFrameId === frame.id;
                return (
                  <div
                    key={frame.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '52px 1fr auto',
                      gap: 10,
                      alignItems: 'center',
                      padding: 10,
                      background: 'rgba(255,255,255,0.03)',
                      border: equipped ? '1px solid var(--green)' : '1px solid var(--border-subtle)'
                    }}
                  >
                    <img src={frame.image} alt={frame.name} style={{ width: 52, height: 52, objectFit: 'contain' }} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 13 }}>{frame.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{frame.desc}</div>
                    </div>
                    {owned ? (
                      <button
                        className={equipped ? 'btn-primary' : 'btn-secondary'}
                        style={{ padding: '6px 10px', fontSize: 11 }}
                        onClick={() => {
                          sfx.playSkill();
                          onEquipFrame(equipped ? null : frame.id);
                        }}
                      >
                        {equipped ? '已装备' : '立即装备'}
                      </button>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>未解锁</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="stash-grid">
          {/* Extracted Loot Gallery */}
          <div className="tac-panel">
            <div className="tac-panel-title">
              <span>战利品陈列馆 // EXTRACTED STASH ({profile.stash.length} 件)</span>
              <span style={{ color: 'var(--amber)' }}>总估值 {totalStashVal} 小星币 · 大红 {redCount} 件</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                所有从战区成功撤离带出（或安全箱保底）的摸金藏品都会陈列于此。
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn-primary"
                  style={{ padding: '6px 12px', fontSize: 12 }}
                  onClick={() => {
                    sfx.playTab();
                    setSubTab('airdrop');
                  }}
                >
                  <Gift size={14} /> 前往战术空投
                </button>
                {profile.stash.some((i) => i.rarity !== 'red') && (
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 12px', fontSize: 12 }}
                    onClick={() => {
                      sfx.playExtract();
                      onSellAllNonRed();
                    }}
                  >
                    <Coins size={14} /> 一键出售非大红物资
                  </button>
                )}
              </div>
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
                <div>战利品仓库暂无藏品，快去「出击配装」空降摸金，或点击上方「战术空投」开箱！</div>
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
              用小星币采购战前装备，高危战区「航天基地」建议必带防弹插板与安全箱扩容卡！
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
                      购买补给 · {s.cost} 小星币
                    </button>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
