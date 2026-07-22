import React from 'react';
import { Achievement } from '../types/game';
import { X, Award, CheckCircle, Coins, Star, Sparkles } from 'lucide-react';

interface AchievementsModalProps {
  achievements: Achievement[];
  onClose: () => void;
  onClaimReward: (achId: string) => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  achievements,
  onClose,
  onClaimReward,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100">
        {/* HEADER */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
              GALACTIC AWARDS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ACHIEVEMENTS LIST */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {achievements.map((ach) => {
            const isDone = ach.current >= ach.goal;
            const percent = Math.min(100, Math.floor((ach.current / ach.goal) * 100));

            return (
              <div
                key={ach.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                  ach.claimed
                    ? 'bg-slate-950/40 border-slate-800/60 opacity-70'
                    : isDone
                    ? 'bg-slate-950 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                    <Award className="w-5 h-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-white truncate">{ach.title}</h4>
                    <p className="text-xs text-slate-400 leading-tight mb-1.5">
                      {ach.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-purple-500 rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Claim Button */}
                <div className="shrink-0">
                  {ach.claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                      Claimed
                    </span>
                  ) : isDone ? (
                    <button
                      onClick={() => onClaimReward(ach.id)}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs uppercase shadow-md hover:scale-105 active:scale-95 transition-all"
                    >
                      Claim
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-slate-500">
                      {ach.current}/{ach.goal}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
