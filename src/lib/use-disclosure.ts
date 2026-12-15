"use client";

import { useEffect, useState } from "react";

// 긴 패널이 접히면서 선택한 카드가 화면 밖으로 밀리는 경우가 있습니다.
function revealTrigger(id: string, opening: boolean) {
  if (!id) return;
  requestAnimationFrame(() => {
    const target = document.getElementById(id);
    if (!target) return;
    const { top, bottom } = target.getBoundingClientRect();
    if (top < 64 || (opening && bottom > window.innerHeight - 190 && top > 120)) {
      target.scrollIntoView({ block: "start" });
    }
  });
}

/** 공유한 주소, 뒤로 가기, 페이지 안의 링크가 같은 영역을 열도록 합니다. */
export function useDisclosure(initial = "") {
  const [active, setActive] = useState(initial);

  useEffect(() => {
    function sync() {
      const hash = window.location.hash.slice(1);
      setActive(hash || initial);
      revealTrigger(hash, true);
    }
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [initial]);

  function select(next: string, trigger = next) {
    const url = new URL(window.location.href);
    url.hash = next || (initial ? "main" : "");
    window.history.pushState(null, "", url);
    setActive(next);
    revealTrigger(trigger, Boolean(next));
  }

  function toggle(id: string) {
    select(active === id ? "" : id, id);
  }

  return { active, select, toggle };
}
