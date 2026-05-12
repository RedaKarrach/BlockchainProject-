export function ActivityStream({ items }: { items: { title: string; detail: string; time: string }[] }) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-white/80 p-6">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Live activity</p>
        <span className="text-xs text-ink/40">Streaming on-chain</span>
      </div>
      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item.title} className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink">{item.title}</p>
              <p className="text-sm text-ink/60">{item.detail}</p>
            </div>
            <span className="text-xs text-ink/40">{item.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
