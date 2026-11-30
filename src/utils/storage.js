// Safe localStorage persistence layer for ARCADEVERSE

const STORAGE_KEY = 'arcadeverse_state_v1';

export const DEFAULT_STATE = {
  profile: {
    username: 'CyberPlayer',
    avatar: '👾',
    xp: 0,
    totalGamesPlayed: 0,
    totalPlaytimeSec: 0,
    totalWins: 0,
    joinedAt: new Date().toISOString().slice(0, 10),
  },
  highScores: {},
  leaderboard: [],
  favorites: ['neon-snake', 'chess', 'game-2048'],
  recentlyPlayed: [],
  playedGames: [],
  achievements: [],
  dailyChallenges: {},
  settings: {
    soundEnabled: true,
    musicEnabled: false,
    sfxVolume: 0.65,
    musicVolume: 0.3,
    theme: 'neon-cyber',
    reducedMotion: false,
  },
};

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredCloneSafe(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredCloneSafe(DEFAULT_STATE),
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
      highScores: parsed.highScores || {},
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : DEFAULT_STATE.favorites,
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed) ? parsed.recentlyPlayed : [],
      playedGames: Array.isArray(parsed.playedGames) ? parsed.playedGames : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      dailyChallenges: parsed.dailyChallenges || {},
    };
  } catch {
    return structuredCloneSafe(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota or restricted storage errors
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return structuredCloneSafe(DEFAULT_STATE);
}

function structuredCloneSafe(obj) {
  return JSON.parse(JSON.stringify(obj));
}
