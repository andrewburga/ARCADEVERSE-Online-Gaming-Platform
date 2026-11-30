import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const W = 540;
const H = 420;

export default function Breakout({ onBack }) {
  const { recordGameResult } = useArcade();
  const canvasRef = useRef(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState('idle');

  const keysRef = useRef({ left: false, right: false });
  const gameRef = useRef(null);

  const buildBricks = (lvl) => {
    const bricks = [];
    const rows = 3 + lvl;
    const cols = 8;
    const colors = ['#ec4899', '#a855f7', '#3b82f6', '#00f0ff', '#22c55e', '#fbbf24'];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (lvl === 2 && (r + c) % 5 === 0) continue;
        bricks.push({
          x: 24 + c * 62,
          y: 44 + r * 24,
          w: 56,
          h: 18,
          hp: r === 0 && lvl >= 2 ? 2 : 1,
          color: colors[r % colors.length],
        });
      }
    }
    return bricks;
  };

  const initGame = useCallback((diff = difficulty) => {
    const speed = diff === 'Hard' ? 5.2 : diff === 'Easy' ? 3.5 : 4.2;
    gameRef.current = {
      paddleX: W / 2 - 48,
      paddleW: 96,
      balls: [{ x: W / 2, y: H - 64, vx: speed * 0.75, vy: -speed }],
      bricks: buildBricks(1),
      powerups: [],
      score: 0,
      level: 1,
      lives: 3,
      baseSpeed: speed,
    };
    setScore(0);
    setLevel(1);
    setLives(3);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [difficulty]);

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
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
  }, []);

  const handlePointerMove = (e) => {
    const canvas = canvasRef.current;
    const g = gameRef.current;
    if (!canvas || !g || status !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * W;
    g.paddleX = Math.max(8, Math.min(W - g.paddleW - 8, rx - g.paddleW / 2));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, W, H);
      const g = gameRef.current;
      if (!g) return;

      // Bricks
      g.bricks.forEach((b) => {
        ctx.fillStyle = b.color;
        ctx.globalAlpha = b.hp > 1 ? 1 : 0.85;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        if (b.hp > 1) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
        }
        ctx.globalAlpha = 1;
      });

      // Powerups
      g.powerups.forEach((p) => {
        ctx.fillStyle = p.type === 'wide' ? '#00f0ff' : p.type === 'multi' ? '#fbbf24' : '#22c55e';
        ctx.fillRect(p.x - 14, p.y - 8, 28, 16);
        ctx.fillStyle = '#050814';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.type === 'wide' ? 'W' : p.type === 'multi' ? 'M' : '+1', p.x, p.y + 3);
      });

      // Paddle
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(g.paddleX, H - 30, g.paddleW, 12);

      // Balls
      g.balls.forEach((ball) => {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    };

    draw();
    if (status !== 'playing') return;

    let rafId;
    const loop = () => {
      const g = gameRef.current;
      if (!g) return;

      if (keysRef.current.left) g.paddleX = Math.max(8, g.paddleX - 6.5);
      if (keysRef.current.right) g.paddleX = Math.min(W - g.paddleW - 8, g.paddleX + 6.5);

      g.balls.forEach((ball) => {
        ball.x += ball.vx;
        ball.y += ball.vy;

        if (ball.x <= 7 || ball.x >= W - 7) {
          ball.vx *= -1;
          arcadeAudio.playMove();
        }
        if (ball.y <= 7) {
          ball.vy = Math.abs(ball.vy);
          arcadeAudio.playMove();
        }

        // Paddle bounce
        if (ball.vy > 0 && ball.y >= H - 37 && ball.y <= H - 20 && ball.x >= g.paddleX - 6 && ball.x <= g.paddleX + g.paddleW + 6) {
          const hitPos = (ball.x - (g.paddleX + g.paddleW / 2)) / (g.paddleW / 2);
          ball.vx = hitPos * g.baseSpeed * 1.15;
          ball.vy = -Math.abs(ball.vy);
          arcadeAudio.playTone(460, 0.05, 'triangle', 0.6);
        }

        // Brick collisions
        for (let i = g.bricks.length - 1; i >= 0; i -= 1) {
          const br = g.bricks[i];
          if (ball.x + 7 > br.x && ball.x - 7 < br.x + br.w && ball.y + 7 > br.y && ball.y - 7 < br.y + br.h) {
            ball.vy *= -1;
            br.hp -= 1;
            if (br.hp <= 0) {
              g.bricks.splice(i, 1);
              g.score += 25;
              setScore(g.score);
              arcadeAudio.playScore();
              if (Math.random() < 0.2) {
                const types = ['wide', 'multi', 'life'];
                g.powerups.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, type: types[Math.floor(Math.random() * types.length)] });
              }
            } else {
              arcadeAudio.playHit();
            }
            break;
          }
        }
      });

      // Powerups fall
      g.powerups = g.powerups.filter((p) => {
        p.y += 2.6;
        if (p.y >= H - 36 && p.y <= H - 18 && p.x >= g.paddleX && p.x <= g.paddleX + g.paddleW) {
          arcadeAudio.playPowerup();
          if (p.type === 'wide') g.paddleW = Math.min(156, g.paddleW + 24);
          if (p.type === 'life') {
            g.lives += 1;
            setLives(g.lives);
          }
          if (p.type === 'multi' && g.balls.length < 4 && g.balls[0]) {
            const b = g.balls[0];
            g.balls.push({ x: b.x, y: b.y, vx: -b.vx, vy: -Math.abs(b.vy) });
          }
          return false;
        }
        return p.y < H + 20;
      });

      // Lost balls
      g.balls = g.balls.filter((b) => b.y < H + 12);
      if (g.balls.length === 0) {
        g.lives -= 1;
        setLives(g.lives);
        arcadeAudio.playExplosion();
        if (g.lives <= 0) {
          arcadeAudio.playGameOver();
          setStatus('gameover');
          recordGameResult('breakout', g.score, { won: false });
          return;
        }
        g.paddleW = 96;
        g.balls = [{ x: g.paddleX + g.paddleW / 2, y: H - 54, vx: g.baseSpeed * 0.7, vy: -g.baseSpeed }];
      }

      // Level clear
      if (g.bricks.length === 0) {
        if (g.level < 3) {
          g.level += 1;
          setLevel(g.level);
          g.bricks = buildBricks(g.level);
          g.balls = [{ x: W / 2, y: H - 64, vx: g.baseSpeed * 0.8, vy: -(g.baseSpeed + 0.4) }];
          arcadeAudio.playPowerup();
        } else {
          arcadeAudio.playWin();
          setStatus('victory');
          recordGameResult('breakout', g.score + 200, { won: true });
          return;
        }
      }

      draw();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [status, recordGameResult]);

  return (
    <GameShell
      gameId="breakout"
      score={score}
      extraHud={[
        { label: 'Level', value: `${level}/3` },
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
      statusTitle={status === 'victory' ? 'All Walls Shattered!' : 'Game Over'}
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onPointerMove={handlePointerMove}
        style={{ cursor: 'ew-resize' }}
      />
      <div className="touch-controls">
        <button
          className="touch-btn"
          onPointerDown={() => { keysRef.current.left = true; }}
          onPointerUp={() => { keysRef.current.left = false; }}
          onPointerLeave={() => { keysRef.current.left = false; }}
        >
          ◀ Paddle Left
        </button>
        <button
          className="touch-btn"
          onPointerDown={() => { keysRef.current.right = true; }}
          onPointerUp={() => { keysRef.current.right = false; }}
          onPointerLeave={() => { keysRef.current.right = false; }}
        >
          Paddle Right ▶
        </button>
      </div>
    </GameShell>
  );
}
