import React from 'react';
import { CURRENT_APP_VERSION } from '../utils/updater';
import { Crosshair, Database, KeyRound, Package, Settings, Shield, Users, Volume2, VolumeX } from 'lucide-react';
import { NavTab, PlayerProfile } from '../types';
import { sfx } from '../utils/sound';

interface Props {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  profile: PlayerProfile;
  onToggleSound: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
  hasUpdate: boolean;
}

const TABS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'lobby', label: '行动基地', icon: <Shield size={15} /> },
  { id: 'deploy', label: '出击配装', icon: <Crosshair size={15} /> },
  { id: 'operators', label: '特战干员', icon: <Users size={15} /> },
  { id: 'stash', label: '战利品仓', icon: <Package size={15} /> },
  { id: 'vault', label: '题库复习', icon: <Database size={15} /> }
];

export const TopNav: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  profile,
  onToggleSound,
  onOpenArchive,
  onOpenSettings,
  hasUpdate
}) => {
  return (
    <header className="top-nav">
      <div className="brand">
        <div className="brand-tri" />
        <div>
          <div className="brand-sub">全能星途径　/　v{CURRENT_APP_VERSION}</div>
        </div>
      </div>

      <nav className="nav-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => {
              sfx.playTab();
              onSelectTab(tab.id);
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="nav-status">
        <button
          className="icon-btn"
          onClick={() => {
            sfx.playClick();
            onOpenArchive();
          }}
          title="航天机密档案库（兑换密钥）"
        >
          <KeyRound size={13} />
          <span className="archive-label">机密档案</span>
        </button>

        <button className="icon-btn" onClick={onToggleSound} title="切换战术音效">
          {profile.soundEnabled ? <Volume2 size={13} color="#22ff66" /> : <VolumeX size={13} />}
        </button>

        <button
          className="icon-btn"
          style={{ position: 'relative' }}
          onClick={() => {
            sfx.playClick();
            onOpenSettings();
          }}
          title="设置 · 检查更新 · 意见反馈 · 数据汇总"
        >
          <Settings size={13} />
          {hasUpdate && (
            <span
              style={{
                position: 'absolute',
                top: 2,
                right: 2,
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'var(--red)',
                boxShadow: '0 0 6px var(--red)'
              }}
            />
          )}
        </button>

        <div className="stat-pill gold" title="小星币余额">
          <span>●</span>
          <span>{profile.hafuCoins}</span>
        </div>

        <div className="stat-pill">
          <span style={{ color: '#22ff66' }}>LV.{String(profile.level).padStart(2, '0')}</span>
        </div>
      </div>
    </header>
  );
};
