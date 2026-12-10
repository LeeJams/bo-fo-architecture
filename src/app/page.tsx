import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileCheck2,
  GitCompareArrows,
  Layers,
  Route,
  ShieldQuestion,
} from "lucide-react";
import {
  ARCHITECTURES,
  BACKEND,
  FRONTEND,
  SUMMARIES,
  byCategory,
  byDomain,
  hrefForSlug,
} from "@/content/architectures";
import { CATEGORIES, DOMAINS, domainOf } from "@/content/taxonomy";
import { GLOSSARY } from "@/content/glossary";
import { COMPARISONS } from "@/content/comparisons";
import { LEARNING_PATHS } from "@/content/learning-paths";
import { Badge } from "@/components/ui/badge";
import { HomeContinue } from "./HomeContinue";

export const metadata: Metadata = {
  title: "아키텍처 가이드",
  description:
    "프론트엔드와 백엔드 아키텍처를 같은 순서로 설명합니다. 어떤 문제를 풀려고 등장했는지부터 구조와 흐름·디렉터리·두 벌의 코드·요구사항 변경 시뮬레이션까지, 하나의 주문 관리 시스템 예제로 이어집니다.",
  alternates: { canonical: "/" },
};

const ENTRY_POINTS = [
  {
    href: "/paths",
    Icon: Route,
    title: "순서대로 배우고 싶다면",
    body: "입문 경로와 실무 확장 경로가 있습니다. 각 단계마다 선수 개념, 왜 이 순서인지, 마치면 어떤 질문에 답할 수 있게 되는지를 적어 두었습니다.",
    cta: "학습 경로 보기",
  },
  {
    href: "/compare",
    Icon: GitCompareArrows,
    title: "둘 중 뭐가 맞는지 모르겠다면",
    body: "자주 헷갈리는 조합을 축을 맞춰 비교합니다. 직접 2~3개를 골라 볼 수도 있고, 층위가 다르면 점수 대신 '직접 비교하기 어려움'이라고 알려 줍니다.",
    cta: "비교 페이지 보기",
  },
  {
    href: "/glossary",
    Icon: BookOpen,
    title: "용어부터 막힌다면",
    body: "포트, 어댑터, 멱등성, 최종 일관성 같은 말을 쉬운 정의와 주문 관리 시스템 예시로 풀었습니다. 본문 어디서든 눌러서 바로 볼 수 있습니다.",
    cta: "용어 사전 보기",
  },
];

const PRINCIPLES = [
  {
    Icon: Layers,
    title: "분류가 다르면 대체 관계가 아닙니다",
    body: "레이어드·헥사고날·클린은 애플리케이션 내부 구조에 대한 것이고, 모놀리스·마이크로서비스는 배포 단위에 대한 것이며, 이벤트 기반은 상호작용 방식에 대한 것입니다. 서로 다른 질문에 대한 답이라 '어느 쪽이 나은가'를 물을 수 없습니다. 모듈형 모놀리스 내부를 레이어드로 구성하고 일부 기능에만 CQRS를 적용하는 것이 전혀 모순이 아닌 이유입니다.",
  },
  {
    Icon: FileCheck2,
    title: "출처는 실제로 확인한 자료만 적습니다",
    body: "각 상세 페이지 맨 아래에 참고한 자료의 제목, 작성자, 원문 링크, 그 자료가 이 페이지의 어떤 내용을 뒷받침하는지, 확인한 날짜를 적었습니다. 자료에서 확인하지 못한 내용은 '확인 범위에 대한 단서'로 따로 밝혀 두었습니다 — 흔히 함께 언급되지만 그 자료에는 없는 내용을 그 자료의 말처럼 쓰지 않기 위해서입니다.",
  },
  {
    Icon: ShieldQuestion,
    title: "예제는 교육용이고, 운영용이 아닙니다",
    body: "모든 코드는 구조가 드러나는 부분만 남긴 발췌입니다. 타임아웃, 서킷 브레이커, 인증, 트랜잭션 경계 같은 것이 빠져 있고, 각 코드 블록 아래에 '실제 서비스에서 보완할 부분'을 적어 두었습니다. 그대로 복사해 운영에 쓰면 안 됩니다.",
  },
];

