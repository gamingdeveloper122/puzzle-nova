export type CategoryId = 
  | 'beginner' 
  | 'scaling' 
  | 'time' 
  | 'tactical' 
  | 'mechanics' 
  | 'special';

export interface GameCategory {
  id: CategoryId;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface ModeRules {
  gridSize: number; // e.g. 3, 4, 5, 6, 7, 8, 10
  colorCount?: number; // default 2 (Off/On), 3 or 4 for Color Switch
  timeLimitSeconds?: number; // for time modes
  moveLimit?: number; // for move restricted modes
  isTimeBased?: boolean;
  isMoveRestricted?: boolean;
  hasFrozenTiles?: boolean;
  hasShiftRows?: boolean;
  hasGravity?: boolean;
  hasMirror?: boolean;
  isBlindfold?: boolean;
  isInvisible?: boolean;
  isLockedChain?: boolean;
  isDualGrid?: boolean;
  isZen?: boolean;
  isEndless?: boolean;
  isTimeBomb?: boolean;
  isPerfectMoves?: boolean;
  isPrecision?: boolean;
  isMinimalist?: boolean;
  isRetro?: boolean;
  isChaos?: boolean;
  isNightMode?: boolean;
  isReverse?: boolean;
  isBossRush?: boolean;
}

export interface GameMode {
  id: string;
  title: string;
  categoryId: CategoryId;
  description: string;
  unlockCondition: string; // e.g. 'Free', 'Level 5', '50 Stars'
  unlockPriceCoins: number; // 0 if free or level based
  unlockLevelRequired: number; // 0 if free
  totalLevels: number | 'Infinite';
  icon: string;
  accentColor: string;
  rules: ModeRules;
}

export interface TileState {
  value: number; // 0 for off, 1 for on, 2, 3 for multi-color
  isFrozen?: boolean; // requires 2 taps
  frozenTapsLeft?: number;
  isBomb?: boolean;
  bombTimer?: number;
  isLocked?: boolean;
  lockedTurnsLeft?: number;
}

export interface LevelProgress {
  completed: boolean;
  stars: number; // 1, 2, 3
  bestTimeSeconds: number;
  bestMoves: number;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  totalMoves: number;
  totalStars: number;
  hintsUsed: number;
  perfectSolutions: number;
  dailyStreak: number;
  lastLoginDate: string; // YYYY-MM-DD
  bestTimeSeconds: number;
}

export interface PlayerProfile {
  username: string;
  level: number;
  xp: number;
  coins: number;
  stars: number;
  rankTitle: string;
  avatarId: string;
  hintsRemaining: number;
  undosRemaining: number;
  skipsRemaining: number;
  unlockedModes: string[]; // mode IDs
  unlockedAvatars: string[];
  unlockedThemes: string[];
  activeTheme: string;
  equippedAvatarFrame?: string;
  stats: PlayerStats;
  modeProgress: Record<string, Record<number, LevelProgress>>; // modeId -> levelIndex -> LevelProgress
  lastDailyClaim: string; // YYYY-MM-DD
  sfxVolume: number; // 0 to 1
  bgmVolume: number; // 0 to 1
  darkTheme: boolean;
  hasSeenTutorial?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  goal: number;
  current: number;
  rewardCoins: number;
  rewardXP: number;
  rewardStars: number;
  completed: boolean;
  claimed: boolean;
}

export interface ShopItem {
  id: string;
  type: 'powerup' | 'avatar' | 'theme' | 'effect';
  name: string;
  description: string;
  costCoins: number;
  costStars?: number;
  icon: string;
  value?: number; // e.g. 5 hints
  owned: boolean;
}

export interface DailyReward {
  day: number;
  rewardType: 'coins' | 'stars' | 'hints' | 'skips';
  amount: number;
  icon: string;
  claimed: boolean;
}
