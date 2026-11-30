import React, { useState, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const LOCATIONS = [
  {
    id: 'paris',
    name: 'Paris, France',
    clue: 'Iron lattice tower along the Seine River, glowing gold at dusk.',
    choices: ['Paris, France', 'London, UK', 'Brussels, Belgium', 'Prague, Czechia'],
    mapX: 50.6, // percentage on equirectangular grid (lon ~2.35E)
    mapY: 22.8, // percentage (lat ~48.85N)
    mode: 'choice',
    renderScene: () => (
      <svg viewBox="0 0 360 160" style={{ width: '100%', borderRadius: 10 }}>
        <rect width="360" height="160" fill="#121436" />
        <circle cx="290" cy="40" r="22" fill="#fbbf24" opacity="0.85" />
        <path d="M180 18 L166 88 L145 145 L162 145 L170 118 Q180 105 190 118 L198 145 L215 145 L194 88 Z" fill="#f59e0b" stroke="#fde68a" strokeWidth="1.5" />
        <rect x="0" y="142" width="360" height="18" fill="#1e3a8a" />
        <line x1="154" y1="92" x2="206" y2="92" stroke="#fde68a" strokeWidth="3" />
      </svg>
    ),
  },
  {
    id: 'tokyo',
    name: 'Tokyo, Japan',
    clue: 'Snow-capped volcanic cone behind neon Shinjuku towers and red torii gates.',
    choices: ['Seoul, South Korea', 'Tokyo, Japan', 'Taipei, Taiwan', 'Osaka, Japan'],
    mapX: 88.8, // lon ~139.7E
    mapY: 30.2, // lat ~35.7N
    mode: 'map',
    renderScene: () => (
      <svg viewBox="0 0 360 160" style={{ width: '100%', borderRadius: 10 }}>
        <rect width="360" height="160" fill="#0d0b26" />
        <polygon points="80,140 180,38 280,140" fill="#312e81" />
        <polygon points="154,64 180,38 206,64 192,60 180,68 168,60" fill="#f8fafc" />
        <rect x="30" y="75" width="36" height="65" fill="#1e293b" stroke="#00f0ff" />
        <rect x="290" y="65" width="42" height="75" fill="#1e293b" stroke="#ec4899" />
        <rect x="148" y="102" width="64" height="8" fill="#ef4444" />
        <rect x="158" y="110" width="8" height="32" fill="#ef4444" />
        <rect x="194" y="110" width="8" height="32" fill="#ef4444" />
      </svg>
    ),
  },
  {
    id: 'cairo',
    name: 'Cairo, Egypt',
    clue: 'Ancient limestone pyramids rising beside the desert horizon.',
    choices: ['Amman, Jordan', 'Cairo, Egypt', 'Riyadh, Saudi Arabia', 'Marrakech, Morocco'],
    mapX: 58.6, // lon ~31.2E
    mapY: 33.3, // lat ~30.0N
    mode: 'choice',
    renderScene: () => (
      <svg viewBox="0 0 360 160" style={{ width: '100%', borderRadius: 10 }}>
        <rect width="360" height="160" fill="#1a122e" />
        <circle cx="80" cy="42" r="24" fill="#f97316" />
        <polygon points="40,136 120,56 200,136" fill="#d97706" />
        <polygon points="150,136 225,68 300,136" fill="#f59e0b" />
        <polygon points="245,136 290,94 335,136" fill="#b45309" />
        <rect x="0" y="136" width="360" height="24" fill="#92400e" />
      </svg>
    ),
  },
  {
    id: 'nyc',
    name: 'New York, USA',
    clue: 'Copper-green torchbearer standing in a harbor ringed by skyscrapers.',
    choices: ['Toronto, Canada', 'Chicago, USA', 'New York, USA', 'Boston, USA'],
    mapX: 29.4, // lon ~-74W
    mapY: 27.4, // lat ~40.7N
    mode: 'map',
    renderScene: () => (
      <svg viewBox="0 0 360 160" style={{ width: '100%', borderRadius: 10 }}>
        <rect width="360" height="160" fill="#09132b" />
        <rect x="26" y="54" width="34" height="80" fill="#1e293b" />
        <rect x="70" y="34" width="28" height="100" fill="#334155" />
        <rect x="262" y="46" width="38" height="88" fill="#1e293b" />
        <rect x="164" y="64" width="32" height="70" fill="#14b8a6" rx="6" />
        <circle cx="180" cy="52" r="10" fill="#2dd4bf" />
        <line x1="194" y1="68" x2="212" y2="34" stroke="#2dd4bf" strokeWidth="5" />
        <circle cx="212" cy="28" r="7" fill="#fbbf24" />
        <rect x="0" y="134" width="360" height="26" fill="#0c4a6e" />
      </svg>
    ),
  },
  {
    id: 'sydney',
    name: 'Sydney, Australia',
    clue: 'Cluster of gleaming white sail-shaped shells overlooking a sparkling harbor.',
    choices: ['Auckland, NZ', 'Sydney, Australia', 'Melbourne, Australia', 'Singapore'],
    mapX: 92.0, // lon ~151.2E
    mapY: 68.8, // lat ~-33.8S
    mode: 'choice',
    renderScene: () => (
      <svg viewBox="0 0 360 160" style={{ width: '100%', borderRadius: 10 }}>
        <rect width="360" height="160" fill="#0b1533" />
        <path d="M60 124 Q90 48 140 124 Z" fill="#e2e8f0" />
        <path d="M120 124 Q165 36 225 124 Z" fill="#f8fafc" />
        <path d="M205 124 Q245 58 295 124 Z" fill="#cbd5e1" />
        <rect x="0" y="124" width="360" height="36" fill="#0284c7" />
      </svg>
    ),
  },
  {
    id: 'rio',
    name: 'Rio de Janeiro, Brazil',
    clue: 'Art Deco hilltop statue with outstretched arms above lush coastal peaks.',
    choices: ['Buenos Aires, Argentina', 'Lima, Peru', 'Rio de Janeiro, Brazil', 'Santiago, Chile'],
    mapX: 38.0, // lon ~-43.2W
    mapY: 62.7, // lat ~-22.9S
    mode: 'map',
    renderScene: () => (
      <svg viewBox="0 0 360 160" style={{ width: '100%', borderRadius: 10 }}>
        <rect width="360" height="160" fill="#0c1c2e" />
        <path d="M40 160 Q180 42 320 160 Z" fill="#15803d" />
        <rect x="174" y="34" width="12" height="44" fill="#e2e8f0" />
        <rect x="144" y="46" width="72" height="9" rx="4" fill="#e2e8f0" />
        <circle cx="180" cy="28" r="7" fill="#e2e8f0" />
      </svg>
    ),
  },
];

export default function GeoGuessChallenge({ onBack }) {
  const { recordGameResult } = useArcade();
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [pin, setPin] = useState(null);
  const [status, setStatus] = useState('playing');

  const loc = LOCATIONS[round];

  const restart = useCallback(() => {
    setRound(0);
    setScore(0);
    setFeedback(null);
    setPin(null);
    setStatus('playing');
    arcadeAudio.playClick();
  }, []);

  const handleChoice = (choice) => {
    if (feedback || status !== 'playing') return;
    const correct = choice === loc.name;
    const gained = correct ? 600 : 0;
    setScore((s) => s + gained);
    setFeedback({
      correct,
      text: correct ? `Spot on! ${loc.name} (+600 pts)` : `Not quite — it was ${loc.name}.`,
    });
    if (correct) arcadeAudio.playScore();
    else arcadeAudio.playHit();
  };

  const handleMapClick = (e) => {
    if (feedback || status !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setPin({ x: px, y: py });
    const dist = Math.hypot(px - loc.mapX, py - loc.mapY);
    const gained = Math.max(0, Math.round(1000 - dist * 24));
    setScore((s) => s + gained);
    setFeedback({
      correct: gained >= 400,
      text: `Target: ${loc.name} • Accuracy Score: +${gained} pts`,
    });
    if (gained >= 400) arcadeAudio.playScore();
    else arcadeAudio.playMove();
  };

  const nextRound = () => {
    if (round + 1 < LOCATIONS.length) {
      setRound((r) => r + 1);
      setFeedback(null);
      setPin(null);
      arcadeAudio.playClick();
    } else {
      setStatus('victory');
      arcadeAudio.playWin();
      recordGameResult('geoguess-challenge', score, { won: score >= 2000 });
    }
  };

  return (
    <GameShell
      gameId="geoguess-challenge"
      score={score}
      extraHud={[
        { label: 'Round', value: `${round + 1}/${LOCATIONS.length}` },
        { label: 'Mode', value: loc.mode === 'map' ? 'Map Pin' : 'Quiz' },
      ]}
      onRestart={restart}
      onBack={onBack}
      status={status}
      statusTitle="World Expedition Complete!"
      statusMessage={`Final Expedition Score: ${score} pts across ${LOCATIONS.length} locations.`}
    >
      <div style={{ width: '100%', maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loc.renderScene()}
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          <strong>Clue:</strong> {loc.clue}
        </p>

        {loc.mode === 'choice' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {loc.choices.map((ch) => (
              <button
                key={ch}
                className="btn btn-secondary"
                disabled={Boolean(feedback)}
                onClick={() => handleChoice(ch)}
                style={{
                  borderColor: feedback && ch === loc.name ? 'var(--neon-green)' : undefined,
                  background: feedback && ch === loc.name ? 'rgba(34,197,94,0.2)' : undefined,
                }}
              >
                {ch}
              </button>
            ))}
          </div>
        ) : (
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--neon-cyan)', marginBottom: 6, textAlign: 'center' }}>
              Click on the world radar map to drop your location pin:
            </div>
            <div
              onClick={handleMapClick}
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '2 / 1',
                background: '#071530',
                border: '1.5px solid var(--neon-cyan)',
                borderRadius: 10,
                cursor: feedback ? 'default' : 'crosshair',
                overflow: 'hidden',
              }}
            >
              {/* Stylized continent silhouettes + latitude/longitude grid */}
              <svg viewBox="0 0 200 100" style={{ width: '100%', height: '100%', display: 'block' }}>
                {[25, 50, 75].map((y) => <line key={y} x1="0" y1={y} x2="200" y2={y} stroke="rgba(0,240,255,0.14)" strokeWidth="0.5" />)}
                {[40, 80, 100, 120, 160].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="100" stroke="rgba(0,240,255,0.14)" strokeWidth="0.5" />)}
                {/* North America */}
                <polygon points="18,16 56,14 66,34 48,46 34,42 22,28" fill="#173366" stroke="#3b82f6" strokeWidth="0.6" />
                {/* South America */}
                <polygon points="56,52 74,56 80,74 66,92 58,76" fill="#173366" stroke="#3b82f6" strokeWidth="0.6" />
                {/* Europe */}
                <polygon points="92,14 118,14 120,30 96,32" fill="#173366" stroke="#3b82f6" strokeWidth="0.6" />
                {/* Africa */}
                <polygon points="94,35 122,36 128,60 112,82 96,62" fill="#173366" stroke="#3b82f6" strokeWidth="0.6" />
                {/* Asia */}
                <polygon points="122,12 182,16 186,44 156,50 124,38" fill="#173366" stroke="#3b82f6" strokeWidth="0.6" />
                {/* Australia */}
                <polygon points="164,62 190,64 190,82 166,80" fill="#173366" stroke="#3b82f6" strokeWidth="0.6" />
              </svg>

              {pin && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${pin.x}%`,
                    top: `${pin.y}%`,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: '#ec4899',
                    border: '2px solid #fff',
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              )}
              {feedback && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${loc.mapX}%`,
                    top: `${loc.mapY}%`,
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: '#22c55e',
                    border: '2px solid #fff',
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              )}
            </div>
          </div>
        )}

        {feedback && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 14px', borderRadius: 10, background: 'rgba(0,240,255,0.1)', border: '1px solid var(--neon-cyan)' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>{feedback.text}</span>
            <button className="btn btn-primary btn-sm" onClick={nextRound}>
              {round + 1 < LOCATIONS.length ? 'Next Location →' : 'Finish'}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
