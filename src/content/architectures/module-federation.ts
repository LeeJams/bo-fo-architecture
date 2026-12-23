import type { Architecture } from "../types";

export const moduleFederation: Architecture = {
  slug: "module-federation",
  title: "모듈 페더레이션",
  englishTitle: "Module Federation",
  domain: "frontend",
  category: "frontend-boundary",
  difficulty: "advanced",
  concern: "deployment",
  readingMinutes: 18,

  oneLiner:
    "독립적으로 빌드한 앱이 실행 시점에 모듈을 주고받고, 설정과 버전 조건에 따라 공통 라이브러리를 공유할 수 있게 하는 기능입니다.",
  solves:
    "독립적으로 배포하려고 앱을 나눴더니 같은 라이브러리가 조각마다 중복되어 내려오고, 조각을 바꿀 때마다 쓰는 쪽을 다시 빌드해야 하는 상황을 해결합니다.",
  coreIdea:
    "빌드 결과물을 서로 참조할 수 있는 컨테이너로 만듭니다. 쓰는 쪽은 빌드 시점에 상대의 코드를 갖고 있지 않고, 실행 시점에 네트워크로 가져옵니다.",
  classificationNote:
    "이것은 아키텍처라기보다 아키텍처를 가능하게 하는 도구입니다. webpack 문서는 여러 개의 분리된 빌드가 하나의 애플리케이션을 이뤄야 한다고 적고, 그 분리된 빌드들이 컨테이너처럼 동작하며 서로 코드를 노출하고 소비해 하나의 통합된 애플리케이션을 만든다고 설명합니다. 마이크로 프론트엔드가 '무엇을 왜'라면 이것은 '어떻게'에 해당합니다.",
  combinesWith: [
    {
      slug: "micro-frontends",
      note: "이 도구가 실현하려는 구조입니다. 먼저 읽는 편이 좋습니다.",
    },
    {
      slug: "monorepo",
      note: "대비. 빌드 시점에 합치는 것과 실행 시점에 합치는 것의 차이입니다.",
    },
    {
      slug: "csr-spa",
      note: "전제. 브라우저에서 모듈을 비동기로 불러오는 구조 위에서 동작합니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 화면을 네 조각으로 나눠 각 팀이 따로 배포하게 만들었습니다. 독립 배포는 됐는데 성능이 나빠졌습니다. 재어 보니 React 와 날짜 라이브러리가 각 조각마다 들어 있어 같은 코드를 네 번 내려받고 있었습니다. 그렇다고 공통 패키지로 빼서 각자 의존하게 하면 — 패키지를 올릴 때마다 네 조각을 전부 다시 빌드하고 배포해야 합니다. 독립 배포를 지키면 용량이 늘고, 용량을 줄이려면 독립 배포가 사라집니다.",
    badCode: {
      lang: "text",
      caption:
        "각자 빌드하면 공통 코드가 중복되고, 합쳐서 빌드하면 독립성이 사라집니다.",
      code: `[방법 1] 각 조각이 자기 번들을 완전히 갖는다

  orders/main.js      380 KB  ← React 포함
  shipping/main.js    360 KB  ← React 포함 (또)
  settlement/main.js  340 KB  ← React 포함 (또)
  products/main.js    400 KB  ← React 포함 (또)

  독립 배포:  ○
  사용자가 받는 바이트: React × 4


[방법 2] 공통을 패키지로 빼고 각자 의존한다

  @oms/shared  →  네 조각이 모두 의존

  용량:       ○ (빌드 때 중복 제거)
  독립 배포:  ×
    shared 를 고치면
      → 버전 올리고 배포
      → 네 조각 전부 다시 빌드
      → 네 조각 전부 다시 배포
    조각 하나를 바꾸려 해도 전부가 움직입니다.

둘 다 만족시키려면
"빌드는 따로, 실행 시점에 공유"가 필요합니다.`,
    },
    painPoints: [
      {
        title: "같은 라이브러리를 여러 번 내려받습니다",
        detail:
          "조각마다 자기 번들에 React 가 들어 있으면 사용자는 같은 코드를 조각 수만큼 받습니다. 캐시도 서로 다른 파일이라 공유되지 않습니다.",
      },
      {
        title: "공통 코드를 패키지로 빼면 독립성이 사라집니다",
        detail:
          "빌드 시점에 묶이므로 공통 패키지를 바꿀 때마다 쓰는 쪽을 전부 다시 빌드하고 배포해야 합니다.",
      },
      {
        title: "조각을 추가할 때마다 셸을 고쳐야 합니다",
        detail:
          "셸이 조각을 import 로 알고 있으면 새 조각을 붙일 때도 셸을 다시 빌드해야 합니다.",
      },
      {
        title: "직접 만들면 신경 쓸 것이 많습니다",
        detail:
          "스크립트를 동적으로 불러 전역에 노출하는 방식은 가능하지만, 로드 순서·중복 로드·버전 충돌을 전부 직접 다뤄야 합니다.",
      },
    ],
    resolution:
      "webpack 문서는 이 기능의 동기를 여러 개의 분리된 빌드가 하나의 애플리케이션을 이뤄야 한다는 문장으로 요약하고, 각 빌드가 컨테이너로 동작하면서 다른 빌드들을 컨테이너로 소비한다고 설명합니다. 원격 모듈에 대해서는 현재 빌드의 일부가 아니라 실행 시점에 원격 컨테이너에서 불러오는 모듈이라고 적고, 원격 모듈을 불러오는 일은 비동기 작업으로 간주된다고 밝힙니다. 공유 모듈에 대해서는 빌드가 공유 스코프에 제공하면서 동시에 그 스코프에서 소비하는 모듈이라고 설명하며, 자기만의 사본을 번들에 넣는 대신이라고 적습니다. 두 문제가 한 설정으로 풀립니다.",
  },

  components: [
    {
      name: "컨테이너",
      role:
        "하나의 빌드 결과물입니다. 자기 모듈을 내보내기도 하고 남의 것을 가져오기도 합니다.",
      notResponsibleFor: [
        "상대 컨테이너의 내부 구조를 아는 일",
      ],
      connects:
        "webpack 문서는 각 빌드가 컨테이너로 동작하면서 다른 빌드들을 컨테이너로 소비한다고 적습니다.",
      inOms:
        "셸도, 정산 조각도 각각 하나의 컨테이너입니다. 역할만 다릅니다.",
    },
    {
      name: "노출 (exposes)",
      role:
        "이 컨테이너가 밖으로 내보낼 모듈의 목록입니다.",
      notResponsibleFor: [],
      connects:
        "webpack 문서의 ContainerPlugin 설명에서 노출할 모듈을 지정하는 항목으로 나옵니다.",
      inOms:
        "정산 조각이 './App' 이라는 이름으로 자기 진입 컴포넌트를 내보냅니다.",
    },
    {
      name: "원격 (remotes)",
      role:
        "이 컨테이너가 가져다 쓸 다른 컨테이너의 목록입니다. 이름과 주소의 짝입니다.",
      notResponsibleFor: [],
      connects:
        "webpack 문서는 소비할 컨테이너를 이름과 주소의 짝으로 적는 항목이라고 설명합니다.",
      inOms:
        "셸이 정산 조각의 주소를 적어 둡니다. 코드가 아니라 주소입니다.",
    },
    {
      name: "원격 진입점 (remoteEntry)",
      role:
        "컨테이너가 자기를 소개하는 작은 파일입니다. 무엇을 내보내는지와 어떻게 가져가는지가 들어 있습니다.",
      notResponsibleFor: [],
      connects:
        "webpack 문서는 컨테이너를 페더레이션된 빌드가 노출하는 원격 컨테이너 진입 객체라고 설명하며 보통 그 원격의 remoteEntry.js 를 통해 노출된다고 적습니다.",
      inOms:
        "셸이 이 파일을 먼저 받고, 그다음에 실제 모듈을 받습니다.",
    },
    {
      name: "공유 스코프 (shared)",
      role:
        "여러 컨테이너가 같은 라이브러리를 나눠 쓰는 자리입니다. 중복 다운로드를 막는 장치입니다.",
      notResponsibleFor: [
        "서로 다른 메이저 버전을 자동으로 호환시키는 일",
      ],
      connects:
        "webpack 문서는 공유 모듈을 빌드가 공유 스코프에 제공하면서 동시에 그 스코프에서 소비하는 모듈이라고 설명하며, 자기만의 사본을 번들에 넣는 대신이라고 적습니다.",
      inOms:
        "React 를 한 번만 내려받고 네 조각이 함께 씁니다.",
    },
  ],

  diagram: {
    runtimeHeading: "셸이 실행 중에 원격 모듈을 받아 공유 라이브러리를 맞춥니다.",
    dependencyHeading: "셸은 원격 모듈의 주소와 이름으로 연결됩니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "app",
        id: "host",
        label: "셸 컨테이너",
        sublabel: "remotes 에 주소만 적음",
        kind: "inbound",
        col: 0,
        row: 0,
        colSpan: 2,
        detail:
          "빌드 시점에 조각의 코드를 갖고 있지 않습니다. 주소만 압니다 — 그래서 조각을 바꿔도 셸을 다시 빌드할 필요가 없습니다.",
      },
      {
        icon: "package",
        id: "scope",
        label: "공유 스코프",
        sublabel: "React 는 한 번만",
        kind: "store",
        col: 2,
        row: 0,
        colSpan: 2,
        detail:
          "webpack 문서는 공유 모듈을 빌드가 공유 스코프에 제공하면서 동시에 그 스코프에서 소비하는 모듈이라고 설명하며, 자기만의 사본을 번들에 넣는 대신이라고 적습니다.",
      },
      {
        icon: "download",
        id: "entry",
        label: "remoteEntry.js",
        shortLabel: "원격 진입점",
        sublabel: "무엇을 내보내는가",
        kind: "core",
        col: 0,
        row: 1,
        colSpan: 2,
        detail:
          "webpack 문서는 컨테이너를 페더레이션된 빌드가 노출하는 원격 컨테이너 진입 객체라고 설명하며 보통 그 원격의 remoteEntry.js 를 통해 노출된다고 적습니다.",
      },
      {
        icon: "tag",
        id: "version",
        label: "버전 결정",
        sublabel: "범위를 만족하는 최고 버전",
        kind: "domain",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "webpack 문서는 requiredVersion 이 결정한다고 적으며, 소비자는 스코프 안에서 자기 범위를 만족하는 가장 높은 버전을 받는다고 설명합니다. 이미 로드된 버전은 결코 교체되지 않는다고도 적습니다.",
      },
      {
        icon: "money",
        id: "remote-a",
        label: "정산 컨테이너",
        shortLabel: "정산 앱",
        sublabel: "exposes: './App'",
        kind: "outbound",
        col: 0,
        row: 2,
        detail:
          "자기 모듈을 이름 붙여 내보냅니다. 내보낸 이름이 곧 계약이 됩니다.",
      },
      {
        icon: "ship",
        id: "remote-b",
        label: "배송 컨테이너",
        shortLabel: "배송 앱",
        sublabel: "exposes: './App'",
        kind: "outbound",
        col: 1,
        row: 2,
        detail:
          "따로 빌드되고 따로 배포됩니다. 셸의 빌드와 무관합니다.",
      },
      {
        icon: "clock",
        id: "async",
        label: "비동기 경계",
        sublabel: "먼저 받고, 그다음 실행",
        kind: "external",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "webpack 문서는 원격 모듈을 불러오는 일이 비동기 작업으로 간주된다고 적고, 청크 로딩 없이 원격 모듈을 쓰는 것은 불가능하며 비동기 경계를 쓸 것을 강력히 권장한다고 밝힙니다.",
      },
      {
        icon: "bad",
        id: "risk",
        label: "실패 지점",
        sublabel: "원격이 안 뜸 · 이름 충돌 · 버전 무시",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "webpack 문서는 불러오지 못한 스크립트가 ScriptExternalLoadError 로 거부된다고 적고, 빌드 두 개가 같은 이름을 쓰면 공유 모듈 런타임에게 구분되지 않는다고 하며 런타임에 조용히 충돌할 수 있다고 설명합니다. 또 이미 로드된 뒤 새로 제공된 버전은 경고 없이 무시된다고 적습니다.",
      },
    ],
    runtimeEdges: [
      { from: "host", to: "entry", kind: "runtime", label: "① 진입점 받기" },
      { from: "entry", to: "remote-a", kind: "runtime", label: "② 모듈 받기" },
      { from: "remote-a", to: "scope", kind: "data", label: "React 요청" },
      { from: "remote-b", to: "scope", kind: "data", label: "React 요청" },
      { from: "scope", to: "version", kind: "data" },
      { from: "host", to: "async", kind: "dependency" },
    ],
    dependencyEdges: [
      { from: "host", to: "entry", kind: "dependency", label: "주소만" },
    ],
    runtimeNote:
      "셸이 먼저 remoteEntry.js 를 받고, 그 안의 정보로 실제 모듈을 받습니다. 두 단계라는 점이 중요합니다 — 첫 단계가 있기 때문에 셸이 빌드 시점에 조각의 내용을 몰라도 됩니다. 그리고 두 조각이 React 를 각자 요청하지만 공유 스코프를 거치므로 실제로는 한 번만 내려옵니다. 이 두 성질이 독립 배포와 용량 절감을 동시에 가능하게 하는 부분입니다.",
    dependencyNote:
      "셸의 빌드 결과물 안에는 조각의 코드가 한 줄도 없습니다. 주소와 모듈 이름뿐입니다. 그래서 정산 조각을 열 번 배포해도 셸은 그대로입니다 — 이것이 공통 패키지를 의존하는 방식과 결정적으로 다른 점입니다. 대신 그 느슨함의 대가로, 상대가 약속을 지키는지 빌드 시점에 확인할 수 없습니다.",
    groups: [
      {
        shortLabel: "원격 앱",
        label: "따로 빌드·배포되는 원격들",
        fromCol: 0,
        toCol: 1,
        fromRow: 2,
        toRow: 2,
        tone: "outbound",
      },
    ],
    altText:
      "4열 4행 그림입니다. 왼쪽 위는 remotes 에 주소만 적는 셸 컨테이너, 오른쪽 위는 React 를 한 번만 받는 공유 스코프입니다. 둘째 줄 왼쪽은 무엇을 내보내는지 담은 remoteEntry.js, 오른쪽은 범위를 만족하는 최고 버전을 고르는 버전 결정입니다. 셋째 줄 왼쪽에는 따로 빌드·배포되는 정산·배송 컨테이너가 있고 오른쪽에는 먼저 받고 그다음 실행하는 비동기 경계가 있습니다. 셸은 진입점을 거쳐 모듈을 받고, 두 컨테이너는 공유 스코프에 React 를 요청합니다. 맨 아랫줄은 원격이 안 뜸·이름 충돌·버전 무시라는 실패 지점이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "공개할 모듈과 가져올 모듈 선언",
      trace: [],
      id: "declare",
      title: "각자 무엇을 내보내고 무엇을 가져올지 적습니다",
      actor: "각 빌드",
      what: "노출할 모듈과 가져올 원격의 주소를 빌드 설정에 적습니다.",
      data: "exposes 와 remotes.",
      codeLocation: "번들러 설정",
      failure:
        "두 빌드가 같은 이름을 쓰면 webpack 문서가 적듯 공유 모듈 런타임에게 구분되지 않고 런타임에 조용히 충돌할 수 있습니다.",
      highlight: "host",
    },
    {
      action: "별도 빌드로 원격 진입점 생성",
      trace: [],
      id: "build",
      title: "따로 빌드합니다",
      actor: "각 팀의 CI",
      what: "각 빌드가 자기 결과물과 remoteEntry.js 를 만듭니다.",
      data: "번들과 진입점 파일.",
      codeLocation: "각 저장소",
      failure:
        "셸의 번들에는 조각의 코드가 들어가지 않습니다. 들어간다면 설정이 잘못된 것이고, 독립 배포가 사라집니다.",
      highlight: "entry",
    },
    {
      action: "셸이 원격 진입점 로드",
      trace: [["host", "entry"]],
      id: "fetch-entry",
      title: "실행 시점에 진입점을 받습니다",
      actor: "브라우저",
      what: "셸이 원격의 remoteEntry.js 를 먼저 내려받습니다.",
      data: "컨테이너 객체.",
      codeLocation: "번들러가 생성한 코드",
      failure:
        "webpack 문서는 불러오지 못한 스크립트가 ScriptExternalLoadError 로 거부된다고 적습니다. 원격이 배포되지 않았거나 주소가 틀리면 여기서 멈춥니다.",
      highlight: "entry",
    },
    {
      action: "두 앱에서 공유 라이브러리 요청",
      trace: [["remote-a", "scope"], ["remote-b", "scope"]],
      id: "share",
      title: "공유 스코프를 맞춥니다",
      actor: "런타임",
      what: "각 컨테이너가 자기가 가진 공유 라이브러리를 스코프에 등록하고, 필요한 것을 스코프에서 가져옵니다.",
      data: "라이브러리 이름과 버전.",
      codeLocation: "컨테이너 초기화",
      failure:
        "webpack 문서는 컨테이너를 동적으로 연결하기 전에 먼저 그 컨테이너를 로드해 두어야 한다고 적고, 한 컨테이너에 서로 다른 스코프로 init() 을 두 번 부르면 예외가 난다고 설명합니다.",
      highlight: "scope",
    },
    {
      action: "사용할 버전 선택",
      trace: [["scope", "version"]],
      id: "resolve",
      title: "버전을 결정합니다",
      actor: "런타임",
      what: "요구 범위를 만족하는 버전 중 가장 높은 것을 고릅니다.",
      data: "결정된 버전 하나.",
      codeLocation: "공유 스코프",
      failure:
        "webpack 문서는 이미 로드된 버전은 결코 교체되지 않는다고 적고, 나중에 새로 제공된 것은 경고 없이 무시된다고 설명합니다. 그래서 어떤 버전이 실제로 쓰이는지는 로드 순서에 달라질 수 있습니다.",
      highlight: "version",
    },
    {
      action: "원격 모듈을 받아 비동기로 실행",
      trace: [["entry", "remote-a"], ["host", "async"]],
      id: "render",
      title: "모듈을 받아 실행합니다",
      actor: "셸",
      what: "원격 모듈을 가져와 화면에 붙입니다.",
      data: "컴포넌트나 함수.",
      codeLocation: "셸의 라우팅",
      failure:
        "webpack 문서는 청크 로딩 없이 원격 모듈을 쓰는 것은 불가능하며 비동기 경계를 쓸 것을 강력히 권장한다고 적습니다. 이 경계를 만들지 않으면 초기화 전에 접근하게 됩니다.",
      highlight: "async",
    },
  ],

  directory: {
    tree: [
      { path: "oms-shell", depth: 0, kind: "dir" },
      {
        path: "webpack.config.js",
        depth: 1,
        kind: "file",
        note: "remotes 와 shared.",
      },
      {
        path: "src/index.js",
        depth: 1,
        kind: "file",
        note: "bootstrap 을 import 만 함.",
      },
      {
        path: "src/bootstrap.js",
        depth: 1,
        kind: "file",
        note: "실제 시작 — 비동기 경계.",
      },
      { path: "src/SettlementSlot.jsx", depth: 1, kind: "file" },
      { path: "oms-settlement", depth: 0, kind: "dir" },
      {
        path: "webpack.config.js",
        depth: 1,
        kind: "file",
        note: "exposes 와 shared.",
      },
      { path: "src/App.jsx", depth: 1, kind: "file", note: "내보내는 모듈." },
    ],
    rationale: [
      {
        title: "index.js 와 bootstrap.js 를 나눈 이유",
        detail:
          "webpack 문서는 청크 로딩 없이 원격 모듈을 쓰는 것은 불가능하다고 적고 비동기 경계를 강력히 권장합니다. index.js 가 bootstrap.js 를 동적으로 import 만 하면 그 경계가 생겨, 공유 스코프가 준비된 뒤에 실제 코드가 돌기 시작합니다. 파일 두 개로 나누는 것이 이상해 보이지만 이 구조에서는 필수에 가깝습니다.",
      },
      {
        title: "설정이 코드와 같은 저장소에 있는 이유",
        detail:
          "무엇을 내보내고 무엇을 공유하는지는 그 팀의 결정입니다. 중앙에서 관리하면 조각을 바꿀 때마다 중앙을 고쳐야 하고, 그러면 독립 배포가 다시 깨집니다.",
      },
      {
        title: "원격의 주소를 설정으로 뺄 수 있게 둔 이유",
        detail:
          "주소를 빌드에 박으면 환경마다 다른 빌드를 만들어야 합니다. 실행 시점에 주소를 읽게 하면 같은 결과물을 개발·스테이징·운영에 그대로 쓸 수 있고, 조각을 추가할 때도 셸을 다시 빌드하지 않아도 됩니다.",
      },
    ],
    alternatives:
      "번들러 기능 대신 조각을 직접 script 태그로 불러 전역에 노출하는 방식도 가능하고, 실제로 그렇게 쓰는 팀도 많습니다. 단순하고 번들러에 묶이지 않는 대신, 공유 라이브러리 중복 제거와 버전 결정을 직접 만들어야 합니다 — 이 기능이 해 주는 일의 절반이 바로 그 부분입니다.",
    caveat:
      "설정 파일만 봐서는 이 구조가 실제로 성립하는지 알 수 없습니다. 확인해야 할 것은 두 가지입니다 — 셸의 번들에 조각의 코드가 들어가지 않았는가, 그리고 공유 라이브러리가 실제로 한 번만 내려오는가. 둘 다 빌드 결과물과 네트워크 기록을 직접 보아야 알 수 있고, 설정이 조금만 어긋나도 조용히 중복되거나 조용히 묶입니다.",
  },

  code: {
    intro:
      "셸과 정산 조각을 페더레이션으로 잇습니다. 첫 번째 탭은 양쪽의 빌드 설정 — 무엇을 내보내고 무엇을 공유하는지 — 이고, 두 번째 탭은 비동기 경계와 실패 처리입니다. 설정이 짧은 것에 비해 실행 시점의 성질이 많이 달라지므로, 각 항목이 무엇을 바꾸는지 보는 것이 중요합니다.",
    howToRun:
      "두 앱을 각각 다른 포트에서 띄우면 동작합니다. 확인해야 할 것은 두 가지입니다 — 정산 조각만 다시 빌드해 올렸을 때 셸을 건드리지 않고도 화면이 바뀌는지, 그리고 네트워크 기록에서 React 가 한 번만 내려오는지. 둘 중 하나라도 아니라면 설정이 의도대로 동작하지 않는 것입니다.",
    tracks: [
      {
        id: "config",
        label: "양쪽의 빌드 설정",
        stack: "webpack 5 · ModuleFederationPlugin",
        files: [
          {
            path: "oms-settlement/webpack.config.js — 내보내는 쪽",
            treePaths: ["oms-settlement/webpack.config.js"],
            lang: "javascript",
            highlightLines: [9, 14, 15, 23, 24, 25],
            highlightNote:
              "내보내는 이름이 계약이 된다는 점과, 공유 설정이 중복 다운로드를 없애는 지점입니다.",
            code: `new ModuleFederationPlugin({
  // 이름은 전역에서 유일해야 합니다.
  name: 'settlement',

  // 자기를 소개하는 파일 이름입니다.
  // webpack 문서는 컨테이너를 페더레이션된 빌드가 노출하는
  // 원격 컨테이너 진입 객체라고 설명하며
  // 보통 그 원격의 remoteEntry.js 를 통해 노출된다고 적습니다.
  filename: 'remoteEntry.js',

  // 밖으로 내보낼 모듈. 왼쪽 이름이 계약이 됩니다.
  // 한번 공개하면 바꿀 때 쓰는 쪽이 전부 깨지므로
  // 내보내는 표면은 가능한 한 좁게 유지합니다.
  exposes: {
    './App': './src/App',
  },

  // 공유할 라이브러리.
  // webpack 문서는 공유 모듈을 빌드가 공유 스코프에 제공하면서
  // 동시에 그 스코프에서 소비하는 모듈이라고 설명하며,
  // 자기만의 사본을 번들에 넣는 대신이라고 적습니다.
  // 이 설정이 있어야 React 가 한 번만 내려옵니다.
  shared: {
    react: { singleton: true, requiredVersion: '^19.0.0' },
    'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
  },
});`,
            does:
              "이 빌드를 컨테이너로 만들어 App 모듈을 내보내고, React 를 공유 대상으로 지정합니다.",
            connects:
              "셸이 'settlement/App' 이라는 이름으로 이 모듈을 가져갑니다.",
            principle:
              "빌드 결과물이 자기를 소개하는 파일을 함께 갖기 때문에, 쓰는 쪽이 빌드 시점에 내용을 몰라도 됩니다.",
            production:
              "내보내는 모듈의 props 모양이 사실상 공개 API 인데 빌드 시점에 검사되지 않습니다. 타입 선언을 따로 배포하거나 실행 시점에 검증하지 않으면, 쓰는 쪽이 깨진 것을 사용자가 먼저 발견하게 됩니다. 또 singleton 은 인스턴스를 하나로 강제하므로 버전이 맞지 않을 때 경고가 나거나 예기치 않게 동작할 수 있고, 어떤 버전이 실제로 쓰이는지는 로드 순서에 따라 달라집니다.",
          },
          {
            path: "oms-shell/webpack.config.js — 가져오는 쪽",
            treePaths: ["oms-shell/webpack.config.js"],
            lang: "javascript",
            highlightLines: [11, 12, 13],
            highlightNote:
              "코드가 아니라 주소를 적는다는 점입니다. 이 한 줄이 독립 배포를 가능하게 합니다.",
            code: `new ModuleFederationPlugin({
  name: 'shell',

  // 소비할 컨테이너를 "이름@주소" 형태로 적습니다.
  // 여기 들어가는 것은 코드가 아니라 주소입니다.
  // 그래서 정산 조각을 열 번 배포해도
  // 셸의 번들은 한 글자도 바뀌지 않습니다 —
  // webpack 문서가 원격 모듈을 현재 빌드의 일부가 아니라
  // 실행 시점에 원격 컨테이너에서 불러오는 모듈이라고
  // 설명하는 것이 이 뜻입니다.
  remotes: {
    settlement: 'settlement@https://settlement.oms.example/remoteEntry.js',
    shipping: 'shipping@https://shipping.oms.example/remoteEntry.js',
  },

  // 공유 설정은 양쪽에 모두 있어야 합니다.
  // 한쪽만 있으면 그쪽이 공유 스코프에 내놓기만 하거나
  // 가져오기만 해서, 결국 중복이 남습니다.
  shared: {
    react: { singleton: true, requiredVersion: '^19.0.0' },
    'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
  },
});`,
            does:
              "원격 컨테이너의 이름과 주소를 등록하고, 같은 라이브러리를 공유 대상으로 지정합니다.",
            connects:
              "import('settlement/App') 이 이 설정을 통해 해석됩니다.",
            principle:
              "빌드 시점에 상대의 코드가 들어오지 않기 때문에 양쪽을 따로 배포할 수 있습니다.",
            production:
              "주소를 설정에 박으면 환경마다 다른 빌드가 필요합니다. 실행 시점에 주소를 읽는 방식으로 바꾸면 같은 결과물을 모든 환경에 쓸 수 있지만, 그러면 주소 목록을 누가 바꿀 수 있는지가 보안 문제가 됩니다 — 그 목록을 바꿀 수 있는 사람은 사용자의 브라우저에서 임의의 코드를 실행시킬 수 있기 때문입니다.",
          },
        ],
      },
      {
        id: "runtime",
        label: "비동기 경계와 실패 처리",
        stack: "React · 동적 import · ErrorBoundary",
        files: [
          {
            path: "oms-shell/src/index.js + bootstrap.js",
            treePaths: ["oms-shell/src/index.js", "oms-shell/src/bootstrap.js"],
            lang: "jsx",
            highlightLines: [8, 16],
            highlightNote:
              "파일을 둘로 나누는 이유입니다. 이상해 보이지만 이 구조에서는 사실상 필수입니다.",
            code: `// ── src/index.js ───────────────────────────────────
// 이 한 줄이 "비동기 경계"를 만듭니다.
// webpack 문서는 청크 로딩 없이 원격 모듈을 쓰는 것은
// 불가능하다고 적고, 비동기 경계를 쓸 것을
// 강력히 권장한다고 밝힙니다.
// 이 경계가 없으면 공유 스코프가 준비되기 전에
// 코드가 실행되어 초기화 오류가 납니다.
import('./bootstrap');

// ── src/bootstrap.js ───────────────────────────────
// 여기서부터가 진짜 시작입니다.
// 이 시점에는 공유 스코프가 준비되어 있습니다.
import { createRoot } from 'react-dom/client';
import { Shell } from './Shell';

createRoot(document.getElementById('root')).render(<Shell />);

// ── 대안: eager ────────────────────────────────────
// 공유 모듈을 비동기 청크에 넣지 않고
// 동기적으로 제공하는 설정도 있습니다.
// webpack 문서는 그 방식이 모듈을 비동기 청크에 넣지 않고
// 동기적으로 제공한다고 설명하면서,
// 제공되는 모듈과 폴백 모듈이 항상 다운로드되므로
// 주의하라고 적습니다.
// 즉 경계를 없앤 대가를 용량으로 치릅니다.`,
            does:
              "실제 시작 코드를 동적 import 뒤로 미뤄 공유 스코프가 준비될 시간을 만듭니다.",
            connects:
              "이 경계 뒤에서만 원격 모듈을 안전하게 가져올 수 있습니다.",
            principle:
              "공유 스코프를 맞추는 일이 먼저이고 애플리케이션 코드가 나중입니다. 파일을 나누는 것이 그 순서를 강제합니다.",
            production:
              "이 경계 때문에 첫 화면이 한 번의 네트워크 왕복만큼 늦어집니다. 로딩 표시를 HTML 에 미리 넣어 두지 않으면 그동안 빈 화면이 보이고, 네트워크가 느린 환경에서는 그 시간이 길어집니다.",
          },
          {
            path: "oms-shell/src/SettlementSlot.jsx",
            lang: "jsx",
            highlightLines: [11, 12, 13, 14, 15, 21, 22],
            highlightNote:
              "원격이 뜨지 않을 때를 다루는 부분입니다. 이것이 없으면 조각 하나의 장애가 전체를 멈춥니다.",
            code: `// 원격 모듈은 네트워크 너머에 있습니다.
// 상대가 배포 중이거나, 주소가 바뀌었거나,
// 네트워크가 끊기면 불러올 수 없습니다 —
// webpack 문서도 불러오지 못한 스크립트가
// ScriptExternalLoadError 로 거부된다고 적습니다.
// 그래서 실패를 다루는 것이 선택이 아닙니다.
const SettlementApp = lazy(() => import('settlement/App'));

export function SettlementSlot() {
  return (
    <ErrorBoundary
      fallback={
        <p role="status">
          정산 화면을 불러오지 못했습니다.{' '}
          <button onClick={() => location.reload()}>다시 시도</button>
        </p>
      }
    >
      {/* 받는 동안 보여 줄 것. 레이아웃이 흔들리지 않도록
          최종 화면과 비슷한 크기를 차지하게 합니다. */}
      <Suspense fallback={<SettlementSkeleton />}>
        <SettlementApp />
      </Suspense>
    </ErrorBoundary>
  );
}`,
            does:
              "원격 모듈을 지연 로드하고, 로딩 중과 실패 시의 화면을 각각 정합니다.",
            connects:
              "import('settlement/App') 이 빌드 설정의 remotes 를 통해 해석됩니다.",
            principle:
              "네트워크 너머의 코드는 실패할 수 있습니다. 실패가 그 자리에만 머물게 하는 것이 독립성의 나머지 절반입니다.",
            production:
              "오류 경계만으로는 부족합니다. 어떤 원격이 얼마나 자주 실패하는지 셸에서 기록해야 하고, 그러지 않으면 특정 조각이 간헐적으로 안 뜨는 상황을 아무도 모릅니다. 또 실패한 원격을 계속 다시 시도하면 느린 네트워크에서 상황이 더 나빠지므로 재시도 횟수를 제한해야 합니다.",
          },
        ],
      },
    ],
    omitted: [
      "원격 주소를 실행 시점에 결정하는 동적 원격 구성",
      "타입 정의를 원격끼리 공유하는 방법",
      "서버 렌더링과 함께 쓰는 구성",
      "공유 라이브러리 버전 충돌의 실제 디버깅 절차",
      "번들러별(Vite, Rspack 등) 구현 차이",
    ],
  },

  changes: [
    {
      id: "duplicate-react",
      label: "React 중복",
      trigger: "네 조각이 React 를 각자 내려받고 있습니다.",
      before:
        "조각마다 자기 번들에 React 가 들어 있어 같은 코드를 네 번 받았습니다.",
      impactPoint:
        "양쪽 shared에 React를 등록하고 공유 스코프와 호환 버전을 맞춘 뒤 중복 로드를 확인합니다.",
      touched: [
        { path: "각 조각의 webpack.config.js", why: "shared 를 추가합니다." },
        { path: "oms-shell/webpack.config.js", why: "같은 설정을 넣습니다." },
      ],
      untouched: [
        { path: "애플리케이션 코드", why: "그대로입니다." },
      ],
      caveat:
        "공유하기로 하는 순간 버전 제약이 생깁니다. webpack 문서는 requiredVersion 이 결정하며 소비자가 스코프 안에서 자기 범위를 만족하는 가장 높은 버전을 받는다고 적고, 이미 로드된 버전은 결코 교체되지 않는다고 설명합니다. 그래서 한 팀이 메이저 버전을 올리려면 다른 팀들과 맞춰야 하고, 자율성이 그만큼 줄어듭니다 — 용량과 자율성이 정면으로 맞바뀌는 자리입니다.",
      condition:
        "양쪽에 같은 공유 설정이 있어야 합니다. 한쪽만 있으면 중복이 남습니다.",
      versus:
        "공통 패키지로 뺐다면 용량은 줄지만 바꿀 때마다 전부 다시 빌드해야 했습니다.",
    },
    {
      id: "add-remote",
      label: "원격 앱 추가",
      trigger: "다섯 번째 조각을 추가합니다.",
      before:
        "예제의 셸은 webpack 설정의 remotes에 원격 이름과 주소를 선언합니다. 네 개 앱이 이미 연결돼 있습니다.",
      impactPoint:
        "새 앱에서 모듈을 노출하고 셸에 원격 이름과 로딩 위치를 추가합니다. 정적 설정을 변경했으므로 셸도 다시 빌드합니다.",
      touched: [
        { path: "새 앱의 webpack.config.js", why: "노출할 모듈과 공유 라이브러리를 설정합니다." },
        { path: "oms-shell/webpack.config.js", why: "remotes에 새 앱의 이름과 진입점 주소를 등록합니다." },
        { path: "oms-shell/src/", why: "새 경로에서 모듈을 불러오고 로딩·실패 화면을 제공합니다." },
      ],
      untouched: [
        { path: "다른 조각들", why: "영향 없습니다." },
      ],
      caveat:
        "새 앱이 준비되기 전에 셸을 배포하면 로드에 실패할 수 있습니다. 셸과 새 앱의 배포 순서, 모듈 이름, 공유 버전 범위를 점검합니다.",
      condition:
        "기존 앱의 공개 모듈 이름과 공유 의존성 계약이 유지되어야 합니다.",
      versus:
        "주소 목록과 라우팅을 실행 시점에 읽도록 설계한 셸이라면 일부 추가 작업은 구성 변경만으로 처리할 수 있습니다.",
    },
    {
      id: "remote-down",
      label: "원격 로드 실패",
      trigger: "배송 앱을 배포하는 중 remoteEntry.js가 404를 반환합니다.",
      before:
        "셸이 배송 앱을 지연 로드하지만 해당 영역에 오류 경계가 없어 실패가 상위 화면으로 전파됩니다.",
      impactPoint:
        "배송 영역의 오류를 격리해 나머지 화면은 유지하고, 배포 경로를 복구합니다.",
      touched: [
        { path: "oms-shell/src/ShippingSlot.jsx", why: "배송 앱을 감싸는 오류 경계와 재시도 안내를 추가합니다." },
        { path: "배송 앱 배포 파일", why: "기존 주소에서 remoteEntry.js와 연결된 청크가 제공되도록 복구합니다." },
      ],
      untouched: [
        { path: "oms-shell/webpack.config.js", why: "등록된 주소가 정확하고 배포 파일만 누락된 상황입니다." },
      ],
      caveat:
        "webpack 문서는 불러오지 못한 스크립트가 ScriptExternalLoadError 로 거부된다고 적습니다. 네트워크 너머의 코드이므로 이 실패는 예외가 아니라 정상적인 가능성이며, 다루지 않으면 조각 하나의 배포 실수가 전체 화면을 멈추게 합니다 — 따로 배포하는데 함께 죽는 가장 나쁜 조합이 됩니다.",
      condition:
        "모든 원격 자리에 경계가 있어야 합니다. 하나라도 빠지면 거기서 전체가 멈춥니다.",
      versus:
        "하나의 번들이었다면 이 실패가 없지만, 대신 조각을 따로 배포할 수도 없었습니다.",
    },
  ],

  pros: [
    {
      claim: "독립 배포를 유지하면서 공통 코드의 중복을 줄일 수 있습니다",
      because:
        "webpack 문서는 공유 모듈을 빌드가 공유 스코프에 제공하면서 동시에 그 스코프에서 소비하는 모듈이라고 설명하며, 자기만의 사본을 번들에 넣는 대신이라고 적습니다.",
      unless:
        "양쪽에 같은 공유 설정이 있어야 하고, 버전 범위가 겹쳐야 합니다.",
    },
    {
      claim: "쓰는 쪽을 다시 빌드하지 않아도 됩니다",
      because:
        "webpack 문서는 원격 모듈을 현재 빌드의 일부가 아니라 실행 시점에 원격 컨테이너에서 불러오는 모듈이라고 설명합니다.",
      unless:
        "내보내는 모듈의 모양이 바뀌면 쓰는 쪽이 깨집니다. 빌드 시점에는 모릅니다.",
    },
    {
      claim: "직접 만들 것이 줄어듭니다",
      because:
        "스크립트 로딩, 중복 제거, 버전 결정을 번들러가 맡습니다.",
      unless:
        "그만큼 번들러에 묶입니다. 설정의 의미를 모르면 디버깅이 어렵습니다.",
    },
    {
      claim: "조각 단위로 코드를 나눠 받습니다",
      because:
        "쓰이는 조각만 실제로 내려옵니다. 들어가지 않은 화면의 코드는 받지 않습니다.",
      unless:
        "그만큼 화면을 열 때 기다리는 시간이 생깁니다.",
    },
  ],

  cons: [
    {
      claim: "버전 불일치가 실행 시점에 드러납니다",
      because:
        "webpack 문서는 이미 로드된 버전은 결코 교체되지 않는다고 적고, 나중에 새로 제공된 것은 경고 없이 무시된다고 설명합니다.",
      unless:
        "버전 범위를 좁게 맞추면 줄어듭니다. 대신 팀의 자율성이 줄어듭니다.",
    },
    {
      claim: "원격이 뜨지 않으면 그 화면이 비어 버립니다",
      because:
        "webpack 문서는 불러오지 못한 스크립트가 ScriptExternalLoadError 로 거부된다고 적습니다.",
      unless:
        "오류 경계와 대체 화면을 두면 그 자리에만 머뭅니다. 두지 않으면 전체가 멈춥니다.",
    },
    {
      claim: "초기화 순서를 신경 써야 합니다",
      because:
        "webpack 문서는 청크 로딩 없이 원격 모듈을 쓰는 것은 불가능하다고 적고 비동기 경계를 강력히 권장하며, 컨테이너를 동적으로 연결하기 전에 먼저 로드해 두어야 한다고 설명합니다.",
      unless:
        "진입점을 둘로 나누는 관례를 따르면 대부분 해결됩니다.",
    },
    {
      claim: "빌드 시점의 안전망이 없습니다",
      because:
        "내보낸 모듈의 모양이 바뀌어도 쓰는 쪽의 빌드는 성공합니다. 깨지는 것은 사용자의 브라우저에서입니다.",
      unless:
        "타입 선언을 따로 배포하거나 통합 테스트를 두면 완화됩니다. 자동으로 되지는 않습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "마이크로 프론트엔드를 이미 하기로 했을 때",
        why:
          "중복 다운로드와 빌드 시점 결합이라는 두 문제를 한 설정으로 다룹니다.",
      },
      {
        case: "조각 수가 늘어 공통 라이브러리 중복이 실제로 문제가 될 때",
        why:
          "공유 스코프가 그 비용을 직접 줄입니다.",
      },
      {
        case: "오래된 앱을 조각씩 새 앱으로 옮길 때",
        why:
          "두 앱이 공존하면서 화면 단위로 넘길 수 있습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "앱이 하나일 때",
        why:
          "나눌 대상이 없습니다. 설정과 초기화 복잡도만 늘어납니다.",
      },
      {
        case: "조각들이 항상 함께 배포될 때",
        why:
          "실행 시점에 합칠 이유가 없습니다. 모노레포로 빌드 시점에 합치는 편이 훨씬 단순하고 안전합니다.",
      },
      {
        case: "첫 화면 속도가 가장 중요할 때",
        why:
          "비동기 경계와 원격 로드가 왕복을 늘립니다.",
      },
    ],
    teamNeeds:
      "빌드 시점의 안전망이 없다는 점을 팀이 받아들여야 합니다. 내보낸 모듈의 모양이 바뀌어도 쓰는 쪽의 빌드는 성공하고, 깨지는 것은 사용자의 브라우저에서입니다. 그래서 내보내는 표면을 좁게 유지하고, 타입 선언을 따로 배포하거나 통합 테스트를 두는 규율이 필요합니다. 또 공유 라이브러리의 버전 정책을 누군가 정해야 합니다 — 이것은 팀 하나가 결정할 수 없고, 정하지 않으면 로드 순서에 따라 어떤 버전이 쓰이는지 달라지는 상태가 됩니다.",
    smallProjectCost:
      "이 기능 자체가 목표가 되면 안 됩니다. 독립 배포가 필요하지 않은데 설정만 들이면 초기화 순서, 버전 결정, 원격 실패라는 세 가지 새로운 실패 모드를 얻고 얻는 것은 없습니다. 조각들이 늘 함께 배포된다면 모노레포로 빌드 시점에 합치는 쪽이 훨씬 단순하고, 그 단순함이 실제 운영에서는 더 큰 값을 합니다.",
  },

  misconceptions: [
    {
      claim: "모듈 페더레이션을 쓰면 마이크로 프론트엔드가 된다.",
      verdict: "아니요",
      explanation:
        "이것은 모듈을 실행 시점에 주고받게 해 주는 도구이고, 마이크로 프론트엔드는 팀이 독립적으로 전달하기 위한 구조입니다. 설정을 넣어도 한 팀이 모든 조각을 관리하고 늘 함께 배포한다면 달라지는 것은 번들 구성뿐입니다. 반대로 이 기능 없이도 — 스크립트를 직접 불러 붙이는 방식으로 — 마이크로 프론트엔드를 할 수 있습니다. 도구와 구조를 같은 것으로 보면 필요 없는 복잡도를 들이게 됩니다.",
    },
    {
      claim: "shared 에 넣으면 버전이 알아서 맞춰진다.",
      verdict: "아니요",
      explanation:
        "webpack의 shared 설정만으로 버전이 호환되지는 않습니다. 같은 공유 스코프에 여러 버전이 있을 수 있습니다. singleton을 켜면 한 버전만 사용하므로 요구 범위가 어긋날 때 경고가 나거나 strictVersion 설정에 따라 오류가 발생할 수 있습니다.",
    },
    {
      claim: "원격이 안 떠도 다른 화면은 멀쩡하다.",
      verdict: "아니요",
      explanation:
        "그렇게 만들어야 그렇습니다. webpack 문서는 불러오지 못한 스크립트가 ScriptExternalLoadError 로 거부된다고 적습니다. 오류 경계로 감싸지 않으면 그 예외가 위로 올라가 화면 전체를 멈추게 하고, 결과적으로 따로 배포하는데 함께 죽는 가장 나쁜 조합이 됩니다.",
    },
    {
      claim: "진입점 파일을 둘로 나누는 것은 관례일 뿐이다.",
      verdict: "아니요",
      explanation:
        "초기화 순서 때문에 필요한 구조입니다. webpack 문서는 청크 로딩 없이 원격 모듈을 쓰는 것은 불가능하다고 적고 비동기 경계를 강력히 권장합니다. 경계가 없으면 공유 스코프가 준비되기 전에 코드가 실행됩니다. 공유 모듈을 동기적으로 제공하는 설정으로 피할 수도 있지만, 같은 문서가 그 경우 제공되는 모듈과 폴백 모듈이 항상 다운로드되므로 주의하라고 적습니다 — 경계를 없앤 대가를 용량으로 치르는 셈입니다.",
    },
    {
      claim: "컨테이너 이름은 아무렇게나 지어도 된다.",
      verdict: "아니요",
      explanation:
        "webpack 문서는 두 빌드가 같은 이름을 쓰면 공유 모듈 런타임에게 서로 구분되지 않는다고 적고, 런타임에 조용히 충돌할 수 있다고 설명합니다. '조용히'가 핵심입니다 — 빌드도 성공하고 오류 메시지도 없으며, 증상은 '어떤 조각의 상태가 이상하다'처럼 전혀 다른 모습으로 나타납니다.",
    },
  ],

  related: [
    {
      slug: "micro-frontends",
      relation: "이 도구가 실현하려는 구조입니다. 먼저 읽는 편이 좋습니다.",
    },
    {
      slug: "monorepo",
      relation:
        "대비. 빌드 시점에 합치는 것과 실행 시점에 합치는 것의 차이입니다.",
    },
    {
      slug: "csr-spa",
      relation: "전제. 브라우저에서 모듈을 비동기로 불러오는 구조 위에 있습니다.",
    },
    {
      slug: "islands",
      relation:
        "비교. 둘 다 코드를 조각내 받지만, 기준이 배포 단위와 상호작용 영역으로 다릅니다.",
    },
    {
      slug: "service-di",
      relation:
        "연결. 실행 시점에 구현을 끼워 넣는다는 발상이 닮아 있습니다.",
    },
  ],

  takeaways: [
    "따로 빌드된 결과물이 서로를 컨테이너로 참조합니다. 쓰는 쪽의 번들에는 상대의 코드가 들어가지 않습니다.",
    "공유 스코프 안에서도 여러 버전이 공존할 수 있습니다. 중복 다운로드가 줄었는지는 실제 네트워크 기록으로 확인합니다.",
    "requiredVersion은 요구하는 버전 범위를, singleton은 한 버전만 쓸지를 정합니다. 호환되지 않을 때의 동작은 strictVersion과 대체 모듈 유무에도 달려 있습니다.",
    "원격은 네트워크 너머에 있으므로 실패할 수 있습니다. 오류 경계가 없으면 조각 하나가 전체를 멈춥니다.",
    "도구이지 아키텍처가 아닙니다. 조각들이 늘 함께 배포된다면 빌드 시점에 합치는 쪽이 훨씬 단순합니다.",
  ],

  quiz: [
    {
      question:
        "셸의 remotes 에 정산 조각의 주소를 적었습니다. 정산 조각을 다시 배포하면 셸은 어떻게 될까요?",
      options: [
        "셸도 다시 빌드하고 배포해야 합니다",
        "셸은 그대로 둡니다 — 셸의 번들에는 주소만 있고 조각의 코드가 없어, 실행 시점에 새 버전을 가져옵니다",
        "셸의 캐시를 비워야 합니다",
        "두 빌드를 같은 시점에 올려야 합니다",
      ],
      answerIndex: 1,
      explanation:
        "webpack 문서는 원격 모듈을 현재 빌드의 일부가 아니라 실행 시점에 원격 컨테이너에서 불러오는 모듈이라고 설명합니다. 셸의 번들에 들어가는 것은 코드가 아니라 이름과 주소뿐이므로, 조각을 열 번 배포해도 셸은 한 글자도 바뀌지 않습니다. 이것이 공통 패키지를 의존하는 방식과 결정적으로 다른 점입니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "두 앱에서 같은 공유 스코프의 React에 singleton을 설정했지만 서로 다른 메이저 버전을 요구합니다. 무엇을 확인해야 할까요?",
      options: [
        "런타임이 두 버전을 자동으로 호환시킵니다",
        "한 버전만 쓰게 되므로 각 앱의 호환 범위와 strictVersion 설정, 실행 중 경고와 오류를 확인합니다",
        "빌드가 실패합니다",
        "더 높은 버전이 무조건 쓰입니다",
      ],
      answerIndex: 1,
      explanation:
        "singleton은 같은 스코프에서 한 버전만 쓰게 할 뿐 서로 다른 메이저 버전의 호환성을 보장하지 않습니다. 요구 범위를 만족하지 못하면 설정에 따라 경고나 실행 오류가 발생할 수 있습니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "진입점을 index.js 와 bootstrap.js 로 나누고 index.js 에서 동적 import 만 하는 이유는 무엇일까요?",
      options: [
        "파일을 작게 유지하기 위한 관례입니다",
        "비동기 경계를 만들어 공유 스코프가 준비된 뒤에 애플리케이션 코드가 실행되게 하기 위해서입니다",
        "번들 크기를 줄이기 위해서입니다",
        "테스트를 쉽게 하기 위해서입니다",
      ],
      answerIndex: 1,
      explanation:
        "webpack 문서는 청크 로딩 없이 원격 모듈을 쓰는 것은 불가능하다고 적고 비동기 경계를 쓸 것을 강력히 권장합니다. 경계가 없으면 공유 스코프가 맞춰지기 전에 코드가 돌기 시작해 초기화 오류가 납니다. 공유 모듈을 동기적으로 제공하는 설정으로 피할 수도 있지만, 그 경우 제공되는 모듈과 폴백 모듈이 항상 다운로드된다고 같은 문서가 경고합니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
  ],

  sources: [
    {
      title: "Module Federation",
      author: "webpack 공식 문서",
      url: "https://webpack.js.org/concepts/module-federation/",
      helpsWith: "webpack에서 따로 빌드한 모듈을 컨테이너를 통해 제공하고 불러오는 방법을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Module Federation — Getting Started",
      author: "Module Federation 공식 사이트 (module-federation.io)",
      url: "https://module-federation.io/guide/start/index.html",
      helpsWith: "독립 빌드 간 모듈 공유의 개념과 사용 사례를 소개합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "ModuleFederationPlugin",
      author: "webpack",
      url: "https://webpack.js.org/plugins/module-federation-plugin/",
      helpsWith: "공유 라이브러리의 버전 범위와 singleton, strictVersion 설정에 따른 동작을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
