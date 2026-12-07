import React, { useEffect, useState } from 'react';

interface Props {
  onComplete: () => void;
}

const BOOT_LOGS = [
  { at: 10, text: '[OK] NEURAL TACTICAL HUD INITIALIZED' },
  { at: 35, text: '[OK] MOUNTING 1,830 REAL EXAM ARSENAL' },
  { at: 65, text: '[OK] 6 SPECIAL OPERATORS ONLINE' },
  { at: 88, text: '[OK] EXTRACTION PROTOCOL ARMED // READY' }
];

export const BootSequence: React.FC<Props> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 2600;
    const timer = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / duration) * 100));
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(onComplete, 320);
      }
    }, 28);
    return () => window.clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="boot-overlay" onClick={onComplete}>
      <div className="boot-grid-bg" />
      <div className="boot-scan-beam" />

      {/* Corner HUD Reticles */}
      <div className="boot-corner tl" />
      <div className="boot-corner tr" />
      <div className="boot-corner bl" />
      <div className="boot-corner br" />

      {/* Rotating Dual Radar Rings + Glowing Triangle Emblem */}
      <div className="boot-radar-wrap">
        <div className="boot-ring outer" />
        <div className="boot-ring inner" />
        <div className="boot-radar-sweep" />
        <div className="boot-tri-emblem">
          <span style={{ color: '#22ff66', fontWeight: 900, fontSize: 18, marginTop: 22, letterSpacing: 2 }}>星途</span>
        </div>
      </div>

      {/* Glitch Title */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 3 }}>
        <div className="boot-title-glitch" data-text="全能星途径">
          全能星途径
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: 4, color: '#22ff66', marginTop: 6 }}>
          OMNI STAR PATH // TACTICAL EXTRACTION V2.3
        </div>
      </div>

      {/* Progress & Live System Terminal */}
      <div style={{ width: 320, maxWidth: '86%', position: 'relative', zIndex: 3 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 11, color: '#8aa095', marginBottom: 5 }}>
          <span>SYSTEM BOOT SEQUENCE</span>
          <span style={{ color: '#22ff66', fontWeight: 800 }}>{progress}%</span>
        </div>
        <div className="bar-track" style={{ height: 5, border: '1px solid rgba(34,255,102,0.3)' }}>
          <div className="bar-fill" style={{ width: `${progress}%`, boxShadow: '0 0 12px #22ff66' }} />
        </div>

        <div style={{ marginTop: 10, minHeight: 54, fontFamily: 'var(--font-mono)', fontSize: 10, lineHeight: 1.55, color: '#8aa095' }}>
          {BOOT_LOGS.filter((l) => progress >= l.at).map((l) => (
            <div key={l.at} style={{ color: l.at >= 88 ? '#22ff66' : '#9bb3a7' }}>
              {l.text}
            </div>
          ))}
        </div>
      </div>

      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#586c63', letterSpacing: 2, position: 'relative', zIndex: 3 }}>
        [ 点击任意位置跳过启动动画 ]
      </div>
    </div>
  );
};
