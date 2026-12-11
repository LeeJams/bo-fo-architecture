import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius)] text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] shadow-[var(--shadow-sm)]",
        secondary:
          "bg-[var(--bg-elevated)] text-[var(--fg)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]",
        subtle:
          "bg-[var(--bg-subtle)] text-[var(--fg)] hover:bg-[var(--bg-inset)]",
        ghost: "text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]",
        outline:
          "border border-[var(--border-strong)] text-[var(--fg)] hover:bg-[var(--bg-subtle)]",
        /* 되돌릴 수 없는 동작. 색만으로 알리지 않도록 늘 글자로 무엇이
           지워지는지 함께 적습니다. */
        danger:
          "border border-[var(--bad-border)] bg-[var(--bad-subtle)] text-[var(--bad)] hover:bg-[var(--bad)] hover:text-[var(--accent-fg)] hover:border-[var(--bad)]",
      },
      size: {
        sm: "h-8 px-3 text-[0.875rem] [&_svg]:size-3.5",
        md: "h-10 px-4 [&_svg]:size-4",
        lg: "h-12 px-6 text-base [&_svg]:size-5",
        icon: "size-9 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
