"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, CheckCircle2, ChevronRight, Monitor, Server } from "lucide-react";
import { categoriesOfDomain, domainOf } from "@/content/taxonomy";
import type { DomainId } from "@/content/types";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useRevealCurrent } from "./useRevealCurrent";
import type { Topic } from "./topics";

export function CategoryNav({
  domain,
  topics,
  onNavigate,
}: {
  domain: DomainId;
  topics: Topic[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const nav = useRevealCurrent(pathname);
  const { completed } = useProgress();
  const count = topics.filter((t) => completed.includes(t.slug)).length;
  const categories = categoriesOfDomain(domain);
  const current = topics.find((t) => pathname === `/${domain}/${t.slug}`);
  const Icon = domain === "frontend" ? Monitor : Server;
  return (
    <nav ref={nav} aria-label="아키텍처 카테고리">
      <div className="px-1 pb-3 lg:pb-4">
        <Link
          href={`/${domain}`}
          onNavigate={onNavigate}
          className="flex min-h-8 items-center gap-2 rounded-md font-bold hover:text-accent"
        >
          <Icon aria-hidden className="size-4.5 text-accent" />
          {domainOf(domain).short}
          <span className="ml-auto flex items-center gap-0.5 text-xs font-medium text-fg-muted">
            전체 보기 <ArrowUpRight className="size-3.5" aria-hidden />
          </span>
        </Link>
        <div className="mt-2 flex items-center justify-between text-xs text-fg-muted">
          학습 완료
          <span className="tabular-nums">
            <strong className="text-fg">{count}</strong> / {topics.length}
          </span>
        </div>
        <div aria-hidden className="mt-1.5 h-1 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-good"
            style={{ width: `${(100 * count) / topics.length}%` }}
          />
        </div>
      </div>
      <div className="divide-y divide-border border-y border-border">
        {categories.map((category, index) => {
          const items = topics.filter((t) => t.category === category.id);
          if (!items.length) return null;
          const selected = current?.category === category.id;
          return (
            <details
              key={pathname + category.id}
              open={current ? selected : index === 0}
              className="group py-0.5"
            >
              <summary
                className={cn(
                  "flex min-h-10 list-none items-center gap-1.5 rounded-md px-1 py-2 text-sm font-semibold hover:bg-bg-subtle lg:min-h-11 [&::-webkit-details-marker]:hidden",
                  selected ? "text-accent" : "text-fg-muted group-open:text-fg",
                )}
              >
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 transition-transform group-open:rotate-90"
                />
                {category.label}
                <span className="ml-auto text-xs font-medium tabular-nums text-fg-subtle">
                  {items.length}
                  <span className="sr-only">개 주제</span>
                </span>
              </summary>
              <ul className="mb-2 ml-3 space-y-0.5 border-l border-border pl-2">
                {items.map((item) => {
                  const active = current === item;
                  return (
                    <li key={item.slug}>
                      <Link
                        href={`/${domain}/${item.slug}`}
                        onNavigate={onNavigate}
                        prefetch={false}
                        title={item.englishTitle}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm leading-snug transition-colors lg:min-h-9",
                          active
                            ? "bg-accent-subtle font-semibold text-accent before:absolute before:-left-[calc(.5rem+2px)] before:h-5 before:w-[3px] before:rounded-full before:bg-accent"
                            : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
                        )}
                      >
                        <span className="min-w-0 flex-1">{item.title}</span>
                        {completed.includes(item.slug) && (
                          <>
                            <CheckCircle2 className="size-4 shrink-0 text-good" aria-hidden />
                            <span className="sr-only">학습 완료</span>
                          </>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </nav>
  );
}
