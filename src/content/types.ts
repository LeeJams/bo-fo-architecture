/**
 * Content model for the site.
 *
 * Everything an architecture page renders is described here as data, so the
 * page component stays the same and only the content file changes.
 */

/** 가이드가 다루는 두 영역. */
export type DomainId = "frontend" | "backend";

export type BackendCategoryId =
  | "internal" // 애플리케이션 내부 구조
  | "system" // 시스템 구성 및 배포
  | "communication" // 통신 및 처리 방식
  | "data" // 데이터 및 분산 처리 패턴
  | "boundary"; // API 및 시스템 경계

export type FrontendCategoryId =
  | "ui-structure" // 화면을 나누는 단위
  | "state" // 상태 관리
  | "rendering" // 렌더링과 전달 방식
  | "code-organization" // 코드 조직
  | "frontend-boundary"; // 프론트엔드 시스템 경계

export type CategoryId = BackendCategoryId | FrontendCategoryId;

export type DifficultyId = "intro" | "core" | "advanced";

/** 분류가 다른 개념을 같은 줄에 세우지 않기 위한 "무엇에 관한 선택인가" 라벨. */
export type ConcernKind =
  | "code-structure" // 코드 구성 방식
  | "deployment" // 배포·실행 단위 구성 방식
  | "interaction" // 구성 요소 간 상호작용 방식
  | "pattern" // 특정 문제를 푸는 설계 패턴
  | "approach"; // 설계 접근법

/* ── 다이어그램 ───────────────────────────────────────────── */

export type NodeKind =
  | "inbound"
  | "core"
  | "domain"
  | "outbound"
  | "external"
  | "store";

export type DiagramIcon =
  | "api"
  | "app"
  | "bad"
  | "bell"
  | "book"
  | "box"
  | "branch"
  | "cache"
  | "check"
  | "client"
  | "clock"
  | "cloud"
  | "code"
  | "config"
  | "contract"
  | "core"
  | "db"
  | "download"
  | "edit"
  | "event"
  | "eye"
  | "file"
  | "filter"
  | "focus"
  | "folder"
  | "glue"
  | "image"
  | "list"
  | "lock"
  | "mobile"
  | "model"
  | "money"
  | "network"
  | "order"
  | "output"
  | "package"
  | "port"
  | "power"
  | "queue"
  | "registry"
  | "repo"
  | "router"
  | "rules"
  | "save"
  | "search"
  | "send"
  | "server"
  | "ship"
  | "stat"
  | "stock"
  | "sync"
  | "table"
  | "tag"
  | "test"
  | "tile"
  | "undo"
  | "user"
  | "view"
  | "web"
  | "wifi"
  | "worker";

export interface DiagramNode {
  icon: DiagramIcon;
  id: string;
  label: string;
  /** 구조도에 표시하는 짧은 이름. 상세 설명과 표에는 전체 이름을 유지한다. */
  shortLabel?: string;
  sublabel?: string;
  kind: NodeKind;
  col: number;
  row: number;
  colSpan?: number;
  /** 노드를 클릭했을 때 보여줄 설명. */
  detail: string;
}

export type EdgeKind = "runtime" | "dependency" | "data" | "async";

export interface DiagramEdge {
  from: string;
  to: string;
  kind: EdgeKind;
  label?: string;
}

export interface DiagramGroup {
  shortLabel: string;
  label: string;
  fromCol: number;
  toCol: number;
  fromRow: number;
  toRow: number;
  tone: NodeKind;
}

export interface DiagramModel {
  runtimeHeading: string;
  dependencyHeading: string;
  cols: number;
  rows: number;
  nodes: DiagramNode[];
  /** 요청이 실제로 흐르는 방향. */
  runtimeEdges: DiagramEdge[];
  /** 소스 코드가 컴파일 시점에 의존하는 방향. */
  dependencyEdges: DiagramEdge[];
  runtimeNote: string;
  dependencyNote: string;
  groups?: DiagramGroup[];
  /** 스크린리더·다이어그램 비표시 환경을 위한 텍스트 대안. */
  altText: string;
}

