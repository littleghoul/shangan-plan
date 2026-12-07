import React from 'react';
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
}

const TABS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'lobby', label: '行动基地', icon: <Shield size={15} /> },
  { id: 'deploy', label: '出击配装', icon: <Crosshair size={15} /> },
  { id: 'operators', label: '特战干员', icon: <Users size={15} /> },
  { id: 'stash', label: '战利品仓', icon: <Package size={15} /> },
  { id: 'vault', label: '题库仓库', icon: <Database size={15} /> }
];

export const TopNav: React.FC<Props> = ({ activeTab, onSelectTab, profile, onToggleSound, onOpenArchive, onOpenSettings }) => {
  return (
    <>
      <header className="top-nav">
        <div className="brand">
          <div className="brand-tri" />
          <div>
            <div className="brand-title">上岸计划</div>
            <div className="brand-sub">SHANGAN PLAN // V2.0</div>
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
            <KeyRound size={14} />
            <span className="archive-label">机密档案</span>
          </button>

          <button className="icon-btn" onClick={onToggleSound} title="切换战术音效">
            {profile.soundEnabled ? <Volume2 size={14} color="#22ff66" /> : <VolumeX size={14} />}
          </button>

          <button
            className="icon-btn"
            onClick={() => {
              sfx.playClick();
              onOpenSettings();
            }}
            title="装备配置与存档管理"
          >
            <Settings size={14} />
          </button>

          <div className="stat-pill gold" title="哈夫币余额">
            <span>●</span>
            <span>{profile.hafuCoins}</span>
          </div>

          <div className="stat-pill">
            <span style={{ color: '#22ff66' }}>LV.{String(profile.level).padStart(2, '0')}</span>
          </div>
        </div>
      </header>

      {/* Mobile Native-Style Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="主导航">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`mobile-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => {
              sfx.playTab();
              onSelectTab(tab.id);
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};
