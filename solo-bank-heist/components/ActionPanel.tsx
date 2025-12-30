
import React from 'react';
import { HackRisk, Power } from '../types';
import { POWERS_DATA, RISK_PROFILES } from '../constants';

interface ActionPanelProps {
  selectedChamberId: number | null;
  inventory: Record<string, number>;
  greedLevel: number;
  onHack: (risk: HackRisk) => void;
  onPower: (powerId: string) => void;
  onEnd: () => void;
  activePower: string | null;
  themeColor: string;
  isLocking: boolean;
}

const ActionPanel: React.FC<ActionPanelProps> = ({ 
  selectedChamberId, inventory, greedLevel, onHack, onPower, onEnd, activePower, themeColor, isLocking 
}) => {
  return (
    <div className="w-80 flex gap-4 h-[600px] animate-in slide-in-from-right duration-500">
      {/* Greed Meter */}
      <div className="w-12 h-full bg-slate-900 border border-slate-800 rounded-full flex flex-col-reverse p-1 relative overflow-hidden">
        <div 
          className="w-full rounded-full transition-all duration-1000"
          style={{ 
            height: `${greedLevel * 10}%`, 
            backgroundColor: greedLevel >= 8 ? '#f43f5e' : greedLevel >= 4 ? '#f59e0b' : themeColor,
            boxShadow: `0 0 20px ${greedLevel >= 8 ? '#f43f5e' : themeColor}`
          }}
        />
        <div className="absolute inset-x-0 bottom-4 text-[8px] font-black text-center uppercase tracking-tighter mix-blend-difference">Greed</div>
      </div>

      <div className="flex-1 flex flex-col gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-widest opacity-50 border-b border-slate-800 pb-2" style={{ color: themeColor }}>Risk Selection</h3>
            
            <div className="flex flex-col gap-3">
            {[HackRisk.SAFE, HackRisk.MEDIUM, HackRisk.HIGH].map((value) => {
                const profile = RISK_PROFILES[value];
                const isDisabled = selectedChamberId === null || isLocking;
                
                return (
                <button
                    key={value}
                    disabled={isDisabled}
                    onClick={() => onHack(value)}
                    className={`
                    relative overflow-hidden p-4 rounded-xl border transition-all flex justify-between items-center group
                    ${isDisabled ? 'opacity-20 border-slate-800' : 'bg-slate-950 hover:bg-slate-800 hover:-translate-x-1'}
                    ${value === HackRisk.SAFE ? 'border-emerald-500/50 hover:border-emerald-400' : ''}
                    ${value === HackRisk.MEDIUM ? 'border-amber-900/20 hover:border-amber-500' : ''}
                    ${value === HackRisk.HIGH ? 'border-red-900/20 hover:border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : ''}
                    `}
                >
                    <div className="text-left">
                    <span className={`block text-xs font-black uppercase ${value === HackRisk.SAFE ? 'text-emerald-400' : value === HackRisk.MEDIUM ? 'text-amber-500' : 'text-red-500'}`}>
                        {value}
                    </span>
                    <span className="text-[8px] text-slate-500 uppercase">Success: {(profile.successChance * 100).toFixed(0)}%</span>
                    </div>
                    {isLocking ? (
                         <div className="animate-spin h-4 w-4 border-2 border-white/20 border-t-white rounded-full" />
                    ) : (
                        <div className="text-xl font-black italic opacity-10 group-hover:opacity-100 transition-opacity">RUN</div>
                    )}
                </button>
                );
            })}
            </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4 flex-1 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-widest opacity-50 border-b border-slate-800 pb-2" style={{ color: themeColor }}>Gear Module</h3>
            
            <div className="flex flex-col gap-2 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
            {POWERS_DATA.map((power) => {
                const count = inventory[power.id] || 0;
                const isSelected = activePower === power.id;
                
                return (
                <button
                    key={power.id}
                    onClick={() => count > 0 && onPower(power.id)}
                    disabled={count === 0 || isLocking}
                    className={`
                    p-3 rounded-lg border text-left transition-all relative group h-12 flex items-center justify-between
                    ${count > 0 ? (isSelected ? 'text-slate-950' : 'bg-slate-950 border-slate-800 hover:border-cyan-500') : 'opacity-10'}
                    `}
                    style={{ backgroundColor: isSelected ? themeColor : undefined, borderColor: isSelected ? themeColor : undefined }}
                    title={power.description}
                >
                    <span className={`text-[10px] font-black uppercase ${isSelected ? 'text-slate-950' : ''}`}>{power.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${isSelected ? 'bg-black/20' : 'bg-slate-800 text-cyan-400'}`}>x{count}</span>
                </button>
                );
            })}
            </div>

            <button 
                onClick={onEnd}
                className="mt-auto py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-500 text-[10px] font-black uppercase rounded-xl"
            >
                Exit
            </button>
        </div>
      </div>
    </div>
  );
};

export default ActionPanel;