/* ── 요청 흐름 ────────────────────────────────────────────── */

export interface FlowStep {
  action: string;
  /** 이 단계에서 지나는 실행 경로. 요소 안에서 끝나는 단계는 빈 배열이다. */
  trace: [from: string, to: string][];
  id: string;
  title: string;
  actor: string;
  /** 이 단계에서 하는 일. */
  what: string;
  /** 데이터가 어디서 어디로, 어떤 형태로 이동하는가. */
  data: string;
  /** 관련 코드 위치. */
  codeLocation: string;
  /** 이 단계에서 실제로 터지는 문제. */
  failure: string;
  /** 다이어그램에서 하이라이트할 노드 id. */
  highlight?: string;
}

/* ── 구성 요소 ────────────────────────────────────────────── */

export interface ComponentSpec {
  name: string;
  role: string;
  /** 명시적으로 책임지지 않는 것. 경계가 흐려지는 걸 막는다. */
  notResponsibleFor: string[];
  connects: string;
  /** OMS 예제에서 맡는 역할. */
  inOms: string;
}

/* ── 디렉터리 ─────────────────────────────────────────────── */

export interface DirEntry {
  path: string;
  depth: number;
  kind: "dir" | "file";
  note?: string;
}

export interface DirectoryModel {
  tree: DirEntry[];
  /** 왜 이 폴더가 이 위치에 있는가. */
  rationale: { title: string; detail: string }[];
  alternatives: string;
  /** 폴더를 나눴다고 원칙이 지켜지는 것은 아니라는 경고. */
  caveat: string;
}

/* ── 코드 ─────────────────────────────────────────────────── */

export interface CodeFile {
  path: string;
  /** 여러 파일을 묶거나 제목과 트리의 경로가 다를 때 연결할 경로 목록. */
  treePaths?: string[];
  /** 한 예제에 여러 언어가 포함될 때 표시할 이름. */
  langLabel?: string;
  lang:
    | "java"
    | "javascript"
    | "typescript"
    | "jsx"
    | "vue"
    | "astro"
    | "yaml"
    | "jsonc"
    | "tsx"
    | "html"
    | "css"
    | "text"
    | "bash"
    | "json"
    | "sql";
  code: string;
  /** 이 코드가 하는 일. */
  does: string;
  /** 다른 파일과의 연결. */
  connects: string;
  /** 해당 아키텍처의 원칙이 드러나는 지점. */
  principle: string;
  /** 실제 서비스에서 보완해야 할 부분. */
  production: string;
  highlightLines?: number[];
  /**
   * 강조한 줄이 무엇인지 한 줄로 말해 줍니다.
   *
   * 색만으로는 "왜 여기가 칠해졌는지"를 알 수 없고, 색을 구분하지 못하는
   * 사람에게는 아무 정보도 전달되지 않습니다. highlightLines 가 있으면
   * 이 설명도 함께 두는 것을 원칙으로 합니다.
   */
  highlightNote?: string;
}

/**
 * 코드 탭 하나.
 *
 * 백엔드는 Java / JavaScript 두 벌로 같은 요구사항을 보여 주고, 프론트엔드는
 * React / Vue 처럼 그 주제를 가장 잘 드러내는 두 벌을 고릅니다. 그래서 언어를
 * 타입에 박지 않고 트랙 목록으로 둡니다.
 */
export interface CodeTrack {
  /** 탭 구분용 식별자. */
  id: string;
  /** 탭에 보이는 이름. */
  label: string;
  /** 어떤 버전을 기준으로 썼는지. */
  stack: string;
  files: CodeFile[];
}

