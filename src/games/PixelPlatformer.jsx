import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const W = 580;
const H = 360;

const LEVELS = [
  {
    name: 'Neon Rooftops',
    platforms: [
      { x: 0, y: 315, w: 220, h: 45 },
      { x: 265, y: 275, w: 130, h: 18 },
      { x: 430, y: 230, w: 140, h: 18 },
      { x: 615, y: 275, w: 170, h: 18 },
      { x: 825, y: 225, w: 140, h: 18 },
      { x: 1000, y: 315, w: 260, h: 45 },
    ],
    gems: [
      { x: 160, y: 280 }, { x: 320, y: 240 }, { x: 495, y: 192 },
      { x: 690, y: 240 }, { x: 890, y: 188 }, { x: 1080, y: 280 },
    ],
    spikes: [{ x: 660, y: 261, w: 28 }, { x: 1040, y: 301, w: 28 }],
    drones: [{ x: 700, y: 248, minX: 625, maxX: 760, vx: 1.5 }],
    goal: { x: 1185, y: 255 },
  },
  {
    name: 'Synth Skyline',
    platforms: [
      { x: 0, y: 315, w: 180, h: 45 },
      { x: 220, y: 265, w: 110, h: 18 },
      { x: 370, y: 210, w: 120, h: 18 },
      { x: 530, y: 165, w: 130, h: 18 },
      { x: 710, y: 225, w: 150, h: 18 },
      { x: 905, y: 180, w: 130, h: 18 },
      { x: 1075, y: 260, w: 230, h: 100 },
    ],
    gems: [
      { x: 270, y: 230 }, { x: 420, y: 175 }, { x: 590, y: 128 },
      { x: 780, y: 190 }, { x: 965, y: 144 }, { x: 1150, y: 224 },
    ],
    spikes: [{ x: 575, y: 151, w: 26 }, { x: 765, y: 211, w: 26 }],
    drones: [
      { x: 380, y: 184, minX: 372, maxX: 470, vx: 1.7 },
      { x: 1100, y: 232, minX: 1085, maxX: 1200, vx: 2.0 },
    ],
    goal: { x: 1245, y: 200 },
  },
  {
    name: 'Cyber Citadel',
    platforms: [
      { x: 0, y: 315, w: 160, h: 45 },
      { x: 205, y: 260, w: 95, h: 18 },
      { x: 345, y: 210, w: 95, h: 18 },
      { x: 485, y: 260, w: 120, h: 18 },
      { x: 650, y: 200, w: 130, h: 18 },
      { x: 830, y: 150, w: 120, h: 18 },
      { x: 995, y: 215, w: 140, h: 18 },
      { x: 1180, y: 280, w: 220, h: 80 },
    ],
    gems: [
      { x: 245, y: 224 }, { x: 390, y: 174 }, { x: 540, y: 224 },
      { x: 710, y: 164 }, { x: 885, y: 114 }, { x: 1060, y: 178 }, { x: 1240, y: 242 },
    ],
    spikes: [{ x: 530, y: 246, w: 26 }, { x: 695, y: 186, w: 26 }, { x: 1045, y: 201, w: 26 }],
    drones: [
      { x: 660, y: 174, minX: 655, maxX: 760, vx: 2.0 },
      { x: 1190, y: 252, minX: 1188, maxX: 1305, vx: 2.3 },
    ],
    goal: { x: 1340, y: 220 },
  },
];

