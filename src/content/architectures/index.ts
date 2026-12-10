import type { Architecture, CategoryId, DomainId } from "../types";
import { layered } from "./layered";
import { hexagonal } from "./hexagonal";
import { clean } from "./clean";
import { onion } from "./onion";
import { verticalSlice } from "./vertical-slice";
import { ddd } from "./ddd";
import { modular } from "./modular";
import { monolith } from "./monolith";
import { modularMonolith } from "./modular-monolith";
import { microservices } from "./microservices";
import { soa } from "./soa";
import { serverless } from "./serverless";
import { microkernel } from "./microkernel";
import { requestResponse } from "./request-response";
import { eventDriven } from "./event-driven";
import { messageQueue } from "./message-queue";
import { pipeline } from "./pipeline";
import { cqrs } from "./cqrs";
import { eventSourcing } from "./event-sourcing";
import { saga } from "./saga";
import { bff } from "./bff";
import { apiGateway } from "./api-gateway";
import { threeTier } from "./three-tier";

// ── 프론트엔드 ───────────────────────────────────────────
import { componentBased } from "./component-based";
import { presentationalContainer } from "./presentational-container";
import { atomicDesign } from "./atomic-design";
import { liftingState } from "./lifting-state";
import { flux } from "./flux";
import { centralStore } from "./central-store";
import { serverState } from "./server-state";
import { reactivity } from "./reactivity";
import { csrSpa } from "./csr-spa";
import { ssr } from "./ssr";
import { staticRendering } from "./static-rendering";
import { incrementalRegeneration } from "./incremental-regeneration";
import { streamingSsr } from "./streaming-ssr";
import { serverComponents } from "./server-components";
import { islands } from "./islands";
import { progressiveEnhancement } from "./progressive-enhancement";
import { featureSliced } from "./feature-sliced";
import { serviceDi } from "./service-di";
import { monorepo } from "./monorepo";
import { microFrontends } from "./micro-frontends";
import { moduleFederation } from "./module-federation";
import { offlineFirst } from "./offline-first";

export const ARCHITECTURES: Architecture[] = [
  // A. 애플리케이션 내부 구조
  layered,
  hexagonal,
  clean,
  onion,
  verticalSlice,
  ddd,
  modular,
  // B. 시스템 구성 및 배포
  monolith,
  modularMonolith,
  microservices,
  soa,
  serverless,
  microkernel,
  // C. 통신 및 처리 방식
  requestResponse,
  eventDriven,
  messageQueue,
  pipeline,
  // D. 데이터 및 분산 처리 패턴
  cqrs,
  eventSourcing,
  saga,
  // E. API 및 시스템 경계
  bff,
  apiGateway,
  threeTier,

  // ── 프론트엔드 ─────────────────────────────────────────
  // A. 화면을 나누는 단위
  componentBased,
  presentationalContainer,
  atomicDesign,

  // B. 상태 관리
  liftingState,
  flux,
  centralStore,
  serverState,
  reactivity,

  // C. 렌더링과 전달 방식
  csrSpa,
  ssr,
  staticRendering,
  incrementalRegeneration,
  streamingSsr,
  serverComponents,
  islands,
  progressiveEnhancement,

  // D. 코드 조직
  featureSliced,
  serviceDi,
  monorepo,

  // E. 앱 경계와 전달
  microFrontends,
  moduleFederation,
  offlineFirst,
];

export const FRONTEND = ARCHITECTURES.filter((a) => a.domain === "frontend");
export const BACKEND = ARCHITECTURES.filter((a) => a.domain === "backend");

export function byDomain(domain: DomainId) {
  return domain === "frontend" ? FRONTEND : BACKEND;
}

export const BY_SLUG = new Map(ARCHITECTURES.map((a) => [a.slug, a]));

export function getArchitecture(slug: string) {
  return BY_SLUG.get(slug);
}

export function byCategory(id: CategoryId) {
  return ARCHITECTURES.filter((a) => a.category === id);
}

/** 상세 페이지 주소. 영역이 주소의 첫 칸입니다. */
export function hrefOf(a: { domain: DomainId; slug: string }) {
  return `/${a.domain}/${a.slug}`;
}

/**
 * slug 만 아는 곳(용어 사전, 비교, 학습 경로)에서 쓰는 주소 계산.
 * 없는 slug 면 홈으로 보냅니다 — 깨진 링크를 만들지 않기 위해서입니다.
 */
export function hrefForSlug(slug: string) {
  const a = BY_SLUG.get(slug);
  return a ? hrefOf(a) : "/";
}

export interface ArchitectureSummary {
  slug: string;
  title: string;
  englishTitle: string;
  domain: DomainId;
  category: CategoryId;
  difficulty: Architecture["difficulty"];
  concern: Architecture["concern"];
  oneLiner: string;
  solves: string;
  readingMinutes: number;
  haystack: string;
}

export const SUMMARIES: ArchitectureSummary[] = ARCHITECTURES.map((a) => ({
  slug: a.slug,
  title: a.title,
  englishTitle: a.englishTitle,
  domain: a.domain,
  category: a.category,
  difficulty: a.difficulty,
  concern: a.concern,
  oneLiner: a.oneLiner,
  solves: a.solves,
  readingMinutes: a.readingMinutes,
  // 검색은 제목뿐 아니라 "이 구조가 어떤 문제를 다루는지"로도 찾을 수 있어야
  // 합니다. 본문 전체를 싣지는 않고, 사람이 검색어로 떠올릴 만한 짧은 문장만
  // 모읍니다(핵심 정리, 적합/과한 상황, 오해, 변경 상황).
  haystack: [
    a.title,
    a.englishTitle,
    a.oneLiner,
    a.solves,
    a.coreIdea,
    ...a.components.map((c) => c.name),
    ...a.takeaways,
    ...a.fit.goodWhen.map((g) => g.case),
    ...a.fit.overkillWhen.map((o) => o.case),
    ...a.misconceptions.map((m) => m.claim),
    ...a.changes.map((c) => c.trigger),
    ...a.related.map((r) => r.relation),
  ]
    .join(" ")
    .toLowerCase(),
}));
