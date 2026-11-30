import React, { useState, useMemo } from 'react';
import { GAMES, CATEGORIES } from '../data/games';
import { useArcade } from '../context/ArcadeContext';
import { GameCard } from '../components/GameCard';

export function AllGamesPage({ onPlay, initialCategory = 'all', searchQuery = '' }) {
  const { state } = useArcade();
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('default');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = GAMES.filter((g) => {
      if (category !== 'all' && g.category !== category) return false;
      if (q && !g.title.toLowerCase().includes(q) && !g.description.toLowerCase().includes(q) && !g.categoryLabel.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    if (sortBy === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'score') list = [...list].sort((a, b) => (state.highScores[b.id] || 0) - (state.highScores[a.id] || 0));
    if (sortBy === 'favorites') {
      list = [...list].sort((a, b) => Number(state.favorites.includes(b.id)) - Number(state.favorites.includes(a.id)));
    }
    return list;
  }, [category, searchQuery, sortBy, state.highScores, state.favorites]);

  return (
    <div>
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <h1 className="section-title">
          <span className="section-title-dot" /> All Games ({filtered.length})
        </h1>
        <select
          aria-label="Sort games"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: '0.86rem',
            fontWeight: 600,
          }}
        >
          <option value="default">Sort: Arcade Order</option>
          <option value="az">Sort: A to Z</option>
          <option value="score">Sort: Highest Local Score</option>
          <option value="favorites">Sort: Favorites First</option>
        </select>
      </div>

      <div className="chip-row">
        <button className={`chip ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}>
          All ({GAMES.length})
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`chip ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}>
            {c.name} ({GAMES.filter((g) => g.category === c.id).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          No games matched your filter. Try clearing the search bar or choosing All categories.
        </div>
      ) : (
        <div className="game-grid">
          {filtered.map((g) => (
            <GameCard key={g.id} game={g} onPlay={onPlay} />
          ))}
        </div>
      )}
    </div>
  );
}
