import React, { useState, useCallback, useEffect } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const SIZE = 10;
const FLEET = [
  { name: 'Carrier', len: 5 },
  { name: 'Battleship', len: 4 },
  { name: 'Cruiser', len: 3 },
  { name: 'Submarine', len: 3 },
  { name: 'Destroyer', len: 2 },
];

function emptyGrid() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function canPlace(grid, r, c, len, horiz) {
  for (let i = 0; i < len; i += 1) {
    const nr = horiz ? r : r + i;
    const nc = horiz ? c + i : c;
    if (nr >= SIZE || nc >= SIZE || grid[nr][nc] !== 0) return false;
  }
  return true;
}

function placeRandomFleet() {
  const grid = emptyGrid();
  for (let s = 0; s < FLEET.length; s += 1) {
    let placed = false;
    while (!placed) {
      const horiz = Math.random() < 0.5;
      const r = Math.floor(Math.random() * SIZE);
      const c = Math.floor(Math.random() * SIZE);
      if (canPlace(grid, r, c, FLEET[s].len, horiz)) {
        for (let i = 0; i < FLEET[s].len; i += 1) {
          grid[horiz ? r : r + i][horiz ? c + i : c] = s + 1;
        }
        placed = true;
      }
    }
  }
  return grid;
}

export default function Battleship({ onBack }) {
  const { recordGameResult } = useArcade();
  const [difficulty, setDifficulty] = useState('Medium');
  const [phase, setPhase] = useState('setup'); // setup | battle
  const [playerGrid, setPlayerGrid] = useState(emptyGrid);
  const [enemyGrid, setEnemyGrid] = useState(placeRandomFleet);
  const [playerShots, setPlayerShots] = useState(emptyGrid); // 0 none, 1 miss, 2 hit
  const [enemyShots, setEnemyShots] = useState(emptyGrid);
  const [shipIdx, setShipIdx] = useState(0);
  const [horiz, setHoriz] = useState(true);
  const [log, setLog] = useState('Deploy your fleet or click Auto-Place Fleet.');
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');

  const restart = useCallback(() => {
    setPhase('setup');
    setPlayerGrid(emptyGrid());
    setEnemyGrid(placeRandomFleet());
    setPlayerShots(emptyGrid());
    setEnemyShots(emptyGrid());
    setShipIdx(0);
    setHoriz(true);
    setLog('Deploy your fleet or click Auto-Place Fleet.');
    setScore(0);
    setStatus('playing');
    arcadeAudio.playClick();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 'r' || e.key === 'R') && phase === 'setup') setHoriz((h) => !h);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const autoPlace = () => {
    setPlayerGrid(placeRandomFleet());
    setShipIdx(FLEET.length);
    setPhase('battle');
    setLog('Fleet deployed! Click coordinates on the Enemy Radar to fire.');
    arcadeAudio.playPowerup();
  };

  const handlePlayerGridClick = (r, c) => {
    if (phase !== 'setup' || shipIdx >= FLEET.length) return;
    const ship = FLEET[shipIdx];
    if (!canPlace(playerGrid, r, c, ship.len, horiz)) {
      arcadeAudio.playHit();
      return;
    }
    const next = playerGrid.map((row) => [...row]);
    for (let i = 0; i < ship.len; i += 1) {
      next[horiz ? r : r + i][horiz ? c + i : c] = shipIdx + 1;
    }
    setPlayerGrid(next);
    arcadeAudio.playMove();
    if (shipIdx + 1 >= FLEET.length) {
      setShipIdx(FLEET.length);
      setPhase('battle');
      setLog('All ships deployed! Fire on Enemy Radar.');
    } else {
      setShipIdx(shipIdx + 1);
    }
  };

  const countHits = (shots) => shots.flat().filter((v) => v === 2).length;
  const totalShipCells = FLEET.reduce((a, s) => a + s.len, 0);

  const fireAtEnemy = (r, c) => {
    if (phase !== 'battle' || status !== 'playing' || playerShots[r][c] !== 0) return;
    const nextPShots = playerShots.map((row) => [...row]);
    const isHit = enemyGrid[r][c] > 0;
    nextPShots[r][c] = isHit ? 2 : 1;
    setPlayerShots(nextPShots);

    let nextScore = score + (isHit ? 40 : 0);
    setScore(nextScore);
    if (isHit) arcadeAudio.playExplosion(); else arcadeAudio.playMove();

    if (countHits(nextPShots) >= totalShipCells) {
      const finalScore = nextScore + 300;
      setScore(finalScore);
      setStatus('victory');
      setLog('Enemy fleet annihilated!');
      arcadeAudio.playWin();
      recordGameResult('battleship', finalScore, { won: true });
      return;
    }

    // AI counter-fire
    const nextEShots = enemyShots.map((row) => [...row]);
    let target = null;
    if (difficulty !== 'Easy') {
      // Hunt adjacent to existing hit
      outer: for (let er = 0; er < SIZE; er += 1) {
        for (let ec = 0; ec < SIZE; ec += 1) {
          if (nextEShots[er][ec] === 2) {
            for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const nr = er + dr;
              const nc = ec + dc;
              if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && nextEShots[nr][nc] === 0) {
                target = [nr, nc];
                break outer;
              }
            }
          }
        }
      }
    }
    if (!target) {
      const open = [];
      for (let er = 0; er < SIZE; er += 1) {
        for (let ec = 0; ec < SIZE; ec += 1) {
          if (nextEShots[er][ec] === 0) open.push([er, ec]);
        }
      }
      target = open[Math.floor(Math.random() * open.length)];
    }

    if (target) {
      const [tr, tc] = target;
      const aiHit = playerGrid[tr][tc] > 0;
      nextEShots[tr][tc] = aiHit ? 2 : 1;
      setEnemyShots(nextEShots);
      setLog(`${isHit ? 'DIRECT HIT!' : 'Miss.'} Enemy fired at (${tr + 1},${tc + 1}): ${aiHit ? 'HIT!' : 'Miss.'}`);
      if (countHits(nextEShots) >= totalShipCells) {
        setStatus('gameover');
        arcadeAudio.playGameOver();
        recordGameResult('battleship', nextScore, { won: false });
      }
    }
  };

  return (
    <GameShell
      gameId="battleship"
      score={score}
      extraHud={[
        { label: 'Hits', value: `${countHits(playerShots)}/${totalShipCells}`, color: 'var(--neon-cyan)' },
        { label: 'Phase', value: phase === 'setup' ? 'Deploy' : 'Combat' },
      ]}
      difficulty={difficulty}
      onDifficultyChange={setDifficulty}
      onRestart={restart}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Enemy Fleet Sunk!' : 'Fleet Destroyed'}
    >
      <div style={{ fontSize: '0.86rem', color: 'var(--neon-cyan)', marginBottom: 10, textAlign: 'center' }}>{log}</div>

      {phase === 'setup' && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="chip active">Placing: {FLEET[shipIdx]?.name} ({FLEET[shipIdx]?.len})</span>
          <button className="btn btn-secondary btn-sm" onClick={() => setHoriz((h) => !h)}>
            Rotate ({horiz ? 'Horizontal' : 'Vertical'})
          </button>
          <button className="btn btn-primary btn-sm" onClick={autoPlace}>Auto-Place Fleet</button>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center' }}>
        <div>
          <div style={{ textAlign: 'center', fontSize: '0.76rem', fontFamily: 'var(--font-mono)', marginBottom: 6, color: 'var(--text-secondary)' }}>YOUR FLEET</div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${SIZE}, 26px)`, gap: 2 }}>
            {playerGrid.map((row, r) =>
              row.map((cell, c) => {
                const shot = enemyShots[r][c];
                const bg = shot === 2 ? '#ef4444' : shot === 1 ? '#334155' : cell > 0 ? '#3b82f6' : '#0b1430';
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handlePlayerGridClick(r, c)}
                    style={{ width: 26, height: 26, borderRadius: 3, background: bg, border: '1px solid rgba(120,160,255,0.2)', fontSize: '0.7rem' }}
                  >
                    {shot === 2 ? '✕' : shot === 1 ? '•' : ''}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div>
          <div style={{ textAlign: 'center', fontSize: '0.76rem', fontFamily: 'var(--font-mono)', marginBottom: 6, color: 'var(--neon-pink)' }}>ENEMY RADAR</div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${SIZE}, 26px)`, gap: 2 }}>
            {enemyGrid.map((row, r) =>
              row.map((_, c) => {
                const shot = playerShots[r][c];
                const bg = shot === 2 ? '#ec4899' : shot === 1 ? '#1e293b' : '#0b1430';
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => fireAtEnemy(r, c)}
                    disabled={phase !== 'battle' || shot !== 0}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 3,
                      background: bg,
                      border: '1px solid rgba(0,240,255,0.24)',
                      cursor: phase === 'battle' && shot === 0 ? 'crosshair' : 'default',
                      fontSize: '0.75rem',
                    }}
                  >
                    {shot === 2 ? '💥' : shot === 1 ? '•' : ''}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
