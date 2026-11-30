import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const GRID = 22;
const CELL = 22;
const SIZE = GRID * CELL;

const DIFF_SPEED = { Easy: 135, Medium: 105, Hard: 78 };

export default function NeonSnake({ onBack }) {
  const { recordGameResult } = useArcade();
  const canvasRef = useRef(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [status, setStatus] = useState('idle');

  const stateRef = useRef(null);

  const randomFreeCell = (occupied) => {
    for (let tries = 0; tries < 200; tries += 1) {
      const x = Math.floor(Math.random() * GRID);
      const y = Math.floor(Math.random() * GRID);
      if (!occupied.some((p) => p.x === x && p.y === y)) return { x, y };
    }
    return { x: 2, y: 2 };
  };

  const initGame = useCallback((diff = difficulty) => {
    const snake = [
      { x: 10, y: 11 },
      { x: 9, y: 11 },
      { x: 8, y: 11 },
    ];
    const obstacleCount = diff === 'Hard' ? 10 : diff === 'Medium' ? 6 : 3;
    const obstacles = [];
    for (let i = 0; i < obstacleCount; i += 1) {
      const pos = randomFreeCell([...snake, ...obstacles, { x: 11, y: 11 }, { x: 12, y: 11 }]);
      obstacles.push(pos);
    }
    const food = randomFreeCell([...snake, ...obstacles]);
    stateRef.current = {
      snake,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      obstacles,
      food,
      bonus: null,
      bonusTimer: 0,
      score: 0,
      speedMs: DIFF_SPEED[diff] || 105,
    };
    setScore(0);
    setLevel(1);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [difficulty]);

  const setDirection = useCallback((dx, dy) => {
    const st = stateRef.current;
    if (!st) return;
    if (st.dir.x === -dx && st.dir.y === -dy) return;
    st.nextDir = { x: dx, y: dy };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (status !== 'playing') return;
      const map = {
        ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
        ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
        ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
        ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
      };
      if (map[e.key]) {
        e.preventDefault();
        setDirection(...map[e.key]);
      } else if (e.key === ' ') {
        e.preventDefault();
        setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, setDirection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, SIZE, SIZE);

      ctx.strokeStyle = 'rgba(120, 160, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(SIZE, i * CELL);
        ctx.stroke();
      }

      const st = stateRef.current;
      if (!st) return;

      // Obstacles
      st.obstacles.forEach((ob) => {
        ctx.fillStyle = '#581c87';
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1.5;
        ctx.fillRect(ob.x * CELL + 2, ob.y * CELL + 2, CELL - 4, CELL - 4);
        ctx.strokeRect(ob.x * CELL + 2, ob.y * CELL + 2, CELL - 4, CELL - 4);
      });

      // Food
      ctx.fillStyle = '#ec4899';
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(st.food.x * CELL + CELL / 2, st.food.y * CELL + CELL / 2, CELL / 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Bonus orb
      if (st.bonus) {
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(st.bonus.x * CELL + CELL / 2, st.bonus.y * CELL + CELL / 2, CELL / 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Snake
      st.snake.forEach((seg, idx) => {
        const isHead = idx === 0;
        ctx.fillStyle = isHead ? '#00f0ff' : idx % 2 === 0 ? '#06b6d4' : '#3b82f6';
        ctx.shadowColor = isHead ? '#00f0ff' : 'transparent';
        ctx.shadowBlur = isHead ? 10 : 0;
        ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
        ctx.shadowBlur = 0;
      });
    };

    draw();
    if (status !== 'playing') return;

    let timerId;
    const tick = () => {
      const st = stateRef.current;
      if (!st) return;
      st.dir = st.nextDir;
      const head = { x: st.snake[0].x + st.dir.x, y: st.snake[0].y + st.dir.y };

      const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
      const hitSelf = st.snake.some((s) => s.x === head.x && s.y === head.y);
      const hitObstacle = st.obstacles.some((o) => o.x === head.x && o.y === head.y);

      if (hitWall || hitSelf || hitObstacle) {
        arcadeAudio.playGameOver();
        setStatus('gameover');
        recordGameResult('neon-snake', st.score, { won: st.score >= 120 });
        return;
      }

      st.snake.unshift(head);

      if (head.x === st.food.x && head.y === st.food.y) {
        st.score += 10;
        setScore(st.score);
        arcadeAudio.playScore();
        const newLvl = 1 + Math.floor(st.score / 60);
        setLevel(newLvl);
        st.speedMs = Math.max(48, (DIFF_SPEED[difficulty] || 105) - (newLvl - 1) * 7);
        st.food = randomFreeCell([...st.snake, ...st.obstacles, ...(st.bonus ? [st.bonus] : [])]);
        if (!st.bonus && Math.random() < 0.28) {
          st.bonus = randomFreeCell([...st.snake, ...st.obstacles, st.food]);
          st.bonusTimer = 45;
        }
      } else if (st.bonus && head.x === st.bonus.x && head.y === st.bonus.y) {
        st.score += 30;
        setScore(st.score);
        arcadeAudio.playPowerup();
        st.bonus = null;
      } else {
        st.snake.pop();
      }

      if (st.bonus) {
        st.bonusTimer -= 1;
        if (st.bonusTimer <= 0) st.bonus = null;
      }

      draw();
      timerId = setTimeout(tick, st.speedMs);
    };

    timerId = setTimeout(tick, stateRef.current?.speedMs || 105);
    return () => clearTimeout(timerId);
  }, [status, difficulty, recordGameResult]);

  return (
    <GameShell
      gameId="neon-snake"
      score={score}
      extraHud={[{ label: 'Speed Lv', value: level }]}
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
      <canvas ref={canvasRef} width={SIZE} height={SIZE} />
      <div className="touch-controls">
        <div className="dpad-grid">
          <div />
          <button className="touch-btn" onClick={() => setDirection(0, -1)} aria-label="Up">▲</button>
          <div />
          <button className="touch-btn" onClick={() => setDirection(-1, 0)} aria-label="Left">◀</button>
          <button className="touch-btn" onClick={() => setDirection(0, 1)} aria-label="Down">▼</button>
          <button className="touch-btn" onClick={() => setDirection(1, 0)} aria-label="Right">▶</button>
        </div>
      </div>
    </GameShell>
  );
}
