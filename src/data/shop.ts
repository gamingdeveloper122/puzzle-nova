import { ShopItem, DailyReward } from '../types/game';

export const SHOP_ITEMS: ShopItem[] = [
  // Powerups
  {
    id: 'hints_pack_3',
    type: 'powerup',
    name: '3x AI Hint Pack',
    description: 'Calculates the mathematically optimal move via GF(2) matrix solver.',
    costCoins: 100,
    icon: 'Lightbulb',
    value: 3,
    owned: false,
  },
  {
    id: 'hints_pack_10',
    type: 'powerup',
    name: '10x AI Hint Bundle',
    description: 'Bulk bundle of 10 optimal GF(2) hints at a 20% coin discount.',
    costCoins: 280,
    icon: 'Sparkles',
    value: 10,
    owned: false,
  },
  {
    id: 'undos_pack_5',
    type: 'powerup',
    name: '5x Undo Refills',
    description: 'Revert accidental clicks instantly without penalty.',
    costCoins: 75,
    icon: 'RotateCcw',
    value: 5,
    owned: false,
  },
  {
    id: 'skips_pack_2',
    type: 'powerup',
    name: '2x Level Skip Passes',
    description: 'Bypass any tricky level and earn full completion rewards.',
    costCoins: 250,
    icon: 'FastForward',
    value: 2,
    owned: false,
  },

  // Avatars & Cosmic Frames
  {
    id: 'avatar_nebula',
    type: 'avatar',
    name: 'Nebula Core Avatar',
    description: 'Vibrant swirling purple and magenta nebula profile avatar.',
    costCoins: 300,
    icon: 'Circle',
    owned: false,
  },
  {
    id: 'avatar_pulsar',
    type: 'avatar',
    name: 'Pulsar Beam Avatar',
    description: 'High-frequency cyan energy pulsar star avatar.',
    costCoins: 450,
    icon: 'Radio',
    owned: false,
  },
  {
    id: 'avatar_supernova',
    type: 'avatar',
    name: 'Supernova Burst Avatar',
    description: 'Radiant golden flare supernova profile avatar.',
    costCoins: 700,
    icon: 'Sun',
    owned: false,
  },

  // Themes
  {
    id: 'theme_cyber',
    type: 'theme',
    name: 'Cyber Neon Matrix',
    description: 'Futuristic high-contrast neon cyan and magenta grid aesthetics.',
    costCoins: 500,
    icon: 'Palette',
    owned: false,
  },
  {
    id: 'theme_solar',
    type: 'theme',
    name: 'Solar Flare Gold',
    description: 'Blazing golden star surface board styling with intense embers.',
    costCoins: 800,
    icon: 'Flame',
    owned: false,
  },
  {
    id: 'theme_void',
    type: 'theme',
    name: 'Deep Space Void',
    description: 'Mysterious ultra-dark cosmic obsidian board theme.',
    costCoins: 1000,
    icon: 'Moon',
    owned: false,
  },
];

export const DAILY_REWARDS_SCHEDULE: DailyReward[] = [
  { day: 1, rewardType: 'coins', amount: 100, icon: 'Coins', claimed: false },
  { day: 2, rewardType: 'hints', amount: 2, icon: 'Lightbulb', claimed: false },
  { day: 3, rewardType: 'coins', amount: 200, icon: 'Coins', claimed: false },
  { day: 4, rewardType: 'skips', amount: 1, icon: 'FastForward', claimed: false },
  { day: 5, rewardType: 'stars', amount: 5, icon: 'Star', claimed: false },
  { day: 6, rewardType: 'coins', amount: 400, icon: 'Coins', claimed: false },
  { day: 7, rewardType: 'stars', amount: 15, icon: 'Crown', claimed: false },
];
