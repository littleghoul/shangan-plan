import React, { useState } from 'react';
import { ArrowRight, CalendarCheck, CheckCircle2, Crosshair, Flame, KeyRound, Package, RotateCcw, ShieldAlert, Trophy } from 'lucide-react';
import { BankManifestItem, NavTab, Operator, PlayerProfile } from '../types';
import { MOTTO_LIST } from '../data/gameData';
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

  const today = getTodayKey();
  const checkedInToday = profile.lastCheckInDate === today;
  const claimedToday = profile.claimedQuestsDate === today ? profile.claimedQuestIds : [];

  const daysLeft = (() => {
    const target = new Date(profile.examDate);
    if (Number.isNaN(target.getTime())) return null;
    const diff = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  })();

  const dailyQuests = [
    { id: 'q_ans5', title: '完成 5 道实战答题', cur: Math.min(5, profile.todayAnswered), target: 5, reward: 80 },
    { id: 'q_combo3', title: '单局达成 3 连击', cur: Math.min(3, profile.todayMaxCombo), target: 3, reward: 100 },
    { id: 'q_ext1', title: '成功撤离 1 次', cur: Math.min(1, profile.todayExtracted), target: 1, reward: 120 }
  ];

  const accuracy =
    profile.totalAnswered > 0 ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100) : 0;

  return (
    <div className="lobby-grid">
      {/* Left Combat Telemetry Column */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="tac-panel">
          <div className="tac-panel-title">
            <span>行动基地 // TELEMETRY</span>
            <button
              onClick={() => {
                if (!checkedInToday) {
                  sfx.playExtract();
                  onDailyCheckIn();
                }
              }}
              disabled={checkedInToday}
              style={{
                background: checkedInToday ? 'rgba(255,255,255,0.05)' : 'rgba(34,255,102,0.16)',
                border: checkedInToday ? '1px solid var(--border-subtle)' : '1px solid var(--green)',
                color: checkedInToday ? 'var(--text-muted)' : 'var(--green)',
                padding: '3px 8px',
                fontSize: 11,
                cursor: checkedInToday ? 'default' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              <CalendarCheck size={12} />
              {checkedInToday ? '今日已打卡' : '每日打卡 +60币'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
            <div style={{ background: 'rgba(34,255,102,0.06)', border: '1px solid var(--border-subtle)', padding: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>今日战功</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 800, color: 'var(--green)' }}>
                {String(profile.todayMerit).padStart(3, '0')}
              </div>
            </div>
            <div style={{ background: 'rgba(245,176,65,0.06)', border: '1px solid rgba(245,176,65,0.25)', padding: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>成功撤离</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 800, color: 'var(--amber)' }}>
                {String(profile.totalExtractions).padStart(2, '0')} 次
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-dim)', marginBottom: 6 }}>
            <span>累计命中率</span>
            <span style={{ color: '#fff', fontFamily: 'var(--font-mono)' }}>
              {accuracy}% ({profile.totalCorrect}/{profile.totalAnswered})
            </span>
          </div>
          <div className="bar-track" style={{ marginBottom: 14 }}>
            <div className="bar-fill" style={{ width: `${accuracy}%` }} />
          </div>

          <div style={{ fontSize: 11, color: 'var(--green)', fontFamily: 'var(--font-mono)', marginBottom: 8 }}>
            重点模块掌握度 // {banks.length} 大战区题库
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {banks.slice(0, 6).map((b) => {
              const st = profile.bankStats[b.id];
              const pct = st && st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
              return (
                <div key={b.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                    <span style={{ color: 'var(--text-main)' }}>{b.shortName}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: pct > 0 ? 'var(--green)' : 'var(--text-muted)' }}>
                      {pct}% · {b.count}题
                    </span>
                  </div>
                  <div className="bar-track" style={{ height: 4 }}>
                    <div className="bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Operator Card */}
        <div className="tac-panel">
          <div className="tac-panel-title">
            <span>当前出战干员</span>
            <button
              onClick={() => {
                sfx.playClick();
                onNavigate('operators');
              }}
              style={{ background: 'none', border: 'none', color: 'var(--green)', cursor: 'pointer', fontSize: 11 }}
            >
              切换 →
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '92px 1fr', gap: 12, alignItems: 'center' }}>
            <OperatorAvatar operator={selectedOperator} height={110} compact />
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>
                {selectedOperator.name}{' '}
                <span style={{ fontSize: 11, color: selectedOperator.accent, fontFamily: 'var(--font-mono)' }}>
                  {selectedOperator.code}
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
                {selectedOperator.role} · {selectedOperator.specialty}
              </div>
              <div
                style={{
                  marginTop: 8,
                  padding: '5px 8px',
                  background: 'rgba(34,255,102,0.08)',
                  borderLeft: `2px solid ${selectedOperator.accent}`,
                  fontSize: 11,
                  color: '#cde7d8'
                }}
              >
                主动技能：{selectedOperator.skillTitle}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Hero & Mode Grid */}
      <section className="lobby-hero-col" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="hero-card">
          {!heroImgMissing && (
            <img
              src="./assets/backgrounds/bg-lobby-hero.jpg"
              alt="上岸计划行动基地"
              className="hero-bg-media"
              onError={() => setHeroImgMissing(true)}
            />
          )}
          <div className="hero-overlay" />

          <div className="hero-content">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 10px', background: 'rgba(34,255,102,0.14)', border: '1px solid var(--border-strong)', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--green)', marginBottom: 12 }}>
              <Flame size={13} />
              公考搜打撤战术模拟 · 已接入 {totalQuestions} 道真实题库
            </div>
            <h1 style={{ fontSize: 34, fontWeight: 900, letterSpacing: 3, color: '#fff', lineHeight: 1.2 }}>
              上岸计划 · 搜打撤行动
            </h1>
            <p style={{ color: '#b7ccc0', fontSize: 14, lineHeight: 1.7, marginTop: 10 }}>
              每答对一题即完成一次精准击杀并开箱摸金；连击充能释放干员战术技能；每 5 题开放撤离点——见好就收安全带出大红，还是深入高危区博弈翻倍收益，由你决定！
            </p>
          </div>

          <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
            <button
              className="btn-primary pulse-green"
              onClick={() => {
                sfx.playClick();
                onNavigate('deploy');
              }}
            >
              <Crosshair size={16} />
              出击配装 · 进入战区
              <ArrowRight size={16} />
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                sfx.playClick();
                onQuickDeploy('patrol');
              }}
            >
              快速部署（零号大坝）
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                sfx.playClick();
                setMottoIdx((i) => (i + 1) % MOTTO_LIST.length);
              }}
            >
              战术播报
            </button>
          </div>
        </div>

        {/* Tactical Voice Banner */}
        <div
          style={{
            marginTop: 12,
            padding: '10px 14px',
            background: 'rgba(34,255,102,0.06)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 13,
            color: '#c8dfd2'
          }}
        >
          <span>
            <strong style={{ color: 'var(--green)', fontFamily: 'var(--font-mono)', marginRight: 8 }}>[HQ RADIO]</strong>
            “{MOTTO_LIST[mottoIdx]}”
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--amber)' }}>
            {profile.examTarget}
            {daysLeft !== null && daysLeft >= 0 ? ` · 倒计时 ${daysLeft} 天` : ''}
          </span>
        </div>

        {/* Daily Tactical Quests */}
        <div className="tac-panel" style={{ marginTop: 12, padding: 14 }}>
          <div className="tac-panel-title" style={{ marginBottom: 10 }}>
            <span>每日战备任务 // DAILY OPS</span>
            <span style={{ color: 'var(--text-dim)' }}>今日进度 {profile.todayAnswered}/{profile.dailyGoal} 题</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
            {dailyQuests.map((q) => {
              const done = q.cur >= q.target;
              const claimed = claimedToday.includes(q.id);
              return (
                <div
                  key={q.id}
                  style={{
                    padding: '10px 12px',
                    background: 'rgba(255,255,255,0.025)',
                    border: done && !claimed ? '1px solid var(--green)' : '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{q.title}</div>
                    <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', marginTop: 2 }}>
                      {q.cur} / {q.target} · 奖励 +{q.reward} 币
                    </div>
                  </div>
                  {claimed ? (
                    <span style={{ color: 'var(--text-muted)', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <CheckCircle2 size={13} /> 已领
                    </span>
                  ) : (
                    <button
                      className={done ? 'btn-primary' : 'btn-secondary'}
                      disabled={!done}
                      style={{ padding: '5px 10px', fontSize: 11 }}
                      onClick={() => {
                        sfx.playExtract();
                        onClaimQuest(q.id, q.reward);
                      }}
                    >
                      {done ? '领取' : '进行中'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3 Secondary Action Cards */}
        <div className="lobby-cards">
          <button
            className="mode-card"
            onClick={() => {
              sfx.playClick();
              onQuickDeploy('wrong');
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--red)', marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>REVIEW // 错题清剿</span>
              <RotateCcw size={16} />
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>错题复仇行动</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 6 }}>
              当前已记录 <strong style={{ color: 'var(--red)' }}>{profile.wrongIds.length}</strong> 道高危错题，专项清剿消除失分隐患。
            </div>
          </button>

          <button
            className="mode-card"
            onClick={() => {
              sfx.playClick();
              onNavigate('stash');
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--amber)', marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>STASH // 战利品黑市</span>
              <Package size={16} />
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>摸金收藏与补给</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 6 }}>
              仓库收藏 <strong style={{ color: 'var(--amber)' }}>{profile.stash.length}</strong> 件战利品，可出售换哈夫币购入防弹板与安全箱。
            </div>
          </button>

          <button
            className="mode-card"
            onClick={() => {
              sfx.playClick();
              onOpenArchive();
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)', marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>NODE 0xFF01 // 彩蛋</span>
              <KeyRound size={16} />
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>航天机密档案库</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 6 }}>
              输入机密密钥领取战术空投哈夫币补贴（提示：试试 SHANGAN2026）。
            </div>
          </button>
        </div>

        {/* Bottom Mini Stats */}
        <div className="lobby-mini-stats">
          <div className="tac-panel" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Trophy size={18} color="#f5b041" />
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>已解锁干员</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800 }}>
                {profile.unlockedOperators.length} / 6
              </div>
            </div>
          </div>
          <div className="tac-panel" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldAlert size={18} color="#22ff66" />
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>撤离成功率</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800 }}>
                {profile.totalExtractions + profile.totalMias > 0
                  ? Math.round((profile.totalExtractions / (profile.totalExtractions + profile.totalMias)) * 100)
                  : 100}
                %
              </div>
            </div>
          </div>
          <div className="tac-panel" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Crosshair size={18} color="#38bdf8" />
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>题库总弹药量</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800 }}>{totalQuestions} 题</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
