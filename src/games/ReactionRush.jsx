import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const TOTAL_ROUNDS = 5;

export default function ReactionRush({ onBack }) {
  const { recordGameResult } = useArcade();
  const [phase, setPhase] = useState('ready'); // ready | waiting | go | result | tooEarly
  const [times, setTimes] = useState([]);
  const [lastMs, setLastMs] = useState(null);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');

  const timerRef = useRef(null);
  const startTsRef = useRef(0);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const beginWait = useCallback(() => {
    clearTimer();
    setPhase('waiting');
    const delay = 1200 + Math.random() * 2300;
    timerRef.current = setTimeout(() => {
      startTsRef.current = performance.now();
      setPhase('go');
      arcadeAudio.playTone(880, 0.08, 'sine', 0.8);
    }, delay);
  }, []);

  const restart = useCallback(() => {
    clearTimer();
    setPhase('ready');
    setTimes([]);
    setLastMs(null);
    setScore(0);
    setStatus('playing');
    arcadeAudio.playClick();
  }, []);

  const handlePadTrigger = useCallback(() => {
    if (status !== 'playing') return;
    if (phase === 'ready' || phase === 'result' || phase === 'tooEarly') {
      beginWait();
    } else if (phase === 'waiting') {
      clearTimer();
      setPhase('tooEarly');
      arcadeAudio.playHit();
    } else if (phase === 'go') {
      const ms = Math.round(performance.now() - startTsRef.current);
      setLastMs(ms);
      const nextTimes = [...times, ms];
      setTimes(nextTimes);
      const avg = Math.round(nextTimes.reduce((a, b) => a + b, 0) / nextTimes.length);
      const computedScore = Math.max(100, Math.round(1200 - avg * 2.2));
      setScore(computedScore);
      arcadeAudio.playScore();

      if (nextTimes.length >= TOTAL_ROUNDS) {
        setStatus('victory');
        arcadeAudio.playWin();
        recordGameResult('reaction-rush', computedScore, { won: true, avgMs: avg });
      } else {
        setPhase('result');
      }
    }
  }, [status, phase, beginWait, times, recordGameResult]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' && status === 'playing') {
        e.preventDefault();
        handlePadTrigger();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, handlePadTrigger]);

  const avgMs = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null;
  const bestMs = times.length ? Math.min(...times) : null;

  const padStyle = {
    ready: { bg: 'linear-gradient(135deg, #132248, #1e1b4b)', border: '#00f0ff', title: 'Click or Press Space to Start', sub: 'Complete 5 reflex rounds' },
    waiting: { bg: 'linear-gradient(135deg, #450a0a, #7f1d1d)', border: '#ef4444', title: 'WAIT FOR GREEN...', sub: 'Do not click yet!' },
    go: { bg: 'linear-gradient(135deg, #065f46, #16a34a)', border: '#4ade80', title: 'CLICK NOW!', sub: 'REACT!' },
    tooEarly: { bg: 'linear-gradient(135deg, #78350f, #b45309)', border: '#fbbf24', title: 'TOO EARLY!', sub: 'Click to retry this round' },
    result: { bg: 'linear-gradient(135deg, #0f1733, #1e1b4b)', border: '#00f0ff', title: `${lastMs} ms`, sub: 'Click or press Space for next round' },
  }[phase];

  return (
    <GameShell
      gameId="reaction-rush"
      score={score}
      extraHud={[
        { label: 'Round', value: `${Math.min(times.length + 1, TOTAL_ROUNDS)}/${TOTAL_ROUNDS}` },
        { label: 'Avg', value: avgMs ? `${avgMs} ms` : '--' },
        { label: 'Best', value: bestMs ? `${bestMs} ms` : '--', color: 'var(--neon-green)' },
      ]}
      onRestart={restart}
      onBack={onBack}
      status={status}
      statusTitle="Reflex Test Complete!"
      statusMessage={avgMs ? `Average: ${avgMs} ms • Fastest: ${bestMs} ms • Score: ${score} pts` : ''}
    >
      <button
        onClick={handlePadTrigger}
        style={{
          width: '100%',
          maxWidth: 480,
          height: 260,
          borderRadius: 18,
          background: padStyle.bg,
          border: `2.5px solid ${padStyle.border}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          boxShadow: `0 0 28px ${padStyle.border}44`,
        }}
      >
        <div style={{ fontSize: '2rem', fontWeight: 900 }}>{padStyle.title}</div>
        <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>{padStyle.sub}</div>
      </button>

      {times.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          {times.map((ms, idx) => (
            <span key={idx} className="chip active" style={{ fontFamily: 'var(--font-mono)' }}>
              R{idx + 1}: {ms}ms
            </span>
          ))}
        </div>
      )}
    </GameShell>
  );
}