export default function PixelPlatformer({ onBack }) {
  const { recordGameResult } = useArcade();
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [levelIdx, setLevelIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState('idle');

  const keysRef = useRef({ left: false, right: false });
  const gameRef = useRef(null);

  const loadLevel = useCallback((idx, currentScore, currentLives) => {
    const def = LEVELS[idx];
    gameRef.current = {
      levelIdx: idx,
      player: { x: 36, y: 260, w: 24, h: 28, vx: 0, vy: 0, grounded: false, jumpsLeft: 2 },
      platforms: def.platforms,
      gems: def.gems.map((g) => ({ ...g, taken: false })),
      spikes: def.spikes,
      drones: def.drones.map((d) => ({ ...d, w: 24, h: 20, alive: true })),
      goal: def.goal,
      camX: 0,
      score: currentScore,
      lives: currentLives,
    };
    setLevelIdx(idx);
    setScore(currentScore);
    setLives(currentLives);
  }, []);

  const startNew = useCallback(() => {
    loadLevel(0, 0, 3);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [loadLevel]);

  const triggerJump = useCallback(() => {
    const g = gameRef.current;
    if (!g || status !== 'playing') return;
    if (g.player.jumpsLeft > 0) {
      g.player.vy = -10.4;
      g.player.grounded = false;
      g.player.jumpsLeft -= 1;
      arcadeAudio.playTone(480, 0.08, 'triangle', 0.6, 720);
    }
  }, [status]);

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (status === 'playing') e.preventDefault();
        triggerJump();
      }
    };
    const up = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [status, triggerJump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      ctx.fillStyle = '#08061c';
      ctx.fillRect(0, 0, W, H);
      const g = gameRef.current;
      if (!g) return;

      ctx.save();
      ctx.translate(-g.camX, 0);

      // Platforms
      g.platforms.forEach((p) => {
        ctx.fillStyle = '#1b1d4a';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(p.x, p.y, p.w, 4);
      });

      // Spikes
      g.spikes.forEach((s) => {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y + 14);
        ctx.lineTo(s.x + s.w / 2, s.y);
        ctx.lineTo(s.x + s.w, s.y + 14);
        ctx.closePath();
        ctx.fill();
      });

      // Gems
      g.gems.forEach((gem) => {
        if (gem.taken) return;
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(gem.x, gem.y - 10);
        ctx.lineTo(gem.x + 8, gem.y);
        ctx.lineTo(gem.x, gem.y + 10);
        ctx.lineTo(gem.x - 8, gem.y);
        ctx.closePath();
        ctx.fill();
      });

      // Drones
      g.drones.forEach((d) => {
        if (!d.alive) return;
        ctx.fillStyle = '#ec4899';
        ctx.fillRect(d.x, d.y, d.w, d.h);
        ctx.fillStyle = '#fff';
        ctx.fillRect(d.x + 5, d.y + 6, 4, 4);
        ctx.fillRect(d.x + 15, d.y + 6, 4, 4);
      });

      // Goal Portal
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(g.goal.x, g.goal.y + 26, 16, 28, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Player
      const pl = g.player;
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.fillStyle = '#050814';
      ctx.fillRect(pl.x + 5, pl.y + 7, 4, 4);
      ctx.fillRect(pl.x + 15, pl.y + 7, 4, 4);

      ctx.restore();
    };

    draw();
    if (status !== 'playing') return;

    let rafId;
    const hurtPlayer = (g) => {
      g.lives -= 1;
      setLives(g.lives);
      arcadeAudio.playExplosion();
      if (g.lives <= 0) {
        arcadeAudio.playGameOver();
        setStatus('gameover');
        recordGameResult('pixel-platformer', g.score, { won: false });
      } else {
        g.player.x = 36;
        g.player.y = 250;
        g.player.vx = 0;
        g.player.vy = 0;
      }
    };

    const loop = () => {
      const g = gameRef.current;
      if (!g) return;
      const pl = g.player;

      pl.vx = keysRef.current.left ? -4.2 : keysRef.current.right ? 4.2 : 0;
      pl.vy += 0.52;
      pl.x = Math.max(0, pl.x + pl.vx);
      pl.y += pl.vy;
      pl.grounded = false;

      for (const p of g.platforms) {
        if (pl.x + pl.w > p.x && pl.x < p.x + p.w) {
          if (pl.vy >= 0 && pl.y + pl.h >= p.y && pl.y + pl.h - pl.vy <= p.y + 10) {
            pl.y = p.y - pl.h;
            pl.vy = 0;
            pl.grounded = true;
            pl.jumpsLeft = 2;
          }
        }
      }

      if (pl.y > H + 40) {
        hurtPlayer(g);
        if (g.lives <= 0) return;
      }

      // Gems
      g.gems.forEach((gem) => {
        if (!gem.taken && Math.hypot(pl.x + pl.w / 2 - gem.x, pl.y + pl.h / 2 - gem.y) < 22) {
          gem.taken = true;
          g.score += 50;
          setScore(g.score);
          arcadeAudio.playScore();
        }
      });

      // Spikes
      for (const s of g.spikes) {
        if (pl.x + pl.w > s.x + 4 && pl.x < s.x + s.w - 4 && pl.y + pl.h > s.y + 2 && pl.y < s.y + 14) {
          hurtPlayer(g);
          if (g.lives <= 0) return;
        }
      }

      // Drones
      for (const d of g.drones) {
        if (!d.alive) continue;
        d.x += d.vx;
        if (d.x < d.minX || d.x > d.maxX) d.vx *= -1;
        if (pl.x + pl.w > d.x && pl.x < d.x + d.w && pl.y + pl.h > d.y && pl.y < d.y + d.h) {
          if (pl.vy > 0 && pl.y + pl.h - pl.vy <= d.y + 10) {
            d.alive = false;
            pl.vy = -8;
            g.score += 75;
            setScore(g.score);
            arcadeAudio.playPowerup();
          } else {
            hurtPlayer(g);
            if (g.lives <= 0) return;
          }
        }
      }

      // Goal
      if (Math.hypot(pl.x + pl.w / 2 - g.goal.x, pl.y + pl.h / 2 - (g.goal.y + 26)) < 28) {
        g.score += 150;
        setScore(g.score);
        if (g.levelIdx + 1 < LEVELS.length) {
          arcadeAudio.playPowerup();
          loadLevel(g.levelIdx + 1, g.score, g.lives);
        } else {
          arcadeAudio.playWin();
          setStatus('victory');
          recordGameResult('pixel-platformer', g.score, { won: true });
          return;
        }
      }

      g.camX = Math.max(0, pl.x - W * 0.35);
      draw();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [status, loadLevel, recordGameResult]);

  return (
    <GameShell
      gameId="pixel-platformer"
      score={score}
      extraHud={[
        { label: 'Stage', value: `${levelIdx + 1}/${LEVELS.length}` },
        { label: 'Lives', value: '♥'.repeat(Math.max(0, lives)), color: 'var(--neon-pink)' },
      ]}
      paused={status === 'paused'}
      onTogglePause={() => setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s))}
      onRestart={startNew}
      onStart={startNew}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'All 3 Stages Cleared!' : 'Game Over'}
    >
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="touch-controls">
        <button
          className="touch-btn"
          onPointerDown={() => { keysRef.current.left = true; }}
          onPointerUp={() => { keysRef.current.left = false; }}
          onPointerLeave={() => { keysRef.current.left = false; }}
        >
          ◀ Run
        </button>
        <button
          className="touch-btn"
          style={{ background: 'rgba(168,85,247,0.25)', borderColor: 'var(--neon-purple)' }}
          onPointerDown={triggerJump}
        >
          ▲ JUMP
        </button>
        <button
          className="touch-btn"
          onPointerDown={() => { keysRef.current.right = true; }}
          onPointerUp={() => { keysRef.current.right = false; }}
          onPointerLeave={() => { keysRef.current.right = false; }}
        >
          Run ▶
        </button>
      </div>
    </GameShell>
  );
}
