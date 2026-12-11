import type { Metadata } from "next";
import { DRAW, DRAW_TOTAL, EXAMS } from "@/content/exams";
import { EXAM_LEVELS } from "@/content/exams/levels";
import { ExamIndex } from "./ExamIndex";
import { PageHeader, PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = {
  title: "시험",
  description:
    "프론트엔드와 백엔드 종합 시험입니다. 응시할 때마다 문항 묶음에서 20문항을 새로 뽑아 기본기·판단·함정을 나눠 묻고, 결과를 여섯 등급으로 보여 줍니다. 상세 페이지의 3문짜리 퀴즈보다 어렵습니다.",
  alternates: { canonical: "/exam" },
};

export default function ExamIndexPage() {
  const exams = EXAMS.map((e) => ({
    domain: e.domain,
    title: e.title,
    subtitle: e.subtitle,
    /* 한 번에 푸는 양입니다. 묶음 크기가 아니라 이쪽을 보여 줘야
       '20문항짜리 시험' 이라는 말과 화면이 어긋나지 않습니다. */
    count: DRAW_TOTAL,
    tiers: DRAW,
    /** 뽑을 수 있는 문항 전체 — 다시 풀 가치가 있는지 알려 줍니다. */
    pool: e.questions.length,
    /** 이 시험이 다루는 아키텍처 수 — 범위를 가늠하게 해 줍니다. */
    covers: new Set(e.questions.map((q) => q.slug)).size,
  }));

  return (
    <PageShell size="reading">
      <PageHeader
        title="시험"
        lead="상세 페이지마다 있는 3문짜리 퀴즈는 그 페이지를 읽었는지 확인합니다. 이 시험은 다릅니다 — 여러 아키텍처를 가로질러, 상황을 보고 고를 수 있는지와 비슷해 보이는 둘을 구분할 수 있는지를 묻습니다. 그래서 어렵습니다. 한 페이지만 읽고 오면 절반을 넘기기 어렵습니다."
      />

      <ExamIndex exams={exams} levels={EXAM_LEVELS} />
    </PageShell>
  );
}
