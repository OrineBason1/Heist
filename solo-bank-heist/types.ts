
export enum HackRisk {
  SAFE = 'SAFE',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export enum VaultPattern {
  CLUSTER = 'CLUSTER',
  EDGE_SAFE = 'EDGE_SAFE',
  DIAGONAL = 'DIAGONAL',
  STREAK_TRAP = 'STREAK_TRAP'
}

export interface Chamber {
  id: number;
  isBlocked: boolean;
  value: number;
  isBurned: boolean;
  isLocked: boolean; // New state: node becomes unusable due to system failure
  isRevealedValue: boolean;
  isRevealedBlocked: boolean;
  isSabotage: boolean; // Hidden trap: clicking immediately costs a life
}

export interface Power {
  id: string;
  name: string;
  description: string;
  // Made charges optional to support THEME types which do not have a charges property in constants.ts
  charges?: number; 
  cost: number;
  type: 'TARGET' | 'INSTANT' | 'THEME';
  color?: string;
  tradeoff?: string; // Deal with the devil description
}

export interface Bank {
  id: number;
  name: string;
  target: number;
  multiplier: number;
  blockedRange: [number, number];
  unlocked: boolean;
  reward: string;
}

export type GameScreen = 'ROADMAP' | 'WHEEL' | 'SHOP' | 'SUMMARY' | 'RESULT';

export interface GameState {
  currentBankId: number;
  bankEarnings: number;
  currentRunCash: number;
  lives: number;
  maxLives: number;
  greedLevel: number; // 0 to 10
  intelLevel: number; // Meta-progression level
  metaUnlocks: string[]; // Persistent bonuses
  inventory: Record<string, number>;
  activeTheme: string;
  unlockedThemes: string[];
  isMusicEnabled: boolean;
  // Added missing property used in App.tsx
  unlockedBanks: number[]; 
}
