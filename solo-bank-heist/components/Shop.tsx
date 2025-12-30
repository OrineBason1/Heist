
import React, { useState } from 'react';
import { POWERS_DATA, THEMES_DATA } from '../constants';
import { GameScreen } from '../types';

interface ShopProps {
  cash: number;
  inventory: Record<string, number>;
  activeTheme: string;
  unlockedThemes: string[];
  onBuy: (id: string, cost: number, isTheme: boolean) => void;
  onSwitchTheme: (id: string) => void;
  onContinue: () => void;
  prevScreen: GameScreen;
  themeColor: string;
}

const Shop: React.FC<ShopProps> = ({ cash, inventory, activeTheme, unlockedThemes, onBuy, onSwitchTheme, onContinue, prevScreen, themeColor }) => {
  const [tab, setTab] = useState<'POWERS' | 'SUPERPOWERS' | 'THEMES'>('POWERS');

  return (
    <div className="w-full max-w-5xl p-10 bg-slate-900 border-2 rounded-3xl flex flex-col h-[85vh] animate-in zoom-in duration-300 shadow-2xl" style={{ borderColor: themeColor }}>
      <div className="flex items-center justify-between mb-10">
        <div className="flex flex-col">
          <span className="text-xs font-bold uppercase tracking-widest opacity-50" style={{ color: themeColor }}>Encrypted Marketplace</span>
          <h2 className="text-5xl font-black italic uppercase text-cyan-100">The Black Terminal</h2>
        </div>
        <div className="bg-slate-950 border-2 px-8 py-5 rounded-3xl flex flex-col items-end border-emerald-500/30">
          <span className="text-[10px] text-emerald-600 uppercase font-bold tracking-widest">Available Credits</span>
          <span className="text-3xl mono font-black text-emerald-400">${cash.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex gap-6 mb-10">
        {(['POWERS', 'SUPERPOWERS', 'THEMES'] as const).map(t => (
          <button 
            key={t}
            onClick={() => setTab(t)}
            className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all ${tab === t ? 'text-slate-950' : 'bg-slate-950 text-slate-500 hover:text-white'}`}
            style={{ backgroundColor: tab === t ? themeColor : undefined }}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pr-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 custom-scrollbar">
        {tab === 'POWERS' && POWERS_DATA.filter(p => p.cost < 3500).map(power => {
          const canAfford = cash >= power.cost;
          return (
            <div key={power.id} className="bg-slate-950 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between group hover:border-cyan-500/50 transition-all shadow-lg">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-lg font-black uppercase text-cyan-50 italic leading-tight">{power.name}</h4>
                  <span className="text-sm font-mono text-emerald-400">${power.cost}</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed mb-6">{power.description}</p>
              </div>
              <button
                onClick={() => onBuy(power.id, power.cost, false)}
                disabled={!canAfford}
                className={`w-full py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${canAfford ? 'bg-slate-900 text-white border border-slate-700 hover:bg-white hover:text-black' : 'opacity-20 cursor-not-allowed'}`}
                style={{ borderColor: canAfford ? themeColor : undefined }}
              >
                {canAfford ? 'Acquire Unit' : 'Insufficient Credits'}
              </button>
            </div>
          );
        })}

        {tab === 'SUPERPOWERS' && POWERS_DATA.filter(p => p.cost >= 3500).map(power => {
          const canAfford = cash >= power.cost;
          return (
            <div key={power.id} className="bg-slate-950 border-2 p-6 rounded-2xl flex flex-col justify-between group transition-all shadow-xl border-amber-900/50 hover:border-amber-500">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-xl font-black uppercase text-amber-500 italic leading-tight">{power.name}</h4>
                  <span className="text-sm font-mono text-emerald-400">${power.cost}</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed mb-6">{power.description}</p>
              </div>
              <button
                onClick={() => onBuy(power.id, power.cost, false)}
                disabled={!canAfford}
                className={`w-full py-4 rounded-xl font-black uppercase text-[11px] tracking-widest transition-all ${canAfford ? 'bg-amber-600 text-black hover:bg-amber-400' : 'bg-slate-900 text-slate-700 cursor-not-allowed'}`}
              >
                {canAfford ? 'Purchase Super-Link' : 'Locked'}
              </button>
            </div>
          );
        })}

        {tab === 'THEMES' && THEMES_DATA.map(theme => {
          const isUnlocked = unlockedThemes.includes(theme.id);
          const isActive = activeTheme === theme.id;
          const canAfford = cash >= theme.cost;

          return (
            <div key={theme.id} className={`bg-slate-950 border-2 p-6 rounded-2xl flex flex-col justify-between transition-all ${isActive ? 'scale-105' : ''}`} style={{ borderColor: isActive ? theme.color : `${theme.color}22` }}>
              <div className="flex flex-col items-center mb-4">
                <div className="w-12 h-12 rounded-full mb-3 shadow-lg" style={{ backgroundColor: theme.color, boxShadow: `0 0 15px ${theme.color}` }} />
                <h4 className="text-xl font-black uppercase italic" style={{ color: theme.color }}>{theme.name}</h4>
                <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold">{theme.description}</p>
              </div>
              
              {!isUnlocked ? (
                <button
                  onClick={() => onBuy(theme.id, theme.cost, true)}
                  disabled={!canAfford}
                  className={`w-full py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${canAfford ? 'bg-slate-800 text-white' : 'opacity-20 cursor-not-allowed'}`}
                >
                  Unlock theme: ${theme.cost}
                </button>
              ) : (
                <button
                  onClick={() => onSwitchTheme(theme.id)}
                  className={`w-full py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${isActive ? 'bg-emerald-500 text-black' : 'bg-slate-800 text-slate-300'}`}
                >
                  {isActive ? 'Active UI' : 'Switch Theme'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={onContinue}
        className="mt-10 py-6 text-slate-950 font-black uppercase italic rounded-3xl transition-all shadow-2xl active:scale-95 text-xl tracking-wider"
        style={{ backgroundColor: themeColor, boxShadow: `0 10px 40px ${themeColor}44` }}
      >
        {prevScreen === 'ROADMAP' ? 'Return to Roadmap' : 'Return to Breach'}
      </button>
    </div>
  );
};

export default Shop;
