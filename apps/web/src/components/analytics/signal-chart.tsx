export function SignalChart({
  title,
  series
}: {
  title: string;
  series: { label: string; value: number }[];
}) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-white/80 p-6">
      <p className="text-xs uppercase tracking-[0.2em] text-ink/50">{title}</p>
      <div className="mt-6 space-y-3">
        {series.map((item) => (
          <div key={item.label} className="grid grid-cols-[110px_1fr_40px] items-center gap-4">
            <span className="text-xs text-ink/50">{item.label}</span>
            <div className="h-2 rounded-full bg-ink/5">
              <div
                className="h-2 rounded-full bg-ink"
                style={{ width: `${item.value}%` }}
              />
            </div>
            <span className="text-xs text-ink/50">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
