"use client";

import Link from "next/link";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Props {
  topics: { slug: string; title: string; domain: string }[];
  courses: { id: string; slugs: string[] }[];
}

export function HomeContinue({ topics, courses }: Props) {
  const { completed, last } = useProgress();
  const done = topics.filter((t) => completed.includes(t.slug)).length;
  const recent = topics.find((t) => t.slug === last?.slug);
  if (!recent && !done) return null;
  const finished = recent && completed.includes(recent.slug);
  const pathId = last && new URLSearchParams(last.href.split("?")[1]).get("path");
  const path = recent && courses.find((c) => c.id === pathId && c.slugs.includes(recent.slug));
  const nextSlug = finished && path?.slugs.find((slug) => !completed.includes(slug));
  const next = topics.find((t) => t.slug === nextSlug);
  const target = next || recent;

  return (
    <Card tone="accent" padding="smUp" className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="min-w-0 flex-auto">
        <p className="flex items-center gap-2 text-sm font-semibold text-accent">
          <BookOpenCheck size={17} aria-hidden />
          학습 진도 · {topics.length}개 중 {done}개 완료
        </p>
        {target && (
          <p className="mt-1.5 font-semibold">
            {next ? "다음 주제" : finished ? "최근 완료" : "읽던 주제"} · {target.title}
          </p>
        )}
        <div className="mt-3 h-1.5 max-w-80 overflow-hidden rounded-full bg-accent/15" aria-hidden>
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${(done / topics.length) * 100}%` }}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {target && last && (
          <Button variant="primary" className="px-3" asChild>
            <Link href={next && path ? `/${next.domain}/${next.slug}?path=${path.id}` : last.href}>
              {finished && !next ? "다시 읽기" : "이어서 보기"} <ArrowRight aria-hidden />
            </Link>
          </Button>
        )}
        <Link
          href={path ? `/paths#${path.id}` : "/paths"}
          className="text-sm font-semibold text-accent hover:underline"
        >
          경로별 진도 보기
        </Link>
      </div>
    </Card>
  );
}
