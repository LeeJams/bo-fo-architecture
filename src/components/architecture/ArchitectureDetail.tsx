import { Suspense } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  CalendarCheck,
  CircleSlash,
  Clock,
  ExternalLink,
  FolderTree,
  Layers,
  Minus,
  Plus,
  ShieldQuestion,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  TriangleAlert,
} from "lucide-react";

import { BY_SLUG, hrefOf } from "@/content/architectures";
import { pathPositionsFor } from "@/content/learning-paths";
import type { Architecture } from "@/content/types";
import {
  CONCERNS,
  categoryOf,
  difficultyOf,
  domainOf,
} from "@/content/taxonomy";
import { highlight } from "@/lib/shiki";
import { TermText } from "@/components/architecture/TermText";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CodeSurface } from "@/components/code/CodeSurface";
import {
  LanguageTabs,
  type PreparedFile,
  type PreparedTrack,
} from "@/components/code/LanguageTabs";
import { StructureAndFlow } from "@/components/diagram/StructureAndFlow";
import { ArchitectureIllustration } from "@/components/diagram/illustrations/ArchitectureIllustration";
import { ChangeSimulator } from "@/components/architecture/ChangeSimulator";
import { CompleteButton } from "@/components/architecture/CompleteButton";
import {
  PathNav,
  PathNavFallback,
  type PathNavPosition,
} from "@/components/architecture/PathNav";
import { Quiz } from "@/components/architecture/Quiz";
import { Section } from "@/components/architecture/Section";
import { TableOfContents } from "@/components/layout/TableOfContents";
import { CategoryNav } from "@/components/layout/CategoryNav";

const TOC_ITEMS = [
  { id: "overview", label: "한눈에 이해하기" },
  { id: "why", label: "왜 필요한가?" },
  { id: "components", label: "핵심 구성 요소" },
  { id: "diagram", label: "전체 구조와 요청 흐름" },
  { id: "directory", label: "디렉터리 구조" },
  { id: "code", label: "코드로 보기" },
  { id: "changes", label: "요구사항 변경 시뮬레이션" },
  { id: "cons", label: "장점과 단점" },
  { id: "fit", label: "적합한 상황과 과한 상황" },
  { id: "misconceptions", label: "자주 하는 오해와 실수" },
  { id: "related", label: "관련 아키텍처" },
  { id: "summary", label: "핵심 정리와 이해도 확인" },
  { id: "sources", label: "출처" },
];

const DIFFICULTY_TONE = {
  intro: "good",
  core: "accent",
  advanced: "warn",
} as const;

/**
 * 아키텍처 상세 페이지 본문.
 *
 * 프론트엔드와 백엔드가 같은 12개 절을 쓰므로, 라우트는 얇게 두고 본문은
 * 여기 한 곳에 둡니다.
 */
