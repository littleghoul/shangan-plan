import React, { useState } from 'react';
import { ArrowRight, BarChart3, CalendarCheck, CheckCircle2, ClipboardList, Crosshair, Package, Volume2, X } from 'lucide-react';
import { OperatorPortrait } from './OperatorPortrait';
import { voice } from '../utils/voice';
import { weakestBank } from '../utils/raidRules';
import { BankManifestItem, NavTab, Operator, PlayerProfile } from '../types';

import {
  getEffectiveOperatorImage,
  getEquippedTitleItem,
  getOperatorStarLevel,
  getShowcasedCollectible
} from '../utils/airdropEngine';
import { sfx } from '../utils/sound';
import { getTodayKey } from '../utils/storage';


interface Props {
  profile: PlayerProfile;
  banks: BankManifestItem[];
  selectedOperator: Operator;
  totalQuestions: number;
  onNavigate: (tab: NavTab) => void;
  onQuickDeploy: (mode: 'patrol' | 'wrong' | 'focus') => void;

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

  onDailyCheckIn,
  onClaimQuest
}) => {
  const [mode, setMode] = useState<'focus' | 'patrol' | 'wrong'>('focus');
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

  const equippedTitle = getEquippedTitleItem(profile);
  const showcasedCollectible = getShowcasedCollectible(profile);
  const selectedOpStar = getOperatorStarLevel(profile, selectedOperator.id);
  const selectedOpImage = getEffectiveOperatorImage(selectedOperator, profile);

  const weakId = weakestBank(profile.bankStats, new Set(banks.map(b => b.id)));
  const weak = banks.find(b => b.id === weakId)?.shortName;
  const wrong = profile.wrongIds.length;
  const mission = {
    focus: { title: '五题特训', tag: 'FOCUS', brief: [
      wrong ? '优先复习 ' + Math.min(2, wrong) + ' 道错题' : '',
      weak ? '加强「' + weak + '」' : '混合题库热身',
      '一组结束即可撤离'
    ].filter(Boolean).join('，') + '。' },
    patrol: { title: '连续巡逻', tag: 'PATROL', brief: '每五题开放一次撤离点。继续深入，稀有物资掉落机会更高。' },
    wrong: { title: '错题清剿', tag: 'REVIEW', brief: '只抽错题，每题出现一次。答对后从错题本移除。' }
  }[mode];
  const done = profile.todayAnswered;
  return (
    <div className="ops-base">
      <img className="ops-back" src="./assets/backgrounds/bg-map-dam.jpg" alt="" />
      <OperatorPortrait className="ops-portrait" operator={selectedOperator} src={selectedOpImage} />
      <div className="ops-shade" />
      <div className="ops-head">
        <div><b>{profile.callsign}</b>　{profile.examTarget}{daysLeft !== null && daysLeft >= 0 && ' · 还有 ' + daysLeft + ' 天'}</div>
        <button disabled={checkedInToday} onClick={() => {sfx.playExtract(); onDailyCheckIn();}}>
          <CalendarCheck size={15}/>{checkedInToday ? '今日已打卡' : '打卡 +60'}
        </button>
      </div>
      <section className="ops-mission">
        <div className="ops-eyebrow"><i/> ZERO DAM　/　{mission.tag}</div>
        <h1>{mission.title}</h1>
        <p>{mission.brief}</p>
        <div className="ops-modes" role="group" aria-label="选择行动模式">
          <button aria-pressed={mode === 'focus'} onClick={() => setMode('focus')}>特训</button>
          <button aria-pressed={mode === 'patrol'} onClick={() => setMode('patrol')}>巡逻</button>
          <button aria-pressed={mode === 'wrong'} disabled={!wrong} onClick={() => setMode('wrong')}>错题 {wrong}</button>
        </div>
        <div className="ops-action">
          <button className="ops-start" onClick={() => {sfx.playClick(); onQuickDeploy(mode);}}>
            <Crosshair size={20}/> 开始行动 <ArrowRight size={19}/>
          </button>
          <button onClick={() => onNavigate('deploy')}>自选配装</button>
        </div>
        <div className="ops-meta">零号大坝　/　每题 45 秒　/　免费入场</div>
      </section>
      <div className="ops-id">
        <span>{selectedOperator.code}　<b>{'★'.repeat(selectedOpStar)}</b></span>
        <div><button onClick={() => onNavigate('operators')}>{selectedOperator.name} <ArrowRight size={17}/></button>
          <button aria-label="试听干员语音" title={profile.voiceEnabled ? '试听干员语音' : '请在设置中开启战术语音'} disabled={!profile.voiceEnabled}
            onClick={() => voice.playOperator(selectedOperator.id, 'select', profile.equippedSkins[selectedOperator.id], {priority:'critical'})}><Volume2 size={18}/></button>
        </div>
        <p>{selectedOperator.role}　·　{selectedOperator.skillTitle}</p>
        {equippedTitle && <small>{equippedTitle.name}</small>}
      </div>
      <div className="ops-foot">
        <div className="ops-goal">
          <div>今日进度 <strong>{done} / {profile.dailyGoal} 题</strong></div>
          <div className="bar-track"><div className="bar-fill" style={{width:Math.min(100, done / Math.max(profile.dailyGoal,1)*100)+'%'}}/></div>
        </div>
        <button onClick={() => setDrawer('quests')}><ClipboardList/>每日任务{claimableCount > 0 && <b>+{claimableCount}</b>}</button>
        <button onClick={() => setDrawer('mastery')}><BarChart3/>专项战绩</button>
        <button onClick={() => onNavigate('stash')}><Package/>{showcasedCollectible?.shortName || '战利品'} {profile.airdropKeys > 0 ? '· 密钥 ×'+profile.airdropKeys : '· '+profile.stash.length}</button>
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
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--blue)' }}>累计实战 {profile.totalAnswered} 题 · 正确率 {accuracy}% · 成功撤离 {profile.totalExtractions} 次</div>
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
                        {pct}% · 答过 {st?.answered || 0} 次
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
