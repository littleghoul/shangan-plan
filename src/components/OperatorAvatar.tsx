import React, { useEffect, useState } from 'react';
import { Operator, OperatorStarLevel } from '../types';

interface Props {
  operator: Operator;
  height?: number | string;
  compact?: boolean;
  className?: string;
  imageSrc?: string;
  frameImage?: string | null;
  starLevel?: OperatorStarLevel;
}

export const OperatorAvatar: React.FC<Props> = ({
  operator,
  height = 220,
  compact = false,
  className,
  imageSrc,
  frameImage,
  starLevel
}) => {
  const resolvedSrc = imageSrc || operator.image;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height,
        overflow: 'hidden',
        background: `radial-gradient(circle at 50% 35%, ${operator.accent}24, #070b09 74%)`,
        border: frameImage ? '1px solid rgba(245, 176, 65, 0.6)' : `1px solid ${operator.accent}44`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {!imgFailed ? (
        <img
          src={resolvedSrc}
          alt={operator.name}
          onError={() => setImgFailed(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center'
          }}
        />
      ) : (
        <svg viewBox="0 0 240 300" style={{ width: '88%', height: '88%', opacity: 0.92 }}>
          <defs>
            <linearGradient id={`grad-${operator.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={operator.accent} stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0a120f" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          {/* Tactical Radar Rings */}
          <circle cx="120" cy="110" r="82" fill="none" stroke={operator.accent} strokeOpacity="0.22" strokeDasharray="5 5" />
          <circle cx="120" cy="110" r="56" fill="none" stroke={operator.accent} strokeOpacity="0.16" />
          {/* Operator Tactical Silhouette */}
          <path
            d="M120 48 C100 48 88 64 88 86 C88 104 97 118 106 123 L96 136 C65 144 46 168 40 218 L40 285 L200 285 L200 218 C194 168 175 144 144 136 L134 123 C143 118 152 104 152 86 C152 64 140 48 120 48 Z"
            fill={`url(#grad-${operator.id})`}
            stroke={operator.accent}
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          {/* Visor Glow */}
          <rect x="97" y="76" width="46" height="9" rx="3" fill={operator.accent} opacity="0.9" />
          {/* Tactical Rig Lines */}
          <path d="M84 154 L156 154 M92 178 L148 178 M120 144 L120 220" stroke="#08100d" strokeWidth="4" />
        </svg>
      )}

      {/* Equipped Avatar Frame Overlay */}
      {frameImage && (
        <img
          src={frameImage}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            pointerEvents: 'none',
            zIndex: 2
          }}
        />
      )}

      {/* Star Level Pill */}
      {starLevel && (
        <div
          style={{
            position: 'absolute',
            top: compact ? 4 : 8,
            left: compact ? 4 : 8,
            padding: compact ? '1px 5px' : '2px 7px',
            background: 'rgba(6, 10, 8, 0.84)',
            border: '1px solid rgba(245, 176, 65, 0.55)',
            color: '#f5b041',
            fontFamily: 'var(--font-mono)',
            fontSize: compact ? 9 : 11,
            fontWeight: 800,
            letterSpacing: 1,
            zIndex: 3
          }}
        >
          {'★'.repeat(starLevel)}
        </div>
      )}

      {/* Corner Tag */}
      {!compact && (
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            right: 8,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '4px 8px',
            background: 'rgba(6, 10, 8, 0.82)',
            borderLeft: `2px solid ${operator.accent}`,
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            zIndex: 3
          }}
        >
          <span style={{ color: operator.accent, fontWeight: 700 }}>{operator.code}</span>
          <span style={{ color: '#e8f1ec' }}>{operator.name}</span>
        </div>
      )}
    </div>
  );
};
