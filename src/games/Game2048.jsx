import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const TILE_COLORS = {
  0: ['#101938', 'transparent'],
  2: ['#172554', '#f1f5ff'],
  4: ['#1e3a8a', '#f1f5ff'],
  8: ['#0284c7', '#ffffff'],
  16: ['#0891b2', '#ffffff'],
  32: ['#7c3aed', '#ffffff'],
  64: ['#a855f7', '#ffffff'],
  128: ['#db2777', '#ffffff'],
  256: ['#ec4899', '#ffffff'],
  512: ['#ea580c', '#ffffff'],
  1024: ['#f59e0b', '#050814'],
  2048: ['#00f0ff', '#050814'],
};

function spawnTile(b) {
  const empty = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (b[r][c] === 0) empty.push([r, c]);
    }
  }
  if (!empty.length) return b;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = b.map((row) => [...row]);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initBoard() {
  const b = Array.from({ length: 4 }, () => Array(4).fill(0));
  return spawnTile(spawnTile(b));
}

function slideLine(line) {
  const filtered = line.filter((v) => v !== 0);
  const merged = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i += 1) {
    if (filtered[i] === filtered[i + 1]) {
      const val = filtered[i] * 2;
      merged.push(val);
      gained += val;
      i += 1;
    } else {
      merged.push(filtered[i]);
    }
  }
  while (merged.length < 4) merged.push(0);
  return { line: merged, gained };
}

function canMove(b) {
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (b[r][c] === 0) return true;
      if (c < 3 && b[r][c] === b[r][c + 1]) return true;
      if (r < 3 && b[r][c] === b[r + 1][c]) return true;
    }
  }
  return false;
}

export default function Game2048({ onBack }) {
  const { recordGameResult } = useArcade();
  const [board, setBoard] = useState(initBoard);
  const [score, setScore] = useState(0);
  const [won2048, setWon2048] = useState(false);
  const [status, setStatus] = useState('playing');
  const touchStartRef = useRef(null);

  const restart = useCallback(() => {
    setBoard(initBoard());
    setScore(0);
    setWon2048(false);
    setStatus('playing');
    arcadeAudio.playClick();
  }, []);

  const move = useCallback((dir) => {
    if (status !== 'playing') return;
    let totalGained = 0;
    let moved = false;
    const next = board.map((r) => [...r]);

    const applyRow = (r, reverse) => {
      const orig = reverse ? [...next[r]].reverse() : [...next[r]];
      const { line, gained } = slideLine(orig);
      const finalRow = reverse ? line.reverse() : line;
      if (finalRow.some((v, idx) => v !== next[r][idx])) moved = true;
      next[r] = finalRow;
      totalGained += gained;
    };

    const applyCol = (c, reverse) => {
      const col = [next[0][c], next[1][c], next[2][c], next[3][c]];
      const orig = reverse ? [...col].reverse() : col;
      const { line, gained } = slideLine(orig);
      const finalCol = reverse ? line.reverse() : line;
      for (let r = 0; r < 4; r += 1) {
        if (next[r][c] !== finalCol[r]) moved = true;
        next[r][c] = finalCol[r];
      }
      totalGained += gained;
    };

    if (dir === 'left') for (let r = 0; r < 4; r += 1) applyRow(r, false);
    if (dir === 'right') for (let r = 0; r < 4; r += 1) applyRow(r, true);
    if (dir === 'up') for (let c = 0; c < 4; c += 1) applyCol(c, false);
    if (dir === 'down') for (let c = 0; c < 4; c += 1) applyCol(c, true);

    if (!moved) return;

    const withNew = spawnTile(next);
    const nextScore = score + totalGained;
    setBoard(withNew);
    setScore(nextScore);
    if (totalGained > 0) arcadeAudio.playScore(); else arcadeAudio.playMove();

    const reached2048 = !won2048 && withNew.flat().some((v) => v >= 2048);
    if (reached2048) {
      setWon2048(true);
      setStatus('victory');
      arcadeAudio.playWin();
      recordGameResult('game-2048', nextScore, { won: true });
      return;
    }

    if (!canMove(withNew)) {
      setStatus('gameover');
      arcadeAudio.playGameOver();
      recordGameResult('game-2048', nextScore, { won: won2048 });
    }
  }, [status, board, score, won2048, recordGameResult]);

  useEffect(() => {
    const onKey = (e) => {
      if (status !== 'playing') return;
      const map = {
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right',
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
      };
      if (map[e.key]) {
        e.preventDefault();
        move(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, move]);

  const maxTile = Math.max(...board.flat());

  return (
    <GameShell
      gameId="game-2048"
      score={score}
      extraHud={[{ label: 'Max Tile', value: maxTile, color: 'var(--neon-amber)' }]}
      onRestart={restart}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? '2048 Achieved!' : 'No Moves Left'}
    >
      <div
        onTouchStart={(e) => { touchStartRef.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const dx = e.changedTouches[0].clientX - touchStartRef.current[0];
          const dy = e.changedTouches[0].clientY - touchStartRef.current[1];
          touchStartRef.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
          else move(dy > 0 ? 'down' : 'up');
        }}
        style={{
          background: '#0b122b',
          padding: 12,
          borderRadius: 16,
          border: '2px solid rgba(245,158,11,0.45)',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(62px, 78px))',
          gap: 10,
          touchAction: 'none',
        }}
      >
        {board.flat().map((val, idx) => {
          const [bg, fg] = TILE_COLORS[val] || ['#00f0ff', '#050814'];
          return (
            <div
              key={idx}
              style={{
                aspectRatio: '1',
                borderRadius: 10,
                background: bg,
                color: fg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontFamily: 'var(--font-mono)',
                fontSize: val >= 1024 ? '1.15rem' : val >= 128 ? '1.35rem' : '1.6rem',
                transition: 'background 0.14s ease',
              }}
            >
              {val || ''}
            </div>
          );
        })}
      </div>

      <div className="touch-controls">
        <div className="dpad-grid">
          <div />
          <button className="touch-btn" onClick={() => move('up')} aria-label="Slide Up">▲</button>
          <div />
          <button className="touch-btn" onClick={() => move('left')} aria-label="Slide Left">◀</button>
          <button className="touch-btn" onClick={() => move('down')} aria-label="Slide Down">▼</button>
          <button className="touch-btn" onClick={() => move('right')} aria-label="Slide Right">▶</button>
        </div>
      </div>
    </GameShell>
  );
}
