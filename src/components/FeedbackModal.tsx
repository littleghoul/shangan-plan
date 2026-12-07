import React, { useState } from 'react';
import { Check, Copy, MessageSquarePlus, X } from 'lucide-react';
import { sfx } from '../utils/sound';

interface Props {
  onClose: () => void;
}

const WECHAT_ID = 'qnxtj-';

export const FeedbackModal: React.FC<Props> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    sfx.playHit();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(WECHAT_ID);
      } else {
        const input = document.createElement('input');
        input.value = WECHAT_ID;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: 2 }}>
              FEEDBACK CHANNEL // 意见反馈
            </div>
            <h3 style={{ fontSize: 19, fontWeight: 900, marginTop: 3, display: 'flex', alignItems: 'center', gap: 7 }}>
              <MessageSquarePlus size={18} color="#22ff66" /> 联系作者 · 反馈建议
            </h3>
          </div>
          <button className="icon-btn" onClick={() => { sfx.playClose(); onClose(); }}>
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.65, marginBottom: 14 }}>
          如果你在使用《全能星途径》过程中遇到任何 Bug、题库纠错，或者有想新增的科目与玩法建议，欢迎直接添加作者微信反馈！
        </p>

        <div
          style={{
            padding: '14px 16px',
            background: 'rgba(34,255,102,0.08)',
            border: '1px solid var(--border-strong)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>作者微信号（点击右侧一键复制）</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 900, color: 'var(--green)', letterSpacing: 2, marginTop: 2 }}>
              {WECHAT_ID}
            </div>
          </div>

          <button className="btn-primary pulse-green" onClick={handleCopy} style={{ padding: '10px 14px', fontSize: 13 }}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? '已复制' : '复制微信号'}
          </button>
        </div>

        {copied && (
          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>
            [OK] 已复制微信号 {WECHAT_ID}，打开微信搜索添加即可反馈！
          </div>
        )}
      </div>
    </div>
  );
};
