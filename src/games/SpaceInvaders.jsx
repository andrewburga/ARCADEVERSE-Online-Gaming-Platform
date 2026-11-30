import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const W = 560;
const H = 440;

export default function SpaceInvaders({ onBack }) {
  const { recordGameResult } = useArcade();
  const canvasRef = useRef(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState('idle');

  const keysRef = useRef({ left: false, right: false, fire: false });
  const gameRef = useRef(null);

  const createWave = (waveNum) => {
    const aliens = [];
    const rows = Math.min(5, 3 + Math.floor((waveNum - 1) / 2));
    const cols = 8;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        aliens.push({
          x: 60 + c * 54,
          y: 44 + r * 36,
          w: 32,
          h: 22,
          alive: true,
          color: r === 0 ? '#ec4899' : r === 1 ? '#a855f7' : '#00f0ff',
          pts: (rows - r) * 15,
        });
      }
    }
    return aliens;
  };

  const initGame = useCallback((diff = difficulty) => {
    const shields = [90, 235, 380].map((x) => ({ x, y: H - 102, w: 72, h: 16, hp: 6 }));
    gameRef.current = {
      playerX: W / 2 - 20,
      bullets: [],
      enemyBullets: [],
      aliens: createWave(1),
      alienDir: 1,
      alienSpeed: diff === 'Hard' ? 1.55 : diff === 'Easy' ? 0.85 : 1.15,
      fireCooldown: 0,
      enemyFireTimer: 50,
      shields,
      score: 0,
      lives: 3,
      wave: 1,
      stars: Array.from({ length: 45 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + 0.5 })),
    };
    setScore(0);
    setWave(1);
    setLives(3);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [difficulty]);

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === ' ') {
        if (status === 'playing') e.preventDefault();
        keysRef.current.fire = true;
      }
    };
    const up = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      if (e.key === ' ') keysRef.current.fire = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      ctx.fillStyle = '#040713';
      ctx.fillRect(0, 0, W, H);
      const g = gameRef.current;
      if (!g) return;

      // Stars
      ctx.fillStyle = 'rgba(200,220,255,0.5)';
      g.stars.forEach((s) => ctx.fillRect(s.x, s.y, s.r, s.r));

      // Shields
      g.shields.forEach((sh) => {
        if (sh.hp <= 0) return;
        ctx.fillStyle = `rgba(0, 240, 255, ${0.25 + sh.hp * 0.12})`;
        ctx.strokeStyle = '#00f0ff';
        ctx.fillRect(sh.x, sh.y, sh.w, sh.h);
        ctx.strokeRect(sh.x, sh.y, sh.w, sh.h);
      });

      // Player ship
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.moveTo(g.playerX + 20, H - 52);
      ctx.lineTo(g.playerX + 40, H - 24);
      ctx.lineTo(g.playerX, H - 24);
      ctx.closePath();
      ctx.fill();

      // Aliens
      g.aliens.forEach((a) => {
        if (!a.alive) return;
        ctx.fillStyle = a.color;
        ctx.fillRect(a.x + 4, a.y, a.w - 8, 10);
        ctx.fillRect(a.x, a.y + 8, a.w, 10);
        ctx.fillStyle = '#040713';
        ctx.fillRect(a.x + 7, a.y + 9, 4, 4);
        ctx.fillRect(a.x + a.w - 11, a.y + 9, 4, 4);
      });

      // Bullets
      ctx.fillStyle = '#00f0ff';
      g.bullets.forEach((b) => ctx.fillRect(b.x, b.y, 4, 12));
      ctx.fillStyle = '#ec4899';
      g.enemyBullets.forEach((b) => ctx.fillRect(b.x, b.y, 4, 12));
    };

    draw();
    if (status !== 'playing') return;

    let rafId;
    const loop = () => {
      const g = gameRef.current;
      if (!g) return;

      if (keysRef.current.left) g.playerX = Math.max(10, g.playerX - 5.2);
      if (keysRef.current.right) g.playerX = Math.min(W - 50, g.playerX + 5.2);
      if (g.fireCooldown > 0) g.fireCooldown -= 1;
      if (keysRef.current.fire && g.fireCooldown <= 0) {
        g.bullets.push({ x: g.playerX + 18, y: H - 56 });
        g.fireCooldown = 14;
        arcadeAudio.playTone(760, 0.05, 'square', 0.4, 420);
      }

      // Move bullets
      g.bullets = g.bullets.filter((b) => {
        b.y -= 7.5;
        return b.y > -12;
      });
      g.enemyBullets = g.enemyBullets.filter((b) => {
        b.y += difficulty === 'Hard' ? 5.2 : 4.1;
        return b.y < H + 12;
      });

      // Move aliens
      const aliveAliens = g.aliens.filter((a) => a.alive);
      if (aliveAliens.length === 0) {
        g.wave += 1;
        g.aliens = createWave(g.wave);
        g.alienSpeed += 0.25;
        setWave(g.wave);
        arcadeAudio.playPowerup();
      } else {
        let hitEdge = false;
        const speedBoost = 1 + (1 - aliveAliens.length / g.aliens.length) * 0.85;
        aliveAliens.forEach((a) => {
          a.x += g.alienDir * g.alienSpeed * speedBoost;
          if (a.x <= 12 || a.x + a.w >= W - 12) hitEdge = true;
        });
        if (hitEdge) {
          g.alienDir *= -1;
          aliveAliens.forEach((a) => {
            a.y += 16;
          });
        }

        // Alien breach check
        if (aliveAliens.some((a) => a.y + a.h >= H - 56)) {
          arcadeAudio.playGameOver();
          setStatus('gameover');
          recordGameResult('space-invaders', g.score, { won: g.wave >= 3 });
          return;
        }

        // Enemy firing
        g.enemyFireTimer -= 1;
        if (g.enemyFireTimer <= 0) {
          const shooter = aliveAliens[Math.floor(Math.random() * aliveAliens.length)];
          g.enemyBullets.push({ x: shooter.x + shooter.w / 2, y: shooter.y + shooter.h });
          g.enemyFireTimer = Math.max(18, (difficulty === 'Hard' ? 32 : 48) - g.wave * 3);
        }
      }

      // Collisions: player bullets vs aliens
      g.bullets = g.bullets.filter((b) => {
        for (let i = 0; i < g.aliens.length; i += 1) {
          const a = g.aliens[i];
          if (a.alive && b.x < a.x + a.w && b.x + 4 > a.x && b.y < a.y + a.h && b.y + 12 > a.y) {
            a.alive = false;
            g.score += a.pts;
            setScore(g.score);
            arcadeAudio.playScore();
            return false;
          }
        }
        return true;
      });

      // Enemy bullets vs shields & player
      g.enemyBullets = g.enemyBullets.filter((b) => {
        for (const sh of g.shields) {
          if (sh.hp > 0 && b.x < sh.x + sh.w && b.x + 4 > sh.x && b.y + 12 > sh.y && b.y < sh.y + sh.h) {
            sh.hp -= 1;
            arcadeAudio.playHit();
            return false;
          }
        }
        if (b.x < g.playerX + 40 && b.x + 4 > g.playerX && b.y + 12 > H - 52 && b.y < H - 24) {
          g.lives -= 1;
          setLives(g.lives);
          arcadeAudio.playExplosion();
          if (g.lives <= 0) {
            arcadeAudio.playGameOver();
            setStatus('gameover');
            recordGameResult('space-invaders', g.score, { won: g.wave >= 3 });
          }
          return false;
        }
        return true;
      });

      draw();
      if (g.lives > 0) rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [status, difficulty, recordGameResult]);

  return (
    <GameShell
      gameId="space-invaders"
      score={score}
      extraHud={[
        { label: 'Wave', value: wave },
        { label: 'Lives', value: '♥'.repeat(Math.max(0, lives)), color: 'var(--neon-pink)' },
      ]}
      difficulty={difficulty}
      onDifficultyChange={(d) => {
        setDifficulty(d);
        initGame(d);
      }}
      paused={status === 'paused'}
      onTogglePause={() => setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s))}
      onRestart={() => initGame(difficulty)}
      onStart={() => initGame(difficulty)}
      onBack={onBack}
      status={status}
    >
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="touch-controls">
        <button
          className="touch-btn"
          onPointerDown={() => { keysRef.current.left = true; }}
          onPointerUp={() => { keysRef.current.left = false; }}
          onPointerLeave={() => { keysRef.current.left = false; }}
        >
          ◀ Left
        </button>
        <button
          className="touch-btn"
          style={{ background: 'rgba(236,72,153,0.22)', borderColor: 'var(--neon-pink)' }}
          onPointerDown={() => { keysRef.current.fire = true; }}
          onPointerUp={() => { keysRef.current.fire = false; }}
          onPointerLeave={() => { keysRef.current.fire = false; }}
        >
          ⚡ FIRE
        </button>
        <button
          className="touch-btn"
          onPointerDown={() => { keysRef.current.right = true; }}
          onPointerUp={() => { keysRef.current.right = false; }}
          onPointerLeave={() => { keysRef.current.right = false; }}
        >
          Right ▶
        </button>
      </div>
    </GameShell>
  );
}
