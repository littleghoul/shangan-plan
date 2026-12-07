import React from 'react';
import { BarChart3, CloudDownload, Crosshair, Database, KeyRound, Maximize2, MessageSquarePlus, Package, Settings, Shield, Users, Volume2, VolumeX } from 'lucide-react';
import { NavTab, PlayerProfile } from '../types';
import { sfx } from '../utils/sound';

interface Props {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  profile: PlayerProfile;
  onToggleSound: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
  onOpenUpdate: () => void;
  onOpenAnalytics: () => void;
  onOpenFeedback: () => void;
  hasUpdate: boolean;
}

const TABS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'lobby', label: '行动基地', icon: <Shield size={15} /> },
  { id: 'deploy', label: '出击配装', icon: <Crosshair size={15} /> },
  { id: 'operators', label: '特战干员', icon: <Users size={15} /> },
  { id: 'stash', label: '战利品仓', icon: <Package size={15} /> },
  { id: 'vault', label: '题库仓库', icon: <Database size={15} /> }
];

export const TopNav: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  profile,
  onToggleSound,
  onOpenArchive,
  onOpenSettings,
  onOpenUpdate,
  onOpenAnalytics,
  onOpenFeedback,
  hasUpdate
}) => {
  const handleFullscreen = async () => {
    sfx.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
        if (orient?.lock) {
          await orient.lock('landscape').catch(() => {});
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore on browsers that disallow fullscreen API (e.g. iOS Safari)
    }
  };

  return (
    <header className="top-nav">
      <div className="brand">
        <div className="brand-tri" />
        <div>
          <div className="brand-title">全能星途径</div>
          <div className="brand-sub">OMNI STAR PATH // V2.6</div>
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
          style={{
            position: 'relative',
            borderColor: hasUpdate ? 'var(--amber)' : 'var(--green)',
            color: hasUpdate ? 'var(--amber)' : 'var(--green)',
            background: hasUpdate ? 'rgba(245,176,65,0.16)' : 'rgba(34,255,102,0.1)',
            fontWeight: 700
          }}
          onClick={() => {
            sfx.playClick();
            onOpenUpdate();
          }}
          title="在线检查并同步最新版本"
        >
          <CloudDownload size={13} />
          <span>{hasUpdate ? '发现更新' : '检查更新'}</span>
          {hasUpdate && (
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: 'var(--red)',
                boxShadow: '0 0 8px var(--red)'
              }}
            />
          )}
        </button>

        <button
          className="icon-btn"
          onClick={() => {
            sfx.playClick();
            onOpenFeedback();
          }}
          title="意见反馈（添加微信 qnxtj-）"
        >
          <MessageSquarePlus size={13} color="#22ff66" />
          <span className="archive-label">意见反馈</span>
        </button>

        <button
          className="icon-btn"
          onClick={() => {
            sfx.playClick();
            onOpenAnalytics();
          }}
          title="全网实时数据看板（装机/DAU/刷题量）"
        >
          <BarChart3 size={13} color="#38bdf8" />
        </button>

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

        <button className="icon-btn" onClick={handleFullscreen} title="全屏横屏模式">
          <Maximize2 size={13} />
        </button>

        <button
          className="icon-btn"
          onClick={() => {
            sfx.playClick();
            onOpenSettings();
          }}
          title="装备配置与存档管理"
        >
          <Settings size={13} />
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
