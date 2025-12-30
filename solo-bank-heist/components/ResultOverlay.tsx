
import React from 'react';

interface ResultOverlayProps {
  result: { status: 'SUCCESS' | 'FAIL' | 'BLOCKED', amount?: number };
}

const ResultOverlay: React.FC<ResultOverlayProps> = ({ result }) => {
  const styles = {
    SUCCESS: {
      color: 'text-emerald-400',
      label: 'BREACH SUCCESSFUL',
      bg: 'bg-emerald-500/20',
      border: 'border-emerald-500'
    },
    FAIL: {
      color: 'text-red-400',
      label: 'HACK FAILED',
      bg: 'bg-red-500/20',
      border: 'border-red-500'
    },
    BLOCKED: {
      color: 'text-amber-400',
      label: 'BLOCKED NODE DETECTED',
      bg: 'bg-amber-500/20',
      border: 'border-amber-500'
    }
  };

  const style = styles[result.status];

  return (
    <div className={`px-12 py-8 rounded-2xl border-2 backdrop-blur-xl ${style.bg} ${style.border} flex flex-col items-center animate-out fade-out slide-out-to-top-8 duration-1000 fill-mode-forwards`}>
      <span className={`text-5xl font-black uppercase italic tracking-tighter mb-2 ${style.color}`}>
        {style.label}
      </span>
      {result.amount !== undefined && result.amount > 0 && (
        <span className="text-2xl mono font-black text-emerald-400">
          +${result.amount.toLocaleString()}
        </span>
      )}
      {result.status !== 'SUCCESS' && (
        <span className="text-xl font-bold text-red-500 uppercase">
          -1 LIFE
        </span>
      )}
    </div>
  );
};

export default ResultOverlay;
