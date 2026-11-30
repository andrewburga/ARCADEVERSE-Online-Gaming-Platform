# ARCADEVERSE — Ultimate Online Mini-Game Arcade

**ARCADEVERSE** is a complete, retro-futuristic, browser-based mini-game arcade built with **React**, **Vite**, **JavaScript**, **HTML5 Canvas**, **Web Audio API**, and **CSS**. It features **21 genuinely playable games** across 5 categories, local player profiles, local leaderboards, gameplay-driven achievements, date-based daily challenges, synthesized audio/music, visual themes, and full `localStorage` persistence—working 100% offline after initial load with zero backend or paid APIs.

---

## Features

- **21 Playable Games** with dedicated game screens, instructions, current/high scores, pause/restart controls, difficulty selectors (where applicable), keyboard/mouse/touch controls, and game-over/victory screens.
- **Retro-Futuristic Neon UI**: Deep navy & obsidian surfaces, neon cyan/purple/blue/pink accents, 4 switchable themes (`Neon Cyber`, `Midnight Synthwave`, `Emerald Matrix`, `Obsidian Gold`), reduced-animation toggle, custom SVG logo, and custom SVG artwork for every game.
- **8 Navigation Views**: Home, All Games (with search, category filter, and sorting), Categories, Daily Challenges, Leaderboards (clearly labeled as local browser records), Achievements, My Profile, and Settings.
- **Local Player Profile & Persistence**: Custom username, 12 avatars, XP & level progression, total sessions played, playtime counter, favorites, recently played games, high scores, and achievement unlocks saved to `localStorage`.
- **Daily Challenges**: Deterministic date-based daily challenge rotation with target scores, progress tracking, and bonus XP rewards.
- **Offline Web Audio Synthesizer**: Original procedural retro SFX and toggleable synthwave background music with independent volume sliders.

---

## All 21 Playable Games

### Action & Arcade
1. **Neon Snake** — Energy orbs, golden bonus cores, purple obstacles, escalating speed, keyboard + D-pad.
2. **Space Invaders** — Wave-based alien armadas, destructible shields, plasma bolts, lives, escalating speed.
3. **Pixel Platformer** — 3 side-scrolling cyber levels with double-jumping, gems, spikes, patrol drones, and exit portals.
4. **Turbo Racer** — 4-lane top-down neon highway dodging with nitro coins and rising velocity.
5. **Breakout** — 3 multi-row brick levels with Wide Paddle, Multi-Ball, and Extra Life power-ups.

### Strategy & Puzzle
6. **Chess** — Full-rules chess (legal move highlights, castling, en passant, promotion, check, checkmate, stalemate, insufficient material draw) vs. AI (Easy/Medium/Hard) or Local 2-Player.
7. **Sudoku** — Generated 9×9 puzzles (Easy/Medium/Hard) with pencil Notes mode, mistake checking, hints, and timer.
8. **Nonogram** — Picture logic puzzles in 5×5, 7×7, and 10×10 sizes with row/column clues and X-marking.
9. **Tower Defense** — 3 tower types (Laser, Frost slow, Plasma), upgrades, selling, credits, and 8 waves.
10. **Word Detective** — Clue-based word deduction across 4 categories with color-coded letter feedback and hints.

### Brain & Skill
11. **GeoGuess Challenge** — Illustrated world landmark scenes alternating between multiple-choice and interactive world-map pin rounds.
12. **Beat Master** — 4-lane rhythm game (`D F J K` or touch pads) with original Web Audio notes, timing accuracy, and combo multipliers.
13. **Spot the Difference** — 3 handcrafted twin illustrated scenes with 5 clickable differences each, timer, and hints.
14. **Reaction Rush** — 5-round millisecond reflex challenge with false-start detection, average time, and personal best.

### Classic & Multiplayer
15. **Pong** — Neon paddle duel with AI difficulty levels and Local 2-Player mode (`W/S` and `Up/Down`).
16. **Connect Four** — 7×6 grid with tactical AI or Local 2-Player mode and winning disc highlights.
17. **Battleship** — 10×10 fleet deployment (manual with rotate or Auto-Place) and radar combat against smart AI.
18. **Hangman** — 4 categories, clues/hints, SVG hologram gallows, and keyboard/on-screen input.

### Additional Classics
19. **Tic-Tac-Toe** — Local 2-Player or AI (Easy, Medium, unbeatable Hard minimax) with W-D-L tracking.
20. **2048** — Tile-merging puzzle with keyboard arrows, touch swipes, and on-screen directional controls.
21. **Memory Match** — Card-flipping pair matcher across 3 board sizes with timer and *Perfect Memory* achievement tracking.

---

## Setup & Running Locally

### Prerequisites
- **Node.js** 18+ and **npm** 9+

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

---

## Project Structure

```text
arcadeverse/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/
    │   └── global.css
    ├── context/
    │   └── ArcadeContext.jsx
    ├── data/
    │   └── games.js
    ├── utils/
    │   ├── audio.js
    │   └── storage.js
    ├── components/
    │   ├── Icons.jsx
    │   ├── GameArtwork.jsx
    │   ├── GameCard.jsx
    │   └── GameShell.jsx
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── AllGamesPage.jsx
    │   └── SecondaryPages.jsx
    └── games/
        ├── GameRouter.jsx
        ├── NeonSnake.jsx
        ├── SpaceInvaders.jsx
        ├── PixelPlatformer.jsx
        ├── TurboRacer.jsx
        ├── Breakout.jsx
        ├── ChessGame.jsx
        ├── Sudoku.jsx
        ├── Nonogram.jsx
        ├── TowerDefense.jsx
        ├── WordDetective.jsx
        ├── GeoGuessChallenge.jsx
        ├── BeatMaster.jsx
        ├── SpotTheDifference.jsx
        ├── ReactionRush.jsx
        ├── Pong.jsx
        ├── ConnectFour.jsx
        ├── Battleship.jsx
        ├── Hangman.jsx
        ├── TicTacToe.jsx
        ├── Game2048.jsx
        └── MemoryMatch.jsx
```

---

## Technologies Used

- **React 18** & **Vite 5**
- **JavaScript (ES2022)**
- **HTML5 Canvas 2D** & **Inline SVG**
- **Web Audio API** (zero external audio dependencies)
- **CSS Custom Properties & Responsive Grid/Flexbox**
- **localStorage** for persistent client-side saves
