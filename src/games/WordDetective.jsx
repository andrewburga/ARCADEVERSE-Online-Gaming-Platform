import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const CASES = {
  Tech: [
    { word: 'PIXEL', clue: 'The smallest glowing dot on a digital display.' },
    { word: 'CYBER', clue: 'Prefix linked to computers, networks, and virtual reality.' },
    { word: 'REACT', clue: 'Popular JavaScript library for building user interfaces.' },
    { word: 'CACHE', clue: 'Fast temporary storage that speeds up repeated lookups.' },
  ],
  Space: [
    { word: 'ORBIT', clue: 'Curved gravitational path of a planet or satellite.' },
    { word: 'COMET', clue: 'Icy solar system traveler with a glowing tail.' },
    { word: 'QUASAR', clue: 'Ultra-bright distant galactic core powered by a black hole.' },
    { word: 'NEBULA', clue: 'Giant interstellar cloud of dust and glowing gas.' },
  ],
  Gaming: [
    { word: 'QUEST', clue: 'An adventure mission assigned to a player.' },
    { word: 'COMBO', clue: 'A chain of consecutive hits multiplying your score.' },
    { word: 'SPAWN', clue: 'Where a player or enemy appears on the map.' },
    { word: 'ARCADE', clue: 'Classic venue filled with glowing coin-op game cabinets.' },
  ],
  Science: [
    { word: 'PRISM', clue: 'Glass shape that splits white light into a rainbow.' },
    { word: 'LASER', clue: 'Focused coherent beam of amplified light.' },
    { word: 'QUARK', clue: 'Elementary particle that builds protons and neutrons.' },
    { word: 'PHOTON', clue: 'Massless quantum packet of electromagnetic light.' },
  ],
};

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export default function WordDetective({ onBack }) {
  const { recordGameResult } = useArcade();
  const [category, setCategory] = useState('Tech');
  const [caseObj, setCaseObj] = useState(() => CASES.Tech[0]);
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState('');
  const [hintRevealed, setHintRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');

  const pickCase = useCallback((cat = category) => {
    const list = CASES[cat];
    const next = list[Math.floor(Math.random() * list.length)];
    setCaseObj(next);
    setGuesses([]);
    setCurrent('');
    setHintRevealed(false);
    setStatus('playing');
    arcadeAudio.playClick();
  }, [category]);

  const submitGuess = useCallback(() => {
    if (status !== 'playing') return;
    if (current.length !== caseObj.word.length) return;
    const nextGuesses = [...guesses, current];
    setGuesses(nextGuesses);
    setCurrent('');

    if (current === caseObj.word) {
      const gained = Math.max(80, (7 - nextGuesses.length) * 60 - (hintRevealed ? 30 : 0));
      const total = score + gained;
      setScore(total);
      setStatus('victory');
      arcadeAudio.playWin();
      recordGameResult('word-detective', total, { won: true });
    } else if (nextGuesses.length >= 6) {
      setStatus('gameover');
      arcadeAudio.playGameOver();
      recordGameResult('word-detective', score, { won: false });
    } else {
      arcadeAudio.playMove();
    }
  }, [status, current, caseObj, guesses, hintRevealed, score, recordGameResult]);

  const handleChar = useCallback((ch) => {
    if (status !== 'playing') return;
    if (ch === 'BACK') {
      setCurrent((c) => c.slice(0, -1));
    } else if (ch === 'ENTER') {
      submitGuess();
    } else if (/^[A-Z]$/.test(ch) && current.length < caseObj.word.length) {
      setCurrent((c) => c + ch);
    }
  }, [status, current.length, caseObj.word.length, submitGuess]);

  useEffect(() => {
    const onKey = (e) => {
      if (status !== 'playing') return;
      if (e.key === 'Enter') handleChar('ENTER');
      else if (e.key === 'Backspace') handleChar('BACK');
      else if (/^[a-zA-Z]$/.test(e.key)) handleChar(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, handleChar]);

  const evalLetter = (word, ch, idx) => {
    if (word[idx] === ch) return '#00f0ff';
    if (word.includes(ch)) return '#a855f7';
    return '#1c264a';
  };

  return (
    <GameShell
      gameId="word-detective"
      score={score}
      extraHud={[{ label: 'Attempts', value: `${guesses.length}/6` }]}
      onRestart={() => pickCase(category)}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Case Cracked!' : 'Case Cold'}
      statusMessage={`The secret word was ${caseObj.word}.`}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
        {Object.keys(CASES).map((cat) => (
          <button key={cat} className={`chip ${cat === category ? 'active' : ''}`} onClick={() => { setCategory(cat); pickCase(cat); }}>
            {cat}
          </button>
        ))}
      </div>

      <div
        style={{
          background: 'rgba(0,240,255,0.08)',
          border: '1px solid rgba(0,240,255,0.3)',
          borderRadius: 10,
          padding: '10px 14px',
          marginBottom: 14,
          textAlign: 'center',
          maxWidth: 460,
        }}
      >
        <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--neon-cyan)' }}>CASE CLUE ({caseObj.word.length} LETTERS)</div>
        <div style={{ fontSize: '0.92rem', marginTop: 4 }}>{caseObj.clue}</div>
        {hintRevealed && (
          <div style={{ fontSize: '0.8rem', color: 'var(--neon-amber)', marginTop: 6 }}>
            Hint: Starts with <strong>{caseObj.word[0]}</strong> and ends with <strong>{caseObj.word[caseObj.word.length - 1]}</strong>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
        {Array.from({ length: 6 }, (_, rowIdx) => {
          const guess = guesses[rowIdx] || (rowIdx === guesses.length ? current : '');
          const isSubmitted = rowIdx < guesses.length;
          return (
            <div key={rowIdx} style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
              {Array.from({ length: caseObj.word.length }, (_, colIdx) => {
                const ch = guess[colIdx] || '';
                const bg = isSubmitted ? evalLetter(caseObj.word, ch, colIdx) : '#0e1635';
                return (
                  <div
                    key={colIdx}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 8,
                      background: bg,
                      color: bg === '#00f0ff' ? '#050814' : '#f1f5ff',
                      border: '1.5px solid rgba(120,160,255,0.32)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '1.2rem',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
        {KEY_ROWS.map((row) => (
          <div key={row} style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
            {row.split('').map((ch) => (
              <button
                key={ch}
                className="touch-btn"
                style={{ minWidth: 32, height: 36, padding: '0 6px', fontSize: '0.84rem' }}
                onClick={() => handleChar(ch)}
              >
                {ch}
              </button>
            ))}
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button className="btn btn-primary btn-sm" onClick={() => handleChar('ENTER')}>Submit</button>
          <button className="btn btn-secondary btn-sm" onClick={() => handleChar('BACK')}>⌫ Delete</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setHintRevealed(true)} disabled={hintRevealed}>
            Reveal Hint
          </button>
        </div>
      </div>
    </GameShell>
  );
}
