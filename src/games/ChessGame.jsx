import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../components/GameShell';
import { useArcade } from '../context/ArcadeContext';
import { arcadeAudio } from '../utils/audio';

const UNICODE = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

const PIECE_VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };

function createInitialBoard() {
  const b = Array.from({ length: 8 }, () => Array(8).fill(null));
  const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  for (let c = 0; c < 8; c += 1) {
    b[0][c] = `b${back[c]}`;
    b[1][c] = 'bP';
    b[6][c] = 'wP';
    b[7][c] = `w${back[c]}`;
  }
  return b;
}

function cloneBoard(b) {
  return b.map((r) => [...r]);
}

function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function findKing(board, color) {
  const target = `${color}K`;
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      if (board[r][c] === target) return [r, c];
    }
  }
  return null;
}

function isSquareAttacked(board, r, c, byColor) {
  // Pawn attacks
  const pDir = byColor === 'w' ? 1 : -1;
  for (const dc of [-1, 1]) {
    const pr = r + pDir;
    const pc = c + dc;
    if (inBounds(pr, pc) && board[pr][pc] === `${byColor}P`) return true;
  }
  // Knight
  const kn = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (const [dr, dc] of kn) {
    if (inBounds(r + dr, c + dc) && board[r + dr][c + dc] === `${byColor}N`) return true;
  }
  // King
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      if (inBounds(r + dr, c + dc) && board[r + dr][c + dc] === `${byColor}K`) return true;
    }
  }
  // Sliding rook/queen
  const rookDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dr, dc] of rookDirs) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece) {
        if (piece[0] === byColor && (piece[1] === 'R' || piece[1] === 'Q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  // Sliding bishop/queen
  const bishDirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const [dr, dc] of bishDirs) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece) {
        if (piece[0] === byColor && (piece[1] === 'B' || piece[1] === 'Q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  return false;
}

function isInCheck(board, color) {
  const k = findKing(board, color);
  if (!k) return false;
  return isSquareAttacked(board, k[0], k[1], color === 'w' ? 'b' : 'w');
}

function applyMove(board, move, castling) {
  const nb = cloneBoard(board);
  const nextCast = { ...castling };
  const piece = nb[move.fr][move.fc];
  const color = piece[0];
  const type = piece[1];

  nb[move.fr][move.fc] = null;
  if (move.enPassant) {
    nb[move.fr][move.tc] = null;
  }
  if (move.castle === 'K') {
    nb[move.fr][5] = `${color}R`;
    nb[move.fr][7] = null;
  } else if (move.castle === 'Q') {
    nb[move.fr][3] = `${color}R`;
    nb[move.fr][0] = null;
  }

  let placed = piece;
  if (type === 'P' && (move.tr === 0 || move.tr === 7)) {
    placed = `${color}Q`;
  }
  nb[move.tr][move.tc] = placed;

  if (piece === 'wK') { nextCast.wK = false; nextCast.wQ = false; }
  if (piece === 'bK') { nextCast.bK = false; nextCast.bQ = false; }
  if (move.fr === 7 && move.fc === 7) nextCast.wK = false;
  if (move.fr === 7 && move.fc === 0) nextCast.wQ = false;
  if (move.fr === 0 && move.fc === 7) nextCast.bK = false;
  if (move.fr === 0 && move.fc === 0) nextCast.bQ = false;
  if (move.tr === 7 && move.tc === 7) nextCast.wK = false;
  if (move.tr === 7 && move.tc === 0) nextCast.wQ = false;
  if (move.tr === 0 && move.tc === 7) nextCast.bK = false;
  if (move.tr === 0 && move.tc === 0) nextCast.bQ = false;

  let nextEp = null;
  if (type === 'P' && Math.abs(move.tr - move.fr) === 2) {
    nextEp = [(move.fr + move.tr) / 2, move.fc];
  }
  return { board: nb, castling: nextCast, enPassant: nextEp };
}

function getPseudoMoves(board, r, c, castling, enPassant) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = piece[0];
  const opp = color === 'w' ? 'b' : 'w';
  const type = piece[1];
  const moves = [];

  if (type === 'P') {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    if (inBounds(r + dir, c) && !board[r + dir][c]) {
      moves.push({ fr: r, fc: c, tr: r + dir, tc: c });
      if (r === startRow && !board[r + dir * 2][c]) {
        moves.push({ fr: r, fc: c, tr: r + dir * 2, tc: c });
      }
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      if (board[nr][nc] && board[nr][nc][0] === opp) {
        moves.push({ fr: r, fc: c, tr: nr, tc: nc });
      } else if (enPassant && enPassant[0] === nr && enPassant[1] === nc) {
        moves.push({ fr: r, fc: c, tr: nr, tc: nc, enPassant: true });
      }
    }
  } else if (type === 'N') {
    const offs = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    for (const [dr, dc] of offs) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc][0] === opp)) {
        moves.push({ fr: r, fc: c, tr: nr, tc: nc });
      }
    }
  } else if (type === 'K') {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc][0] === opp)) {
          moves.push({ fr: r, fc: c, tr: nr, tc: nc });
        }
      }
    }
    // Castling
    const homeRow = color === 'w' ? 7 : 0;
    if (r === homeRow && c === 4 && !isSquareAttacked(board, r, c, opp)) {
      if (castling[`${color}K`] && !board[homeRow][5] && !board[homeRow][6]
        && !isSquareAttacked(board, homeRow, 5, opp) && !isSquareAttacked(board, homeRow, 6, opp)) {
        moves.push({ fr: r, fc: c, tr: homeRow, tc: 6, castle: 'K' });
      }
      if (castling[`${color}Q`] && !board[homeRow][1] && !board[homeRow][2] && !board[homeRow][3]
        && !isSquareAttacked(board, homeRow, 3, opp) && !isSquareAttacked(board, homeRow, 2, opp)) {
        moves.push({ fr: r, fc: c, tr: homeRow, tc: 2, castle: 'Q' });
      }
    }
  } else {
    const dirs = [];
    if (type === 'R' || type === 'Q') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    if (type === 'B' || type === 'Q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        if (!board[nr][nc]) {
          moves.push({ fr: r, fc: c, tr: nr, tc: nc });
        } else {
          if (board[nr][nc][0] === opp) moves.push({ fr: r, fc: c, tr: nr, tc: nc });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }
  return moves;
}

