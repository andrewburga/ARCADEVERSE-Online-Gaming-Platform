import React, { useEffect } from 'react';
import { useArcade } from '../context/ArcadeContext';
import { GAME_BY_ID } from '../data/games';
import { Icon } from './Icons';

export function GameShell({
  gameId,
  score = 0,
  extraHud = [],
  difficulty,
  onDifficultyChange,
  difficulties = ['Easy', 'Medium', 'Hard'],
  paused = false,
  onTogglePause,
  onRestart,
  onBack,
  status = 'playing', // 'idle' | 'playing' | 'paused' | 'gameover' | 'victory'
  statusTitle,
  statusMessage,
  onStart,
  children,
}) {
  const { state, toggleFavorite, recordGameStart, addPlaytime } = useArcade();
  const game = GAME_BY_ID[gameId];
  const highScore = state.highScores[gameId] || 0;
  const isFav = state.favorites.includes(gameId);

  // Track game start once on mount and accumulate playtime every 5 seconds
  useEffect(() => {
    recordGameStart(gameId);
    const interval = setInterval(() => {
      addPlaytime(5);
    }, 5000);
    return () => clearInterval(interval);
  }, [gameId, recordGameStart, addPlaytime]);

  return (
    <div className="game-screen">
      <div className="game-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-secondary btn-sm" onClick={onBack} aria-label="Back to arcade">
            <Icon name="back" size={16} /> Back
          </button>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{game?.title}</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--neon-cyan)', fontFamily: 'var(--font-mono)' }}>
              {game?.categoryLabel}
            </div>
          </div>
        </div>

        <div className="game-hud-stats">
          <div className="hud-pill">
            <span className="hud-pill-label">Score</span>
            <span className="hud-pill-val" data-testid="hud-score">{score}</span>
          </div>
          <div className="hud-pill">
            <span className="hud-pill-label">High Score</span>
            <span className="hud-pill-val" style={{ color: 'var(--neon-purple)' }}>{Math.max(highScore, score)}</span>
          </div>
          {extraHud.map((item) => (
            <div className="hud-pill" key={item.label}>
              <span className="hud-pill-label">{item.label}</span>
              <span className="hud-pill-val" style={{ color: item.color || 'var(--text-primary)' }}>
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {difficulty && onDifficultyChange && (
            <select
              aria-label="Difficulty"
              value={difficulty}
              onChange={(e) => onDifficultyChange(e.target.value)}
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              {difficulties.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          )}
          {onTogglePause && (
            <button className="btn btn-secondary btn-sm" onClick={onTogglePause}>
              <Icon name={paused ? 'play' : 'pause'} size={15} /> {paused ? 'Resume' : 'Pause'}
            </button>
          )}
          {onRestart && (
            <button className="btn btn-secondary btn-sm" onClick={onRestart}>
              <Icon name="restart" size={15} /> Restart
            </button>
          )}
          <button
            className={`btn btn-secondary btn-sm`}
            onClick={() => toggleFavorite(gameId)}
            aria-label="Toggle favorite"
            style={{ color: isFav ? 'var(--neon-pink)' : undefined }}
          >
            <Icon name={isFav ? 'heart-filled' : 'heart'} size={15} />
          </button>
        </div>
      </div>

      <div className="game-stage-layout">
        <div className="game-stage-main">
          {children}

          {status === 'idle' && (
            <div className="game-overlay">
              <h3>{game?.title}</h3>
              <p style={{ maxWidth: 380, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                {game?.instructions}
              </p>
              <button className="btn btn-primary" onClick={onStart || onRestart}>
                <Icon name="play" size={16} /> Start Game
              </button>
            </div>
          )}

          {status === 'paused' && (
            <div className="game-overlay">
              <h3>Game Paused</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Take a breather and jump back in whenever you're ready.</p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={onTogglePause}>
                  <Icon name="play" size={16} /> Resume
                </button>
                {onRestart && (
                  <button className="btn btn-secondary" onClick={onRestart}>
                    <Icon name="restart" size={16} /> Restart
                  </button>
                )}
              </div>
            </div>
          )}

          {(status === 'gameover' || status === 'victory') && (
            <div className="game-overlay">
              <h3>{statusTitle || (status === 'victory' ? 'Victory!' : 'Game Over')}</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 380 }}>
                {statusMessage || `Final Score: ${score} ${game?.scoreUnit || 'pts'}`}
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button className="btn btn-primary" onClick={onRestart}>
                  <Icon name="restart" size={16} /> Play Again
                </button>
                <button className="btn btn-secondary" onClick={onBack}>
                  All Games
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="game-side-panel">
          <div>
            <h4>How to Play</h4>
            <p>{game?.instructions}</p>
          </div>
          <div>
            <h4>Controls</h4>
            <p>{game?.controls}</p>
          </div>
          <div>
            <h4>Daily Target</h4>
            <p style={{ color: 'var(--neon-cyan)', fontFamily: 'var(--font-mono)' }}>
              {game?.dailyTarget} {game?.scoreUnit}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
