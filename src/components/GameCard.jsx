import React from 'react';
import { useArcade } from '../context/ArcadeContext';
import { GameArtwork } from './GameArtwork';
import { Icon } from './Icons';

export function GameCard({ game, onPlay }) {
  const { state, toggleFavorite } = useArcade();
  const best = state.highScores[game.id] || 0;
  const isFav = state.favorites.includes(game.id);

  return (
    <article className="game-card" data-game-id={game.id}>
      <div className="game-card-art" onClick={() => onPlay(game.id)}>
        <GameArtwork gameId={game.id} />
        <span className="game-card-cat">{game.categoryLabel}</span>
        <button
          className={`fav-btn ${isFav ? 'is-fav' : ''}`}
          aria-label={`Favorite ${game.title}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(game.id);
          }}
        >
          <Icon name={isFav ? 'heart-filled' : 'heart'} size={15} />
        </button>
      </div>
      <div className="game-card-body">
        <div className="game-card-title">{game.title}</div>
        <p className="game-card-desc">{game.description}</p>
        <div className="game-card-footer">
          <div className="game-card-score">
            Best: <strong>{best}</strong> {game.scoreUnit}
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => onPlay(game.id)}>
            <Icon name="play" size={13} /> Play
          </button>
        </div>
      </div>
    </article>
  );
}
