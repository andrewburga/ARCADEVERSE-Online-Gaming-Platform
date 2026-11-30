import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const COLS = 12;
const ROWS = 8;
const TILE = 44;
const W = COLS * TILE;
const H = ROWS * TILE;

const PATH_TILES = [
  [0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [3, 4], [3, 5],
  [4, 5], [5, 5], [6, 5], [6, 4], [6, 3], [6, 2], [7, 2], [8, 2],
  [9, 2], [9, 3], [9, 4], [9, 5], [9, 6], [10, 6], [11, 6],
];
const PATH_SET = new Set(PATH_TILES.map(([c, r]) => `${c},${r}`));

const TOWER_TYPES = {
  laser: { name: 'Laser', cost: 50, range: 115, damage: 16, rate: 22, color: '#00f0ff', slow: 0 },
  frost: { name: 'Frost', cost: 70, range: 105, damage: 10, rate: 28, color: '#3b82f6', slow: 0.48 },
  plasma: { name: 'Plasma', cost: 100, range: 135, damage: 36, rate: 46, color: '#ec4899', slow: 0 },
};

export default function TowerDefense({ onBack }) {
  const { recordGameResult } = useArcade();
  const canvasRef = useRef(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [selectedType, setSelectedType] = useState('laser');
  const [credits, setCredits] = useState(140);
  const [lives, setLives] = useState(10);
  const [wave, setWave] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');
  const [selectedTower, setSelectedTower] = useState(null);

  const gameRef = useRef({
    towers: [],
    enemies: [],
    bolts: [],
    credits: 140,
    lives: 10,
    wave: 0,
    score: 0,
    spawnQueue: 0,
    spawnTimer: 0,
  });

  const resetGame = useCallback((diff = difficulty) => {
    const startCredits = diff === 'Easy' ? 180 : diff === 'Hard' ? 110 : 140;
    gameRef.current = {
      towers: [],
      enemies: [],
      bolts: [],
      credits: startCredits,
      lives: 10,
      wave: 0,
      score: 0,
      spawnQueue: 0,
      spawnTimer: 0,
    };
    setCredits(startCredits);
    setLives(10);
    setWave(0);
    setScore(0);
    setSelectedTower(null);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [difficulty]);

  const launchNextWave = () => {
    const g = gameRef.current;
    if (status !== 'playing' || g.spawnQueue > 0) return;
    if (g.wave >= 8) return;
    g.wave += 1;
    g.spawnQueue = 6 + g.wave * 2;
    g.spawnTimer = 10;
    setWave(g.wave);
    arcadeAudio.playPowerup();
  };

  const handleCanvasClick = (e) => {
    if (status !== 'playing') return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    const col = Math.floor(x / TILE);
    const row = Math.floor(y / TILE);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;

    const g = gameRef.current;
    const existing = g.towers.find((t) => t.col === col && t.row === row);
    if (existing) {
      setSelectedTower({ ...existing });
      return;
    }
    setSelectedTower(null);
    if (PATH_SET.has(`${col},${row}`)) return;

    const spec = TOWER_TYPES[selectedType];
    if (g.credits < spec.cost) return;
    g.credits -= spec.cost;
    setCredits(g.credits);
    g.towers.push({
      id: `${col}-${row}-${Date.now()}`,
      col,
      row,
      x: col * TILE + TILE / 2,
      y: row * TILE + TILE / 2,
      type: selectedType,
      level: 1,
      range: spec.range,
      damage: spec.damage,
      rate: spec.rate,
      color: spec.color,
      slow: spec.slow,
      cooldown: 0,
    });
    arcadeAudio.playClick();
  };

  const upgradeSelected = () => {
    const g = gameRef.current;
    if (!selectedTower) return;
    const t = g.towers.find((tw) => tw.id === selectedTower.id);
    if (!t || t.level >= 3) return;
    const cost = 60 * t.level;
    if (g.credits < cost) return;
    g.credits -= cost;
    t.level += 1;
    t.damage = Math.round(t.damage * 1.45);
    t.range += 16;
    setCredits(g.credits);
    setSelectedTower({ ...t });
    arcadeAudio.playPowerup();
  };

  const sellSelected = () => {
    const g = gameRef.current;
    if (!selectedTower) return;
    const idx = g.towers.findIndex((tw) => tw.id === selectedTower.id);
    if (idx === -1) return;
    const refund = Math.round((TOWER_TYPES[g.towers[idx].type].cost * g.towers[idx].level) * 0.6);
    g.towers.splice(idx, 1);
    g.credits += refund;
    setCredits(g.credits);
    setSelectedTower(null);
    arcadeAudio.playMove();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let rafId;
    const loop = () => {
      const g = gameRef.current;

      // Update logic when playing
      if (status === 'playing') {
        if (g.spawnQueue > 0) {
          g.spawnTimer -= 1;
          if (g.spawnTimer <= 0) {
            const hpMult = difficulty === 'Hard' ? 1.3 : difficulty === 'Easy' ? 0.8 : 1;
            const hp = Math.round((45 + g.wave * 24) * hpMult);
            g.enemies.push({
              pathIdx: 0,
              x: PATH_TILES[0][0] * TILE + TILE / 2,
              y: PATH_TILES[0][1] * TILE + TILE / 2,
              hp,
              maxHp: hp,
              speed: 1.15 + g.wave * 0.1,
              slowTimer: 0,
            });
            g.spawnQueue -= 1;
            g.spawnTimer = 34;
          }
        }

        // Move enemies
        for (let i = g.enemies.length - 1; i >= 0; i -= 1) {
          const en = g.enemies[i];
          if (en.slowTimer > 0) en.slowTimer -= 1;
          const spd = en.slowTimer > 0 ? en.speed * 0.55 : en.speed;
          const nextTile = PATH_TILES[en.pathIdx + 1];
          if (!nextTile) {
            g.enemies.splice(i, 1);
            g.lives -= 1;
            setLives(g.lives);
            arcadeAudio.playHit();
            if (g.lives <= 0) {
              arcadeAudio.playGameOver();
              setStatus('gameover');
              recordGameResult('tower-defense', g.score, { won: false });
            }
            continue;
          }
          const tx = nextTile[0] * TILE + TILE / 2;
          const ty = nextTile[1] * TILE + TILE / 2;
          const dx = tx - en.x;
          const dy = ty - en.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= spd) {
            en.x = tx;
            en.y = ty;
            en.pathIdx += 1;
          } else {
            en.x += (dx / dist) * spd;
            en.y += (dy / dist) * spd;
          }
        }

        // Towers fire
        g.towers.forEach((tw) => {
          if (tw.cooldown > 0) { tw.cooldown -= 1; return; }
          const target = g.enemies.find((en) => Math.hypot(en.x - tw.x, en.y - tw.y) <= tw.range);
          if (target) {
            target.hp -= tw.damage;
            if (tw.slow > 0) target.slowTimer = 55;
            tw.cooldown = tw.rate;
            g.bolts.push({ x1: tw.x, y1: tw.y, x2: target.x, y2: target.y, color: tw.color, life: 6 });
            if (target.hp <= 0) {
              const idx = g.enemies.indexOf(target);
              if (idx !== -1) g.enemies.splice(idx, 1);
              g.credits += 18;
              g.score += 35;
              setCredits(g.credits);
              setScore(g.score);
              arcadeAudio.playScore();
            }
          }
        });

        g.bolts = g.bolts.filter((b) => { b.life -= 1; return b.life > 0; });

        // Victory after Wave 8 cleared
        if (g.wave >= 8 && g.spawnQueue === 0 && g.enemies.length === 0 && g.lives > 0) {
          const finalScore = g.score + g.lives * 50;
          setScore(finalScore);
          setStatus('victory');
          arcadeAudio.playWin();
          recordGameResult('tower-defense', finalScore, { won: true });
        }
      }

      // Render
      ctx.fillStyle = '#060a19';
      ctx.fillRect(0, 0, W, H);

      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          const isPath = PATH_SET.has(`${c},${r}`);
          ctx.fillStyle = isPath ? '#1b2754' : '#0b122b';
          ctx.fillRect(c * TILE + 1, r * TILE + 1, TILE - 2, TILE - 2);
        }
      }

      // Towers
      g.towers.forEach((tw) => {
        if (selectedTower && selectedTower.id === tw.id) {
          ctx.strokeStyle = 'rgba(0,240,255,0.45)';
          ctx.beginPath();
          ctx.arc(tw.x, tw.y, tw.range, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = tw.color;
        ctx.fillRect(tw.x - 13, tw.y - 13, 26, 26);
        ctx.fillStyle = '#050814';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`L${tw.level}`, tw.x, tw.y + 4);
      });

      // Bolts
      g.bolts.forEach((b) => {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
      });

      // Enemies
      g.enemies.forEach((en) => {
        ctx.fillStyle = en.slowTimer > 0 ? '#38bdf8' : '#ef4444';
        ctx.beginPath();
        ctx.arc(en.x, en.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(en.x - 12, en.y - 18, 24 * Math.max(0, en.hp / en.maxHp), 4);
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [status, difficulty, selectedTower, recordGameResult]);

  return (
    <GameShell
      gameId="tower-defense"
      score={score}
      extraHud={[
        { label: 'Credits', value: `$${credits}`, color: 'var(--neon-amber)' },
        { label: 'Wave', value: `${wave}/8` },
        { label: 'Core HP', value: lives, color: 'var(--neon-pink)' },
      ]}
      difficulty={difficulty}
      onDifficultyChange={(d) => { setDifficulty(d); resetGame(d); }}
      paused={status === 'paused'}
      onTogglePause={() => setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s))}
      onRestart={() => resetGame(difficulty)}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Core Defended!' : 'Core Breached'}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10, justifyContent: 'center' }}>
        {Object.entries(TOWER_TYPES).map(([key, t]) => (
          <button
            key={key}
            className={`chip ${selectedType === key ? 'active' : ''}`}
            onClick={() => setSelectedType(key)}
          >
            {t.name} (${t.cost})
          </button>
        ))}
        <button className="btn btn-primary btn-sm" onClick={launchNextWave}>
          {wave === 0 ? 'Start Wave 1' : `Next Wave (${wave}/8)`}
        </button>
      </div>

      <canvas ref={canvasRef} width={W} height={H} onClick={handleCanvasClick} style={{ cursor: 'crosshair' }} />

      {selectedTower && (
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10 }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--neon-cyan)' }}>
            Selected: {TOWER_TYPES[selectedTower.type].name} Lv.{selectedTower.level}
          </span>
          {selectedTower.level < 3 && (
            <button className="btn btn-primary btn-sm" onClick={upgradeSelected}>
              Upgrade (${60 * selectedTower.level})
            </button>
          )}
          <button className="btn btn-danger btn-sm" onClick={sellSelected}>Sell</button>
        </div>
      )}
    </GameShell>
  );
}
