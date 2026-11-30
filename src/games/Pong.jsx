import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const W = 560;
const H = 360;
const PADDLE_H = 74;
const WIN_POINTS = 7;

export default function Pong({ onBack }) {
  const { recordGameResult } = useArcade();
  const canvasRef = useRef(null);
  const [mode, setMode] = useState('ai'); // 'ai' | '2p'
  const [difficulty, setDifficulty] = useState('Medium');
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [status, setStatus] = useState('idle');

  const keysRef = useRef({ w: false, s: false, up: false, down: false });
  const gameRef = useRef(null);

  const resetBall = (dir = 1) => ({
    x: W / 2,
    y: H / 2,
    vx: 4.5 * dir,
    vy: (Math.random() - 0.5) * 4.5,
  });

  const initGame = useCallback(() => {
    gameRef.current = {
      p1Y: H / 2 - PADDLE_H / 2,
      p2Y: H / 2 - PADDLE_H / 2,
      ball: resetBall(Math.random() < 0.5 ? 1 : -1),
      p1: 0,
      p2: 0,
    };
    setP1Score(0);
    setP2Score(0);
    setStatus('playing');
    arcadeAudio.playClick();
  }, []);

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'w' || e.key === 'W') keysRef.current.w = true;
      if (e.key === 's' || e.key === 'S') keysRef.current.s = true;
      if (e.key === 'ArrowUp') { if (status === 'playing') e.preventDefault(); keysRef.current.up = true; }
      if (e.key === 'ArrowDown') { if (status === 'playing') e.preventDefault(); keysRef.current.down = true; }
    };
    const up = (e) => {
      if (e.key === 'w' || e.key === 'W') keysRef.current.w = false;
      if (e.key === 's' || e.key === 'S') keysRef.current.s = false;
      if (e.key === 'ArrowUp') keysRef.current.up = false;
      if (e.key === 'ArrowDown') keysRef.current.down = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [status]);

  const handlePointerMove = (e) => {
    if (status !== 'playing' || !gameRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const ry = ((e.clientY - rect.top) / rect.height) * H;
    gameRef.current.p1Y = Math.max(8, Math.min(H - PADDLE_H - 8, ry - PADDLE_H / 2));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(120,160,255,0.22)';
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, H);
      ctx.stroke();
      ctx.setLineDash([]);

      const g = gameRef.current;
      if (!g) return;

      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(18, g.p1Y, 12, PADDLE_H);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(W - 30, g.p2Y, 12, PADDLE_H);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(g.ball.x, g.ball.y, 8, 0, Math.PI * 2);
      ctx.fill();
    };

    draw();
    if (status !== 'playing') return;

    let rafId;
    const aiSpeed = difficulty === 'Hard' ? 5.2 : difficulty === 'Easy' ? 2.8 : 4.0;

    const loop = () => {
      const g = gameRef.current;
      if (!g) return;

      if (keysRef.current.w) g.p1Y = Math.max(8, g.p1Y - 5.5);
      if (keysRef.current.s) g.p1Y = Math.min(H - PADDLE_H - 8, g.p1Y + 5.5);

      if (mode === '2p') {
        if (keysRef.current.up) g.p2Y = Math.max(8, g.p2Y - 5.5);
        if (keysRef.current.down) g.p2Y = Math.min(H - PADDLE_H - 8, g.p2Y + 5.5);
      } else {
        const target = g.ball.y - PADDLE_H / 2;
        if (g.p2Y < target - 6) g.p2Y = Math.min(H - PADDLE_H - 8, g.p2Y + aiSpeed);
        if (g.p2Y > target + 6) g.p2Y = Math.max(8, g.p2Y - aiSpeed);
      }

      const b = g.ball;
      b.x += b.vx;
      b.y += b.vy;

      if (b.y <= 8 || b.y >= H - 8) {
        b.vy *= -1;
        arcadeAudio.playMove();
      }

      // Left paddle
      if (b.vx < 0 && b.x <= 38 && b.x >= 20 && b.y >= g.p1Y - 6 && b.y <= g.p1Y + PADDLE_H + 6) {
        b.vx = Math.min(9.5, Math.abs(b.vx) * 1.05);
        b.vy = ((b.y - (g.p1Y + PADDLE_H / 2)) / (PADDLE_H / 2)) * 5.2;
        arcadeAudio.playTone(460, 0.05, 'triangle', 0.6);
      }
      // Right paddle
      if (b.vx > 0 && b.x >= W - 38 && b.x <= W - 20 && b.y >= g.p2Y - 6 && b.y <= g.p2Y + PADDLE_H + 6) {
        b.vx = -Math.min(9.5, Math.abs(b.vx) * 1.05);
        b.vy = ((b.y - (g.p2Y + PADDLE_H / 2)) / (PADDLE_H / 2)) * 5.2;
        arcadeAudio.playTone(380, 0.05, 'triangle', 0.6);
      }

      if (b.x < 0) {
        g.p2 += 1;
        setP2Score(g.p2);
        arcadeAudio.playHit();
        if (g.p2 >= WIN_POINTS) {
          const won = mode === '2p';
          setStatus(won ? 'victory' : 'gameover');
          if (won) arcadeAudio.playWin(); else arcadeAudio.playGameOver();
          recordGameResult('pong', g.p1 * 30, { won });
          return;
        }
        g.ball = resetBall(1);
      } else if (b.x > W) {
        g.p1 += 1;
        setP1Score(g.p1);
        arcadeAudio.playScore();
        if (g.p1 >= WIN_POINTS) {
          setStatus('victory');
          arcadeAudio.playWin();
          recordGameResult('pong', g.p1 * 35 + (WIN_POINTS - g.p2) * 15, { won: true });
          return;
        }
        g.ball = resetBall(-1);
      }

      draw();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [status, mode, difficulty, recordGameResult]);

  return (
    <GameShell
      gameId="pong"
      score={p1Score * 35}
      extraHud={[
        { label: 'P1', value: p1Score, color: 'var(--neon-cyan)' },
        { label: mode === 'ai' ? 'AI' : 'P2', value: p2Score, color: 'var(--neon-pink)' },
      ]}
      difficulty={difficulty}
      onDifficultyChange={(d) => { setDifficulty(d); }}
      paused={status === 'paused'}
      onTogglePause={() => setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s))}
      onRestart={initGame}
      onStart={initGame}
      onBack={onBack}
      status={status}
      statusTitle={p1Score >= WIN_POINTS ? 'Player 1 Wins!' : mode === '2p' ? 'Player 2 Wins!' : 'AI Wins'}
      statusMessage={`Final Score: ${p1Score} - ${p2Score}`}
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <button className={`chip ${mode === 'ai' ? 'active' : ''}`} onClick={() => { setMode('ai'); initGame(); }}>
          vs Computer
        </button>
        <button className={`chip ${mode === '2p' ? 'active' : ''}`} onClick={() => { setMode('2p'); initGame(); }}>
          Local 2-Player
        </button>
      </div>
      <canvas ref={canvasRef} width={W} height={H} onPointerMove={handlePointerMove} />
      <div className="touch-controls">
        <button
          className="touch-btn"
          onPointerDown={() => { keysRef.current.w = true; }}
          onPointerUp={() => { keysRef.current.w = false; }}
          onPointerLeave={() => { keysRef.current.w = false; }}
        >
          P1 ▲
        </button>
        <button
          className="touch-btn"
          onPointerDown={() => { keysRef.current.s = true; }}
          onPointerUp={() => { keysRef.current.s = false; }}
          onPointerLeave={() => { keysRef.current.s = false; }}
        >
          P1 ▼
        </button>
        {mode === '2p' && (
          <>
            <button
              className="touch-btn"
              onPointerDown={() => { keysRef.current.up = true; }}
              onPointerUp={() => { keysRef.current.up = false; }}
              onPointerLeave={() => { keysRef.current.up = false; }}
            >
              P2 ▲
            </button>
            <button
              className="touch-btn"
              onPointerDown={() => { keysRef.current.down = true; }}
              onPointerUp={() => { keysRef.current.down = false; }}
              onPointerLeave={() => { keysRef.current.down = false; }}
            >
              P2 ▼
            </button>
          </>
        )}
      </div>
    </GameShell>
  );
}
