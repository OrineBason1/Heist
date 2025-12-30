
import { Bank, Power, HackRisk } from './types';

export const BANKS: Bank[] = [
  { id: 1, name: 'Pawn Shop Safe', target: 8000, multiplier: 3, blockedRange: [2, 3], unlocked: true, reward: 'Basic Multi-Scan' },
  { id: 2, name: 'Small Business Vault', target: 20000, multiplier: 4, blockedRange: [2, 4], unlocked: false, reward: 'Shield Generator' },
  { id: 3, name: 'Local Bank Branch', target: 45000, multiplier: 5.5, blockedRange: [3, 4], unlocked: false, reward: 'Reroll Matrix' },
  { id: 4, name: 'Corporate Bank', target: 80000, multiplier: 7, blockedRange: [3, 5], unlocked: false, reward: 'Value Shifter' },
  { id: 5, name: 'Central Reserve Vault', target: 130000, multiplier: 10, blockedRange: [4, 5], unlocked: false, reward: 'Deep Map Ping' },
  { id: 6, name: 'National Treasury', target: 200000, multiplier: 14, blockedRange: [4, 6], unlocked: false, reward: 'Legendary Cosmetics' },
  { id: 7, name: 'Government Bank', target: 350000, multiplier: 18, blockedRange: [5, 6], unlocked: false, reward: 'Master Heist Badge' },
  { id: 8, name: 'International Clearing', target: 600000, multiplier: 25, blockedRange: [5, 7], unlocked: false, reward: 'Deep Space Theme' },
  { id: 9, name: 'Crypto Exchange Node', target: 1000000, multiplier: 35, blockedRange: [6, 7], unlocked: false, reward: 'Advanced EMP' },
  { id: 10, name: 'Global Data Center', target: 1800000, multiplier: 50, blockedRange: [6, 8], unlocked: false, reward: 'Root Access' },
];

export const POWERS_DATA: Power[] = [
  { id: 'check_blocked', name: 'Ghost Scan', description: 'Reveals if a chamber is blocked.', charges: 1, cost: 2500, type: 'TARGET', tradeoff: 'Increases Greed by 1.' },
  { id: 'reveal_value', name: 'Value Probe', description: 'Reveals the money in a chamber.', charges: 1, cost: 2000, type: 'TARGET' },
  { id: 'random_peek', name: 'Chaos Intel', description: 'Reveals status on a random slot.', charges: 1, cost: 1500, type: 'INSTANT' },
  { id: 'map_ping', name: 'Signal Pulse', description: 'Highlights one safe chamber.', charges: 1, cost: 12000, type: 'INSTANT', tradeoff: '50% chance to trigger a lockdown.' },
  { id: 'emp_blast', name: 'EMP Burst', description: 'Clears 3 random chambers.', charges: 1, cost: 35000, type: 'INSTANT', tradeoff: 'Disables shop for next stage.' },
  { id: 'overclock', name: 'Adrenaline Spike', description: 'Restores 1 Life point.', charges: 1, cost: 50000, type: 'INSTANT', tradeoff: 'Locks all nodes to High Risk for 2 turns.' },
  { id: 'jackpot_sense', name: 'Greed Tracker', description: 'Reveals the highest value chamber.', charges: 1, cost: 25000, type: 'INSTANT' },
];

export const THEMES_DATA: Power[] = [
  { id: 'theme_cyan', name: 'Neon Cyan', description: 'Classic cyber blue.', cost: 0, type: 'THEME', color: '#22d3ee' },
  { id: 'theme_matrix', name: 'Matrix Green', description: 'Digital cascade green.', cost: 15000, type: 'THEME', color: '#22c55e' },
  { id: 'theme_blood', name: 'Vampire Red', description: 'High-alert crimson.', cost: 30000, type: 'THEME', color: '#ef4444' },
  { id: 'theme_gold', name: 'Golden Heist', description: 'Elite operative gold.', cost: 75000, type: 'THEME', color: '#eab308' },
  { id: 'theme_purple', name: 'Synthwave', description: 'Retrowave purple.', cost: 120000, type: 'THEME', color: '#d946ef' },
];

export const RISK_PROFILES = {
  [HackRisk.SAFE]: { successChance: 0.85, payoutShare: 0.50, penalty: 'Standard Life Loss' },
  [HackRisk.MEDIUM]: { successChance: 0.65, payoutShare: 1.1, penalty: 'Lose random Tool' },
  [HackRisk.HIGH]: { successChance: 0.38, payoutShare: 2.8, penalty: 'Area Lockdown' },
};
