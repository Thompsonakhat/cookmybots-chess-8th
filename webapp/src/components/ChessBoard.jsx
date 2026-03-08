import { PIECES } from "../lib/chessGame";

export default function ChessBoard({
  board,
  selectedSquare,
  legalTargets,
  onSquarePress,
  theme,
  lastMove,
  checkSquare,
}) {
  return (
    <div className="aspect-square w-full overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/70 p-2 shadow-2xl shadow-black/30">
      <div className="grid h-full w-full grid-cols-8 overflow-hidden rounded-[22px]">
        {board.flat().map((cell, index) => {
          const fileIndex = index % 8;
          const rankIndex = Math.floor(index / 8);
          const isLight = (fileIndex + rankIndex) % 2 === 0;
          const isSelected = selectedSquare === cell.square;
          const isTarget = legalTargets.includes(cell.square);
          const isLastMove = lastMove?.from === cell.square || lastMove?.to === cell.square;
          const isCheck = checkSquare === cell.square;
          const pieceCode = cell.piece ? `${cell.piece.color}${cell.piece.type}` : "";
          const hasPiece = Boolean(cell.piece);
          const isCaptureTarget = isTarget && hasPiece;

          let background = isLight ? theme.light : theme.dark;
          if (isLastMove) background = theme.last;
          if (isSelected) background = theme.selected;
          if (isCaptureTarget) background = theme.capture;
          else if (isTarget) background = theme.move;
          if (isCheck) background = theme.check;

          return (
            <button
              key={cell.square}
              type="button"
              onClick={() => onSquarePress(cell.square)}
              className="relative flex items-center justify-center transition-transform duration-100 active:scale-95"
              style={{ background }}
            >
              <span className="select-none text-[clamp(1.45rem,5vw,2.45rem)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
                {pieceCode ? PIECES[pieceCode] : ""}
              </span>
              {isTarget && !hasPiece ? (
                <span className="absolute h-3.5 w-3.5 rounded-full bg-white/75 shadow" />
              ) : null}
              {fileIndex === 0 ? (
                <span className="absolute left-1.5 top-1 text-[10px] font-semibold text-black/50">
                  {8 - rankIndex}
                </span>
              ) : null}
              {rankIndex === 7 ? (
                <span className="absolute bottom-1 right-1.5 text-[10px] font-semibold text-black/50">
                  {String.fromCharCode(97 + fileIndex)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
