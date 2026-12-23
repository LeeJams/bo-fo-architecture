import type { Architecture } from "../types";

export const featureSliced: Architecture = {
  slug: "feature-sliced",
  title: "기능 단위 분할 설계",
  englishTitle: "Feature-Sliced Design (FSD)",
  domain: "frontend",
  category: "code-organization",
  difficulty: "core",
  concern: "code-structure",
  readingMinutes: 18,

  oneLiner:
    "코드를 '무엇인가'(components, hooks)가 아니라 '무엇에 대한 것인가'(주문, 배송)로 먼저 나누고, 그 위에 책임의 층을 세워 import 방향을 한쪽으로 고정하는 방식입니다.",
  solves:
    "폴더는 components·hooks·utils 로 깔끔한데 정작 '주문 기능을 고치려면 어디를 봐야 하는가'에 답할 수 없고, 아무 파일이나 아무 파일을 import 하면서 순환 참조와 의도치 않은 영향이 쌓이는 상황을 해결합니다.",
  coreIdea:
    "두 축으로 나눕니다 — 가로로는 책임의 층(앱·페이지·위젯·기능·엔티티·공유), 세로로는 업무 영역(주문·배송·정산). 그리고 층 사이의 import 는 아래쪽으로만 허용합니다.",
  classificationNote:
    "이름 그대로 '방법론'이지 라이브러리가 아닙니다. 공식 문서도 프론트엔드 애플리케이션을 짜기 위한 아키텍처 방법론이며 코드를 조직하는 규칙과 관례의 모음이라고 설명합니다. 그래서 어떤 프레임워크에서도 쓸 수 있고, 반대로 도구가 강제해 주지도 않습니다.",
  combinesWith: [
    {
      slug: "component-based",
      note: "바탕. 컴포넌트로 나눈 뒤 그 컴포넌트들을 어디에 둘지의 문제입니다.",
    },
    {
      slug: "layered",
      note: "같은 생각의 서버 쪽 판본. 층과 의존 방향이라는 발상이 대응됩니다.",
    },
    {
      slug: "monorepo",
      note: "조합. 경계가 커지면 층과 슬라이스를 패키지로 떼어 낼 수 있습니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 서비스가 2년째입니다. 폴더는 components/, hooks/, utils/, api/, types/ 로 교과서처럼 나뉘어 있습니다. 그런데 새로 온 동료가 '정산 금액 계산 로직을 고쳐 달라'는 요청을 받고 30분째 파일을 찾고 있습니다 — utils/calc.ts 인지, hooks/useSettlement.ts 인지, components/Settlement/helpers.ts 인지. 결국 셋 다 조금씩 관련이 있었습니다. 더 나쁜 것은 그중 하나를 고치자 주문 목록 화면이 깨진 것입니다. utils/calc.ts 를 주문 쪽에서도 import 하고 있었고, 아무도 그 사실을 몰랐습니다.",
    badCode: {
      lang: "text",
      caption:
        "기술 종류로 나눈 폴더. 각 폴더 안에서 업무 영역이 전부 섞입니다.",
      code: `src/
├─ components/
│  ├─ OrderTable.tsx        ← 주문
│  ├─ ShippingBadge.tsx     ← 배송
│  ├─ SettlementChart.tsx   ← 정산
│  ├─ Button.tsx            ← 공용
│  └─ ... 140개
├─ hooks/
│  ├─ useOrders.ts          ← 주문
│  ├─ useSettlement.ts      ← 정산
│  └─ ... 60개
├─ utils/
│  ├─ calc.ts               ← 주문? 정산? 둘 다?
│  └─ ... 40개
└─ api/
   └─ ... 30개

문제 1. "정산을 고친다"가 네 폴더를 오가는 일이 됩니다.
       관련된 것들이 서로 가장 먼 곳에 흩어져 있습니다.

문제 2. 어디서 무엇을 import 하든 막히지 않습니다.
       utils/calc.ts 를 누가 쓰고 있는지 알 방법이
       전체 검색밖에 없고, 고치면 무엇이 깨지는지
       고쳐 보기 전에는 모릅니다.

문제 3. 기능 하나를 지우는 것이 불가능에 가깝습니다.
       "정산 기능을 뺀다"가 140개 파일 중
       어느 것을 지우는 일인지 아무도 말하지 못합니다.`,
    },
    painPoints: [
      {
        title: "관련된 것들이 가장 먼 곳에 흩어집니다",
        detail:
          "하나의 기능을 이루는 화면·상태·호출·타입이 네 폴더로 갈라집니다. 함께 바뀌는 것들이 함께 있지 않다는 뜻입니다.",
      },
      {
        title: "의존 방향에 규칙이 없습니다",
        detail:
          "어떤 파일이든 어떤 파일을 import 할 수 있습니다. 그래서 순환 참조가 생기고, 공용 유틸이 특정 화면을 알게 되는 역전도 일어납니다.",
      },
      {
        title: "영향 범위를 미리 알 수 없습니다",
        detail:
          "고치려는 파일을 누가 쓰는지 알려면 전체를 검색해야 합니다. 검색으로 찾은 것이 전부인지도 확신할 수 없습니다.",
      },
      {
        title: "기능 단위로 지우거나 떼어 낼 수 없습니다",
        detail:
          "기능의 경계가 폴더로 표현되어 있지 않으므로, 제거나 분리가 '전부 찾아내기'부터 시작하는 작업이 됩니다.",
      },
    ],
    resolution:
      "Feature-Sliced Design 공식 문서는 이것을 프론트엔드 애플리케이션을 짜기 위한 아키텍처 방법론이라고 정의하며, 간단히 말해 코드를 조직하는 규칙과 관례의 모음이라고 설명합니다. 두 축이 핵심입니다 — 문서는 레이어 다음에 오는 것이 업무 도메인으로 코드를 나누는 슬라이스라고 적고, 레이어의 요령은 한 레이어의 모듈이 엄격히 아래에 있는 레이어의 모듈만 알고 import 할 수 있다는 것이라고 설명합니다. 그 결과 '무엇을 고치면 무엇이 영향받는가'가 폴더 구조만으로 답해집니다.",
  },

  components: [
    {
      name: "레이어 (Layers)",
      role:
        "책임의 크기로 나눈 가로 축입니다. 공식 문서는 책임과 의존이 가장 많은 것에서 가장 적은 것 순으로 배열된다고 설명합니다.",
      notResponsibleFor: [
        "업무 영역을 나누는 일 — 그것은 슬라이스의 몫입니다",
      ],
      connects:
        "위 레이어가 아래 레이어를 import 합니다. 반대는 금지됩니다.",
      inOms:
        "app / pages / widgets / features / entities / shared 여섯 개를 씁니다.",
    },
    {
      name: "슬라이스 (Slices)",
      role:
        "업무 도메인으로 나눈 세로 축입니다. 공식 문서는 레이어가 응집도가 높은 모듈 묶음인 슬라이스로 이루어진다고 적습니다.",
      notResponsibleFor: [
        "같은 레이어의 다른 슬라이스를 쓰는 일 — 금지됩니다",
      ],
      connects:
        "아래 레이어의 슬라이스만 쓸 수 있습니다. 옆은 볼 수 없습니다.",
      inOms:
        "entities 레이어에 order / shipment / settlement 슬라이스가 있습니다.",
    },
    {
      name: "세그먼트 (Segments)",
      role:
        "슬라이스 안을 목적으로 나눕니다. 공식 문서는 세그먼트가 코드를 그 목적에 따라 묶는다고 설명합니다.",
      notResponsibleFor: [],
      connects:
        "문서는 이름이 표준으로 제약되지는 않지만 가장 흔한 목적에 대한 몇 가지 관례적 이름이 있다고 적으며 ui·api·model·lib·config 를 듭니다.",
      inOms:
        "entities/order/ 안에 ui/, api/, model/ 이 들어갑니다.",
    },
    {
      name: "공개 API (index 파일)",
      role:
        "슬라이스가 바깥에 내보이는 것만 정합니다. 안쪽 파일을 직접 import 하지 못하게 합니다.",
      notResponsibleFor: [],
      connects:
        "다른 슬라이스는 이 입구만 봅니다. 그래서 내부 구조를 바꿔도 바깥이 깨지지 않습니다.",
      inOms:
        "entities/order/index.ts 가 OrderCard 와 useOrder 만 내보냅니다.",
    },
    {
      name: "import 규칙 검사",
      role:
        "방향 규칙을 사람이 아니라 도구가 지키게 합니다. 방법론 자체는 강제하지 않습니다.",
      notResponsibleFor: [],
      connects:
        "린트 규칙이 import 경로를 보고 레이어 순서를 확인합니다.",
      inOms:
        "features 가 pages 를 import 하면 린트가 막습니다.",
    },
  ],

  diagram: {
    runtimeHeading: "앱에서 화면과 기능을 거쳐 공통 코드까지 내려갑니다.",
    dependencyHeading: "위 레이어가 아래 레이어의 공개 API만 가져옵니다.",
    cols: 3,
    rows: 6,
    nodes: [
      {
        icon: "app",
        id: "app",
        label: "app",
        sublabel: "라우팅 · 진입점 · 전역 설정",
        kind: "external",
        col: 0,
        row: 0,
        colSpan: 2,
        detail:
          "공식 문서는 이 레이어가 앱을 돌아가게 하는 모든 것 — 라우팅, 진입점, 전역 스타일, 프로바이더 — 이라고 설명합니다. 슬라이스를 갖지 않고 세그먼트로 바로 나뉩니다.",
      },
      {
        icon: "view",
        id: "pages",
        label: "pages",
        sublabel: "전체 화면",
        kind: "inbound",
        col: 0,
        row: 1,
        colSpan: 2,
        detail:
          "문서는 전체 페이지나 중첩 라우팅에서의 큰 부분이라고 설명합니다. 아래 것들을 조립하는 자리입니다.",
      },
      {
        icon: "tile",
        id: "widgets",
        label: "widgets",
        sublabel: "자기 완결적 큰 덩어리",
        kind: "inbound",
        col: 0,
        row: 2,
        colSpan: 2,
        detail:
          "문서는 보통 하나의 유스케이스 전체를 전달하는, 크고 자기 완결적인 기능 또는 UI 덩어리라고 설명합니다.",
      },
      {
        icon: "focus",
        id: "features",
        label: "features",
        sublabel: "재사용되는 제품 기능",
        kind: "core",
        col: 0,
        row: 3,
        colSpan: 2,
        detail:
          "문서는 사용자에게 업무적 가치를 주는 행위, 즉 제품 기능 전체의 재사용되는 구현이라고 설명하며, 모든 것이 feature 일 필요는 없다고 덧붙입니다.",
      },
      {
        icon: "model",
        id: "entities",
        label: "entities",
        sublabel: "업무 대상",
        kind: "domain",
        col: 0,
        row: 4,
        colSpan: 2,
        detail:
          "문서는 프로젝트가 다루는 업무 엔티티, 예를 들어 user 나 product 라고 설명합니다.",
      },
      {
        icon: "glue",
        id: "shared",
        label: "shared",
        sublabel: "업무와 무관한 재사용 코드",
        kind: "store",
        col: 0,
        row: 5,
        colSpan: 2,
        detail:
          "문서는 재사용 가능한 기능, 특히 프로젝트나 업무의 특수성에서 분리된 것이라고 설명합니다. app 과 마찬가지로 슬라이스를 갖지 않습니다.",
      },
      {
        icon: "rules",
        id: "rule",
        label: "방향 규칙",
        sublabel: "하위 레이어 참조",
        kind: "outbound",
        col: 2,
        row: 1,
        detail:
          "문서는 한 레이어의 모듈이 엄격히 아래 레이어의 모듈만 알고 import 할 수 있다고 적고, 같은 레이어의 다른 슬라이스는 쓸 수 없으며 이것이 높은 응집도와 낮은 결합도에 도움이 된다고 설명합니다.",
      },
      {
        icon: "folder",
        id: "slices",
        label: "슬라이스",
        shortLabel: "기능별 슬라이스",
        sublabel: "order · shipment · settlement",
        kind: "core",
        col: 2,
        row: 4,
        detail:
          "각 레이어가 업무 영역으로 다시 나뉩니다. 가로가 책임, 세로가 영역 — 이 두 축이 FSD 의 전부입니다.",
      },
    ],
    runtimeEdges: [
      { from: "app", to: "pages", kind: "runtime", label: "페이지 진입" },
      { from: "pages", to: "widgets", kind: "runtime", label: "위젯 배치" },
      { from: "pages", to: "features", kind: "runtime", label: "기능 사용" },
      { from: "widgets", to: "features", kind: "runtime", label: "기능 조합" },
      { from: "features", to: "entities", kind: "runtime", label: "주문 처리" },
      { from: "entities", to: "shared", kind: "runtime", label: "공통 코드 사용" },
      { from: "widgets", to: "shared", kind: "runtime", label: "공통 UI 사용" },
    ],
    dependencyEdges: [
      { from: "app", to: "pages", kind: "dependency" },
      { from: "pages", to: "widgets", kind: "dependency" },
      { from: "pages", to: "features", kind: "dependency" },
      { from: "widgets", to: "features", kind: "dependency" },
      { from: "features", to: "entities", kind: "dependency" },
      { from: "entities", to: "shared", kind: "dependency" },
      { from: "widgets", to: "shared", kind: "dependency" },
      { from: "pages", to: "entities", kind: "dependency" },
      { from: "features", to: "shared", kind: "dependency" },
    ],
    runtimeNote:
      "주문 화면을 조립하는 예입니다. app이 페이지를 열면 페이지는 위젯과 기능을 조합합니다. 위젯은 공통 UI를 바로 사용할 수도 있습니다.",
    dependencyNote:
      "import 방향과 의존 방향이 같습니다. 이것이 이 방법론이 주는 핵심 성질입니다 — 코드를 읽지 않고 경로만 보고도 의존을 알 수 있습니다. 다만 공식 문서가 적듯 app 과 shared 는 이 규칙의 예외이고, 두 레이어 안에서는 세그먼트끼리 자유롭게 import 할 수 있습니다. 그리고 이 규칙 전체를 방법론이 강제하지는 않으므로, 린트로 검사하지 않으면 한 달 만에 무너집니다.",
    groups: [
      {
        shortLabel: "슬라이스",
        label: "슬라이스로 나뉘는 레이어",
        fromCol: 0,
        toCol: 1,
        fromRow: 1,
        toRow: 4,
        tone: "core",
      },
    ],
    altText:
      "왼쪽에 app, pages, widgets, features, entities, shared가 위에서 아래로 놓입니다. 가운데 네 레이어가 업무별 슬라이스로 나뉩니다. 오른쪽에는 참조 방향과 슬라이스 예시가 있습니다. 각 레이어는 아래 레이어를 직접 참조할 수 있습니다.",
  },

  flow: [
    {
      action: "앱에서 페이지 진입",
      trace: [["app", "pages"]],
      id: "entry",
      title: "app 이 전체를 묶습니다",
      actor: "app",
      what: "라우팅과 전역 설정이 여기 있습니다. 모든 것을 알 수 있는 유일한 레이어입니다.",
      data: "라우트 정의, 프로바이더.",
      codeLocation: "src/app/",
      failure:
        "전역 상태를 여기 다 몰아넣기 쉽습니다. 그러면 아래 레이어들이 결국 전역을 통해 서로를 알게 되고, 방향 규칙이 우회됩니다.",
      highlight: "app",
    },
    {
      action: "페이지에 위젯과 기능 배치",
      trace: [["pages", "widgets"], ["pages", "features"]],
      id: "page",
      title: "pages 가 화면을 조립합니다",
      actor: "pages",
      what: "아래 레이어의 조각들을 배치합니다. 자기 로직은 거의 갖지 않습니다.",
      data: "widgets 와 features 의 조합.",
      codeLocation: "src/pages/orders/",
      failure:
        "여기에 업무 로직이 쌓이면 재사용이 불가능해집니다. 다른 화면에서 같은 일이 필요할 때 복사하게 됩니다.",
      highlight: "pages",
    },
    {
      action: "위젯에 사용자 동작 조합",
      trace: [["widgets", "features"]],
      id: "widget",
      title: "widgets 가 유스케이스 하나를 담습니다",
      actor: "widgets",
      what: "공식 문서는 보통 하나의 유스케이스 전체를 전달하는 크고 자기 완결적인 덩어리라고 설명합니다.",
      data: "features 와 entities 의 조합.",
      codeLocation: "src/widgets/order-list/",
      failure:
        "widgets 와 features 의 경계가 가장 자주 흐려집니다. 기준은 '혼자 완결되는가'이며, 흐려지면 둘 다 애매한 중간 크기 덩어리가 됩니다.",
      highlight: "widgets",
    },
    {
      action: "기능에서 주문 모델 사용",
      trace: [["features", "entities"]],
      id: "feature",
      title: "features 가 사용자 행위를 담습니다",
      actor: "features",
      what: "문서는 사용자에게 업무적 가치를 주는 행위의 재사용되는 구현이라고 설명합니다.",
      data: "entities 를 읽고 바꿉니다.",
      codeLocation: "src/features/confirm-order/",
      failure:
        "모든 버튼을 feature 로 만들면 폴더만 늘어납니다. 문서도 모든 것이 feature 일 필요는 없다고 적습니다.",
      highlight: "features",
    },
    {
      action: "모델에서 공통 코드 사용",
      trace: [["entities", "shared"]],
      id: "entity",
      title: "entities 가 업무 대상을 정의합니다",
      actor: "entities",
      what: "주문이 무엇인지, 어떻게 보이는지, 어떻게 가져오는지가 여기 모입니다.",
      data: "타입, 조회, 기본 표시 컴포넌트.",
      codeLocation: "src/entities/order/",
      failure:
        "엔티티끼리 참조하고 싶어지는 순간이 반드시 옵니다. 문서는 FSD 에서 엔티티가 슬라이스이며 기본적으로 슬라이스끼리는 서로를 알 수 없다고 적습니다.",
      highlight: "entities",
    },
    {
      action: "공통 UI를 위젯에서 재사용",
      trace: [["widgets", "shared"]],
      id: "shared",
      title: "shared 가 업무와 무관한 것을 담습니다",
      actor: "shared",
      what: "버튼, 날짜 포맷, HTTP 클라이언트처럼 이 프로젝트가 아니어도 되는 것들입니다.",
      data: "재사용 가능한 조각.",
      codeLocation: "src/shared/ui/",
      failure:
        "여기에 업무 개념이 섞여 들어가는 것이 가장 흔한 붕괴입니다. shared 안에 '주문'이라는 단어가 나타나면 그 자리가 잘못된 것입니다.",
      highlight: "shared",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      { path: "app", depth: 1, kind: "dir", note: "슬라이스 없음. 세그먼트만." },
      { path: "routes", depth: 2, kind: "dir" },
      { path: "providers", depth: 2, kind: "dir" },
      { path: "pages", depth: 1, kind: "dir" },
      { path: "orders", depth: 2, kind: "dir", note: "슬라이스." },
      { path: "widgets", depth: 1, kind: "dir" },
      { path: "order-list", depth: 2, kind: "dir" },
      { path: "ui/OrderList.tsx", depth: 3, kind: "file" },
      { path: "features", depth: 1, kind: "dir" },
      { path: "confirm-order", depth: 2, kind: "dir" },
      { path: "index.ts", depth: 3, kind: "file" },
      { path: "filter-orders", depth: 2, kind: "dir" },
      { path: "entities", depth: 1, kind: "dir" },
      { path: "order", depth: 2, kind: "dir" },
      { path: "ui", depth: 3, kind: "dir", note: "세그먼트." },
      { path: "api", depth: 3, kind: "dir" },
      { path: "model", depth: 3, kind: "dir" },
      { path: "index.ts", depth: 3, kind: "file", note: "공개 API." },
      { path: "shipment", depth: 2, kind: "dir" },
      { path: "shared", depth: 1, kind: "dir", note: "슬라이스 없음." },
      { path: "ui", depth: 2, kind: "dir" },
      { path: "api", depth: 2, kind: "dir" },
      { path: "eslint.config.mjs", depth: 0, kind: "file" },
    ],
    rationale: [
      {
        title: "레이어와 슬라이스를 두 축으로 둔 이유",
        detail:
          "한 축으로만 나누면 반드시 한쪽이 흩어집니다. 기술로만 나누면 기능이 흩어지고, 기능으로만 나누면 재사용 가능한 것들이 각 기능 안에 중복됩니다. 두 축을 쓰면 '주문에 관한 것'은 세로로 모이고 '어느 수준의 책임인가'는 가로로 구분되어, 둘 다 찾을 수 있습니다.",
      },
      {
        title: "슬라이스마다 공개 API 를 둔 이유",
        detail:
          "경로가 규칙을 표현해도 안쪽 파일을 직접 import 할 수 있으면 그 규칙이 반쪽입니다. index 파일만 열어 두면 슬라이스 내부를 자유롭게 바꿔도 바깥이 깨지지 않고, '이 슬라이스가 무엇을 제공하는가'가 한 파일에 적힙니다.",
      },
      {
        title: "shared 와 app 에만 슬라이스를 두지 않는 이유",
        detail:
          "두 레이어는 업무 영역으로 나뉘지 않습니다. shared 는 업무를 몰라야 하고, app 은 전부를 알아야 하기 때문입니다. 공식 문서도 이 두 레이어가 슬라이스를 갖지 않고 세그먼트로 바로 나뉘며, import 규칙의 예외라고 적습니다.",
      },
    ],
    alternatives:
      "기능별로만 나누는 단순한 구성 — features/orders/ 아래 전부를 넣는 방식 — 도 흔합니다. 배우기 쉽고 작은 프로젝트에서는 충분하지만, 기능이 늘면 '여러 기능이 함께 쓰는 것'을 어디 둘지가 반복해서 문제가 됩니다. FSD 는 그 자리를 레이어로 미리 정해 둔 것이고, 그만큼 처음에 외울 것이 많습니다.",
    caveat:
      "폴더를 이렇게 만들어 두는 것만으로는 아무것도 지켜지지 않습니다. import 방향 규칙이 이 방법론의 본체인데 폴더는 그것을 강제하지 않으며, 린트로 검사하지 않으면 한 달 만에 features 가 pages 를 import 하고 shared 안에 주문이라는 단어가 생깁니다. 그렇게 되면 폴더 이름만 FSD 인 상태가 되고, 오히려 규칙이 있다고 믿는 만큼 더 위험해집니다.",
  },

  code: {
    intro:
      "주문 확정 기능을 FSD 구조로 배치합니다. 첫 번째 탭은 아래 두 레이어 — entities 와 features — 를 보여 주고, 두 번째 탭은 그것들을 조립하는 위쪽과 규칙을 지키게 하는 설정을 다룹니다. 중요한 것은 각 파일이 '무엇을 import 할 수 있는가'이며, 그것이 파일 위치만으로 정해진다는 점입니다.",
    howToRun:
      "구조 자체는 어떤 번들러에서도 돌아갑니다. 규칙이 실제로 지켜지는지는 린트로만 확인할 수 있으므로, 두 번째 탭의 설정을 넣고 일부러 위쪽 레이어를 import 해 보면 바로 막히는 것을 볼 수 있습니다. 그 실패가 이 방법론이 실제로 작동하고 있다는 유일한 증거입니다.",
    tracks: [
      {
        id: "lower",
        label: "아래 레이어 — entities · features",
        stack: "React 19 · TypeScript · 프레임워크 무관",
        files: [
          {
            path: "src/entities/order/ (슬라이스 전체)",
            treePaths: ["src/entities/order/index.ts"],
            lang: "tsx",
            highlightLines: [17, 24, 25, 42, 43, 44],
            highlightNote:
              "엔티티가 아래만 본다는 점과, 공개 API 가 내보내는 것을 제한한다는 점입니다. 이 두 가지가 슬라이스를 교체 가능하게 만듭니다.",
            code: `// ── entities/order/model/types.ts ──────────────────
// 이 슬라이스는 shared 만 import 할 수 있습니다.
// features 도, 다른 entities 도 볼 수 없습니다.
// 공식 문서는 FSD 에서 엔티티가 슬라이스이며
// 기본적으로 슬라이스끼리는 서로를 알 수 없다고 적습니다.
// 그래서 "주문이 배송 상태를 안다"가 아니라
// 위 레이어가 둘을 조합하는 형태가 됩니다.
export type OrderStatus = "paid" | "shipped" | "done";

export type Order = {
  id: string;
  total: number;
  status: OrderStatus;
};

// ── entities/order/api/getOrder.ts ─────────────────
import { http } from "@/shared/api"; // shared 는 허용
import type { Order } from "../model/types";

export const getOrder = (id: string) =>
  http.get<Order>(\`/orders/\${id}\`);

// ── entities/order/ui/OrderCard.tsx ────────────────
import { Card } from "@/shared/ui"; // shared 는 허용
import type { Order } from "../model/types";

export function OrderCard({ order }: { order: Order }) {
  // 엔티티의 UI 는 "보여 주기"만 합니다.
  // 확정 버튼 같은 "행위"는 features 의 몫입니다.
  return (
    <Card>
      <strong>{order.id}</strong>
      <span>{order.total.toLocaleString()}원</span>
    </Card>
  );
}

// ── entities/order/index.ts ────────────────────────
// 공개 API. 바깥은 이것만 볼 수 있습니다.
// 안쪽 경로를 직접 import 하지 못하게 막으면
// 내부 구조를 바꿔도 바깥이 깨지지 않습니다.
export { OrderCard } from "./ui/OrderCard";
export { getOrder } from "./api/getOrder";
export type { Order, OrderStatus } from "./model/types";`,
            does:
              "주문이라는 업무 대상의 타입, 조회, 기본 표시를 한 슬라이스에 모으고 공개 API 로 내보냅니다.",
            connects:
              "shared 만 import 합니다. 위 레이어들이 이 슬라이스의 index 를 통해 가져다 씁니다.",
            principle:
              "업무 대상에 관한 것이 한곳에 모이고, 그 바깥으로 나가는 통로가 하나뿐입니다.",
            production:
              "엔티티끼리 참조하고 싶어지는 순간이 반드시 옵니다 — 주문 카드에 배송 상태를 같이 보여 달라는 식입니다. 그때 슬라이스를 직접 import 하면 규칙이 깨지므로, 위 레이어에서 조합하거나 공식 문서가 설명하는 교차 참조 수단을 따로 봐야 합니다. 이 상황을 어떻게 다룰지 팀에서 미리 정해 두지 않으면 거기서부터 무너집니다.",
          },
          {
            path: "src/features/confirm-order/",
            treePaths: ["src/features/confirm-order/index.ts"],
            lang: "tsx",
            highlightLines: [7, 8, 9, 22, 32],
            highlightNote:
              "feature 가 entities 를 쓰되 다른 feature 는 쓰지 않는다는 점입니다. 옆을 보지 않는다는 규칙이 여기서 체감됩니다.",
            code: `// ── features/confirm-order/ui/ConfirmOrderButton.tsx ──
// features 는 entities 와 shared 를 쓸 수 있습니다.
// 다른 feature 는 쓸 수 없습니다 — 공식 문서는
// 같은 레이어의 다른 슬라이스를 쓸 수 없으며
// 이것이 높은 응집도와 낮은 결합도에 도움이 된다고 적습니다.
// "필터 기능이 확정 기능을 호출"하는 구조를 미리 막는 규칙입니다.
import { Button } from "@/shared/ui";
import type { Order } from "@/entities/order";
import { confirmOrder } from "../api/confirmOrder";

export function ConfirmOrderButton({
  order,
  onDone,
}: {
  order: Order;
  onDone?: (next: Order) => void;
}) {
  return (
    <Button
      disabled={order.status !== "paid"}
      onClick={async () => {
        const next = await confirmOrder(order.id);
        onDone?.(next);
      }}
    >
      주문 확정
    </Button>
  );
}

// ── features/confirm-order/index.ts ──────────────────
export { ConfirmOrderButton } from "./ui/ConfirmOrderButton";`,
            does:
              "주문을 확정하는 사용자 행위 하나를 버튼과 호출로 묶습니다.",
            connects:
              "entities/order 의 타입을 쓰고, 결과는 콜백으로 위에 알립니다.",
            principle:
              "행위가 대상과 분리됩니다. 주문이 무엇인지는 entities 가, 주문으로 무엇을 하는지는 features 가 압니다.",
            production:
              "결과를 콜백으로 올리고 있는데, 실제로는 서버 상태를 다루는 도구로 무효화하는 편이 낫습니다. 또 실패 처리와 중복 클릭 방지가 빠져 있고, 모든 버튼을 feature 로 만들 필요는 없다는 점 — 공식 문서도 모든 것이 feature 일 필요는 없다고 적습니다 — 을 기억해야 합니다.",
          },
        ],
      },
      {
        id: "upper",
        label: "위 레이어와 규칙 강제",
        stack: "React 19 · TypeScript · ESLint",
        files: [
          {
            path: "src/widgets/order-list/ui/OrderList.tsx",
            lang: "tsx",
            highlightLines: [17, 18, 19],
            highlightNote:
              "조합이 위에서 일어난다는 점입니다. 아래 레이어들이 서로를 모르기 때문에 가능한 구조입니다.",
            code: `// widgets 는 features 와 entities 와 shared 를 씁니다.
// 서로를 모르는 아래 조각들을 "여기서" 합칩니다.
// 주문이 배송을 모르고 배송이 주문을 몰라도,
// 둘을 나란히 보여 주는 일은 이 레이어가 할 수 있습니다.
// 조합의 책임이 위로 올라간다는 것이
// 아래 레이어들을 독립적으로 유지하는 대가이자 방법입니다.
import { OrderCard, type Order } from "@/entities/order";
import { ShipmentBadge } from "@/entities/shipment";
import { ConfirmOrderButton } from "@/features/confirm-order";
import { Stack } from "@/shared/ui";

export function OrderList({ orders }: { orders: Order[] }) {
  return (
    <Stack>
      {orders.map((order) => (
        <div key={order.id}>
          <OrderCard order={order} />
          <ShipmentBadge orderId={order.id} />
          <ConfirmOrderButton order={order} />
        </div>
      ))}
    </Stack>
  );
}`,
            does:
              "주문 카드, 배송 배지, 확정 버튼을 한 줄로 묶어 목록을 만듭니다.",
            connects:
              "세 개의 아래 슬라이스를 공개 API 를 통해 가져옵니다.",
            principle:
              "서로를 모르는 조각들을 아는 것은 위 레이어뿐입니다. 그래서 아래를 떼어 내거나 바꾸기 쉬워집니다.",
            production:
              "배지가 각자 데이터를 가져오면 목록 길이만큼 요청이 생깁니다. 실제로는 위에서 한 번에 가져와 내려 주거나, 서버 상태 도구의 캐시로 묶어야 합니다. 구조가 옳아도 성능은 따로 봐야 하는 문제입니다.",
          },
          {
            path: "eslint.config.mjs (경계 규칙)",
            treePaths: ["eslint.config.mjs"],
            lang: "javascript",
            highlightLines: [4, 5, 10, 11, 12],
            highlightNote:
              "파일 경로로 현재 레이어를 정하고 그보다 상위 레이어를 참조하는 import를 차단합니다.",
            code: `// 파일이 속한 레이어에 따라 허용할 import가 달라집니다.
const LAYERS = ["app", "pages", "widgets", "features", "entities", "shared"];

export default LAYERS.slice(1).map((layer, index) => ({
  files: [\`src/\${layer}/**/*.{ts,tsx,js,jsx}\`],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: LAYERS.slice(0, index + 1).map((upper) => ({
          group: [\`@/\${upper}\`, \`@/\${upper}/**\`],
          message: \`\${layer}에서 상위 레이어 \${upper}를 가져올 수 없습니다.\`,
        })),
      },
    ],
  },
}));`,
            does:
              "각 레이어가 자기보다 위의 레이어를 import 하면 오류를 냅니다.",
            connects:
              "경로 별칭을 레이어 이름으로 보고 판단합니다. 폴더 구조와 설정이 같은 이름을 씁니다.",
            principle:
              "규칙은 검사될 때만 존재합니다. 방법론이 도구를 강제하지 않으므로 이것을 직접 세워야 합니다.",
            production:
              "이 설정은 레이어만 봅니다. 같은 레이어의 다른 슬라이스를 금지하는 규칙과, 슬라이스 내부 경로를 직접 import 하는 것을 막는 규칙이 더 필요합니다. 실제로는 FSD 전용 린트 플러그인을 쓰는 편이 빠지는 경우가 적고, app 과 shared 가 예외라는 점도 설정에 반영해야 합니다.",
          },
        ],
      },
    ],
    omitted: [
      "엔티티끼리 참조가 필요할 때의 교차 참조 처리",
      "같은 레이어 슬라이스 간 import 를 막는 린트 규칙",
      "기존 프로젝트를 점진적으로 옮기는 순서",
      "슬라이스 내부 경로 직접 import 를 막는 설정",
      "레이어별 테스트 전략",
    ],
  },

  changes: [
    {
      id: "find-code",
      label: "정산 규칙",
      trigger: "'정산 금액 계산을 고쳐 달라'는 요청이 들어왔습니다.",
      before:
        "정산 도메인을 별도 슬라이스로 관리하고, 금액 계산은 정산 모델에 모아 두었습니다.",
      impactPoint:
        "정산 모델의 계산 함수와 테스트를 먼저 고칩니다. 주문과 공유 계층은 정산 규칙에 의존하지 않습니다.",
      touched: [
        { path: "src/entities/settlement/model/", why: "계산이 여기 모여 있습니다." },
      ],
      untouched: [
        { path: "src/entities/order/", why: "다른 슬라이스입니다." },
        { path: "src/shared/", why: "업무를 모릅니다." },
      ],
      caveat:
        "이것은 슬라이스를 제대로 나눴을 때의 이야기입니다. '정산'이 entities 와 features 양쪽에 걸쳐 있거나 shared 에 계산 유틸이 숨어 있으면 똑같이 헤매게 됩니다. 구조가 답을 주는 것이 아니라, 구조를 지켜 온 결과가 답을 줍니다.",
      condition:
        "업무 영역이 슬라이스 이름과 일치할 때 성립합니다. 영역 자체가 애매하면 구조도 애매해집니다.",
      versus:
        "기술 종류로만 나눴다면 관련된 것들이 가장 먼 곳에 흩어져 있었을 것입니다.",
    },
    {
      id: "impact",
      label: "필드 추가",
      trigger: "주문 조회 응답에 필드를 하나 추가합니다.",
      before:
        "주문 슬라이스가 응답을 읽고 공개 API로 주문 타입과 조회 함수를 내보냅니다.",
      impactPoint:
        "주문 응답 타입과 변환 로직을 갱신합니다. 필수 필드가 추가된다면 상위 레이어의 사용처와 테스트 데이터도 점검합니다.",
      touched: [
        { path: "src/entities/order/", why: "타입과 조회를 고칩니다." },
      ],
      untouched: [
        { path: "src/shared/", why: "구조상 entities 를 알 수 없습니다." },
        { path: "src/entities/shipment/", why: "같은 레이어의 다른 슬라이스입니다." },
      ],
      caveat:
        "영향 범위가 좁아 보이는 것은 방향 규칙이 실제로 지켜졌을 때뿐입니다. 누군가 shared 안에서 주문 타입을 참조해 두었다면 그 추정이 전부 틀리고, 더 위험하게도 '구조상 안전하다'고 믿은 채로 틀립니다. 그래서 린트가 선택이 아니라 전제입니다.",
      condition:
        "import 방향이 도구로 검사되고 있을 때 성립합니다.",
      versus:
        "규칙이 없었다면 어떤 파일이든 어떤 파일을 쓸 수 있으므로 추정 자체가 불가능합니다.",
    },
    {
      id: "cross-entity",
      label: "배송 상태 표시",
      trigger:
        "주문 카드에 배송 상태를 함께 보여 달라는 요청이 왔습니다.",
      before:
        "주문 카드와 배송 배지는 서로 다른 엔티티 슬라이스에 있습니다. 이제 카드 안에 배송 상태를 배치하려 합니다.",
      impactPoint:
        "주문 카드는 배송 상태를 넣을 자리를 받고, 상위 위젯이 그 자리에 배송 배지를 전달합니다.",
      touched: [
        {
          path: "src/widgets/order-list/",
          why: "두 엔티티를 조합합니다.",
        },
        {
          path: "src/entities/order/ui/OrderCard.tsx",
          why: "자리만 받도록 고칩니다.",
        },
      ],
      untouched: [
        { path: "src/entities/shipment/", why: "그대로 둡니다." },
      ],
      caveat:
        "여기가 이 방법론에서 가장 자주 부딪히는 지점입니다. 한 줄이면 될 import 를 못 하게 막는 것이 답답하게 느껴지고, 실제로 규칙을 어기고 싶어집니다. 다만 그 한 줄을 허용하는 순간 엔티티끼리 얽히기 시작하고, 몇 달 뒤에는 어느 엔티티도 혼자 떼어 낼 수 없게 됩니다. 공식 문서도 기본적으로 슬라이스끼리 서로를 알 수 없다고 못박습니다.",
      condition:
        "조합의 책임을 위로 올릴 수 있을 때 해결됩니다. 올릴 수 없다면 두 엔티티가 사실은 하나인지 다시 봐야 합니다.",
      versus:
        "규칙이 없었다면 즉시 import 하고 끝났겠지만, 그 선택들이 쌓여 처음의 문제로 돌아갑니다.",
    },
  ],

  pros: [
    {
      claim: "'어디를 고쳐야 하는가'에 구조가 답합니다",
      because:
        "업무 영역이 세로축이므로 기능 이름으로 폴더를 찾을 수 있습니다.",
      unless:
        "슬라이스를 업무가 아니라 화면 이름으로 나누면 이 성질이 사라집니다.",
    },
    {
      claim: "영향 범위를 코드를 읽지 않고 추정할 수 있습니다",
      because:
        "import 가 아래로만 가므로, 고치는 파일의 위쪽만 보면 됩니다.",
      unless:
        "규칙이 린트로 검사되지 않으면 이 추정이 틀리고, 틀렸다는 사실조차 모릅니다.",
    },
    {
      claim: "기능 단위로 떼어 내거나 지울 수 있습니다",
      because:
        "슬라이스가 경계이므로 폴더 하나가 기능 하나에 대응됩니다.",
      unless:
        "전역 상태나 app 레이어를 통해 우회 연결되어 있으면 떼어지지 않습니다.",
    },
    {
      claim: "새 사람이 둘 자리를 묻지 않아도 됩니다",
      because:
        "레이어의 의미가 표준으로 정해져 있어 판단 기준이 공유됩니다. 문서도 레이어의 의미가 표준화되어 있어 새 레이어를 추가하는 것은 권장되지 않는다고 적습니다.",
      unless:
        "widgets 와 features 의 경계처럼 애매한 자리는 여전히 팀의 합의가 필요합니다.",
    },
  ],

  cons: [
    {
      claim: "처음에 외울 것이 많습니다",
      because:
        "여섯 개 레이어의 의미와 두 축의 규칙을 알아야 첫 파일을 놓을 수 있습니다.",
      unless:
        "레이어를 전부 쓸 필요는 없습니다. 문서도 가치가 있다고 생각할 때만 추가하라고 적습니다.",
    },
    {
      claim: "같은 레이어에서 옆을 못 보는 것이 답답합니다",
      because:
        "엔티티끼리 참조가 필요한 상황이 실제로 자주 생기는데, 그때마다 위로 올려야 합니다.",
      unless:
        "조합을 위 레이어에 두면 대부분 풀립니다. 그 한 번의 우회가 매번 비용입니다.",
    },
    {
      claim: "도구 없이는 지켜지지 않습니다",
      because:
        "방법론이 규칙을 강제하지 않습니다. 폴더 이름은 아무것도 막지 못합니다.",
      unless:
        "린트를 세우면 됩니다. 세우지 않으면 규칙이 있다고 믿는 만큼 더 위험합니다.",
    },
    {
      claim: "경계가 애매한 자리가 남습니다",
      because:
        "widgets 와 features, features 와 entities 사이에서 판단이 갈리는 경우가 계속 나옵니다.",
      unless:
        "팀이 판단 사례를 쌓으면 줄어듭니다. 처음 몇 달은 논의 비용이 듭니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "업무 영역이 여럿이고 각각 커질 때",
        why:
          "주문·배송·정산처럼 영역이 분명하면 슬라이스가 자연스럽게 잡힙니다.",
      },
      {
        case: "사람이 늘어 '어디에 둘지'가 반복 질문일 때",
        why:
          "레이어의 의미가 표준으로 정해져 있어 매번 합의하지 않아도 됩니다.",
      },
      {
        case: "기능을 떼어 내거나 지울 일이 있을 때",
        why:
          "슬라이스가 경계이므로 폴더 단위의 작업이 됩니다.",
      },
    ],
    overkillWhen: [
      {
        case: "화면이 몇 개뿐일 때",
        why:
          "레이어가 빈 폴더로 남습니다. 구조를 읽는 비용이 얻는 것보다 큽니다.",
      },
      {
        case: "라이브러리를 만들 때",
        why:
          "공식 문서도 이 방법론이 라이브러리가 아니라 애플리케이션을 만들 때 맞는다고 적습니다.",
      },
      {
        case: "지금 구조가 잘 돌아가고 있을 때",
        why:
          "문서 자체가 현재 아키텍처가 동작한다면 바꾸지 않는 편이 나을 수 있다고 적습니다.",
      },
    ],
    teamNeeds:
      "규칙을 린트로 세우는 일이 선택이 아니라 전제입니다. 폴더만 만들어 두면 한 달 만에 features 가 pages 를 import 하고 shared 안에 업무 개념이 들어오며, 그때부터는 '규칙이 있다고 믿는 상태'가 되어 영향 범위 추정까지 틀립니다. 또 widgets 와 features 의 경계처럼 판단이 갈리는 자리에서 팀이 사례를 쌓아야 하는데, 처음 몇 달은 그 논의 자체가 비용입니다. 마지막으로 엔티티끼리 참조하고 싶은 순간을 어떻게 다룰지 — 위로 올릴지, 합칠지 — 를 미리 정해 두지 않으면 거기서부터 무너집니다.",
    smallProjectCost:
      "화면이 열 개 미만이면 레이어 대부분이 비어 있고, 파일 하나를 찾으러 세 단계를 들어가게 됩니다. 공식 문서는 어떤 규모의 프로젝트와 팀에서도 쓸 수 있다고 적지만, 그것이 어떤 규모에서도 이득이라는 뜻은 아닙니다. 영역이 둘 이상이고 각각 자랄 조짐이 보일 때 들이는 편이 자연스럽습니다.",
  },

  misconceptions: [
    {
      claim: "폴더를 이렇게 나누면 FSD 를 쓰는 것이다.",
      verdict: "아니요",
      explanation:
        "이 방법론의 본체는 폴더가 아니라 import 방향 규칙입니다. 공식 문서는 레이어의 요령이 한 레이어의 모듈이 엄격히 아래 레이어의 모듈만 알고 import 할 수 있다는 것이라고 설명합니다. 폴더는 그 규칙을 표현할 뿐 강제하지 않으므로, 검사하지 않으면 구조만 남고 성질은 사라집니다. 그리고 그 상태가 더 나쁩니다 — 규칙이 지켜진다고 믿은 채로 영향 범위를 추정하게 되기 때문입니다.",
    },
    {
      claim: "모든 사용자 동작을 feature 로 만들어야 한다.",
      verdict: "아니요",
      explanation:
        "공식 문서는 features 를 사용자에게 업무적 가치를 주는 행위의 재사용되는 구현이라고 설명하면서, 모든 것이 feature 일 필요는 없다고 명시적으로 덧붙입니다. 한 화면에서만 쓰이는 버튼은 그 화면이나 위젯 안에 두면 됩니다. 모든 버튼을 feature 로 승격시키면 폴더만 수백 개가 되고, 정작 '재사용되는 것'이 눈에 띄지 않게 됩니다.",
    },
    {
      claim: "레이어를 전부 써야 한다.",
      verdict: "아니요",
      explanation:
        "공식 문서는 모든 레이어를 쓸 필요가 없으며 프로젝트에 가치를 가져온다고 생각할 때만 추가하라고 적습니다. 다만 반대 방향 — 새 레이어를 만드는 것 — 은 권장하지 않는데, 레이어의 의미가 표준화되어 있기 때문입니다. 빼는 것은 자유롭고 더하는 것은 신중해야 한다는 비대칭입니다.",
    },
    {
      claim: "같은 레이어의 슬라이스끼리는 조금은 참조해도 된다.",
      verdict: "아니요",
      explanation:
        "공식 문서는 슬라이스가 같은 레이어의 다른 슬라이스를 쓸 수 없으며 이것이 높은 응집도와 낮은 결합도에 도움이 된다고 적고, 엔티티가 슬라이스이며 기본적으로 서로를 알 수 없다고 못박습니다. 한 줄만 허용하면 그 한 줄이 선례가 되어 엔티티끼리 얽히고, 결국 어느 것도 혼자 떼어 낼 수 없게 됩니다. 필요한 조합은 위 레이어에서 합니다.",
    },
    {
      claim: "shared 는 자주 쓰는 것을 모아 두는 곳이다.",
      verdict: "아니요",
      explanation:
        "기준은 '자주 쓰이는가'가 아니라 '업무를 모르는가'입니다. 공식 문서는 shared 를 재사용 가능한 기능, 특히 프로젝트나 업무의 특수성에서 분리된 것이라고 설명합니다. 주문 상태를 아는 유틸은 아무리 여러 곳에서 쓰여도 shared 가 아니라 entities/order 에 속합니다. 이 구분이 무너지는 것이 FSD 가 망가지는 가장 흔한 경로입니다.",
    },
  ],

  related: [
    {
      slug: "layered",
      relation: "같은 생각의 서버 쪽 판본. 층과 의존 방향이 대응됩니다.",
    },
    {
      slug: "component-based",
      relation: "바탕. 나눈 컴포넌트들을 어디에 둘지의 문제입니다.",
    },
    {
      slug: "monorepo",
      relation:
        "확장. 슬라이스가 커지면 패키지로 떼어 내 경계를 더 강하게 만들 수 있습니다.",
    },
    {
      slug: "modular-monolith",
      relation:
        "비슷한 발상. 하나의 배포 단위 안에서 경계를 코드로 세운다는 점이 같습니다.",
    },
    {
      slug: "micro-frontends",
      relation:
        "대비. 경계를 폴더로 긋는 것과 배포 단위로 긋는 것의 차이입니다.",
    },
  ],

  takeaways: [
    "두 축으로 나눕니다 — 가로는 책임의 레이어, 세로는 업무 영역인 슬라이스. 한 축만 쓰면 반드시 한쪽이 흩어집니다.",
    "본체는 폴더가 아니라 import 방향 규칙입니다. 위에서 아래로만 가고, 같은 레이어의 옆은 볼 수 없습니다.",
    "슬라이스마다 공개 API 를 두면 내부를 바꿔도 바깥이 깨지지 않습니다.",
    "shared 의 기준은 '자주 쓰이는가'가 아니라 '업무를 모르는가'입니다. 여기에 업무 개념이 들어오는 것이 가장 흔한 붕괴입니다.",
    "린트로 검사하지 않으면 한 달 만에 무너지고, 폴더 이름만 남은 상태는 규칙이 있다고 믿는 만큼 더 위험합니다.",
  ],

  quiz: [
    {
      question:
        "주문 카드에 배송 상태를 함께 보여 달라는 요청이 왔습니다. entities/order 에서 entities/shipment 를 import 하면 될까요?",
      options: [
        "됩니다 — 둘 다 entities 레이어니까요",
        "안 됩니다 — 같은 레이어의 다른 슬라이스는 쓸 수 없으므로, 위 레이어(widgets 등)에서 둘을 조합하거나 주문 카드가 자리를 받도록 해야 합니다",
        "됩니다 — 공개 API 를 통하면 괜찮습니다",
        "shared 로 옮기면 됩니다",
      ],
      answerIndex: 1,
      explanation:
        "공식 문서는 슬라이스가 같은 레이어의 다른 슬라이스를 쓸 수 없으며 이것이 높은 응집도와 낮은 결합도에 도움이 된다고 적고, 엔티티가 기본적으로 서로를 알 수 없다고 못박습니다. 공개 API 를 통하더라도 같은 레이어라는 사실은 바뀌지 않습니다. 조합은 위 레이어의 책임이며, 이 제약이 각 엔티티를 혼자 떼어 낼 수 있게 유지합니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
    {
      question:
        "주문 상태에 따라 색을 돌려주는 함수가 세 화면에서 쓰이고 있습니다. 어디에 두어야 할까요?",
      options: [
        "shared/lib — 여러 곳에서 쓰이니까요",
        "entities/order — 자주 쓰이는지가 아니라 업무를 아는지가 기준이고, 이 함수는 주문 상태를 압니다",
        "app — 전역에서 쓰이니까요",
        "각 화면에 복사해 둡니다",
      ],
      answerIndex: 1,
      explanation:
        "공식 문서는 shared 를 재사용 가능한 기능, 특히 프로젝트나 업무의 특수성에서 분리된 것이라고 설명합니다. 주문 상태를 아는 함수는 업무에 묶여 있으므로 아무리 여러 곳에서 쓰여도 entities/order 에 속합니다. 이 구분이 무너져 shared 안에 업무 개념이 쌓이는 것이 FSD 가 망가지는 가장 흔한 경로입니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "FSD 폴더 구조를 그대로 만들었는데, 린트 규칙은 세우지 않았습니다. 가장 큰 위험은 무엇일까요?",
      options: [
        "빌드가 느려집니다",
        "규칙이 조용히 깨지는데도 구조를 믿고 영향 범위를 추정하게 되어, 추정 자체가 틀리면서도 틀린 줄 모릅니다",
        "폴더가 너무 깊어집니다",
        "타입 검사가 통과하지 않습니다",
      ],
      answerIndex: 1,
      explanation:
        "이 방법론이 주는 핵심 이득은 '코드를 읽지 않고도 의존을 알 수 있다'는 것인데, 그것은 방향 규칙이 실제로 지켜질 때만 성립합니다. 폴더는 아무것도 막지 않으므로 검사가 없으면 규칙은 조용히 깨지고, 그 상태에서 구조를 믿는 것은 규칙이 아예 없는 것보다 위험합니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
  ],

  sources: [
    {
      title: "Overview — Feature-Sliced Design",
      author: "Feature-Sliced Design 공식 문서 (feature-sliced.design)",
      url: "https://feature-sliced.design/docs/get-started/overview",
      helpsWith: "기능 단위 분할 설계에서 레이어, 슬라이스, 세그먼트가 무엇을 구분하는지 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Layers — Feature-Sliced Design",
      author: "Feature-Sliced Design 공식 문서 (feature-sliced.design)",
      url: "https://feature-sliced.design/docs/reference/layers",
      helpsWith: "레이어별 역할과 참조 방향, 같은 레이어의 다른 슬라이스를 참조할 때의 제약을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
