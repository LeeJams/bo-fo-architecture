import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { BY_SLUG, hrefOf } from "@/content/architectures";
import { DRAW_TOTAL, EXAMS, EXAM_BY_DOMAIN } from "@/content/exams";
import type { DomainId } from "@/content/types";
import { DOMAIN_META } from "@/components/DomainFilter";
import { Badge } from "@/components/ui/badge";
import { PageShell } from "@/components/layout/PageShell";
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

export default async function ExamPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const exam = find((await params).domain);
  if (!exam) notFound();

  /* 문항이 가리키는 아키텍처의 제목과 주소를 미리 붙여 둡니다 — 틀렸을 때
     돌아갈 곳이 되고, 클라이언트가 콘텐츠 전체를 들고 있을 필요가 없습니다.

     뽑기는 브라우저에서 하므로 묶음 전체를 내려보냅니다. 여기서 20개를
     뽑아 보내면 미리 만들어 두는 페이지에 그 스무 개가 그대로 박힙니다. */
  const pool = exam.questions.map((q) => {
    const arch = BY_SLUG.get(q.slug)!;
    return {
      ...q,
      archTitle: arch.title,
      archHref: hrefOf(arch),
      archCategory: arch.category,
    };
  });

  const { label, tone, Icon } = DOMAIN_META[exam.domain];

  return (
    <PageShell size="reading">
      <nav aria-label="위치" className="mb-5 text-sm text-[var(--fg-muted)]">
        <Link href="/exam" className="hover:text-[var(--accent)]">
          시험
        </Link>
        <span className="mx-1.5 text-[var(--fg-subtle)]">/</span>
        <span className="text-[var(--fg)]">{exam.title}</span>
      </nav>

      <header className="mb-8">
        <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {exam.title}
          </h1>
          <Badge tone={tone}>
            <Icon aria-hidden />
            {label}
          </Badge>
        </div>
        <p className="text-[0.9375rem] text-[var(--fg-muted)]">
          {exam.subtitle}
        </p>
      </header>

      <ExamRunner exam={exam} pool={pool} />

      <p className="mt-8 text-xs leading-relaxed text-[var(--fg-subtle)]">
        결과는 이 브라우저에만 저장됩니다. 서버로 보내지 않고, 가입도 필요
        없으며, 다른 기기와 공유되지도 않습니다.{" "}
        <Link href="/exam" className="text-[var(--accent)] hover:underline">
          다른 시험 보기
          <ArrowRight className="ml-0.5 inline size-3" aria-hidden />
        </Link>
      </p>
    </PageShell>
  );
}