function getAllLegalMoves(board, color, castling, enPassant) {
  const legal = [];
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      if (board[r][c] && board[r][c][0] === color) {
        const pseudo = getPseudoMoves(board, r, c, castling, enPassant);
        for (const m of pseudo) {
          const res = applyMove(board, m, castling);
          if (!isInCheck(res.board, color)) legal.push(m);
        }
      }
    }
  }
  return legal;
}

function evaluateBoard(board) {
  let score = 0;
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (!p) continue;
      const centerBonus = (3.5 - Math.abs(3.5 - r)) * 4 + (3.5 - Math.abs(3.5 - c)) * 4;
      const val = PIECE_VAL[p[1]] + centerBonus;
      score += p[0] === 'b' ? val : -val;
    }
  }
  return score;
}

function pickAIMove(board, castling, enPassant, difficulty) {
  const moves = getAllLegalMoves(board, 'b', castling, enPassant);
  if (moves.length === 0) return null;
  if (difficulty === 'Easy') {
    const captures = moves.filter((m) => board[m.tr][m.tc]);
    if (captures.length && Math.random() < 0.6) {
      return captures[Math.floor(Math.random() * captures.length)];
    }
    return moves[Math.floor(Math.random() * moves.length)];
  }
  const depth = difficulty === 'Hard' ? 2 : 1;

  const minimax = (b, cast, ep, d, alpha, beta, maximizing) => {
    const color = maximizing ? 'b' : 'w';
    const ms = getAllLegalMoves(b, color, cast, ep);
    if (d === 0 || ms.length === 0) {
      if (ms.length === 0) {
        return isInCheck(b, color) ? (maximizing ? -99999 : 99999) : 0;
      }
      return evaluateBoard(b);
    }
    if (maximizing) {
      let best = -Infinity;
      for (const m of ms) {
        const next = applyMove(b, m, cast);
        const val = minimax(next.board, next.castling, next.enPassant, d - 1, alpha, beta, false);
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (beta <= alpha) break;
      }
      return best;
    }
    let best = Infinity;
    for (const m of ms) {
      const next = applyMove(b, m, cast);
      const val = minimax(next.board, next.castling, next.enPassant, d - 1, alpha, beta, true);
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  };

  let bestMove = moves[0];
  let bestVal = -Infinity;
  for (const m of moves) {
    const next = applyMove(board, m, castling);
    const val = minimax(next.board, next.castling, next.enPassant, depth - 1, -Infinity, Infinity, false) + Math.random() * 6;
    if (val > bestVal) {
      bestVal = val;
      bestMove = m;
    }
  }
  return bestMove;
}

export default function ChessGame({ onBack }) {
  const { recordGameResult } = useArcade();
  const [board, setBoard] = useState(createInitialBoard);
  const [turn, setTurn] = useState('w');
  const [mode, setMode] = useState('ai'); // 'ai' | '2p'
  const [difficulty, setDifficulty] = useState('Medium');
  const [castling, setCastling] = useState({ wK: true, wQ: true, bK: true, bQ: true });
  const [enPassant, setEnPassant] = useState(null);
  const [selected, setSelected] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing');
  const [statusMsg, setStatusMsg] = useState('');

  const resetGame = useCallback(() => {
    setBoard(createInitialBoard());
    setTurn('w');
    setCastling({ wK: true, wQ: true, bK: true, bQ: true });
    setEnPassant(null);
    setSelected(null);
    setLastMove(null);
    setScore(0);
    setStatus('playing');
    setStatusMsg('');
    arcadeAudio.playClick();
  }, []);

  const executeMove = useCallback((move) => {
    const captured = board[move.tr][move.tc];
    const next = applyMove(board, move, castling);
    const nextTurn = turn === 'w' ? 'b' : 'w';
    setBoard(next.board);
    setCastling(next.castling);
    setEnPassant(next.enPassant);
    setLastMove(move);
    setSelected(null);
    setTurn(nextTurn);

    let nextScore = score;
    if (captured && turn === 'w') {
      const pts = Math.round(PIECE_VAL[captured[1]] / 10);
      nextScore = score + pts;
      setScore(nextScore);
      arcadeAudio.playScore();
    } else {
      arcadeAudio.playMove();
    }

    const oppMoves = getAllLegalMoves(next.board, nextTurn, next.castling, next.enPassant);
    const inCheck = isInCheck(next.board, nextTurn);

    // Check insufficient material draw
    const pieces = next.board.flat().filter(Boolean);
    const onlyKings = pieces.length === 2;

    if (oppMoves.length === 0) {
      if (inCheck) {
        const winner = turn === 'w' ? 'White' : 'Black';
        const wonByUser = mode === '2p' || turn === 'w';
        const finalScore = wonByUser ? nextScore + 250 : nextScore;
        setScore(finalScore);
        setStatus(wonByUser ? 'victory' : 'gameover');
        setStatusMsg(`Checkmate! ${winner} wins the match.`);
        if (wonByUser) arcadeAudio.playWin();
        else arcadeAudio.playGameOver();
        recordGameResult('chess', finalScore, { won: wonByUser });
      } else {
        setStatus('gameover');
        setStatusMsg('Stalemate — Match Drawn!');
        recordGameResult('chess', nextScore + 50, { won: false });
      }
    } else if (onlyKings) {
      setStatus('gameover');
      setStatusMsg('Draw by insufficient material.');
      recordGameResult('chess', nextScore + 50, { won: false });
    }
  }, [board, castling, turn, score, mode, recordGameResult]);

  // AI turn
  useEffect(() => {
    if (status !== 'playing' || mode !== 'ai' || turn !== 'b') return;
    const t = setTimeout(() => {
      const m = pickAIMove(board, castling, enPassant, difficulty);
      if (m) executeMove(m);
    }, 320);
    return () => clearTimeout(t);
  }, [status, mode, turn, board, castling, enPassant, difficulty, executeMove]);

  const legalForSelected = selected
    ? getAllLegalMoves(board, turn, castling, enPassant).filter((m) => m.fr === selected[0] && m.fc === selected[1])
    : [];

  const handleSquareClick = (r, c) => {
    if (status !== 'playing') return;
    if (mode === 'ai' && turn === 'b') return;

    const moveMatch = legalForSelected.find((m) => m.tr === r && m.tc === c);
    if (moveMatch) {
      executeMove(moveMatch);
      return;
    }

    const piece = board[r][c];
    if (piece && piece[0] === turn) {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const inCheckNow = isInCheck(board, turn);

  return (
    <GameShell
      gameId="chess"
      score={score}
      extraHud={[
        { label: 'Turn', value: turn === 'w' ? 'White' : 'Black', color: turn === 'w' ? 'var(--neon-cyan)' : 'var(--neon-purple)' },
        { label: 'State', value: inCheckNow ? 'CHECK!' : 'Active', color: inCheckNow ? 'var(--neon-red)' : 'var(--neon-green)' },
      ]}
      difficulty={difficulty}
      onDifficultyChange={(d) => { setDifficulty(d); }}
      onRestart={resetGame}
      onBack={onBack}
      status={status}
      statusTitle={status === 'victory' ? 'Checkmate Victory!' : 'Match Finished'}
      statusMessage={statusMsg}
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button className={`chip ${mode === 'ai' ? 'active' : ''}`} onClick={() => { setMode('ai'); resetGame(); }}>
          vs AI
        </button>
        <button className={`chip ${mode === '2p' ? 'active' : ''}`} onClick={() => { setMode('2p'); resetGame(); }}>
          Local 2-Player
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, minmax(36px, 54px))',
          border: '2px solid var(--neon-cyan)',
          borderRadius: 8,
          overflow: 'hidden',
          boxShadow: '0 0 24px rgba(0,240,255,0.18)',
        }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isLight = (r + c) % 2 === 0;
            const isSel = selected && selected[0] === r && selected[1] === c;
            const isLegal = legalForSelected.some((m) => m.tr === r && m.tc === c);
            const isLast = lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c));
            let bg = isLight ? '#1e2c5a' : '#0f1735';
            if (isLast) bg = 'rgba(168,85,247,0.34)';
            if (isSel) bg = 'rgba(0,240,255,0.38)';
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => handleSquareClick(r, c)}
                aria-label={`Square ${r},${c}`}
                style={{
                  aspectRatio: '1',
                  background: bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 'clamp(1.3rem, 3vw, 2rem)',
                  color: cell?.startsWith('w') ? '#f8fafc' : '#c084fc',
                  position: 'relative',
                  textShadow: cell?.startsWith('w') ? '0 0 8px rgba(0,240,255,0.5)' : '0 0 8px rgba(168,85,247,0.6)',
                }}
              >
                {cell ? UNICODE[cell] : ''}
                {isLegal && (
                  <span
                    style={{
                      position: 'absolute',
                      width: cell ? '86%' : 12,
                      height: cell ? '86%' : 12,
                      borderRadius: '50%',
                      border: cell ? '3px solid #00f0ff' : 'none',
                      background: cell ? 'transparent' : 'rgba(0,240,255,0.65)',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </button>
            );
          })
        )}
      </div>
    </GameShell>
  );
}
