import type { Metadata } from "next";
import { EXAMS, countByTier } from "@/content/exams";
import { EXAM_LEVELS } from "@/content/exams/levels";
import { ExamIndex } from "./ExamIndex";

export const metadata: Metadata = {
  title: "시험",
  description:
    "프론트엔드와 백엔드 종합 시험입니다. 각 20문항으로 기본기·판단·함정을 나눠 묻고, 결과를 여섯 등급으로 보여 줍니다. 상세 페이지의 3문짜리 퀴즈보다 어렵습니다.",
  alternates: { canonical: "/exam" },
};

export default function ExamIndexPage() {
  const exams = EXAMS.map((e) => ({
    domain: e.domain,
    title: e.title,
    subtitle: e.subtitle,
    count: e.questions.length,
    tiers: countByTier(e.questions),
    /** 이 시험이 다루는 아키텍처 수 — 범위를 가늠하게 해 줍니다. */
    covers: new Set(e.questions.map((q) => q.slug)).size,
  }));

  return (
    <div className="mx-auto max-w-[52rem] px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
          시험
        </h1>
        <p className="max-w-[44rem] text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
          상세 페이지마다 있는 3문짜리 퀴즈는 그 페이지를 읽었는지 확인합니다.
          이 시험은 다릅니다 &mdash; 여러 아키텍처를 가로질러, 상황을 보고 고를
          수 있는지와 비슷해 보이는 둘을 구분할 수 있는지를 묻습니다. 그래서
          어렵습니다. 한 페이지만 읽고 오면 절반을 넘기기 어렵습니다.
        </p>
      </header>

      <ExamIndex exams={exams} levels={EXAM_LEVELS} />
    </div>
  );
}
