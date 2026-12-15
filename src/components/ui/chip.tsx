import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * 칩 — 둥근 알약 모양의 작은 조각.
 *
 * 이 사이트에는 같은 모양이 세 가지 쓰임으로 나옵니다.
 *   1. 링크 칩: "관련 아키텍처", "용어 사전" 처럼 눌러서 이동하는 것
 *   2. 토글 칩: 목록 필터처럼 눌러서 켜고 끄는 것
 *   3. 뱃지:    누를 수 없는 표시 (→ ui/badge.tsx)
 *
 * 1과 2가 파일마다 조금씩 다른 치수로 적혀 있어서, 같은 화면 안에서도
 * 글자 크기와 여백이 어긋나 있었습니다. 여기 한 벌로 모읍니다.
 */

const chipVariants = cva(
  "inline-flex max-w-full items-center gap-1.5 whitespace-normal rounded-full border font-medium transition-colors disabled:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      size: {
        sm: "px-2.5 py-1 text-xs [&_svg]:size-3",
        md: "px-3 py-1.5 text-[0.875rem] [&_svg]:size-3.5",
      },
      /** on = 선택됨. 링크 칩은 항상 off 입니다. */
      state: {
        off: "border-[var(--border)] bg-transparent text-[var(--fg-muted)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-subtle)] hover:text-[var(--accent)]",
        on: "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent)]",
      },
    },
    defaultVariants: { size: "md", state: "off" },
  },
);

export interface ChipProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof chipVariants> {
  asChild?: boolean;
}

/** 눌러서 이동하는 칩. `asChild` 로 `<Link>` 를 감싸 씁니다. */
export function Chip({ className, size, state, asChild, ...props }: ChipProps) {
  const Comp = asChild ? Slot : "span";
  return (
    <Comp className={cn(chipVariants({ size, state }), className)} {...props} />
  );
}

export interface ToggleChipProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-pressed">,
    VariantProps<typeof chipVariants> {
  pressed: boolean;
}

/**
 * 눌러서 켜고 끄는 칩.
 *
 * `aria-pressed` 를 직접 받지 않고 `pressed` 한 값에서 모양과 상태를 함께
 * 만듭니다. 둘이 어긋나면 보이는 것과 읽어 주는 것이 달라지기 때문입니다.
 */
export function ToggleChip({
  className,
  size,
  pressed,
  disabled,
  ...props
}: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      className={cn(
        chipVariants({ size, state: pressed ? "on" : "off" }),
        // 꺼져 있는 칩은 배경을 깔아 '누를 수 있는 것'으로 보이게 합니다.
        // 링크 칩(투명 배경)과 달리 목록 위에 여러 개가 모여 있어서,
        // 테두리만으로는 눌리는 자리인지 잘 읽히지 않습니다.
        !pressed && "bg-[var(--bg-elevated)] border-[var(--border-strong)]",
        disabled && "cursor-not-allowed opacity-40 hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg-muted)]",
        className,
      )}
      {...props}
    />
  );
}

export { chipVariants };
