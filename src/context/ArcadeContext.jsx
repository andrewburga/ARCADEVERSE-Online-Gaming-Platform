import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { loadState, saveState, clearState } from '../utils/storage';
import { arcadeAudio } from '../utils/audio';
import { ACHIEVEMENTS, GAME_BY_ID, getDailyChallenge, getTodayKey } from '../data/games';

const ArcadeContext = createContext(null);

export function ArcadeProvider({ children }) {
  const [state, setState] = useState(() => loadState());
  const [toasts, setToasts] = useState([]);
  const toastIdRef = useRef(1);

  const pushToast = useCallback((title, message, icon = '✨') => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-3), { id, title, message, icon }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  // Persist state on change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply theme, reduced motion, and audio config
  useEffect(() => {
    const { theme, reducedMotion, soundEnabled, musicEnabled, sfxVolume, musicVolume } = state.settings;
    document.documentElement.setAttribute('data-theme', theme || 'neon-cyber');
    document.body.classList.toggle('reduced-motion', Boolean(reducedMotion));
    arcadeAudio.configure({ soundEnabled, musicEnabled, sfxVolume, musicVolume });
  }, [state.settings]);

  // Helper to evaluate and unlock achievements cleanly
  const checkAndUnlockAchievements = useCallback((nextState, meta = {}) => {
    const unlocked = new Set(nextState.achievements);
    const newlyUnlocked = [];

    const grant = (id) => {
      if (!unlocked.has(id)) {
        unlocked.add(id);
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) {
          newlyUnlocked.push(def);
          nextState.profile.xp += def.xp;
        }
      }
    };

    if (meta.won || nextState.profile.totalWins >= 1) grant('first-victory');
    if (nextState.playedGames.length >= 5) grant('arcade-explorer');
    if (nextState.playedGames.length >= 12) grant('grand-voyager');
    if (meta.perfectMemory) grant('perfect-memory');
    if (meta.won && ['sudoku', 'nonogram', 'chess', 'word-detective'].includes(meta.gameId)) {
      grant('puzzle-master');
    }
    if (meta.gameId === 'reaction-rush' && typeof meta.avgMs === 'number' && meta.avgMs > 0 && meta.avgMs < 260) {
      grant('speed-demon');
    }
    if (typeof meta.score === 'number' && meta.score >= 1000) {
      grant('high-score-champion');
    }
    if (meta.dailyCompleted) grant('daily-challenger');
    if (nextState.profile.totalGamesPlayed >= 15) grant('veteran-gamer');
    if (nextState.favorites.length >= 5) grant('curator');

    nextState.achievements = Array.from(unlocked);
    return newlyUnlocked;
  }, []);

  const recordGameStart = useCallback((gameId) => {
    setState((prev) => {
      const recent = [gameId, ...prev.recentlyPlayed.filter((id) => id !== gameId)].slice(0, 8);
      const played = prev.playedGames.includes(gameId) ? prev.playedGames : [...prev.playedGames, gameId];
      const next = {
        ...prev,
        recentlyPlayed: recent,
        playedGames: played,
        profile: {
          ...prev.profile,
          totalGamesPlayed: prev.profile.totalGamesPlayed + 1,
        },
      };
      const unlocked = checkAndUnlockAchievements(next, { gameId });
      if (unlocked.length) {
        unlocked.forEach((a) => {
          arcadeAudio.playPowerup();
          pushToast('Achievement Unlocked!', `${a.title} (+${a.xp} XP)`, a.icon);
        });
      }
      return next;
    });
  }, [checkAndUnlockAchievements, pushToast]);

  const addPlaytime = useCallback((seconds) => {
    if (!seconds || seconds <= 0) return;
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        totalPlaytimeSec: prev.profile.totalPlaytimeSec + seconds,
      },
    }));
  }, []);

  const recordGameResult = useCallback((gameId, score, options = {}) => {
    const numericScore = Math.max(0, Math.round(Number(score) || 0));
    const { won = false, perfectMemory = false, avgMs = null } = options;
    const game = GAME_BY_ID[gameId];
    const todayKey = getTodayKey();
    const daily = getDailyChallenge(todayKey);

    setState((prev) => {
      const prevBest = prev.highScores[gameId] || 0;
      const isNewHigh = numericScore > prevBest;
      const highScores = isNewHigh ? { ...prev.highScores, [gameId]: numericScore } : prev.highScores;

      const entry = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        gameId,
        gameTitle: game ? game.title : gameId,
        category: game ? game.categoryLabel : 'Arcade',
        player: prev.profile.username,
        avatar: prev.profile.avatar,
        score: numericScore,
        won,
        date: new Date().toISOString(),
      };

      const leaderboard = [entry, ...prev.leaderboard].slice(0, 120);
      const earnedXp = Math.min(120, Math.max(15, Math.floor(numericScore / 20))) + (won ? 35 : 0);

      let dailyChallenges = prev.dailyChallenges;
      let dailyCompletedNow = false;
      if (daily.gameId === gameId) {
        const curDaily = prev.dailyChallenges[todayKey] || { bestScore: 0, completed: false };
        const newDailyBest = Math.max(curDaily.bestScore, numericScore);
        const nowDone = curDaily.completed || newDailyBest >= daily.targetScore;
        if (nowDone && !curDaily.completed) {
          dailyCompletedNow = true;
        }
        dailyChallenges = {
          ...prev.dailyChallenges,
          [todayKey]: {
            bestScore: newDailyBest,
            completed: nowDone,
            completedAt: nowDone ? curDaily.completedAt || new Date().toISOString() : null,
          },
        };
      }

      const next = {
        ...prev,
        highScores,
        leaderboard,
        dailyChallenges,
        profile: {
          ...prev.profile,
          xp: prev.profile.xp + earnedXp + (dailyCompletedNow ? daily.rewardXp : 0),
          totalWins: prev.profile.totalWins + (won ? 1 : 0),
        },
      };

      const unlocked = checkAndUnlockAchievements(next, {
        gameId,
        score: numericScore,
        won,
        perfectMemory,
        avgMs,
        dailyCompleted: dailyCompletedNow,
      });

      if (dailyCompletedNow) {
        arcadeAudio.playWin();
        pushToast('Daily Challenge Complete!', `+${daily.rewardXp} XP earned in ${daily.gameTitle}`, '🔥');
      }
      if (isNewHigh && numericScore > 0) {
        pushToast('New Local High Score!', `${game?.title || gameId}: ${numericScore} pts`, '⭐');
      }
      unlocked.forEach((a) => {
        arcadeAudio.playPowerup();
        pushToast('Achievement Unlocked!', `${a.title} (+${a.xp} XP)`, a.icon);
      });

      return next;
    });
  }, [checkAndUnlockAchievements, pushToast]);

  const toggleFavorite = useCallback((gameId) => {
    arcadeAudio.playClick();
    setState((prev) => {
      const exists = prev.favorites.includes(gameId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== gameId)
        : [...prev.favorites, gameId];
      const next = { ...prev, favorites };
      const unlocked = checkAndUnlockAchievements(next, {});
      unlocked.forEach((a) => {
        arcadeAudio.playPowerup();
        pushToast('Achievement Unlocked!', `${a.title} (+${a.xp} XP)`, a.icon);
      });
      return next;
    });
  }, [checkAndUnlockAchievements, pushToast]);

  const updateProfile = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
    pushToast('Profile Updated', 'Your local arcade profile has been saved.', '💾');
  }, [pushToast]);

  const updateSettings = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = clearState();
    setState(fresh);
    pushToast('Progress Reset', 'All local scores, profile stats, and achievements were cleared.', '🔄');
  }, [pushToast]);

  return (
    <ArcadeContext.Provider
      value={{
        state,
        toasts,
        pushToast,
        recordGameStart,
        recordGameResult,
        addPlaytime,
        toggleFavorite,
        updateProfile,
        updateSettings,
        resetProgress,
      }}
    >
      {children}
    </ArcadeContext.Provider>
  );
}

export function useArcade() {
  const ctx = useContext(ArcadeContext);
  if (!ctx) throw new Error('useArcade must be used within ArcadeProvider');
  return ctx;
}
