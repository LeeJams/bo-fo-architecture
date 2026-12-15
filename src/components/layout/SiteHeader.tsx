"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import { CategoryNav } from "./CategoryNav";

const NAV = [
  { href: "/frontend", label: "프론트엔드" },
  { href: "/backend", label: "백엔드" },
  { href: "/compare", label: "비교" },
  { href: "/paths", label: "학습 경로" },
  { href: "/exam", label: "시험" },
  { href: "/glossary", label: "용어 사전" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const menuButton = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);

  // 페이지가 바뀌면 모바일 메뉴를 닫습니다. effect에서 setState를 하면 렌더가
  // 한 번 더 번지므로, 렌더 중에 "직전 경로"와 비교해 바로 정리합니다.
  // 모바일 메뉴 안의 아키텍처 목록은 지금 보고 있는 영역의 것만 보여 줍니다.
  // 영역 밖(홈, 비교, 용어 사전)에서는 목록 없이 주요 링크만 둡니다.
  const activeDomain = pathname.startsWith("/frontend")
    ? ("frontend" as const)
    : pathname.startsWith("/backend")
      ? ("backend" as const)
      : null;

  const [openedAt, setOpenedAt] = React.useState(pathname);
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-border bg-bg-elevated/95 backdrop-blur"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-1 px-3 min-[360px]:gap-3 min-[360px]:px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-1 text-sm font-semibold tracking-tight min-[360px]:gap-2 min-[360px]:text-base"
        >
          <Boxes className="size-5 text-[var(--accent)]" aria-hidden />
          <span>아키텍처 가이드</span>
        </Link>

        <nav aria-label="주요" className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-[var(--radius)] px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
                    : "text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="rounded-[var(--radius)] border border-[var(--border)] p-2 text-[var(--fg-muted)] lg:hidden"
          >
            {open ? (
              <X className="size-4" aria-hidden />
            ) : (
              <Menu className="size-4" aria-hidden />
            )}
            <span className="sr-only">{open ? "메뉴 닫기" : "메뉴 열기"}</span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="scrollbar-thin absolute inset-x-0 top-full max-h-[70dvh] overflow-y-auto overscroll-contain border-y border-border bg-bg-elevated p-4 shadow-md lg:hidden"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
          }}
        >
          {/* 지금 어느 칸에 있는지는 넓은 화면에서만 표시되고 있었습니다.
              메뉴를 접어 쓰는 좁은 화면일수록 더 필요한 표시입니다. */}
          <nav aria-label="주요 (모바일)" className="mb-5 grid grid-cols-2 gap-2">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-[var(--radius)] border px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent)]"
                      : "border-[var(--border)] text-[var(--fg-muted)]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {activeDomain ? <CategoryNav domain={activeDomain} /> : null}
        </div>
      ) : null}
    </header>
  );
}
