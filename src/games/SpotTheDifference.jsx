import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const ROUNDS = [
  {
    name: 'Cyber Skyline',
    diffs: [
      { id: 'moon', x: 52, y: 42, r: 22, label: 'Moon Color' },
      { id: 'window', x: 112, y: 118, r: 18, label: 'Missing Tower Window' },
      { id: 'antenna', x: 186, y: 50, r: 20, label: 'Antenna Beacon' },
      { id: 'car', x: 240, y: 182, r: 24, label: 'Hovercar Direction' },
      { id: 'star', x: 268, y: 46, r: 18, label: 'Extra Star' },
    ],
    render: (isRight) => (
      <g>
        <rect width="300" height="220" fill="#090f28" />
        <circle cx="52" cy="42" r="18" fill={isRight ? '#ec4899' : '#fbbf24'} />
        <circle cx="130" cy="30" r="2.5" fill="#fff" />
        {isRight && <circle cx="268" cy="46" r="4" fill="#00f0ff" />}
        {/* Buildings */}
        <rect x="24" y="100" width="54" height="120" fill="#172554" />
        <rect x="92" y="76" width="58" height="144" fill="#1e1b4b" />
        <rect x="104" y="92" width="14" height="14" fill="#00f0ff" />
        {!isRight && <rect x="104" y="114" width="14" height="14" fill="#00f0ff" />}
        <rect x="126" y="92" width="14" height="14" fill="#a855f7" />
        <rect x="164" y="62" width="50" height="158" fill="#132248" />
        <line x1="186" y1="62" x2="186" y2="42" stroke="#9fb0d6" strokeWidth="3" />
        {isRight && <circle cx="186" cy="42" r="5" fill="#ef4444" />}
        <rect x="230" y="96" width="54" height="124" fill="#1e293b" />
        {/* Hovercar */}
        <rect x="224" y="176" width="32" height="12" rx="5" fill={isRight ? '#22c55e' : '#00f0ff'} />
      </g>
    ),
  },
  {
    name: 'Orbital Station',
    diffs: [
      { id: 'planet', x: 64, y: 66, r: 26, label: 'Planet Ring' },
      { id: 'panel', x: 148, y: 108, r: 22, label: 'Solar Panel Color' },
      { id: 'pod', x: 222, y: 80, r: 20, label: 'Docked Shuttle' },
      { id: 'meteor', x: 248, y: 170, r: 22, label: 'Asteroid' },
      { id: 'core', x: 148, y: 158, r: 20, label: 'Core Glow' },
    ],
    render: (isRight) => (
      <g>
        <rect width="300" height="220" fill="#040715" />
        <circle cx="64" cy="66" r="22" fill="#a855f7" />
        {!isRight && <ellipse cx="64" cy="66" rx="34" ry="8" fill="none" stroke="#00f0ff" strokeWidth="3" />}
        <rect x="128" y="92" width="40" height="32" rx="6" fill={isRight ? '#f59e0b' : '#3b82f6'} />
        <rect x="82" y="102" width="46" height="12" fill="#0ea5e9" />
        <rect x="168" y="102" width="46" height="12" fill="#0ea5e9" />
        {isRight && <polygon points="222,68 236,88 208,88" fill="#ec4899" />}
        <circle cx="148" cy="158" r="14" fill={isRight ? '#22c55e' : '#ef4444'} />
        {!isRight && <circle cx="248" cy="170" r="12" fill="#64748b" />}
      </g>
    ),
  },
  {
    name: 'Neon Arcade',
    diffs: [
      { id: 'sign', x: 150, y: 34, r: 28, label: 'Sign Color' },
      { id: 'screen', x: 76, y: 112, r: 22, label: 'Cabinet Screen' },
      { id: 'joy', x: 150, y: 142, r: 20, label: 'Joystick Top' },
      { id: 'trophy', x: 228, y: 92, r: 22, label: 'Shelf Trophy' },
      { id: 'rug', x: 150, y: 196, r: 26, label: 'Floor Mat' },
    ],
    render: (isRight) => (
      <g>
        <rect width="300" height="220" fill="#0b0820" />
        <rect x="92" y="18" width="116" height="28" rx="6" fill={isRight ? '#ec4899' : '#00f0ff'} />
        <text x="150" y="37" fontSize="13" fontWeight="900" textAnchor="middle" fill="#050814">ARCADE</text>
        <rect x="44" y="84" width="64" height="96" rx="6" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" />
        <rect x="54" y="96" width="44" height="32" fill={isRight ? '#22c55e' : '#a855f7'} />
        <rect x="122" y="84" width="56" height="96" rx="6" fill="#1e293b" stroke="#a855f7" strokeWidth="2" />
        <circle cx="150" cy="142" r="7" fill={isRight ? '#fbbf24' : '#ef4444'} />
        <rect x="198" y="110" width="60" height="8" fill="#475569" />
        {!isRight && <circle cx="228" cy="92" r="12" fill="#fbbf24" />}
        <rect x="98" y="188" width="104" height="16" rx="8" fill={isRight ? '#00f0ff' : '#312e81'} />
      </g>
    ),
  },
];

