import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function findWin(b) {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line };
  }
  return null;
}

function minimax(b, isMax) {
  const win = findWin(b);
  if (win) return win.winner === 'O' ? 10 : -10;
  if (b.every(Boolean)) return 0;
  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i += 1) {
      if (!b[i]) {
        b[i] = 'O';
        best = Math.max(best, minimax(b, false));
        b[i] = null;
      }
    }
    return best;
  }
  let best = Infinity;
  for (let i = 0; i < 9; i += 1) {
    if (!b[i]) {
      b[i] = 'X';
      best = Math.min(best, minimax(b, true));
      b[i] = null;
    }
  }
  return best;
}

function chooseAI(board, difficulty) {
  const empty = board.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  if (!empty.length) return -1;
  if (difficulty === 'Easy' || (difficulty === 'Medium' && Math.random() < 0.4)) {
    return empty[Math.floor(Math.random() * empty.length)];
  }
  let bestVal = -Infinity;
  let bestIdx = empty[0];
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'O';
    const val = minimax(copy, false);
    if (val > bestVal) {
      bestVal = val;
      bestIdx = idx;
    }
  }
  return bestIdx;
}

export default function TicTacToe({ onBack }) {
  const { recordGameResult } = useArcade();
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState('X');
  const [mode, setMode] = useState('ai');
  const [difficulty, setDifficulty] = useState('Medium');
  const [winLine, setWinLine] = useState([]);
  const [record, setRecord] = useState({ wins: 0, draws: 0, losses: 0 });
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');
  const [msg, setMsg] = useState('');

  const restart = useCallback(() => {
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinLine([]);
    setStatus('playing');
    setMsg('');
    arcadeAudio.playClick();
  }, []);

  const makeMove = useCallback((idx) => {
    if (status !== 'playing' || board[idx]) return;
    const next = [...board];
    next[idx] = turn;
    setBoard(next);
    arcadeAudio.playMove();

    const win = findWin(next);
    if (win) {
      setWinLine(win.line);
      const userWon = mode === '2p' || win.winner === 'X';
      const nextScore = userWon ? score + 100 : score;
      setScore(nextScore);
      setRecord((r) => ({ ...r, wins: r.wins + (userWon ? 1 : 0), losses: r.losses + (userWon ? 0 : 1) }));
      setStatus(userWon ? 'victory' : 'gameover');
      setMsg(win.winner === 'X' ? 'X Wins the Round!' : mode === 'ai' ? 'AI (O) Wins!' : 'O Wins the Round!');
      if (userWon) arcadeAudio.playWin(); else arcadeAudio.playGameOver();
      recordGameResult('tic-tac-toe', nextScore, { won: userWon });
      return;
    }

    if (next.every(Boolean)) {
      setRecord((r) => ({ ...r, draws: r.draws + 1 }));
      setStatus('gameover');
      setMsg('Draw — Perfectly Balanced!');
      recordGameResult('tic-tac-toe', score + 30, { won: false });
      return;
    }

    setTurn(turn === 'X' ? 'O' : 'X');
  }, [status, board, turn, mode, score, recordGameResult]);

  useEffect(() => {
    if (status !== 'playing' || mode !== 'ai' || turn !== 'O') return;
    const t = setTimeout(() => {
      const idx = chooseAI(board, difficulty);
      if (idx !== -1) makeMove(idx);
    }, 300);
    return () => clearTimeout(t);
  }, [status, mode, turn, board, difficulty, makeMove]);

  return (
    <GameShell
      gameId="tic-tac-toe"
      score={score}
      extraHud={[
        { label: 'W-D-L', value: `${record.wins}-${record.draws}-${record.losses}` },
        { label: 'Turn', value: turn, color: turn === 'X' ? 'var(--neon-cyan)' : 'var(--neon-pink)' },
      ]}
      difficulty={difficulty}
      onDifficultyChange={setDifficulty}
      onRestart={restart}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Victory!' : 'Round Complete'}
      statusMessage={msg}
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button className={`chip ${mode === 'ai' ? 'active' : ''}`} onClick={() => { setMode('ai'); restart(); }}>vs AI</button>
        <button className={`chip ${mode === '2p' ? 'active' : ''}`} onClick={() => { setMode('2p'); restart(); }}>Local 2-Player</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 96px)', gap: 10 }}>
        {board.map((val, idx) => (
          <button
            key={idx}
            onClick={() => { if (!(mode === 'ai' && turn === 'O')) makeMove(idx); }}
            style={{
              width: 96,
              height: 96,
              borderRadius: 14,
              background: winLine.includes(idx) ? 'rgba(0,240,255,0.22)' : '#101a3d',
              border: `2px solid ${winLine.includes(idx) ? '#00f0ff' : 'rgba(120,160,255,0.28)'}`,
              fontSize: '2.6rem',
              fontWeight: 900,
              color: val === 'X' ? '#00f0ff' : '#ec4899',
              textShadow: val ? `0 0 12px ${val === 'X' ? '#00f0ff' : '#ec4899'}` : 'none',
            }}
          >
            {val || ''}
          </button>
        ))}
      </div>
    </GameShell>
  );
}
