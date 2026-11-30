import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const WORDS = {
  Space: [
    { word: 'GALAXY', hint: 'A massive system of billions of stars and dark matter.' },
    { word: 'ECLIPSE', hint: 'When one celestial body casts its shadow over another.' },
    { word: 'SATURN', hint: 'Gas giant famous for its icy ring system.' },
    { word: 'ASTEROID', hint: 'Rocky remnant orbiting the Sun.' },
  ],
  Tech: [
    { word: 'QUANTUM', hint: 'Next-gen computing using qubits instead of bits.' },
    { word: 'FIREWALL', hint: 'Network barrier that filters unauthorized traffic.' },
    { word: 'COMPILER', hint: 'Translates human source code into machine instructions.' },
    { word: 'ALGORITHM', hint: 'Step-by-step procedure for solving a problem.' },
  ],
  Gaming: [
    { word: 'JOYSTICK', hint: 'Classic arcade directional lever.' },
    { word: 'RESPAWN', hint: 'Re-entering the game after being defeated.' },
    { word: 'SPEEDRUN', hint: 'Completing a game as fast as humanly possible.' },
    { word: 'BOSSFIGHT', hint: 'Climactic showdown at the end of a level.' },
  ],
  Countries: [
    { word: 'JAPAN', hint: 'Island nation known for Tokyo and bullet trains.' },
    { word: 'ICELAND', hint: 'Nordic island of volcanoes, geysers, and glaciers.' },
    { word: 'BRAZIL', hint: 'Largest country in South America, home to the Amazon.' },
    { word: 'MOROCCO', hint: 'North African nation famed for Marrakech and Atlas Mountains.' },
  ],
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function Hangman({ onBack }) {
  const { recordGameResult } = useArcade();
  const [category, setCategory] = useState('Space');
  const [entry, setEntry] = useState(() => WORDS.Space[0]);
  const [guessed, setGuessed] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');

  const pickWord = useCallback((cat = category) => {
    const list = WORDS[cat];
    const next = list[Math.floor(Math.random() * list.length)];
    setEntry(next);
    setGuessed([]);
    setShowHint(false);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [category]);

  const wrongCount = guessed.filter((ch) => !entry.word.includes(ch)).length;

  const guessLetter = useCallback((ch) => {
    if (status !== 'playing' || guessed.includes(ch)) return;
    const next = [...guessed, ch];
    setGuessed(next);

    if (entry.word.includes(ch)) {
      arcadeAudio.playScore();
      const won = entry.word.split('').every((l) => next.includes(l));
      if (won) {
        const pts = Math.max(80, 220 - wrongCount * 25 - (showHint ? 30 : 0));
        const total = score + pts;
        setScore(total);
        setStatus('victory');
        arcadeAudio.playWin();
        recordGameResult('hangman', total, { won: true });
      }
    } else {
      arcadeAudio.playHit();
      if (wrongCount + 1 >= 6) {
        setStatus('gameover');
        arcadeAudio.playGameOver();
        recordGameResult('hangman', score, { won: false });
      }
    }
  }, [status, guessed, entry, wrongCount, showHint, score, recordGameResult]);

  useEffect(() => {
    const onKey = (e) => {
      if (status === 'playing' && /^[a-zA-Z]$/.test(e.key)) {
        guessLetter(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, guessLetter]);

  return (
    <GameShell
      gameId="hangman"
      score={score}
      extraHud={[{ label: 'Mistakes', value: `${wrongCount}/6`, color: wrongCount >= 4 ? 'var(--neon-red)' : 'var(--neon-cyan)' }]}
      onRestart={() => pickWord(category)}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Word Decoded!' : 'Hologram Complete'}
      statusMessage={`The word was ${entry.word}.`}
    >
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {Object.keys(WORDS).map((cat) => (
          <button key={cat} className={`chip ${cat === category ? 'active' : ''}`} onClick={() => { setCategory(cat); pickWord(cat); }}>
            {cat}
          </button>
        ))}
      </div>

      <svg width="170" height="150" viewBox="0 0 170 150" style={{ marginBottom: 10 }}>
        <path d="M20 140 H96 M50 140 V18 H120 V34" stroke="#a855f7" strokeWidth="4" fill="none" strokeLinecap="round" />
        {wrongCount >= 1 && <circle cx="120" cy="48" r="14" stroke="#00f0ff" strokeWidth="3.5" fill="none" />}
        {wrongCount >= 2 && <line x1="120" y1="62" x2="120" y2="100" stroke="#00f0ff" strokeWidth="3.5" />}
        {wrongCount >= 3 && <line x1="120" y1="72" x2="98" y2="88" stroke="#00f0ff" strokeWidth="3.5" />}
        {wrongCount >= 4 && <line x1="120" y1="72" x2="142" y2="88" stroke="#00f0ff" strokeWidth="3.5" />}
        {wrongCount >= 5 && <line x1="120" y1="100" x2="102" y2="126" stroke="#ec4899" strokeWidth="3.5" />}
        {wrongCount >= 6 && <line x1="120" y1="100" x2="138" y2="126" stroke="#ec4899" strokeWidth="3.5" />}
      </svg>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {entry.word.split('').map((ch, idx) => (
          <div
            key={idx}
            style={{
              width: 34,
              height: 42,
              borderBottom: '3px solid var(--neon-cyan)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '1.4rem',
              fontWeight: 900,
              color: guessed.includes(ch) ? 'var(--neon-cyan)' : 'transparent',
            }}
          >
            {guessed.includes(ch) ? ch : '_'}
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 12, textAlign: 'center' }}>
        {showHint ? (
          <span style={{ fontSize: '0.84rem', color: 'var(--neon-amber)' }}>Hint: {entry.hint}</span>
        ) : (
          <button className="btn btn-secondary btn-sm" onClick={() => setShowHint(true)}>Show Hint (-30 pts)</button>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 460, justifyContent: 'center' }}>
        {ALPHABET.map((ch) => {
          const used = guessed.includes(ch);
          const good = used && entry.word.includes(ch);
          return (
            <button
              key={ch}
              disabled={used || status !== 'playing'}
              onClick={() => guessLetter(ch)}
              style={{
                width: 34,
                height: 36,
                borderRadius: 8,
                fontWeight: 800,
                background: !used ? '#142048' : good ? 'rgba(0,240,255,0.28)' : 'rgba(239,68,68,0.18)',
                border: `1px solid ${!used ? 'rgba(120,160,255,0.28)' : good ? '#00f0ff' : '#ef4444'}`,
                opacity: used ? 0.55 : 1,
              }}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
