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

function read(): ProgressState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as ProgressState;
    return { completed: parsed.completed ?? [], last: parsed.last };
  } catch {
    return EMPTY;
  }
}

function write(next: ProgressState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* 저장 공간이 막혀 있어도 학습 자체는 계속할 수 있어야 하므로 조용히 넘어갑니다. */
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
    () => window.localStorage.getItem(STORAGE_KEY) ?? "",
    () => "",
  );

  const parsed = React.useMemo<ProgressState>(() => {
    if (!state) return EMPTY;
    try {
      const value = JSON.parse(state) as ProgressState;
      return { completed: value.completed ?? [], last: value.last };
    } catch {
      return EMPTY;
    }
  }, [state]);

  const toggle = React.useCallback((slug: string) => {
    const current = read();
    const completed = current.completed.includes(slug)
      ? current.completed.filter((s) => s !== slug)
      : [...current.completed, slug];
    write({ ...current, completed });
  }, []);

  const markVisited = React.useCallback(
    (entry: { slug: string; title: string; href: string }) => {
      const current = read();
      write({ ...current, last: { ...entry, at: Date.now() } });
    },
    [],
  );

  const reset = React.useCallback(() => {
    write(EMPTY);
  }, []);

  return { ...parsed, toggle, markVisited, reset };
}
