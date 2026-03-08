import { Chess } from "chess.js";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

export const PIECES = {
  wp: "♙",
  wn: "♘",
  wb: "♗",
  wr: "♖",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  bn: "♞",
  bb: "♝",
  br: "♜",
  bq: "♛",
  bk: "♚",
};

export const THEMES = {
  midnight: {
    id: "midnight",
    name: "Midnight",
    light: "#cbd5e1",
    dark: "#334155",
    accent: "#818cf8",
    move: "rgba(99,102,241,0.38)",
    capture: "rgba(244,63,94,0.38)",
    selected: "rgba(56,189,248,0.44)",
    last: "rgba(250,204,21,0.28)",
    check: "rgba(239,68,68,0.42)",
  },
  royal: {
    id: "royal",
    name: "Royal",
    light: "#f5e9d0",
    dark: "#7c5c3b",
    accent: "#f59e0b",
    move: "rgba(245,158,11,0.34)",
    capture: "rgba(220,38,38,0.34)",
    selected: "rgba(59,130,246,0.34)",
    last: "rgba(168,85,247,0.28)",
    check: "rgba(225,29,72,0.44)",
  },
  emerald: {
    id: "emerald",
    name: "Emerald",
    light: "#d1fae5",
    dark: "#065f46",
    accent: "#10b981",
    move: "rgba(16,185,129,0.36)",
    capture: "rgba(239,68,68,0.34)",
    selected: "rgba(59,130,246,0.34)",
    last: "rgba(34,197,94,0.24)",
    check: "rgba(244,63,94,0.42)",
  },
};

export function createGame(initialFen) {
  return new Chess(initialFen);
}

export function getBoard(chess) {
  const board = [];
  for (const rank of RANKS) {
    const row = [];
    for (const file of FILES) {
      const square = `${file}${rank}`;
      const piece = chess.get(square);
      row.push({
        square,
        piece,
      });
    }
    board.push(row);
  }
  return board;
}

export function getLegalTargets(chess, square) {
  const moves = chess.moves({ square, verbose: true });
  return moves.map((move) => move.to);
}

export function makeMove(chess, from, to, promotion) {
  try {
    return chess.move({ from, to, promotion: promotion || "q" });
  } catch {
    return null;
  }
}

export function getCapturedPieces(history) {
  const white = [];
  const black = [];
  history.forEach((move) => {
    if (!move.captured) return;
    const code = `${move.color === "w" ? "b" : "w"}${move.captured}`;
    if (move.color === "w") white.push(code);
    else black.push(code);
  });
  return { white, black };
}

export function getKingSquare(chess, color) {
  const board = chess.board();
  for (let rank = 0; rank < board.length; rank += 1) {
    for (let file = 0; file < board[rank].length; file += 1) {
      const piece = board[rank][file];
      if (piece && piece.type === "k" && piece.color === color) {
        return `${FILES[file]}${8 - rank}`;
      }
    }
  }
  return null;
}

export function getGameResult(chess) {
  if (chess.isCheckmate()) {
    return {
      over: true,
      code: "checkmate",
      text: `${chess.turn() === "w" ? "Black" : "White"} wins by checkmate`,
    };
  }
  if (chess.isStalemate()) {
    return {
      over: true,
      code: "stalemate",
      text: "Draw by stalemate",
    };
  }
  if (chess.isDraw()) {
    return {
      over: true,
      code: "draw",
      text: "Draw",
    };
  }
  return {
    over: false,
    code: "active",
    text: chess.isCheck() ? `${chess.turn() === "w" ? "White" : "Black"} is in check` : "Game in progress",
  };
}

export function serializeGame(chess, theme, soundEnabled) {
  return {
    fen: chess.fen(),
    pgn: chess.pgn(),
    theme,
    soundEnabled,
  };
}

export function buildHistory(chess) {
  const verbose = chess.history({ verbose: true });
  const rows = [];
  for (let i = 0; i < verbose.length; i += 2) {
    rows.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: verbose[i]?.san || "",
      black: verbose[i + 1]?.san || "",
    });
  }
  return rows;
}

export function needsPromotion(chess, from, to) {
  const piece = chess.get(from);
  if (!piece || piece.type !== "p") return false;
  const targetRank = to[1];
  return (piece.color === "w" && targetRank === "8") || (piece.color === "b" && targetRank === "1");
}
