import React, { useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const PUZZLES = [
  {
    name: 'Cyber Heart (5×5)',
    size: 5,
    grid: [
      [0, 1, 0, 1, 0],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [0, 0, 1, 0, 0],
    ],
  },
  {
    name: 'Starfighter (5×5)',
    size: 5,
    grid: [
      [0, 0, 1, 0, 0],
      [0, 1, 1, 1, 0],
      [1, 1, 1, 1, 1],
      [1, 0, 1, 0, 1],
      [0, 1, 0, 1, 0],
    ],
  },
  {
    name: 'Neon Invader (7×7)',
    size: 7,
    grid: [
      [0, 1, 0, 0, 0, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [1, 1, 0, 1, 0, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 0, 1, 1, 1, 0, 1],
      [0, 1, 0, 0, 0, 1, 0],
    ],
  },
  {
    name: 'Arcade Trophy (10×10)',
    size: 10,
    grid: [
      [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 1, 1, 1, 1, 1, 1, 0, 1],
      [1, 0, 1, 1, 1, 1, 1, 1, 0, 1],
      [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 1, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    ],
  },
];

function computeClues(line) {
  const res = [];
  let count = 0;
  for (const v of line) {
    if (v === 1) count += 1;
    else if (count > 0) { res.push(count); count = 0; }
  }
  if (count > 0) res.push(count);
  return res.length ? res : [0];
}

export default function Nonogram({ onBack }) {
  const { recordGameResult } = useArcade();
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = PUZZLES[puzzleIdx];
  const [board, setBoard] = useState(() => Array.from({ length: puzzle.size }, () => Array(puzzle.size).fill(0))); // 0 empty, 1 fill, 2 cross
  const [markMode, setMarkMode] = useState('fill'); // 'fill' | 'cross'
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');

  const selectPuzzle = useCallback((idx) => {
    const p = PUZZLES[idx];
    setPuzzleIdx(idx);
    setBoard(Array.from({ length: p.size }, () => Array(p.size).fill(0)));
    setStatus('playing');
    arcadeAudio.playClick();
  }, []);

  const rowClues = puzzle.grid.map(computeClues);
  const colClues = Array.from({ length: puzzle.size }, (_, c) => computeClues(puzzle.grid.map((r) => r[c])));

  const toggleCell = (r, c, forceCross = false) => {
    if (status !== 'playing') return;
    const next = board.map((row) => [...row]);
    const want = forceCross || markMode === 'cross' ? 2 : 1;
    next[r][c] = next[r][c] === want ? 0 : want;
    setBoard(next);
    arcadeAudio.playMove();

    const won = puzzle.grid.every((row, ri) => row.every((val, ci) => (next[ri][ci] === 1) === (val === 1)));
    if (won) {
      const pts = puzzle.size * puzzle.size * 8;
      const total = score + pts;
      setScore(total);
      setStatus('victory');
      arcadeAudio.playWin();
      recordGameResult('nonogram', total, { won: true });
    }
  };

  return (
    <GameShell
      gameId="nonogram"
      score={score}
      extraHud={[{ label: 'Puzzle', value: `${puzzle.size}×${puzzle.size}` }]}
      onRestart={() => selectPuzzle(puzzleIdx)}
      onBack={onBack}
      status={status}
      statusTitle={`Solved: ${puzzle.name}!`}
      statusMessage="Every row and column clue matched!"
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12, justifyContent: 'center' }}>
        {PUZZLES.map((p, idx) => (
          <button key={p.name} className={`chip ${idx === puzzleIdx ? 'active' : ''}`} onClick={() => selectPuzzle(idx)}>
            {p.name}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button className={`btn btn-sm ${markMode === 'fill' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMarkMode('fill')}>
          ■ Fill
        </button>
        <button className={`btn btn-sm ${markMode === 'cross' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMarkMode('cross')}>
          ✕ Mark X
        </button>
      </div>

      <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `auto repeat(${puzzle.size}, ${puzzle.size > 7 ? 30 : 38}px)`,
            gap: 3,
            alignItems: 'center',
          }}
        >
          <div />
          {colClues.map((cl, i) => (
            <div key={i} style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--neon-cyan)', lineHeight: 1.2 }}>
              {cl.map((n, idx) => <div key={idx}>{n}</div>)}
            </div>
          ))}

          {board.map((row, r) => (
            <React.Fragment key={r}>
              <div style={{ paddingRight: 8, textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--neon-purple)', whiteSpace: 'nowrap' }}>
                {rowClues[r].join(' ')}
              </div>
              {row.map((val, c) => (
                <button
                  key={`${r}-${c}`}
                  onClick={() => toggleCell(r, c, false)}
                  onContextMenu={(e) => { e.preventDefault(); toggleCell(r, c, true); }}
                  style={{
                    width: puzzle.size > 7 ? 30 : 38,
                    height: puzzle.size > 7 ? 30 : 38,
                    borderRadius: 5,
                    background: val === 1 ? 'var(--neon-cyan)' : '#101a3d',
                    border: '1px solid rgba(120,160,255,0.28)',
                    color: 'var(--neon-pink)',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                  }}
                >
                  {val === 2 ? '✕' : ''}
                </button>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
