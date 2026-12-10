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
  Link2,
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
import { Card, CardContent } from "@/components/ui/card";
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
    <div className="mx-auto flex max-w-[90rem] gap-8 px-4 sm:px-6">
      {/* ── left: category nav ───────────────────────────── */}
      <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 overflow-y-auto py-8 lg:block scrollbar-thin">
        <CategoryNav domain={arch.domain} />
      </aside>

      {/* ── center: article ──────────────────────────────── */}
      {/*
        본문 폭을 44rem(약 750px)으로 묶습니다. 더 넓으면 한 줄이 60자를
        넘어, 줄 끝에서 다음 줄 첫 글자로 돌아오는 눈의 이동이 길어집니다.
      */}
      <article className="min-w-0 max-w-[44rem] flex-1 py-8 lg:py-10">
        {/* breadcrumb */}
        <nav aria-label="위치" className="mb-5 text-sm text-[var(--fg-muted)]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={domainHref} className="hover:text-[var(--accent)]">
                {domainLabel}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>{category.label}</li>
            <li aria-hidden>/</li>
            <li className="font-medium text-[var(--fg)]">{arch.title}</li>
          </ol>
        </nav>

        {/* ── 6-1 한눈에 이해하기 ───────────────────────── */}
        <header id="overview" className="scroll-mt-24">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge tone="accent">{category.short}</Badge>
            <Badge tone={DIFFICULTY_TONE[arch.difficulty]}>
              난이도 · {difficulty.label}
            </Badge>
            <Badge tone="outline">
              <Clock aria-hidden />약 {arch.readingMinutes}분
            </Badge>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {arch.title}
          </h1>
          <p className="mt-1 font-mono text-sm text-[var(--fg-subtle)]">
            {arch.englishTitle}
          </p>
          <p className="mt-4 max-w-[44rem] text-lg leading-relaxed">
            <TermText>{arch.oneLiner}</TermText>
          </p>

          <dl className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
              <dt className="mb-1.5 text-xs font-semibold text-[var(--fg-subtle)]">
                해결하려는 문제
              </dt>
              <dd className="text-sm leading-relaxed">
                <TermText limit={2}>{arch.solves}</TermText>
              </dd>
            </div>
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
              <dt className="mb-1.5 text-xs font-semibold text-[var(--fg-subtle)]">
                핵심 아이디어
              </dt>
              <dd className="text-sm leading-relaxed">
                <TermText limit={2}>{arch.coreIdea}</TermText>
              </dd>
            </div>
          </dl>

          <div className="mt-3 rounded-[var(--radius)] border border-[var(--info-border)] bg-[var(--info-subtle)] p-4">
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--info)]">
              <Layers className="size-3.5" aria-hidden />
              분류 · {concern.label}
            </p>
            <p className="text-sm leading-relaxed">
              <TermText>{arch.classificationNote}</TermText>
            </p>
          </div>

          <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-subtle)]">
              <Link2 className="size-3.5" aria-hidden />
              함께 사용할 수 있는 구조와 패턴
            </p>
            <ul className="space-y-2.5">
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
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <CompleteButton
              slug={arch.slug}
              title={arch.title}
              href={hrefOf(arch)}
            />
            <Link
              href={`/compare?items=${arch.slug}`}
              className="inline-flex h-10 items-center gap-2 rounded-[var(--radius)] border border-[var(--border-strong)] px-4 text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            >
              다른 구조와 비교하기
              <ArrowRight className="size-4" aria-hidden />
            </Link>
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
                <Card key={c.name}>
                  <CardContent className="p-5">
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
                  </CardContent>
                </Card>
              ))}
            </div>
          </Section>

          {/* ── 6-4 구조와 흐름 ─────────────────────────── */}
          <Section
            id="diagram"
            title="전체 구조와 요청 흐름"
            lead="구조도는 두 가지를 따로 보여 줍니다. 요청이 실제로 흐르는 방향과, 소스 코드가 컴파일 시점에 의존하는 방향입니다. 이 둘은 다를 수 있습니다."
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
            lead="실제 프로젝트에 그대로 옮길 수 있는 구성입니다. 다만 폴더를 나눴다는 사실 자체가 설계 원칙을 보장하지는 않습니다."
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
          <Section id="code" title="Java와 JavaScript 코드" lead={arch.code.intro}>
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
            lead="상황을 선택하면 어디를 고쳐야 하고 어디는 건드리지 않아도 되는지, 그리고 그 주장이 성립하는 조건이 무엇인지 보여 줍니다."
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
              <div className="rounded-[var(--radius-lg)] border border-[var(--good-border)] bg-[var(--good-subtle)] p-5">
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
              </div>

              <div className="rounded-[var(--radius-lg)] border border-[var(--bad-border)] bg-[var(--bad-subtle)] p-5">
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
              </div>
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
                        <span className="ml-2 inline-block rounded-full border border-[var(--border-strong)] px-2 py-0.5 text-[0.75rem] font-semibold text-[var(--fg-muted)]">
                          {m.verdict}
                        </span>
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
            lead="이 구조를 이해한 다음에 보면 가장 이해가 빠른 페이지들입니다."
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
            <div className="mb-8 rounded-[var(--radius-lg)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-5">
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
            </div>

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
            lead="아래는 이 페이지를 작성하며 실제로 확인한 자료입니다. 확인하지 못한 내용은 본문에서 단정하지 않았습니다."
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
                  <p className="flex items-center gap-1.5 font-mono text-[0.75rem] text-[var(--fg-subtle)]">
                    <CalendarCheck className="size-3" aria-hidden />
                    확인일 {s.checkedOn}
                    <span className="font-sans">·</span>
                    <span className="break-all font-sans">{s.url}</span>
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </article>

      {/* ── right: page toc ──────────────────────────────── */}
      <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 overflow-y-auto py-10 xl:block scrollbar-thin">
        <TableOfContents items={toc} />
      </aside>
    </div>
  );
}
