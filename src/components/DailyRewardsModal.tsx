import React from 'react';
import { PlayerProfile } from '../types/game';
import { DAILY_REWARDS_SCHEDULE } from '../data/shop';
import { X, Calendar, Coins, Star, Lightbulb, FastForward, CheckCircle, Sparkles } from 'lucide-react';

interface DailyRewardsModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onClaimDaily: (day: number) => void;
}

export const DailyRewardsModal: React.FC<DailyRewardsModalProps> = ({
  profile,
  onClose,
  onClaimDaily,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const canClaimToday = profile.lastDailyClaim !== todayStr;
  const currentStreakDay = Math.min(7, profile.stats.dailyStreak);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100 p-5">
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-orange-400" />
            <h2 className="text-xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
              DAILY STREAK
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* REWARD DAYS GRID */}
        <div className="grid grid-cols-4 gap-2.5 my-5">
          {DAILY_REWARDS_SCHEDULE.map((item) => {
            const isToday = item.day === currentStreakDay && canClaimToday;
            const isClaimed = item.day < currentStreakDay || (!canClaimToday && item.day === currentStreakDay);

            return (
              <div
                key={item.day}
                className={`p-3 rounded-2xl border flex flex-col items-center justify-between text-center transition-all ${
                  isToday
                    ? 'bg-slate-950 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.4)] scale-105'
                    : isClaimed
                    ? 'bg-slate-950/40 border-slate-800/60 opacity-60'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <span className="text-[10px] font-black text-slate-400">Day {item.day}</span>

                <div className="my-2">
                  {item.rewardType === 'coins' ? (
                    <Coins className="w-6 h-6 text-amber-400 mx-auto" />
                  ) : item.rewardType === 'stars' ? (
                    <Star className="w-6 h-6 text-purple-400 fill-purple-400 mx-auto" />
                  ) : item.rewardType === 'hints' ? (
                    <Lightbulb className="w-6 h-6 text-cyan-400 mx-auto" />
                  ) : (
                    <FastForward className="w-6 h-6 text-emerald-400 mx-auto" />
                  )}
                </div>

                <span className="text-xs font-black text-white">+{item.amount}</span>

                {isToday && (
                  <button
                    onClick={() => onClaimDaily(item.day)}
                    className="mt-2 px-2 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] uppercase shadow-md hover:scale-105"
                  >
                    CLAIM
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
