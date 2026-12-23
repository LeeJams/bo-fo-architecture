import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileCheck2,
  GitCompareArrows,
  Route,
  Search,
  Boxes,
} from "lucide-react";
import { SUMMARIES } from "@/content/architectures";
import { DOMAINS } from "@/content/taxonomy";
import { GLOSSARY } from "@/content/glossary";
import { COMPARISONS } from "@/content/comparisons";
import { DRAW_TOTAL } from "@/content/exams";
import { LEARNING_PATHS } from "@/content/learning-paths";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { HomeContinue } from "./HomeContinue";
import { PaymentCase } from "./PaymentCase";
import { TopicFinder } from "./TopicFinder";

export const metadata: Metadata = {
  title: { absolute: "아키텍처 가이드 | AI 시대, 개발자의 역할" },
  description:
    "AI가 구현한 코드의 동작을 이해하고 설계와 장애 대응을 스스로 판단하는 연습을 합니다. 주문 관리 시스템의 화면부터 서버까지 요청 흐름과 실패 지점을 따라갑니다.",
  alternates: { canonical: "/" },
};

const TOOLS = [
  {
    href: "/compare",
    Icon: GitCompareArrows,
    title: "아키텍처 비교",
    body: `${COMPARISONS.length}가지 조합을 살펴보거나 직접 골라 비교하세요.`,
  },
  {
    href: "/glossary",
    Icon: BookOpen,
    title: "용어 사전",
    body: `${GLOSSARY.length}개 용어를 주문 처리 사례로 풀어 봅니다.`,
  },
  {
    href: "/exam",
    Icon: FileCheck2,
    title: "종합 시험",
    body: `한 번에 ${DRAW_TOTAL}문항을 풀고 해설로 판단 근거를 확인하세요.`,
  },
];

const topics = SUMMARIES.map(({ slug, title, category, domain, englishTitle }) => ({
  slug,
  title,
  category,
  domain,
  englishTitle,
}));
const courses = LEARNING_PATHS.map((path) => ({
  id: path.id,
  slugs: path.steps.map((s) => s.slug),
}));

export default function Home() {
  return (
    <PageShell size="wide" className="py-7 sm:py-10">
      <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.08fr] lg:gap-12">
        <PageHeader
          size="hero"
          className="mb-0"
          eyebrow={
            <>
              <Boxes aria-hidden />
              AI 시대, 개발자의 역할
            </>
          }
          title={
            <span className="block text-[clamp(1.9rem,9vw,3.05rem)] leading-[1.2] tracking-[-.045em]">
              AI가 짠 코드에
              <br />
              <span className="text-accent">책임질 수 있나요?</span>
            </span>
          }
        >
          <p className="mt-4 max-w-[32rem] leading-relaxed text-fg-muted">
            주문 버튼을 누르는 순간부터 결제가 끝날 때까지, 화면과 서버를 따라가며 {topics.length}
            가지 아키텍처의 차이를 그림과 코드로 익혀 보세요.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button variant="primary" asChild className="h-11 px-3 sm:h-12 sm:px-5 sm:text-base">
              <Link href="/paths">
                <Route aria-hidden />
                학습 경로 보기
              </Link>
            </Button>
            <Button variant="secondary" asChild className="h-11 px-3 sm:h-12 sm:px-5 sm:text-base">
              <Link href="#topics">
                <Search aria-hidden />
                주제 찾기
              </Link>
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium text-fg-muted">
            {DOMAINS.map((d) => (
              <Link
                key={d.id}
                href={d.href}
                className="inline-flex items-center gap-1 py-1 hover:text-accent"
              >
                {d.short} {topics.filter((t) => t.domain === d.id).length}개
                <ArrowRight size={15} aria-hidden />
              </Link>
            ))}
          </div>
        </PageHeader>
        <PaymentCase />
      </div>
      <HomeContinue topics={topics} courses={courses} />
      <TopicFinder topics={topics} />
      <nav aria-label="학습 도구" className="mt-6 grid gap-3 sm:grid-cols-3">
        {TOOLS.map(({ href, Icon, title, body }) => (
          <Card asChild key={href} interactive padding="smUp">
            <Link href={href} className="group">
              <span className="flex items-center gap-2 font-semibold group-hover:text-accent">
                <Icon className="size-5 text-accent" aria-hidden />
                {title}
                <ArrowRight size={16} className="ml-auto text-accent" aria-hidden />
              </span>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{body}</p>
            </Link>
          </Card>
        ))}
      </nav>
      <section aria-labelledby="purpose-heading" className="mt-9 border-t border-border pt-7">
        <h2 id="purpose-heading" className="text-xl font-bold tracking-tight">
          이 가이드를 만든 이유
        </h2>
        <div className="mt-3 grid gap-3 leading-relaxed text-fg-muted md:grid-cols-2 md:gap-10">
          <p>
            스도쿠는 규칙이 정해져 있어 답을 검증하기 쉽습니다. 소프트웨어에서는 무엇을 정답으로
            볼지부터 사람이 정해야 합니다. 같은 주문에 두 번 청구하지 않는다는 규칙도 그중
            하나입니다.
          </p>
          <p>
            AI에 구현을 맡겨도 어디서 장애가 시작됐고 어떻게 복구할지 판단하는 책임은 개발자에게
            있습니다. 주문 하나가 화면에서 서버까지 가는 길을 따라가며 각 단계가 실패할 때 어떻게
            대응할지 연습해 보세요.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