export default function Home() {
  const totalSources = ARCHITECTURES.reduce((n, a) => n + a.sources.length, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      {/* ── 머리말 ───────────────────────────────────────── */}
      <header className="mb-10">
        <Badge tone="accent" className="mb-4">
          주문 관리 시스템(OMS) 하나로 전부 설명합니다
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          아키텍처 가이드
        </h1>
        <p className="mt-5 max-w-[44rem] text-lg leading-relaxed text-[var(--fg-muted)]">
          아키텍처를 &lsquo;이름과 장단점&rsquo;으로 외우면 막상 설계할 때 쓰이지
          않습니다. 이 사이트는 모든 아키텍처를 같은 순서로 설명합니다 —{" "}
          <strong className="font-semibold text-[var(--fg)]">
            어떤 문제 때문에 등장했는지
          </strong>
          , 요청이 어떤 구성 요소를 지나는지, 코드 의존은 어느 방향인지, 실제
          디렉터리와 코드는 어떤 모양인지, 요구사항이 바뀌면 어디를 고쳐야 하는지,
          그리고 언제 과한 선택이 되는지.
        </p>
        <p className="mt-4 max-w-[44rem] leading-relaxed text-[var(--fg-muted)]">
          예제는 전부 하나의 주문 관리 시스템입니다. 백엔드는 외부 쇼핑몰에서 주문이
          들어와 검증되고, 재고를 확인하고, 저장되고, 결제와 배송으로 이어지는 흐름을
          다룹니다. 프론트엔드는 그 주문을 사람이 보는 화면 — 판매자의 주문 목록과
          상세, 상태 변경 — 을 다룹니다. 같은 업무라서 구조의 차이만 또렷하게
          보입니다.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/paths"
            className="inline-flex items-center gap-2 rounded-[var(--radius)] bg-[var(--accent)] px-5 py-2.5 font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            학습 경로로 시작하기
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href="/frontend"
            className="inline-flex items-center gap-2 rounded-[var(--radius)] border border-[var(--border-strong)] px-5 py-2.5 font-medium transition-colors hover:bg-[var(--bg-subtle)]"
          >
            프론트엔드부터 보기
          </Link>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-4">
          {[
            { label: "프론트엔드", value: `${FRONTEND.length}개` },
            { label: "백엔드", value: `${BACKEND.length}개` },
            { label: "비교", value: `${COMPARISONS.length}가지` },
            { label: "용어", value: `${GLOSSARY.length}개` },
          ].map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-[var(--fg-subtle)]">{s.label}</dt>
              <dd className="mt-0.5 text-xl font-bold tracking-tight">{s.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* ── 두 영역 ──────────────────────────────────────── */}
      <section aria-labelledby="domains-heading" className="mb-14">
        <h2 id="domains-heading" className="sr-only">
          두 영역
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {DOMAINS.map((domain) => {
            const items = byDomain(domain.id);
            return (
              <li key={domain.id}>
                <Link
                  href={domain.href}
                  className="flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-subtle)]"
                >
                  <div className="mb-2 flex items-baseline gap-2">
                    <h3 className="text-xl font-bold tracking-tight">
                      {domain.label}
                    </h3>
                    <span className="text-sm text-[var(--fg-subtle)]">
                      {items.length}개
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[var(--accent)]">
                    {domain.tagline}
                  </p>
                  <p className="mt-3 flex-1 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {domain.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)]">
                    {domain.short} 목록 보기
                    <ArrowRight className="size-3.5" aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <HomeContinue total={ARCHITECTURES.length} />

      {/* ── 어디부터 볼까 ─────────────────────────────────── */}
      <section aria-labelledby="entry-heading" className="mb-14">
        <h2 id="entry-heading" className="mb-5 text-2xl font-bold tracking-tight">
          어디부터 보면 좋을까요
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {ENTRY_POINTS.map(({ href, Icon, title, body, cta }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--accent-border)]"
              >
                <Icon className="mb-3 size-5 text-[var(--accent)]" aria-hidden />
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="mt-2 flex-1 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  {body}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                  {cta}
                  <ArrowRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 분류 ─────────────────────────────────────────── */}
      <section aria-labelledby="categories-heading" className="mb-14">
        <h2 id="categories-heading" className="mb-2 text-2xl font-bold tracking-tight">
          영역마다 다섯 가지 분류
        </h2>
        <p className="mb-5 max-w-[44rem] leading-relaxed text-[var(--fg-muted)]">
          분류마다 &lsquo;서로 비교할 수 있는가&rsquo;가 다릅니다. 같은 분류 안에서는
          대개 대체 관계지만, 분류가 다르면 함께 쓰는 것이 자연스럽습니다.
        </p>
        <div className="space-y-4">
          {CATEGORIES.map((cat) => {
            const items = byCategory(cat.id);
            return (
              <section
                key={cat.id}
                aria-labelledby={`cat-${cat.id}`}
                className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
              >
                <div className="mb-2 flex flex-wrap items-baseline gap-2">
                  <Badge tone="neutral">{domainOf(cat.domain).short}</Badge>
                  <h3 id={`cat-${cat.id}`} className="text-lg font-semibold">
                    {cat.label}
                  </h3>
                  <span className="text-xs text-[var(--fg-subtle)]">
                    {items.length}개
                  </span>
                </div>
                <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  {cat.description}
                </p>
                <p className="mt-2 rounded-[var(--radius)] bg-[var(--bg-subtle)] p-3 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  <span className="font-semibold text-[var(--fg)]">비교 가능성 · </span>
                  {cat.comparability}
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {items.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={hrefForSlug(a.slug)}
                        className="inline-block rounded-full border border-[var(--border)] px-3 py-1 text-sm text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>

      {/* ── 각 상세 페이지에서 보게 되는 것 ───────────────── */}
      <section aria-labelledby="anatomy-heading" className="mb-14">
        <h2 id="anatomy-heading" className="mb-2 text-2xl font-bold tracking-tight">
          상세 페이지는 모두 같은 순서입니다
        </h2>
        <p className="mb-5 max-w-[44rem] leading-relaxed text-[var(--fg-muted)]">
          구조가 같으면 비교하기 쉽습니다. 어떤 아키텍처를 열어도 같은 자리에서 같은
          질문에 대한 답을 찾을 수 있습니다.
        </p>
        <ol className="grid gap-2 sm:grid-cols-2">
          {[
            ["한눈에 이해하기", "한 문장 요약과 이 선택이 어떤 층위의 결정인지"],
            ["왜 필요한가", "이 구조 없이 짰을 때 실제로 생기는 문제"],
            ["핵심 구성 요소", "각 요소의 책임과 책임이 아닌 것"],
            ["구조와 요청 흐름", "실행 흐름과 소스 코드 의존 방향을 나눠서"],
            ["디렉터리 구조", "왜 이렇게 나누는지, 그리고 이것만으로는 부족한 이유"],
            ["코드로 보기", "같은 요구사항을 두 벌의 코드로"],
            ["요구사항이 바뀌면", "무엇이 바뀌고 무엇이 안 바뀌는지"],
            ["장점과 단점", "주장 — 이유 — 다만 어떤 경우에는"],
            ["적합한 상황과 과한 상황", "작은 프로젝트에서의 비용까지"],
            ["자주 하는 오해", "'아니요 / 부분적으로 맞습니다 / 조건부'로 답하기"],
            ["관련 아키텍처", "대체인지 조합인지"],
            ["핵심 정리와 이해도 확인", "3~5개 요약과 해설이 있는 문항"],
          ].map(([title, body], i) => (
            <li
              key={title}
              className="flex gap-3 rounded-[var(--radius)] border border-[var(--border)] p-3.5"
            >
              <span className="shrink-0 font-mono text-xs text-[var(--fg-subtle)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="mt-0.5 block text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  {body}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* ── 이 사이트의 원칙 ──────────────────────────────── */}
      <section aria-labelledby="principles-heading" className="mb-14">
        <h2 id="principles-heading" className="mb-5 text-2xl font-bold tracking-tight">
          읽기 전에 알아 두면 좋은 세 가지
        </h2>
        <div className="space-y-4">
          {PRINCIPLES.map(({ Icon, title, body }) => (
            <article
              key={title}
              className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
            >
              <h3 className="mb-2 flex items-center gap-2 text-base font-semibold">
                <Icon className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
                {title}
              </h3>
              <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                {body}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm text-[var(--fg-subtle)]">
          23개 페이지에 걸쳐 {totalSources}개의 출처를 각 페이지 하단에 확인일과 함께
          적어 두었습니다.
        </p>
      </section>

      {/* ── 학습 경로 요약 ───────────────────────────────── */}
      <section aria-labelledby="paths-heading">
        <h2 id="paths-heading" className="mb-5 text-2xl font-bold tracking-tight">
          두 가지 학습 경로
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {LEARNING_PATHS.map((p) => (
            <li key={p.id}>
              <Link
                href={`/paths#${p.id}`}
                className="flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--accent-border)]"
              >
                <div className="mb-2 flex items-baseline gap-2">
                  <h3 className="text-base font-semibold">{p.title}</h3>
                  <span className="text-xs text-[var(--fg-subtle)]">
                    {p.steps.length}단계
                  </span>
                </div>
                <p className="text-[0.875rem] font-medium text-[var(--fg-muted)]">
                  {p.subtitle}
                </p>
                <p className="mt-2 flex-1 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  {p.goal}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                  경로 열기
                  <ArrowRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-[var(--fg-subtle)]">
          진도는 이 브라우저에만 저장됩니다. 가입이 필요 없고, 서버로 아무것도 보내지
          않습니다. 전체 {SUMMARIES.length}개 중 완료한 항목과 마지막으로 본 문서를
          기억했다가 다음에 이어서 볼 수 있게 합니다.
        </p>
      </section>
    </div>
  );
}
