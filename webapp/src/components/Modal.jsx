export default function Modal({ open, title, children, actions }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-4 backdrop-blur md:items-center">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/95 p-5 shadow-2xl shadow-black/40">
        <div className="mb-3 text-lg font-semibold text-white">{title}</div>
        <div className="text-sm text-slate-300">{children}</div>
        {actions ? <div className="mt-5 flex gap-3">{actions}</div> : null}
      </div>
    </div>
  );
}
