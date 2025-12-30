import React from 'react';

interface TimerBarProps {
  total: number;
  remaining: number;
  themeColor: string;
}

function formatTime(s: number) {
  const clamped = Math.max(0, Math.floor(s));
  const m = Math.floor(clamped / 60);
  const sec = clamped % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

const TimerBar: React.FC<TimerBarProps> = ({ total, remaining, themeColor }) => {
  const pct = Math.max(0, Math.min(100, (remaining / total) * 100));
  const danger = remaining <= 10;
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: themeColor }}>Trace Timer</span>
        <span className={`text-xs font-mono ${danger ? 'text-red-400' : 'text-cyan-100'}`}>{formatTime(remaining)}</span>
      </div>
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${danger ? 'bg-red-500' : 'bg-cyan-500'}`}
          style={{ width: `${pct}%`, boxShadow: `0 0 10px ${themeColor}` }}
        />
      </div>
    </div>
  );
};

export default TimerBar;
