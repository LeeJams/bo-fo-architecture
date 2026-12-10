"use client";

import * as React from "react";
import { BookmarkCheck, CircleCheckBig } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { useHydrated } from "@/lib/use-hydrated";
import { Button } from "@/components/ui/button";

interface CompleteButtonProps {
  slug: string;
  title: string;
  href: string;
}

export function CompleteButton({ slug, title, href }: CompleteButtonProps) {
  const { completed, toggle, markVisited } = useProgress();

  // 진도는 localStorage에만 있어서 서버가 알 수 없습니다. 하이드레이션이
  // 끝나기 전에는 중립 상태로 그려 서버 HTML과 어긋나지 않게 합니다.
  const mounted = useHydrated();

  /*
   * '이어서 보기'가 경로 맥락까지 데리고 돌아오도록, 지금 주소의 질의
   * 문자열(`?path=...`)을 붙여 둡니다. 효과 안에서만 주소를 읽으므로 서버가
   * 그린 HTML 과 어긋날 일이 없습니다.
   */
  React.useEffect(() => {
    markVisited({ slug, title, href: href + window.location.search });
  }, [slug, title, href, markVisited]);

  const done = mounted && completed.includes(slug);

  return (
    <Button
      variant={done ? "primary" : "secondary"}
      onClick={() => toggle(slug)}
      aria-pressed={done}
    >
      {done ? (
        <CircleCheckBig aria-hidden />
      ) : (
        <BookmarkCheck aria-hidden />
      )}
      {done ? "학습 완료함" : "학습 완료로 표시"}
    </Button>
  );
}
