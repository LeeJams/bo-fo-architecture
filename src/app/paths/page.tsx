import type { Metadata } from "next";
import { Route } from "lucide-react";
import { ARCHITECTURES, BY_SLUG } from "@/content/architectures";
import { GLOSSARY_BY_ID } from "@/content/glossary";
import { LEARNING_PATHS } from "@/content/learning-paths";
import { difficultyOf } from "@/content/taxonomy";
import { DomainFilterNav, domainHref, parseDomainParam } from "@/components/DomainFilter";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { PathsView, type PreparedPath } from "./PathsView";

/** 전체 진도를 영역별로도 셀 수 있게, 슬러그마다 어느 쪽인지 넘깁니다. */
const DOMAIN_OF_SLUG: Record<string, "frontend" | "backend"> = Object.fromEntries(
  ARCHITECTURES.map((a) => [a.slug, a.domain]),
);

export const metadata: Metadata = {
  title: "학습 경로",
  description:
    "프론트엔드와 백엔드 아키텍처를 순서대로 익히는 네 가지 경로입니다. 각 영역마다 입문 경로와 실무 확장 경로가 있고, 단계마다 선수 개념과 마치면 답할 수 있게 되는 질문을 적어 두었습니다. 진도는 브라우저에만 저장됩니다.",
  alternates: { canonical: "/paths" },
};

function prepare(): PreparedPath[] {
  return LEARNING_PATHS.map((path) => {
    const steps = path.steps.map((step) => {
      const arch = BY_SLUG.get(step.slug)!;
      return {
        slug: step.slug,
        title: arch.title,
        readingMinutes: arch.readingMinutes,
        difficultyLabel: difficultyOf(arch.difficulty).label,
        heading: step.heading,
        // 용어 사전에 없는 id 는 조용히 버립니다 — 깨진 팝오버를 띄우지 않습니다.
        prereqTerms: step.prereqTerms
          .map((id) => GLOSSARY_BY_ID.get(id))
          .filter((t) => Boolean(t))
          .map((t) => ({ id: t!.id, term: t!.term })),
        prereqSkills: step.prereqSkills,
        why: step.why,
        canAnswer: step.canAnswer,
        next: step.next,
        compare: step.compare,
      };
    });

    return {
      id: path.id,
      domain: path.domain ?? "backend",
      title: path.title,
      subtitle: path.subtitle,
      stages: path.stages,
      audience: path.audience,
      goal: path.goal,
      notCovered: path.notCovered,
      afterward: path.afterward,
      steps,
      totalMinutes: steps.reduce((sum, s) => sum + s.readingMinutes, 0),
    };
  });
}

export default async function PathsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const paths = prepare();
  const domain = parseDomainParam((await searchParams).domain);
  const counts = {
    all: paths.length,
    frontend: paths.filter((p) => p.domain === "frontend").length,
    backend: paths.filter((p) => p.domain === "backend").length,
  };

  return (
    <PageShell id="paths">
      <PageHeader
        eyebrow={
          <>
            <Route aria-hidden />
            입문부터 실무까지 · {paths.length}개 경로
          </>
        }
        title="학습 경로"
        lead="처음이라면 입문 경로부터 시작하세요. 관심 있는 주제를 누르면 해당 단계로 바로 이동합니다."
      >
        <DomainFilterNav
          current={domain}
          counts={counts}
          hrefFor={(d) => domainHref("/paths", d)}
          className="mt-5"
        />
      </PageHeader>

      <PathsView key={domain} paths={paths} domainOfSlug={DOMAIN_OF_SLUG} filter={domain} />
    </PageShell>
  );
}
