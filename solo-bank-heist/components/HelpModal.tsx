
import React from 'react';

interface HelpModalProps {
  onClose: () => void;
  themeColor: string;
}

const HelpModal: React.FC<HelpModalProps> = ({ onClose, themeColor }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-6">
      <div className="w-full max-w-2xl bg-slate-900 border-2 rounded-3xl p-8 shadow-2xl animate-in zoom-in duration-300 overflow-y-auto max-h-[90vh]" style={{ borderColor: themeColor }}>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-black italic uppercase" style={{ color: themeColor }}>Breach Handbook</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
        </div>

        <div className="space-y-6 text-slate-300">
            <section>
                <h3 className="text-xl font-bold uppercase mb-2 text-white">The Core Loop</h3>
                <p className="leading-relaxed">BREACH. EARN. UPGRADE. Repeat. Your goal is to reach the Target Credits for each vault to move forward on the 20-stage operation grid.</p>
            </section>

            <section className="bg-slate-950/50 p-4 rounded-xl border-l-4" style={{ borderColor: themeColor }}>
                <h3 className="text-xl font-bold uppercase mb-2 text-white">The Roulette</h3>
                <p>Every chamber is a one-time breach attempt. Once clicked, it "burns" and cannot be reused. Some chambers are <strong>BLOCKED</strong> (deadly system traps)—hitting one costs 1 life instantly.</p>
            </section>

            <section>
                <h3 className="text-xl font-bold uppercase mb-2 text-white">Risk Profiles</h3>
                <ul className="list-disc pl-5 space-y-1">
                    <li><strong className="text-emerald-500">SAFE:</strong> 92% success, 50% payout. Consistent.</li>
                    <li><strong className="text-amber-500">MEDIUM:</strong> 75% success, 90% payout. The standard.</li>
                    <li><strong className="text-red-500">HIGH:</strong> 45% success, 180% payout. For the desperate or elite.</li>
                </ul>
            </section>

            <section>
                <h3 className="text-xl font-bold uppercase mb-2 text-white">Hardware Modules</h3>
                <p>Use intel powers to check for blocked nodes or reveal chamber values before you hack. Superpowers like EMP or Overclock can turn a failing heist around.</p>
            </section>
        </div>

        <button 
            onClick={onClose}
            className="w-full py-4 mt-8 rounded-2xl font-black uppercase text-slate-950 transition-all active:scale-95"
            style={{ backgroundColor: themeColor }}
        >
            I'm Ready
        </button>
      </div>
    </div>
  );
};

export default HelpModal;
