import React, { useEffect, useState } from 'react';
import { PlayerProfile } from '../types/game';
import { X, Trophy, Crown, Medal, Award, RefreshCw, Cloud, Sparkles } from 'lucide-react';
import { fetchLeaderboardFromFirestore, LeaderboardDoc } from '../lib/firebase';

interface LeaderboardModalProps {
  profile: PlayerProfile;
  onClose: () => void;
}

const DEFAULT_LEADERBOARD: LeaderboardDoc[] = [
  { userId: '1', username: 'CosmicVoyagerX', stars: 450, level: 32, avatarId: 'avatar_supernova' },
  { userId: '2', username: 'QuantumNebula', stars: 412, level: 29, avatarId: 'avatar_pulsar' },
  { userId: '3', username: 'StarlightMaster', stars: 388, level: 26, avatarId: 'avatar_starlight' },
  { userId: '4', username: 'AstraPuzzlePro', stars: 340, level: 22, avatarId: 'avatar_nebula' },
  { userId: '5', username: 'GalacticSolver', stars: 310, level: 19, avatarId: 'avatar_pulsar' },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  profile,
  onClose,
}) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardDoc[]>(DEFAULT_LEADERBOARD);
  const [loading, setLoading] = useState<boolean>(true);
  const [isCloud, setIsCloud] = useState<boolean>(false);

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const data = await fetchLeaderboardFromFirestore();
      if (data && data.length > 0) {
        setLeaderboard(data);
        setIsCloud(true);
      } else {
        setLeaderboard(DEFAULT_LEADERBOARD);
        setIsCloud(false);
      }
    } catch (err) {
      console.warn('Leaderboard fetch error, falling back to local defaults:', err);
      setLeaderboard(DEFAULT_LEADERBOARD);
      setIsCloud(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const top1 = leaderboard[0];
  const top2 = leaderboard[1];
  const top3 = leaderboard[2];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100">
        {/* HEADER */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <h2 className="text-xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
              GALACTIC RANKS
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadLeaderboard}
              disabled={loading}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors disabled:opacity-50"
              title="Refresh Leaderboard"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CLOUD BADGE INDICATOR */}
        <div className="px-4 py-2 bg-purple-950/40 border-b border-slate-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-purple-300 font-semibold">
            <Cloud className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>{isCloud ? 'Live Firestore Database Leaderboard' : 'Local Galactic Ranking Standings'}</span>
          </div>
          <span className="text-[10px] text-slate-400">Syncs with Cloud</span>
        </div>

        {/* PODIUM TOP 3 */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800 flex items-end justify-center gap-3">
          {/* Rank 2 */}
          {top2 && (
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-400 to-slate-200 p-0.5 mb-1 shadow-lg">
                <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center">
                  <Medal className="w-6 h-6 text-slate-300" />
                </div>
              </div>
              <span className="text-xs font-bold text-white max-w-[90px] truncate">{top2.username}</span>
              <span className="text-[10px] text-amber-400 font-black">{top2.stars} Stars</span>
            </div>
          )}

          {/* Rank 1 */}
          {top1 && (
            <div className="flex flex-col items-center -translate-y-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-yellow-400 to-amber-500 p-0.5 mb-1 shadow-[0_0_20px_rgba(245,158,11,0.5)]">
                <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center">
                  <Crown className="w-8 h-8 text-amber-400 animate-bounce" />
                </div>
              </div>
              <span className="text-sm font-black text-amber-300 max-w-[110px] truncate">{top1.username}</span>
              <span className="text-xs text-amber-400 font-black">{top1.stars} Stars</span>
            </div>
          )}

          {/* Rank 3 */}
          {top3 && (
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-700 to-orange-500 p-0.5 mb-1 shadow-lg">
                <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center">
                  <Award className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <span className="text-xs font-bold text-white max-w-[90px] truncate">{top3.username}</span>
              <span className="text-[10px] text-amber-400 font-black">{top3.stars} Stars</span>
            </div>
          )}
        </div>

        {/* LIST OF RANKS */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {leaderboard.map((item, idx) => (
            <div
              key={item.userId || idx}
              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-center font-black text-slate-400">
                  #{idx + 1}
                </span>
                <div>
                  <h4 className="font-bold text-white flex items-center gap-1.5">
                    {item.username}
                  </h4>
                  <span className="text-[10px] text-slate-500">Lvl {item.level}</span>
                </div>
              </div>

              <span className="font-black text-amber-400">{item.stars} Stars</span>
            </div>
          ))}

          {/* Player Rank Card */}
          <div className="p-3 rounded-2xl bg-purple-950/40 border border-purple-500/50 flex items-center justify-between text-xs mt-4">
            <div className="flex items-center gap-3">
              <span className="w-6 text-center font-black text-cyan-400">You</span>
              <div>
                <h4 className="font-bold text-white flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  {profile.username}
                </h4>
                <span className="text-[10px] text-purple-300">Lvl {profile.level}</span>
              </div>
            </div>

            <span className="font-black text-amber-400">{profile.stars} Stars</span>
          </div>
        </div>
      </div>
    </div>
  );
};
