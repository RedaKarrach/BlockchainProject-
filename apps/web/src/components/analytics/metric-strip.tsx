import { Badge } from "@/components/ui/badge";

export function MetricStrip({
  title,
  value,
  trend,
  tone = "neutral"
}: {
  title: string;
  value: string;
  trend: string;
  tone?: "neutral" | "glow" | "coral" | "ink";
}) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-ink/10 bg-white/80 p-5 shadow-glass">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.2em] text-ink/50">{title}</p>
        <Badge tone={tone}>{trend}</Badge>
      </div>
      <p className="text-3xl font-semibold text-ink">{value}</p>
      <p className="text-sm text-ink/60">Updated 2 minutes ago</p>
    </div>
  );
}
