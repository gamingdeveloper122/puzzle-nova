import React, { useState } from 'react';
import { GameCategory, GameMode, PlayerProfile, LevelProgress } from '../types/game';
import { GAME_CATEGORIES, GAME_MODES } from '../data/gameModes';
import {
  X,
  Search,
  Lock,
  Unlock,
  Play,
  CheckCircle,
  Coins,
  Sparkles,
  Baby,
  GraduationCap,
  Flame,
  EyeOff,
  Grid,
  LayoutGrid,
  ShieldAlert,
  Maximize,
  Sparkle,
  Timer,
  Zap,
  Activity,
  Hourglass,
  Bomb,
  CheckCircle2,
  Crosshair,
  Minimize2,
  Split,
  MoveHorizontal,
  ArrowDown,
  Ghost,
  Palette,
  Snowflake,
  Link,
  Copy,
  Sun,
  Calendar,
  Trophy,
  Infinity,
  Skull,
  Gamepad2,
  Dices,
  Moon,
  RotateCcw,
} from 'lucide-react';

interface GameModesModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onSelectMode: (mode: GameMode) => void;
  onUnlockMode: (mode: GameMode) => void;
}

// Icon mapper for dynamic mode icons
const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Baby,
  GraduationCap,
  Flame,
  EyeOff,
  Grid,
  LayoutGrid,
  ShieldAlert,
  Maximize,
  Sparkle,
  Timer,
  Zap,
  Activity,
  Hourglass,
  Bomb,
  Lock,
  CheckCircle2,
  Crosshair,
  Minimize2,
  Split,
  MoveHorizontal,
  ArrowDown,
  Ghost,
  Palette,
  Snowflake,
  Link,
  Copy,
  Sun,
  Calendar,
  Trophy,
  Infinity,
  Skull,
  Gamepad2,
  Dices,
  Moon,
  RotateCcw,
  Sparkles,
};

export const GameModesModal: React.FC<GameModesModalProps> = ({
  profile,
  onClose,
  onSelectMode,
  onUnlockMode,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredModes = GAME_MODES.filter((mode) => {
    const matchesCat =
      selectedCategory === 'all' || mode.categoryId === selectedCategory;
    const matchesSearch =
      mode.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mode.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const getModeProgress = (modeId: string, totalLevels: number | 'Infinite') => {
    const progressMap = profile.modeProgress[modeId] || {};
    const progressList = Object.values(progressMap) as LevelProgress[];
    const completedCount = progressList.filter(
      (p) => p.completed
    ).length;
    const totalStars = progressList.reduce(
      (sum, p) => sum + (p.stars || 0),
      0
    );

    return {
      completedCount,
      totalStars,
      percent:
        totalLevels === 'Infinite'
          ? 100
          : Math.min(100, Math.floor((completedCount / (totalLevels as number)) * 100)),
    };
  };

  const isModeUnlocked = (mode: GameMode) => {
    if (profile.unlockedModes.includes(mode.id)) return true;
    if (mode.unlockPriceCoins === 0 && mode.unlockLevelRequired <= profile.level)
      return true;
    return false;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100">
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Grid className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
                GAME MODES ({GAME_MODES.length})
              </h2>
              <p className="text-xs text-slate-400 font-medium">
                Select from 36 handcrafted cosmic puzzle dimensions
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SEARCH & CATEGORY FILTER BAR */}
        <div className="p-3 sm:p-4 border-b border-slate-800 bg-slate-950/30 flex flex-col gap-3">
          {/* Search bar */}
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search modes, mechanics, grid sizes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold tracking-wide whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-md'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              All Modes ({GAME_MODES.length})
            </button>
            {GAME_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold tracking-wide whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-md'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>

        {/* MODE CARDS GRID */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {GAME_CATEGORIES.map((category) => {
            if (selectedCategory !== 'all' && selectedCategory !== category.id)
              return null;

            const categoryModes = filteredModes.filter(
              (m) => m.categoryId === category.id
            );
            if (categoryModes.length === 0) return null;

            return (
              <div key={category.id} className="space-y-3">
                {/* Category Section Header */}
                <div className="flex items-center gap-2 pb-1 border-b border-slate-800/80">
                  <span className="text-xs font-black uppercase tracking-widest text-cyan-400">
                    {category.title}
                  </span>
                  <span className="text-[10px] text-slate-500 font-semibold">
                    ({categoryModes.length} Modes)
                  </span>
                </div>

                {/* Grid of Modes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {categoryModes.map((mode) => {
                    const unlocked = isModeUnlocked(mode);
                    const progress = getModeProgress(mode.id, mode.totalLevels);
                    const IconComponent = ICON_MAP[mode.icon] || Sparkles;

                    return (
                      <div
                        key={mode.id}
                        className={`relative flex flex-col justify-between p-3.5 rounded-2xl border transition-all ${
                          unlocked
                            ? 'bg-slate-950/70 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-950/90'
                            : 'bg-slate-950/30 border-slate-800/50 opacity-80'
                        }`}
                      >
                        {/* Top Row: Icon + Title + Unlock Status */}
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2.5">
                              <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md shrink-0"
                                style={{ backgroundColor: mode.accentColor + '30' }}
                              >
                                <IconComponent className="w-5 h-5" style={{ color: mode.accentColor }} />
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-white tracking-wide">
                                  {mode.title}
                                </h4>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                                    Grid: {mode.rules.gridSize}x{mode.rules.gridSize}
                                  </span>
                                  <span className="text-[10px] font-semibold text-cyan-400 uppercase">
                                    Goal: {mode.totalLevels === 'Infinite' ? 'Infinite' : `${mode.totalLevels} Lvl`}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {!unlocked && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-[10px] font-bold text-amber-400 border border-amber-500/30">
                                <Lock className="w-3 h-3" />
                                {mode.unlockCondition}
                              </span>
                            )}
                          </div>

                          {/* Description */}
                          <p className="text-xs text-slate-300 leading-relaxed mb-3">
                            {mode.description}
                          </p>
                        </div>

                        {/* Bottom Row: Progress Bar & Action Button */}
                        <div className="pt-2 border-t border-slate-800/60">
                          {unlocked ? (
                            <div className="flex items-center justify-between gap-3">
                              {/* Progress bar */}
                              <div className="flex-1">
                                <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold mb-1">
                                  <span>Progress</span>
                                  <span className="text-cyan-400">
                                    {mode.totalLevels === 'Infinite'
                                      ? `${progress.completedCount} Cleared`
                                      : `${progress.completedCount} / ${mode.totalLevels}`}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                                  <div
                                    className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                                    style={{ width: `${progress.percent}%` }}
                                  />
                                </div>
                              </div>

                              <button
                                onClick={() => {
                                  onClose();
                                  onSelectMode(mode);
                                }}
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-xs shadow-md hover:scale-105 active:scale-95 transition-all"
                              >
                                <Play className="w-3.5 h-3.5 fill-white" />
                                PLAY
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs text-amber-400/90 font-medium italic">
                                {mode.unlockLevelRequired > 0
                                  ? `Requires Level ${mode.unlockLevelRequired}`
                                  : `Unlock for ${mode.unlockPriceCoins} Coins`}
                              </span>

                              {mode.unlockPriceCoins > 0 && (
                                <button
                                  onClick={() => onUnlockMode(mode)}
                                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 text-xs font-bold transition-all"
                                >
                                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                                  <span>{mode.unlockPriceCoins}</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
