
import React from 'react';
import { Bank } from '../types';

interface RoadmapProps {
  banks: Bank[];
  unlockedBanks: number[];
  currentBankId: number;
  onSelectBank: (id: number) => void;
  onStart: () => void;
  onOpenShop: () => void;
  themeColor: string;
  intelLevel: number;
}

const Roadmap: React.FC<RoadmapProps> = ({ banks, unlockedBanks, currentBankId, onSelectBank, onStart, onOpenShop, themeColor, intelLevel }) => {
  const selectedBank = banks.find(b => b.id === currentBankId)!;

  return (
    <div className="flex flex-col lg:flex-row w-full h-full p-4 lg:p-8 gap-8 lg:gap-12 max-w-7xl items-center justify-center">
      <div className="flex-1 bg-slate-900/50 border border-cyan-900/30 rounded-3xl p-8 flex flex-col relative overflow-hidden">
        <div className="flex justify-between items-center mb-10 relative z-10">
            <h2 className="text-3xl font-black italic uppercase border-l-4 pl-4" style={{ color: themeColor, borderColor: themeColor }}>Target Grid</h2>
            <div className="text-right">
                <span className="text-[10px] uppercase font-black opacity-40 block">Meta Intel</span>
                <span className="text-xl font-black text-emerald-500">LVL {intelLevel}</span>
            </div>
        </div>
        
        <div className="grid grid-cols-5 gap-4 justify-items-center relative z-10 w-full overflow-y-auto pr-2 custom-scrollbar">
          {banks.map((bank, index) => {
            const isUnlocked = unlockedBanks.includes(bank.id);
            const isSelected = currentBankId === bank.id;
            
            return (
              <button
                key={bank.id}
                onClick={() => isUnlocked && onSelectBank(bank.id)}
                disabled={!isUnlocked}
                className={`
                  relative w-20 h-20 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300
                  ${isUnlocked ? (isSelected ? 'text-slate-950 scale-105' : 'bg-slate-800 text-cyan-100 hover:bg-slate-700 hover:scale-105') : 'bg-slate-950 text-slate-700 grayscale opacity-40 border border-slate-900'}
                `}
                style={{ 
                  backgroundColor: isUnlocked && isSelected ? themeColor : undefined,
                  boxShadow: isUnlocked && isSelected ? `0 0 20px ${themeColor}66` : undefined
                }}
              >
                <span className={`text-[10px] font-black uppercase ${isSelected ? 'opacity-100' : 'opacity-40'}`}>Node {index + 1}</span>
                {isUnlocked ? (
                  <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-12h2v6h-2zm0 8h2v2h-2z"/></svg>
                ) : (
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-80 flex flex-col gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col shadow-2xl">
          <div className="mb-6">
            <h3 className="text-xs font-bold uppercase tracking-widest opacity-40 mb-2">Vault Data</h3>
            <p className="text-3xl font-black text-cyan-100 uppercase italic leading-tight">{selectedBank.name}</p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="p-4 bg-slate-950/50 rounded-xl border-l-2" style={{ borderColor: themeColor }}>
              <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Target Credits</span>
              <span className="text-xl mono font-black text-cyan-300">${selectedBank.target.toLocaleString()}</span>
            </div>
          </div>

          <button
            onClick={onStart}
            className="w-full py-6 text-slate-950 text-xl font-black uppercase italic rounded-2xl transition-all shadow-xl active:scale-95"
            style={{ backgroundColor: themeColor, boxShadow: `0 10px 40px ${themeColor}44` }}
          >
            Launch Breach
          </button>
          
          <button onClick={onOpenShop} className="mt-4 text-[10px] font-black uppercase text-slate-600 hover:text-cyan-400 transition-colors">Open Marketplace</button>
        </div>
      </div>
    </div>
  );
};

export default Roadmap;
