export default function StartScreen({ onStart, themeName }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 shadow-2xl shadow-indigo-950/30">
        <div className="p-6 sm:p-8">
          <div className="mb-2 inline-flex rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-200">
            Telegram Mini App Chess
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">CookMyBots Chess</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
            Premium local two-player chess with full legal rules, smooth tap controls, move history, undo, themes, and polished game-over flow.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200">Full legal move validation</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200">Pass-and-play on one device</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200">Current theme: {themeName}</div>
          </div>
          <button
            onClick={onStart}
            className="mt-6 w-full rounded-2xl bg-indigo-500 px-4 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition active:scale-[0.99]"
          >
            Start Playing
          </button>
        </div>
      </div>
    </div>
  );
}
