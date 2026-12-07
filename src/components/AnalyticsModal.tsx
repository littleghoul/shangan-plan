import React, { useEffect, useState } from 'react';
import { Activity, BarChart3, CheckCircle2, RefreshCw, Users, X } from 'lucide-react';
import { fetchGlobalStats, GlobalStats } from '../utils/analytics';
import { sfx } from '../utils/sound';

interface Props {
  onClose: () => void;
}

export const AnalyticsModal: React.FC<Props> = ({ onClose }) => {
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const data = await fetchGlobalStats();
    setStats(data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: 2 }}>
              GLOBAL TELEMETRY // 实时数据看板
            </div>
            <h3 style={{ fontSize: 19, fontWeight: 900, marginTop: 3, display: 'flex', alignItems: 'center', gap: 7 }}>
              <BarChart3 size={18} color="#22ff66" /> 全能星途径 · 全网实时统计
            </h3>
          </div>
          <button className="icon-btn" onClick={() => { sfx.playClose(); onClose(); }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div style={{ padding: 12, background: 'rgba(34,255,102,0.08)', border: '1px solid var(--border-strong)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-dim)' }}>
              <Users size={13} color="#22ff66" /> 累计装机 / 活跃设备
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 900, color: 'var(--green)', marginTop: 4 }}>
              {loading ? '...' : stats?.installs ?? 0}
            </div>
          </div>

          <div style={{ padding: 12, background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.35)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-dim)' }}>
              <Activity size={13} color="#38bdf8" /> 今日活跃人数 (DAU)
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 900, color: 'var(--blue)', marginTop: 4 }}>
              {loading ? '...' : stats?.todayDau ?? 0}
            </div>
          </div>

          <div style={{ padding: 12, background: 'rgba(245,176,65,0.08)', border: '1px solid rgba(245,176,65,0.35)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-dim)' }}>
              <CheckCircle2 size={13} color="#f5b041" /> 全网累计刷题总量
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 900, color: 'var(--amber)', marginTop: 4 }}>
              {loading ? '...' : stats?.totalAnswers ?? 0}
            </div>
          </div>

          <div style={{ padding: 12, background: 'rgba(192,132,252,0.08)', border: '1px solid rgba(192,132,252,0.35)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-dim)' }}>
              <BarChart3 size={13} color="#c084fc" /> 全网成功撤离次数
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 900, color: 'var(--purple)', marginTop: 4 }}>
              {loading ? '...' : stats?.totalExtractions ?? 0}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            匿名设备去重统计 · 日期 {stats?.todayDate || '--'}
          </span>
          <button
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: 12 }}
            onClick={() => {
              sfx.playClick();
              void load();
            }}
          >
            <RefreshCw size={13} /> 刷新数据
          </button>
        </div>
      </div>
    </div>
  );
};
