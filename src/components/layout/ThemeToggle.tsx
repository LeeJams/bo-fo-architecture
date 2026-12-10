"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";

const OPTIONS = [
  { value: "light", label: "라이트", Icon: Sun },
  { value: "dark", label: "다크", Icon: Moon },
  { value: "system", label: "시스템", Icon: Monitor },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // 서버는 사용자의 테마 선택을 알 수 없으므로, 하이드레이션 전에는
  // 어떤 항목도 선택된 것으로 그리지 않습니다.
  const mounted = useHydrated();

  return (
    <div
      role="radiogroup"
      aria-label="테마 선택"
      className="inline-flex rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              "rounded-[calc(var(--radius)-3px)] p-1.5 transition-colors",
              active
                ? "bg-[var(--bg-elevated)] text-[var(--fg)] shadow-[var(--shadow-sm)]"
                : "text-[var(--fg-subtle)] hover:text-[var(--fg)]",
            )}
          >
            <Icon className="size-4" aria-hidden />
            <span className="sr-only">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