export interface CodeWalkthrough {
  intro: string;
  /** 실행 방법과 파일 관계. */
  howToRun: string;
  /** 두 벌 이상. 첫 번째가 기본으로 열립니다. */
  tracks: CodeTrack[];
  /** 교육용으로 생략한 것. */
  omitted: string[];
}

/* ── 변경 시뮬레이션 ──────────────────────────────────────── */

export interface ChangeScenario {
  id: string;
  /** 좁은 화면에서도 각 시나리오를 구별할 수 있는 짧은 제목. */
  label: string;
  trigger: string;
  before: string;
  impactPoint: string;
  touched: { path: string; why: string }[];
  untouched: { path: string; why: string }[];
  /** 실제로는 함께 바뀔 수 있는 부분과 그 가정. */
  caveat: string;
  /** 변경 비용이 줄어드는 조건. */
  condition: string;
  /** 다른 구조와 비교했을 때의 차이. */
  versus: string;
}

/* ── 장단점 · 적합성 ──────────────────────────────────────── */

export interface Tradeoff {
  claim: string;
  /** 원인과 결과를 연결한 설명. */
  because: string;
  /** 이 효과가 사라지는 조건. */
  unless?: string;
}

export interface FitGuide {
  goodWhen: { case: string; why: string }[];
  overkillWhen: { case: string; why: string }[];
  teamNeeds: string;
  smallProjectCost: string;
}

/* ── 오해 · 퀴즈 · 출처 ───────────────────────────────────── */

export interface Misconception {
  claim: string;
  verdict: "아니요" | "부분적으로 맞습니다" | "조건부";
  explanation: string;
}

export interface QuizItem {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  /** 해설에서 본문으로 돌아갈 앵커. */
  sectionAnchor: string;
  sectionLabel: string;
}

export interface Source {
  title: string;
  author: string;
  url: string;
  /** 이 페이지의 어떤 내용을 이해하는 데 도움이 되는가. */
  helpsWith: string;
  /** 원문 링크 확인일 (ISO). */
  checkedOn: string;
  kind:
    | "원문"
    | "공식 문서"
    | "서적 공개 자료"
    | "기술 문서"
    | "기업 엔지니어링 문서"
    | "기술 블로그"
    | "참고 자료";
}

/* ── 페이지 ───────────────────────────────────────────────── */

export interface Architecture {
  slug: string;
  title: string;
  englishTitle: string;
  domain: DomainId;
  category: CategoryId;
  difficulty: DifficultyId;
  concern: ConcernKind;
  readingMinutes: number;

  /** 6-1 한눈에 이해하기 */
  oneLiner: string;
  solves: string;
  coreIdea: string;
  /** 분류가 다른 개념과 혼동되지 않도록 하는 한 문장. */
  classificationNote: string;
  combinesWith: { slug: string; note: string }[];

  /** 6-2 왜 필요한가 */
  why: {
    scenario: string;
    badCode?: { lang: CodeFile["lang"]; code: string; caption: string };
    painPoints: { title: string; detail: string }[];
    resolution: string;
  };

  /** 6-3 핵심 구성 요소 */
  components: ComponentSpec[];

  /** 6-4 전체 구조와 요청 흐름 */
  diagram: DiagramModel;
  flow: FlowStep[];

  /** 6-5 디렉터리 구조 */
  directory: DirectoryModel;

  /** 6-6 코드 */
  code: CodeWalkthrough;

  /** 6-7 변경 시뮬레이션 */
  changes: ChangeScenario[];

  /** 6-8 장단점 */
  pros: Tradeoff[];
  cons: Tradeoff[];

  /** 6-9 적합 / 과함 */
  fit: FitGuide;

  /** 6-10 오해 */
  misconceptions: Misconception[];

  /** 6-11 관련 아키텍처 */
  related: { slug: string; relation: string }[];

  /** 6-12 핵심 정리 · 퀴즈 */
  takeaways: string[];
  quiz: QuizItem[];

  /** 출처 */
  sources: Source[];
}
