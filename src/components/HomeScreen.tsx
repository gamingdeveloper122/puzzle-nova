import React from 'react';
import { PlayerProfile } from '../types/game';
import { PuzzleNovaLogo } from './PuzzleNovaLogo';
import { calculateXpForNextLevel, getRankTitleForLevel } from '../utils/storage';
import {
  Coins,
  Star,
  Play,
  Grid,
  User,
  Award,
  Trophy,
  BarChart3,
  Calendar,
  ShoppingBag,
  Settings,
  Sparkles,
} from 'lucide-react';

interface HomeScreenProps {
  profile: PlayerProfile;
  onOpenPlay: () => void;
  onOpenLevelSelect: () => void;
  onOpenModal: (
    modal:
      | 'profile'
      | 'achievements'
      | 'leaderboard'
      | 'stats'
      | 'daily'
      | 'shop'
      | 'settings'
      | 'modes'
  ) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  onOpenPlay,
  onOpenLevelSelect,
  onOpenModal,
}) => {
  const nextLevelXp = calculateXpForNextLevel(profile.level);
  const xpPercent = Math.min(100, Math.floor((profile.xp / nextLevelXp) * 100));
  const rankTitle = getRankTitleForLevel(profile.level);

  const bottomNavItems = [
    {
      id: 'modes',
      label: 'Modes',
      icon: Grid,
      color: 'text-cyan-400',
      action: () => onOpenModal('modes'),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      color: 'text-purple-400',
      action: () => onOpenModal('profile'),
    },
    {
      id: 'achievements',
      label: 'Awards',
      icon: Award,
      color: 'text-amber-400',
      action: () => onOpenModal('achievements'),
    },
    {
      id: 'leaderboard',
      label: 'Ranks',
      icon: Trophy,
      color: 'text-yellow-400',
      action: () => onOpenModal('leaderboard'),
    },
    {
      id: 'stats',
      label: 'Stats',
      icon: BarChart3,
      color: 'text-emerald-400',
      action: () => onOpenModal('stats'),
    },
    {
      id: 'daily',
      label: 'Daily',
      icon: Calendar,
      color: 'text-orange-400',
      action: () => onOpenModal('daily'),
    },
    {
      id: 'shop',
      label: 'Shop',
      icon: ShoppingBag,
      color: 'text-pink-400',
      action: () => onOpenModal('shop'),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      color: 'text-slate-300',
      action: () => onOpenModal('settings'),
    },
  ];

  return (
    <div className="relative z-10 flex flex-col justify-between min-h-screen max-w-md md:max-w-xl mx-auto px-4 py-3 sm:py-5">
      {/* 1. TOP HEADER: Currency status buttons ABOVE player profile, neatly aligned */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-end gap-2.5 w-full">
          {/* Coins Badge */}
          <button
            onClick={() => onOpenModal('shop')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.2)] backdrop-blur-md transition-all hover:scale-105 active:scale-95"
          >
            <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-amber-300 tracking-wide">
              {profile.coins.toLocaleString()}
            </span>
          </button>

          {/* Stars Badge */}
          <button
            onClick={() => onOpenModal('achievements')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.2)] backdrop-blur-md transition-all hover:scale-105 active:scale-95"
          >
            <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Star className="w-3.5 h-3.5 text-purple-400 fill-purple-400" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-purple-300 tracking-wide">
              {profile.stars.toLocaleString()}
            </span>
          </button>
        </div>

        {/* 2. PLAYER PROFILE CARD: Condensed & moved below currency */}
        <div
          onClick={() => onOpenModal('profile')}
          className="flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl bg-gradient-to-r from-slate-900/90 via-purple-950/40 to-slate-900/90 border border-slate-800/80 shadow-lg backdrop-blur-md cursor-pointer transition-all hover:border-purple-500/50 hover:bg-slate-900/95 group"
        >
          {/* Avatar Icon */}
          <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-tr from-purple-600 via-cyan-500 to-amber-400 p-[2px] shadow-[0_0_15px_rgba(168,85,247,0.4)] group-hover:scale-105 transition-transform">
            <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center overflow-hidden">
              <Sparkles className="w-6 h-6 text-cyan-300 animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-md bg-purple-600 text-[9px] font-black text-white tracking-wider border border-slate-950">
              Lvl {profile.level}
            </div>
          </div>

          {/* Profile Name & XP Bar */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-white truncate tracking-wide group-hover:text-cyan-300 transition-colors">
                {profile.username}
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {rankTitle}
              </span>
            </div>

            {/* XP Progress Bar */}
            <div className="mt-1.5 w-full">
              <div className="flex justify-between items-center text-[10px] text-slate-400 mb-0.5 font-medium">
                <span>XP Progress</span>
                <span className="text-cyan-400 font-bold">{profile.xp} / {nextLevelXp} ({xpPercent}%)</span>
              </div>
              <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden p-[1px] border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-purple-500 to-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. CENTER LOGO: 'PUZZLE NOVA' at Top-Center */}
      <div className="my-auto py-2 flex flex-col items-center">
        <PuzzleNovaLogo size="md" />

        {/* 4. MAIN 'PLAY' BUTTON: Dramatic gradient, polished glow */}
        <div className="w-full max-w-xs mt-6 mb-3 flex flex-col gap-3 items-center">
          <button
            onClick={onOpenPlay}
            className="relative w-full group overflow-hidden rounded-2xl p-[2px] bg-gradient-to-r from-amber-400 via-purple-500 to-cyan-400 shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <div className="relative w-full py-4 px-6 rounded-[14px] bg-gradient-to-r from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center gap-3">
              {/* Inner glowing pulse effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-400 to-cyan-400 flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
                <Play className="w-4 h-4 text-slate-950 fill-slate-950 ml-0.5" />
              </div>

              <span className="font-['Orbitron',sans-serif] text-xl sm:text-2xl font-black uppercase tracking-[0.15em] bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-white to-cyan-300 drop-shadow">
                QUICK PLAY
              </span>
            </div>
          </button>

          {/* 5. LEVEL SELECT BUTTON: Placed below Play button, above bottom grid */}
          <button
            onClick={onOpenLevelSelect}
            className="w-full py-3 px-5 rounded-xl bg-slate-900/80 border border-cyan-500/40 text-cyan-200 font-bold text-sm tracking-widest uppercase flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.2)] backdrop-blur-md transition-all hover:bg-slate-800 hover:border-cyan-400 hover:scale-102 active:scale-98"
          >
            <Grid className="w-4 h-4 text-cyan-400" />
            <span>SELECT GAME MODE & LEVEL</span>
          </button>
        </div>
      </div>

      {/* 6. BOTTOM NAVIGATION GRID: 8 evenly spaced frosted cards */}
      <div className="w-full mt-auto pt-2 pb-1">
        <div className="grid grid-cols-4 gap-2 sm:gap-2.5 p-2 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-2xl backdrop-blur-xl">
          {bottomNavItems.map((item) => {
            const IconComp = item.icon;
            return (
              <button
                key={item.id}
                onClick={item.action}
                className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl bg-slate-900/50 border border-slate-800/60 hover:border-slate-700 hover:bg-slate-800/80 transition-all hover:scale-105 active:scale-95 group"
              >
                <div className={`p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 group-hover:border-slate-700 ${item.color}`}>
                  <IconComp className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-slate-300 group-hover:text-white tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
