import React from 'react';
import NeonSnake from './NeonSnake';
import SpaceInvaders from './SpaceInvaders';
import PixelPlatformer from './PixelPlatformer';
import TurboRacer from './TurboRacer';
import Breakout from './Breakout';
import ChessGame from './ChessGame';
import Sudoku from './Sudoku';
import Nonogram from './Nonogram';
import TowerDefense from './TowerDefense';
import WordDetective from './WordDetective';
import GeoGuessChallenge from './GeoGuessChallenge';
import BeatMaster from './BeatMaster';
import SpotTheDifference from './SpotTheDifference';
import ReactionRush from './ReactionRush';
import Pong from './Pong';
import ConnectFour from './ConnectFour';
import Battleship from './Battleship';
import Hangman from './Hangman';
import TicTacToe from './TicTacToe';
import Game2048 from './Game2048';
import MemoryMatch from './MemoryMatch';

const GAME_COMPONENTS = {
  'neon-snake': NeonSnake,
  'space-invaders': SpaceInvaders,
  'pixel-platformer': PixelPlatformer,
  'turbo-racer': TurboRacer,
  breakout: Breakout,
  chess: ChessGame,
  sudoku: Sudoku,
  nonogram: Nonogram,
  'tower-defense': TowerDefense,
  'word-detective': WordDetective,
  'geoguess-challenge': GeoGuessChallenge,
  'beat-master': BeatMaster,
  'spot-the-difference': SpotTheDifference,
  'reaction-rush': ReactionRush,
  pong: Pong,
  'connect-four': ConnectFour,
  battleship: Battleship,
  hangman: Hangman,
  'tic-tac-toe': TicTacToe,
  'game-2048': Game2048,
  'memory-match': MemoryMatch,
};

export function GameRouter({ gameId, onBack }) {
  const Comp = GAME_COMPONENTS[gameId];
  if (!Comp) {
    return (
      <div className="panel-card">
        <h3>Game not found</h3>
        <button className="btn btn-primary" onClick={onBack}>Back to Arcade</button>
      </div>
    );
  }
  return <Comp onBack={onBack} />;
}
