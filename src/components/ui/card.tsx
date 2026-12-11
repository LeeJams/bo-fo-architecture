import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * 카드 — 테두리로 묶인 큰 표면.
 *
 * 이 사이트에서 가장 많이 반복되는 모양입니다. 서른 곳 넘게 손으로 적혀
 * 있었고, 그래서 안쪽 여백이 p-4·p-5·p-6·p-4 sm:p-5·p-5 sm:p-6 로 갈리고
 * 색 조합도 제각각이었습니다. 여기 한 벌로 모읍니다.
 *
 * 그림자에 대해 — 이 사이트에서 shadow-sm 은 '떠 있음'이 아니라 '지금 이것'
 * 이라는 뜻으로 쓰입니다(용어 사전의 열린 항목, 학습 경로의 다음 단계,
 * 테마 토글과 탭의 선택된 칸). 그래서 카드의 기본값에서는 빼고, 그 뜻이
 * 필요한 자리에만 `active` 로 붙입니다.
 */
const cardVariants = cva("rounded-[var(--radius-lg)] border", {
  variants: {
    tone: {
      default: "border-[var(--border)] bg-[var(--bg-elevated)]",
      /** 본문보다 한 단계 가라앉은 표면 — 보조 설명, 빈 상태. */
      subtle: "border-[var(--border)] bg-[var(--bg-subtle)]",
      accent: "border-[var(--accent-border)] bg-[var(--accent-subtle)]",
      good: "border-[var(--good-border)] bg-[var(--good-subtle)]",
      warn: "border-[var(--warn-border)] bg-[var(--warn-subtle)]",
      bad: "border-[var(--bad-border)] bg-[var(--bad-subtle)]",
      info: "border-[var(--info-border)] bg-[var(--info-subtle)]",
      /** 아직 내용이 없는 자리. */
      dashed: "border-dashed border-[var(--border-strong)]",
    },
    /**
     * 안쪽 여백. `smUp`·`mdUp` 은 좁은 화면에서 한 단계 작게 시작해
     * 넓어지면 올라갑니다.
     */
    padding: {
      none: "",
      sm: "p-4",
      md: "p-5",
      lg: "p-6",
      smUp: "p-4 sm:p-5",
      mdUp: "p-5 sm:p-6",
    },
    /** 눌러서 이동하는 카드. */
    interactive: {
      true: "transition-colors hover:border-[var(--accent-border)]",
      false: "",
    },
    /** 지금 보고 있는 것 · 다음에 할 것. 테두리와 그림자로 한 장만 띄웁니다. */
    active: {
      true: "border-[var(--accent-border)] shadow-[var(--shadow-sm)]",
      false: "",
    },
  },
  defaultVariants: {
    tone: "default",
    padding: "none",
    interactive: false,
    active: false,
  },
});

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  /** `<article>`·`<section>`·`<nav>`·`<Link>` 등 다른 요소로 그립니다. */
  asChild?: boolean;
}

export function Card({
  className,
  tone,
  padding,
  interactive,
  active,
  asChild,
  ...props
}: CardProps) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      className={cn(
        cardVariants({ tone, padding, interactive, active }),
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pb-3", className)} {...props} />;
}

export function CardTitle({
  className,
  as: As = "h3",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { as?: React.ElementType }) {
  return (
    <As
      className={cn("text-base font-semibold leading-snug tracking-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm leading-relaxed text-[var(--fg-muted)]", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pt-0", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center gap-2 p-5 pt-0", className)}
      {...props}
    />
  );
}

export { cardVariants };
