import React, { useState } from 'react';
import { KeyRound, X } from 'lucide-react';
import { SECRET_CODES } from '../data/gameData';
import { sfx } from '../utils/sound';

interface Props {
  redeemedCodes: string[];
  onRedeem: (code: string, coins: number) => void;
  onClose: () => void;
}

export const ArchiveModal: React.FC<Props> = ({ redeemedCodes, onRedeem, onClose }) => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const key = input.trim().toUpperCase();
    if (!key) return;
    if (redeemedCodes.includes(key)) {
      sfx.playDenied();
      setStatus({ type: 'err', msg: 'ACCESS DENIED · 该密钥已被本账号核销' });
      return;
    }
    const reward = SECRET_CODES[key];
    if (!reward) {
      sfx.playDenied();
      setStatus({ type: 'err', msg: 'ACCESS DENIED · 密钥无效或已过期' });
      return;
    }
    sfx.playExtract();
    onRedeem(key, reward.coins);
    setStatus({ type: 'ok', msg: `ACCESS GRANTED · 解锁【${reward.label}】，获得 +${reward.coins} 小星币！` });
    setInput('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: 2 }}>
              AEROSPACE BLACK ARCHIVE // NODE 0xFF01
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 900, marginTop: 4 }}>航天机密档案库</h3>
          </div>
          <button className="icon-btn" onClick={() => { sfx.playClose(); onClose(); }}>
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 16 }}>
          输入高密级通行密钥领取小星币空投补贴。内置首发彩蛋码：
          <code style={{ color: 'var(--green)', marginLeft: 6 }}>SHANGAN2026</code>、
          <code style={{ color: 'var(--amber)', marginLeft: 4 }}>DELTA666</code>、
          <code style={{ color: 'var(--blue)', marginLeft: 4 }}>KAOZONG888</code>
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入机密密钥..."
            style={{
              flex: 1,
              padding: '11px 14px',
              background: '#060a08',
              border: '1px solid var(--border-strong)',
              color: '#fff',
              fontFamily: 'var(--font-mono)',
              fontSize: 14,
              letterSpacing: 2
            }}
          />
          <button type="submit" className="btn-primary">
            <KeyRound size={15} /> 解码
          </button>
        </form>

        {status && (
          <div
            style={{
              marginTop: 14,
              padding: '10px 12px',
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              background: status.type === 'ok' ? 'rgba(34,255,102,0.12)' : 'rgba(255,59,78,0.14)',
              border: `1px solid ${status.type === 'ok' ? 'var(--green)' : 'var(--red)'}`,
              color: status.type === 'ok' ? 'var(--green)' : '#ff6b7a'
            }}
          >
            {status.msg}
          </div>
        )}
      </div>
    </div>
  );
};
