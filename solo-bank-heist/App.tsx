
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BANKS, POWERS_DATA, RISK_PROFILES, THEMES_DATA } from './constants';
import { GameState, GameScreen, Bank, Chamber, HackRisk, Power, VaultPattern } from './types';
import Roadmap from './components/Roadmap';
import Wheel from './components/Wheel';
import Shop from './components/Shop';
import ActionPanel from './components/ActionPanel';
import ResultOverlay from './components/ResultOverlay';
import HelpModal from './components/HelpModal';
import SettingsModal from './components/SettingsModal';
import { getHeistCommentary } from './services/geminiService';
import { musicEngine } from './services/audioService';
import TimerBar from './components/TimerBar';
import EffectsLayer from './components/EffectsLayer';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('heist_save_v6');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure unlockedBanks exists for legacy saves
      return {
        ...parsed,
        unlockedBanks: parsed.unlockedBanks || [1]
      };
    }
    return {
      currentBankId: 1,
      bankEarnings: 0,
      currentRunCash: 1000,
      lives: 4,
      maxLives: 4,
      greedLevel: 0,
      intelLevel: 1,
      metaUnlocks: [],
      inventory: { 'check_blocked': 2, 'reveal_value': 2 },
      activeTheme: 'theme_cyan',
      unlockedThemes: ['theme_cyan'],
      isMusicEnabled: true,
      unlockedBanks: [1]
    };
  });

  const [screen, setScreen] = useState<GameScreen>('ROADMAP');
  const [prevScreen, setPrevScreen] = useState<GameScreen>('ROADMAP');
  const [chambers, setChambers] = useState<Chamber[]>([]);
  const [selectedChamberId, setSelectedChamberId] = useState<number | null>(null);
  const [activePower, setActivePower] = useState<string | null>(null);
  const [narrative, setNarrative] = useState<string>('System initializing. Don\'t blink.');
  // Removed 'LOCK' from status type to align with ResultOverlay component expectations
  const [lastResult, setLastResult] = useState<{ status: 'SUCCESS' | 'FAIL' | 'BLOCKED', amount?: number } | null>(null);
    // Auto-hide ResultBanner after 2 seconds
    useEffect(() => {
      if (lastResult) {
        const t = setTimeout(() => setLastResult(null), 2000);
        return () => clearTimeout(t);
      }
    }, [lastResult]);
  const [isLocking, setIsLocking] = useState(false);
  const [audioRunning, setAudioRunning] = useState(false);
  const [levelReward, setLevelReward] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);
  const [timerRemaining, setTimerRemaining] = useState<number>(0);
  const timerRef = useRef<number | null>(null);
  const TIMER_BASE = 75; // seconds
  
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const musicInitialized = useRef(false);

  const saveGame = useCallback((state: GameState) => {
    localStorage.setItem('heist_save_v6', JSON.stringify(state));
  }, []);

  const currentBank = BANKS.find(b => b.id === gameState.currentBankId)!;
  const currentThemeColor = THEMES_DATA.find(t => t.id === gameState.activeTheme)?.color || '#22d3ee';

  useEffect(() => {
    const interval = setInterval(() => {
        setAudioRunning(musicEngine.getContextState() === 'running');
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-hide result banners after ~2 seconds
  useEffect(() => {
    if (lastResult) {
      const t = setTimeout(() => setLastResult(null), 2000);
      return () => clearTimeout(t);
    }
  }, [lastResult]);

  useEffect(() => {
    if (gameState.isMusicEnabled && musicInitialized.current) {
      musicEngine.start();
    } else {
      musicEngine.stop();
    }
  }, [gameState.isMusicEnabled]);

  // Scale music intensity by greed level for excitement
  useEffect(() => {
    musicEngine.setIntensity(gameState.greedLevel);
  }, [gameState.greedLevel]);

  const initMusicOnInteraction = async () => {
    if (!musicInitialized.current || musicEngine.getContextState() !== 'running') {
      musicInitialized.current = true;
      if (gameState.isMusicEnabled) {
        await musicEngine.start();
        setAudioRunning(true);
      }
    }
  };

  const generateWheel = useCallback((bank: Bank) => {
    const count = 16;
    const numBlocked = Math.floor(Math.random() * (bank.blockedRange[1] - bank.blockedRange[0] + 1)) + bank.blockedRange[0];
    
    // Select a hidden pattern
    const patterns = [VaultPattern.CLUSTER, VaultPattern.EDGE_SAFE, VaultPattern.DIAGONAL];
    const activePattern = patterns[Math.floor(Math.random() * patterns.length)];

    const newChambers: Chamber[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      isBlocked: false,
      value: (Math.floor(Math.random() * 1000) + 800) * bank.multiplier,
      isBurned: false,
      isLocked: false,
      isRevealedValue: false,
      isRevealedBlocked: false,
      isSabotage: false,
    }));

    let blockedCount = 0;
    while (blockedCount < numBlocked) {
        let idx = Math.floor(Math.random() * count);
        
        // Pattern Bias
        if (activePattern === VaultPattern.EDGE_SAFE && (idx === 0 || idx === 15 || idx === 7 || idx === 8)) {
            if (Math.random() > 0.2) continue; // Edges are safer
        }
        
        if (!newChambers[idx].isBlocked) {
            newChambers[idx].isBlocked = true;
            blockedCount++;
        }
    }

    // Assign a single sabotage chamber (not blocked)
    const candidates = newChambers.filter(c => !c.isBlocked);
    if (candidates.length > 0) {
      const sabot = candidates[Math.floor(Math.random() * candidates.length)].id;
      newChambers[sabot] = { ...newChambers[sabot], isSabotage: true };
    }

    setChambers(newChambers);
    setLastResult(null);
    setSelectedChamberId(null);
  }, []);

  const startHeist = () => {
    initMusicOnInteraction();
    generateWheel(currentBank);
    setPrevScreen(screen);
    setScreen('WHEEL');
    updateNarrative('START');
    setGameState(prev => ({ ...prev, greedLevel: 0 }));
    // Initialize timer
    setTimerRemaining(TIMER_BASE);
  };

  const updateNarrative = async (event: string) => {
    const msg = await getHeistCommentary(event);
    setNarrative(msg);
  };

  const handleHack = async (risk: HackRisk) => {
    if (selectedChamberId === null || isLocking) return;
    
    setIsLocking(true);
    setNarrative("LOCKING IN...");
    
    // Tension delay
    await new Promise(r => setTimeout(r, 1000));

    const chamber = chambers[selectedChamberId];
    const profile = RISK_PROFILES[risk];
    let status: 'SUCCESS' | 'FAIL' | 'BLOCKED' = 'SUCCESS';
    let earned = 0;

    if (chamber.isBlocked) {
      status = 'BLOCKED';
    } else {
      const roll = Math.random();
      if (roll <= profile.successChance) {
        status = 'SUCCESS';
        const greedBonus = 1 + (gameState.greedLevel * 0.1);
        earned = Math.floor(chamber.value * profile.payoutShare * greedBonus);
      } else {
        status = 'FAIL';
      }
    }

    // Process consequences
    setGameState(prev => {
        let nextLives = prev.lives;
        let nextInventory = { ...prev.inventory };
        let nextGreed = prev.greedLevel;

        if (status === 'SUCCESS') {
            nextGreed = Math.min(10, nextGreed + 1);
        } else {
            // Failure penalties
            if (risk === HackRisk.SAFE || status === 'BLOCKED') {
                nextLives -= 1;
            } else if (risk === HackRisk.MEDIUM) {
                const keys = Object.keys(nextInventory).filter(k => nextInventory[k] > 0);
                if (keys.length > 0) {
                    const randKey = keys[Math.floor(Math.random() * keys.length)];
                    nextInventory[randKey] -= 1;
                    setNarrative(`GEAR COMPROMISED: Lost ${randKey.replace('_', ' ')}.`);
                } else {
                    nextLives -= 1;
                }
            } else if (risk === HackRisk.HIGH) {
                // Lockdown penalty handled in setChambers
                nextGreed = Math.min(10, nextGreed + 3);
                nextLives -= 1;
            }
            
            // Greed Escalation
            // Simplified status check since we are already inside the failure branch (status !== 'SUCCESS' is implied)
            if (prev.greedLevel >= 7) {
                nextLives -= 1; // Double penalty
            }
        }

        const newState = {
            ...prev,
            lives: nextLives,
            inventory: nextInventory,
            greedLevel: nextGreed,
            bankEarnings: prev.bankEarnings + earned,
            currentRunCash: prev.currentRunCash + earned
        };
        saveGame(newState);
        return newState;
    });

    setChambers(prev => {
        let next = prev.map(c => c.id === selectedChamberId ? { ...c, isBurned: true } : c);
        if (status !== 'SUCCESS' && risk === HackRisk.HIGH) {
            // Lockdown adjacent
            const adj1 = (selectedChamberId + 1) % 16;
            const adj2 = (selectedChamberId - 1 + 16) % 16;
            next = next.map(c => (c.id === adj1 || c.id === adj2) && !c.isBurned ? { ...c, isLocked: true } : c);
        }
        return next;
    });

    setLastResult({ status, amount: earned });
    if (status === 'SUCCESS' && gameState.isMusicEnabled) {
      musicEngine.playSuccess();
    }
    if (status === 'SUCCESS' && selectedChamberId !== null) {
      setSuccessId(selectedChamberId);
      setTimeout(() => setSuccessId(null), 700);
      // Small time bonus on success
      setTimerRemaining(prev => Math.min(prev + 3, TIMER_BASE + 30));
    }
    updateNarrative(status);
    setSelectedChamberId(null);
    setIsLocking(false);
  };

  const usePower = (powerId: string) => {
    if (isLocking) return;
    const power = POWERS_DATA.find(p => p.id === powerId)!;
    if ((gameState.inventory[powerId] || 0) <= 0) return;

    if (power.type === 'TARGET') {
      setActivePower(powerId);
    } else {
      applyPowerEffect(powerId);
      consumePower(powerId);
    }
  };

  const consumePower = (powerId: string) => {
    setGameState(prev => ({
      ...prev,
      inventory: { ...prev.inventory, [powerId]: prev.inventory[powerId] - 1 }
    }));
  };

  const applyPowerEffect = (powerId: string, chamberId?: number) => {
    switch (powerId) {
      case 'check_blocked':
        if (chamberId !== undefined) {
          setChambers(prev => prev.map(c => c.id === chamberId ? { ...c, isRevealedBlocked: true } : c));
          setGameState(prev => ({ ...prev, greedLevel: Math.min(10, prev.greedLevel + 1) }));
        }
        break;
      case 'reveal_value':
        if (chamberId !== undefined) {
          setChambers(prev => prev.map(c => c.id === chamberId ? { ...c, isRevealedValue: true } : c));
        }
        break;
      case 'random_peek':
        const unburned = chambers.filter(c => !c.isBurned && !c.isLocked);
        if (unburned.length > 0) {
          const rand = unburned[Math.floor(Math.random() * unburned.length)];
          setChambers(prev => prev.map(c => c.id === rand.id ? { ...c, isRevealedBlocked: true, isRevealedValue: true } : c));
        }
        break;
      case 'map_ping':
        if (Math.random() > 0.5) {
             const safeOnes = chambers.filter(c => !c.isBlocked && !c.isBurned && !c.isLocked);
             if (safeOnes.length > 0) {
               const rand = safeOnes[Math.floor(Math.random() * safeOnes.length)];
               setChambers(prev => prev.map(c => c.id === rand.id ? { ...c, isRevealedBlocked: true } : c));
             }
        } else {
            setNarrative("PING INTERCEPTED: Lockdowns initiated.");
            const targets = chambers.filter(c => !c.isBurned).sort(() => 0.5-Math.random()).slice(0, 2);
            setChambers(prev => prev.map(c => targets.find(t => t.id === c.id) ? { ...c, isLocked: true } : c));
        }
        break;
      case 'emp_blast':
        const targets = chambers.filter(c => !c.isBurned && !c.isLocked).sort(() => 0.5 - Math.random()).slice(0, 3);
        setChambers(prev => prev.map(c => targets.some(t => t.id === c.id) ? { ...c, isBurned: true } : c));
        break;
      case 'overclock':
        setGameState(prev => ({ ...prev, lives: Math.min(prev.maxLives, prev.lives + 1) }));
        break;
      case 'jackpot_sense':
        const jackpot = [...chambers].sort((a,b) => b.value - a.value)[0];
        setChambers(prev => prev.map(c => c.id === jackpot.id ? { ...c, isRevealedValue: true } : c));
        break;
    }
  };

  const handleChamberClick = (id: number) => {
    initMusicOnInteraction();
    if (isLocking) return;
    if (activePower) {
      applyPowerEffect(activePower, id);
      consumePower(activePower);
      setActivePower(null);
    } else {
      const chamber = chambers[id];
      if (chamber.isBurned || chamber.isLocked) return;
      if (chamber.isSabotage) {
        // Immediate trap: burn node and lose a life
        setChambers(prev => prev.map(c => c.id === id ? { ...c, isBurned: true } : c));
        setGameState(prev => {
          const next = { ...prev, lives: prev.lives - 1 };
          saveGame(next);
          return next;
        });
        setNarrative('SABOTAGE TRAP TRIGGERED! -1 LIFE');
        setLastResult({ status: 'FAIL' });
        setSelectedChamberId(null);
        return;
      }
      setSelectedChamberId(id);
    }
  };

  useEffect(() => {
    if (gameState.lives <= 0 && screen === 'WHEEL') {
      setPrevScreen(screen);
      setScreen('RESULT');
    }
  }, [gameState.lives, screen]);

  useEffect(() => {
    if (gameState.bankEarnings >= currentBank.target && screen === 'WHEEL') {
      const nextBankId = currentBank.id + 1;
      const rewardLabel = currentBank.reward;
      // Apply reward based on bank progression
      setGameState(prev => {
        const nextState = { ...prev };
        nextState.intelLevel = prev.intelLevel + 1;
        if (!prev.unlockedBanks.includes(nextBankId)) {
          nextState.unlockedBanks = [...prev.unlockedBanks, nextBankId];
        }
        // Rewards mapping
        switch (currentBank.id) {
          case 1: // Basic Multi-Scan
            nextState.inventory = { ...prev.inventory, check_blocked: (prev.inventory['check_blocked'] || 0) + 1 };
            break;
          case 2: // Shield Generator
            nextState.lives = Math.min(prev.maxLives, prev.lives + 1);
            break;
          case 3: // Reroll Matrix
            nextState.inventory = { ...prev.inventory, random_peek: (prev.inventory['random_peek'] || 0) + 1 };
            break;
          case 4: // Value Shifter
            nextState.inventory = { ...prev.inventory, reveal_value: (prev.inventory['reveal_value'] || 0) + 1 };
            break;
          case 5: // Deep Map Ping
            nextState.inventory = { ...prev.inventory, map_ping: (prev.inventory['map_ping'] || 0) + 1 };
            break;
          case 6: // Legendary Cosmetics
            if (!prev.unlockedThemes.includes('theme_gold')) {
              nextState.unlockedThemes = [...prev.unlockedThemes, 'theme_gold'];
            }
            break;
          case 7: // Master Heist Badge
            nextState.metaUnlocks = prev.metaUnlocks.includes('master_badge') ? prev.metaUnlocks : [...prev.metaUnlocks, 'master_badge'];
            break;
          case 8: // Deep Space Theme
            if (!prev.unlockedThemes.includes('theme_purple')) {
              nextState.unlockedThemes = [...prev.unlockedThemes, 'theme_purple'];
            }
            break;
          case 9: // Advanced EMP
            nextState.inventory = { ...prev.inventory, emp_blast: (prev.inventory['emp_blast'] || 0) + 1 };
            break;
          case 10: // Root Access
            nextState.inventory = { ...prev.inventory, jackpot_sense: (prev.inventory['jackpot_sense'] || 0) + 1 };
            break;
        }
        saveGame(nextState);
        return nextState;
      });
      setLevelReward(rewardLabel);
      if (gameState.isMusicEnabled) {
        musicEngine.playLevelUp();
      }
      setPrevScreen(screen);
      setScreen('SUMMARY');
      // Stop timer when summary shows
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [gameState.bankEarnings, currentBank, screen]);

  // Timer driver: active on WHEEL screen
  useEffect(() => {
    if (screen === 'WHEEL') {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      timerRef.current = window.setInterval(() => {
        setTimerRemaining(prev => {
          if (prev <= 1) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            setPrevScreen('WHEEL');
            setScreen('RESULT');
            setNarrative('TIMEOUT: Trace caught up.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };
    } else {
      // Cleanup if leaving wheel
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [screen]);

  const handleFullReset = () => {
    const newState: GameState = {
      ...gameState,
      currentBankId: 1,
      bankEarnings: 0,
      currentRunCash: 1000,
      lives: 4 + Math.floor(gameState.intelLevel / 10), // Meta bonus
      greedLevel: 0,
      inventory: { 'check_blocked': 2, 'reveal_value': 2 },
    };
    setGameState(newState);
    saveGame(newState);
    setPrevScreen(screen);
    setScreen('ROADMAP');
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950 text-cyan-50 font-sans selection:bg-cyan-500/30" style={{ '--theme-color': currentThemeColor } as any} onMouseDown={initMusicOnInteraction}>
      <header className="flex items-center justify-between px-6 py-4 border-b border-cyan-900/50 bg-slate-900/50 backdrop-blur-md z-20">
        <div className="flex items-center gap-4 min-w-[300px]">
          <h1 className="text-2xl font-black tracking-tighter uppercase italic" style={{ color: currentThemeColor }}>Solo Bank Heist</h1>
          <div className="h-4 w-px bg-cyan-900/50" />
          <div className="flex gap-2 items-center">
            {[...Array(gameState.maxLives)].map((_, i) => (
              <div key={i} className={`w-5 h-5 rounded-sm transition-all duration-500 ${i < gameState.lives ? 'shadow-[0_0_10px_var(--theme-color)]' : 'bg-slate-800'}`} style={{ backgroundColor: i < gameState.lives ? currentThemeColor : undefined }} />
            ))}
            {audioRunning && (
                <div className="flex items-end gap-0.5 ml-4 h-4">
                    <div className="w-1 bg-cyan-400 animate-[bounce_0.6s_infinite] h-full" />
                    <div className="w-1 bg-cyan-400 animate-[bounce_0.8s_infinite] h-3/4" />
                    <div className="w-1 bg-cyan-400 animate-[bounce_0.5s_infinite] h-1/2" />
                </div>
            )}
          </div>
        </div>

        <div className="flex-1 px-8 text-center flex flex-col items-center gap-1">
            <div className="inline-block px-4 py-1 rounded border-l-2 border-[var(--theme-color)] bg-slate-950/50">
                <p className="text-xs italic text-cyan-100 font-mono tracking-wide">
                    <span style={{ color: currentThemeColor }} className="font-bold mr-2 opacity-70">INTEL:</span>
                    {narrative}
                </p>
            </div>
            {screen === 'WHEEL' && (
              <div className="w-full max-w-md mt-2">
                <TimerBar total={TIMER_BASE + 30} remaining={timerRemaining} themeColor={currentThemeColor} />
              </div>
            )}
        </div>

        <div className="flex items-center gap-6 min-w-[300px] justify-end">
          <div className="flex flex-col items-end">
            <span className="text-[10px] opacity-60 font-bold uppercase tracking-widest">Vault Goal</span>
            <span className="text-xl mono font-bold text-cyan-100">${gameState.bankEarnings.toLocaleString()} / ${currentBank.target.toLocaleString()}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 relative overflow-hidden flex items-center justify-center">
        {screen === 'ROADMAP' && (
          <Roadmap 
            banks={BANKS} 
            unlockedBanks={gameState.unlockedBanks} 
            currentBankId={gameState.currentBankId} 
            onSelectBank={(id) => setGameState(prev => ({...prev, currentBankId: id, bankEarnings: 0}))}
            onStart={startHeist}
            onOpenShop={() => {
              setPrevScreen(screen);
              setScreen('SHOP');
            }}
            themeColor={currentThemeColor}
            intelLevel={gameState.intelLevel}
          />
        )}

        {screen === 'WHEEL' && (
          <div className="flex w-full h-full max-w-6xl mx-auto px-6 gap-8 items-center">
            <div className="flex-1 flex flex-col items-center justify-center relative">
              <Wheel 
                chambers={chambers} 
                selectedId={selectedChamberId} 
                onChamberClick={handleChamberClick}
                themeColor={currentThemeColor}
                isLocking={isLocking}
                successId={successId}
              />
              {/* Visual burst effects on success/fail/blocked */}
              {lastResult && (
                <EffectsLayer status={lastResult.status} themeColor={currentThemeColor} />
              )}
              {lastResult && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
                  <ResultOverlay result={lastResult} />
                </div>
              )}
            </div>

            <ActionPanel 
              selectedChamberId={selectedChamberId}
              inventory={gameState.inventory}
              greedLevel={gameState.greedLevel}
              onHack={handleHack}
              onPower={usePower}
              onEnd={() => {
                setPrevScreen(screen);
                setScreen('ROADMAP');
              }}
              activePower={activePower}
              themeColor={currentThemeColor}
              isLocking={isLocking}
            />
          </div>
        )}

        {screen === 'SHOP' && (
          <Shop 
            cash={gameState.currentRunCash} 
            inventory={gameState.inventory}
            activeTheme={gameState.activeTheme}
            unlockedThemes={gameState.unlockedThemes}
            onBuy={(powerId, cost, isTheme) => {
              setGameState(prev => ({
                ...prev,
                currentRunCash: prev.currentRunCash - cost,
                inventory: isTheme ? prev.inventory : { ...prev.inventory, [powerId]: (prev.inventory[powerId] || 0) + 1 },
                unlockedThemes: isTheme ? [...prev.unlockedThemes, powerId] : prev.unlockedThemes,
                activeTheme: isTheme ? powerId : prev.activeTheme
              }));
            }}
            onSwitchTheme={(themeId) => setGameState(prev => ({ ...prev, activeTheme: themeId }))}
            onContinue={() => {
              setPrevScreen(screen);
              setScreen('ROADMAP');
            }}
            prevScreen={prevScreen}
            themeColor={currentThemeColor}
          />
        )}

        {screen === 'RESULT' && (
          <div className="text-center p-12 bg-slate-900 border-2 border-red-500 rounded-2xl shadow-2xl animate-in zoom-in">
            <h2 className="text-6xl font-black text-red-500 italic mb-4 uppercase">Identity Wiped</h2>
            <p className="text-xl text-red-100 mb-8 uppercase tracking-widest">You were too slow. The system won.</p>
            <div className="p-4 bg-slate-950 rounded mb-8 border border-red-900">
                <span className="text-[10px] text-slate-500 uppercase block mb-1">Meta Intel Gained</span>
                <span className="text-2xl text-emerald-500 font-black">+{gameState.intelLevel * 10} XP</span>
            </div>
            <button 
              onClick={handleFullReset}
              className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-black uppercase rounded-xl"
            >
              Reboot from Node 1
            </button>
          </div>
        )}

        {screen === 'SUMMARY' && (
          <div className="text-center p-12 bg-slate-900 border-2 border-emerald-500 rounded-2xl shadow-2xl animate-in zoom-in">
             <h2 className="text-6xl font-black text-emerald-500 italic mb-4 uppercase">Vault Cracked</h2>
             <p className="text-xl text-emerald-100 mb-6">Access granted. Moving to next grid point.</p>
             {levelReward && (
               <div className="px-6 py-4 mb-8 rounded-xl border border-emerald-500/50 bg-emerald-500/10">
                 <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-300">Reward Unlocked</span>
                 <div className="text-2xl font-black text-emerald-400">{levelReward}</div>
                 <div className="text-sm text-emerald-200 opacity-80 mt-1">Check your tools/themes for bonuses.</div>
               </div>
             )}
             <button onClick={() => {
                setPrevScreen(screen);
                setScreen('ROADMAP');
                setLevelReward(null);
             }} className="px-8 py-3 bg-emerald-500 text-slate-950 font-bold uppercase rounded-lg">Proceed</button>
          </div>
        )}
      </main>

      <footer className="h-10 bg-slate-900 border-t border-cyan-900/50 flex items-center px-6 text-[10px] text-cyan-700 font-bold uppercase tracking-[0.2em]">
        <div className="flex-1 flex gap-6">
          <span>INTEL LVL: {gameState.intelLevel}</span>
          <span>GREED: {gameState.greedLevel}/10</span>
        </div>
        <div>Solo Bank Heist - v2.0-ADDICTIVE-ENGINE</div>
      </footer>
    </div>
  );
};

export default App;
