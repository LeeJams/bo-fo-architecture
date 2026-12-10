import type { CategoryId, ConcernKind, DifficultyId, DomainId } from "./types";

export const DOMAINS: {
  id: DomainId;
  label: string;
  short: string;
  href: string;
  tagline: string;
  description: string;
}[] = [
  {
    id: "frontend",
    label: "프론트엔드 아키텍처",
    short: "프론트엔드",
    href: "/frontend",
    tagline: "화면을 어떻게 나누고, 상태를 어디에 두고, 무엇을 언제 그릴 것인가",
    description:
      "브라우저가 실행하는 코드의 구조를 다룹니다. 컴포넌트를 나누는 단위, 상태가 사는 위치, HTML을 만드는 시점과 장소, 그리고 여러 팀이 한 화면을 나눠 맡는 방법까지입니다.",
  },
  {
    id: "backend",
    label: "백엔드 아키텍처",
    short: "백엔드",
    href: "/backend",
    tagline: "코드를 어떤 단위로 나누고, 어느 방향으로 의존하게 할 것인가",
    description:
      "서버에서 도는 코드의 구조를 다룹니다. 계층과 의존 방향, 배포 단위를 나누는 기준, 구성 요소끼리 신호를 주고받는 방식, 그리고 분산 환경에서 일관성을 지키는 패턴까지입니다.",
  },
];

export function domainOf(id: DomainId) {
  return DOMAINS.find((d) => d.id === id)!;
}

export const CATEGORIES: {
  id: CategoryId;
  domain: DomainId;
  label: string;
  short: string;
  description: string;
  /** 이 카테고리의 항목들은 서로 "대체 관계"인가? */
  comparability: string;
}[] = [
  {
    id: "internal",
    domain: "backend",
    label: "애플리케이션 내부 구조",
    short: "내부 구조",
    description:
      "하나의 애플리케이션 안에서 코드를 어떤 단위로 나누고, 어느 방향으로 의존하게 할지를 정하는 방식입니다.",
    comparability:
      "같은 층위의 선택지라 서로 비교할 수 있습니다. 다만 한 코드베이스 안에서 영역별로 다른 구조를 쓰는 것도 가능합니다.",
  },
  {
    id: "system",
    domain: "backend",
    label: "시스템 구성 및 배포",
    short: "시스템 구성",
    description:
      "전체 시스템을 몇 개의 배포 단위로 나누고, 각 단위가 데이터와 운영 책임을 어떻게 나눠 가질지를 정하는 방식입니다.",
    comparability:
      "배포 단위에 대한 선택이므로 서로 비교할 수 있습니다. 내부 구조 선택과는 독립입니다.",
  },
  {
    id: "communication",
    domain: "backend",
    label: "통신 및 처리 방식",
    short: "통신 방식",
    description:
      "구성 요소끼리 어떤 방식으로 신호를 주고받고, 언제 결과를 기다릴지를 정하는 방식입니다.",
    comparability:
      "한 시스템 안에서 여러 방식을 동시에 씁니다. 하나를 고르면 나머지를 버리는 선택이 아닙니다.",
  },
  {
    id: "data",
    domain: "backend",
    label: "데이터 및 분산 처리 패턴",
    short: "데이터 패턴",
    description:
      "특정한 문제 — 읽기와 쓰기의 요구가 다름, 상태 변경 이력이 필요함, 여러 서비스에 걸친 일관성 — 를 풀기 위한 설계 패턴입니다.",
    comparability:
      "아키텍처 스타일이 아니라 문제별 해법입니다. 필요한 곳에만 부분적으로 적용합니다.",
  },
  {
    id: "boundary",
    domain: "backend",
    label: "API 및 시스템 경계",
    short: "경계",
    description:
      "외부 클라이언트와 내부 시스템 사이의 경계를 어디에 두고, 그 경계에서 무엇을 할지를 정하는 방식입니다.",
    comparability:
      "경계 지점의 역할 분담에 대한 선택입니다. 함께 쓰이는 경우가 많습니다.",
  },

  {
    id: "ui-structure",
    domain: "frontend",
    label: "화면을 나누는 단위",
    short: "화면 구성",
    description:
      "하나의 화면을 어떤 크기의 조각으로 쪼개고, 그 조각들이 서로 무엇을 알게 할지를 정하는 방식입니다.",
    comparability:
      "같은 층위의 선택지지만 배타적이지 않습니다. 한 프로젝트가 아토믹 디자인으로 이름을 붙이면서 컨테이너 분리를 함께 쓰기도 합니다.",
  },
  {
    id: "state",
    domain: "frontend",
    label: "상태 관리",
    short: "상태",
    description:
      "화면에 필요한 값을 어디에 두고, 누가 바꿀 수 있고, 바뀐 사실이 어떻게 전해지는지를 정하는 방식입니다.",
    comparability:
      "한 앱 안에서 여러 방식을 동시에 씁니다. 지역 상태와 서버 상태는 서로를 대체하지 않습니다.",
  },
  {
    id: "rendering",
    domain: "frontend",
    label: "렌더링과 전달 방식",
    short: "렌더링",
    description:
      "HTML을 언제, 어디서 만들어 브라우저에 건네줄지를 정하는 방식입니다. 빌드 시점, 요청 시점, 브라우저 중 어디냐가 핵심입니다.",
    comparability:
      "페이지 단위로 섞어 쓰는 것이 보통입니다. 앱 전체를 하나로 고르는 선택이 아닙니다.",
  },
  {
    id: "code-organization",
    domain: "frontend",
    label: "코드 조직",
    short: "코드 조직",
    description:
      "파일과 폴더를 어떤 기준으로 묶고, 어떤 방향의 import를 금지할지를 정하는 방식입니다.",
    comparability:
      "같은 층위의 선택지라 서로 비교할 수 있습니다. 렌더링 방식 선택과는 독립입니다.",
  },
  {
    id: "frontend-boundary",
    domain: "frontend",
    label: "프론트엔드 시스템 경계",
    short: "경계",
    description:
      "하나의 화면을 여러 팀·여러 배포 단위가 나눠 맡을 때, 경계를 어디에 긋고 무엇을 계약으로 삼을지를 정하는 방식입니다.",
    comparability:
      "조직 구조와 함께 가는 선택입니다. 팀이 하나라면 대부분 해당하지 않습니다.",
  },
];

