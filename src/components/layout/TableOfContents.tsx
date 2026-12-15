"use client";

import * as React from "react";
import { ChevronDown, List } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  label: string;
}

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = React.useState(items[0]?.id);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;

    // 길이가 다른 절 사이를 건너뛰거나 위로 스크롤해도 같은 기준선을 씁니다.
    let frame = 0;
    function update() {
      frame = 0;
      const line = Math.max(160, window.innerHeight * 0.25);
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > line) break;
        current = section;
      }
      setActiveId(current.id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  const links = (
    <ul className="space-y-0.5 border-l border-border">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            onClick={() => setOpen(false)}
            aria-current={activeId === item.id ? "location" : undefined}
            className={cn(
              "-ml-px block border-l-2 py-2.5 pl-3 text-sm leading-snug transition-colors xl:py-1.5",
              activeId === item.id
                ? "border-accent font-semibold text-accent"
                : "border-transparent text-fg-muted hover:border-border-strong hover:text-fg",
            )}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <nav aria-label="본문 목차">
      <div className="hidden xl:block">
        <h2 className="mb-3 text-sm font-semibold text-fg">이 페이지 목차</h2>
        {links}
      </div>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="flex min-h-11 w-full items-center gap-2 text-sm font-semibold text-accent xl:hidden">
          <List className="size-4 shrink-0" aria-hidden />
          목차
          <span className="truncate pl-1 font-normal text-fg-muted">
            {items.find((item) => item.id === activeId)?.label}
          </span>
          <ChevronDown className="ml-auto size-4 shrink-0" aria-hidden />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label="본문 목차"
          className="scrollbar-thin max-h-[min(65dvh,var(--radix-popover-content-available-height))] overflow-y-auto overscroll-contain xl:hidden"
        >
          {links}
        </PopoverContent>
      </Popover>
    </nav>
  );
}
