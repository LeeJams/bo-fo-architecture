import type { DiagramIcon } from "@/content/types";

type Part = [icon: DiagramIcon, label: string, detail?: string];
export type Sketch =
  | { kind: "flow" | "inward" | "outward" | "set" | "sum"; parts: [Part, Part, Part] }
  | { kind: "pair"; parts: [Part, Part] };

const flow = (a: Part, b: Part, c: Part): Sketch => ({ kind: "flow", parts: [a, b, c] });
const pair = (a: Part, b: Part): Sketch => ({ kind: "pair", parts: [a, b] });
const set = (a: Part, b: Part, c: Part): Sketch => ({ kind: "set", parts: [a, b, c] });

export const scenarios = {
  frontend: flow(["filter", "필터 변경"], ["list", "목록 갱신"], ["stat", "합계 표시"]),
  backend: flow(["order", "주문 접수"], ["stock", "재고 예약"], ["money", "결제 승인"]),
};

export const topics = ["설계와 경계", "요청과 데이터", "상태와 UI", "렌더링과 배포"] as const;
export type Topic = (typeof topics)[number];
interface Illustration {
  topic: Topic;
  sketch: Sketch;
  aliases?: string;
  compare?: string;
}
const [design, requests, state, render] = topics;

export const illustrations: Record<string, Illustration> = {
  domain: {
    topic: design,
    sketch: set(["order", "주문 접수"], ["money", "결제"], ["undo", "주문 취소"]),
    aliases: "업무 영역 DDD",
    compare: "domain-model",
  },
  "domain-model": {
    topic: design,
    sketch: {
      kind: "sum",
      parts: [
        ["order", "주문 정보"],
        ["rules", "확정 규칙"],
        ["model", "주문 모델"],
      ],
    },
    aliases: "DDD",
    compare: "domain",
  },
  entity: {
    topic: design,
    sketch: pair(["clock", "결제 대기", "ORD-1001"], ["check", "결제 완료", "ORD-1001"]),
    aliases: "식별자 ID 동일성",
    compare: "domain-model",
  },
  usecase: {
    topic: design,
    sketch: flow(["user", "구매자"], ["undo", "취소 요청"], ["check", "주문 취소"]),
    aliases: "유스 케이스 사용자 목표",
  },
  dependency: {
    topic: design,
    sketch: flow(["code", "주문 코드"], ["search", "타입 참조"], ["contract", "저장 계약"]),
    aliases: "의존 관계 import",
    compare: "dip",
  },
  dip: {
    topic: design,
    sketch: {
      kind: "inward",
      parts: [
        ["rules", "주문 정책"],
        ["contract", "저장 계약"],
        ["db", "DB 구현"],
      ],
    },
    aliases: "DIP 의존 역전 의존성 역전 원칙",
    compare: "dependency",
  },
  interface: {
    topic: design,
    sketch: pair(["save", "저장 약속", "save(order)"], ["search", "조회 약속", "findById(id)"]),
    aliases: "계약 추상화",
    compare: "port",
  },
  port: {
    topic: design,
    sketch: pair(["api", "입력 포트", "주문을 받는다"], ["repo", "출력 포트", "주문을 저장한다"]),
    aliases: "헥사고날 입력 출력",
    compare: "adapter",
  },
  adapter: {
    topic: design,
    sketch: flow(["web", "HTTP 요청"], ["sync", "형식 변환"], ["order", "주문 명령"]),
    aliases: "어댑터 어뎁터 헥사고날",
    compare: "port",
  },
  inbound: {
    topic: requests,
    sketch: flow(["client", "쇼핑몰"], ["api", "주문 API"], ["core", "앱 내부"]),
    aliases: "입력 요청",
    compare: "outbound",
  },
  outbound: {
    topic: requests,
    sketch: flow(["core", "앱 내부"], ["send", "발송 요청"], ["bell", "알림 서버"]),
    aliases: "출력 외부 호출",
    compare: "inbound",
  },
  module: {
    topic: design,
    sketch: pair(["port", "바깥에 공개", "주문 조회 API"], ["lock", "내부에 숨김", "저장 방식"]),
    aliases: "모듈 경계 캡슐화",
  },
  "bounded-context": {
    topic: design,
    sketch: pair(
      ["money", "판매팀의 주문", "고객 결제 건"],
      ["ship", "배송팀의 주문", "보낼 물품"],
    ),
    aliases: "DDD 경계 바운디드 콘텍스트",
    compare: "domain",
  },
  transaction: {
    topic: requests,
    sketch: pair(
      ["check", "둘 다 성공", "주문과 재고 확정"],
      ["undo", "하나라도 실패", "둘 다 원복"],
    ),
    aliases: "원자성 커밋 롤백 rollback",
    compare: "compensation",
  },
  idempotency: {
    topic: requests,
    sketch: flow(["tag", "같은 키"], ["sync", "세 번 요청"], ["order", "주문 한 건"]),
    aliases: "멱등 재시도 중복 요청",
  },
  event: {
    topic: requests,
    sketch: flow(["check", "주문 확정"], ["event", "확정 사실"], ["bell", "알림 발송"]),
    aliases: "발행 구독 pub sub",
    compare: "message",
  },
  message: {
    topic: requests,
    sketch: pair(["send", "명령", "결제해 주세요"], ["event", "이벤트", "결제됐습니다"]),
    aliases: "메세지 큐",
    compare: "event",
  },
  "sync-async": {
    topic: requests,
    sketch: pair(["clock", "동기", "결과까지 대기"], ["power", "비동기", "다음 작업 진행"]),
    aliases: "sync async",
  },
  "eventual-consistency": {
    topic: requests,
    sketch: flow(["db", "원본 갱신"], ["clock", "반영 지연"], ["sync", "사본 일치"]),
    aliases: "최종적 일관성 결과적 일관성",
  },
  compensation: {
    topic: requests,
    sketch: flow(["stock", "재고 예약"], ["bad", "결제 실패"], ["undo", "예약 해제"]),
    aliases: "보상 트랜잭션 사가 Saga",
    compare: "transaction",
  },
  orchestration: {
    topic: requests,
    sketch: {
      kind: "outward",
      parts: [
        ["stock", "재고 예약"],
        ["branch", "조율자"],
        ["money", "결제 승인"],
      ],
    },
    aliases: "사가 Saga 중앙 조정",
    compare: "choreography",
  },
  choreography: {
    topic: requests,
    sketch: flow(["order", "주문 생성"], ["money", "결제 완료"], ["ship", "배송 시작"]),
    aliases: "사가 Saga 이벤트 연쇄",
    compare: "orchestration",
  },
  outbox: {
    topic: requests,
    sketch: flow(
      ["db", "함께 저장", "주문과 이벤트"],
      ["worker", "기록 읽기"],
      ["send", "이벤트 발행"],
    ),
    aliases: "트랜잭셔널 아웃박스",
  },
  observability: {
    topic: requests,
    sketch: set(
      ["file", "로그", "무슨 일이"],
      ["stat", "지표", "얼마나 자주"],
      ["network", "추적", "어디에서"],
    ),
    aliases: "옵저버빌리티 tracing 모니터링",
  },
  cqrs: {
    topic: requests,
    sketch: pair(["edit", "쓰기 모델", "주문 확정"], ["table", "읽기 모델", "주문 목록"]),
    aliases: "명령 조회 책임 분리 커맨드 쿼리",
  },
  component: {
    topic: state,
    sketch: set(["filter", "주문 필터"], ["table", "주문 표"], ["tag", "상태 배지"]),
    aliases: "UI 조각",
  },
  props: {
    topic: state,
    sketch: flow(["table", "주문 표"], ["box", "주문 한 건"], ["list", "주문 행"]),
    aliases: "프롭스 프로퍼티 속성",
    compare: "ui-state",
  },
  "ui-state": {
    topic: state,
    sketch: flow(["focus", "대기 선택"], ["filter", "필터 변경"], ["list", "대기 목록"]),
    aliases: "클라이언트 상태 UI state 로컬 상태",
    compare: "server-state",
  },
  "single-source-of-truth": {
    topic: state,
    sketch: {
      kind: "outward",
      parts: [
        ["list", "주문 목록"],
        ["tag", "선택한 ID"],
        ["file", "상세 화면"],
      ],
    },
    aliases: "SSOT 단일 정보 원천 상태 끌어올리기",
  },
  staleness: {
    topic: state,
    sketch: flow(["cache", "사본 저장"], ["clock", "시간 경과"], ["search", "최신성 확인"]),
    aliases: "stale 캐시 만료 재검증 무효화",
    compare: "server-state",
  },
  hydration: {
    topic: render,
    sketch: {
      kind: "sum",
      parts: [
        ["file", "기존 HTML"],
        ["code", "JS 연결"],
        ["focus", "클릭 가능"],
      ],
    },
    aliases: "하이드레이트 수화",
    compare: "ssr",
  },
  bundle: {
    topic: render,
    sketch: flow(["folder", "소스 파일"], ["worker", "번들러"], ["package", "배포 묶음"]),
    aliases: "번들링 bundling",
    compare: "code-splitting",
  },
  "code-splitting": {
    topic: render,
    sketch: pair(
      ["download", "처음에 받기", "주문 목록 코드"],
      ["clock", "필요할 때 받기", "정산 화면 코드"],
    ),
    aliases: "코드 스플리팅 lazy loading 지연 로딩",
    compare: "bundle",
  },
  "declarative-ui": {
    topic: state,
    sketch: pair(
      ["clock", "주문 대기", "확정 버튼 표시"],
      ["check", "주문 확정", "확정 버튼 숨김"],
    ),
    aliases: "선언적 UI",
  },
  "reactivity-term": {
    topic: state,
    sketch: flow(["search", "검색어 변경"], ["list", "목록 계산"], ["stat", "합계 갱신"]),
    aliases: "반응형 computed signal",
  },
  "unidirectional-flow": {
    topic: state,
    sketch: flow(["event", "액션 전달"], ["cache", "상태 교체"], ["app", "화면 갱신"]),
    aliases: "Flux 리듀서 단방향 흐름",
  },
  "independent-deployability": {
    topic: render,
    sketch: set(
      ["order", "주문", "v1 유지"],
      ["money", "정산", "v2 배포"],
      ["ship", "배송", "v1 유지"],
    ),
    aliases: "독립적 배포 마이크로서비스",
  },
  "service-worker": {
    topic: render,
    sketch: flow(["client", "화면 요청"], ["worker", "서비스 워커"], ["cache", "캐시 확인"]),
    aliases: "SW 오프라인 PWA",
  },
  "layer-slice": {
    topic: design,
    sketch: pair(
      ["cache", "레이어", "화면 · 업무 · 저장"],
      ["folder", "슬라이스", "주문 · 배송 · 정산"],
    ),
    aliases: "레이어드 수직 슬라이스 FSD",
  },
  "render-boundary": {
    topic: render,
    sketch: pair(["server", "서버", "주문 목록 생성"], ["client", "브라우저", "버튼 동작 처리"]),
    aliases: "서버 컴포넌트 RSC use client",
  },
  "server-state": {
    topic: state,
    sketch: flow(["server", "서버 원본"], ["cache", "저장한 사본"], ["app", "주문 화면"]),
    aliases: "서버 데이터 서버상태",
    compare: "ui-state",
  },
  csr: {
    topic: render,
    sketch: flow(["client", "브라우저"], ["code", "JS 실행"], ["table", "표 생성"]),
    aliases: "SPA 클라이언트 사이드 렌더링 클라이언트 측 렌더링",
    compare: "ssr",
  },
  ssr: {
    topic: render,
    sketch: flow(["web", "페이지 요청"], ["server", "서버 렌더링"], ["file", "HTML 수신"]),
    aliases: "서버 사이드 렌더링 서버 측 렌더링",
    compare: "csr",
  },
  ssg: {
    topic: render,
    sketch: flow(["worker", "빌드"], ["file", "HTML 저장"], ["user", "방문자 수신"]),
    aliases: "정적 렌더링 정적 사이트 생성",
    compare: "isr",
  },
  isr: {
    topic: render,
    sketch: flow(["cache", "캐시 만료"], ["sync", "다시 생성"], ["file", "새 HTML"]),
    aliases: "증분 정적 렌더링",
    compare: "ssg",
  },
};
