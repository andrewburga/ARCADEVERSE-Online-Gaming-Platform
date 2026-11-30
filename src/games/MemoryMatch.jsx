import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const SYMBOLS = ['⚡', '🚀', '👾', '💎', '🔥', '🌌', '🎯', '👑', '🧠', '🛸', '🕹️', '⚔️'];

function createDeck(difficulty) {
  const pairs = difficulty === 'Hard' ? 12 : difficulty === 'Medium' ? 8 : 6;
  const chosen = SYMBOLS.slice(0, pairs);
  return [...chosen, ...chosen]
    .sort(() => Math.random() - 0.5)
    .map((symbol, idx) => ({ id: idx, symbol, matched: false }));
}

export default function MemoryMatch({ onBack }) {
  const { recordGameResult } = useArcade();
  const [difficulty, setDifficulty] = useState('Medium');
  const [cards, setCards] = useState(() => createDeck('Medium'));
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const [misses, setMisses] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);
  const [status, setStatus] = useState('playing');

  const restart = useCallback((diff = difficulty) => {
    setCards(createDeck(diff));
    setFlipped([]);
    setMoves(0);
    setMisses(0);
    setSeconds(0);
    setScore(0);
    setLocked(false);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [difficulty]);

  useEffect(() => {
    if (status !== 'playing') return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  const flipCard = (idx) => {
    if (status !== 'playing' || locked || flipped.includes(idx) || cards[idx].matched) return;
    arcadeAudio.playMove();
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (cards[a].symbol === cards[b].symbol) {
        const nextCards = cards.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        setCards(nextCards);
        setFlipped([]);
        arcadeAudio.playScore();

        if (nextCards.every((c) => c.matched)) {
          const base = difficulty === 'Hard' ? 600 : difficulty === 'Medium' ? 400 : 250;
          const finalScore = Math.max(120, base - misses * 20 - seconds * 2 + (misses === 0 ? 200 : 0));
          setScore(finalScore);
          setStatus('victory');
          arcadeAudio.playWin();
          recordGameResult('memory-match', finalScore, { won: true, perfectMemory: misses === 0 });
        }
      } else {
        setMisses((m) => m + 1);
        setLocked(true);
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  const cols = difficulty === 'Hard' ? 6 : 4;

  return (
    <GameShell
      gameId="memory-match"
      score={score}
      extraHud={[
        { label: 'Moves', value: moves },
        { label: 'Misses', value: misses, color: misses === 0 ? 'var(--neon-green)' : 'var(--neon-pink)' },
        { label: 'Time', value: `${seconds}s` },
      ]}
      difficulty={difficulty}
      onDifficultyChange={(d) => { setDifficulty(d); restart(d); }}
      onRestart={() => restart(difficulty)}
      onBack={onBack}
      status={status}
      statusTitle={misses === 0 ? 'Perfect Memory!' : 'Board Cleared!'}
      statusMessage={`Cleared in ${moves} moves and ${seconds}s • Score: ${score} pts`}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(56px, 78px))`,
          gap: 10,
        }}
      >
        {cards.map((card, idx) => {
          const revealed = card.matched || flipped.includes(idx);
          return (
            <button
              key={card.id}
              onClick={() => flipCard(idx)}
              aria-label={revealed ? card.symbol : 'Hidden card'}
              style={{
                aspectRatio: '1',
                borderRadius: 12,
                background: card.matched
                  ? 'rgba(34,197,94,0.22)'
                  : revealed
                    ? 'rgba(0,240,255,0.2)'
                    : 'linear-gradient(135deg, #132248, #1e1b4b)',
                border: `2px solid ${card.matched ? '#22c55e' : revealed ? '#00f0ff' : 'rgba(168,85,247,0.45)'}`,
                fontSize: revealed ? '1.8rem' : '1.3rem',
                fontWeight: 900,
                color: revealed ? '#fff' : '#a855f7',
                transition: 'transform 0.16s ease, background 0.16s ease',
              }}
            >
              {revealed ? card.symbol : '?'}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
