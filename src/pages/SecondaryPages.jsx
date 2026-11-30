import React, { useState, useMemo } from 'react';
import { useArcade } from '../context/ArcadeContext';
import {
  GAMES,
  GAME_BY_ID,
  CATEGORIES,
  ACHIEVEMENTS,
  AVATARS,
  getTodayKey,
  getDailyChallenge,
  getDailyFeaturedGame,
} from '../data/games';
import { GameCard } from '../components/GameCard';

export function CategoriesPage({ onPlay }) {
  return (
    <div>
      <h1 className="section-title" style={{ marginBottom: 20 }}>
        <span className="section-title-dot" /> Game Categories
      </h1>
      {CATEGORIES.map((cat) => {
        const list = GAMES.filter((g) => g.category === cat.id);
        return (
          <section key={cat.id} className="section-block">
            <div className="section-header">
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: cat.accent }}>{cat.name}</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{cat.description}</p>
              </div>
              <span className="nav-badge">{list.length} games</span>
            </div>
            <div className="game-grid">
              {list.map((g) => (
                <GameCard key={g.id} game={g} onPlay={onPlay} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function DailyChallengesPage({ onPlay }) {
  const { state } = useArcade();
  const todayKey = getTodayKey();
  const todayChallenge = getDailyChallenge(todayKey);
  const featured = getDailyFeaturedGame(todayKey);
  const progress = state.dailyChallenges[todayKey] || { bestScore: 0, completed: false };
  const pct = Math.min(100, Math.round((progress.bestScore / todayChallenge.targetScore) * 100));

  const upcoming = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return getDailyChallenge(key);
  });

  const completedCount = Object.values(state.dailyChallenges).filter((c) => c.completed).length;

  return (
    <div>
      <h1 className="section-title" style={{ marginBottom: 18 }}>
        <span className="section-title-dot" /> Daily Challenges
      </h1>

      <div className="challenge-banner" style={{ marginBottom: 22 }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--neon-pink)', marginBottom: 6 }}>
            ACTIVE CHALLENGE • {todayKey} • REWARD +{todayChallenge.rewardXp} XP
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 900, marginBottom: 8 }}>{todayChallenge.gameTitle}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>{todayChallenge.description}</p>
          <div className="progress-bar-track" style={{ maxWidth: 420, marginBottom: 6 }}>
            <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: progress.completed ? 'var(--neon-green)' : 'var(--neon-cyan)' }}>
            {progress.completed ? '✓ Challenge Completed!' : `${progress.bestScore} / ${todayChallenge.targetScore} (${pct}%)`}
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => onPlay(todayChallenge.gameId)}>
          Play {todayChallenge.gameTitle}
        </button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="stat-card">
          <span className="stat-label">Featured Game Today</span>
          <span className="stat-value" style={{ fontSize: '1.1rem' }}>{featured.title}</span>
          <button className="btn btn-secondary btn-sm" style={{ marginTop: 8, width: 'fit-content' }} onClick={() => onPlay(featured.id)}>
            Play Featured
          </button>
        </div>
        <div className="stat-card">
          <span className="stat-label">Challenges Completed</span>
          <span className="stat-value">{completedCount}</span>
          <span className="stat-sub">Date-based local rotation</span>
        </div>
      </div>

      <div className="panel-card">
        <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>Upcoming Daily Rotation</h3>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Game</th>
                <th>Target Score</th>
                <th>XP Reward</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.map((c) => (
                <tr key={c.dateKey}>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{c.dateKey}</td>
                  <td style={{ fontWeight: 700 }}>{c.gameTitle}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-cyan)' }}>{c.targetScore} pts</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-purple)' }}>+{c.rewardXp} XP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function LeaderboardsPage({ onPlay }) {
  const { state } = useArcade();
  const [filterGame, setFilterGame] = useState('all');
  const [sortBy, setSortBy] = useState('score');

  const highScoreRows = useMemo(() => {
    return GAMES.map((g) => ({
      game: g,
      best: state.highScores[g.id] || 0,
    }))
      .filter((r) => filterGame === 'all' || r.game.id === filterGame)
      .sort((a, b) => (sortBy === 'score' ? b.best - a.best : a.game.title.localeCompare(b.game.title)));
  }, [state.highScores, filterGame, sortBy]);

  const recentRuns = useMemo(() => {
    const list = state.leaderboard.filter((e) => filterGame === 'all' || e.gameId === filterGame);
    return sortBy === 'score' ? [...list].sort((a, b) => b.score - a.score) : list;
  }, [state.leaderboard, filterGame, sortBy]);

  return (
    <div>
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <h1 className="section-title">
            <span className="section-title-dot" /> Local Leaderboards & Records
          </h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            All scores below are stored locally in your browser (local records, not global online rankings).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select
            aria-label="Filter by game"
            value={filterGame}
            onChange={(e) => setFilterGame(e.target.value)}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '7px 10px', fontSize: '0.84rem' }}
          >
            <option value="all">All 21 Games</option>
            {GAMES.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
          <select
            aria-label="Sort leaderboard"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '7px 10px', fontSize: '0.84rem' }}
          >
            <option value="score">Sort: Highest Score</option>
            <option value="recent">Sort: Most Recent / A–Z</option>
          </select>
        </div>
      </div>

      <div className="panel-card">
        <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>Local Best Score by Game</h3>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Game</th>
                <th>Category</th>
                <th>Local Best</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {highScoreRows.map(({ game, best }) => (
                <tr key={game.id}>
                  <td style={{ fontWeight: 700 }}>{game.title}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{game.categoryLabel}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: best > 0 ? 'var(--neon-cyan)' : 'var(--text-muted)', fontWeight: 800 }}>
                    {best} {game.scoreUnit}
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => onPlay(game.id)}>Play</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel-card">
        <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>Recent Local Records ({recentRuns.length})</h3>
        {recentRuns.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Complete any game session to log your first local leaderboard record.
          </p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Player</th>
                  <th>Game</th>
                  <th>Score</th>
                  <th>Outcome</th>
                  <th>Recorded</th>
                </tr>
              </thead>
              <tbody>
                {recentRuns.slice(0, 25).map((r) => (
                  <tr key={r.id}>
                    <td>{r.avatar} {r.player}</td>
                    <td style={{ fontWeight: 700 }}>{r.gameTitle}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-cyan)', fontWeight: 800 }}>{r.score}</td>
                    <td style={{ color: r.won ? 'var(--neon-green)' : 'var(--text-secondary)' }}>{r.won ? 'Victory' : 'Completed'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {new Date(r.date).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function AchievementsPage() {
  const { state } = useArcade();
  const unlockedCount = state.achievements.length;
  const pct = Math.round((unlockedCount / ACHIEVEMENTS.length) * 100);

  return (
    <div>
      <div className="section-header">
        <h1 className="section-title">
          <span className="section-title-dot" /> Achievements ({unlockedCount}/{ACHIEVEMENTS.length})
        </h1>
        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-cyan)', fontWeight: 700 }}>{pct}% Unlocked</span>
      </div>

      <div className="progress-bar-track" style={{ marginBottom: 22 }}>
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="achievements-grid">
        {ACHIEVEMENTS.map((ach) => {
          const isUnlocked = state.achievements.includes(ach.id);
          return (
            <div key={ach.id} className={`achievement-card ${isUnlocked ? 'unlocked' : ''}`}>
              <div className="achievement-icon">{ach.icon}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  {ach.title}
                  {isUnlocked && <span style={{ fontSize: '0.7rem', color: 'var(--neon-green)', fontFamily: 'var(--font-mono)' }}>UNLOCKED</span>}
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>{ach.description}</p>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--neon-purple)', marginTop: 6 }}>
                  +{ach.xp} XP
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProfilePage({ onPlay }) {
  const { state, updateProfile } = useArcade();
  const [nameInput, setNameInput] = useState(state.profile.username);

  const favGames = state.favorites.map((id) => GAME_BY_ID[id]).filter(Boolean);
  const recentGames = state.recentlyPlayed.map((id) => GAME_BY_ID[id]).filter(Boolean);

  const saveName = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 22) || 'CyberPlayer';
    setNameInput(cleaned);
    updateProfile({ username: cleaned });
  };

  return (
    <div>
      <h1 className="section-title" style={{ marginBottom: 18 }}>
        <span className="section-title-dot" /> My Local Profile
      </h1>

      <div className="panel-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', marginBottom: 18 }}>
          <div className="avatar-circle" style={{ width: 68, height: 68, fontSize: '2.1rem' }}>
            {state.profile.avatar}
          </div>
          <form onSubmit={saveName} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              aria-label="Username"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={22}
              style={{
                background: 'var(--bg-navy)',
                border: '1px solid var(--border-glow)',
                borderRadius: 10,
                padding: '9px 14px',
                fontSize: '0.96rem',
                fontWeight: 700,
              }}
            />
            <button type="submit" className="btn btn-primary btn-sm">Save Username</button>
          </form>
        </div>

        <div style={{ marginBottom: 8, fontSize: '0.82rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
          CHOOSE AVATAR
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {AVATARS.map((av) => (
            <button
              key={av}
              onClick={() => updateProfile({ avatar: av })}
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                fontSize: '1.4rem',
                background: state.profile.avatar === av ? 'rgba(0,240,255,0.22)' : 'rgba(255,255,255,0.04)',
                border: `2px solid ${state.profile.avatar === av ? 'var(--neon-cyan)' : 'var(--border-subtle)'}`,
              }}
            >
              {av}
            </button>
          ))}
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total XP</span>
          <span className="stat-value">{state.profile.xp}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Games Played</span>
          <span className="stat-value">{state.profile.totalGamesPlayed}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Victories</span>
          <span className="stat-value">{state.profile.totalWins}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Achievements</span>
          <span className="stat-value">{state.achievements.length}/{ACHIEVEMENTS.length}</span>
        </div>
      </div>

      <section className="section-block">
        <h2 className="section-title" style={{ marginBottom: 14 }}>
          <span className="section-title-dot" /> Favorite Games ({favGames.length})
        </h2>
        {favGames.length === 0 ? (
          <div className="panel-card" style={{ color: 'var(--text-secondary)' }}>Click the heart icon on any game card to favorite it.</div>
        ) : (
          <div className="game-grid">
            {favGames.map((g) => <GameCard key={g.id} game={g} onPlay={onPlay} />)}
          </div>
        )}
      </section>

      {recentGames.length > 0 && (
        <section className="section-block">
          <h2 className="section-title" style={{ marginBottom: 14 }}>
            <span className="section-title-dot" /> Recently Played
          </h2>
          <div className="game-grid">
            {recentGames.map((g) => <GameCard key={g.id} game={g} onPlay={onPlay} />)}
          </div>
        </section>
      )}
    </div>
  );
}

export function SettingsPage() {
  const { state, updateSettings, resetProgress } = useArcade();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { settings } = state;

  const themes = [
    { id: 'neon-cyber', label: 'Neon Cyber (Default)' },
    { id: 'midnight-synth', label: 'Midnight Synthwave' },
    { id: 'cyber-matrix', label: 'Emerald Matrix' },
    { id: 'obsidian-gold', label: 'Obsidian Gold' },
  ];

  return (
    <div>
      <h1 className="section-title" style={{ marginBottom: 18 }}>
        <span className="section-title-dot" /> Settings
      </h1>

      <div className="panel-card">
        <h3 style={{ marginBottom: 10 }}>Audio & Synthesizer</h3>
        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 700 }}>Sound Effects (SFX)</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Synthesized retro arcade sound effects via Web Audio API.</div>
          </div>
          <button
            className={`toggle-switch ${settings.soundEnabled ? 'on' : ''}`}
            aria-label="Toggle sound effects"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 700 }}>SFX Volume ({Math.round(settings.sfxVolume * 100)}%)</div>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.sfxVolume}
            onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
          />
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 700 }}>Synthwave Background Music</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Original procedural retro bassline and arpeggio loop.</div>
          </div>
          <button
            className={`toggle-switch ${settings.musicEnabled ? 'on' : ''}`}
            aria-label="Toggle background music"
            onClick={() => updateSettings({ musicEnabled: !settings.musicEnabled })}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 700 }}>Music Volume ({Math.round(settings.musicVolume * 100)}%)</div>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.musicVolume}
            onChange={(e) => updateSettings({ musicVolume: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="panel-card">
        <h3 style={{ marginBottom: 10 }}>Appearance & Accessibility</h3>
        <div className="setting-row" style={{ flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 700 }}>Neon Visual Theme</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Switch color accents across the entire arcade.</div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {themes.map((t) => (
              <button
                key={t.id}
                className={`chip ${settings.theme === t.id ? 'active' : ''}`}
                onClick={() => updateSettings({ theme: t.id })}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 700 }}>Reduced Animation</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Minimizes UI transitions and hover motion effects.</div>
          </div>
          <button
            className={`toggle-switch ${settings.reducedMotion ? 'on' : ''}`}
            aria-label="Toggle reduced animation"
            onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
          >
            <span className="toggle-knob" />
          </button>
        </div>
      </div>

      <div className="panel-card" style={{ borderColor: 'rgba(239,68,68,0.35)' }}>
        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 700, color: '#fca5a5' }}>Reset Local Progress</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Permanently erase local high scores, leaderboard history, achievements, and profile stats.
            </div>
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => setConfirmOpen(true)}>
            Reset All Data
          </button>
        </div>
      </div>

      {confirmOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 style={{ marginBottom: 10, color: '#fca5a5' }}>Confirm Local Reset</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
              This will clear all local high scores, achievements, daily challenge progress, and custom profile data stored in this browser. This cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  resetProgress();
                  setConfirmOpen(false);
                }}
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
