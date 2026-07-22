import React from 'react';
import { Star, Coins, Sparkles, RotateCcw, FastForward, Home } from 'lucide-react';

interface GameOverModalProps {
  isWin: boolean;
  starsEarned: number;
  movesUsed: number;
  timeSeconds: number;
  rewardCoins: number;
  rewardXP: number;
  onNextLevel: () => void;
  onReplay: () => void;
  onHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isWin,
  starsEarned,
  movesUsed,
  timeSeconds,
  rewardCoins,
  rewardXP,
  onNextLevel,
  onReplay,
  onHome,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 text-center text-slate-100 flex flex-col items-center">
        {/* TOP GLOW BANNER */}
        <div
          className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-4 shadow-xl border ${
            isWin
              ? 'bg-gradient-to-tr from-amber-500 to-purple-600 border-amber-300 shadow-[0_0_25px_rgba(245,158,11,0.5)]'
              : 'bg-gradient-to-tr from-red-600 to-slate-800 border-red-500'
          }`}
        >
          {isWin ? (
            <Sparkles className="w-10 h-10 text-white animate-bounce" />
          ) : (
            <RotateCcw className="w-10 h-10 text-white" />
          )}
        </div>

        <h2 className="text-2xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
          {isWin ? 'SUPERNOVA CLEARED!' : 'PUZZLE FAILED'}
        </h2>
        <p className="text-xs text-slate-400 font-medium mt-1 mb-4">
          {isWin
            ? 'Splendid tactical precision, Stargazer!'
            : 'Do not despair. Refine your matrix sequence.'}
        </p>

        {/* STARS DISPLAY */}
        {isWin && (
          <div className="flex items-center justify-center gap-2 mb-5">
            {[1, 2, 3].map((star) => (
              <div
                key={star}
                className={`p-2 rounded-2xl border transition-all duration-300 ${
                  star <= starsEarned
                    ? 'bg-amber-500/20 border-amber-400 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.4)] scale-110'
                    : 'bg-slate-800 border-slate-700 text-slate-600'
                }`}
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= starsEarned ? 'fill-amber-400' : ''
                  }`}
                />
              </div>
            ))}
          </div>
        )}

        {/* STATS BREAKDOWN */}
        <div className="w-full grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs mb-5">
          <div>
            <span className="text-slate-400 block">Total Moves</span>
            <span className="text-sm font-bold text-white">{movesUsed}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Time Taken</span>
            <span className="text-sm font-bold text-white">{timeSeconds}s</span>
          </div>
          {isWin && (
            <>
              <div>
                <span className="text-slate-400 block">Coins Earned</span>
                <span className="text-sm font-bold text-amber-400">+{rewardCoins}</span>
              </div>
              <div>
                <span className="text-slate-400 block">XP Gained</span>
                <span className="text-sm font-bold text-cyan-400">+{rewardXP} XP</span>
              </div>
            </>
          )}
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex items-center gap-2 w-full">
          <button
            onClick={onHome}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase flex items-center justify-center gap-1.5 transition-colors"
          >
            <Home className="w-4 h-4" />
            Home
          </button>

          <button
            onClick={onReplay}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Replay
          </button>

          {isWin && (
            <button
              onClick={onNextLevel}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-purple-500 to-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg transition-transform hover:scale-105"
            >
              Next
              <FastForward className="w-4 h-4 fill-slate-950" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
