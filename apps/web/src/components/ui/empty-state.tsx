import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action: { label: string; href: string };
}) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-white/80 p-6 text-center">
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm text-ink/60">{description}</p>
      <Button asChild className="mt-4">
        <a href={action.href}>{action.label}</a>
      </Button>
    </div>
  );
}