export default function SpotTheDifference({ onBack }) {
  const { recordGameResult } = useArcade();
  const [roundIdx, setRoundIdx] = useState(0);
  const [found, setFound] = useState([]);
  const [hintId, setHintId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');

  const round = ROUNDS[roundIdx];

  const restart = useCallback(() => {
    setRoundIdx(0);
    setFound([]);
    setHintId(null);
    setTimeLeft(60);
    setScore(0);
    setStatus('playing');
    arcadeAudio.playClick();
  }, []);

  useEffect(() => {
    if (status !== 'playing') return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          arcadeAudio.playGameOver();
          setStatus('gameover');
          recordGameResult('spot-the-difference', score, { won: false });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [status, score, recordGameResult]);

  const handleSceneClick = (e) => {
    if (status !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 300;
    const y = ((e.clientY - rect.top) / rect.height) * 220;

    const hit = round.diffs.find((d) => !found.includes(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
    if (hit) {
      const nextFound = [...found, hit.id];
      const nextScore = score + 100;
      setFound(nextFound);
      setScore(nextScore);
      setHintId(null);
      arcadeAudio.playScore();

      if (nextFound.length === round.diffs.length) {
        const bonus = timeLeft * 4;
        const total = nextScore + bonus;
        setScore(total);
        if (roundIdx + 1 < ROUNDS.length) {
          arcadeAudio.playPowerup();
          setTimeout(() => {
            setRoundIdx((r) => r + 1);
            setFound([]);
            setTimeLeft(60);
          }, 500);
        } else {
          arcadeAudio.playWin();
          setStatus('victory');
          recordGameResult('spot-the-difference', total, { won: true });
        }
      }
    } else {
      setTimeLeft((t) => Math.max(1, t - 3));
      arcadeAudio.playHit();
    }
  };

  const triggerHint = () => {
    const remaining = round.diffs.find((d) => !found.includes(d.id));
    if (remaining) {
      setHintId(remaining.id);
      arcadeAudio.playMove();
    }
  };

  return (
    <GameShell
      gameId="spot-the-difference"
      score={score}
      extraHud={[
        { label: 'Round', value: `${roundIdx + 1}/${ROUNDS.length}` },
        { label: 'Found', value: `${found.length}/${round.diffs.length}`, color: 'var(--neon-green)' },
        { label: 'Timer', value: `${timeLeft}s`, color: timeLeft <= 12 ? 'var(--neon-red)' : 'var(--neon-cyan)' },
      ]}
      onRestart={restart}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Eagle Eyes!' : 'Time Up'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: 640, marginBottom: 10 }}>
        <span style={{ fontWeight: 700, color: 'var(--neon-cyan)' }}>Scene: {round.name}</span>
        <button className="btn btn-secondary btn-sm" onClick={triggerHint}>Show Hint</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, width: '100%', maxWidth: 640 }}>
        {[false, true].map((isRight) => (
          <svg
            key={String(isRight)}
            viewBox="0 0 300 220"
            onClick={handleSceneClick}
            style={{ width: '100%', borderRadius: 10, border: '1.5px solid var(--border-glow)', cursor: 'crosshair' }}
          >
            {round.render(isRight)}
            {round.diffs.map((d) => {
              if (found.includes(d.id)) {
                return <circle key={d.id} cx={d.x} cy={d.y} r={d.r} fill="none" stroke="#22c55e" strokeWidth="3" />;
              }
              if (hintId === d.id) {
                return <circle key={d.id} cx={d.x} cy={d.y} r={d.r + 4} fill="none" stroke="#fbbf24" strokeWidth="3" strokeDasharray="5 4" />;
              }
              return null;
            })}
          </svg>
        ))}
      </div>
    </GameShell>
  );
}
