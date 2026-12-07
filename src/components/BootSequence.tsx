import React, { useEffect, useState } from 'react';

interface Props {
  onComplete: () => void;
}

export const BootSequence: React.FC<Props> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 1800;
    const timer = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / duration) * 100));
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(onComplete, 260);
      }
    }, 30);
    return () => window.clearInterval(timer);
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: '#050807',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        cursor: 'pointer'
      }}
    >
      <div
        style={{
          width: 84,
          height: 84,
          border: '2px solid #22ff66',
          clipPath: 'polygon(50% 4%, 98% 94%, 2% 94%)',
          background: 'linear-gradient(180deg, rgba(34,255,102,0.32), rgba(34,255,102,0.03))',
          boxShadow: '0 0 36px rgba(34,255,102,0.45)',
          display: 'grid',
          placeItems: 'center'
        }}
      >
        <span style={{ color: '#22ff66', fontWeight: 900, fontSize: 18, marginTop: 22 }}>上岸</span>
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: 8, color: '#fff' }}>上岸计划</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: 4, color: '#22ff66', marginTop: 6 }}>
          SHANGAN PLAN // TACTICAL EXTRACTION SYSTEM
        </div>
      </div>

      <div style={{ width: 280 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 11, color: '#8aa095', marginBottom: 6 }}>
          <span>LOADING COMBAT ASSETS</span>
          <span>{progress}%</span>
        </div>
        <div className="bar-track" style={{ height: 4 }}>
          <div className="bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#586c63', letterSpacing: 2 }}>
        点击任意位置跳过 // SYSTEM READY V2.0
      </div>
    </div>
  );
};
