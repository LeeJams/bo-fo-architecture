"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { categoriesOfDomain } from "@/content/taxonomy";
import { SUMMARIES } from "@/content/architectures";
import type { DomainId } from "@/content/types";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** 한 영역의 아키텍처 전체를 분류별로 묶어 보여 주는 사이드바. */
export function CategoryNav({ domain }: { domain: DomainId }) {
  const pathname = usePathname();
  const { completed } = useProgress();
  const categories = categoriesOfDomain(domain);

  return (
    <nav aria-label="아키텍처 카테고리" className="space-y-6">
      {categories.map((category) => {
        const items = SUMMARIES.filter((s) => s.category === category.id);
        if (items.length === 0) return null;
        return (
          <div key={category.id}>
            <h2 className="mb-2 px-2 text-[0.75rem] font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
              {category.label}
            </h2>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const href = `/${item.domain}/${item.slug}`;
                const active = pathname === href;
                const done = completed.includes(item.slug);
                return (
                  <li key={item.slug}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2 rounded-[var(--radius)] px-2 py-1.5 text-[0.875rem] transition-colors",
                        active
                          ? "bg-[var(--accent-subtle)] font-medium text-[var(--accent)]"
                          : "text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]",
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">{item.title}</span>
                      {done ? (
                        <>
                          <Check
                            className="size-3.5 shrink-0 text-[var(--good)]"
                            aria-hidden
                          />
                          <span className="sr-only">학습 완료</span>
                        </>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
