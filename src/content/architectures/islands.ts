import type { Architecture } from "../types";

export const islands: Architecture = {
  slug: "islands",
  title: "아일랜드 아키텍처",
  englishTitle: "Islands Architecture",
  domain: "frontend",
  category: "rendering",
  difficulty: "core",
  concern: "deployment",
  readingMinutes: 17,

  oneLiner:
    "페이지에서 상호작용이 필요한 부분을 독립된 영역으로 나누고, 각 영역에 필요한 자바스크립트만 선택적으로 실행합니다.",
  solves:
    "화면의 대부분이 읽기용인데도 페이지 전체를 하나의 앱으로 다루느라, 움직이지 않는 부분까지 JavaScript 를 받고 하이드레이션하게 되는 상황을 해결합니다.",
  coreIdea:
    "기본값을 뒤집습니다. '전부 동작하는 앱'에서 시작해 최적화하는 대신, '전부 정적인 문서'에서 시작해 필요한 곳에만 동작을 들여옵니다.",
  classificationNote:
    "서버 컴포넌트와 목적이 겹치지만 나누는 방법이 다릅니다. 서버 컴포넌트는 컴포넌트 트리 안에서 선을 긋고, 아일랜드는 페이지 위의 독립된 영역을 지정합니다. 그래서 아일랜드는 서로 다른 프레임워크로 만들어질 수도 있습니다.",
  combinesWith: [
    {
      slug: "static-rendering",
      note: "바탕. 미리 만들어 둔 HTML 위에 섬을 얹는 구성이 가장 자연스럽습니다.",
    },
    {
      slug: "progressive-enhancement",
      note: "같은 방향. 동작 없이도 쓸 수 있는 HTML 에서 출발한다는 생각이 같습니다.",
    },
    {
      slug: "server-components",
      note: "비교. 같은 문제를 트리 안의 선으로 푸는 방식입니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 서비스의 공개 도움말 화면입니다. 화면에 있는 것은 제목, 본문 열두 문단, 목차, 그리고 세 가지 — 검색 상자, 코드 복사 버튼, 피드백 위젯 — 입니다. 움직이는 것은 그 세 가지뿐인데 묶음은 210KB 이고, 느린 기기에서는 받아서 실행하는 데 1.8초가 걸립니다. 그동안 글은 이미 다 보이는데 검색 상자에 타이핑하면 글자가 늦게 나타납니다. 그리고 피드백 위젯 하나가 오류를 내면 전체 하이드레이션이 멈춰 검색과 복사 버튼까지 함께 죽습니다.",
    badCode: {
      lang: "javascript",
      caption:
        "움직이지 않는 열두 문단까지 하나의 앱 안에 있습니다. 전부 함께 살고 함께 죽습니다.",
      code: `// main.js — 브라우저가 받는 진입점
import { createRoot } from 'react-dom/client';
import { App } from './App';

// 페이지 전체를 하나의 앱으로 다룹니다.
createRoot(document.getElementById('root')).render(<App />);

// App 안에 들어 있는 것:
//   <Header />        ← 움직이지 않음
//   <TableOfContents />← 움직이지 않음
//   <Article />       ← 움직이지 않음 (문단 12개)
//   <SearchBox />     ← 움직임
//   <CopyButton />    ← 움직임
//   <FeedbackWidget />← 움직임
//   <Footer />        ← 움직이지 않음
//
// 묶음 210KB, 하이드레이션 1.8초.
// 그 1.8초 동안 움직이는 세 가지도 반응하지 않습니다.
//
// 그리고 FeedbackWidget 이 오류를 던지면
// 같은 트리 안에 있는 SearchBox 와 CopyButton 도
// 함께 죽습니다. 서로 아무 관계가 없는데도.`,
    },
    painPoints: [
      {
        title: "움직이지 않는 부분까지 하이드레이션합니다",
        detail:
          "리액트는 트리 전체를 돌며 이미 있는 DOM 과 맞춰 봅니다. 문단 열두 개도 그 대상이고, 그 비용은 화면 크기에 비례합니다.",
      },
      {
        title: "하나가 망가지면 전부 멈춥니다",
        detail:
          "같은 트리 안에 있으면 한 컴포넌트의 오류가 하이드레이션 전체를 중단시킵니다. 서로 아무 관계가 없는 기능들이 함께 죽습니다.",
      },
      {
        title: "가장 느린 것이 전부를 기다리게 합니다",
        detail:
          "무거운 위젯 하나가 묶음에 들어 있으면, 가벼운 복사 버튼도 그 묶음을 다 받아야 동작합니다.",
      },
      {
        title: "쓸 수 있을 때까지의 시간이 화면 크기에 비례합니다",
        detail:
          "내용이 길어질수록 하이드레이션도 길어집니다. 글을 더 쓰는 일이 상호작용을 늦추는 결과가 됩니다.",
      },
    ],
    resolution:
      "Jason Miller 가 2020년 8월에 쓴 글은 이 생각을 서버에서 HTML 페이지를 그리고 매우 동적인 영역 주위에 자리 표시나 슬롯을 끼워 넣는 것이라고 설명하며, 그 영역들이 서버에서 그려진 초기 HTML 을 재사용하면서 작고 자기 완결적인 위젯으로 하이드레이션된다고 적습니다. 핵심은 그 결과입니다 — 글은 페이지의 개별 영역이 다른 아무것도 먼저 로드되지 않아도 상호작용 가능해진다고 밝히고, 페이지의 각 부분이 고립된 단위이며 한 단위의 성능 문제가 다른 단위에 영향을 주지 않는다고 적습니다.",
  },

  components: [
    {
      name: "정적 HTML 문서",
      role:
        "페이지의 대부분입니다. 동작이 붙지 않으며, 그 자체로 완결되어 있습니다.",
      notResponsibleFor: [
        "상호작용 — 필요하면 섬으로 분리합니다",
      ],
      connects:
        "서버나 빌드가 만듭니다. 섬이 들어갈 자리에 자리 표시를 둡니다.",
      inOms:
        "도움말 본문 열두 문단, 목차, 머리말, 꼬리말이 여기 해당합니다.",
    },
    {
      name: "섬 (Island)",
      role:
        "독립적으로 동작하는 영역입니다. 자기 코드와 자기 상태를 갖습니다.",
      notResponsibleFor: [
        "다른 섬의 상태를 직접 다루는 일",
      ],
      connects:
        "자리 표시 안에서 혼자 시작합니다. 서버가 그린 초기 HTML 을 재사용합니다.",
      inOms:
        "검색 상자, 코드 복사 버튼, 피드백 위젯 — 세 개의 섬입니다.",
    },
    {
      name: "자리 표시 (Placeholder)",
      role:
        "섬이 들어갈 영역을 HTML 안에 표시합니다. 처음에는 서버가 그린 내용이 들어 있습니다.",
      notResponsibleFor: [],
      connects:
        "섬의 초기 상태를 담고 있어서, 동작이 붙기 전에도 보이고 읽힙니다.",
      inOms:
        "검색 상자 자리에 평범한 form 이 먼저 들어 있습니다.",
    },
    {
      name: "로딩 전략",
      role:
        "각 섬이 '언제' 시작할지를 정합니다. 즉시·유휴 시점·화면에 보일 때 등으로 나뉩니다.",
      notResponsibleFor: [],
      connects:
        "섬마다 따로 지정합니다. Astro 문서는 client:idle 이 브라우저가 유휴 상태가 될 때, client:visible 이 뷰포트에 들어올 때 불러오도록 지시한다고 설명합니다.",
      inOms:
        "피드백 위젯은 화면 아래에 있으므로 보일 때만 불러옵니다.",
    },
    {
      name: "섬 사이의 격리",
      role:
        "한 섬의 실패나 지연이 다른 섬에 전파되지 않도록 합니다. 이 방식의 핵심 성질입니다.",
      notResponsibleFor: [],
      connects:
        "각 섬이 자기 진입점을 갖습니다. Astro 문서는 섬이 페이지 위의 다른 섬들과 고립되어 실행된다고 적습니다.",
      inOms:
        "피드백 위젯이 오류를 내도 검색과 복사 버튼은 그대로 동작합니다.",
    },
  ],

  diagram: {
    runtimeHeading: "정적 문서 안에서 조작이 필요한 구역만 따로 실행합니다.",
    dependencyHeading: "각 섬이 정적 문서에 기대며 문서는 JS 없이도 읽힙니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "file",
        id: "html",
        label: "정적 HTML",
        sublabel: "페이지의 대부분 · JS 없음",
        kind: "domain",
        col: 0,
        row: 0,
        colSpan: 4,
        detail:
          "이것이 기본값입니다. Astro 문서는 기본적으로 모든 UI 컴포넌트를 HTML 과 CSS 로만 그리고 클라이언트 측 JavaScript 를 자동으로 걷어 낸다고 설명합니다.",
      },
      {
        icon: "focus",
        id: "island-a",
        label: "섬 A",
        sublabel: "검색 · 즉시",
        kind: "core",
        col: 0,
        row: 1,
        detail:
          "사용자가 바로 쓸 가능성이 높으므로 즉시 시작합니다. 자기 코드만 받습니다.",
      },
      {
        icon: "tile",
        id: "island-b",
        label: "섬 B",
        sublabel: "복사 버튼 · 유휴 시점",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "급하지 않으므로 브라우저가 한가해질 때 시작합니다. 섬마다 따로 정할 수 있다는 점이 중요합니다.",
      },
      {
        icon: "tile",
        id: "island-c",
        label: "섬 C",
        sublabel: "피드백 · 보일 때",
        kind: "core",
        col: 2,
        row: 1,
        detail:
          "화면 아래에 있어 안 볼 수도 있습니다. 그러면 그 코드는 영영 내려오지 않습니다.",
      },
      {
        icon: "check",
        id: "isolated",
        label: "서로 독립",
        shortLabel: "독립 실행",
        sublabel: "실패도 지연도 전파되지 않음",
        kind: "store",
        col: 3,
        row: 1,
        detail:
          "원문은 페이지의 각 부분이 고립된 단위이며 한 단위의 성능 문제가 다른 단위에 영향을 주지 않는다고 적습니다.",
      },
      {
        icon: "package",
        id: "bundle-a",
        label: "묶음 A",
        sublabel: "검색만",
        kind: "inbound",
        col: 0,
        row: 2,
        detail:
          "섬마다 자기 코드만 받습니다. 가장 무거운 섬이 가벼운 섬을 붙잡지 않습니다.",
      },
      {
        icon: "package",
        id: "bundle-b",
        label: "묶음 B",
        sublabel: "복사만",
        kind: "inbound",
        col: 1,
        row: 2,
        detail:
          "작은 섬은 작은 코드만 받습니다. 전체 묶음이라는 개념이 없어집니다.",
      },
      {
        icon: "package",
        id: "bundle-c",
        label: "묶음 C",
        sublabel: "안 보면 안 받음",
        kind: "inbound",
        col: 2,
        row: 2,
        detail:
          "로딩 전략이 전송량을 직접 줄입니다. 쓰지 않은 기능의 코드는 아예 내려오지 않습니다.",
      },
      {
        shortLabel: "섬 사이 상태 공유",
        icon: "bad",
        id: "cost",
        label: "대가",
        sublabel: "섬 사이 공유 상태 · 설계 선행 · 도구 선택지 적음",
        kind: "external",
        col: 3,
        row: 2,
        detail:
          "독립이라는 성질의 뒷면입니다. 원문도 이 모델을 택하려면 더 많은 사전 설계가 필요하다고 적고, 앱을 독립 배포 가능한 위젯으로 쪼개기 위한 바로 쓸 수 있는 선택지가 매우 적다고 지적합니다.",
      },
      {
        icon: "book",
        id: "note",
        label: "기본값이 뒤집혔습니다",
        shortLabel: "문서 중심의 설계",
        sublabel: "'앱에서 덜어 내기'가 아니라 '문서에 더하기'",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "이것이 이 방식의 본질입니다. 어디에 JavaScript 를 넣을지 매번 결정하게 되므로, 아무도 결정하지 않으면 아무 코드도 내려가지 않습니다.",
      },
    ],
    runtimeEdges: [
      { from: "html", to: "island-a", kind: "runtime", label: "자리 표시" },
      { from: "html", to: "island-b", kind: "runtime", label: "자리 표시" },
      { from: "html", to: "island-c", kind: "runtime", label: "자리 표시" },
      { from: "island-a", to: "bundle-a", kind: "async", label: "즉시" },
      { from: "island-b", to: "bundle-b", kind: "async", label: "유휴 시" },
      { from: "island-c", to: "bundle-c", kind: "async", label: "보일 때" },
      { from: "island-a", to: "isolated", kind: "dependency" },
      { from: "island-c", to: "isolated", kind: "dependency" },
    ],
    dependencyEdges: [
      { from: "island-a", to: "html", kind: "dependency" },
      { from: "island-b", to: "html", kind: "dependency" },
      { from: "island-c", to: "html", kind: "dependency" },
    ],
    runtimeNote:
      "맨 윗줄의 정적 HTML 이 먼저 전부 도착하고, 그 위에 세 섬이 각각 다른 시점에 시작합니다. 섬 사이에 화살표가 없다는 점이 핵심입니다 — 서로를 기다리지도, 서로에게 영향을 주지도 않습니다. 그래서 피드백 위젯이 오류를 내도 검색은 그대로 동작하고, 화면 아래의 섬은 사용자가 거기까지 내려오지 않으면 코드조차 받지 않습니다.",
    dependencyNote:
      "모든 섬이 정적 HTML 에 의존하지만 그 반대는 없습니다. 이 한 방향이 이 방식의 안전성을 만듭니다 — JavaScript 가 전혀 실행되지 않아도 문서는 그대로 읽히고, 섬이 들어갈 자리에는 서버가 그린 내용이 이미 있습니다. 거꾸로 섬끼리 의존하기 시작하면 그 독립성이 깨지고, 그 순간 이 방식의 이점 대부분이 사라집니다.",
    groups: [
      {
        shortLabel: "독립 실행",
        label: "각자 따로 시작하고 따로 실패합니다",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 2,
        tone: "core",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄 전체가 자바스크립트 없는 정적 HTML 입니다. 둘째 줄에는 검색(즉시), 복사 버튼(유휴 시점), 피드백(보일 때)이라는 세 섬과 '서로 독립'이 있습니다. 셋째 줄에는 각 섬이 받는 별도의 묶음과, 공유 상태·사전 설계·도구 선택지라는 대가가 있습니다. 맨 아랫줄은 기본값이 뒤집혔다는 설명이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "정적 HTML 수신",
      trace: [],
      id: "serve",
      title: "완성된 HTML 이 도착합니다",
      actor: "서버 또는 빌드",
      what: "페이지 전체가 HTML 로 그려져 있습니다. 섬이 들어갈 자리에도 서버가 그린 내용이 있습니다.",
      data: "완전한 문서.",
      codeLocation: "빌드 출력 또는 서버 응답",
      failure:
        "섬 자리를 빈 div 로 두면 이 방식의 이점이 절반 사라집니다. 동작이 붙기 전까지 그 자리가 비어 보이고, 검색 엔진도 읽지 못합니다.",
      highlight: "html",
    },
    {
      action: "JS 없이 본문 읽기",
      trace: [],
      id: "readable",
      title: "JavaScript 없이도 읽힙니다",
      actor: "브라우저",
      what: "본문과 목차는 이 시점에 이미 완전합니다. 기다릴 것이 없습니다.",
      data: "렌더링된 문서.",
      codeLocation: "브라우저 내부",
      failure:
        "내용의 일부를 섬 안에 넣어 두면 그 부분은 이 혜택을 받지 못합니다. 무엇이 섬이어야 하는지의 기준이 여기서 갈립니다.",
      highlight: "html",
    },
    {
      action: "A는 바로 실행",
      trace: [["html", "island-a"], ["island-a", "bundle-a"]],
      id: "boot",
      title: "섬이 각자 시작합니다",
      actor: "섬",
      what: "지정된 전략에 따라 자기 코드를 받아 자기 자리에서 시작합니다.",
      data: "섬 하나의 묶음.",
      codeLocation: "섬마다의 진입점",
      failure:
        "섬이 너무 많아지면 요청과 진입점도 그만큼 늘어납니다. 작은 섬 서른 개가 큰 섬 세 개보다 비쌀 수 있습니다.",
      highlight: "island-a",
    },
    {
      action: "B는 유휴 시에, C는 보일 때 시작",
      trace: [["island-b", "bundle-b"], ["island-c", "bundle-c"]],
      id: "strategy",
      title: "언제 시작할지는 섬마다 다릅니다",
      actor: "로딩 전략",
      what: "Astro 문서는 client:idle 이 브라우저가 유휴 상태가 될 때, client:visible 이 뷰포트에 들어올 때 불러오도록 지시한다고 설명합니다.",
      data: "전략 선언.",
      codeLocation: "섬을 쓰는 자리",
      failure:
        "사용자가 바로 쓸 것을 늦게 불러오면 눌러도 반응하지 않습니다. 전략은 성능 설정이 아니라 사용 흐름에 대한 판단입니다.",
      highlight: "island-c",
    },
    {
      action: "한 섬이 멈춰도 나머지는 동작",
      trace: [["island-a", "isolated"], ["island-c", "isolated"]],
      id: "isolate",
      title: "하나가 실패해도 나머지는 삽니다",
      actor: "격리",
      what: "섬마다 별도의 진입점이므로 오류가 전파되지 않습니다.",
      data: "독립된 실행 단위.",
      codeLocation: "구조 자체",
      failure:
        "섬끼리 전역 상태나 직접 참조로 묶이면 이 성질이 깨집니다. 독립은 저절로 유지되지 않습니다.",
      highlight: "isolated",
    },
    {
      action: "섬 사이의 상태 공유 검토",
      trace: [],
      id: "share",
      title: "섬 사이에 상태를 나눠야 할 때",
      actor: "개발자",
      what: "구조상 분리되어 있으므로 평범한 방법으로는 공유되지 않습니다. 별도의 수단이 필요합니다.",
      data: "공유 저장소나 이벤트.",
      codeLocation: "섬 바깥의 공용 모듈",
      failure:
        "이것이 이 방식의 가장 큰 제약입니다. 섬이 늘고 서로 알아야 할 것이 늘수록 비용이 커지며, 어느 지점부터는 하나의 앱으로 만드는 편이 나아집니다.",
      highlight: "cost",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      { path: "pages", depth: 1, kind: "dir", note: "정적 HTML 을 만드는 쪽." },
      { path: "guides/[slug].astro", depth: 2, kind: "file" },
      {
        path: "components/static",
        depth: 1,
        kind: "dir",
        note: "JavaScript 가 내려가지 않습니다.",
      },
      { path: "Article.astro", depth: 2, kind: "file" },
      { path: "TableOfContents.astro", depth: 2, kind: "file" },
      {
        path: "components/islands",
        depth: 1,
        kind: "dir",
        note: "섬. 각각이 독립된 단위입니다.",
      },
      { path: "SearchBox.jsx", depth: 2, kind: "file" },
      { path: "CopyButton.jsx", depth: 2, kind: "file" },
      { path: "FeedbackWidget.jsx", depth: 2, kind: "file" },
      {
        path: "lib/island-bus.ts",
        depth: 1,
        kind: "file",
        note: "섬 사이 소통이 필요할 때만.",
      },
    ],
    rationale: [
      {
        title: "섬을 별도 폴더로 모은 이유",
        detail:
          "이 폴더의 파일 개수가 곧 브라우저로 내려가는 코드의 가짓수입니다. 한곳에 모아 두면 '섬이 늘고 있다'는 사실이 눈에 보이고, 새 섬을 추가할 때 정말 필요한지 한 번 더 묻게 됩니다. 흩어져 있으면 아무도 전체를 보지 못합니다.",
      },
      {
        title: "정적 컴포넌트를 다른 폴더에 둔 이유",
        detail:
          "두 종류는 쓸 수 있는 것이 다릅니다. 정적 쪽은 상태도 이벤트도 쓸 수 없고, 그 대신 아무 비용도 들지 않습니다. 폴더가 갈려 있으면 어느 쪽에 새 컴포넌트를 둘지가 명시적인 결정이 되고, 그 결정이 곧 성능 판단입니다.",
      },
      {
        title: "섬 사이 소통 수단을 따로 둔 이유",
        detail:
          "섬은 기본적으로 서로를 모릅니다. 소통이 필요해지는 순간이 이 방식의 한계에 다가가는 신호이므로, 그 수단을 파일 하나로 모아 두면 '지금 몇 개의 섬이 서로 알아야 하는가'가 드러납니다. 그 수가 늘면 구조를 다시 생각할 때입니다.",
      },
    ],
    alternatives:
      "섬을 폴더가 아니라 파일 확장자나 이름 규칙으로 구분하는 구성도 있습니다. 어느 쪽이든 목적은 같습니다 — 어떤 컴포넌트가 브라우저로 내려가는지를 읽는 사람이 세지 않고도 알 수 있게 하는 것입니다. 구분이 없으면 섬이 조금씩 늘다가, 결국 페이지 전체가 섬으로 덮입니다.",
    caveat:
      "폴더 구조로는 가장 중요한 질문에 답할 수 없습니다 — '이것이 정말 섬이어야 하는가'입니다. 상호작용처럼 보이지만 링크나 form 으로 충분한 것들이 많고, 그런 것을 섬으로 만들면 공짜로 얻을 수 있던 동작에 비용을 치르게 됩니다. 이 판단은 구조가 아니라 매번의 검토로만 지켜집니다.",
  },

  code: {
    intro:
      "도움말 화면을 정적 문서와 세 개의 섬으로 나눕니다. 첫 번째 탭은 프레임워크 없이 브라우저 API 만으로 섬을 구현해, 이 방식이 특별한 기술이 아니라 '진입점을 여러 개 두는 일'이라는 것을 보여 줍니다. 두 번째 탭은 전용 프레임워크에서의 모습과 로딩 전략을 다룹니다.",
    howToRun:
      "첫 번째 탭은 정적 파일 서버만 있으면 돌아갑니다. 브라우저에서 JavaScript 를 끄고 열어 보면 본문과 목차는 그대로 읽히고 검색 form 도 제출되는 것을 확인할 수 있습니다. 켜고 열면 섬들이 각자 시작하며, 개발자 도구의 네트워크 탭에서 화면 아래 섬의 코드가 스크롤해야 내려오는 것을 볼 수 있습니다.",
    tracks: [
      {
        id: "plain",
        label: "브라우저 API 만으로",
        stack: "표준 HTML · JavaScript (모듈) · 외부 의존 없음",
        files: [
          {
            path: "guides/webhook.html (빌드 결과)",
            lang: "html",
            highlightLines: [20, 21, 22, 23, 24, 25],
            highlightNote:
              "섬 자리에 이미 동작하는 HTML 이 들어 있다는 점입니다. 빈 div 를 두는 것과 이것의 차이가 이 방식의 절반입니다.",
            code: `<!DOCTYPE html>
<html lang="ko">
<head><meta charset="utf-8" /><title>웹훅 연동 가이드</title></head>
<body>
  <nav><!-- 목차: 정적 --></nav>

  <article>
    <h1>웹훅 연동 가이드</h1>
    <p>주문 상태가 바뀔 때마다…</p>
    <!-- 문단 12개, 전부 정적. JavaScript 와 무관합니다. -->
  </article>

  <!-- 섬 자리입니다. 빈 div 가 아니라
       이미 "동작하는" HTML 이 들어 있습니다.
       JavaScript 가 전혀 실행되지 않아도
       이 form 은 제출되고 검색 결과 페이지로 갑니다.
       섬은 이것을 "대체"하는 것이 아니라
       "더 낫게" 만듭니다 — 입력하는 동안
       결과를 보여 주는 식으로. -->
  <div data-island="search" data-src="/islands/search.js">
    <form action="/guides/search" method="get">
      <label for="q">가이드 검색</label>
      <input id="q" name="q" type="search" />
      <button type="submit">검색</button>
    </form>
  </div>

  <div data-island="feedback"
       data-src="/islands/feedback.js"
       data-when="visible">
    <noscript>피드백은 <a href="/feedback">이 페이지</a>에서 보내 주세요.</noscript>
  </div>

  <script type="module" src="/islands/boot.js"></script>
</body>
</html>`,
            does:
              "정적 본문과 두 섬의 자리를 담습니다. 섬 자리에는 동작하는 기본 HTML 이 들어 있습니다.",
            connects:
              "data-src 가 각 섬의 코드 위치를, data-when 이 시작 시점을 가리킵니다. 작은 부트 스크립트가 이것들을 읽습니다.",
            principle:
              "정적 문서가 기본이고 섬이 추가입니다. 원문도 서버에서 HTML 을 그리고 동적인 영역 주위에 자리 표시나 슬롯을 끼워 넣는 것으로 이 모델을 설명합니다.",
            production:
              "자리 표시 안의 기본 HTML 이 실제로 동작하는지 확인해야 합니다. 보기만 그럴듯한 껍데기를 넣어 두면 JavaScript 가 실패했을 때 눌리지 않는 버튼만 남습니다. 또 섬의 코드 주소를 HTML 에 직접 적었는데, 실제로는 캐시를 위해 파일 이름에 해시를 넣고 빌드가 그 값을 채우게 합니다.",
          },
          {
            path: "islands/boot.js",
            lang: "javascript",
            highlightLines: [7, 12, 13, 26, 27, 29, 30],
            highlightNote:
              "섬마다 따로 시작한다는 점과, 한 섬의 실패가 다른 섬에 닿지 않는다는 점입니다. 이 두 가지가 격리의 실체입니다.",
            code: `// 이 파일이 유일한 공통 코드입니다. 1KB 남짓.
// 페이지 전체를 책임지지 않고,
// 섬들을 "각자" 시작시키기만 합니다.

const islands = document.querySelectorAll('[data-island]');

for (const el of islands) {
  // 섬마다 독립적으로 시작합니다.
  // 한 섬이 실패해도 다른 섬에 닿지 않습니다 —
  // 원문이 적은 대로, 페이지의 각 부분이 고립된 단위이고
  // 한 단위의 성능 문제가 다른 단위에 영향을 주지 않습니다.
  start(el).catch((err) => {
    console.error(\`[island:\${el.dataset.island}] 시작 실패\`, err);
    // 이 섬만 기본 HTML 상태로 남습니다.
    // form 은 여전히 제출되고, 링크는 여전히 동작합니다.
  });
}

async function start(el) {
  const when = el.dataset.when ?? 'immediate';

  // "언제 시작할지"를 섬마다 다르게 둡니다.
  // 화면 아래의 섬은 사용자가 거기까지 내려오지 않으면
  // 코드조차 내려받지 않습니다 —
  // 전송량이 "화면 크기"가 아니라 "실제 사용"에 비례합니다.
  if (when === 'visible') await whenVisible(el);
  if (when === 'idle') await whenIdle();

  const mod = await import(el.dataset.src);
  mod.mount(el);
}

function whenVisible(el) {
  return new Promise((resolve) => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      resolve();
    });
    io.observe(el);
  });
}

const whenIdle = () =>
  new Promise((resolve) =>
    'requestIdleCallback' in window
      ? requestIdleCallback(resolve)
      : setTimeout(resolve, 200)
  );`,
            does:
              "페이지에서 섬 자리를 찾아, 각자의 시점에 각자의 코드를 불러 시작시킵니다.",
            connects:
              "HTML 의 data 속성을 읽고, 동적 import 로 섬의 코드를 가져옵니다.",
            principle:
              "공통 코드는 섬을 시작시키는 일만 합니다. 페이지 전체를 관리하는 주체가 없다는 것이 이 구조의 핵심입니다.",
            production:
              "섬이 아주 많아지면 요청 수가 늘어 오히려 느려질 수 있습니다. 또 IntersectionObserver 를 지원하지 않는 환경에 대한 대비와, 같은 섬이 여러 번 시작되지 않게 막는 처리가 필요합니다. 오류를 콘솔에만 남기면 운영에서 알 수 없으므로 수집하는 경로도 있어야 합니다.",
          },
        ],
      },
      {
        id: "astro",
        label: "전용 프레임워크에서",
        stack: "Astro · React 컴포넌트를 섬으로 · JavaScript (JSX)",
        files: [
          {
            path: "src/pages/guides/[slug].astro",
            lang: "astro",
            highlightLines: [12, 20, 22, 25, 29],
            highlightNote:
              "같은 컴포넌트라도 지시어가 붙은 것만 브라우저로 내려간다는 점입니다. 지시어가 곧 '이것은 섬이다'라는 선언입니다.",
            code: `---
import Article from "../../components/static/Article.astro";
import TableOfContents from "../../components/static/TableOfContents.astro";
import SearchBox from "../../components/islands/SearchBox.jsx";
import CopyButton from "../../components/islands/CopyButton.jsx";
import FeedbackWidget from "../../components/islands/FeedbackWidget.jsx";

const { slug } = Astro.params;
const guide = await loadGuide(slug);
---

<TableOfContents headings={guide.headings} />

<!-- 지시어가 없으면 섬이 아닙니다.
     Astro 문서는 기본적으로 모든 UI 컴포넌트를
     HTML 과 CSS 로만 그리고 클라이언트 측 JavaScript 를
     자동으로 걷어 낸다고 설명합니다.
     그래서 "아무것도 쓰지 않으면 아무 코드도 안 내려갑니다" —
     기본값이 뒤집혀 있다는 말의 뜻입니다. -->
<SearchBox client:load />

<Article html={guide.html} />

<!-- 급하지 않은 것은 브라우저가 한가해질 때 -->
<CopyButton client:idle />

<!-- 화면 아래의 것은 보일 때.
     끝까지 안 내려가면 코드도 안 내려옵니다. -->
<FeedbackWidget client:visible />`,
            does:
              "정적 컴포넌트와 세 개의 섬을 한 페이지에 배치하고, 섬마다 시작 시점을 지정합니다.",
            connects:
              "같은 React 컴포넌트를 import 하지만, 지시어가 붙은 것만 브라우저 묶음에 들어갑니다.",
            principle:
              "Astro 문서는 정적 UI 컴포넌트를 상호작용하는 섬으로 바꾸는 데 client:* 지시어 하나면 된다고 적습니다. 결정이 선언으로 드러납니다.",
            production:
              "전략을 정하는 기준이 '성능'이 아니라 '사용자가 언제 쓰는가'여야 합니다. 바로 쓸 가능성이 높은 것에 client:visible 을 붙이면 눌러도 반응하지 않는 순간이 생기고, 그것은 느린 것보다 나쁜 경험입니다.",
          },
          {
            path: "src/components/islands/SearchBox.jsx",
            lang: "jsx",
            highlightLines: [14, 20, 21, 22, 23, 24, 27],
            highlightNote:
              "섬이 기본 HTML 을 대체하지 않고 개선한다는 점입니다. 이 자세가 아일랜드와 '그냥 작은 앱'을 가릅니다.",
            code: `import { useState } from 'react';

export default function SearchBox({ action = '/guides/search' }) {
  // 이 섬은 평범한 form 을 "대체"하지 않습니다.
  // form 은 그대로 두고, 입력하는 동안 결과를 덧붙입니다.
  // 그래서 이 섬이 실패하거나 아직 시작되지 않았어도
  // 사용자는 검색을 할 수 있습니다 — 제출하면 되니까요.
  // 섬이 "없어도 되는" 구조를 유지하는 것이
  // 이 방식에서 가장 중요한 규율입니다.
  const [results, setResults] = useState([]);

  return (
    <div>
      <form action={action} method="get" role="search">
        <label htmlFor="q">가이드 검색</label>
        <input
          id="q"
          name="q"
          type="search"
          onInput={async (e) => {
            const q = e.currentTarget.value;
            if (q.length < 2) return setResults([]);
            const res = await fetch(\`/api/search?q=\${encodeURIComponent(q)}\`);
            setResults(await res.json());
          }}
        />
        <button type="submit">검색</button>
      </form>

      {results.length > 0 && (
        <ul aria-live="polite">
          {results.map((r) => (
            <li key={r.slug}>
              <a href={\`/guides/\${r.slug}\`}>{r.title}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}`,
            does:
              "기본 검색 form 을 그대로 두고, 입력하는 동안 결과 목록을 덧붙입니다.",
            connects:
              "검색 엔드포인트를 부릅니다. form 의 제출 경로는 섬과 무관하게 동작합니다.",
            principle:
              "섬은 더하는 것이지 대체하는 것이 아닙니다. 이 규율을 지키면 섬이 실패해도 기능이 남습니다.",
            production:
              "입력마다 요청을 보내므로 실제로는 지연 처리와 이전 요청 취소가 필요합니다. 또 결과 목록을 키보드로 오갈 수 있어야 하고, aria-live 로 알리는 방식도 결과 수에 따라 조정해야 합니다.",
          },
        ],
      },
    ],
    omitted: [
      "섬 사이의 상태 공유와 그 비용",
      "섬 개수와 요청 수의 맞바꿈 측정",
      "서버에서 섬의 초기 HTML 을 그리는 과정",
      "서로 다른 프레임워크로 만든 섬을 한 페이지에 두기",
      "섬 단위의 오류 수집과 운영 지표",
    ],
  },

  changes: [
    {
      id: "widget-breaks",
      label: "위젯 오류",
      trigger: "피드백 위젯을 초기화할 때 외부 스크립트가 실패합니다.",
      before:
        "검색, 복사, 피드백은 각자 초기화됩니다. 피드백 위젯만 외부 스크립트에 의존합니다.",
      impactPoint:
        "검색과 복사는 계속 동작합니다. 피드백 위젯이 로드에 실패하면 사용할 수 있는 대체 경로를 제공합니다.",
      touched: [
        {
          path: "components/islands/FeedbackWidget.jsx",
          why: "외부 스크립트 오류를 처리하고 피드백 양식 링크를 표시합니다.",
        },
      ],
      untouched: [
        { path: "components/islands/SearchBox.jsx", why: "다른 섬입니다." },
        { path: "components/islands/CopyButton.jsx", why: "다른 섬입니다." },
        { path: "본문", why: "애초에 JavaScript 와 무관합니다." },
      ],
      caveat:
        "격리는 구조가 주는 것이지 저절로 유지되는 것이 아닙니다. 섬끼리 전역 변수나 직접 참조로 묶이기 시작하면 한 섬의 오류가 다시 전파됩니다. 또 오류가 조용히 그 섬에만 남으므로, 수집 경로가 없으면 위젯이 며칠째 죽어 있어도 아무도 모릅니다.",
      condition:
        "섬이 실제로 독립적일 때만 성립합니다. 공유 상태가 끼어들면 그만큼 약해집니다.",
      versus:
        "하나의 앱에서도 기능별 오류 경계가 있으면 영향을 제한할 수 있습니다. 섬 구조에서는 각 기능의 시작 시점과 로딩 실패도 따로 다룹니다.",
    },
    {
      id: "long-article",
      label: "본문 증가",
      trigger: "가이드 본문이 두 배로 길어졌습니다.",
      before:
        "가이드 본문은 정적 HTML로 배포합니다. 검색·복사·피드백만 각각 JavaScript로 시작합니다.",
      impactPoint:
        "문단만 추가되면 상호작용 코드와 초기화할 섬의 수는 같습니다. HTML 용량과 브라우저의 그리기 비용은 늘어날 수 있습니다.",
      touched: [],
      untouched: [
        { path: "components/islands/", why: "섬은 그대로입니다." },
        { path: "섬의 JavaScript 번들", why: "본문을 별도로 하이드레이션하지 않습니다." },
      ],
      caveat:
        "전송되는 HTML 자체는 길어집니다. JavaScript 비용은 늘지 않지만 전송량과 브라우저의 그리기 비용은 내용에 비례하므로, '아무 비용도 없다'는 뜻은 아닙니다.",
      condition:
        "본문이 정말 정적일 때 성립합니다. 본문 안에 작은 상호작용을 자꾸 넣으면 섬이 늘어납니다.",
      versus:
        "페이지 전체를 하이드레이션하는 앱에서는 새로 늘어난 문단까지 초기 렌더링과 일치시키는 작업이 생길 수 있습니다.",
    },
    {
      id: "shared-state",
      label: "필터 공유",
      trigger:
        "검색 섬에서 고른 필터를 피드백 섬에도 반영해 달라는 요청이 왔습니다.",
      before:
        "검색과 피드백은 각각 독립된 상태를 사용하고, 화면에 보이는 시점에 따라 피드백이 늦게 시작될 수 있습니다.",
      impactPoint:
        "검색 필터의 최신 값과 변경 이벤트를 공유합니다. 뒤늦게 시작한 피드백 위젯도 초기 값을 읽을 수 있게 합니다.",
      touched: [
        { path: "lib/island-bus.ts", why: "섬 사이 소통 수단을 만듭니다." },
        { path: "components/islands/SearchBox.jsx", why: "값을 내보냅니다." },
        { path: "components/islands/FeedbackWidget.jsx", why: "값을 받습니다." },
      ],
      untouched: [
        { path: "components/static/", why: "정적 부분은 무관합니다." },
      ],
      caveat:
        "이것이 이 방식의 가장 큰 비용입니다. 하나의 앱에서는 당연했던 일이 여기서는 설계가 됩니다. 원문도 이 모델을 택하려면 더 많은 사전 설계가 필요하다고 적습니다. 섬이 서로 알아야 할 것이 늘어날수록 비용이 커지고, 어느 지점부터는 그 둘을 하나의 섬으로 합치거나 페이지를 앱으로 만드는 편이 낫습니다.",
      condition:
        "공유가 드물고 단방향일 때 감당할 만합니다. 양방향으로 얽히기 시작하면 경계를 다시 봐야 합니다.",
      versus:
        "하나의 앱이었다면 공유가 쉬웠을 것입니다. 독립성과 공유 편의는 같은 것의 양면입니다.",
    },
  ],

  pros: [
    {
      claim: "움직이지 않는 부분에 비용이 들지 않습니다",
      because:
        "정적 컴포넌트의 코드는 브라우저로 내려가지 않습니다. Astro 문서는 클라이언트 측 JavaScript 를 자동으로 걷어 낸다고 적습니다.",
      unless:
        "섬이 늘어나면 그만큼 상쇄됩니다. 페이지 전체가 섬으로 덮이면 이점이 사라집니다.",
    },
    {
      claim: "하나가 실패해도 나머지가 삽니다",
      because:
        "섬마다 별도의 진입점이므로 오류가 전파되지 않습니다. 원문도 한 단위의 문제가 다른 단위에 영향을 주지 않는다고 적습니다.",
      unless:
        "섬끼리 전역 상태로 묶이면 깨집니다. 독립은 저절로 유지되지 않습니다.",
    },
    {
      claim: "쓰지 않은 기능의 코드를 보내지 않습니다",
      because:
        "로딩 전략으로 화면에 보일 때만 불러올 수 있습니다. 끝까지 내려가지 않으면 코드도 내려오지 않습니다.",
      unless:
        "바로 쓸 것에 늦은 전략을 붙이면 눌러도 반응하지 않습니다. 전략은 사용 흐름에 대한 판단입니다.",
    },
    {
      claim: "기본값이 안전한 쪽입니다",
      because:
        "아무것도 선언하지 않으면 코드가 내려가지 않습니다. 성능 문제가 '하지 않은 일'로 생기지 않습니다.",
      unless:
        "반대로 필요한 것을 선언하지 않으면 동작하지 않습니다. 빠뜨림이 다른 방향으로 나타납니다.",
    },
  ],

  cons: [
    {
      claim: "섬 사이에 상태를 나누기 어렵습니다",
      because:
        "구조상 서로를 모르므로 공용 저장소나 이벤트를 따로 만들어야 합니다.",
      unless:
        "공유가 드물고 단방향이면 감당할 만합니다. 얽히기 시작하면 경계를 다시 봐야 합니다.",
    },
    {
      claim: "사전 설계가 더 필요합니다",
      because:
        "무엇이 섬이어야 하는지를 매번 판단해야 합니다. 원문도 이 모델이 더 많은 사전 설계 사고를 요구한다고 적습니다.",
      unless:
        "판단 기준을 팀이 공유하면 가벼워집니다. 기준이 없으면 그때그때 달라집니다.",
    },
    {
      claim: "도구 선택지가 적습니다",
      because:
        "원문은 앱을 독립적으로 배포 가능한 위젯으로 쪼개기 위한 바로 쓸 수 있는 선택지가 매우 적다고 지적합니다.",
      unless:
        "전용 프레임워크를 쓰면 상당 부분 해결됩니다. 그만큼 그 프레임워크에 묶입니다.",
    },
    {
      claim: "화면 전체가 상호작용이면 맞지 않습니다",
      because:
        "섬이 아주 많아지면 진입점과 요청도 그만큼 늘어 오히려 비싸집니다.",
      unless:
        "그런 화면은 애초에 이 방식의 대상이 아닙니다. 읽기 중심 화면에서 효과가 납니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "화면 대부분이 읽기용일 때",
        why:
          "문서·블로그·도움말·상품 소개처럼 움직이는 부분이 일부일 때 이득이 가장 큽니다.",
      },
      {
        case: "상호작용이 서로 관계없을 때",
        why:
          "검색·복사·피드백처럼 각자 완결된 기능이라면 독립성의 비용이 거의 없습니다.",
      },
      {
        case: "느린 기기와 네트워크를 고려해야 할 때",
        why:
          "받고 실행하는 양 자체가 줄어들어, 기기 성능의 영향도 함께 줄어듭니다.",
      },
    ],
    overkillWhen: [
      {
        case: "화면 전체가 하나의 상호작용일 때",
        why:
          "편집기나 대시보드는 모든 것이 서로 얽혀 있습니다. 섬으로 나누면 공유 비용만 늘어납니다.",
      },
      {
        case: "상태가 여러 영역에 걸쳐 흐를 때",
        why:
          "섬 사이 공유가 잦아지면 이 방식의 전제가 무너집니다.",
      },
      {
        case: "이미 하나의 앱으로 잘 돌아가고 있을 때",
        why:
          "옮기는 비용이 큽니다. 측정해서 하이드레이션이 실제로 문제일 때 꺼내는 수단입니다.",
      },
    ],
    teamNeeds:
      "'이것이 정말 섬이어야 하는가'를 매번 묻는 습관이 필요합니다. 상호작용처럼 보이는 것 중 상당수는 링크나 form 으로 충분하고, 그런 것을 섬으로 만들면 공짜로 얻을 수 있던 동작에 비용을 치르게 됩니다. 또 섬이 기본 HTML 을 대체하지 않고 개선해야 한다는 규율을 지켜야 하는데, 이것이 무너지면 섬이 실패했을 때 기능도 함께 사라져 격리의 의미가 없어집니다. 마지막으로 섬 단위의 오류를 수집하는 경로가 필요합니다 — 조용히 그 섬에만 남기 때문입니다.",
    smallProjectCost:
      "오히려 작은 프로젝트에 잘 맞습니다. 정적 HTML 에서 출발하므로 아무것도 설정하지 않아도 동작하고, 필요한 곳에만 코드를 들여오면 됩니다. 비용이 생기는 것은 섬이 많아지고 서로 알아야 할 것이 늘어날 때이며, 그 지점은 프로젝트 크기보다 화면의 성격이 결정합니다.",
  },

  misconceptions: [
    {
      claim: "아일랜드는 코드 분할의 다른 이름이다.",
      verdict: "아니요",
      explanation:
        "코드 분할은 '언제 받을지'를 나누지만 결국 하나의 앱이고, 하이드레이션도 하나의 트리로 일어납니다. 아일랜드는 실행 단위 자체를 나눕니다 — 섬마다 별도의 진입점이 있어서, 원문이 적은 대로 페이지의 개별 영역이 다른 아무것도 먼저 로드되지 않아도 상호작용 가능해집니다. 그래서 한 섬의 실패가 다른 섬에 닿지 않는데, 코드 분할만으로는 이 성질이 생기지 않습니다.",
    },
    {
      claim: "섬을 많이 만들수록 빨라진다.",
      verdict: "아니요",
      explanation:
        "섬마다 진입점과 요청이 생깁니다. 작은 섬 서른 개는 큰 섬 세 개보다 비쌀 수 있고, 서로 알아야 할 것이 생기면 공유 비용까지 더해집니다. 기준은 개수가 아니라 '이 영역이 혼자서 완결되는가'입니다. 혼자 완결되지 않는 것을 억지로 나누면 양쪽 비용을 다 치릅니다.",
    },
    {
      claim: "섬 자리에는 빈 요소를 두고 JavaScript 가 채우면 된다.",
      verdict: "아니요",
      explanation:
        "그러면 이 방식의 절반을 버리는 셈입니다. 자리에 서버가 그린 내용 — 가능하면 실제로 동작하는 form 이나 링크 — 이 들어 있어야 JavaScript 가 늦거나 실패해도 기능이 남습니다. 원문도 이 영역들이 서버에서 그려진 초기 HTML 을 재사용한다고 설명합니다. 빈 자리를 두면 섬은 그냥 늦게 시작하는 작은 앱이 됩니다.",
    },
    {
      claim: "섬은 서로 완전히 독립적이라 상태를 나눌 수 없다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "기본적으로 서로를 모르는 것은 맞습니다. Astro 문서는 섬이 다른 섬들과 고립되어 실행된다고 적으면서도, 서로 다른 컴포넌트 컨텍스트에서 돌더라도 상태를 공유하고 소통할 수 있다고 덧붙입니다. 다만 그러려면 별도의 수단을 만들어야 하고, 그 필요가 잦아지는 것 자체가 경계를 다시 볼 신호입니다.",
    },
    {
      claim: "아일랜드를 쓰면 하이드레이션이 없어진다.",
      verdict: "아니요",
      explanation:
        "섬 안에서는 여전히 일어납니다. 달라지는 것은 범위입니다 — 페이지 전체가 아니라 섬 하나의 영역만 대상이고, 그래서 비용이 화면 크기가 아니라 섬의 크기에 비례합니다. 본문을 두 배로 늘려도 하이드레이션 비용이 늘지 않는 이유가 이것이며, 반대로 페이지가 섬으로 덮이면 이전과 같아집니다.",
    },
  ],

  related: [
    {
      slug: "static-rendering",
      relation: "바탕. 미리 만들어 둔 HTML 위에 섬을 얹는 구성이 자연스럽습니다.",
    },
    {
      slug: "server-components",
      relation:
        "비교. 같은 문제를 트리 안의 선으로 푸는 방식입니다.",
    },
    {
      slug: "progressive-enhancement",
      relation:
        "같은 방향. 동작 없이도 쓸 수 있는 HTML 에서 출발한다는 생각이 같습니다.",
    },
    {
      slug: "ssr",
      relation:
        "대비. 전체를 하이드레이션하는 방식과, 섬만 하는 방식의 차이입니다.",
    },
    {
      slug: "micro-frontends",
      relation:
        "비교. 둘 다 페이지를 독립 단위로 나누지만, 나누는 이유가 성능과 조직으로 다릅니다.",
    },
  ],

  takeaways: [
    "정적 HTML 이 기본이고 섬이 추가입니다. 아무것도 선언하지 않으면 아무 코드도 내려가지 않습니다.",
    "섬마다 별도의 진입점이 있어 서로 독립적입니다. 하나가 실패해도 나머지는 그대로 동작합니다.",
    "하이드레이션 비용이 화면 크기가 아니라 섬의 크기에 비례합니다. 본문이 길어져도 늘지 않습니다.",
    "섬 자리에는 실제로 동작하는 HTML 을 둡니다. 빈 자리를 두면 섬은 그냥 늦게 시작하는 작은 앱이 됩니다.",
    "섬 사이의 상태 공유가 이 방식의 가장 큰 비용입니다. 공유가 잦아지면 경계를 다시 볼 신호입니다.",
  ],

  quiz: [
    {
      question:
        "도움말 페이지에 섬 세 개를 두었는데, 피드백 위젯이 외부 스크립트 오류로 터졌습니다. 검색과 복사 버튼은 어떻게 될까요?",
      options: [
        "함께 멈춥니다 — 같은 페이지에 있으므로",
        "그대로 동작합니다 — 섬마다 별도의 진입점이라 오류가 전파되지 않습니다",
        "페이지가 새로고침됩니다",
        "정적 본문도 함께 사라집니다",
      ],
      answerIndex: 1,
      explanation:
        "원문은 페이지의 각 부분이 고립된 단위이며 한 단위의 성능 문제가 다른 단위에 영향을 주지 않는다고 적습니다. 하나의 앱이었다면 같은 트리 안의 오류가 하이드레이션 전체를 멈춰 관계없는 기능들까지 죽었을 것입니다. 다만 이 격리는 섬끼리 전역 상태로 묶이면 깨지므로 저절로 유지되는 것은 아닙니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "검색 섬을 만들면서, 섬 자리에 빈 div 를 두고 JavaScript 가 검색 UI 를 그리게 했습니다. 무엇을 잃었을까요?",
      options: [
        "아무것도 잃지 않았습니다 — 결과가 같습니다",
        "JavaScript 가 늦거나 실패하면 그 자리에 아무것도 없습니다. 자리에 동작하는 form 을 두었다면 그래도 검색이 가능했을 것입니다",
        "묶음 크기가 커집니다",
        "섬의 격리가 깨집니다",
      ],
      answerIndex: 1,
      explanation:
        "원문은 이 영역들이 서버에서 그려진 초기 HTML 을 재사용한다고 설명합니다. 자리에 실제로 동작하는 HTML 이 들어 있으면 섬은 그것을 대체하는 것이 아니라 개선하게 되고, 섬이 실패해도 기능이 남습니다. 빈 자리를 두면 섬은 그냥 늦게 시작하는 작은 앱이 되고, 이 방식의 안전성이 사라집니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "같은 '움직이는 부분만 보낸다'는 목표를 두고 서버 컴포넌트와 아일랜드는 무엇이 다를까요?",
      options: [
        "둘은 같은 것의 다른 이름입니다",
        "서버 컴포넌트는 컴포넌트 트리 안에서 선을 긋고, 아일랜드는 페이지 위의 독립된 영역을 지정합니다 — 그래서 아일랜드의 각 섬은 별도의 실행 단위가 됩니다",
        "아일랜드는 서버가 필요 없고 서버 컴포넌트는 필요합니다",
        "서버 컴포넌트는 정적 사이트에서만 쓸 수 있습니다",
      ],
      answerIndex: 1,
      explanation:
        "서버 컴포넌트는 하나의 트리 안에서 '여기부터 브라우저로'라는 선을 긋고, 그 아래는 여전히 하나의 리액트 트리로 하이드레이션됩니다. 아일랜드는 페이지 위에 서로 모르는 실행 단위를 여럿 두므로, 각 섬이 따로 시작하고 따로 실패합니다. 그 대가로 섬 사이의 상태 공유가 어려워집니다. 목표는 비슷하지만 성질이 다른 구조입니다.",
      sectionAnchor: "overview",
      sectionLabel: "한눈에 이해하기",
    },
  ],

  sources: [
    {
      title: "Islands Architecture",
      author: "Jason Miller (jasonformat.com)",
      url: "https://jasonformat.com/islands-architecture/",
      helpsWith: "HTML을 기본으로 두고 상호작용이 필요한 부분을 독립적으로 초기화하는 아이디어를 소개합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
    },
    {
      title: "Islands architecture",
      author: "Astro 공식 문서 (docs.astro.build)",
      url: "https://docs.astro.build/en/concepts/islands/",
      helpsWith: "Astro의 클라이언트 아일랜드와 서버 아일랜드가 각각 어떤 작업을 분리하는지 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Rendering on the web",
      author: "Addy Osmani · Jason Miller (web.dev)",
      url: "https://web.dev/articles/rendering-on-the-web",
      helpsWith: "브라우저 렌더링, 서버 렌더링, 정적 렌더링과 하이드레이션의 성능상 차이를 비교합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 문서",
    },
  ],
};
