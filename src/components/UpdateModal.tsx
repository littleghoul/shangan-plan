import React, { useEffect, useState } from 'react';
import { CheckCircle2, CloudDownload, RefreshCw, X } from 'lucide-react';
import { applyHotUpdate, checkForHotUpdate, CURRENT_APP_VERSION, UpdateCheckResult } from '../utils/updater';
import { sfx } from '../utils/sound';

interface Props {
  onClose: () => void;
}

export const UpdateModal: React.FC<Props> = ({ onClose }) => {
  const [checking, setChecking] = useState(true);
  const [result, setResult] = useState<UpdateCheckResult | null>(null);
  const [updating, setUpdating] = useState(false);

  const runCheck = async () => {
    setChecking(true);
    const res = await checkForHotUpdate();
    setResult(res);
    setChecking(false);
  };

  useEffect(() => {
    void runCheck();
  }, []);

  const handleApply = async () => {
    sfx.playExtract();
    setUpdating(true);
    await applyHotUpdate();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: 2 }}>
              OTA HOT UPDATE // 在线热更新中心
            </div>
            <h3 style={{ fontSize: 19, fontWeight: 900, marginTop: 3, display: 'flex', alignItems: 'center', gap: 7 }}>
              <CloudDownload size={18} color="#22ff66" /> 检查并同步最新版本
            </h3>
          </div>
          <button className="icon-btn" onClick={() => { sfx.playClose(); onClose(); }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ color: 'var(--text-dim)' }}>当前客户端版本</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: '#fff', fontWeight: 700 }}>v{CURRENT_APP_VERSION}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-dim)' }}>云端最新版本</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)', fontWeight: 700 }}>
              {checking ? '检测中...' : `v${result?.remoteVersion || CURRENT_APP_VERSION}`}
            </span>
          </div>
        </div>

        {!checking && result && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              background: result.error
                ? 'rgba(255,59,78,0.12)'
                : result.hasUpdate
                  ? 'rgba(34,255,102,0.12)'
                  : 'rgba(56,189,248,0.08)',
              border: `1px solid ${result.error ? 'var(--red)' : result.hasUpdate ? 'var(--green)' : 'rgba(56,189,248,0.35)'}`,
              fontSize: 12,
              lineHeight: 1.6
            }}
          >
            {result.error ? (
              <span style={{ color: '#ff6b7a' }}>检测失败：{result.error}</span>
            ) : result.hasUpdate ? (
              <>
                <div style={{ color: 'var(--green)', fontWeight: 800, marginBottom: 4 }}>
                  发现云端新版本 v{result.remoteVersion}！无需重装 APK，点击下方即可热更新。
                </div>
                <div style={{ color: '#d7ece0' }}>更新内容：{result.notes}</div>
              </>
            ) : (
              <div style={{ color: 'var(--blue)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={15} /> 当前已是最新版本（你的本地角色进度与小星币会自动保留）。
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button
            className="btn-primary pulse-green"
            style={{ flex: 1 }}
            disabled={checking || updating}
            onClick={handleApply}
          >
            <RefreshCw size={15} />
            {updating ? '正在同步云端资源...' : result?.hasUpdate ? '立即热更新并重启' : '强制刷新最新云端资源'}
          </button>
          <button
            className="btn-secondary"
            disabled={checking}
            onClick={() => {
              sfx.playClick();
              void runCheck();
            }}
          >
            重新检测
          </button>
        </div>
      </div>
    </div>
  );
};
