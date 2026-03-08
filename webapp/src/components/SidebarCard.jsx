export default function SidebarCard({ title, children, compact = false }) {
  return (
    <section className={`rounded-3xl border border-white/10 bg-white/5 shadow-xl shadow-black/10 ${compact ? "p-4" : "p-5"}`}>
      <div className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">{title}</div>
      {children}
    </section>
  );
}
