import type { Metadata } from "next";
import { ARCHITECTURES, BY_SLUG } from "@/content/architectures";
import { GLOSSARY_BY_ID } from "@/content/glossary";
import { LEARNING_PATHS } from "@/content/learning-paths";
import { difficultyOf } from "@/content/taxonomy";
import {
  DomainFilterNav,
  domainHref,
  parseDomainParam,
} from "@/components/DomainFilter";
import { PathsView, type PreparedPath } from "./PathsView";

/** 전체 진도를 영역별로도 셀 수 있게, 슬러그마다 어느 쪽인지 넘깁니다. */
const DOMAIN_OF_SLUG: Record<string, "frontend" | "backend"> =
  Object.fromEntries(ARCHITECTURES.map((a) => [a.slug, a.domain]));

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
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">학습 경로</h1>
        <p className="mt-3 max-w-[44rem] leading-relaxed text-[var(--fg-muted)]">
          순서가 중요한 이유는 각 아키텍처가 앞의 것이 남긴 문제를 풀기 때문입니다.
          레이어드를 먼저 보지 않으면 헥사고날이 무엇을 바꾸려는 것인지 알 수 없고,
          상태를 끌어올려 본 적이 없으면 중앙 스토어가 무엇을 대신해 주는지 알 수
          없습니다. 아래 경로들은 프론트엔드와 백엔드 각각에 대해 그 연결을 따라
          배치했습니다. 어느 쪽부터 시작해도 되고, 아래에서 한쪽만 골라 볼 수도
          있습니다 — 그러면 진도도 그 영역 기준으로 다시 셉니다.
        </p>

        <DomainFilterNav
          current={domain}
          counts={counts}
          hrefFor={(d) => domainHref("/paths", d)}
          className="mt-5"
        />
      </header>

      <PathsView
        paths={paths}
        domainOfSlug={DOMAIN_OF_SLUG}
        filter={domain}
      />
    </div>
  );
}
