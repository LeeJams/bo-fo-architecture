import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { BY_SLUG, hrefOf } from "@/content/architectures";
import { DRAW_TOTAL, EXAMS, EXAM_BY_DOMAIN } from "@/content/exams";
import type { DomainId } from "@/content/types";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { reviewCues } from "@/content/exams/review";
import { GLOSSARY_BY_ID } from "@/content/glossary";
import { ExamRunner } from "./ExamRunner";

export function generateStaticParams() {
  return EXAMS.map((e) => ({ domain: e.domain }));
}

function find(domain: string) {
  return domain === "frontend" || domain === "backend"
    ? EXAM_BY_DOMAIN.get(domain as DomainId)
    : undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>;
}): Promise<Metadata> {
  const exam = find((await params).domain);
  if (!exam) return { title: "찾을 수 없는 페이지" };

  return {
    title: exam.title,
    description: `${exam.subtitle} ${exam.questions.length}개 문항 중 ${DRAW_TOTAL}개를 뽑아 기본기·판단·함정을 나눠 묻고, 결과를 등급으로 보여 줍니다.`,
    alternates: { canonical: `/exam/${exam.domain}` },
    openGraph: {
      title: `${exam.title} · 아키텍처 가이드`,
      description: exam.subtitle,
      type: "article",
    },
  };
}

export default async function ExamPage({ params }: { params: Promise<{ domain: string }> }) {
  const exam = find((await params).domain);
  if (!exam) notFound();

  /* 문항이 가리키는 아키텍처의 제목과 주소를 미리 붙여 둡니다 — 틀렸을 때
     돌아갈 곳이 되고, 클라이언트가 콘텐츠 전체를 들고 있을 필요가 없습니다.

     뽑기는 브라우저에서 하므로 묶음 전체를 내려보냅니다. 여기서 20개를
     뽑아 보내면 미리 만들어 두는 페이지에 그 스무 개가 그대로 박힙니다. */
  const pool = exam.questions.map((q) => {
    const arch = BY_SLUG.get(q.slug)!;
    const cue = reviewCues[q.id];
    const term = cue.term ? GLOSSARY_BY_ID.get(cue.term) : undefined;
    return {
      ...q,
      criterion: cue.criterion,
      term: term && { id: term.id, label: term.term },
      archTitle: arch.title,
      archHref: hrefOf(arch),
      archCategory: arch.category,
    };
  });

  const { domain, title, subtitle, intro, caveat } = exam;

  return (
    <PageShell size="reading">
      <PageHeader
        title={title}
        lead={subtitle}
        eyebrow={
          <Link href="/exam" className="inline-flex items-center gap-1.5 hover:underline">
            <ArrowLeft aria-hidden />
            종합 시험 목록
          </Link>
        }
      />

      <ExamRunner exam={{ domain, title, intro, caveat }} pool={pool} />

      <p className="mt-8 text-xs leading-relaxed text-[var(--fg-subtle)]">
        최고 기록과 응시 횟수는 이 브라우저에만 저장됩니다.{" "}
        <Link href="/exam" className="text-[var(--accent)] hover:underline">
          다른 시험 보기
          <ArrowRight className="ml-0.5 inline size-3" aria-hidden />
        </Link>
      </p>
    </PageShell>
  );
}
