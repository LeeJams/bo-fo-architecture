"use client";

import * as React from "react";
import { InPageLink } from "./InPageLink";
import { ChevronDown, List } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useRevealCurrent } from "./useRevealCurrent";

export interface TocItem {
  id: string;
  label: string;
  hint?: string;
}

const headings: Record<string, string> = {
  overview: "개념과 구조",
  directory: "구현과 변경",
  cons: "설계 판단과 복습",
};

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = React.useState(items[0]?.id);
  const [open, setOpen] = React.useState(false);
  const nav = useRevealCurrent(activeId);
  const index = items.findIndex((item) => item.id === activeId);

  React.useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;

    // 길이가 다른 절 사이를 건너뛰거나 위로 스크롤해도 같은 기준선을 씁니다.
    let frame = 0;
    function update() {
      frame = 0;
      const line = Math.min(200, Math.max(160, window.innerHeight * 0.25));
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > line) break;
        current = section;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = sections[sections.length - 1];
      }
      setActiveId(current.id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    sections.forEach((section) => observer.observe(section));
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  const position = (
    <span className="shrink-0 text-xs font-medium tabular-nums text-fg-muted">
      <span className="sr-only">현재 절 </span>
      <strong className="text-accent">{index + 1}</strong> / {items.length}
    </span>
  );

  const links = (
    <ol>
      {items.map(({ id, label, hint }, i) => {
        const active = activeId === id;
        return (
          <li key={id}>
            {headings[id] && (
              <h3
                className={cn(
                  "mb-1.5 px-2 text-xs font-bold text-fg",
                  i > 0 && "mt-3 border-t border-border pt-3",
                )}
              >
                {headings[id]}
              </h3>
            )}
            <InPageLink
              targetId={id}
              title={hint}
              onNavigate={() => setOpen(false)}
              aria-current={active ? "location" : undefined}
              className={cn(
                "flex min-h-10 items-center gap-2 rounded-lg px-2 py-1.5 text-sm leading-snug transition-colors xl:min-h-8",
                active
                  ? "bg-accent-subtle font-semibold text-accent"
                  : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "shrink-0 text-xs font-medium tabular-nums",
                  !active && "text-fg-subtle",
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              {label}
              {hint && <span className="sr-only"> {hint}</span>}
            </InPageLink>
          </li>
        );
      })}
    </ol>
  );

  return (
    <nav ref={nav} aria-label="본문 목차">
      <div className="hidden xl:block">
        <div className="mb-4 flex min-h-8 items-center gap-2 px-1">
          <List className="size-4.5 text-accent" aria-hidden />
          <h2 className="mr-auto font-bold">이 페이지 목차</h2>
          {position}
        </div>
        {links}
      </div>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="group flex min-h-11 w-full items-center gap-2 py-1.5 text-sm font-semibold text-accent xl:hidden">
          <List className="size-4 shrink-0" aria-hidden />
          <span className="shrink-0">목차</span>
          <span className="mr-auto border-l border-border pl-2 text-left font-medium leading-snug text-fg">
            {items[index]?.label}
          </span>
          {position}
          <ChevronDown
            className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label="본문 목차"
          onCloseAutoFocus={(event) => {
            // 절을 선택해 제목으로 이동한 경우에만 트리거로 돌아가지 않습니다.
            if (document.activeElement?.matches("article h1, article h2")) event.preventDefault();
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const panel = event.target as HTMLElement;
            const active = panel.querySelector<HTMLElement>("a[aria-current]");
            active?.focus({ preventScroll: true });
            // Radix가 열릴 위치와 최대 높이를 정한 뒤에만 스크롤할 수 있습니다.
            requestAnimationFrame(() => {
              if (active && panel.isConnected) {
                panel.scrollTop = active.offsetTop - panel.clientHeight / 2;
              }
            });
          }}
          className="scrollbar-thin max-h-[min(70dvh,var(--radix-popover-content-available-height))] overflow-y-auto overscroll-contain p-3 xl:hidden"
        >
          {links}
        </PopoverContent>
      </Popover>
    </nav>
  );
}