export async function ArchitectureDetail({ arch }: { arch: Architecture }) {
  const domainHref = `/${arch.domain}`;

  /*
   * 이 글이 학습 경로의 어디쯤인지. 슬러그만 들고 있는 위치 정보에 제목과
   * 주소를 붙여, 띠에서 바로 쓸 수 있는 모양으로 만들어 둡니다. 경로에
   * 없는 아키텍처면 빈 배열이고, 그때는 띠를 그리지 않습니다.
   */
  const pathPositions: PathNavPosition[] = pathPositionsFor(arch.slug).map(
    (p) => {
      const step = (slug?: string, heading?: string) => {
        if (!slug) return undefined;
        const target = BY_SLUG.get(slug);
        return target
          ? {
              slug,
              title: target.title,
              href: hrefOf(target),
              heading: heading ?? "",
            }
          : undefined;
      };

      return {
        pathId: p.pathId,
        pathTitle: p.pathTitle,
        domain: p.domain,
        index: p.index,
        total: p.total,
        nextReason: p.nextReason,
        prev: step(p.prevSlug, p.prevHeading),
        next: step(p.nextSlug, p.nextHeading),
      };
    },
  );
  const domainLabel = domainOf(arch.domain).label;
  /** 코드 절의 목차 이름은 그 페이지가 실제로 보여 주는 두 벌을 따릅니다. */
  const toc = TOC_ITEMS.map((item) =>
    item.id === "code"
      ? { ...item, label: arch.code.tracks.map((t) => t.label).join(" · ") }
      : item,
  );
  /** 다른 아키텍처로 가는 주소. 영역이 달라도 맞게 이어집니다. */
  const linkTo = (slug: string) => {
    const target = BY_SLUG.get(slug);
    return target ? hrefOf(target) : domainHref;
  };

  const category = categoryOf(arch.category);
  const difficulty = difficultyOf(arch.difficulty);
  const concern = CONCERNS[arch.concern];

  // Highlight everything on the server; no highlighter reaches the browser.
  const prepare = async (
    files: Architecture["code"]["tracks"][number]["files"],
  ): Promise<PreparedFile[]> =>
    Promise.all(
      files.map(async (f) => ({
        path: f.path,
        langLabel: f.lang,
        html: await highlight(f.code, f.lang, f.highlightLines),
        raw: f.code,
        does: f.does,
        connects: f.connects,
        principle: f.principle,
        production: f.production,
        highlightNote: f.highlightNote,
      })),
    );

  const [tracks, badCodeHtml] = await Promise.all([
    Promise.all(
      arch.code.tracks.map(
        async (t): Promise<PreparedTrack> => ({
          id: t.id,
          label: t.label,
          stack: t.stack,
          files: await prepare(t.files),
        }),
      ),
    ),
    arch.why.badCode
      ? highlight(arch.why.badCode.code, arch.why.badCode.lang)
      : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto grid max-w-[90rem] grid-cols-[minmax(0,44rem)] items-start justify-center gap-x-8 px-4 sm:px-6 lg:grid-cols-[14rem_minmax(0,44rem)] xl:grid-cols-[14rem_minmax(0,44rem)_14rem]">
      {/* ── left: category nav ───────────────────────────── */}
      <aside className="scrollbar-thin sticky top-14 row-span-2 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto py-8 lg:block xl:row-span-1">
        <CategoryNav domain={arch.domain} />
      </aside>

      {/* 키보드로도 긴 본문을 지나기 전에 목차를 열 수 있게 합니다. */}
      <aside className="scrollbar-thin sticky top-14 z-20 col-start-1 row-start-1 border-b border-border bg-bg/95 backdrop-blur lg:col-start-2 xl:col-start-3 xl:h-[calc(100dvh-3.5rem)] xl:overflow-y-auto xl:border-0 xl:bg-transparent xl:py-10 xl:backdrop-blur-none">
        <TableOfContents items={toc} />
      </aside>

      {/* ── center: article ──────────────────────────────── */}
      {/*
        본문 폭을 44rem(약 750px)으로 묶습니다. 더 넓으면 한 줄이 60자를
        넘어, 줄 끝에서 다음 줄 첫 글자로 돌아오는 눈의 이동이 길어집니다.
      */}
      <article className="min-w-0 py-6 xl:py-10">
        {/* breadcrumb */}
        <nav aria-label="위치" className="mb-4 text-sm font-semibold text-accent">
          <Link href={domainHref} className="hover:underline">{domainLabel}</Link>
          <span className="mx-2 font-normal text-fg-subtle" aria-hidden>/</span>
          <Link href={`${domainHref}#cat-${category.id}`} className="hover:underline">
            {category.label}
          </Link>
        </nav>

        {/* ── 6-1 한눈에 이해하기 ───────────────────────── */}
        <header id="overview" className="scroll-mt-8 xl:scroll-mt-0">
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            {arch.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-subtle">
            <span lang="en">{arch.englishTitle}</span>
            <Badge tone={DIFFICULTY_TONE[arch.difficulty]}>{difficulty.label}</Badge>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden />약 {arch.readingMinutes}분
            </span>
          </div>
          <p className="mt-5 text-lg leading-relaxed">
            <TermText>{arch.oneLiner}</TermText>
          </p>

          <ArchitectureIllustration slug={arch.slug} title={arch.title} />

          <dl className="mt-6 grid gap-5 rounded-lg border border-border-strong bg-bg-elevated p-5 sm:grid-cols-2 sm:gap-7 sm:p-6">
            <div>
              <dt className="mb-2 text-sm font-semibold text-accent">
                해결하려는 문제
              </dt>
              <dd className="text-sm leading-relaxed">
                <TermText limit={2}>{arch.solves}</TermText>
              </dd>
            </div>
            <div>
              <dt className="mb-2 text-sm font-semibold text-accent">
                핵심 아이디어
              </dt>
              <dd className="text-sm leading-relaxed">
                <TermText limit={2}>{arch.coreIdea}</TermText>
              </dd>
            </div>
          </dl>

          <Callout
            tone="info"
            title={`분류 · ${concern.label}`}
            icon={Layers}
            className="mt-3"
          >
            <p className="text-sm leading-relaxed">
              <TermText>{arch.classificationNote}</TermText>
            </p>
          </Callout>

          <details className="mt-4 border-b border-border pb-4">
            <summary className="w-fit text-sm font-semibold text-accent">
              함께 사용할 수 있는 구조와 패턴 · {arch.combinesWith.length}개
            </summary>
            <ul className="mt-3 space-y-2.5">
              {arch.combinesWith.map((c) => {
                const target = BY_SLUG.get(c.slug);
                return (
                  <li key={c.slug} className="text-sm leading-relaxed">
                    {target ? (
                      <Link
                        href={linkTo(c.slug)}
                        className="font-medium text-[var(--accent)] hover:underline"
                      >
                        {target.title}
                      </Link>
                    ) : (
                      <span className="font-medium">{c.slug}</span>
                    )}
                    <span className="text-[var(--fg-muted)]"> — {c.note}</span>
                  </li>
                );
              })}
            </ul>
          </details>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <CompleteButton
              slug={arch.slug}
              title={arch.title}
              href={hrefOf(arch)}
            />
            {/* 비교 페이지가 읽는 질의 값은 `pick` 입니다. `items` 로
                보내면 아무것도 고르지 않은 화면이 열립니다. */}
            <Button variant="secondary" asChild>
              <Link href={`/compare?pick=${arch.slug}#picker`}>
                다른 구조와 비교하기
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </header>

        <div className="mt-12 space-y-12">
          {/* ── 6-2 왜 필요한가 ─────────────────────────── */}
          <Section id="why" title="왜 필요한가?" lead={arch.why.scenario}>
            {arch.why.badCode && badCodeHtml ? (
              <div className="mb-6">
                <CodeSurface
                  html={badCodeHtml}
                  raw={arch.why.badCode.code}
                  langLabel={arch.why.badCode.lang}
                  filename="문제 상황"
                />
                <p className="mt-2 text-sm text-[var(--fg-muted)]">
                  {arch.why.badCode.caption}
                </p>
              </div>
            ) : null}

            <ul className="grid gap-3 sm:grid-cols-2">
              {arch.why.painPoints.map((p) => (
                <li
                  key={p.title}
                  className="rounded-[var(--radius)] border border-[var(--bad-border)] bg-[var(--bad-subtle)] p-4"
                >
                  <p className="mb-1.5 flex items-start gap-1.5 text-sm font-semibold">
                    <AlertCircle
                      className="mt-0.5 size-4 shrink-0 text-[var(--bad)]"
                      aria-hidden
                    />
                    {p.title}
                  </p>
                  <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {p.detail}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-5 rounded-[var(--radius)] border-l-4 border-[var(--accent)] bg-[var(--accent-subtle)] p-4">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                <Sparkles className="size-3.5" aria-hidden />이 구조가 주는 답
              </p>
              <p className="text-[0.9375rem] leading-relaxed">
                <TermText>{arch.why.resolution}</TermText>
              </p>
            </div>
          </Section>

          {/* ── 6-3 핵심 구성 요소 ──────────────────────── */}
          <Section
            id="components"
            title="핵심 구성 요소"
            lead="각 구성 요소가 무엇을 책임지는지만큼, 무엇을 책임지지 않는지가 중요합니다. 경계가 흐려지는 지점이 바로 구조가 무너지는 지점입니다."
          >
            <div className="space-y-4">
              {arch.components.map((c) => (
                <Card key={c.name} padding="md">
                  <div>
                    <h3 className="mb-3 text-base font-semibold">{c.name}</h3>
                    <dl className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <dt className="mb-1 text-xs font-semibold text-[var(--fg-subtle)]">
                          무엇을 하는가
                        </dt>
                        <dd className="text-sm leading-relaxed">{c.role}</dd>
                      </div>
                      <div>
                        <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-subtle)]">
                          <CircleSlash className="size-3.5" aria-hidden />
                          직접 책임지지 않는 것
                        </dt>
                        <dd>
                          <ul className="space-y-1">
                            {c.notResponsibleFor.map((n) => (
                              <li
                                key={n}
                                className="flex gap-1.5 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]"
                              >
                                <Minus
                                  className="mt-1 size-3 shrink-0"
                                  aria-hidden
                                />
                                {n}
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt className="mb-1 text-xs font-semibold text-[var(--fg-subtle)]">
                          다른 구성 요소와의 연결
                        </dt>
                        <dd className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                          {c.connects}
                        </dd>
                      </div>
                      <div className="sm:col-span-2 rounded-[var(--radius)] bg-[var(--bg-subtle)] p-3">
                        <dt className="mb-1 text-xs font-semibold text-[var(--fg-subtle)]">
                          주문 관리 시스템 예제에서는
                        </dt>
                        <dd className="text-[0.875rem] leading-relaxed">
                          {c.inOms}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </Card>
              ))}
            </div>
          </Section>

          {/* ── 6-4 구조와 흐름 ─────────────────────────── */}
          <Section
            id="diagram"
            title="전체 구조와 요청 흐름"
            lead="실행 순서와 코드가 다른 모듈을 참조하는 방향을 비교해 보세요. 한 단계가 실패하면 어디까지 영향을 받을까요?"
          >
            <StructureAndFlow
              model={arch.diagram}
              flow={arch.flow}
              title={arch.title}
            />
          </Section>

          {/* ── 6-5 디렉터리 ────────────────────────────── */}
          <Section
            id="directory"
            title="디렉터리 구조"
            lead="주문 관리 예제의 폴더 구성입니다. 각 파일이 어떤 모듈을 참조하는지도 함께 살펴보세요."
          >
            <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_1fr]">
              <div className="scrollbar-thin overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-subtle)]">
                  <FolderTree className="size-3.5" aria-hidden />
                  디렉터리
                </p>
                <ul className="font-mono text-xs leading-relaxed">
                  {arch.directory.tree.map((entry, i) => (
                    <li
                      key={`${entry.path}-${i}`}
                      style={{ paddingLeft: `${entry.depth * 0.9}rem` }}
                      className="whitespace-nowrap py-0.5"
                    >
                      <span
                        className={
                          entry.kind === "dir"
                            ? "font-semibold text-[var(--accent)]"
                            : "text-[var(--fg)]"
                        }
                      >
                        {entry.kind === "dir" ? `${entry.path}/` : entry.path}
                      </span>
                      {entry.note ? (
                        <span className="ml-2 font-sans text-[var(--fg-subtle)]">
                          {entry.note}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <Accordion type="multiple" className="space-y-2">
                  {arch.directory.rationale.map((r, i) => (
                    <AccordionItem key={r.title} value={`r-${i}`}>
                      <AccordionTrigger>{r.title}</AccordionTrigger>
                      <AccordionContent>{r.detail}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>

                <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                  <p className="mb-1 text-xs font-semibold text-[var(--fg-subtle)]">
                    다른 구성도 가능합니다
                  </p>
                  <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {arch.directory.alternatives}
                  </p>
                </div>

                <div className="rounded-[var(--radius)] border border-[var(--warn-border)] bg-[var(--warn-subtle)] p-4">
                  <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--warn)]">
                    <TriangleAlert className="size-3.5" aria-hidden />
                    폴더를 나눴다고 원칙이 지켜지는 것은 아닙니다
                  </p>
                  <p className="text-[0.875rem] leading-relaxed">
                    {arch.directory.caveat}
                  </p>
                </div>
              </div>
            </div>
          </Section>

          {/* ── 6-6 코드 ────────────────────────────────── */}
          <Section id="code" title="코드로 보기" lead={arch.code.intro}>
            <div className="mb-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
              <p className="mb-1 text-xs font-semibold text-[var(--fg-subtle)]">
                파일 관계와 실행 방법
              </p>
              <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                {arch.code.howToRun}
              </p>
            </div>

            <LanguageTabs
              tracks={tracks}
            />

            <div className="mt-6 rounded-[var(--radius)] border border-[var(--warn-border)] bg-[var(--warn-subtle)] p-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--warn)]">
                <TriangleAlert className="size-3.5" aria-hidden />
                교육용으로 생략한 것
              </p>
              <p className="mb-2.5 text-[0.875rem] leading-relaxed">
                아래 항목이 빠져 있으므로, 이 예제만으로 운영 환경의 안전성이
                보장되지는 않습니다.
              </p>
              <ul className="space-y-1">
                {arch.code.omitted.map((o) => (
                  <li
                    key={o}
                    className="flex gap-1.5 text-[0.875rem] leading-relaxed"
                  >
                    <Minus className="mt-1 size-3 shrink-0" aria-hidden />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          {/* ── 6-7 변경 시뮬레이션 ─────────────────────── */}
          <Section
            id="changes"
            title="요구사항 변경 시뮬레이션"
            lead="먼저 바꿔야 할 파일과 그대로 둘 파일을 예상해 보세요. 아래 예시와 다르다면 어떤 가정에서 판단이 달라졌는지 확인해 보세요."
          >
            <ChangeSimulator scenarios={arch.changes} />
          </Section>

          {/* ── 6-8 장단점 ──────────────────────────────── */}
          <Section
            id="cons"
            title="장점과 단점"
            lead="키워드 대신 원인과 결과를 연결해 적었습니다. 각 항목의 '다만' 줄은 그 효과가 사라지는 조건입니다."
          >
            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--good)]">
                  <ThumbsUp className="size-4" aria-hidden />
                  장점
                </h3>
                <ul className="space-y-3">
                  {arch.pros.map((p) => (
                    <li
                      key={p.claim}
                      className="rounded-[var(--radius)] border border-[var(--good-border)] bg-[var(--good-subtle)] p-4"
                    >
                      <p className="mb-1.5 text-sm font-semibold">{p.claim}</p>
                      <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                        {p.because}
                      </p>
                      {p.unless ? (
                        <p className="mt-2 border-t border-[var(--good-border)] pt-2 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                          <span className="font-semibold text-[var(--fg)]">
                            다만 ·{" "}
                          </span>
                          {p.unless}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--bad)]">
                  <ThumbsDown className="size-4" aria-hidden />
                  단점
                </h3>
                <ul className="space-y-3">
                  {arch.cons.map((c) => (
                    <li
                      key={c.claim}
                      className="rounded-[var(--radius)] border border-[var(--bad-border)] bg-[var(--bad-subtle)] p-4"
                    >
                      <p className="mb-1.5 text-sm font-semibold">{c.claim}</p>
                      <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                        {c.because}
                      </p>
                      {c.unless ? (
                        <p className="mt-2 border-t border-[var(--bad-border)] pt-2 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                          <span className="font-semibold text-[var(--fg)]">
                            다만 ·{" "}
                          </span>
                          {c.unless}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>

          {/* ── 6-9 적합 / 과함 ─────────────────────────── */}
          <Section
            id="fit"
            title="적합한 상황과 과한 상황"
            lead="규모만으로 판단하지 마세요. 변경 빈도, 도메인 복잡도, 팀 구조와 운영 역량을 함께 봐야 합니다."
          >
            <div className="grid gap-5 lg:grid-cols-2">
              <Card tone="good" padding="md">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--good)]">
                  <Plus className="size-4" aria-hidden />
                  이럴 때 유용합니다
                </h3>
                <ul className="space-y-3">
                  {arch.fit.goodWhen.map((g) => (
                    <li key={g.case}>
                      <p className="text-sm font-medium">{g.case}</p>
                      <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                        {g.why}
                      </p>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card tone="bad" padding="md">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--bad)]">
                  <Minus className="size-4" aria-hidden />
                  이럴 때는 오히려 복잡해집니다
                </h3>
                <ul className="space-y-3">
                  {arch.fit.overkillWhen.map((o) => (
                    <li key={o.case}>
                      <p className="text-sm font-medium">{o.case}</p>
                      <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                        {o.why}
                      </p>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                <p className="mb-1 text-xs font-semibold text-[var(--fg-subtle)]">
                  팀에 필요한 경험과 운영 역량
                </p>
                <p className="text-[0.875rem] leading-relaxed">
                  <TermText limit={2}>{arch.fit.teamNeeds}</TermText>
                </p>
              </div>
              <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                <p className="mb-1 text-xs font-semibold text-[var(--fg-subtle)]">
                  작은 프로젝트에 적용하면
                </p>
                <p className="text-[0.875rem] leading-relaxed">
                  {arch.fit.smallProjectCost}
                </p>
              </div>
            </div>
          </Section>

          {/* ── 6-10 오해 ───────────────────────────────── */}
          <Section
            id="misconceptions"
            title="자주 하는 오해와 실수"
            lead="실무에서 반복해서 나오는 주장들입니다. 맞는 부분과 틀린 부분을 나눠서 봅니다."
          >
            <Accordion type="multiple" className="space-y-2">
              {arch.misconceptions.map((m, i) => (
                <AccordionItem key={i} value={`m-${i}`}>
                  <AccordionTrigger>
                    <span className="flex items-start gap-2">
                      <ShieldQuestion
                        className="mt-0.5 size-4 shrink-0 text-[var(--warn)]"
                        aria-hidden
                      />
                      <span>
                        “{m.claim}”
                        <Badge tone="outline" className="ml-2">
                          {m.verdict}
                        </Badge>
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <TermText limit={2}>{m.explanation}</TermText>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Section>

          {/* ── 6-11 관련 아키텍처 ──────────────────────── */}
          <Section
            id="related"
            title="관련 아키텍처"
            lead="같은 문제를 다른 방식으로 풀거나 함께 적용할 수 있는 주제입니다."
          >
            <ul className="grid gap-3 sm:grid-cols-2">
              {arch.related.map((r) => {
                const target = BY_SLUG.get(r.slug);
                const inner = (
                  <>
                    <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                      {target?.title ?? r.slug}
                      <ArrowRight
                        className="size-3.5 text-[var(--accent)]"
                        aria-hidden
                      />
                    </p>
                    <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                      {r.relation}
                    </p>
                  </>
                );
                return (
                  <li key={r.slug}>
                    {target ? (
                      <Link
                        href={linkTo(r.slug)}
                        className="block h-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-subtle)]"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div className="block h-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Section>

          {/* ── 6-12 정리 + 퀴즈 ────────────────────────── */}
          <Section id="summary" title="핵심 정리와 이해도 확인">
            <Card tone="accent" padding="md" className="mb-8">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
                <BookMarked className="size-4" aria-hidden />
                핵심 요약
              </h3>
              <ol className="space-y-2.5">
                {arch.takeaways.map((t, i) => (
                  <li key={i} className="flex gap-3 text-[0.9375rem] leading-relaxed">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[0.75rem] font-semibold text-[var(--accent-fg)]">
                      {i + 1}
                    </span>
                    <span>
                      <TermText limit={2}>{t}</TermText>
                    </span>
                  </li>
                ))}
              </ol>
            </Card>

            <h3 className="mb-4 text-base font-semibold">이해도 확인</h3>
            <Quiz items={arch.quiz} />

            <div className="mt-6">
              <CompleteButton
                slug={arch.slug}
                title={arch.title}
                href={hrefOf(arch)}
              />
            </div>
          </Section>

          {/* ── 경로에서 이어 보기 ──────────────────────── */}
          {pathPositions.length > 0 ? (
            /* 주소의 `?path=` 를 읽는 자리라 본문과 달리 브라우저에서
               그려집니다. 경계를 여기 두어 본문은 정적 생성에 남습니다. */
            <Suspense
              fallback={
                <PathNavFallback hasNext={Boolean(pathPositions[0].next)} />
              }
            >
              <PathNav positions={pathPositions} selfHref={hrefOf(arch)} />
            </Suspense>
          ) : null}

          {/* ── 출처 ────────────────────────────────────── */}
          <Section
            id="sources"
            title="출처"
            lead="각 자료에서 확인할 수 있는 개념을 정리했습니다. 주문 관리 사례와 수치, 코드는 학습을 위해 구성한 예시입니다."
          >
            <ul className="space-y-3">
              {arch.sources.map((s, i) => (
                <li
                  /* 같은 문서를 다른 쓰임으로 두 번 인용하는 경우가 있어
                     URL만으로는 키가 겹칩니다. */
                  key={s.url + '#' + i}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
                >
                  <div className="mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
                    >
                      {s.title}
                      <ExternalLink className="size-3.5" aria-hidden />
                      <span className="sr-only">(새 창에서 열림)</span>
                    </a>
                    <Badge tone="outline">{s.kind}</Badge>
                  </div>
                  <p className="mb-2 text-xs text-[var(--fg-muted)]">{s.author}</p>
                  <p className="mb-2 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {s.helpsWith}
                  </p>
                  <p className="flex flex-wrap items-center gap-1.5 font-mono text-[0.75rem] text-[var(--fg-subtle)]">
                    <CalendarCheck className="size-3" aria-hidden />
                    링크 확인 {s.checkedOn}
                    <span className="font-sans">·</span>
                    <span className="break-all font-sans">{s.url}</span>
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </article>
    </div>
  );
}
