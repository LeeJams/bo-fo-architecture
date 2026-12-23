"use client";

import { useSyncExternalStore } from "react";

// 검색과 선택을 주소에 남겨 상세 글이나 비교 결과에서 돌아와도 목록을 복원합니다.
const changeEvent = "archi:catalog-change";
function subscribe(fn: () => void) {
  window.addEventListener("popstate", fn);
  window.addEventListener(changeEvent, fn);
  return () => {
    window.removeEventListener("popstate", fn);
    window.removeEventListener(changeEvent, fn);
  };
}
export function updateCatalogQuery(patch: Record<string, string>, preserveHash = false) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(patch)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (!preserveHash) url.hash = "";
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(changeEvent));
}

export function useCatalogQuery() {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
  return new URLSearchParams(search);
}
