import React, { useState } from 'react';
import { GameMode, PlayerProfile } from '../types/game';
import { X, Lock, Star, Play, ChevronLeft, ChevronRight } from 'lucide-react';

interface LevelSelectModalProps {
  mode: GameMode;
  profile: PlayerProfile;
  onClose: () => void;
  onSelectLevel: (levelIndex: number) => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  mode,
  profile,
  onClose,
  onSelectLevel,
}) => {
  const [page, setPage] = useState<number>(0);
  const pageSize = 20;

  const totalLevels =
    mode.totalLevels === 'Infinite' ? 100 : (mode.totalLevels as number);
  const maxPages = Math.ceil(totalLevels / pageSize);

  const progressMap = profile.modeProgress[mode.id] || {};

  const isLevelUnlocked = (idx: number) => {
    if (idx === 0) return true;
    if (mode.totalLevels === 'Infinite') return true;
    return progressMap[idx - 1]?.completed === true;
  };

  const startIndex = page * pageSize;
  const pageLevels = Array.from(
    { length: Math.min(pageSize, totalLevels - startIndex) },
    (_, i) => startIndex + i
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100">
        {/* HEADER */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/60">
          <div>
            <h2 className="text-xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
              {mode.title}
            </h2>
            <p className="text-xs text-slate-400 font-medium">
              Select a level to play &bull; Grid Size: {mode.rules.gridSize}x{mode.rules.gridSize}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PAGINATION CONTROLS */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-950/30 border-b border-slate-800 text-xs font-bold">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 disabled:opacity-40 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev Page
          </button>

          <span className="text-cyan-400">
            Page {page + 1} of {maxPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(maxPages - 1, p + 1))}
            disabled={page === maxPages - 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 disabled:opacity-40 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Next Page
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* LEVEL GRID */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
            {pageLevels.map((lvlIdx) => {
              const unlocked = isLevelUnlocked(lvlIdx);
              const progress = progressMap[lvlIdx];
              const stars = progress?.stars || 0;

              return (
                <button
                  key={lvlIdx}
                  onClick={() => {
                    if (unlocked) {
                      onClose();
                      onSelectLevel(lvlIdx);
                    }
                  }}
                  disabled={!unlocked}
                  className={`relative flex flex-col items-center justify-between p-3 aspect-square rounded-2xl border transition-all ${
                    unlocked
                      ? progress?.completed
                        ? 'bg-slate-900 border-cyan-500/60 hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                        : 'bg-slate-900 border-slate-700 hover:border-cyan-400 hover:scale-105 active:scale-95'
                      : 'bg-slate-950/40 border-slate-800/50 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <span className="text-base font-black font-['Orbitron',sans-serif] text-white">
                    {lvlIdx + 1}
                  </span>

                  {unlocked ? (
                    <div className="flex items-center gap-0.5 mt-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-3 h-3 ${
                            s <= stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  ) : (
                    <Lock className="w-4 h-4 text-slate-600 my-auto" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
