import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const ROWS = 6;
const COLS = 7;

function emptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function checkWinner(b) {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const p = b[r][c];
      if (!p) continue;
      for (const [dr, dc] of dirs) {
        const cells = [[r, c]];
        for (let k = 1; k < 4; k += 1) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc] === p) {
            cells.push([nr, nc]);
          }
        }
        if (cells.length === 4) return { winner: p, cells };
      }
    }
  }
  return null;
}

function dropRow(b, col) {
  for (let r = ROWS - 1; r >= 0; r -= 1) {
    if (b[r][col] === 0) return r;
  }
  return -1;
}

function chooseAICol(b, difficulty) {
  const valid = [];
  for (let c = 0; c < COLS; c += 1) {
    if (dropRow(b, c) !== -1) valid.push(c);
  }
  if (!valid.length) return -1;
  if (difficulty === 'Easy' && Math.random() < 0.5) {
    return valid[Math.floor(Math.random() * valid.length)];
  }
  // Win immediately
  for (const c of valid) {
    const r = dropRow(b, c);
    const copy = b.map((row) => [...row]);
    copy[r][c] = 2;
    if (checkWinner(copy)?.winner === 2) return c;
  }
  // Block player
  for (const c of valid) {
    const r = dropRow(b, c);
    const copy = b.map((row) => [...row]);
    copy[r][c] = 1;
    if (checkWinner(copy)?.winner === 1) return c;
  }
  // Prefer center columns
  const pref = [3, 2, 4, 1, 5, 0, 6].filter((c) => valid.includes(c));
  return difficulty === 'Hard' ? pref[0] : pref[Math.floor(Math.random() * Math.min(3, pref.length))];
}

export default function ConnectFour({ onBack }) {
  const { recordGameResult } = useArcade();
  const [board, setBoard] = useState(emptyBoard);
  const [turn, setTurn] = useState(1);
  const [mode, setMode] = useState('ai');
  const [difficulty, setDifficulty] = useState('Medium');
  const [winCells, setWinCells] = useState([]);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');
  const [msg, setMsg] = useState('');

  const restart = useCallback(() => {
    setBoard(emptyBoard());
    setTurn(1);
    setWinCells([]);
    setStatus('playing');
    setMsg('');
    arcadeAudio.playClick();
  }, []);

  const playCol = useCallback((col) => {
    if (status !== 'playing') return;
    const r = dropRow(board, col);
    if (r === -1) return;
    const next = board.map((row) => [...row]);
    next[r][col] = turn;
    setBoard(next);
    arcadeAudio.playMove();

    const win = checkWinner(next);
    if (win) {
      setWinCells(win.cells);
      const userWon = mode === '2p' || win.winner === 1;
      const pts = userWon ? score + 200 : score;
      setScore(pts);
      setStatus(userWon ? 'victory' : 'gameover');
      setMsg(win.winner === 1 ? 'Cyan Player connects four!' : mode === 'ai' ? 'Neon AI connects four!' : 'Pink Player connects four!');
      if (userWon) arcadeAudio.playWin(); else arcadeAudio.playGameOver();
      recordGameResult('connect-four', pts, { won: userWon });
      return;
    }

    const full = next[0].every((v) => v !== 0);
    if (full) {
      setStatus('gameover');
      setMsg('Board Full — Draw!');
      recordGameResult('connect-four', score + 50, { won: false });
      return;
    }

    setTurn(turn === 1 ? 2 : 1);
  }, [status, board, turn, mode, score, recordGameResult]);

  useEffect(() => {
    if (status !== 'playing' || mode !== 'ai' || turn !== 2) return;
    const t = setTimeout(() => {
      const c = chooseAICol(board, difficulty);
      if (c !== -1) playCol(c);
    }, 340);
    return () => clearTimeout(t);
  }, [status, mode, turn, board, difficulty, playCol]);

  useEffect(() => {
    const onKey = (e) => {
      if (status !== 'playing' || (mode === 'ai' && turn === 2)) return;
      if (e.key >= '1' && e.key <= '7') playCol(Number(e.key) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, mode, turn, playCol]);

  const isWinCell = (r, c) => winCells.some(([wr, wc]) => wr === r && wc === c);

  return (
    <GameShell
      gameId="connect-four"
      score={score}
      extraHud={[
        { label: 'Turn', value: turn === 1 ? 'Cyan (P1)' : mode === 'ai' ? 'AI' : 'Pink (P2)', color: turn === 1 ? 'var(--neon-cyan)' : 'var(--neon-pink)' },
      ]}
      difficulty={difficulty}
      onDifficultyChange={setDifficulty}
      onRestart={restart}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Four in a Row!' : 'Match Over'}
      statusMessage={msg}
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button className={`chip ${mode === 'ai' ? 'active' : ''}`} onClick={() => { setMode('ai'); restart(); }}>vs AI</button>
        <button className={`chip ${mode === '2p' ? 'active' : ''}`} onClick={() => { setMode('2p'); restart(); }}>Local 2-Player</button>
      </div>

      <div
        style={{
          background: '#132252',
          padding: 12,
          borderRadius: 14,
          border: '2px solid var(--neon-blue)',
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, minmax(36px, 52px))`,
          gap: 8,
        }}
      >
        {board.map((row, r) =>
          row.map((val, c) => (
            <button
              key={`${r}-${c}`}
              onClick={() => { if (!(mode === 'ai' && turn === 2)) playCol(c); }}
              aria-label={`Column ${c + 1}`}
              style={{
                aspectRatio: '1',
                borderRadius: '50%',
                background: val === 1 ? '#00f0ff' : val === 2 ? '#ec4899' : '#070c1e',
                border: isWinCell(r, c) ? '3px solid #fbbf24' : '2px solid rgba(120,160,255,0.2)',
                boxShadow: val === 1 ? '0 0 12px rgba(0,240,255,0.6)' : val === 2 ? '0 0 12px rgba(236,72,153,0.6)' : 'none',
              }}
            />
          ))
        )}
      </div>
    </GameShell>
  );
}
