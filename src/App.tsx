import React, { useState, useEffect } from 'react';
import { GameMode, PlayerProfile, Achievement, ShopItem } from './types/game';
import { GAME_MODES } from './data/gameModes';
import { INITIAL_ACHIEVEMENTS } from './data/achievements';
import {
  loadPlayerProfile,
  savePlayerProfile,
  INITIAL_PLAYER_PROFILE,
  calculateXpForNextLevel,
  getRankTitleForLevel,
} from './utils/storage';
import { soundEngine } from './utils/soundEngine';

import { StarfieldBackground } from './components/StarfieldBackground';
import { HomeScreen } from './components/HomeScreen';
import { GameBoard } from './components/GameBoard';
import { GameModesModal } from './components/GameModesModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { GameOverModal } from './components/GameOverModal';
import { ProfileModal } from './components/ProfileModal';
import { AchievementsModal } from './components/AchievementsModal';
import { ShopModal } from './components/ShopModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { StatisticsModal } from './components/StatisticsModal';
import { DailyRewardsModal } from './components/DailyRewardsModal';
import { SettingsModal } from './components/SettingsModal';

import {
  auth,
  testFirestoreConnection,
  saveUserProfileToFirestore,
  loadUserProfileFromFirestore,
  updateLeaderboardInFirestore,
} from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(loadPlayerProfile);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);

  const [view, setView] = useState<'home' | 'playing' | 'level_select'>('home');
  const [activeModal, setActiveModal] = useState<
    | null
    | 'modes'
    | 'profile'
    | 'achievements'
    | 'leaderboard'
    | 'stats'
    | 'daily'
    | 'shop'
    | 'settings'
  >(null);

  const [selectedMode, setSelectedMode] = useState<GameMode>(
    GAME_MODES.find((m) => m.id === 'classic_mode') || GAME_MODES[0]
  );
  const [activeLevelIndex, setActiveLevelIndex] = useState<number>(0);

  const [showGameOver, setShowGameOver] = useState<boolean>(false);
  const [gameOverData, setGameOverData] = useState<{
    isWin: boolean;
    stars: number;
    moves: number;
    timeSeconds: number;
    rewardCoins: number;
    rewardXP: number;
  }>({
    isWin: true,
    stars: 3,
    moves: 5,
    timeSeconds: 12,
    rewardCoins: 50,
    rewardXP: 100,
  });

  // Test Firestore Connection on App Boot
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setAuthUser(currentUser);
      if (currentUser) {
        // Fetch Cloud Profile if available
        const cloudProfile = await loadUserProfileFromFirestore(currentUser.uid);
        if (cloudProfile) {
          setProfile((prev) => {
            const merged = { ...prev, ...cloudProfile };
            savePlayerProfile(merged);
            return merged;
          });
        } else {
          // Push initial profile to Firestore
          saveUserProfileToFirestore(currentUser.uid, profile);
          updateLeaderboardInFirestore(
            currentUser.uid,
            profile.username,
            profile.stars,
            profile.level,
            profile.avatarId
          );
        }
      }
    });
    return () => unsub();
  }, []);

  // Sync state to LocalStorage & Firestore
  useEffect(() => {
    savePlayerProfile(profile);
    if (authUser) {
      saveUserProfileToFirestore(authUser.uid, profile);
      updateLeaderboardInFirestore(
        authUser.uid,
        profile.username,
        profile.stars,
        profile.level,
        profile.avatarId
      );
    }
  }, [profile, authUser]);

  // Handle Win Level
  const handleWinLevel = (stars: number, moves: number, timeSeconds: number) => {
    const rewardCoins = 30 + stars * 20;
    const rewardXP = 50 + stars * 25;

    const currentModeProgress = profile.modeProgress[selectedMode.id] || {};
    const prevProgress = currentModeProgress[activeLevelIndex];

    const updatedModeProgress = {
      ...currentModeProgress,
      [activeLevelIndex]: {
        completed: true,
        stars: Math.max(prevProgress?.stars || 0, stars),
        bestTimeSeconds: prevProgress?.bestTimeSeconds
          ? Math.min(prevProgress.bestTimeSeconds, timeSeconds)
          : timeSeconds,
        bestMoves: prevProgress?.bestMoves
          ? Math.min(prevProgress.bestMoves, moves)
          : moves,
      },
    };

    // Calculate XP & Level Up
    let newXp = profile.xp + rewardXP;
    let newLevel = profile.level;
    let nextReq = calculateXpForNextLevel(newLevel);

    while (newXp >= nextReq) {
      newXp -= nextReq;
      newLevel += 1;
      nextReq = calculateXpForNextLevel(newLevel);
    }

    const updatedProfile: PlayerProfile = {
      ...profile,
      xp: newXp,
      level: newLevel,
      rankTitle: getRankTitleForLevel(newLevel),
      coins: profile.coins + rewardCoins,
      stars: profile.stars + stars,
      stats: {
        ...profile.stats,
        gamesPlayed: profile.stats.gamesPlayed + 1,
        gamesWon: profile.stats.gamesWon + 1,
        totalMoves: profile.stats.totalMoves + moves,
        totalStars: profile.stats.totalStars + stars,
      },
      modeProgress: {
        ...profile.modeProgress,
        [selectedMode.id]: updatedModeProgress,
      },
    };

    setProfile(updatedProfile);

    setGameOverData({
      isWin: true,
      stars,
      moves,
      timeSeconds,
      rewardCoins,
      rewardXP,
    });
    setShowGameOver(true);
  };

  // Powerup deduction
  const handleUsePowerup = (type: 'hints' | 'undos' | 'skips'): boolean => {
    if (type === 'hints') {
      if (profile.hintsRemaining > 0) {
        setProfile((prev) => ({ ...prev, hintsRemaining: prev.hintsRemaining - 1 }));
        return true;
      }
    } else if (type === 'undos') {
      if (profile.undosRemaining > 0) {
        setProfile((prev) => ({ ...prev, undosRemaining: prev.undosRemaining - 1 }));
        return true;
      }
    } else if (type === 'skips') {
      if (profile.skipsRemaining > 0) {
        setProfile((prev) => ({ ...prev, skipsRemaining: prev.skipsRemaining - 1 }));
        return true;
      }
    }
    return false;
  };

  // Buy Shop Item
  const handleBuyItem = (item: ShopItem) => {
    if (profile.coins < item.costCoins) return;

    let updated = { ...profile, coins: profile.coins - item.costCoins };

    if (item.id === 'hints_pack_3') updated.hintsRemaining += 3;
    else if (item.id === 'hints_pack_10') updated.hintsRemaining += 10;
    else if (item.id === 'undos_pack_5') updated.undosRemaining += 5;
    else if (item.id === 'skips_pack_2') updated.skipsRemaining += 2;
    else if (item.type === 'avatar') {
      if (!updated.unlockedAvatars.includes(item.id)) {
        updated.unlockedAvatars.push(item.id);
      }
    }

    setProfile(updated);
    soundEngine.playCoin();
  };

  // Claim Daily
  const handleClaimDaily = (day: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const rewardCoins = day * 100;

    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + rewardCoins,
      lastDailyClaim: todayStr,
      stats: { ...prev.stats, dailyStreak: prev.stats.dailyStreak + 1 },
    }));

    soundEngine.playWinFanfare();
  };

  // Claim Achievement
  const handleClaimAchievement = (achId: string) => {
    setAchievements((prev) =>
      prev.map((a) => (a.id === achId ? { ...a, claimed: true } : a))
    );
    const ach = achievements.find((a) => a.id === achId);
    if (ach) {
      setProfile((prev) => ({
        ...prev,
        coins: prev.coins + ach.rewardCoins,
        xp: prev.xp + ach.rewardXP,
        stars: prev.stars + ach.rewardStars,
      }));
      soundEngine.playCoin();
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0b0618] text-slate-100 font-['Plus_Jakarta_Sans',sans-serif] overflow-x-hidden select-none">
      {/* Dynamic Starfield Background Canvas */}
      <StarfieldBackground darkTheme={profile.darkTheme} />

      {/* HOME VIEW */}
      {view === 'home' && (
        <HomeScreen
          profile={profile}
          onOpenPlay={() => setView('playing')}
          onOpenLevelSelect={() => setActiveModal('modes')}
          onOpenModal={(modal) => setActiveModal(modal)}
        />
      )}

      {/* GAME BOARD PLAYING VIEW */}
      {view === 'playing' && (
        <GameBoard
          mode={selectedMode}
          levelIndex={activeLevelIndex}
          profile={profile}
          onBack={() => setView('home')}
          onWinLevel={handleWinLevel}
          onUsePowerup={handleUsePowerup}
        />
      )}

      {/* OVERLAY MODALS */}
      {activeModal === 'modes' && (
        <GameModesModal
          profile={profile}
          onClose={() => setActiveModal(null)}
          onSelectMode={(mode) => {
            setSelectedMode(mode);
            setActiveLevelIndex(0);
            setView('playing');
          }}
          onUnlockMode={(mode) => {
            if (profile.coins >= mode.unlockPriceCoins) {
              setProfile((prev) => ({
                ...prev,
                coins: prev.coins - mode.unlockPriceCoins,
                unlockedModes: [...prev.unlockedModes, mode.id],
              }));
              soundEngine.playCoin();
            }
          }}
        />
      )}

      {activeModal === 'profile' && (
        <ProfileModal
          profile={profile}
          onClose={() => setActiveModal(null)}
          onUpdateUsername={(name) => setProfile((p) => ({ ...p, username: name }))}
          onSelectAvatar={(avId) => setProfile((p) => ({ ...p, avatarId: avId }))}
        />
      )}

      {activeModal === 'achievements' && (
        <AchievementsModal
          achievements={achievements}
          onClose={() => setActiveModal(null)}
          onClaimReward={handleClaimAchievement}
        />
      )}

      {activeModal === 'shop' && (
        <ShopModal
          profile={profile}
          onClose={() => setActiveModal(null)}
          onBuyItem={handleBuyItem}
        />
      )}

      {activeModal === 'leaderboard' && (
        <LeaderboardModal
          profile={profile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'stats' && (
        <StatisticsModal
          profile={profile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'daily' && (
        <DailyRewardsModal
          profile={profile}
          onClose={() => setActiveModal(null)}
          onClaimDaily={handleClaimDaily}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          profile={profile}
          onClose={() => setActiveModal(null)}
          onUpdateSettings={(sfx, bgm, dark) =>
            setProfile((p) => ({ ...p, sfxVolume: sfx, bgmVolume: bgm, darkTheme: dark }))
          }
          onResetProgress={() => {
            setProfile(INITIAL_PLAYER_PROFILE);
            savePlayerProfile(INITIAL_PLAYER_PROFILE);
          }}
        />
      )}

      {/* GAME OVER WIN / LOSE MODAL */}
      {showGameOver && (
        <GameOverModal
          isWin={gameOverData.isWin}
          starsEarned={gameOverData.stars}
          movesUsed={gameOverData.moves}
          timeSeconds={gameOverData.timeSeconds}
          rewardCoins={gameOverData.rewardCoins}
          rewardXP={gameOverData.rewardXP}
          onNextLevel={() => {
            setShowGameOver(false);
            setActiveLevelIndex((prev) => prev + 1);
          }}
          onReplay={() => {
            setShowGameOver(false);
          }}
          onHome={() => {
            setShowGameOver(false);
            setView('home');
          }}
        />
      )}
    </div>
  );
}
