import React, { useEffect, useState } from 'react';
import { CheckCircle2, CloudDownload, RefreshCw, X } from 'lucide-react';
import { applyHotUpdate, checkForHotUpdate, CURRENT_APP_VERSION, UpdateCheckResult } from '../utils/updater';

interface Props {
  onClose: () => void;
  onChecked: (hasUpdate: boolean) => void;
}

export const UpdateModal: React.FC<Props> = ({ onClose, onChecked }) => {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<UpdateCheckResult | null>(null);
  const [checkedAt, setCheckedAt] = useState('');
  const [updating, setUpdating] = useState(false);
  const offline = location.protocol === 'file:';
  const checking = !offline && !result;

  useEffect(() => {
    if (offline) return;
    let active = true;
    // Keep a quick successful retry visible even on a fast connection.
    const feedback = new Promise(resolve => window.setTimeout(resolve, 400));
    void Promise.all([checkForHotUpdate(), feedback]).then(([res]) => {
      if (!active) return;
      setResult(res);
      setCheckedAt(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
      if (!res.error) onChecked(res.hasUpdate);
    });
    return () => { active = false; };
  }, [attempt, offline, onChecked]);

  const color = result?.error ? '#ff98a4' : result?.hasUpdate ? 'var(--green)' : 'var(--blue)';
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="检查更新" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CloudDownload size={19} color="var(--green)" /> 检查更新
          </h3>
          <button className="icon-btn" aria-label="关闭" onClick={onClose}><X size={16} /></button>
        </div>
        <div style={{ display: 'flex', gap: 18, fontSize: 14, flexWrap: 'wrap' }}>
          <span>游戏版本　<strong>v{CURRENT_APP_VERSION}</strong></span>
          {!offline && <span>云端版本　<strong style={{ color: 'var(--green)' }}>
            {result?.remoteVersion ? 'v' + result.remoteVersion : '—'}
          </strong></span>}
        </div>
        <div role="status" style={{ margin: '14px 0', padding: '10px 12px', fontSize: 14, lineHeight: 1.6,
          background: 'rgba(255,255,255,.04)', borderLeft: '2px solid ' + color }}>
          {offline ? '当前是离线单文件版。请打开在线版获取最新内容。'
            : checking ? '正在检测最新版本…'
            : result?.error ? <strong style={{ color }}>检测失败，{result.error}</strong>
            : result?.hasUpdate ? <>
              <strong style={{ color }}>发现新版本 v{result.remoteVersion}</strong>
              <div>{result.notes}</div>
            </> : <span style={{ display: 'flex', gap: 6, alignItems: 'center', color }}>
              <CheckCircle2 size={16} /> 当前已是最新版本
            </span>}
          {!checking && !offline && <div style={{ color: 'var(--text-dim)', fontSize: 12, marginTop: 4 }}>
            检测时间 {checkedAt}　·　更新游戏内容会保留本机进度
          </div>}
        </div>
        {!offline && <div style={{ display: 'flex', gap: 10 }}>
          {!result?.error && <button className="btn-primary" style={{ flex: 1 }} disabled={checking || updating}
            onClick={() => { setUpdating(true); applyHotUpdate(); }}>
            <RefreshCw size={15} />
            {updating ? '正在刷新…' : result?.hasUpdate ? '立即热更新并重启' : '强制刷新游戏'}
          </button>}
          <button className={result?.error ? 'btn-primary' : 'btn-secondary'} disabled={checking || updating}
            onClick={() => { setResult(null); setAttempt(n => n + 1); }}>
            {checking ? '检测中…' : '重新检测'}
          </button>
        </div>}
      </div>
    </div>
  );
};