export const DIFFICULTIES: {
  id: DifficultyId;
  label: string;
  description: string;
}[] = [
  {
    id: "intro",
    label: "입문",
    description: "해당 영역의 코드를 작성해 본 적이 있다면 바로 읽을 수 있습니다.",
  },
  {
    id: "core",
    label: "중급",
    description:
      "의존성 주입과 인터페이스 분리를 이해하고 있어야 설명이 자연스럽게 들립니다.",
  },
  {
    id: "advanced",
    label: "고급",
    description:
      "실패 모드와 트레이드오프를 함께 따져야 하는 주제입니다. 분산 환경의 일관성, 또는 브라우저의 성능 예산이 여기 해당합니다.",
  },
];

export const CONCERNS: Record<ConcernKind, { label: string; hint: string }> = {
  "code-structure": {
    label: "코드 구성 방식",
    hint: "코드를 어떤 단위로 나누고 어느 방향으로 의존하게 할지에 대한 선택입니다.",
  },
  deployment: {
    label: "배포 단위 구성 방식",
    hint: "무엇을 하나의 배포·실행 단위로 묶을지에 대한 선택입니다.",
  },
  interaction: {
    label: "상호작용 방식",
    hint: "구성 요소끼리 신호를 주고받는 방식에 대한 선택입니다.",
  },
  pattern: {
    label: "설계 패턴",
    hint: "특정 문제를 푸는 해법입니다. 시스템 전체의 스타일이 아닙니다.",
  },
  approach: {
    label: "설계 접근법",
    hint: "고정된 폴더 구조가 아니라, 문제를 바라보고 모델링하는 방법입니다.",
  },
};

export function categoriesOfDomain(domain: DomainId) {
  return CATEGORIES.filter((c) => c.domain === domain);
}
export function categoryOf(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)!;
}
export function difficultyOf(id: DifficultyId) {
  return DIFFICULTIES.find((d) => d.id === id)!;
}
