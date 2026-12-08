import React, { useEffect, useRef, useState } from 'react';
import { Check, Coins, FastForward, HelpCircle, KeyRound, Repeat, Sparkles, Ticket, X } from 'lucide-react';
import {
  AIRDROP_ASSETS,
  AIRDROP_COLLECTIBLES,
  AIRDROP_EXCHANGE_ITEMS,
  AIRDROP_POOL_CONFIG,
  AIRDROP_SKINS
} from '../data/airdropConfig';
import { RARITY_META } from '../data/gameData';
import { AirdropPullBatch, AirdropPullRecord, PlayerProfile, Rarity } from '../types';
import { isAirdropItemOwned } from '../utils/airdropEngine';
import { sfx } from '../utils/sound';
import { voice } from '../utils/voice';

interface Props {
  profile: PlayerProfile;
  onExecutePull: (mode: 'single' | 'ten') => { ok: boolean; error?: string; batch?: AirdropPullBatch };
  onExchangeItem: (itemId: string) => { ok: boolean; error?: string };
  onEquipSkin: (operatorId: string, skinId: string | null) => void;
  onEquipTitle: (titleId: string | null) => void;
  onEquipFrame: (frameId: string | null) => void;
  onSelectShowcase: (collectibleId: string | null) => void;
}

const RARITY_ORDER: Record<Rarity, number> = {
  common: 0,
  rare: 1,
  epic: 2,
  gold: 3,
  red: 4
};

function getHighestRarity(results: AirdropPullRecord[]): Rarity {
  let best: Rarity = 'rare';
  for (const r of results) {
    if (RARITY_ORDER[r.rarity] > RARITY_ORDER[best]) {
      best = r.rarity;
    }
  }
  return best;
}

