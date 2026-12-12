import React, { useState } from 'react';
import { BarChart3, CloudDownload, Download, MessageSquarePlus, RotateCcw, Save, Settings, Upload, Volume2, X } from 'lucide-react';
import { PlayerProfile } from '../types';
import { DEFAULT_PROFILE, normalizeProfile } from '../utils/storage';
import { sfx } from '../utils/sound';
import { voice } from '../utils/voice';
import { CURRENT_APP_VERSION } from '../utils/updater';

interface Props {
  profile: PlayerProfile;
  onUpdateProfile: (next: PlayerProfile) => void;
  onOpenUpdate: () => void;
  onOpenFeedback: () => void;
  onOpenAnalytics: () => void;
  hasUpdate: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<Props> = ({
  profile,
  onUpdateProfile,
  onOpenUpdate,
  onOpenFeedback,
  onOpenAnalytics,
  hasUpdate,
  onClose
}) => {
  const [callsign, setCallsign] = useState(profile.callsign);
  const [examTarget, setExamTarget] = useState(profile.examTarget);
  const [examDate, setExamDate] = useState(profile.examDate);
  const [dailyGoal, setDailyGoal] = useState(profile.dailyGoal);
  const [voiceEnabled, setVoiceEnabled] = useState(profile.voiceEnabled);
  const [largeText, setLargeText] = useState(profile.largeText);
  const [reducedMotion, setReducedMotion] = useState(profile.reducedMotion);
  React.useEffect(() => () => {
    voice.enabled = profile.voiceEnabled;
    if (!voice.enabled) voice.stop();
  }, [profile.voiceEnabled]);
  const [msg, setMsg] = useState('');

  const handleSave = () => {
    sfx.playHit();
    onUpdateProfile({
      ...profile,
      callsign: callsign.trim() || '特遣指挥官',
      examTarget: examTarget.trim() || '2027 国家公务员考试',
      examDate,
      dailyGoal: Math.max(5, Math.min(200, Number(dailyGoal) || 30)),
      largeText, reducedMotion, voiceEnabled
    });
    setMsg('装备与备考配置已保存！');
  };

  const handleExport = () => {
    sfx.playClick();
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shangan-plan-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg('存档 JSON 已导出，换设备时可直接导入恢复！');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (typeof parsed.hafuCoins !== 'number') throw new Error('无效的存档文件');
      const restored = normalizeProfile(parsed);
      onUpdateProfile(restored);
      setCallsign(restored.callsign);
      setExamTarget(restored.examTarget);
      setExamDate(restored.examDate);
      setDailyGoal(restored.dailyGoal);
      setVoiceEnabled(restored.voiceEnabled);
      setLargeText(restored.largeText);
      setReducedMotion(restored.reducedMotion);
      sfx.playExtract();
      setMsg('存档恢复成功！');
    } catch {
      sfx.playDenied();
      setMsg('导入失败：请选择之前导出的《全能星途径》存档 JSON。');
    }
    e.target.value = '';
  };

  const handleReset = () => {
    if (!window.confirm('确定清空本地进度并重置为初始状态吗？建议先导出备份。')) return;
    sfx.playDenied();
    onUpdateProfile(DEFAULT_PROFILE);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: 2 }}>
              游戏版本 v{CURRENT_APP_VERSION}
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 900, marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Settings size={18} color="#22ff66" /> 行动配置与存档管理
            </h3>
          </div>
          <button className="icon-btn" onClick={() => { sfx.playClose(); onClose(); }}>
            <X size={16} />
          </button>
        </div>

        {/* Quick System Tools: Update / Feedback / Analytics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
          <button
            className="btn-secondary"
            style={{
              padding: '9px 8px',
              fontSize: 12,
              borderColor: hasUpdate ? 'var(--amber)' : 'var(--green)',
              color: hasUpdate ? 'var(--amber)' : 'var(--green)'
            }}
            onClick={() => {
              onClose();
              onOpenUpdate();
            }}
          >
            <CloudDownload size={14} /> {hasUpdate ? '发现新版' : '检查更新'}
          </button>

          <button
            className="btn-secondary"
            style={{ padding: '9px 8px', fontSize: 12 }}
            onClick={() => {
              sfx.playClick();
              onClose();
              onOpenFeedback();
            }}
          >
            <MessageSquarePlus size={14} color="#22ff66" /> 意见反馈
          </button>

          <button
            className="btn-secondary"
            style={{ padding: '9px 8px', fontSize: 12 }}
            onClick={() => {
              sfx.playClick();
              onClose();
              onOpenAnalytics();
            }}
          >
            <BarChart3 size={14} color="#38bdf8" /> 数据汇总
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-dim)', display: 'block', marginBottom: 4 }}>特遣队员呼号</label>
            <input
              value={callsign}
              onChange={(e) => setCallsign(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', background: '#060a08', border: '1px solid var(--border-subtle)', color: '#fff', fontSize: 14 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-dim)', display: 'block', marginBottom: 4 }}>目标考试</label>
              <input
                value={examTarget}
                onChange={(e) => setExamTarget(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', background: '#060a08', border: '1px solid var(--border-subtle)', color: '#fff', fontSize: 13 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-dim)', display: 'block', marginBottom: 4 }}>考试日期</label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', background: '#060a08', border: '1px solid var(--border-subtle)', color: '#fff', fontSize: 13 }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'center' }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-dim)', display: 'block', marginBottom: 4 }}>每日刷题目标（题）</label>
              <input
                type="number"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                style={{ width: '100%', padding: '9px 12px', background: '#060a08', border: '1px solid var(--border-subtle)', color: '#fff', fontSize: 13 }}
              />
            </div>

            <div style={{ display: 'flex', gap: 6, marginTop: 18 }}>
              <button
                className="btn-secondary"
                style={{ flex: 1, justifyContent: 'space-between' }}
                onClick={() => {
                  sfx.playClick();
                  setVoiceEnabled((v) => {
                    const nextVal = !v;
                    voice.enabled = nextVal;
                    if (!nextVal) voice.stop();
                    return nextVal;
                  });
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Volume2 size={14} color={voiceEnabled ? '#22ff66' : '#586c63'} />
                  战术语音播报
                </span>
                <span style={{ color: voiceEnabled ? 'var(--green)' : 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  {voiceEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
              <button
                className="btn-secondary"
                style={{ padding: '8px 10px', fontSize: 12, borderColor: 'var(--green)', color: 'var(--green)' }}
                onClick={() => {
                  voice.enabled = true;
                  setVoiceEnabled(true);
                  voice.playHq('deploy_dam', { priority: 'critical' });
                  setMsg('正在试听战术总台语音...');
                }}
              >
                试听
              </button>
            </div>
          </div>

          <div className="view-settings">
            <label><input type="checkbox" checked={largeText} onChange={e => setLargeText(e.target.checked)} /> 大字题干与选项</label>
            <label><input type="checkbox" checked={reducedMotion} onChange={e => setReducedMotion(e.target.checked)} /> 减少动效与震动</label>
          </div>
          <button className="btn-primary" onClick={handleSave} style={{ marginTop: 4 }}>
            <Save size={15} /> 保存配置
          </button>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={handleExport}>
              <Download size={14} /> 导出存档 JSON
            </button>
            <label className="btn-secondary" style={{ flex: 1, cursor: 'pointer' }}>
              <Upload size={14} /> 导入恢复存档
              <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
            </label>
            <button className="btn-danger" onClick={handleReset} title="重置本地进度">
              <RotateCcw size={14} />
            </button>
          </div>

          {msg && (
            <div style={{ fontSize: 12, color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>
              [SYSTEM] {msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
