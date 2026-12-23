"use client";

import * as React from "react";
import type { DomainId } from "@/content/types";

/**
 * 시험 최고 기록.
 *
 * 학습 진도(`bag.progress.v1`)와 따로 둡니다. 진도 초기화로 시험 기록까지
 * 날아가면 곤란하고, 둘은 지우고 싶은 시점도 다르기 때문입니다.
 * 브라우저에만 저장되므로 서버로 가지 않고 기기 사이에 공유되지도 않습니다.
 */

const STORAGE_KEY = "bag.exam.v1";
const EVENT = "bag:exam-change";

export interface ExamRecord {
  correct: number;
  total: number;
  /** 마지막으로 이 기록을 세운 시각. */
  at: number;
  /** 몇 번 봤는가. */
  attempts: number;
}

export type ExamRecords = Partial<Record<DomainId, ExamRecord>>;

function read(): ExamRecords {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ExamRecords) : {};
  } catch {
    return {};
  }
}

function write(next: ExamRecords) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* 저장 공간이 막혀 있어도 시험 자체는 볼 수 있어야 하므로 넘어갑니다. */
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useExamRecords() {
  const state = React.useSyncExternalStore(
    (onChange) => {
      window.addEventListener(EVENT, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(EVENT, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    () => {
      try {
        return window.localStorage.getItem(STORAGE_KEY) ?? "";
      } catch {
        return "";
      }
    },
    () => "",
  );

  const records = React.useMemo<ExamRecords>(() => {
    if (!state) return {};
    try {
      return JSON.parse(state) as ExamRecords;
    } catch {
      return {};
    }
  }, [state]);

  /** 더 잘 본 결과만 남깁니다. 응시 횟수는 언제나 올라갑니다. */
  const save = React.useCallback(
    (domain: DomainId, correct: number, total: number) => {
      const current = read();
      const prev = current[domain];
      const better = !prev || correct > prev.correct;
      current[domain] = {
        correct: better ? correct : prev.correct,
        total: better ? total : prev.total,
        at: better ? Date.now() : prev.at,
        attempts: (prev?.attempts ?? 0) + 1,
      };
      write(current);
    },
    [],
  );

  const clear = React.useCallback(() => write({}), []);

  return { records, save, clear };
}
