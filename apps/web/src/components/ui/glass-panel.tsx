import { cn } from "@/lib/utils";

export function GlassPanel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-3xl border border-ink/10 bg-white/70 p-6 shadow-glass", className)}>
      {children}
    </div>
  );
}
