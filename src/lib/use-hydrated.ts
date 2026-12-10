"use client";

import * as React from "react";

/**
 * 하이드레이션이 끝났는지 알려 줍니다.
 *
 * localStorage나 테마처럼 서버가 알 수 없는 값은 첫 렌더에서 그대로 쓰면
 * 서버 HTML과 어긋납니다(hydration mismatch). 그렇다고 effect 안에서
 * setState를 하면 렌더가 한 번 더 번지므로, 외부 스토어를 구독하는 형태로
 * "서버 스냅숏은 false, 클라이언트 스냅숏은 true"를 돌려줍니다.
 *
 * 구독할 대상이 없으므로 subscribe는 아무것도 하지 않는 해제 함수만
 * 반환합니다. 값이 바뀌는 시점은 하이드레이션 한 번뿐입니다.
 */
const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useHydrated(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
}
