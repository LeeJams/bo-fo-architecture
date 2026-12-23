import { useEffect, useRef } from "react";

// 본문의 읽던 위치를 움직이지 않고, 스크롤이 필요한 메뉴 안에서만 현재 링크를 드러냅니다.
export function useRevealCurrent(id: string) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current;
    const scroll = nav?.closest<HTMLElement>("[data-nav-scroll]");
    if (!nav || !scroll) return;

    function reveal() {
      const active = nav?.querySelector<HTMLElement>("a[aria-current]");
      if (!active || !scroll || !active.offsetHeight) return;
      const box = active.getBoundingClientRect();
      const bounds = scroll.getBoundingClientRect();
      if (box.top < bounds.top + 8) scroll.scrollTop += box.top - bounds.top - 16;
      else if (box.bottom > bounds.bottom - 8) scroll.scrollTop += box.bottom - bounds.bottom + 16;
    }
    const observer = new ResizeObserver(reveal);
    observer.observe(scroll);
    reveal();
    return () => observer.disconnect();
  }, [id]);
  return ref;
}