export const AirdropView: React.FC<Props> = ({
  profile,
  onExecutePull,
  onExchangeItem,
  onEquipSkin,
  onEquipTitle,
  onEquipFrame,
  onSelectShowcase
}) => {
  const [showPoolDetails, setShowPoolDetails] = useState(false);
  const [showExchange, setShowExchange] = useState(false);
  const [activeBatch, setActiveBatch] = useState<AirdropPullBatch | null>(null);
  const [animPhase, setAnimPhase] = useState<'idle' | 'dropping' | 'scanning' | 'results'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const pullLockRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const pityRemaining = Math.max(1, AIRDROP_POOL_CONFIG.goldPityThreshold - profile.airdropPityCount);
  const pityPct = Math.min(100, Math.round((profile.airdropPityCount / AIRDROP_POOL_CONFIG.goldPityThreshold) * 100));
  const hasKey = profile.airdropKeys >= 1;
  const canSingle = hasKey || profile.hafuCoins >= AIRDROP_POOL_CONFIG.singleCost;
  const canTen = profile.hafuCoins >= AIRDROP_POOL_CONFIG.tenCost;
  const isAnimating = animPhase === 'dropping' || animPhase === 'scanning';

  const featuredSkin = AIRDROP_SKINS[0];
  const skinOwned = featuredSkin ? profile.unlockedSkins.includes(featuredSkin.id) : false;

  const triggerPull = (mode: 'single' | 'ten') => {
    if (pullLockRef.current || isAnimating) return;
    pullLockRef.current = true;
    setFeedbackMsg(null);

    const res = onExecutePull(mode);
    if (!res.ok || !res.batch) {
      sfx.playDenied();
      setFeedbackMsg(res.error || '余额不足，无法发起空投');
      pullLockRef.current = false;
      return;
    }

    const batch = res.batch;
    const highest = getHighestRarity(batch.results);
    clearTimers();
    setActiveBatch(batch);
    setAnimPhase('dropping');
    sfx.playAirdropDrop();

    const t1 = window.setTimeout(() => {
      setAnimPhase('scanning');
      sfx.playAirdropScan();
    }, 460);

    const t2 = window.setTimeout(() => {
      setAnimPhase('results');
      sfx.playAirdropReveal(highest);
      if (highest === 'red') {
        voice.playHq('airdrop_red', { priority: 'critical' });
      } else if (highest === 'gold') {
        voice.playHq('airdrop_gold', { priority: 'high' });
      }
      pullLockRef.current = false;
    }, 980);

    timersRef.current = [t1, t2];
  };

  const skipAnimation = () => {
    if (!activeBatch) return;
    clearTimers();
    const highest = getHighestRarity(activeBatch.results);
    setAnimPhase('results');
    sfx.playAirdropReveal(highest);
    if (highest === 'red') {
      voice.playHq('airdrop_red', { priority: 'critical' });
    } else if (highest === 'gold') {
      voice.playHq('airdrop_gold', { priority: 'high' });
    }
    pullLockRef.current = false;
  };

  const closeResults = () => {
    clearTimers();
    sfx.playClose();
    setAnimPhase('idle');
    setActiveBatch(null);
    pullLockRef.current = false;
  };

  const openLastBatch = () => {
    if (!profile.lastAirdropResult) return;
    sfx.playClick();
    setActiveBatch(profile.lastAirdropResult);
    setAnimPhase('results');
  };

  const handleQuickEquipRecord = (rec: AirdropPullRecord) => {
    if (rec.kind === 'skin') {
      sfx.playSkill();
      onEquipSkin('op-01', rec.itemId);
      setFeedbackMsg(`已装备涂装「${rec.name}」`);
    } else if (rec.kind === 'title') {
      sfx.playSkill();
      onEquipTitle(rec.itemId);
      setFeedbackMsg(`已装备称号「${rec.name}」`);
    } else if (rec.kind === 'frame') {
      sfx.playSkill();
      onEquipFrame(rec.itemId);
      setFeedbackMsg(`已装备头像框「${rec.name}」`);
    } else if (rec.kind === 'collectible') {
      sfx.playSkill();
      onSelectShowcase(rec.itemId);
      setFeedbackMsg(`已将「${rec.name}」设为大厅/仓库陈列`);
    }
  };

  const highestActiveRarity = activeBatch ? getHighestRarity(activeBatch.results) : 'rare';
  const highestMeta = RARITY_META[highestActiveRarity];

  return (
    <div className="airdrop-shell">
      {/* Main Hero & Control Grid */}
      <div className="airdrop-main-grid">
        {/* Left Featured Banner Stage */}
        <section className="tac-panel airdrop-banner-panel">
          <img src={AIRDROP_POOL_CONFIG.bannerImage} alt="" className="airdrop-banner-bg" />
          <div className="airdrop-banner-scrim" />

          <div className="airdrop-banner-content">
            <div className="airdrop-banner-left">
              <div className="airdrop-pool-eyebrow">{AIRDROP_POOL_CONFIG.subtitle}</div>
              <h2 className="airdrop-pool-title">{AIRDROP_POOL_CONFIG.name}</h2>
              <p className="airdrop-pool-desc">{AIRDROP_POOL_CONFIG.tagline}</p>

              {/* Featured Red Collectibles Preview */}
              <div className="airdrop-featured-strip">
                {AIRDROP_COLLECTIBLES.map((col) => {
                  const owned = profile.unlockedCollectibles.includes(col.id);
                  return (
                    <div key={col.id} className="airdrop-mini-prize">
                      <img src={col.image} alt={col.name} className="airdrop-mini-prize-img" />
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 800, color: '#fff' }}>{col.shortName}</div>
                        <div style={{ fontSize: 10, color: owned ? 'var(--green)' : '#ff6b7a', fontFamily: 'var(--font-mono)' }}>
                          {owned ? '已永久点亮' : '限定大红藏品'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Featured Skin Card */}
            {featuredSkin && (
              <div className="airdrop-skin-showcase">
                <div className="airdrop-skin-frame">
                  <img src={featuredSkin.image} alt={featuredSkin.name} className="airdrop-skin-img" />
                  <span className="airdrop-skin-badge">
                    {skinOwned ? '已拥有 · 主奖' : '本期主奖 · 限定皮肤'}
                  </span>
                  <div className="airdrop-skin-caption">
                    <strong>{featuredSkin.name}</strong>
                    <span>可抽取 / 300 凭证直兑</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Pull Console */}
        <aside className="tac-panel airdrop-console-panel">
          <div className="airdrop-wallet-grid">
            <div className="airdrop-wallet-cell">
              <span className="airdrop-wallet-label">
                <Coins size={12} color="#f5b041" /> 小星币
              </span>
              <strong style={{ color: 'var(--amber)' }}>{profile.hafuCoins}</strong>
            </div>
            <div className="airdrop-wallet-cell">
              <span className="airdrop-wallet-label">
                <KeyRound size={12} color="#22ff66" /> 空投密钥
              </span>
              <strong style={{ color: 'var(--green)' }}>{profile.airdropKeys}</strong>
            </div>
            <div className="airdrop-wallet-cell">
              <span className="airdrop-wallet-label">
                <Ticket size={12} color="#38bdf8" /> 星途凭证
              </span>
              <strong style={{ color: 'var(--blue)' }}>{profile.starVouchers}</strong>
            </div>
            <div className="airdrop-wallet-cell">
              <span className="airdrop-wallet-label">
                <Sparkles size={12} color="#c084fc" /> 通用芯片
              </span>
              <strong style={{ color: 'var(--purple)' }}>{profile.operatorChips}</strong>
            </div>
          </div>

          {/* Pity Counter */}
          <div className="airdrop-pity-box">
            <div className="airdrop-pity-row">
              <span style={{ fontWeight: 800, color: '#f5b041' }}>
                距必得金色及以上还差 {pityRemaining} 抽
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
                {profile.airdropPityCount}/{AIRDROP_POOL_CONFIG.goldPityThreshold}
              </span>
            </div>
            <div className="bar-track" style={{ height: 6, marginTop: 6 }}>
              <div
                className="bar-fill"
                style={{ width: `${pityPct}%`, background: 'linear-gradient(90deg, #f5b041, #ff3b4e)' }}
              />
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 5 }}>
              单抽与十连共享 30 抽金/红保底 · 十连必得紫色及以上
            </div>
          </div>

          {/* Primary Pull Actions */}
          <div className="airdrop-pull-actions">
            <button
              className="btn-secondary airdrop-pull-btn"
              disabled={!canSingle || isAnimating}
              onClick={() => triggerPull('single')}
              style={{
                borderColor: hasKey ? 'var(--green)' : 'var(--border-strong)',
                color: hasKey ? 'var(--green)' : '#e8f5ee'
              }}
            >
              <span className="airdrop-pull-btn-title">
                {hasKey ? '使用密钥单抽' : '单次空投'}
              </span>
              <span className="airdrop-pull-btn-cost">
                {hasKey ? `消耗 1 空投密钥 (余 ${profile.airdropKeys})` : `${AIRDROP_POOL_CONFIG.singleCost} 小星币`}
              </span>
            </button>

            <button
              className="btn-primary pulse-green airdrop-pull-btn"
              disabled={!canTen || isAnimating}
              onClick={() => triggerPull('ten')}
            >
              <span className="airdrop-pull-btn-title">十连空投 · 必出紫+</span>
              <span className="airdrop-pull-btn-cost">{AIRDROP_POOL_CONFIG.tenCost} 小星币</span>
            </button>
          </div>

          {feedbackMsg && (
            <div style={{ fontSize: 11, color: 'var(--amber)', fontFamily: 'var(--font-mono)' }}>
              [AIRDROP] {feedbackMsg}
            </div>
          )}

          {/* Secondary Buttons */}
          <div className="airdrop-secondary-row">
            <button
              className="btn-secondary"
              style={{ flex: 1, padding: '7px 8px', fontSize: 11 }}
              onClick={() => {
                sfx.playClick();
                setShowPoolDetails(true);
              }}
            >
              <HelpCircle size={13} /> 奖池详情
            </button>
            <button
              className="btn-secondary"
              style={{ flex: 1, padding: '7px 8px', fontSize: 11, borderColor: 'rgba(56,189,248,0.45)', color: '#7dd3fc' }}
              onClick={() => {
                sfx.playClick();
                setShowExchange(true);
              }}
            >
              <Ticket size={13} /> 凭证兑换 ({profile.starVouchers})
            </button>
            {profile.lastAirdropResult && (
              <button
                className="btn-secondary"
                style={{ padding: '7px 8px', fontSize: 11 }}
                onClick={openLastBatch}
                title="查看最近一次空投记录"
              >
                <Repeat size={13} />
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Drop / Scan Animation Overlay */}
      {isAnimating && activeBatch && (
        <div className="modal-backdrop airdrop-anim-backdrop">
          <div className="airdrop-anim-stage">
            <div
              className={`airdrop-crate-wrap ${animPhase === 'dropping' ? 'crate-drop' : 'crate-scan'}`}
              style={{ '--beam-color': highestMeta.color } as React.CSSProperties}
            >
              <img src={AIRDROP_POOL_CONFIG.crateImage} alt="战术空投箱" className="airdrop-crate-img" />
              {animPhase === 'scanning' && <div className="airdrop-scan-beam" />}
            </div>

            <div className="airdrop-anim-status">
              {animPhase === 'dropping' ? 'TACTICAL DROP // 空投箱正在着陆...' : `SIGNAL LOCKED // 检测到${highestMeta.label}信号！`}
            </div>

            <button className="btn-secondary airdrop-skip-btn" onClick={skipAnimation}>
              <FastForward size={14} /> 跳过演出
            </button>
          </div>
        </div>
      )}

      {/* Results Overlay (Landscape 2x5 Grid for 10-Pull, Centered Card for Single) */}
      {animPhase === 'results' && activeBatch && (
        <div className="modal-backdrop airdrop-results-backdrop">
          <div className="airdrop-results-shell">
            <div className="airdrop-results-header">
              <div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: 1.5 }}>
                  AIRDROP MANIFEST // {AIRDROP_POOL_CONFIG.name}
                </span>
                <h3 style={{ fontSize: 16, fontWeight: 900, marginTop: 2 }}>
                  {activeBatch.mode === 'ten' ? '十连空投结算' : '单次空投结算'}
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#f5b041', marginLeft: 10 }}>
                    距必得金色及以上还差 {Math.max(1, AIRDROP_POOL_CONFIG.goldPityThreshold - activeBatch.pityAfter)} 抽
                  </span>
                </h3>
              </div>
              <button className="icon-btn" onClick={closeResults} aria-label="关闭结果">
                <X size={16} />
              </button>
            </div>

            <div className={activeBatch.mode === 'ten' ? 'airdrop-ten-grid' : 'airdrop-single-wrap'}>
              {activeBatch.results.map((rec, idx) => {
                const meta = RARITY_META[rec.rarity];
                const isMajorFirst = rec.isNew && (rec.kind === 'skin' || rec.rarity === 'red');
                const canQuickEquip =
                  rec.isNew && (rec.kind === 'skin' || rec.kind === 'title' || rec.kind === 'frame' || rec.kind === 'collectible');
                return (
                  <div
                    key={`${rec.itemId}-${idx}`}
                    className={`airdrop-result-card${isMajorFirst ? ' major-first' : ''}`}
                    style={{
                      borderColor: meta.color,
                      background: `linear-gradient(180deg, ${meta.bg}, rgba(8,14,11,0.95))`
                    }}
                  >
                    <div className="airdrop-result-top">
                      <span style={{ color: meta.color, fontWeight: 800 }}>[{meta.label}]</span>
                      {rec.pityTriggered === 'gold' ? (
                        <span className="airdrop-pity-tag">保底</span>
                      ) : rec.isNew ? (
                        <span className="airdrop-new-tag">{isMajorFirst ? '★ 主奖首发' : '首次获得'}</span>
                      ) : null}
                    </div>

                    <div className="airdrop-result-media">
                      <img
                        src={rec.image}
                        alt={rec.name}
                        className={rec.kind === 'skin' ? 'airdrop-result-img-cover' : 'airdrop-result-img-contain'}
                      />
                    </div>

                    <div className="airdrop-result-name">
                      {rec.name}
                      {rec.quantity > 1 && !rec.name.includes('×') ? ` ×${rec.quantity}` : ''}
                    </div>

                    <div className="airdrop-result-sub">
                      {rec.convertedVouchers > 0 ? (
                        <span style={{ color: '#7dd3fc', fontWeight: 700 }}>
                          {rec.conversionReason === 'max_stars'
                            ? `满星 → 凭证 +${rec.convertedVouchers}`
                            : `重复 → 凭证 +${rec.convertedVouchers}`}
                        </span>
                      ) : rec.isNew ? (
                        <span style={{ color: 'var(--green)' }}>已入库</span>
                      ) : rec.kind === 'chip' ? (
                        <span style={{ color: '#d8b4fe' }}>干员升星芯片</span>
                      ) : (
                        <span style={{ color: '#7dd3fc' }}>兑换凭证入账</span>
                      )}
                    </div>

                    {activeBatch.mode === 'single' && canQuickEquip && (
                      <button
                        className="btn-primary"
                        style={{ marginTop: 6, padding: '5px 10px', fontSize: 11, width: '100%' }}
                        onClick={() => handleQuickEquipRecord(rec)}
                      >
                        立即装备 / 陈列
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="airdrop-results-footer">
              <div style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                余额：{profile.hafuCoins} 小星币 · 密钥 {profile.airdropKeys} · 凭证 {profile.starVouchers} · 芯片 {profile.operatorChips}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {activeBatch.mode === 'ten' ? (
                  <button
                    className="btn-secondary"
                    style={{ padding: '7px 14px', fontSize: 12 }}
                    disabled={!canTen}
                    onClick={() => triggerPull('ten')}
                  >
                    再来十连 ({AIRDROP_POOL_CONFIG.tenCost} 币)
                  </button>
                ) : (
                  <button
                    className="btn-secondary"
                    style={{ padding: '7px 14px', fontSize: 12 }}
                    disabled={!canSingle}
                    onClick={() => triggerPull('single')}
                  >
                    {hasKey ? '再用密钥单抽' : `再来单抽 (${AIRDROP_POOL_CONFIG.singleCost} 币)`}
                  </button>
                )}
                <button className="btn-primary" style={{ padding: '7px 18px', fontSize: 12 }} onClick={closeResults}>
                  确认关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pool Details Modal */}
      {showPoolDetails && (
        <div className="modal-backdrop" onClick={() => setShowPoolDetails(false)}>
          <div className="modal-card" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)' }}>
                  DROP RATES & RULES // 奖池公示
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>{AIRDROP_POOL_CONFIG.name} · 概率与保底</h3>
              </div>
              <button className="icon-btn" onClick={() => { sfx.playClose(); setShowPoolDetails(false); }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
              {AIRDROP_POOL_CONFIG.rarityRates.map((r) => {
                const meta = RARITY_META[r.rarity];
                return (
                  <div
                    key={r.rarity}
                    style={{
                      padding: '8px 10px',
                      background: meta.bg,
                      border: `1px solid ${meta.color}66`,
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ fontSize: 11, color: meta.color, fontWeight: 800 }}>{meta.label}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 900, marginTop: 2 }}>
                      {r.rate.toFixed(1)}%
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ fontSize: 12, color: '#cfe0d6', lineHeight: 1.65, marginBottom: 12, padding: '8px 10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
              <div>• <strong>金色及以上保底</strong>：单抽与十连共享计数。连续 29 抽未获得金色或红色奖品，第 30 抽必得金色或红色（按基础权重分配）；提前出金/大红当抽重置计数，十连逐抽结算。</div>
              <div>• <strong>十连保底</strong>：十连至少获得 1 件紫色及以上奖品；若第 10 抽同时触发 30 抽金色保底，以较高品质（金色及以上）为准。</div>
              <div>• <strong>重复转化</strong>：重复获得皮肤转 +120 凭证、限定大红藏品转 +80 凭证、头像框/称号转 +35 凭证；六位干员全部满星（3★）后，再抽到的通用芯片按每枚 +12 星途凭证自动转化。</div>
            </div>

            <div style={{ maxHeight: 190, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {AIRDROP_POOL_CONFIG.items.map((item) => {
                const meta = RARITY_META[item.rarity];
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 10px',
                      background: 'rgba(255,255,255,0.025)',
                      borderLeft: `3px solid ${meta.color}`,
                      fontSize: 12
                    }}
                  >
                    <span>
                      <strong style={{ color: meta.color }}>[{meta.label}]</strong> {item.name}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
                      {item.weight.toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Voucher Exchange Modal */}
      {showExchange && (
        <div className="modal-backdrop" onClick={() => setShowExchange(false)}>
          <div className="modal-card" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#38bdf8' }}>
                  VOUCHER EXCHANGE // 星途凭证定向兑换
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 900, marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img src={AIRDROP_ASSETS.voucher} alt="" style={{ width: 20, height: 20, objectFit: 'contain' }} />
                  当前持有星途凭证：<span style={{ color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>{profile.starVouchers}</span>
                </h3>
              </div>
              <button className="icon-btn" onClick={() => { sfx.playClose(); setShowExchange(false); }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '60vh', overflowY: 'auto' }}>
              {AIRDROP_EXCHANGE_ITEMS.map((item) => {
                const meta = RARITY_META[item.rarity];
                const owned = isAirdropItemOwned(profile, item);
                const cost = item.exchangeCost || 0;
                const diff = Math.max(0, cost - profile.starVouchers);
                const canAfford = !owned && diff === 0;
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '60px 1fr auto',
                      gap: 12,
                      alignItems: 'center',
                      padding: 10,
                      background: meta.bg,
                      border: `1px solid ${meta.color}66`
                    }}
                  >
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        background: 'rgba(6,10,8,0.85)',
                        border: `1px solid ${meta.color}44`,
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: item.kind === 'skin' ? 'cover' : 'contain',
                          objectPosition: item.kind === 'skin' ? 'top center' : 'center'
                        }}
                      />
                    </div>

                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>
                        <span style={{ color: meta.color, marginRight: 5 }}>[{meta.label}]</span>
                        {item.name}
                      </div>
                      <div style={{ fontSize: 11, color: '#c4d4cb', marginTop: 3, lineHeight: 1.45 }}>{item.desc}</div>
                      <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: '#7dd3fc', marginTop: 4 }}>
                        兑换价格：{cost} 星途凭证
                        {!owned && diff > 0 ? ` · 还差 ${diff} 凭证` : ''}
                      </div>
                    </div>

                    <div>
                      {owned ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--green)', fontWeight: 700 }}>
                          <Check size={14} /> 已拥有
                        </span>
                      ) : (
                        <button
                          className={canAfford ? 'btn-primary' : 'btn-secondary'}
                          disabled={!canAfford}
                          style={{ padding: '7px 12px', fontSize: 12 }}
                          onClick={() => {
                            const r = onExchangeItem(item.id);
                            if (r.ok) {
                              sfx.playExtract();
                              setFeedbackMsg(`成功兑换「${item.name}」！`);
                            } else {
                              sfx.playDenied();
                            }
                          }}
                        >
                          {canAfford ? '立即兑换' : `还差 ${diff}`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
