import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const W = 400;
const H = 480;
const LANES = [80, 160, 240, 320];

export default function TurboRacer({ onBack }) {
  const { recordGameResult } = useArcade();
  const canvasRef = useRef(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [score, setScore] = useState(0);
  const [speedDisplay, setSpeedDisplay] = useState(120);
  const [status, setStatus] = useState('idle');

  const gameRef = useRef(null);

  const initGame = useCallback((diff = difficulty) => {
    const baseSpeed = diff === 'Hard' ? 6.2 : diff === 'Easy' ? 3.8 : 4.8;
    gameRef.current = {
      lane: 1,
      x: LANES[1],
      cars: [],
      coins: [],
      roadOffset: 0,
      speed: baseSpeed,
      spawnTimer: 20,
      coinTimer: 50,
      score: 0,
      frame: 0,
    };
    setScore(0);
    setSpeedDisplay(Math.round(baseSpeed * 30));
    setStatus('playing');
    arcadeAudio.playClick();
  }, [difficulty]);

  const moveLane = useCallback((delta) => {
    const g = gameRef.current;
    if (!g || status !== 'playing') return;
    g.lane = Math.max(0, Math.min(LANES.length - 1, g.lane + delta));
    arcadeAudio.playMove();
  }, [status]);

  useEffect(() => {
    const onKey = (e) => {
      if (status !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveLane(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, moveLane]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const drawCar = (x, y, color, isPlayer) => {
      ctx.fillStyle = color;
      ctx.fillRect(x - 18, y - 30, 36, 60);
      ctx.fillStyle = isPlayer ? '#00f0ff' : '#0b1026';
      ctx.fillRect(x - 12, y - 14, 24, 16);
      ctx.fillStyle = isPlayer ? '#fbbf24' : '#ef4444';
      ctx.fillRect(x - 14, isPlayer ? y - 30 : y + 24, 8, 5);
      ctx.fillRect(x + 6, isPlayer ? y - 30 : y + 24, 8, 5);
    };

    const draw = () => {
      ctx.fillStyle = '#060a18';
      ctx.fillRect(0, 0, W, H);

      // Highway surface
      ctx.fillStyle = '#111936';
      ctx.fillRect(36, 0, W - 72, H);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(36, 0);
      ctx.lineTo(36, H);
      ctx.moveTo(W - 36, 0);
      ctx.lineTo(W - 36, H);
      ctx.stroke();

      const g = gameRef.current;
      if (!g) return;

      // Dashed lane dividers
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([22, 22]);
      ctx.lineDashOffset = -g.roadOffset;
      [120, 200, 280].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, H);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Coins
      g.coins.forEach((c) => {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#050814';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('$', c.x, c.y + 4);
      });

      // Traffic cars
      g.cars.forEach((car) => drawCar(car.x, car.y, car.color, false));

      // Player car
      drawCar(g.x, H - 72, '#3b82f6', true);
    };

    draw();
    if (status !== 'playing') return;

    let rafId;
    const loop = () => {
      const g = gameRef.current;
      if (!g) return;
      g.frame += 1;
      g.roadOffset = (g.roadOffset + g.speed * 1.6) % 44;
      g.x += (LANES[g.lane] - g.x) * 0.28;

      if (g.frame % 12 === 0) {
        g.score += 5;
        setScore(g.score);
      }
      if (g.frame % 180 === 0) {
        g.speed = Math.min(11.5, g.speed + 0.35);
        setSpeedDisplay(Math.round(g.speed * 30));
      }

      g.spawnTimer -= 1;
      if (g.spawnTimer <= 0) {
        const lane = Math.floor(Math.random() * LANES.length);
        const colors = ['#ec4899', '#a855f7', '#ef4444', '#f97316'];
        g.cars.push({
          x: LANES[lane],
          y: -40,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
        g.spawnTimer = Math.max(18, Math.round(48 - g.speed * 2.5));
      }

      g.coinTimer -= 1;
      if (g.coinTimer <= 0) {
        const lane = Math.floor(Math.random() * LANES.length);
        g.coins.push({ x: LANES[lane], y: -24 });
        g.coinTimer = 65;
      }

      g.cars = g.cars.filter((c) => {
        c.y += g.speed;
        return c.y < H + 50;
      });
      g.coins = g.coins.filter((c) => {
        c.y += g.speed * 0.9;
        if (Math.abs(c.x - g.x) < 28 && Math.abs(c.y - (H - 72)) < 36) {
          g.score += 40;
          setScore(g.score);
          arcadeAudio.playScore();
          return false;
        }
        return c.y < H + 30;
      });

      for (const car of g.cars) {
        if (Math.abs(car.x - g.x) < 30 && Math.abs(car.y - (H - 72)) < 52) {
          arcadeAudio.playExplosion();
          arcadeAudio.playGameOver();
          setStatus('gameover');
          recordGameResult('turbo-racer', g.score, { won: g.score >= 400 });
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
      gameId="turbo-racer"
      score={score}
      extraHud={[{ label: 'Speed', value: `${speedDisplay} km/h` }]}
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
        <button className="touch-btn" onClick={() => moveLane(-1)}>◀ Lane Left</button>
        <button className="touch-btn" onClick={() => moveLane(1)}>Lane Right ▶</button>
      </div>
    </GameShell>
  );
}
