import React, { useEffect, useMemo } from 'react';

interface EffectsLayerProps {
  status: 'SUCCESS' | 'FAIL' | 'BLOCKED' | null;
  themeColor: string;
}

const rand = (min: number, max: number) => Math.random() * (max - min) + min;

const EffectsLayer: React.FC<EffectsLayerProps> = ({ status, themeColor }) => {
  const active = !!status;

  const particles = useMemo(() => {
    if (!active) return [] as Array<{ x: number; y: number; size: number; color: string; }>
    const count = status === 'SUCCESS' ? 28 : status === 'FAIL' ? 12 : 16;
    const colors = status === 'SUCCESS' ? [themeColor, '#22c55e', '#38bdf8'] : status === 'FAIL' ? ['#ef4444', '#fca5a5'] : ['#f59e0b', themeColor];
    return Array.from({ length: count }, () => ({
      x: rand(35, 65),
      y: rand(35, 65),
      size: rand(4, 9),
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
  }, [active, status, themeColor]);

  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-40">
      {/* Shockwave ring */}
      {status === 'SUCCESS' && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="rounded-full animate-ping" style={{ width: 280, height: 280, border: `2px solid ${themeColor}`, opacity: 0.8 }} />
        </div>
      )}
      {status === 'FAIL' && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="rounded-full animate-ping" style={{ width: 300, height: 300, border: '3px solid #ef4444', opacity: 0.7 }} />
        </div>
      )}
      {status === 'BLOCKED' && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="rounded-full animate-ping" style={{ width: 240, height: 240, border: '2px dashed #f59e0b', opacity: 0.6 }} />
        </div>
      )}
      {/* Particles */}
      {particles.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            filter: `drop-shadow(0 0 6px ${p.color})`,
            animation: 'floatOut 900ms ease-out forwards',
          }}
        />
      ))}
      {/* Minimal keyframes */}
      <style>
        {`
        @keyframes floatOut {
          0% { transform: translate(0,0); opacity: 0.9; }
          100% { transform: translate(${rand(-60,60)}px, ${rand(-60,60)}px); opacity: 0.0; }
        }
        `}
      </style>
    </div>
  );
};

export default EffectsLayer;
