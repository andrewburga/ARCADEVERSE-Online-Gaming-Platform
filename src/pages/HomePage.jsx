import React from 'react';
import { useArcade } from '../context/ArcadeContext';
import {
  GAMES,
  GAME_BY_ID,
  CATEGORIES,
  ACHIEVEMENTS,
  getTodayKey,
  getDailyFeaturedGame,
  getDailyChallenge,
} from '../data/games';
import { GameCard } from '../components/GameCard';
import { GameArtwork } from '../components/GameArtwork';
import { Icon } from '../components/Icons';

function formatPlaytime(sec) {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function HomePage({ onPlay, onNavigate, onSelectCategory }) {
  const { state } = useArcade();
  const todayKey = getTodayKey();
  const featured = getDailyFeaturedGame(todayKey);
  const daily = getDailyChallenge(todayKey);
  const dailyProgress = state.dailyChallenges[todayKey] || { bestScore: 0, completed: false };
  const pct = Math.min(100, Math.round((dailyProgress.bestScore / daily.targetScore) * 100));

  const recentGames = state.recentlyPlayed.map((id) => GAME_BY_ID[id]).filter(Boolean);
  const popularGames = GAMES.filter((g) => g.popular);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-banner">
        <div>
          <div className="hero-tag">
            <span>21 PLAYABLE GAMES • 100% BROWSER • ZERO DOWNLOADS</span>
          </div>
          <h1 className="hero-title">
            Enter <span>ARCADEVERSE</span>
          </h1>
          <p className="hero-desc">
            Jump straight into retro-futuristic arcade classics, tactical board games, rhythm tracks, and brain-teasing puzzles—all running smoothly offline with local high scores, achievements, and daily challenges.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => onPlay(featured.id)}>
              <Icon name="play" size={16} /> Play Now
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('all-games')}>
              Browse All 21 Games
            </button>
          </div>
        </div>

        <div className="hero-featured-card">
          <div className="featured-label">
            <span>★ Featured Game of the Day</span>
            <span>{todayKey}</span>
          </div>
          <div className="game-card-art" style={{ borderRadius: 10 }} onClick={() => onPlay(featured.id)}>
            <GameArtwork gameId={featured.id} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{featured.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{featured.categoryLabel}</div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => onPlay(featured.id)}>
              Launch →
            </button>
          </div>
        </div>
      </section>

      {/* Player Statistics */}
      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Player Level</span>
          <span className="stat-value">Lv.{1 + Math.floor(state.profile.xp / 250)}</span>
          <span className="stat-sub">{state.profile.xp} XP earned</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Sessions Played</span>
          <span className="stat-value">{state.profile.totalGamesPlayed}</span>
          <span className="stat-sub">{state.playedGames.length} / {GAMES.length} games tried</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Playtime</span>
          <span className="stat-value">{formatPlaytime(state.profile.totalPlaytimeSec)}</span>
          <span className="stat-sub">{state.profile.totalWins} victories</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Achievements</span>
          <span className="stat-value">{state.achievements.length}/{ACHIEVEMENTS.length}</span>
          <span className="stat-sub">Local profile synced</span>
        </div>
      </section>

      {/* Daily Challenge */}
      <section className="section-block">
        <div className="challenge-banner">
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--neon-pink)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 4 }}>
              🔥 Daily Challenge • {todayKey} • +{daily.rewardXp} XP
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 6 }}>
              {daily.gameTitle}: {daily.description}
            </div>
            <div className="progress-bar-track" style={{ maxWidth: 380, marginBottom: 6 }}>
              <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              {dailyProgress.completed
                ? '✓ Completed today!'
                : `Progress: ${dailyProgress.bestScore} / ${daily.targetScore} (${pct}%)`}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" onClick={() => onPlay(daily.gameId)}>
              Play Challenge
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('daily')}>
              View Schedule
            </button>
          </div>
        </div>
      </section>

      {/* Recently Played */}
      {recentGames.length > 0 && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title"><span className="section-title-dot" /> Recently Played</h2>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('profile')}>View History</button>
          </div>
          <div className="game-grid">
            {recentGames.slice(0, 4).map((g) => (
              <GameCard key={g.id} game={g} onPlay={onPlay} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Games */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title"><span className="section-title-dot" /> Popular Games</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('all-games')}>See All 21 →</button>
        </div>
        <div className="game-grid">
          {popularGames.map((g) => (
            <GameCard key={g.id} game={g} onPlay={onPlay} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title"><span className="section-title-dot" /> Browse by Category</h2>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((cat) => {
            const count = GAMES.filter((g) => g.category === cat.id).length;
            return (
              <button key={cat.id} className="category-card" onClick={() => onSelectCategory(cat.id)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 800, fontSize: '1.02rem', color: cat.accent }}>{cat.name}</span>
                  <span className="nav-badge">{count}</span>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  {cat.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
