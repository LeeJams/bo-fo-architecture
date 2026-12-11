import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * 페이지 바깥 틀.
 *
 * 페이지마다 폭(2xl·3xl·4xl·5xl·6xl·52rem·80rem)과 위아래 여백(py-10·12·20)이
 * 제각각이라, 메뉴를 눌러 옮겨 다니면 본문이 매번 다른 자리에서 시작했습니다.
 * 폭은 다섯 단계로 줄이고 여백은 하나로 묶습니다.
 *
 *   prose   읽고 끝나는 짧은 화면 (오류·찾을 수 없음)
 *   reading 위에서 아래로 길게 읽는 화면 (학습 경로·시험)
 *   default 목록과 본문이 섞인 보통 화면
 *   wide    좌우로 견주어 보는 화면 (비교)
 *   full    카드가 여러 단으로 깔리는 화면 (용어 사전)
 */
const shellVariants = cva("mx-auto px-4 py-12 sm:px-6", {
  variants: {
    size: {
      prose: "max-w-3xl",
      reading: "max-w-4xl",
      default: "max-w-5xl",
      wide: "max-w-6xl",
      full: "max-w-[80rem]",
    },
  },
  defaultVariants: { size: "default" },
});

export function PageShell({
  className,
  size,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof shellVariants>) {
  return <div className={cn(shellVariants({ size }), className)} {...props} />;
}

interface PageHeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  /** 제목 위에 놓이는 한 줄 — 뱃지나 짧은 꼬리표. */
  eyebrow?: React.ReactNode;
  /** 제목 바로 아래 한 줄 요약. */
  tagline?: React.ReactNode;
  /** 본문 들어가기 전 설명 문단. */
  lead?: React.ReactNode;
  /** 제목 칸의 크기. hero 는 첫 화면에서만 씁니다. */
  size?: "default" | "hero";
}

/**
 * 페이지 머리말.
 *
 * 제목 크기가 페이지마다 달랐습니다(2xl·3xl·3xl→4xl·4xl→5xl). 같은 층위의
 * 화면은 같은 크기로 시작해야 어디에 와 있는지 가늠이 됩니다.
 */
export function PageHeader({
  className,
  title,
  eyebrow,
  tagline,
  lead,
  size = "default",
  children,
  ...props
}: PageHeaderProps) {
  return (
    <header className={cn("mb-8", className)} {...props}>
      {eyebrow ? <div className="mb-4">{eyebrow}</div> : null}
      <h1
        className={cn(
          "font-bold tracking-tight",
          size === "hero"
            ? "text-4xl sm:text-5xl"
            : "text-3xl sm:text-4xl",
        )}
      >
        {title}
      </h1>
      {tagline ? (
        <p className="mt-2 text-[var(--fg-muted)]">{tagline}</p>
      ) : null}
      {lead ? (
        <div className="mt-4 max-w-[44rem] leading-relaxed text-[var(--fg-muted)]">
          {lead}
        </div>
      ) : null}
      {children}
    </header>
  );
}
