
import React from 'react';
import { Chamber } from '../types';

interface WheelProps {
  chambers: Chamber[];
  selectedId: number | null;
  onChamberClick: (id: number) => void;
  themeColor: string;
  isLocking: boolean;
  successId?: number | null;
}

const Wheel: React.FC<WheelProps> = ({ chambers, selectedId, onChamberClick, themeColor, isLocking, successId }) => {
  const radius = 240;
  const centerX = 300;
  const centerY = 300;

  return (
    <div className={`relative w-[600px] h-[600px] flex items-center justify-center animate-in fade-in zoom-in duration-500 ${isLocking ? 'pointer-events-none' : ''}`}>
      <div className="absolute inset-0 border-8 border-slate-900 rounded-full shadow-[inset_0_0_50px_rgba(34,211,238,0.08)]" />
      {/* Rotating scan ring */}
      <svg width="600" height="600" className="absolute inset-0 animate-spin" style={{ animationDuration: '10s' }}>
        <circle cx="300" cy="300" r="260" stroke={themeColor} strokeWidth="2" strokeDasharray="8 12" fill="none" opacity="0.15" />
      </svg>
      <div className="absolute w-[200px] h-[200px] bg-slate-900 border-4 rounded-full flex flex-col items-center justify-center z-10 shadow-2xl" style={{ borderColor: themeColor }}>
        {isLocking ? (
             <div className="text-xl font-black uppercase animate-pulse" style={{ color: themeColor }}>BREACHING...</div>
        ) : (
            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50" style={{ color: themeColor }}>Active Node</span>
        )}
      </div>

      <svg width="600" height="600" className="rotate-x-12 perspective-1000">
        {chambers.map((chamber, i) => {
          const angle = (i * (360 / chambers.length)) * (Math.PI / 180);
          const x = centerX + radius * Math.cos(angle);
          const y = centerY + radius * Math.sin(angle);
          const isSelected = selectedId === chamber.id;
          
          return (
            <g 
              key={chamber.id} 
              className={`cursor-pointer transition-all duration-300 ${chamber.isBurned || chamber.isLocked ? 'opacity-30 pointer-events-none' : 'hover:opacity-100'}`}
              onClick={() => onChamberClick(chamber.id)}
            >
              <circle
                cx={x}
                cy={y}
                r="34"
                className={`transition-all duration-300 ${isSelected ? 'stroke-4' : 'fill-slate-950 stroke-2'}`}
                style={{ 
                    fill: isSelected ? themeColor : undefined, 
                    stroke: chamber.isLocked ? '#450a0a' : (isSelected ? '#fff' : `${themeColor}44`),
                    filter: isSelected ? `drop-shadow(0 0 10px ${themeColor})` : `drop-shadow(0 0 3px ${themeColor}33)`
                }}
              />

              {/* Success pulse effect */}
              {successId === chamber.id && (
                <circle
                  cx={x}
                  cy={y}
                  r="48"
                  className="animate-ping"
                  style={{ fill: 'none', stroke: themeColor, strokeWidth: 3, opacity: 0.8 }}
                />
              )}
              
              {chamber.isLocked && (
                <text x={x} y={y + 5} textAnchor="middle" fill="#7f1d1d" fontSize="20" fontWeight="black" className="mono italic">LOCK</text>
              )}

              {!chamber.isLocked && (
                  <>
                    {chamber.isRevealedBlocked && chamber.isBlocked && (
                        <text x={x} y={y + 5} textAnchor="middle" fill="#ef4444" fontSize="22" fontWeight="black" className="mono">X</text>
                    )}
                    {chamber.isRevealedBlocked && !chamber.isBlocked && (
                        <text x={x} y={y + 5} textAnchor="middle" fill="#22c55e" fontSize="22" fontWeight="black" className="mono">✓</text>
                    )}
                    {!chamber.isRevealedBlocked && (
                        <text x={x} y={y + 5} textAnchor="middle" fill={isSelected ? '#020617' : themeColor} fontSize="14" fontWeight="bold" className="mono opacity-80">
                            {i + 1}
                        </text>
                    )}
                  </>
              )}
              
              {chamber.isRevealedValue && !chamber.isLocked && (
                <text x={x} y={y + 48} textAnchor="middle" fill={themeColor} fontSize="9" fontWeight="black" className="mono">
                  ${Math.floor(chamber.value)}
                </text>
              )}

              {chamber.isBurned && !chamber.isLocked && (
                <line x1={x - 12} y1={y - 12} x2={x + 12} y2={y + 12} stroke="#334155" strokeWidth="3" />
              )}

              {chamber.isBurned && chamber.isSabotage && !chamber.isLocked && (
                <text x={x} y={y - 42} textAnchor="middle" fill="#f59e0b" fontSize="16" fontWeight="black" className="mono">
                  !
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default Wheel;
