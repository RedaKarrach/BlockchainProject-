import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border border-ink/10 bg-white/80 px-3 py-1 text-xs uppercase tracking-[0.2em] text-ink/70",
  {
    variants: {
      tone: {
        neutral: "",
        ink: "bg-ink text-white border-ink/10",
        glow: "bg-glow/20 text-ink border-glow/30",
        coral: "bg-coral/15 text-ink border-coral/30"
      }
    },
    defaultVariants: {
      tone: "neutral"
    }
  }
);

export type BadgeProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ tone, className }))} {...props} />;
}
