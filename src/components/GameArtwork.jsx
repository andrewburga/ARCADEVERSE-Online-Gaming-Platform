import React from 'react';

// Custom retro-futuristic SVG illustrations for all 21 games
export function GameArtwork({ gameId }) {
  switch (gameId) {
    case 'neon-snake':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#060b1d" />
          <path d="M0 40H320M0 80H320M0 120H320M0 160H320M64 0V200M128 0V200M192 0V200M256 0V200" stroke="#16234d" strokeWidth="1" />
          <polyline points="48,140 112,140 112,80 192,80 192,120 244,120" fill="none" stroke="#00f0ff" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="244" cy="120" r="10" fill="#a855f7" />
          <circle cx="248" cy="116" r="2.5" fill="#fff" />
          <circle cx="278" cy="60" r="11" fill="#ec4899" />
          <circle cx="278" cy="60" r="18" fill="none" stroke="#ec4899" strokeWidth="2" opacity="0.5" />
          <rect x="148" y="132" width="24" height="24" rx="4" fill="#6d28d9" stroke="#c084fc" strokeWidth="2" />
        </svg>
      );
    case 'space-invaders':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#050714" />
          {[30, 80, 140, 210, 270, 295].map((x, i) => (
            <circle key={i} cx={x} cy={(i * 37) % 160 + 15} r="1.5" fill="#9fb0d6" opacity="0.7" />
          ))}
          {[60, 115, 170, 225].map((x, i) => (
            <g key={i} transform={`translate(${x}, 36)`}>
              <rect x="6" y="0" width="20" height="12" rx="3" fill={i % 2 ? '#a855f7' : '#ec4899'} />
              <rect x="0" y="6" width="32" height="10" rx="2" fill={i % 2 ? '#a855f7' : '#ec4899'} />
              <rect x="8" y="8" width="4" height="4" fill="#050714" />
              <rect x="20" y="8" width="4" height="4" fill="#050714" />
            </g>
          ))}
          <rect x="157" y="96" width="6" height="26" rx="3" fill="#00f0ff" />
          <polygon points="160,148 184,178 136,178" fill="#00f0ff" />
          <rect x="154" y="140" width="12" height="12" fill="#3b82f6" />
        </svg>
      );
    case 'pixel-platformer':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#0b0920" />
          <rect x="0" y="164" width="320" height="36" fill="#1e1b4b" />
          <rect x="0" y="164" width="320" height="4" fill="#ec4899" />
          <rect x="74" y="120" width="76" height="14" rx="4" fill="#312e81" stroke="#00f0ff" strokeWidth="2" />
          <rect x="180" y="86" width="84" height="14" rx="4" fill="#312e81" stroke="#a855f7" strokeWidth="2" />
          <rect x="96" y="88" width="24" height="28" rx="4" fill="#00f0ff" />
          <rect x="102" y="95" width="4" height="4" fill="#050814" />
          <rect x="112" y="95" width="4" height="4" fill="#050814" />
          <polygon points="215,52 225,66 215,80 205,66" fill="#fbbf24" />
          <ellipse cx="282" cy="136" rx="14" ry="26" fill="none" stroke="#22c55e" strokeWidth="4" />
        </svg>
      );
    case 'turbo-racer':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#070a1c" />
          <polygon points="90,0 230,0 290,200 30,200" fill="#131b3a" />
          <line x1="90" y1="0" x2="30" y2="200" stroke="#00f0ff" strokeWidth="4" />
          <line x1="230" y1="0" x2="290" y2="200" stroke="#00f0ff" strokeWidth="4" />
          <line x1="160" y1="10" x2="160" y2="195" stroke="#fbbf24" strokeWidth="4" strokeDasharray="16 14" />
          <rect x="104" y="42" width="32" height="52" rx="8" fill="#ec4899" />
          <rect x="176" y="122" width="38" height="62" rx="9" fill="#3b82f6" stroke="#00f0ff" strokeWidth="2.5" />
          <rect x="184" y="134" width="22" height="14" rx="3" fill="#00f0ff" />
        </svg>
      );
    case 'breakout':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#060a1b" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={28 + c * 54}
                y={22 + r * 22}
                width="48"
                height="16"
                rx="4"
                fill={['#ec4899', '#a855f7', '#00f0ff'][r]}
                opacity={r === 2 && c === 2 ? 0.15 : 0.9}
              />
            ))
          )}
          <circle cx="176" cy="118" r="9" fill="#fff" />
          <rect x="114" y="168" width="92" height="12" rx="6" fill="#00f0ff" />
        </svg>
      );
    case 'chess':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#0a0d22" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3, 4, 5].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={40 + c * 40}
                y={20 + r * 40}
                width="40"
                height="40"
                fill={(r + c) % 2 === 0 ? '#1b2550' : '#0f1635'}
              />
            ))
          )}
          <text x="100" y="114" fontSize="48" textAnchor="middle" fill="#00f0ff">♞</text>
          <text x="220" y="114" fontSize="48" textAnchor="middle" fill="#a855f7">♛</text>
        </svg>
      );
    case 'sudoku':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#070d20" />
          <rect x="85" y="25" width="150" height="150" rx="8" fill="#0f1733" stroke="#3b82f6" strokeWidth="3" />
          <path d="M135 25V175M185 25V175M85 75H235M85 125H235" stroke="#00f0ff" strokeWidth="2" />
          <text x="110" y="58" fontSize="24" fontWeight="800" textAnchor="middle" fill="#00f0ff">9</text>
          <text x="160" y="108" fontSize="24" fontWeight="800" textAnchor="middle" fill="#a855f7">5</text>
          <text x="210" y="158" fontSize="24" fontWeight="800" textAnchor="middle" fill="#ec4899">3</text>
          <text x="210" y="58" fontSize="24" fontWeight="800" textAnchor="middle" fill="#f1f5ff">7</text>
        </svg>
      );
    case 'nonogram':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#060c1d" />
          <g transform="translate(100, 32)">
            {[
              [0, 1, 0, 1, 0],
              [1, 1, 1, 1, 1],
              [1, 1, 1, 1, 1],
              [0, 1, 1, 1, 0],
              [0, 0, 1, 0, 0],
            ].map((row, r) =>
              row.map((cell, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={c * 26}
                  y={r * 26}
                  width="23"
                  height="23"
                  rx="4"
                  fill={cell ? '#00f0ff' : '#131d40'}
                  stroke="#1f2f66"
                />
              ))
            )}
          </g>
        </svg>
      );
    case 'tower-defense':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#080c1e" />
          <polyline points="0,50 110,50 110,145 230,145 230,75 320,75" fill="none" stroke="#1e2b58" strokeWidth="28" strokeLinejoin="round" />
          <circle cx="170" cy="96" r="24" fill="none" stroke="#00f0ff" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="158" y="84" width="24" height="24" rx="6" fill="#a855f7" stroke="#00f0ff" strokeWidth="2" />
          <line x1="170" y1="96" x2="110" y2="118" stroke="#ec4899" strokeWidth="3" />
          <circle cx="110" cy="118" r="9" fill="#ef4444" />
          <circle cx="60" cy="50" r="8" fill="#f59e0b" />
        </svg>
      );
    case 'word-detective':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#090a20" />
          {['C', 'Y', 'B', 'E', 'R'].map((ch, i) => (
            <g key={i} transform={`translate(${36 + i * 50}, 74)`}>
              <rect width="42" height="48" rx="8" fill={i === 0 || i === 4 ? '#00f0ff' : i === 2 ? '#a855f7' : '#18224a'} />
              <text x="21" y="33" fontSize="24" fontWeight="900" textAnchor="middle" fill={i === 0 || i === 4 ? '#050814' : '#f1f5ff'}>{ch}</text>
            </g>
          ))}
        </svg>
      );
    case 'geoguess-challenge':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#061026" />
          <circle cx="160" cy="100" r="66" fill="#0e224f" stroke="#00f0ff" strokeWidth="2.5" />
          <ellipse cx="160" cy="100" rx="34" ry="66" fill="none" stroke="#3b82f6" strokeWidth="1.5" />
          <line x1="94" y1="100" x2="226" y2="100" stroke="#3b82f6" strokeWidth="1.5" />
          <path d="M180 56c10 0 18 8 18 18 0 14-18 30-18 30s-18-16-18-30c0-10 8-18 18-18z" fill="#ec4899" />
          <circle cx="180" cy="74" r="6" fill="#fff" />
        </svg>
      );
    case 'beat-master':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#09071a" />
          {[76, 132, 188, 244].map((x, i) => (
            <line key={i} x1={x} y1="0" x2={x} y2="200" stroke="#221f4d" strokeWidth="2" />
          ))}
          <rect x="46" y="152" width="228" height="14" rx="7" fill="rgba(0,240,255,0.22)" stroke="#00f0ff" strokeWidth="2" />
          <rect x="54" y="42" width="44" height="14" rx="7" fill="#00f0ff" />
          <rect x="110" y="90" width="44" height="14" rx="7" fill="#a855f7" />
          <rect x="166" y="132" width="44" height="14" rx="7" fill="#ec4899" />
          <rect x="222" y="64" width="44" height="14" rx="7" fill="#3b82f6" />
        </svg>
      );
    case 'spot-the-difference':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#070d20" />
          <rect x="20" y="28" width="128" height="144" rx="10" fill="#101b3d" stroke="#3b82f6" strokeWidth="2" />
          <rect x="172" y="28" width="128" height="144" rx="10" fill="#101b3d" stroke="#00f0ff" strokeWidth="2" />
          <circle cx="62" cy="72" r="18" fill="#fbbf24" />
          <circle cx="214" cy="72" r="18" fill="#ec4899" />
          <circle cx="214" cy="72" r="24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeDasharray="4 3" />
          <polygon points="36,154 78,96 122,154" fill="#a855f7" />
          <polygon points="188,154 230,96 274,154" fill="#a855f7" />
        </svg>
      );
    case 'reaction-rush':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#061214" />
          <circle cx="160" cy="100" r="62" fill="rgba(34,197,94,0.16)" stroke="#22c55e" strokeWidth="3" />
          <polygon points="168,54 134,106 160,106 150,148 188,92 162,92" fill="#22c55e" />
        </svg>
      );
    case 'pong':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#050918" />
          <line x1="160" y1="10" x2="160" y2="190" stroke="#1e2d5c" strokeWidth="3" strokeDasharray="8 8" />
          <rect x="26" y="54" width="12" height="68" rx="6" fill="#00f0ff" />
          <rect x="282" y="84" width="12" height="68" rx="6" fill="#ec4899" />
          <circle cx="182" cy="96" r="9" fill="#ffffff" />
        </svg>
      );
    case 'connect-four':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#080c20" />
          <rect x="60" y="24" width="200" height="152" rx="12" fill="#172554" stroke="#3b82f6" strokeWidth="3" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3, 4].map((c) => {
              const col = r === 3 && c < 4 ? '#ec4899' : (r === 2 && c === 1) || (r === 2 && c === 3) ? '#00f0ff' : '#080c20';
              return <circle key={`${r}-${c}`} cx={86 + c * 37} cy={48 + r * 35} r="12" fill={col} />;
            })
          )}
        </svg>
      );
    case 'battleship':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#050e1f" />
          <circle cx="160" cy="100" r="72" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
          <circle cx="160" cy="100" r="44" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
          <line x1="88" y1="100" x2="232" y2="100" stroke="#1d4ed8" strokeWidth="1.5" />
          <line x1="160" y1="28" x2="160" y2="172" stroke="#1d4ed8" strokeWidth="1.5" />
          <rect x="116" y="88" width="88" height="22" rx="11" fill="#3b82f6" stroke="#00f0ff" strokeWidth="2" />
          <circle cx="176" cy="99" r="8" fill="#ef4444" />
        </svg>
      );
    case 'hangman':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#0a081d" />
          <path d="M84 166H164M112 166V38H196V58" stroke="#a855f7" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="196" cy="74" r="16" stroke="#00f0ff" strokeWidth="4" fill="none" />
          <path d="M196 90V128M174 106L196 98L218 106M180 152L196 128L212 152" stroke="#00f0ff" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'tic-tac-toe':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#070c1e" />
          <path d="M132 28V172M188 28V172M84 76H236M84 124H236" stroke="#2c3e75" strokeWidth="4" strokeLinecap="round" />
          <path d="M96 40L120 64M120 40L96 64" stroke="#00f0ff" strokeWidth="5" strokeLinecap="round" />
          <path d="M148 88L172 112M172 88L148 112" stroke="#00f0ff" strokeWidth="5" strokeLinecap="round" />
          <path d="M200 136L224 160M224 136L200 160" stroke="#00f0ff" strokeWidth="5" strokeLinecap="round" />
          <circle cx="212" cy="52" r="12" stroke="#ec4899" strokeWidth="5" fill="none" />
          <circle cx="108" cy="148" r="12" stroke="#ec4899" strokeWidth="5" fill="none" />
        </svg>
      );
    case 'game-2048':
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#0b0d1f" />
          <rect x="86" y="24" width="148" height="152" rx="12" fill="#151d3d" stroke="#f59e0b" strokeWidth="2.5" />
          <rect x="98" y="36" width="58" height="60" rx="8" fill="#3b82f6" />
          <rect x="164" y="36" width="58" height="60" rx="8" fill="#a855f7" />
          <rect x="98" y="104" width="58" height="60" rx="8" fill="#ec4899" />
          <rect x="164" y="104" width="58" height="60" rx="8" fill="#f59e0b" />
          <text x="127" y="74" fontSize="20" fontWeight="900" textAnchor="middle" fill="#fff">256</text>
          <text x="193" y="74" fontSize="20" fontWeight="900" textAnchor="middle" fill="#fff">512</text>
          <text x="127" y="142" fontSize="18" fontWeight="900" textAnchor="middle" fill="#fff">1024</text>
          <text x="193" y="142" fontSize="18" fontWeight="900" textAnchor="middle" fill="#050814">2048</text>
        </svg>
      );
    case 'memory-match':
    default:
      return (
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="200" fill="#07101f" />
          <rect x="52" y="34" width="60" height="82" rx="10" fill="#132248" stroke="#00f0ff" strokeWidth="2.5" />
          <rect x="130" y="34" width="60" height="82" rx="10" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2.5" />
          <rect x="208" y="34" width="60" height="82" rx="10" fill="#132248" stroke="#22c55e" strokeWidth="2.5" />
          <text x="82" y="86" fontSize="30" textAnchor="middle">⚡</text>
          <text x="160" y="86" fontSize="26" textAnchor="middle" fill="#a855f7">?</text>
          <text x="238" y="86" fontSize="30" textAnchor="middle">⚡</text>
          <rect x="92" y="132" width="136" height="32" rx="8" fill="rgba(34,197,94,0.16)" stroke="#22c55e" />
          <text x="160" y="153" fontSize="13" fontWeight="800" textAnchor="middle" fill="#22c55e">PAIR MATCHED!</text>
        </svg>
      );
  }
}
