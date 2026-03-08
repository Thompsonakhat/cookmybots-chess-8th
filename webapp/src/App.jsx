import { useEffect, useMemo, useState } from "react";
import ChessBoard from "./components/ChessBoard.jsx";
import Modal from "./components/Modal.jsx";
import SidebarCard from "./components/SidebarCard.jsx";
import StartScreen from "./components/StartScreen.jsx";
import { createGame, getBoard, getCapturedPieces, getGameResult, getKingSquare, getLegalTargets, buildHistory, needsPromotion, THEMES, serializeGame } from "./lib/chessGame";
import { getThemeColors, haptic, initTelegramMiniApp } from "./lib/telegram";
import { clearStoredGame, loadPrefs, loadStoredGame, savePrefs, saveStoredGame } from "./lib/storage";
import { playUiSound } from "./lib/sound";

function StatusPill({ label, value, tone = "default" }) {
  const tones = {
    default: "bg-white/5 text-slate-200",
    accent: "bg-indigo-500/15 text-indigo-200",
    danger: "bg-rose-500/15 text-rose-200",
    success: "bg-emerald-500/15 text-emerald-200",
  };

  return (
    <div className={`rounded-2xl px-3 py-2 text-sm ${tones[tone] || tones.default}`}>
      <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  );
}

function Captures({ pieces, sideLabel }) {
  return (
    <div className="rounded-2xl bg-slate-950/30 p-3">
      <div className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-500">{sideLabel}</div>
      <div className="flex min-h-8 flex-wrap gap-1 text-xl">
        {pieces.length ? pieces.map((piece, index) => <span key={`${piece}-${index}`}>{piece}</span>) : <span className="text-sm text-slate-500">None</span>}
      </div>
    </div>
  );
}

