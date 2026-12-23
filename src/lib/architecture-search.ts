// 목록, 홈, 비교에서 같은 용어로 같은 아키텍처를 찾을 수 있게 합니다.
const aliases: Record<string, string> = {
  "static-rendering": "SSG 사전렌더링 정적사이트생성",
  "incremental-regeneration": "ISR",
  "feature-sliced": "FSD",
  "server-components": "RSC",
  "central-store": "redux zustand 전역상태 중앙스토어",
  "server-state": "tanstack react query 서버캐시",
  "service-di": "DI",
  "micro-frontends": "MFE 마이크로프론트",
  "event-driven": "EDA 이벤트드리븐",
  hexagonal: "ports adapters 포트 어댑터 육각형",
  "three-tier": "3tier n-tier 3티어",
  monolith: "모놀리스",
  "lifting-state": "로컬상태 지역상태",
  microservices: "MSA 마이크로서비스",
  serverless: "FaaS",
  "message-queue": "MQ 비동기처리",
  "event-sourcing": "이벤트저장",
  "request-response": "요청응답 타임아웃",
  microkernel: "플러그인",
  ssr: "서버사이드렌더링",
  "csr-spa": "클라이언트사이드렌더링 SPA",
  "module-federation": "모듈페더레이션",
  "presentational-container": "컨테이너 패턴",
};

export function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/[\s·.\-–_/()]/g, "");
}

type Searchable = { slug: string; title: string; englishTitle: string };

export function matchesName(item: Searchable, needle: string) {
  return [item.title, item.englishTitle, item.slug, aliases[item.slug] ?? ""].some((value) =>
    normalizeSearch(value).includes(needle),
  );
}
