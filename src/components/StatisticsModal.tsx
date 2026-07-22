import React from 'react';
import { PlayerProfile } from '../types/game';
import { X, BarChart3, Trophy, Zap, Star, Target, CheckCircle2 } from 'lucide-react';

interface StatisticsModalProps {
  profile: PlayerProfile;
  onClose: () => void;
}

export const StatisticsModal: React.FC<StatisticsModalProps> = ({
  profile,
  onClose,
}) => {
  const stats = profile.stats;
  const winRate =
    stats.gamesPlayed > 0
      ? Math.floor((stats.gamesWon / stats.gamesPlayed) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100 p-5">
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
              ANALYTICS & STATS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-2 gap-3 my-5">
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold block mb-1">
              Puzzles Solved
            </span>
            <span className="text-2xl font-black font-['Orbitron',sans-serif] text-emerald-400">
              {stats.gamesWon}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold block mb-1">
              Win Rate
            </span>
            <span className="text-2xl font-black font-['Orbitron',sans-serif] text-cyan-400">
              {winRate}%
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold block mb-1">
              Total Stars
            </span>
            <span className="text-2xl font-black font-['Orbitron',sans-serif] text-amber-400">
              {profile.stars}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold block mb-1">
              Total Moves
            </span>
            <span className="text-2xl font-black font-['Orbitron',sans-serif] text-purple-400">
              {stats.totalMoves}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
