import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral:
          "border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]",
        accent:
          "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent)]",
        good: "border-[var(--good-border)] bg-[var(--good-subtle)] text-[var(--good)]",
        warn: "border-[var(--warn-border)] bg-[var(--warn-subtle)] text-[var(--warn)]",
        bad: "border-[var(--bad-border)] bg-[var(--bad-subtle)] text-[var(--bad)]",
        info: "border-[var(--info-border)] bg-[var(--info-subtle)] text-[var(--info)]",
        outline: "border-[var(--border-strong)] bg-transparent text-[var(--fg-muted)]",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({
  className,
  tone,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { badgeVariants };
