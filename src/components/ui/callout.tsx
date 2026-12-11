import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * 콜아웃 — 본문 흐름에서 한 칸 들어 올린 안내 상자.
 *
 * 같은 모양이 60 군데 가까이 손으로 적혀 있었습니다. 색 조합(테두리·배경·
 * 글자)은 토큰 세 개가 늘 짝이라, 한 곳에서 고르게 두면 어긋날 일이 없습니다.
 *
 * 색만으로 뜻을 전하지 않도록, 제목에는 아이콘이나 말머리를 함께 둡니다.
 */

const calloutVariants = cva(
  "rounded-[var(--radius)] border leading-relaxed",
  {
    variants: {
      tone: {
        neutral: "border-[var(--border)] bg-[var(--bg-subtle)]",
        accent: "border-[var(--accent-border)] bg-[var(--accent-subtle)]",
        info: "border-[var(--info-border)] bg-[var(--info-subtle)]",
        good: "border-[var(--good-border)] bg-[var(--good-subtle)]",
        warn: "border-[var(--warn-border)] bg-[var(--warn-subtle)]",
        bad: "border-[var(--bad-border)] bg-[var(--bad-subtle)]",
      },
      size: {
        sm: "px-3 py-2 text-xs",
        md: "px-4 py-3 text-[0.875rem]",
        lg: "p-5 text-[0.9375rem]",
      },
    },
    defaultVariants: { tone: "neutral", size: "md" },
  },
);

const TITLE_TONE = {
  neutral: "text-[var(--fg)]",
  accent: "text-[var(--accent)]",
  info: "text-[var(--info)]",
  good: "text-[var(--good)]",
  warn: "text-[var(--warn)]",
  bad: "text-[var(--bad)]",
} as const;

export interface CalloutProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof calloutVariants> {
  /** 말머리. 생략하면 본문만 놓입니다. */
  title?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  /**
   * 말머리를 본문과 같은 줄에 둡니다 ("비교 가능성 · …" 처럼).
   * 한 줄짜리 안내에서는 줄을 나누는 쪽이 오히려 눈에 거슬립니다.
   */
  inlineTitle?: boolean;
}

export function Callout({
  className,
  tone = "neutral",
  size,
  title,
  icon: Icon,
  inlineTitle = false,
  children,
  ...props
}: CalloutProps) {
  const toneKey = tone ?? "neutral";

  if (!title) {
    return (
      <div className={cn(calloutVariants({ tone, size }), className)} {...props}>
        {children}
      </div>
    );
  }

  if (inlineTitle) {
    return (
      <div className={cn(calloutVariants({ tone, size }), className)} {...props}>
        <span className={cn("font-semibold", TITLE_TONE[toneKey])}>
          {Icon ? (
            <Icon className="mr-1.5 inline size-3.5 -translate-y-px" aria-hidden />
          ) : null}
          {title}
          <span aria-hidden> · </span>
        </span>
        {children}
      </div>
    );
  }

  return (
    <div className={cn(calloutVariants({ tone, size }), className)} {...props}>
      <p
        className={cn(
          "mb-1.5 flex items-center gap-1.5 text-xs font-semibold",
          TITLE_TONE[toneKey],
        )}
      >
        {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden /> : null}
        {title}
      </p>
      {children}
    </div>
  );
}

export { calloutVariants };
