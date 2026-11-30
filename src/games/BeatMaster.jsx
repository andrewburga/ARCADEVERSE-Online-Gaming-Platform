import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const W = 400;
const H = 440;
const TARGET_Y = 376;
const LANE_KEYS = ['d', 'f', 'j', 'k'];
const LANE_COLORS = ['#00f0ff', '#a855f7', '#ec4899', '#3b82f6'];

export default function BeatMaster({ onBack }) {
  const { recordGameResult } = useArcade();
  const canvasRef = useRef(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [judgeText, setJudgeText] = useState('');
  const [timeLeft, setTimeLeft] = useState(35);
  const [status, setStatus] = useState('idle');

  const gameRef = useRef(null);

  const initGame = useCallback((diff = difficulty) => {
    const speed = diff === 'Hard' ? 5.8 : diff === 'Easy' ? 3.5 : 4.6;
    const spawnGap = diff === 'Hard' ? 22 : diff === 'Easy' ? 40 : 30;
    gameRef.current = {
      notes: [],
      laneFlash: [0, 0, 0, 0],
      speed,
      spawnGap,
      spawnTimer: 15,
      score: 0,
      combo: 0,
      maxCombo: 0,
      hits: 0,
      total: 0,
      patternIdx: 0,
      timeLeft: 35,
    };
    setScore(0);
    setCombo(0);
    setJudgeText('');
    setTimeLeft(35);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [difficulty]);

  const hitLane = useCallback((lane) => {
    const g = gameRef.current;
    if (!g || status !== 'playing') return;
    g.laneFlash[lane] = 10;

    let bestIdx = -1;
    let bestDist = Infinity;
    g.notes.forEach((n, idx) => {
      if (n.lane === lane) {
        const d = Math.abs(n.y - TARGET_Y);
        if (d < bestDist) { bestDist = d; bestIdx = idx; }
      }
    });

    if (bestIdx !== -1 && bestDist <= 42) {
      g.notes.splice(bestIdx, 1);
      g.combo += 1;
      g.maxCombo = Math.max(g.maxCombo, g.combo);
      g.hits += 1;
      g.total += 1;
      const mult = 1 + Math.floor(g.combo / 5) * 0.5;
      const pts = Math.round((bestDist <= 18 ? 100 : 50) * mult);
      g.score += pts;
      setScore(g.score);
      setCombo(g.combo);
      setJudgeText(bestDist <= 18 ? `PERFECT +${pts}` : `GOOD +${pts}`);
      arcadeAudio.playBeatNote(lane);
    } else {
      g.combo = 0;
      setCombo(0);
      setJudgeText('MISS');
      arcadeAudio.playHit();
    }
  }, [status]);

  useEffect(() => {
    const onKey = (e) => {
      if (status !== 'playing') return;
      const idx = LANE_KEYS.indexOf(e.key.toLowerCase());
      if (idx !== -1) {
        e.preventDefault();
        hitLane(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, hitLane]);

  useEffect(() => {
    if (status !== 'playing') return;
    const t = setInterval(() => {
      const g = gameRef.current;
      if (!g) return;
      g.timeLeft -= 1;
      setTimeLeft(g.timeLeft);
      if (g.timeLeft <= 0) {
        setStatus('victory');
        arcadeAudio.playWin();
        recordGameResult('beat-master', g.score, { won: g.score >= 600 });
      }
    }, 1000);
    return () => clearInterval(t);
  }, [status, recordGameResult]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const pattern = [0, 1, 2, 3, 2, 1, 0, 2, 3, 1, 0, 3, 2, 1, 3, 0];

    const draw = () => {
      ctx.fillStyle = '#070618';
      ctx.fillRect(0, 0, W, H);
      const g = gameRef.current;

      // Lanes
      for (let i = 0; i < 4; i += 1) {
        const lx = 20 + i * 90;
        ctx.fillStyle = g && g.laneFlash[i] > 0 ? `${LANE_COLORS[i]}33` : 'rgba(255,255,255,0.03)';
        ctx.fillRect(lx, 0, 82, H);
        ctx.strokeStyle = 'rgba(120,160,255,0.15)';
        ctx.strokeRect(lx, 0, 82, H);
      }

      // Target zone
      ctx.fillStyle = 'rgba(0,240,255,0.18)';
      ctx.fillRect(16, TARGET_Y - 12, W - 32, 24);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(16, TARGET_Y - 12, W - 32, 24);

      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = LANE_COLORS[i];
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(LANE_KEYS[i].toUpperCase(), 61 + i * 90, TARGET_Y + 6);
      }

      if (!g) return;
      g.notes.forEach((n) => {
        const lx = 26 + n.lane * 90;
        ctx.fillStyle = LANE_COLORS[n.lane];
        ctx.fillRect(lx, n.y - 9, 70, 18);
      });
    };

    draw();
    if (status !== 'playing') return;

    let rafId;
    const loop = () => {
      const g = gameRef.current;
      if (!g) return;

      for (let i = 0; i < 4; i += 1) {
        if (g.laneFlash[i] > 0) g.laneFlash[i] -= 1;
      }

      g.spawnTimer -= 1;
      if (g.spawnTimer <= 0) {
        const lane = Math.random() < 0.7 ? pattern[g.patternIdx % pattern.length] : Math.floor(Math.random() * 4);
        g.patternIdx += 1;
        g.notes.push({ lane, y: -12 });
        g.spawnTimer = g.spawnGap;
      }

      g.notes = g.notes.filter((n) => {
        n.y += g.speed;
        if (n.y > H + 10) {
          g.combo = 0;
          g.total += 1;
          setCombo(0);
          return false;
        }
        return true;
      });

      draw();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [status]);

  return (
    <GameShell
      gameId="beat-master"
      score={score}
      extraHud={[
        { label: 'Combo', value: `${combo}x`, color: 'var(--neon-pink)' },
        { label: 'Time', value: `${timeLeft}s` },
      ]}
      difficulty={difficulty}
      onDifficultyChange={(d) => { setDifficulty(d); initGame(d); }}
      paused={status === 'paused'}
      onTogglePause={() => setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s))}
      onRestart={() => initGame(difficulty)}
      onStart={() => initGame(difficulty)}
      onBack={onBack}
      status={status}
      statusTitle="Track Complete!"
    >
      <div style={{ height: 22, fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--neon-cyan)', marginBottom: 6 }}>
        {judgeText}
      </div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="touch-controls">
        {LANE_KEYS.map((k, idx) => (
          <button
            key={k}
            className="touch-btn"
            style={{ borderColor: LANE_COLORS[idx], color: LANE_COLORS[idx], minWidth: 66 }}
            onPointerDown={() => hitLane(idx)}
          >
            {k.toUpperCase()}
          </button>
        ))}
      </div>
    </GameShell>
  );
}
