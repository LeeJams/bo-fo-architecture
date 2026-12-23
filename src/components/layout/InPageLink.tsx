"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { targetId: string };

/** 화면과 키보드 탐색의 출발점을 함께 옮깁니다. 스크롤과 방문 기록은 Link가 처리합니다. */
export function InPageLink({ targetId, onNavigate, ...props }: Props) {
  return (
    <Link
      {...props}
      href={`#${targetId}`}
      onNavigate={(event) => {
        const target = document.getElementById(targetId);
        const heading = target?.querySelector<HTMLElement>("h1, h2");
        (targetId === "main" ? target : heading)?.focus({ preventScroll: true });
        onNavigate?.(event);
      }}
    />
  );
}
