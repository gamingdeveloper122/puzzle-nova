import React, { useEffect, useState } from 'react';
import { PlayerProfile } from '../types/game';
import { calculateXpForNextLevel, getRankTitleForLevel } from '../utils/storage';
import { X, Sparkles, Edit2, Check, User, Cloud, LogIn, LogOut, CheckCircle2 } from 'lucide-react';
import { auth, loginWithGoogle, logoutUser } from '../lib/firebase';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';

interface ProfileModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onUpdateUsername: (name: string) => void;
  onSelectAvatar: (avatarId: string) => void;
}

const AVATAR_OPTIONS = [
  { id: 'avatar_starlight', name: 'Starlight Core', icon: 'Sparkles', color: 'from-cyan-500 to-blue-600' },
  { id: 'avatar_nebula', name: 'Nebula Pulse', icon: 'Sun', color: 'from-purple-500 to-pink-600' },
  { id: 'avatar_pulsar', name: 'Pulsar Beam', icon: 'Zap', color: 'from-amber-400 to-orange-500' },
  { id: 'avatar_supernova', name: 'Supernova Burst', icon: 'Crown', color: 'from-emerald-400 to-teal-600' },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onClose,
  onUpdateUsername,
  onSelectAvatar,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(profile.username);
  const [user, setUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsub();
  }, []);

  const nextXp = calculateXpForNextLevel(profile.level);
  const xpPercent = Math.min(100, Math.floor((profile.xp / nextXp) * 100));

  const handleSaveName = () => {
    if (tempName.trim()) {
      onUpdateUsername(tempName.trim());
      setIsEditing(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error('Login error:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await logoutUser();
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-md max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-y-auto text-slate-100 p-5">
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
              PLAYER PROFILE
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PROFILE HEADER CARD */}
        <div className="flex flex-col items-center my-4 text-center">
          <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-tr from-purple-600 via-cyan-500 to-amber-400 p-[3px] shadow-[0_0_25px_rgba(168,85,247,0.5)] mb-3">
            <div className="w-full h-full rounded-[21px] bg-slate-950 flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-cyan-300 animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-lg bg-purple-600 text-xs font-black text-white border border-slate-950">
              Lvl {profile.level}
            </div>
          </div>

          {/* Edit Name Input */}
          {isEditing ? (
            <div className="flex items-center gap-2 my-1">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="px-3 py-1 rounded-xl bg-slate-950 border border-cyan-500 text-sm font-bold text-white text-center focus:outline-none"
              />
              <button
                onClick={handleSaveName}
                className="p-1.5 rounded-xl bg-cyan-500 text-slate-950 hover:bg-cyan-400"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 my-1">
              <h3 className="text-lg font-bold text-white">{profile.username}</h3>
              <button
                onClick={() => setIsEditing(true)}
                className="text-slate-400 hover:text-cyan-400"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
          )}

          <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
            {getRankTitleForLevel(profile.level)}
          </span>
        </div>

        {/* XP PROGRESS BAR */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 mb-4">
          <div className="flex justify-between items-center text-xs font-bold mb-1.5">
            <span className="text-slate-400">Level {profile.level} Progress</span>
            <span className="text-cyan-400">{profile.xp} / {nextXp} XP</span>
          </div>
          <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-purple-500 to-amber-400 rounded-full transition-all duration-500"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </div>

        {/* FIREBASE CLOUD SAVE & AUTH SECTION */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-cyan-500/30 mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-black uppercase text-cyan-200 tracking-wider">
                Firebase Cloud Save
              </h4>
            </div>
            {user ? (
              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" />
                Synced
              </span>
            ) : (
              <span className="text-[10px] text-slate-400">Guest Mode</span>
            )}
          </div>

          {user ? (
            <div className="flex items-center justify-between gap-2 mt-2">
              <div className="text-xs truncate">
                <p className="font-bold text-white truncate">{user.displayName || 'Galactic User'}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.email || 'Cloud Account Active'}</p>
              </div>
              <button
                onClick={handleSignOut}
                disabled={authLoading}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-colors disabled:opacity-50 shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 mt-2">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Connect your Google account to automatically back up your galactic progress and sync stars to global leaderboards.
              </p>
              <button
                onClick={handleGoogleLogin}
                disabled={authLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-98 disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                <span>{authLoading ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          )}
        </div>

        {/* AVATAR SELECTOR */}
        <div>
          <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-2.5">
            Select Cosmic Avatar
          </h4>
          <div className="grid grid-cols-4 gap-2">
            {AVATAR_OPTIONS.map((av) => (
              <button
                key={av.id}
                onClick={() => onSelectAvatar(av.id)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border transition-all ${
                  profile.avatarId === av.id
                    ? 'bg-slate-950 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${av.color} flex items-center justify-center text-white mb-1`}>
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-[9px] font-bold text-slate-300 truncate w-full text-center">
                  {av.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
