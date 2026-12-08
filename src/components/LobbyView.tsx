import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Crosshair,
  Flame,
  KeyRound,
  Package,
  RotateCcw,
  X
} from 'lucide-react';
import { BankManifestItem, NavTab, Operator, PlayerProfile } from '../types';
import { MOTTO_LIST } from '../data/gameData';
import {
  getEffectiveOperatorImage,
  getEquippedFrameImage,
  getEquippedTitleItem,
  getOperatorStarLevel,
  getShowcasedCollectible
} from '../utils/airdropEngine';
import { sfx } from '../utils/sound';
import { getTodayKey } from '../utils/storage';
import { OperatorAvatar } from './OperatorAvatar';

interface Props {
  profile: PlayerProfile;
  banks: BankManifestItem[];
  selectedOperator: Operator;
  totalQuestions: number;
  onNavigate: (tab: NavTab) => void;
  onQuickDeploy: (mode: 'patrol' | 'wrong') => void;
  onOpenArchive: () => void;
  onDailyCheckIn: () => void;
  onClaimQuest: (questId: string, reward: number) => void;
}

export const LobbyView: React.FC<Props> = ({
  profile,
  banks,
  selectedOperator,
  totalQuestions,
  onNavigate,
  onQuickDeploy,
  onOpenArchive,
  onDailyCheckIn,
  onClaimQuest
}) => {
  const [heroImgMissing, setHeroImgMissing] = useState(false);
  const [mottoIdx, setMottoIdx] = useState(0);
  const [drawer, setDrawer] = useState<'none' | 'quests' | 'mastery'>('none');

  const today = getTodayKey();
  const checkedInToday = profile.lastCheckInDate === today;
  const claimedToday = profile.claimedQuestsDate === today ? profile.claimedQuestIds : [];

  const accuracy =
    profile.totalAnswered > 0 ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100) : 0;

  const daysLeft = (() => {
    const target = new Date(profile.examDate);
    if (Number.isNaN(target.getTime())) return null;
    return Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  })();

  const dailyQuests = [
    { id: 'q_ans5', title: '完成 5 道实战答题', cur: Math.min(5, profile.todayAnswered), target: 5, reward: 80 },
    { id: 'q_combo3', title: '单局达成 3 连击', cur: Math.min(3, profile.todayMaxCombo), target: 3, reward: 100 },
    { id: 'q_ext1', title: '成功撤离 1 次', cur: Math.min(1, profile.todayExtracted), target: 1, reward: 120 }
  ];

  const claimableCount = dailyQuests.filter((q) => q.cur >= q.target && !claimedToday.includes(q.id)).length;
  const equippedFrameImg = getEquippedFrameImage(profile);
  const equippedTitle = getEquippedTitleItem(profile);
  const showcasedCollectible = getShowcasedCollectible(profile);
  const selectedOpStar = getOperatorStarLevel(profile, selectedOperator.id);
  const selectedOpImage = getEffectiveOperatorImage(selectedOperator, profile);

  return (
    <div className="single-screen-lobby">
      {/* Full-bleed Tactical Command Bunker Background */}
      {!heroImgMissing && (
        <img
          src="./assets/backgrounds/bg-lobby-hero.jpg"
          alt=""
          className="lobby-full-bg"
          onError={() => setHeroImgMissing(true)}
        />
      )}
      <div className="lobby-full-vignette" />

      {/* Left Compact HUD Column */}
      <div className="lobby-left-hud">
        <div className="tac-panel" style={{ padding: '10px 12px' }}>
          <div className="tac-panel-title" style={{ marginBottom: 6 }}>
            <span>行动战绩 // STATS</span>
            <button
              onClick={() => {
                if (!checkedInToday) {
                  sfx.playExtract();
                  onDailyCheckIn();
                }
              }}
              disabled={checkedInToday}
              style={{
                background: checkedInToday ? 'rgba(255,255,255,0.05)' : 'rgba(34,255,102,0.18)',
                border: checkedInToday ? '1px solid var(--border-subtle)' : '1px solid var(--green)',
                color: checkedInToday ? 'var(--text-muted)' : 'var(--green)',
                padding: '2px 7px',
                fontSize: 10,
                cursor: checkedInToday ? 'default' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              <CalendarCheck size={11} />
              {checkedInToday ? '已打卡' : '打卡 +60'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center' }}>
            <div style={{ background: 'rgba(34,255,102,0.08)', padding: '6px 4px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>今日战功</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 900, color: 'var(--green)' }}>
                {profile.todayMerit}
              </div>
            </div>
            <div style={{ background: 'rgba(245,176,65,0.08)', padding: '6px 4px', border: '1px solid rgba(245,176,65,0.25)' }}>
              <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>成功撤离</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 900, color: 'var(--amber)' }}>
                {profile.totalExtractions}
              </div>
            </div>
            <div style={{ background: 'rgba(56,189,248,0.08)', padding: '6px 4px', border: '1px solid rgba(56,189,248,0.25)' }}>
              <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>命中率</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 900, color: 'var(--blue)' }}>
                {accuracy}%
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Drawer Triggers (Folded Details!) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            className="mode-card"
            style={{ padding: '10px 10px', position: 'relative' }}
            onClick={() => {
              sfx.playClick();
              setDrawer('quests');
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--green)', fontWeight: 800, fontSize: 12 }}>
              <ClipboardList size={14} /> 每日任务
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 3 }}>
              今日 {profile.todayAnswered}/{profile.dailyGoal} 题
            </div>
            {claimableCount > 0 && (
              <span className="red-dot-badge">{claimableCount}</span>
            )}
          </button>

          <button
            className="mode-card"
            style={{ padding: '10px 10px' }}
            onClick={() => {
              sfx.playClick();
              setDrawer('mastery');
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--blue)', fontWeight: 800, fontSize: 12 }}>
              <BarChart3 size={14} /> 模块数据
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 3 }}>
              8 大题库 · {totalQuestions}题
            </div>
          </button>

          <button
            className="mode-card"
            style={{ padding: '10px 10px', position: 'relative' }}
            onClick={() => {
              sfx.playClick();
              onNavigate('stash');
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--amber)', fontWeight: 800, fontSize: 12 }}>
              <Package size={14} /> 战利品 · 空投
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 3 }}>
              {profile.airdropKeys > 0 ? `空投密钥 ×${profile.airdropKeys}` : `藏品 ${profile.stash.length} 件`}
            </div>
            {profile.airdropKeys > 0 && <span className="red-dot-badge">{profile.airdropKeys}</span>}
          </button>

          <button
            className="mode-card"
            style={{ padding: '10px 10px' }}
            onClick={() => {
              sfx.playClick();
              onOpenArchive();
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--purple)', fontWeight: 800, fontSize: 12 }}>
              <KeyRound size={14} /> 机密档案
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 3 }}>
              密钥领小星币
            </div>
          </button>
        </div>

        {/* Clickable Radio Motto */}
        <button
          onClick={() => {
            sfx.playClick();
            setMottoIdx((i) => (i + 1) % MOTTO_LIST.length);
          }}
          style={{
            textAlign: 'left',
            padding: '8px 10px',
            background: 'rgba(6, 12, 9, 0.85)',
            border: '1px solid var(--border-subtle)',
            color: '#c8dfd2',
            fontSize: 11,
            lineHeight: 1.45,
            cursor: 'pointer'
          }}
        >
          <span style={{ color: 'var(--green)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>[RADIO] </span>
          “{MOTTO_LIST[mottoIdx]}”
        </button>
      </div>

      {/* Center Operator Showcase (True Mobile Game Lobby Feel!) */}
      <div className="lobby-center-stage">
        <div
          style={{ cursor: 'pointer', width: '100%', maxWidth: 230 }}
          onClick={() => {
            sfx.playTab();
            onNavigate('operators');
          }}
          title="点击切换出战干员"
        >
          <OperatorAvatar
            operator={selectedOperator}
            imageSrc={selectedOpImage}
            frameImage={equippedFrameImg}
            starLevel={selectedOpStar}
            height={245}
          />
        </div>
        {(equippedTitle || showcasedCollectible) && (
          <div className="lobby-cosmetic-strip">
            {equippedTitle && (
              <span className="lobby-title-chip" title={`当前称号：${equippedTitle.name}`}>
                <img src={equippedTitle.image} alt="" className="lobby-title-badge-img" />
                <span>{equippedTitle.name}</span>
              </span>
            )}
            {showcasedCollectible && (
              <span
                className="lobby-collectible-chip"
                onClick={() => {
                  sfx.playClick();
                  onNavigate('stash');
                }}
                title={`陈列藏品：${showcasedCollectible.name}`}
              >
                <img src={showcasedCollectible.image} alt="" className="lobby-collectible-thumb" />
                <span>{showcasedCollectible.shortName}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Right Mission Title & Quick Deploy Action Hub */}
      <div className="lobby-right-cta">
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 9px', background: 'rgba(34,255,102,0.16)', border: '1px solid var(--border-strong)', fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>
            <Flame size={12} />
            {profile.examTarget}
            {daysLeft !== null && daysLeft >= 0 ? ` · 倒计时 ${daysLeft} 天` : ''}
          </div>
          <div style={{ fontSize: 12, color: '#b7ccc0', marginTop: 6, lineHeight: 1.55 }}>
            答对开箱摸大红 · 3 连击触发火力全开 · 每 5 题博弈撤离。
          </div>
          <div style={{ marginTop: 8, padding: '6px 9px', background: 'rgba(0,0,0,0.45)', borderLeft: `2px solid ${selectedOperator.accent}`, fontSize: 11, color: '#d7ece0' }}>
            当前出战：<strong>{selectedOperator.name}</strong>{' '}
            <span style={{ color: '#f5b041', fontFamily: 'var(--font-mono)' }}>{'★'.repeat(selectedOpStar)}</span> · 技能「{selectedOperator.skillTitle}」
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            className="btn-primary pulse-green"
            style={{ width: '100%', padding: '12px 16px', fontSize: 15 }}
            onClick={() => {
              sfx.playClick();
              onNavigate('deploy');
            }}
          >
            <Crosshair size={16} />
            出击配装 · 进入战区
            <ArrowRight size={16} />
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              className="btn-secondary"
              style={{ padding: '8px 10px', fontSize: 12 }}
              onClick={() => {
                sfx.playClick();
                onQuickDeploy('patrol');
              }}
            >
              快速巡逻开局
            </button>
            <button
              className="btn-danger"
              style={{ padding: '8px 10px', fontSize: 12 }}
              onClick={() => {
                sfx.playClick();
                onQuickDeploy('wrong');
              }}
            >
              <RotateCcw size={13} /> 错题清剿 ({profile.wrongIds.length})
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Modal: Daily Quests */}
      {drawer === 'quests' && (
        <div className="modal-backdrop" onClick={() => setDrawer('none')}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)' }}>DAILY OPS // 每日战备任务</div>
                <h3 style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>完成任务领小星币</h3>
              </div>
              <button className="icon-btn" onClick={() => { sfx.playClose(); setDrawer('none'); }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {dailyQuests.map((q) => {
                const done = q.cur >= q.target;
                const claimed = claimedToday.includes(q.id);
                return (
                  <div
                    key={q.id}
                    style={{
                      padding: '10px 12px',
                      background: 'rgba(255,255,255,0.03)',
                      border: done && !claimed ? '1px solid var(--green)' : '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{q.title}</div>
                      <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', marginTop: 2 }}>
                        进度 {q.cur}/{q.target} · 奖励 +{q.reward} 小星币
                      </div>
                    </div>
                    {claimed ? (
                      <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={14} /> 已领
                      </span>
                    ) : done ? (
                      <button
                        className="btn-primary"
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        onClick={() => {
                          sfx.playExtract();
                          onClaimQuest(q.id, q.reward);
                        }}
                      >
                        领取奖励
                      </button>
                    ) : (
                      <button
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: 12, borderColor: 'var(--green)', color: 'var(--green)' }}
                        onClick={() => {
                          sfx.playClick();
                          setDrawer('none');
                          onNavigate('deploy');
                        }}
                      >
                        去完成 →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Secondary Modal: 8-Bank Mastery Breakdown */}
      {drawer === 'mastery' && (
        <div className="modal-backdrop" onClick={() => setDrawer('none')}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--blue)' }}>INTEL MASTERY // 8 大模块掌握度</div>
                <h3 style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>全题库实战统计 ({totalQuestions} 题)</h3>
              </div>
              <button className="icon-btn" onClick={() => { sfx.playClose(); setDrawer('none'); }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {banks.map((b) => {
                const st = profile.bankStats[b.id];
                const pct = st && st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
                return (
                  <div key={b.id} style={{ padding: '8px 10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span style={{ fontWeight: 700 }}>{b.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: pct > 0 ? 'var(--green)' : 'var(--text-muted)' }}>
                        {pct}% ({st?.answered || 0}/{b.count})
                      </span>
                    </div>
                    <div className="bar-track" style={{ height: 5 }}>
                      <div className="bar-fill" style={{ width: `${pct}%` }} />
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
