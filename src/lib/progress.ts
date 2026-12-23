"use client";

import * as React from "react";

const STORAGE_KEY = "bag.progress.v1";
const EVENT = "bag:progress-change";

export interface ProgressState {
  /** 완료 표시한 아키텍처 slug. */
  completed: string[];
  /** 마지막으로 본 페이지. "이어서 보기"에 사용합니다. */
  last?: { slug: string; title: string; href: string; at: number };
}

const EMPTY: ProgressState = { completed: [] };

// 저장소가 차단된 브라우저에서도 현재 탭에서는 진도를 바꿀 수 있습니다.
let temporary: string | undefined;

function snapshot() {
  if (temporary !== undefined) return temporary;
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): ProgressState {
  if (!raw) return EMPTY;
  try {
    const value = JSON.parse(raw);
    const completed = Array.isArray(value?.completed)
      ? value.completed.filter((item: unknown) => typeof item === "string")
      : [];
    const last = value?.last;
    if (
      typeof last?.slug === "string" &&
      typeof last.title === "string" &&
      typeof last.href === "string" &&
      /^\/[a-z]/.test(last.href)
    ) {
      return { completed, last };
    }
    return { completed };
  } catch {
    return EMPTY;
  }
}

function write(next: ProgressState) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
    temporary = undefined;
  } catch {
    temporary = raw;
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

/**
 * Progress lives in localStorage only — no account, no backend.
 * `useSyncExternalStore` keeps every mounted component in step, including
 * across tabs via the `storage` event.
 */
export function useProgress() {
  const state = React.useSyncExternalStore(
    (onChange) => {
      window.addEventListener(EVENT, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(EVENT, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    snapshot,
    () => "",
  );

  const parsed = React.useMemo(() => parse(state), [state]);

  const toggle = React.useCallback((slug: string) => {
    const current = parse(snapshot());
    const completed = current.completed.includes(slug)
      ? current.completed.filter((s) => s !== slug)
      : [...current.completed, slug];
    write({ ...current, completed });
  }, []);

  const markVisited = React.useCallback((entry: { slug: string; title: string; href: string }) => {
    const current = parse(snapshot());
    write({ ...current, last: { ...entry, at: Date.now() } });
  }, []);

  const reset = React.useCallback(() => {
    write(EMPTY);
  }, []);

  return { ...parsed, toggle, markVisited, reset, temporary: temporary !== undefined };
}
