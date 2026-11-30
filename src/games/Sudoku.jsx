import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

function generateSolvedBoard() {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0));
  const isValid = (r, c, num) => {
    for (let i = 0; i < 9; i += 1) {
      if (board[r][i] === num || board[i][c] === num) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        if (board[br + i][bc + j] === num) return false;
      }
    }
    return true;
  };
  const fill = (idx) => {
    if (idx === 81) return true;
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    for (const n of nums) {
      if (isValid(r, c, n)) {
        board[r][c] = n;
        if (fill(idx + 1)) return true;
        board[r][c] = 0;
      }
    }
    return false;
  };
  fill(0);
  return board;
}

function makePuzzle(difficulty) {
  const solution = generateSolvedBoard();
  const puzzle = solution.map((r) => [...r]);
  const blanks = difficulty === 'Hard' ? 50 : difficulty === 'Medium' ? 40 : 30;
  let removed = 0;
  while (removed < blanks) {
    const r = Math.floor(Math.random() * 9);
    const c = Math.floor(Math.random() * 9);
    if (puzzle[r][c] !== 0) {
      puzzle[r][c] = 0;
      removed += 1;
    }
  }
  return { puzzle, solution };
}

export default function Sudoku({ onBack }) {
  const { recordGameResult } = useArcade();
  const [difficulty, setDifficulty] = useState('Easy');
  const [data, setData] = useState(() => makePuzzle('Easy'));
  const [grid, setGrid] = useState(() => data.puzzle.map((r) => [...r]));
  const [notes, setNotes] = useState(() => Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])));
  const [notesMode, setNotesMode] = useState(false);
  const [selected, setSelected] = useState([0, 0]);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState('playing');
  const [score, setScore] = useState(0);

  const startNew = useCallback((diff = difficulty) => {
    const next = makePuzzle(diff);
    setData(next);
    setGrid(next.puzzle.map((r) => [...r]));
    setNotes(Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])));
    setMistakes(0);
    setSeconds(0);
    setScore(0);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [difficulty]);

  useEffect(() => {
    if (status !== 'playing') return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  const inputDigit = useCallback((num) => {
    if (status !== 'playing' || !selected) return;
    const [r, c] = selected;
    if (data.puzzle[r][c] !== 0) return;

    if (notesMode && num !== 0) {
      setNotes((prev) => {
        const next = prev.map((row) => row.map((arr) => [...arr]));
        const cur = next[r][c];
        next[r][c] = cur.includes(num) ? cur.filter((x) => x !== num) : [...cur, num].sort();
        return next;
      });
      arcadeAudio.playMove();
      return;
    }

    const nextGrid = grid.map((row) => [...row]);
    nextGrid[r][c] = num;
    setGrid(nextGrid);

    if (num !== 0 && num !== data.solution[r][c]) {
      const m = mistakes + 1;
      setMistakes(m);
      arcadeAudio.playHit();
      if (m >= 5) {
        arcadeAudio.playGameOver();
        setStatus('gameover');
        recordGameResult('sudoku', score, { won: false });
      }
    } else if (num !== 0) {
      arcadeAudio.playScore();
      const solved = nextGrid.every((row, ri) => row.every((val, ci) => val === data.solution[ri][ci]));
      if (solved) {
        const diffBonus = difficulty === 'Hard' ? 600 : difficulty === 'Medium' ? 400 : 250;
        const finalScore = Math.max(100, diffBonus - mistakes * 30 - Math.floor(seconds / 4));
        setScore(finalScore);
        setStatus('victory');
        arcadeAudio.playWin();
        recordGameResult('sudoku', finalScore, { won: true });
      }
    }
  }, [status, selected, data, notesMode, grid, mistakes, score, difficulty, seconds, recordGameResult]);

  useEffect(() => {
    const onKey = (e) => {
      if (status !== 'playing') return;
      if (e.key >= '1' && e.key <= '9') inputDigit(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') inputDigit(0);
      else if (e.key === 'n' || e.key === 'N') setNotesMode((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, inputDigit]);

  const useHint = () => {
    if (status !== 'playing') return;
    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        if (grid[r][c] !== data.solution[r][c]) {
          setSelected([r, c]);
          const nextGrid = grid.map((row) => [...row]);
          nextGrid[r][c] = data.solution[r][c];
          setGrid(nextGrid);
          arcadeAudio.playPowerup();
          return;
        }
      }
    }
  };

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <GameShell
      gameId="sudoku"
      score={score}
      extraHud={[
        { label: 'Time', value: `${mins}:${secs}` },
        { label: 'Mistakes', value: `${mistakes}/5`, color: mistakes >= 3 ? 'var(--neon-red)' : 'var(--neon-cyan)' },
      ]}
      difficulty={difficulty}
      onDifficultyChange={(d) => { setDifficulty(d); startNew(d); }}
      paused={status === 'paused'}
      onTogglePause={() => setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s))}
      onRestart={() => startNew(difficulty)}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Sudoku Solved!' : 'Too Many Mistakes'}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(9, minmax(30px, 42px))',
          border: '2px solid var(--neon-cyan)',
          borderRadius: 8,
          overflow: 'hidden',
        }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const fixed = data.puzzle[r][c] !== 0;
            const isSel = selected[0] === r && selected[1] === c;
            const isWrong = val !== 0 && val !== data.solution[r][c];
            const borderRight = (c + 1) % 3 === 0 && c < 8 ? '2px solid var(--neon-cyan)' : '1px solid rgba(120,160,255,0.18)';
            const borderBottom = (r + 1) % 3 === 0 && r < 8 ? '2px solid var(--neon-cyan)' : '1px solid rgba(120,160,255,0.18)';
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => setSelected([r, c])}
                style={{
                  aspectRatio: '1',
                  background: isSel ? 'rgba(0,240,255,0.24)' : fixed ? '#111b3f' : '#090f26',
                  borderRight,
                  borderBottom,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  fontWeight: fixed ? 800 : 600,
                  color: isWrong ? 'var(--neon-red)' : fixed ? '#f1f5ff' : 'var(--neon-cyan)',
                  position: 'relative',
                }}
              >
                {val !== 0 ? val : (
                  notes[r][c].length > 0 && (
                    <span style={{ fontSize: '0.52rem', color: 'var(--text-muted)', lineHeight: 1.1 }}>
                      {notes[r][c].join(' ')}
                    </span>
                  )
                )}
              </button>
            );
          })
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 14 }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} className="touch-btn" style={{ minWidth: 38, height: 38, padding: 0 }} onClick={() => inputDigit(n)}>
            {n}
          </button>
        ))}
        <button className="btn btn-secondary btn-sm" onClick={() => inputDigit(0)}>Erase</button>
        <button
          className={`btn btn-sm ${notesMode ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setNotesMode((v) => !v)}
        >
          Notes: {notesMode ? 'ON' : 'OFF'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={useHint}>Hint</button>
      </div>
    </GameShell>
  );
}