export default function App() {
  const storedPrefs = loadPrefs() || {};
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showStart, setShowStart] = useState(true);
  const [themeId, setThemeId] = useState(storedPrefs.themeId || "midnight");
  const [soundEnabled, setSoundEnabled] = useState(storedPrefs.soundEnabled ?? true);
  const [chess, setChess] = useState(() => createGame());
  const [selectedSquare, setSelectedSquare] = useState("");
  const [legalTargets, setLegalTargets] = useState([]);
  const [pendingPromotion, setPendingPromotion] = useState(null);
  const [showNewGameConfirm, setShowNewGameConfirm] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [lastMove, setLastMove] = useState(null);

  useEffect(() => {
    try {
      initTelegramMiniApp();
      const saved = loadStoredGame();
      const nextThemeId = saved?.theme || storedPrefs.themeId || "midnight";
      const nextSound = saved?.soundEnabled ?? storedPrefs.soundEnabled ?? true;
      const nextChess = createGame(saved?.fen);
      const history = nextChess.history({ verbose: true });
      setThemeId(nextThemeId);
      setSoundEnabled(nextSound);
      setChess(nextChess);
      setLastMove(history.length ? history[history.length - 1] : null);
      setLoading(false);
    } catch (err) {
      setError(err?.message || "Failed to load the chess app.");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    savePrefs({ themeId, soundEnabled });
    saveStoredGame(serializeGame(chess, themeId, soundEnabled));
  }, [chess, themeId, soundEnabled]);

  useEffect(() => {
    const result = getGameResult(chess);
    if (result.over) {
      setShowGameOver(true);
      playUiSound("end", soundEnabled);
      haptic("success");
    }
  }, [chess, soundEnabled]);

  const theme = THEMES[themeId] || THEMES.midnight;
  const board = useMemo(() => getBoard(chess), [chess]);
  const historyRows = useMemo(() => buildHistory(chess), [chess]);
  const verboseHistory = useMemo(() => chess.history({ verbose: true }), [chess]);
  const capturesRaw = useMemo(() => getCapturedPieces(verboseHistory), [verboseHistory]);
  const captures = {
    white: capturesRaw.white.map((code) => ({ wp: "♙", wn: "♘", wb: "♗", wr: "♖", wq: "♕", wk: "♔", bp: "♟", bn: "♞", bb: "♝", br: "♜", bq: "♛", bk: "♚" }[code])),
    black: capturesRaw.black.map((code) => ({ wp: "♙", wn: "♘", wb: "♗", wr: "♖", wq: "♕", wk: "♔", bp: "♟", bn: "♞", bb: "♝", br: "♜", bq: "♛", bk: "♚" }[code])),
  };
  const result = getGameResult(chess);
  const turnLabel = chess.turn() === "w" ? "White" : "Black";
  const checkSquare = chess.isCheck() ? getKingSquare(chess, chess.turn()) : null;
  const tgColors = getThemeColors();

  function clearSelection() {
    setSelectedSquare("");
    setLegalTargets([]);
  }

  function refreshWithGame(nextChess, move) {
    setChess(createGame(nextChess.fen()));
    setLastMove(move || null);
    clearSelection();
  }

  function handleSquarePress(square) {
    if (pendingPromotion || result.over) return;
    const piece = chess.get(square);

    if (selectedSquare && legalTargets.includes(square)) {
      if (needsPromotion(chess, selectedSquare, square)) {
        setPendingPromotion({ from: selectedSquare, to: square });
        return;
      }
      const next = createGame(chess.fen());
      const move = next.move({ from: selectedSquare, to: square, promotion: "q" });
      if (move) {
        refreshWithGame(next, move);
        playUiSound(move.captured ? "capture" : next.isCheck() ? "check" : "move", soundEnabled);
        haptic(move.captured ? "medium" : "light");
      }
      return;
    }

    if (!piece || piece.color !== chess.turn()) {
      clearSelection();
      return;
    }

    setSelectedSquare(square);
    setLegalTargets(getLegalTargets(chess, square));
    haptic("light");
  }

  function handlePromotion(promotion) {
    if (!pendingPromotion) return;
    const next = createGame(chess.fen());
    const move = next.move({
      from: pendingPromotion.from,
      to: pendingPromotion.to,
      promotion,
    });
    if (move) {
      refreshWithGame(next, move);
      playUiSound(move.captured ? "capture" : next.isCheck() ? "check" : "move", soundEnabled);
      haptic("success");
    }
    setPendingPromotion(null);
  }

  function handleUndo() {
    const next = createGame(chess.fen());
    const undone = next.undo();
    if (!undone) return;
    refreshWithGame(next, next.history({ verbose: true }).slice(-1)[0] || null);
    setShowGameOver(false);
    haptic("warning");
  }

  function handleNewGame() {
    const next = createGame();
    refreshWithGame(next, null);
    setPendingPromotion(null);
    setShowNewGameConfirm(false);
    setShowGameOver(false);
    clearStoredGame();
    saveStoredGame(serializeGame(next, themeId, soundEnabled));
    haptic("success");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-slate-300">
        <div>
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-indigo-400/30 border-t-indigo-400" />
          <div className="text-lg font-semibold text-white">Loading CookMyBots Chess</div>
          <div className="mt-2 text-sm text-slate-400">Preparing the board, controls, and game state.</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-3xl border border-rose-400/20 bg-rose-500/10 p-6 text-center">
          <div className="text-lg font-semibold text-white">Something went wrong</div>
          <div className="mt-2 text-sm text-rose-100">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-3 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-[calc(env(safe-area-inset-top)+12px)] sm:px-5" style={{ color: tgColors.text }}>
      {showStart ? <StartScreen onStart={() => setShowStart(false)} themeName={theme.name} /> : null}

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.2fr)_380px]">
        <div className="space-y-4">
          <div className="rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-2xl shadow-black/20 sm:p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">CookMyBots Chess</div>
                <div className="mt-1 text-2xl font-black text-white">Local pass-and-play chess</div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button onClick={handleUndo} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40" disabled={!verboseHistory.length}>
                  Undo
                </button>
                <button onClick={() => setShowNewGameConfirm(true)} className="rounded-2xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20">
                  New Game
                </button>
              </div>
            </div>

            <div className="mb-4 grid gap-2 sm:grid-cols-3">
              <StatusPill label="Turn" value={`${turnLabel} to move`} tone="accent" />
              <StatusPill label="State" value={chess.isCheck() ? "Check" : result.over ? result.text : "Stable"} tone={chess.isCheck() ? "danger" : result.over ? "success" : "default"} />
              <StatusPill label="Result" value={result.over ? result.text : "In progress"} tone={result.over ? "success" : "default"} />
            </div>

            <ChessBoard
              board={board}
              selectedSquare={selectedSquare}
              legalTargets={legalTargets}
              onSquarePress={handleSquarePress}
              theme={theme}
              lastMove={lastMove}
              checkSquare={checkSquare}
            />
          </div>
        </div>

        <div className="space-y-4">
          <SidebarCard title="Status" compact>
            <div className="space-y-3 text-sm text-slate-300">
              <p>Tap a piece to see legal moves. Only legal moves are allowed. Special rules like castling, en passant, and promotion are fully supported.</p>
              <div className="grid gap-3">
                <Captures pieces={captures.white} sideLabel="Captured by White" />
                <Captures pieces={captures.black} sideLabel="Captured by Black" />
              </div>
            </div>
          </SidebarCard>

          <SidebarCard title="Preferences" compact>
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-sm font-medium text-slate-200">Board theme</div>
                <div className="grid grid-cols-3 gap-2">
                  {Object.values(THEMES).map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => setThemeId(entry.id)}
                      className={`rounded-2xl border px-3 py-3 text-xs font-semibold ${themeId === entry.id ? "border-white/30 bg-white/10 text-white" : "border-white/10 bg-slate-950/30 text-slate-300"}`}
                    >
                      {entry.name}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/30 px-4 py-3 text-sm text-slate-200">
                <span>Sound effects</span>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((value) => !value)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${soundEnabled ? "bg-emerald-500/20 text-emerald-200" : "bg-slate-700 text-slate-300"}`}
                >
                  {soundEnabled ? "On" : "Off"}
                </button>
              </label>
            </div>
          </SidebarCard>

          <SidebarCard title="Move History">
            {historyRows.length ? (
              <div className="max-h-[320px] overflow-auto rounded-2xl bg-slate-950/30">
                <table className="w-full text-sm text-slate-200">
                  <thead className="sticky top-0 bg-slate-900/95 text-xs uppercase tracking-[0.18em] text-slate-400">
                    <tr>
                      <th className="px-3 py-2 text-left">#</th>
                      <th className="px-3 py-2 text-left">White</th>
                      <th className="px-3 py-2 text-left">Black</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyRows.map((row) => (
                      <tr key={row.moveNumber} className="border-t border-white/5">
                        <td className="px-3 py-2 text-slate-400">{row.moveNumber}</td>
                        <td className="px-3 py-2 font-medium text-white">{row.white || "-"}</td>
                        <td className="px-3 py-2 font-medium text-white">{row.black || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-950/30 p-4 text-sm text-slate-400">No moves yet. Start by tapping a white piece.</div>
            )}
          </SidebarCard>
        </div>
      </div>

      <Modal
        open={Boolean(pendingPromotion)}
        title="Choose promotion"
        actions={[
          ["q", "Queen"],
          ["r", "Rook"],
          ["b", "Bishop"],
          ["n", "Knight"],
        ].map(([value, label]) => (
          <button key={value} onClick={() => handlePromotion(value)} className="flex-1 rounded-2xl bg-indigo-500 px-4 py-3 font-semibold text-white">
            {label}
          </button>
        ))}
      >
        Your pawn reached the last rank. Pick the piece you want for promotion.
      </Modal>

      <Modal
        open={showNewGameConfirm}
        title="Start a new game?"
        actions={[
          <button key="cancel" onClick={() => setShowNewGameConfirm(false)} className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white">
            Cancel
          </button>,
          <button key="confirm" onClick={handleNewGame} className="flex-1 rounded-2xl bg-indigo-500 px-4 py-3 font-semibold text-white">
            New Game
          </button>,
        ]}
      >
        This will reset the board, captured pieces, and move history.
      </Modal>

      <Modal
        open={showGameOver}
        title="Game over"
        actions={[
          <button key="close" onClick={() => setShowGameOver(false)} className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white">
            Review Board
          </button>,
          <button key="again" onClick={handleNewGame} className="flex-1 rounded-2xl bg-indigo-500 px-4 py-3 font-semibold text-white">
            Play Again
          </button>,
        ]}
      >
        <div className="space-y-2">
          <div className="text-base font-semibold text-white">{result.text}</div>
          <div className="text-sm text-slate-400">Use Review Board to inspect the final position or start a new game right away.</div>
        </div>
      </Modal>
    </div>
  );
}
