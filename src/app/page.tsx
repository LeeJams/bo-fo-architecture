import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, FileCheck2, GitCompareArrows } from "lucide-react";
import { ARCHITECTURES, byCategory, byDomain, hrefOf } from "@/content/architectures";
import { DOMAINS, categoriesOfDomain } from "@/content/taxonomy";
import { GLOSSARY } from "@/content/glossary";
import { COMPARISONS } from "@/content/comparisons";
import { DRAW_TOTAL } from "@/content/exams";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { HomeContinue } from "./HomeContinue";

export const metadata: Metadata = {
  title: { absolute: "아키텍처 가이드 | AI 시대, 개발자의 역할" },
  description:
    "AI가 구현한 코드의 동작을 이해하고 설계와 장애 대응을 스스로 판단하는 연습을 합니다. 주문 관리 시스템의 화면부터 서버까지 요청 흐름과 실패 지점을 따라갑니다.",
  alternates: { canonical: "/" },
};

const TOOLS = [
  { href: "/compare", Icon: GitCompareArrows, title: "아키텍처 비교", body: `${COMPARISONS.length}가지 조합을 살펴보거나 직접 골라 비교하세요.` },
  { href: "/glossary", Icon: BookOpen, title: "용어 사전", body: `${GLOSSARY.length}개 용어를 주문 처리 사례로 풀어 봅니다.` },
  { href: "/exam", Icon: FileCheck2, title: "종합 시험", body: `한 번에 ${DRAW_TOTAL}문항을 풀고 해설로 판단 근거를 확인하세요.` },
];

export default function Home() {
  return (
    <PageShell className="py-9 sm:py-14">
      <div className="mb-12 grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <PageHeader
          size="hero"
          className="mb-0"
          eyebrow={<span className="text-sm font-semibold text-accent">AI 시대, 개발자의 역할</span>}
          title={<span className="block leading-[1.2]">AI가 짠 코드에<br />책임질 수 있나요?</span>}
        >
          <p className="mt-5 leading-relaxed text-fg-muted">
            스도쿠는 규칙이 정해져 있어 답을 검증하기 쉽습니다.
            소프트웨어에서는 무엇을 정답으로 볼지부터 사람이 정해야 합니다.
          </p>
          <p className="mt-4 text-lg font-semibold leading-relaxed">
            책임을 지려면 판단할 수 있어야 하고,<br className="hidden sm:block" />
            판단하려면 이해하고 있어야 합니다.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" size="lg" asChild>
              <Link href="/paths">학습 경로 보기 <ArrowRight aria-hidden /></Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href="#topics">전체 주제 {ARCHITECTURES.length}개</a>
            </Button>
          </div>
        </PageHeader>

        <Card asChild padding="mdUp" className="border-border-strong">
          <section aria-labelledby="case-heading">
            <p className="text-sm font-semibold text-accent">판단 연습 · 주문 관리 시스템</p>
            <h2 id="case-heading" className="mt-3 text-xl font-bold leading-snug">
              결제 응답이 오지 않았습니다.<br />다시 결제해도 될까요?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">
              AI가 작성한 코드는 결제 응답이 늦으면 요청을 자동으로 세 번 더 보냅니다.
              첫 결제가 이미 승인됐다면 이 코드는 어떻게 동작할까요?
            </p>
            <details className="mt-4 border-t border-border pt-3">
              <summary className="cursor-pointer text-sm font-semibold text-accent">
                판단 근거 확인하기
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                그대로 재시도하면 이중 결제가 생길 수 있습니다. 지켜야 할 규칙은 ‘같은 주문에 두 번 청구하지 않는다’입니다.
                결제사에서 승인 상태를 조회하고, 결과가 불분명하면 화면에 ‘확인 중’으로 표시합니다.
                재시도 전에는 결제사가 같은 키로 보낸 요청을 한 번만 처리하는지도 확인합니다.
              </p>
            </details>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              <Link href="/backend/request-response#diagram" className="inline-flex items-center gap-1 hover:underline">
                결제 요청 따라가기 <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/glossary?q=멱등성" className="inline-flex items-center gap-1 hover:underline">
                멱등성 알아보기 <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </section>
        </Card>
      </div>

      <HomeContinue total={ARCHITECTURES.length} />

      <section className="mb-12 border-y border-border py-8" aria-labelledby="purpose-heading">
        <h2 id="purpose-heading" className="text-xl font-bold tracking-tight">이 가이드를 만든 이유</h2>
        <div className="mt-3 grid gap-4 leading-relaxed text-fg-muted md:grid-cols-2 md:gap-10">
          <p>
            반복 작업을 AI에 맡기면 어려운 판단이 필요한 일이 남습니다. 그런데 직접 코드를 읽고 고칠 기회가 줄면 그 판단을 내리는 힘도 약해질 수 있습니다.
            어디서 장애가 시작됐고 어떻게 복구할지 판단하는 책임은 여전히 개발자에게 있습니다.
          </p>
          <p>
            자동조종 장치를 쓰는 조종사가 수동 비행을 연습하듯, 시스템을 직접 이해하는 연습을 하려고 이 가이드를 만들었습니다.
            주문 하나가 화면에서 서버까지 가는 길을 따라가며, 각 단계가 실패하면 어떻게 대응할지 생각해 보세요.
          </p>
        </div>
      </section>

      <section id="topics" aria-labelledby="topics-heading">
        <h2 id="topics-heading" className="mb-5 text-2xl font-bold tracking-tight">주제별로 찾아보기</h2>
        <div className="grid items-start gap-5 md:grid-cols-2">
          {DOMAINS.map((domain) => (
            <Card key={domain.id} asChild padding="mdUp">
              <section>
                <h3 className="text-xl font-bold">
                  <Link href={domain.href} className="flex items-center gap-2 hover:text-accent">
                    {domain.short}
                    <span className="text-sm font-medium text-fg-subtle">{byDomain(domain.id).length}개</span>
                    <ArrowRight className="ml-auto size-5 text-accent" aria-hidden />
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-fg-muted">{domain.tagline}</p>
                {categoriesOfDomain(domain.id).map((cat) => (
                  <div key={cat.id} className="mt-5 border-t border-border pt-4">
                    <h4 className="mb-2 text-sm font-semibold">{cat.label}</h4>
                    <ul className="flex flex-wrap gap-2">
                      {byCategory(cat.id).map((a) => (
                        <li key={a.slug} className="min-w-0">
                          <Chip asChild className="max-w-full whitespace-normal"><Link href={hrefOf(a)}>{a.title}</Link></Chip>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            </Card>
          ))}
        </div>
      </section>

      <nav aria-label="학습 도구" className="mt-8 grid gap-4 sm:grid-cols-3">
        {TOOLS.map(({ href, Icon, title, body }) => (
          <Card asChild key={href} interactive padding="md">
            <Link href={href}>
              <span className="flex items-center gap-2 font-semibold">
                <Icon className="size-5 text-accent" aria-hidden />{title}
              </span>
              <p className="mt-2 text-sm text-fg-muted">{body}</p>
            </Link>
          </Card>
        ))}
      </nav>
    </PageShell>
  );
}
