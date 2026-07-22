import { PlayerProfile } from '../types/game';

const STORAGE_KEY = 'puzzle_nova_player_profile_v2';

export const INITIAL_PLAYER_PROFILE: PlayerProfile = {
  username: 'Nova Stargazer',
  level: 1,
  xp: 0,
  coins: 250,
  stars: 0,
  rankTitle: 'Novice Stargazer',
  avatarId: 'avatar_starlight',
  hintsRemaining: 5,
  undosRemaining: 5,
  skipsRemaining: 2,
  unlockedModes: ['kids_mode', 'practice_mode', 'warmup_mode', 'memory_intro', 'classic_mode', 'zen_mode', 'daily_challenge', 'endless_mode'],
  unlockedAvatars: ['avatar_starlight'],
  unlockedThemes: ['default_cosmic'],
  activeTheme: 'default_cosmic',
  stats: {
    gamesPlayed: 0,
    gamesWon: 0,
    totalMoves: 0,
    totalStars: 0,
    hintsUsed: 0,
    perfectSolutions: 0,
    dailyStreak: 1,
    lastLoginDate: new Date().toISOString().split('T')[0],
    bestTimeSeconds: 0,
  },
  modeProgress: {},
  lastDailyClaim: '',
  sfxVolume: 0.8,
  bgmVolume: 0.5,
  darkTheme: true,
  hasSeenTutorial: false,
};

export const RANK_TITLES = [
  { level: 1, title: 'Novice Stargazer' },
  { level: 3, title: 'Nova Apprentice' },
  { level: 5, title: 'Celestial Navigator' },
  { level: 8, title: 'Galactic Solvologist' },
  { level: 12, title: 'Cosmic Mastermind' },
  { level: 18, title: 'Supernova Legend' },
  { level: 25, title: 'Grandmaster of Nova' },
];

export function getRankTitleForLevel(level: number): string {
  let current = RANK_TITLES[0].title;
  for (const r of RANK_TITLES) {
    if (level >= r.level) current = r.title;
  }
  return current;
}

export function loadPlayerProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PLAYER_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_PLAYER_PROFILE,
      ...parsed,
      stats: { ...INITIAL_PLAYER_PROFILE.stats, ...parsed.stats },
      modeProgress: parsed.modeProgress || {},
    };
  } catch (err) {
    console.error('Failed to load profile from localStorage:', err);
    return INITIAL_PLAYER_PROFILE;
  }
}

export function savePlayerProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save profile to localStorage:', err);
  }
}

export function calculateXpForNextLevel(level: number): number {
  return level * 150 + 100;
}
