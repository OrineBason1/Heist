
import React from 'react';

interface SettingsModalProps {
  onClose: () => void;
  themeColor: string;
  onReset: () => void;
  isMusicEnabled: boolean;
  onToggleMusic: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, themeColor, onReset, isMusicEnabled, onToggleMusic }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-6">
      <div className="w-full max-w-md bg-slate-900 border-2 rounded-3xl p-8 shadow-2xl animate-in zoom-in duration-300" style={{ borderColor: themeColor }}>
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-black italic uppercase" style={{ color: themeColor }}>System Config</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
        </div>

        <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-950/50 rounded-xl">
                <span className="text-sm font-bold uppercase text-slate-400">Background Music</span>
                <div 
                  onClick={onToggleMusic}
                  className={`w-12 h-6 rounded-full flex items-center px-1 cursor-pointer transition-colors ${isMusicEnabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                >
                    <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${isMusicEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-950/50 rounded-xl">
                <span className="text-sm font-bold uppercase text-slate-400">Visual Vibrance</span>
                <div className="w-12 h-6 bg-emerald-500 rounded-full flex items-center justify-end px-1 cursor-not-allowed opacity-50">
                    <div className="w-4 h-4 bg-white rounded-full shadow" />
                </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
                <p className="text-[10px] text-slate-500 uppercase font-black mb-4">Danger Zone</p>
                <button 
                    onClick={() => {
                        if(confirm("Wipe all heist progress? This cannot be undone.")) {
                            onReset();
                        }
                    }}
                    className="w-full py-3 bg-red-950 hover:bg-red-600 border border-red-500 text-red-500 hover:text-white rounded-xl text-xs font-black uppercase transition-all"
                >
                    Hard Reset Database
                </button>
            </div>
        </div>

        <button 
            onClick={onClose}
            className="w-full py-4 mt-8 rounded-2xl font-black uppercase text-slate-950 transition-all active:scale-95"
            style={{ backgroundColor: themeColor }}
        >
            Save & Exit
        </button>
      </div>
    </div>
  );
};

export default SettingsModal;
