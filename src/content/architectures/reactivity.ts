import type { Architecture } from "../types";

export const reactivity: Architecture = {
  slug: "reactivity",
  title: "반응형 상태",
  englishTitle: "Reactivity",
  domain: "frontend",
  category: "state",
  difficulty: "core",
  concern: "interaction",
  readingMinutes: 18,

  oneLiner:
    "값을 읽는 순간 '누가 이 값을 읽었는지'를 기록해 두었다가, 그 값이 바뀌면 읽었던 쪽만 다시 실행하는 방식입니다.",
  solves:
    "값이 바뀔 때마다 '이제 무엇을 다시 계산하고 무엇을 다시 그려야 하는지'를 사람이 일일이 적어야 하고, 하나를 빠뜨리면 화면이 조용히 어긋나는 상황을 해결합니다.",
  coreIdea:
    "값과 그 값을 쓰는 쪽의 연결을 손으로 적지 않고, 읽는 행위 자체에서 자동으로 만들어 냅니다. 선언한 관계만 적어 두면 갱신 순서와 범위는 시스템이 계산합니다.",
  classificationNote:
    "상태를 '어디에 둘지'(끌어올리기)나 '어떻게 바꿀지'(Flux)가 아니라, '바뀐 뒤 무엇이 따라 바뀌는지'를 누가 계산하는가에 대한 것입니다. 액션이라는 중간 단계가 없다는 점에서 중앙 집중 스토어와 대비됩니다.",
  combinesWith: [
    {
      slug: "component-based",
      note: "짝이 됩니다. Vue 문서는 각 컴포넌트 인스턴스가 화면을 그리고 갱신하기 위한 반응형 이펙트를 만든다고 설명합니다.",
    },
    {
      slug: "lifting-state",
      note: "조합. 어디에 둘지는 여전히 판단해야 하고, 반응형은 그 뒤의 갱신만 맡습니다.",
    },
    {
      slug: "central-store",
      note: "대비. 바꾸는 경로를 좁히는 대신, 바뀐 뒤를 자동화한다는 반대 방향의 선택입니다.",
    },
  ],

  why: {
    scenario:
      "주문 목록 화면에 '조건에 맞는 주문 수'와 '합계 금액', 그리고 '합계가 100만 원을 넘으면 경고'까지 세 가지가 필터와 주문 목록에서 파생됩니다. 필터를 바꾸면 세 가지를 모두 다시 계산해야 하고, 주문이 새로 들어와도 마찬가지입니다. 갱신 코드를 손으로 적다 보니, 어느 날 주문 삭제 경로에서 합계만 다시 계산하고 경고는 빠뜨렸습니다. 경고가 켜진 채 남아 있는 화면이 나왔는데, 테스트는 전부 통과합니다.",
    badCode: {
      lang: "javascript",
      caption:
        "값과 값 사이의 관계를 사람이 갱신 코드로 적어 둔 모습입니다. 바꾸는 경로가 늘 때마다 같은 세 줄을 다시 적어야 합니다.",
      code: `const state = {
  orders: [],
  filters: { status: 'all' },
  visibleCount: 0,
  totalAmount: 0,
  showWarning: false,
};

function setFilter(next) {
  state.filters = { ...state.filters, ...next };
  recomputeAll();   // 잊지 않고 불렀습니다
}

function addOrder(order) {
  state.orders.push(order);
  recomputeAll();   // 여기도 불렀습니다
}

function removeOrder(id) {
  state.orders = state.orders.filter((o) => o.id !== id);
  // 급해서 일부만 다시 계산했습니다.
  state.visibleCount = visible().length;
  state.totalAmount = visible().reduce((s, o) => s + o.amount, 0);
  // showWarning 을 빠뜨렸습니다 —
  // 경고가 켜진 채 남아 있는 화면이 나옵니다.
}

function recomputeAll() {
  const list = visible();
  state.visibleCount = list.length;
  state.totalAmount = list.reduce((s, o) => s + o.amount, 0);
  state.showWarning = state.totalAmount > 1_000_000;
}

// 관계는 분명한데(합계는 목록에서, 경고는 합계에서)
// 그 관계가 코드 어디에도 "관계"로 적혀 있지 않습니다.
// 갱신 호출로만 흩어져 있고, 호출을 빠뜨려도 아무도 모릅니다.`,
    },
    painPoints: [
      {
        title: "관계가 코드에 '관계'로 적혀 있지 않습니다",
        detail:
          "'합계는 걸러진 목록에서 나온다'는 사실은 분명한데, 코드에는 그 사실이 아니라 '여기서 합계를 다시 계산하라'는 명령만 흩어져 있습니다. 관계를 읽으려면 모든 갱신 호출을 찾아 머릿속에서 모아야 합니다.",
      },
      {
        title: "바꾸는 경로가 늘면 갱신 코드도 늡니다",
        detail:
          "주문을 추가·삭제·수정하는 경로가 다섯이면 같은 갱신 호출이 다섯 곳에 생깁니다. 여섯 번째 경로를 만든 사람이 한 줄을 빠뜨리면 그 경로에서만 화면이 어긋납니다.",
      },
      {
        title: "빠뜨린 갱신은 조용합니다",
        detail:
          "오류가 나지 않습니다. 값이 옛것일 뿐이고, 어떤 조건에서는 우연히 맞기도 합니다. 그래서 테스트를 통과하고 사용자가 먼저 발견합니다.",
      },
      {
        title: "반대로 너무 많이 다시 계산합니다",
        detail:
          "안전하게 가려고 무엇이 바뀌든 전부 다시 계산하면, 필터 하나 바꿀 때 상관없는 계산까지 전부 돌아갑니다. 정확히 필요한 만큼만 고르는 일을 사람이 하기는 어렵습니다.",
      },
    ],
    resolution:
      "Vue 공식 문서는 반응성을 변화에 선언적으로 대응할 수 있게 해 주는 프로그래밍 패러다임이라고 설명합니다. 핵심은 연결을 손으로 적지 않는다는 것입니다 — 합계를 계산하는 식이 걸러진 목록을 '읽는' 순간, 그 읽기 자체가 의존 관계로 기록됩니다. 목록이 바뀌면 그것을 읽었던 계산만 다시 실행되고, 그 결과를 읽었던 경고만 또 따라옵니다. 사람은 관계만 적고, 갱신의 순서와 범위는 시스템이 계산합니다.",
  },

  components: [
    {
      name: "반응형 값 (Reactive state · ref)",
      role:
        "읽기와 쓰기를 가로챌 수 있게 만든 값입니다. Vue 문서는 Vue 3 에서 반응형 객체에는 Proxy 를, ref 에는 getter/setter 를 쓴다고 적습니다.",
      notResponsibleFor: [
        "누가 자기를 읽는지 미리 아는 일",
        "다시 계산하는 순서를 정하는 일",
      ],
      connects:
        "읽히면 '지금 실행 중인 이펙트'를 자기 구독자로 기록하고, 쓰이면 그 구독자들에게 알립니다.",
      inOms:
        "orders 배열과 filters 객체가 반응형 값입니다. 둘이 모든 파생 값의 출발점입니다.",
    },
    {
      name: "이펙트 (Effect)",
      role:
        "반응형 값을 읽는 코드 덩어리입니다. 실행되는 동안 읽은 값들이 자기 의존 목록이 되고, 그중 하나가 바뀌면 다시 실행됩니다.",
      notResponsibleFor: [
        "무엇을 읽을지 미리 선언하는 일 — 읽으면 그것이 선언입니다",
      ],
      connects:
        "실행 중에 읽힌 반응형 값들이 자동으로 연결됩니다. Vue 문서는 각 컴포넌트 인스턴스가 화면을 그리고 갱신하기 위한 반응형 이펙트를 만든다고 설명합니다.",
      inOms:
        "주문 표를 그리는 일 자체가 하나의 이펙트입니다. 표가 읽은 값이 바뀌면 표만 다시 그려집니다.",
    },
    {
      name: "파생 값 (Computed)",
      role:
        "다른 반응형 값에서 계산되는 값입니다. 자기도 반응형이라 또 다른 계산의 입력이 될 수 있습니다.",
      notResponsibleFor: [
        "바깥 세상을 바꾸는 일 — 계산만 합니다",
        "매번 다시 계산되는 일 — 입력이 바뀌지 않으면 결과를 그대로 씁니다",
      ],
      connects:
        "입력을 읽고, 자기를 읽는 쪽의 의존이 됩니다. 이렇게 사슬이 만들어집니다.",
      inOms:
        "걸러진 목록 → 합계 → 경고 여부. 세 단계가 사슬로 이어져 하나만 적어도 전부 따라옵니다.",
    },
    {
      name: "의존 추적 (Dependency tracking)",
      role:
        "값이 읽히는 순간 '지금 실행 중인 이펙트'와 연결을 만드는 장치입니다. 이 구조의 전부라 해도 좋습니다.",
      notResponsibleFor: [
        "조건문 바깥의 가능성 — 실제로 읽힌 것만 기록합니다",
      ],
      connects:
        "값 ↔ 이펙트 양방향 연결을 만듭니다. Vue 문서는 이 시스템이 주로 런타임 기반이라고 밝힙니다.",
      inOms:
        "경고 계산이 합계만 읽었다면, 필터가 바뀌어도 합계가 그대로면 경고는 다시 계산되지 않습니다.",
    },
  ],

  diagram: {
    runtimeHeading: "값이 바뀌면 그 값을 읽었던 계산과 화면만 갱신합니다.",
    dependencyHeading: "값을 읽는 순간 의존 관계가 생깁니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "order",
        id: "orders",
        label: "orders",
        shortLabel: "주문",
        sublabel: "반응형 값",
        kind: "store",
        col: 0,
        row: 0,
        detail:
          "읽기와 쓰기가 가로채지는 값입니다. 읽히면 읽은 쪽을 기억하고, 바뀌면 그들에게 알립니다.",
      },
      {
        icon: "filter",
        id: "filters",
        label: "filters",
        shortLabel: "필터",
        sublabel: "반응형 값",
        kind: "store",
        col: 1,
        row: 0,
        detail:
          "역시 출발점입니다. 이 둘 말고는 아무것도 직접 쓰이지 않습니다 — 나머지는 전부 계산된 값입니다.",
      },
      {
        icon: "network",
        id: "track",
        label: "의존 추적",
        sublabel: "읽는 순간 연결",
        kind: "core",
        col: 2,
        row: 0,
        colSpan: 2,
        detail:
          "'누가 이 값을 읽었는가'를 실행 중에 기록합니다. 손으로 적는 연결이 아니므로 빠뜨릴 수가 없습니다. Vue 문서는 이 시스템이 주로 런타임 기반이라고 밝힙니다.",
      },
      {
        icon: "list",
        id: "visible",
        label: "걸러진 목록",
        sublabel: "computed",
        kind: "domain",
        col: 0,
        row: 1,
        colSpan: 2,
        detail:
          "orders 와 filters 를 읽습니다. 그 읽기가 곧 의존 선언이고, 따로 적는 곳이 없습니다.",
      },
      {
        icon: "money",
        id: "total",
        label: "합계 금액",
        sublabel: "computed",
        kind: "domain",
        col: 2,
        row: 1,
        detail:
          "걸러진 목록만 읽습니다. 필터가 바뀌어도 걸러진 결과가 같으면 다시 계산되지 않습니다.",
      },
      {
        icon: "rules",
        id: "warn",
        label: "경고 여부",
        sublabel: "computed",
        kind: "domain",
        col: 3,
        row: 1,
        detail:
          "합계만 읽습니다. 사슬의 끝이고, 앞의 두 단계가 바뀌어야만 따라옵니다. 이 연결을 사람이 적지 않는다는 것이 핵심입니다.",
      },
      {
        icon: "table",
        id: "table",
        label: "표 그리기",
        shortLabel: "표 렌더링",
        sublabel: "effect",
        kind: "outbound",
        col: 0,
        row: 2,
        colSpan: 2,
        detail:
          "걸러진 목록을 읽습니다. Vue 문서는 각 컴포넌트 인스턴스가 화면을 그리고 갱신하기 위한 반응형 이펙트를 만든다고 설명합니다.",
      },
      {
        icon: "bell",
        id: "banner",
        label: "경고 띠 그리기",
        shortLabel: "경고 표시",
        sublabel: "effect",
        kind: "outbound",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "경고 여부만 읽습니다. 주문이 추가돼도 경고가 그대로면 이 부분은 다시 그려지지 않습니다.",
      },
      {
        icon: "branch",
        id: "cond",
        label: "조건부로 읽으면 연결도 조건부",
        shortLabel: "조건부 의존 관계",
        sublabel: "실제로 읽힌 것만 기록",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "if 문 안에서만 읽는 값은 그 조건이 참일 때만 의존이 됩니다. 유연하지만, 어느 경로를 탔느냐에 따라 연결이 달라진다는 뜻이기도 합니다.",
      },
    ],
    runtimeEdges: [
      { from: "orders", to: "track", kind: "runtime", label: "읽힘" },
      { from: "filters", to: "track", kind: "runtime", label: "읽힘" },
      { from: "track", to: "visible", kind: "data", label: "연결 기록" },
      { from: "visible", to: "total", kind: "data", label: "읽힘" },
      { from: "total", to: "warn", kind: "data", label: "읽힘" },
      { from: "visible", to: "table", kind: "async", label: "바뀌면 다시" },
      { from: "warn", to: "banner", kind: "async", label: "바뀌면 다시" },
    ],
    dependencyEdges: [
      { from: "visible", to: "orders", kind: "dependency" },
      { from: "visible", to: "filters", kind: "dependency" },
      { from: "total", to: "visible", kind: "dependency" },
      { from: "warn", to: "total", kind: "dependency" },
      { from: "table", to: "visible", kind: "dependency" },
      { from: "banner", to: "warn", kind: "dependency" },
    ],
    runtimeNote:
      "orders 에 주문 하나가 추가되면 걸러진 목록이 낡은 것이 되고, 그것을 읽었던 합계가, 그 합계를 읽었던 경고가 차례로 따라옵니다. 사람은 '합계는 걸러진 목록에서 나온다'는 식만 적었을 뿐, 이 순서를 적은 적이 없습니다. 더 중요한 것은 멈추는 지점입니다 — 합계가 바뀌었지만 여전히 100만 원 아래라면 경고 값은 그대로이고, 경고 띠는 다시 그려지지 않습니다.",
    dependencyNote:
      "import 관계가 아니라 '읽기'로 생기는 연결이라는 점이 특이합니다. 파일 어디에도 '합계가 걸러진 목록에 의존한다'고 적혀 있지 않고, 합계를 계산하는 식이 목록을 읽는다는 사실만 있습니다. 덕분에 연결을 빠뜨릴 수 없지만, 동시에 정적 분석으로는 전체 그래프를 알 수 없습니다 — 실행해 봐야 알 수 있습니다.",
    groups: [
      {
        shortLabel: "원본",
        label: "직접 쓰는 값",
        fromCol: 0,
        toCol: 1,
        fromRow: 0,
        toRow: 0,
        tone: "store",
      },
      {
        shortLabel: "계산된 값",
        label: "계산되는 값 — 사슬",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 1,
        tone: "domain",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄 왼쪽에 직접 쓰는 값인 orders 와 filters 가 있고, 오른쪽에 의존 추적이 있습니다. 둘째 줄에는 걸러진 목록, 합계 금액, 경고 여부가 왼쪽에서 오른쪽으로 사슬을 이루며, 각각 앞의 것을 읽습니다. 셋째 줄에는 표 그리기와 경고 띠 그리기가 있어 각각 걸러진 목록과 경고 여부를 읽습니다. 맨 아랫줄은 조건부로 읽으면 연결도 조건부가 된다는 설명이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "걸러진 주문의 합계 정의",
      trace: [["visible", "total"]],
      id: "declare",
      title: "관계를 식으로 적습니다",
      actor: "개발자",
      what: "'합계는 걸러진 목록의 금액 합이다'라고 한 번 적습니다. 언제 다시 계산할지는 적지 않습니다.",
      data: "computed(() => visible.value.reduce(...)).",
      codeLocation: "features/orders/useOrderSummary.js",
      failure:
        "여기서 바깥 세상을 건드리면(서버 호출, 전역 변수 수정) 다시 계산될 때마다 그 일이 일어납니다. 계산하는 식은 계산만 해야 합니다.",
      highlight: "total",
    },
    {
      action: "계산에 쓰인 값 기록",
      trace: [["orders", "track"], ["filters", "track"], ["track", "visible"]],
      id: "first-run",
      title: "처음 읽힐 때 연결이 만들어집니다",
      actor: "의존 추적",
      what: "식이 실행되면서 읽은 반응형 값들이 그 식의 의존 목록이 됩니다.",
      data: "합계 ← 걸러진 목록 ← orders, filters.",
      codeLocation: "런타임 내부",
      failure:
        "값을 반응형으로 만들지 않고 그냥 변수로 두면 읽어도 기록되지 않습니다. 바뀌어도 아무도 따라오지 않고, 역시 조용합니다.",
      highlight: "track",
    },
    {
      action: "원본 주문 변경",
      trace: [],
      id: "write",
      title: "출발점 값을 바꿉니다",
      actor: "주문 추가 · 필터 변경",
      what: "orders 에 주문을 하나 더합니다. 다시 계산하라는 호출은 어디에도 없습니다.",
      data: "orders.value = [...orders.value, newOrder].",
      codeLocation: "features/orders/useOrders.js",
      failure:
        "반응형 객체 바깥에서 원본 배열을 직접 건드리면 가로채지지 않아 알림이 가지 않습니다. 어떤 방식이 추적되는지 알고 써야 합니다.",
      highlight: "orders",
    },
    {
      action: "목록 다시 계산",
      trace: [["orders", "track"], ["track", "visible"]],
      id: "propagate",
      title: "읽었던 쪽만 낡은 것이 됩니다",
      actor: "의존 추적",
      what: "orders 를 읽었던 걸러진 목록이, 그것을 읽었던 합계가, 그 합계를 읽었던 경고가 차례로 표시됩니다.",
      data: "사슬을 따라 전파. 읽지 않은 값은 그대로입니다.",
      codeLocation: "런타임 내부",
      failure:
        "사슬이 길고 중간에 무거운 계산이 있으면 한 번의 변경이 긴 연쇄를 일으킵니다. 그 사실이 코드에 보이지 않는다는 점이 이 방식의 대가입니다.",
      highlight: "visible",
    },
    {
      action: "합계가 바뀌면 경고 재판정",
      trace: [["visible", "total"], ["total", "warn"]],
      id: "stop",
      title: "값이 실제로 달라졌을 때만 더 갑니다",
      actor: "파생 값",
      what: "합계가 바뀌었지만 여전히 100만 원 아래면 경고 값은 그대로이고, 전파가 거기서 멈춥니다.",
      data: "이전 결과와 비교.",
      codeLocation: "런타임 내부",
      failure:
        "계산 결과가 매번 새 객체나 새 배열이면 값이 같아도 달라진 것으로 보여 전파가 멈추지 않습니다. 손으로 갱신할 때는 없던 종류의 함정입니다.",
      highlight: "warn",
    },
    {
      action: "바뀐 값을 읽는 화면만 갱신",
      trace: [["visible", "table"], ["warn", "banner"]],
      id: "render",
      title: "낡아진 것을 읽는 쪽만 다시 실행됩니다",
      actor: "화면",
      what: "표는 걸러진 목록을 읽으므로 다시 그려지고, 경고 띠는 값이 그대로면 그려지지 않습니다.",
      data: "필요한 범위만.",
      codeLocation: "컴포넌트의 그리기 함수",
      failure:
        "그리는 코드 안에서 반응형 값을 바꾸면 다시 그리기가 다시 그리기를 부릅니다. 무한 루프의 전형적인 원인입니다.",
      highlight: "table",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      {
        path: "stores",
        depth: 1,
        kind: "dir",
        note: "직접 쓰는 반응형 값만.",
      },
      { path: "useOrders.js", depth: 2, kind: "file" },
      { path: "useFilters.js", depth: 2, kind: "file" },
      {
        path: "composables",
        depth: 1,
        kind: "dir",
        note: "계산되는 값들. 바깥 세상을 건드리지 않습니다.",
      },
      { path: "useOrderSummary.js", depth: 2, kind: "file" },
      {
        path: "effects",
        depth: 1,
        kind: "dir",
        note: "바깥 세상을 건드리는 반응 — 저장, 기록, 알림.",
      },
      { path: "persistFilters.js", depth: 2, kind: "file" },
      { path: "components", depth: 1, kind: "dir" },
      { path: "order/OrderTable.vue", depth: 2, kind: "file" },
      { path: "OrderSummary.vue", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "직접 쓰는 값과 계산되는 값을 폴더로 가른 이유",
        detail:
          "이 구조에서 가장 중요한 질문이 '이 값은 직접 쓰이는가, 계산되는가'입니다. 계산할 수 있는 것을 직접 쓰는 값으로 두면 두 값이 어긋날 수 있고, 그것이 반응형을 쓰는 이유 자체를 없앱니다. 폴더가 갈려 있으면 리뷰에서 '이건 왜 여기 있나'가 질문이 됩니다.",
      },
      {
        title: "바깥 세상을 건드리는 반응을 따로 모은 이유",
        detail:
          "계산하는 식은 계산만 해야 합니다. 그 안에서 저장소에 쓰거나 서버를 부르면, 다시 계산될 때마다 그 일이 일어나고 언제 몇 번 일어나는지 예측할 수 없습니다. 파일을 나눠 두면 '이 폴더 안의 것만 바깥을 건드린다'는 경계가 생깁니다.",
      },
      {
        title: "컴포넌트 안에 계산을 두지 않는 이유",
        detail:
          "합계와 경고는 표 말고 다른 화면에서도 쓰입니다. 컴포넌트 안에 두면 그 화면 안에 갇히고, 꺼내려면 다시 끌어올려야 합니다. 계산을 따로 두면 사슬 전체가 한 파일에 모여 읽기도 쉽습니다.",
      },
    ],
    alternatives:
      "계산되는 값들을 컴포넌트 파일 안에 그대로 두는 구성도 흔하고, 작은 화면에서는 그 편이 더 읽기 쉽습니다. 사슬이 서너 단계를 넘거나 같은 계산을 두 화면이 쓰기 시작할 때 떼어 내면 됩니다. 폴더 이름도 정해진 것이 없습니다 — 중요한 것은 '직접 쓰는 값 / 계산되는 값 / 바깥을 건드리는 반응' 세 가지가 섞이지 않는다는 점입니다.",
    caveat:
      "폴더로는 아무것도 강제되지 않습니다. composables 폴더 안의 계산 식에서 서버를 한 번 부르면 그 식은 더 이상 순수한 계산이 아니고, 다시 계산될 때마다 요청이 나갑니다. 그 사실이 폴더 이름 어디에도 드러나지 않으며, 오류도 나지 않습니다 — 요청 횟수를 세어 보기 전까지는 모릅니다.",
  },

  code: {
    intro:
      "같은 주문 요약을 두 가지로 봅니다. 첫 번째 탭은 의존 추적을 직접 만들어, '읽는 순간 연결이 생긴다'가 실제로 어떤 코드인지 보여 줍니다. 두 번째 탭은 그 장치가 내장된 환경에서 같은 사슬을 적었을 때의 모습입니다.",
    howToRun:
      "첫 번째 탭은 브라우저 없이 Node 에서 그대로 돌아갑니다. 값을 바꾼 뒤 계산 함수가 몇 번 실행되는지 세어 보면, 읽지 않은 값은 아무리 바뀌어도 아무것도 다시 실행되지 않는 것을 직접 확인할 수 있습니다. 두 번째 탭은 Vue 프로젝트에서 동작하며, 개념만 비교해도 됩니다.",
    tracks: [
      {
        id: "plain",
        label: "추적을 직접 만들어 보기",
        stack: "JavaScript (CommonJS) · 외부 의존 없음 · Node 20+ 에서 실행 가능",
        files: [
          {
            path: "lib/reactive.js",
            lang: "javascript",
            highlightLines: [11, 16, 19, 23, 31, 33, 35],
            highlightNote:
              "이 구조 전체가 들어 있는 부분입니다 — 값을 읽을 때 '지금 실행 중인 이펙트'를 구독자로 기록하는 단 몇 줄입니다.",
            code: `'use strict';

// "지금 실행 중인 이펙트"를 담아 두는 자리입니다.
let activeEffect = null;

function ref(initial) {
  let value = initial;
  const subscribers = new Set();

  return {
    get value() {
      // 읽는 행위가 곧 의존 선언입니다.
      // 사람이 "이 계산은 저 값에 의존한다"고 적는 곳이 없고,
      // 읽었다는 사실만으로 연결이 생깁니다.
      // 그래서 연결을 빠뜨릴 수가 없습니다.
      if (activeEffect) subscribers.add(activeEffect);
      return value;
    },
    set value(next) {
      if (Object.is(value, next)) return; // 같은 값이면 멈춥니다
      value = next;
      // 복사해서 도는 이유: 실행 중에 구독이 바뀔 수 있습니다.
      for (const fn of [...subscribers]) fn();
    },
  };
}

function effect(fn) {
  function run() {
    const prev = activeEffect;
    activeEffect = run;
    try {
      fn();
    } finally {
      activeEffect = prev;
    }
  }
  run(); // 처음 한 번 실행하면서 의존이 모입니다
  return run;
}

function computed(getter) {
  const result = ref(undefined);

  // getter 안에서 읽힌 값들이 이 이펙트의 의존이 됩니다.
  effect(() => {
    result.value = getter();
  });

  return {
    get value() {
      return result.value;
    },
  };
}

module.exports = { ref, effect, computed };`,
            does:
              "읽기를 가로채 '지금 실행 중인 이펙트'를 구독자로 기록하고, 쓰기 때 그 구독자들을 다시 실행합니다.",
            connects:
              "아무것도 require 하지 않습니다. 이 위에 모든 파생 값과 화면 갱신이 올라섭니다.",
            principle:
              "연결을 사람이 적지 않습니다. Vue 문서가 말하는 '선언적으로 변화에 대응한다'가 코드로는 이 몇 줄입니다 — 읽기가 곧 선언입니다.",
            production:
              "실제 구현은 훨씬 복잡합니다. 여기 computed 는 값이 읽히지 않아도 즉시 다시 계산하지만, 실제 구현은 읽힐 때까지 미룹니다. 또 중첩된 이펙트, 같은 틱에 여러 번 바뀔 때의 묶음 처리, 더 이상 읽지 않는 의존의 정리, 순환 참조 감지가 모두 빠져 있습니다. Vue 문서는 Vue 3 에서 반응형 객체에 Proxy 를, ref 에 getter/setter 를 쓴다고 적는데 여기서는 ref 만 흉내 냈습니다.",
          },
          {
            path: "features/orders/summary.js",
            lang: "javascript",
            highlightLines: [14, 15, 16, 20, 21, 24, 27, 28],
            highlightNote:
              "사슬이 한 번만 선언되는 부분입니다. 나쁜 예에서 다섯 경로에 흩어져 있던 갱신 호출이 여기로 사라집니다.",
            code: `'use strict';

const { ref, computed, effect } = require('../../lib/reactive');

const orders = ref([]);
const statusFilter = ref('all');

// 관계를 "한 번" 적습니다.
// 언제 다시 계산할지는 어디에도 적지 않습니다 —
// 나쁜 예에서 다섯 군데에 흩어져 있던
// recomputeAll() 호출이 전부 사라집니다.
// 주문을 바꾸는 경로가 여섯 번째로 생겨도
// 이 파일은 한 줄도 바뀌지 않습니다.
const visible = computed(() =>
  orders.value.filter(
    (o) => statusFilter.value === 'all' || o.status === statusFilter.value
  )
);

const totalAmount = computed(() =>
  visible.value.reduce((sum, o) => sum + o.amount, 0)
);

const showWarning = computed(() => totalAmount.value > 1_000_000);

// 바깥 세상을 건드리는 반응은 따로 둡니다.
effect(() => {
  console.log('경고 상태:', showWarning.value);
});

// 이제 값만 바꿉니다. 갱신 호출은 없습니다.
orders.value = [{ id: 'A-1', status: 'PAID', amount: 900_000 }];
orders.value = [...orders.value, { id: 'A-2', status: 'PAID', amount: 200_000 }];
// → 경고가 두 번째에서 true 로 바뀌고, 그때만 출력됩니다.

module.exports = { orders, statusFilter, visible, totalAmount, showWarning };`,
            does:
              "걸러진 목록 → 합계 → 경고로 이어지는 사슬을 선언하고, 값만 바꿔 전파를 확인합니다.",
            connects:
              "반응형 장치만 require 합니다. 화면도, 서버도 모릅니다.",
            principle:
              "바꾸는 경로가 몇 개든 이 파일은 그대로입니다. 갱신 코드가 '바꾸는 쪽'이 아니라 '관계를 아는 쪽'에 모였기 때문입니다.",
            production:
              "visible 은 매번 새 배열을 만들므로, 걸러진 결과가 같아도 다음 단계가 다시 계산됩니다. 예제의 ref 는 Object.is 로만 비교하기 때문입니다. 실제로는 배열 내용이 같으면 전파를 멈추는 비교가 필요하거나, 애초에 그 비용을 감수하고 설계합니다.",
          },
        ],
      },
      {
        id: "vue",
        label: "Vue 에서",
        stack: "Vue 3 · JavaScript · <script setup> · Composition API",
        files: [
          {
            path: "composables/useOrderSummary.js + components/OrderSummary.vue",
            treePaths: ["composables/useOrderSummary.js", "components/OrderSummary.vue"],
            langLabel: "JS + Vue",
            lang: "javascript",
            highlightLines: [5, 6, 7, 15, 16, 19, 40, 41],
            highlightNote:
              "같은 사슬이 Vue 문법으로 적힌 부분과, 화면이 그 값을 '읽기만' 하는 부분입니다. 화면에도 갱신 코드가 없습니다.",
            code: `// ── composables/useOrderSummary.js ───────────────────
import { computed } from 'vue';

export function useOrderSummary(orders, statusFilter) {
  const visible = computed(() =>
    orders.value.filter(
      (o) => statusFilter.value === 'all' || o.status === statusFilter.value
    )
  );

  // 직접 만든 computed 와 같은 일을 합니다.
  // 다른 점은 Vue 의 computed 가 "읽힐 때까지" 계산을 미루고,
  // 입력이 바뀌지 않았으면 이전 결과를 그대로 쓴다는 것입니다.
  // 사슬이 길어질수록 이 차이가 커집니다.
  const totalAmount = computed(() =>
    visible.value.reduce((sum, o) => sum + o.amount, 0)
  );

  const showWarning = computed(() => totalAmount.value > 1_000_000);

  return { visible, totalAmount, showWarning };
}

// ── components/OrderSummary.vue ──────────────────────
<script setup>
import { toRef } from 'vue';
import { useOrderSummary } from '../composables/useOrderSummary';

const props = defineProps({ orders: Array, statusFilter: String });
const { visible, totalAmount, showWarning } = useOrderSummary(
  toRef(props, 'orders'),
  toRef(props, 'statusFilter')
);
// 여기에도 갱신 코드가 없습니다.
// Vue 문서는 각 컴포넌트 인스턴스가
// 화면을 그리고 갱신하기 위한 반응형 이펙트를 만든다고 적습니다.
</script>

<template>
  <p>조건에 맞는 주문 {{ visible.length }}건 · 합계 {{ totalAmount }}원</p>
  <p v-if="showWarning" role="alert">합계가 100만 원을 넘었습니다.</p>
</template>`,
            does:
              "같은 사슬을 Vue 의 computed 로 선언하고, 화면이 그 값을 읽어 그립니다.",
            connects:
              "orders 와 statusFilter 를 인자로 받습니다. 어디서 온 값인지는 모릅니다.",
            principle:
              "사슬을 컴포넌트 바깥에 두면 다른 화면도 같은 계산을 공유합니다. 화면은 읽기만 하고, 갱신은 어느 쪽에도 적히지 않습니다.",
            production:
              "role=\"alert\" 로 경고를 띄우면 화면에 나타날 때 스크린리더가 읽어 줍니다. 다만 합계가 경계를 자주 넘나들면 반복해서 읽히므로, 실제로는 알림 방식을 따로 설계해야 합니다. 또 props 로 ref 를 그대로 받는 것은 예제를 단순히 하려는 선택이고, 실제로는 상태를 어디에 둘지부터 정해야 합니다.",
          },
          {
            path: "effects/persistFilters.js",
            lang: "javascript",
            highlightLines: [12, 13],
            highlightNote:
              "바깥 세상을 건드리는 반응과 계산을 구분하는 자리입니다. 이 구분이 흐려지면 다시 계산될 때마다 바깥일이 일어납니다.",
            code: `import { watchEffect } from 'vue';

export function persistFilters(statusFilter) {
  // 바깥 세상(저장소)을 건드립니다.
  // 이런 코드는 computed 안에 절대 두지 않습니다 —
  // computed 는 "계산"이고, 다시 계산되는 시점과 횟수를
  // 사람이 통제하지 않기 때문입니다.
  // 계산 식 안에서 저장하거나 서버를 부르면
  // 언제 몇 번 그 일이 일어나는지 아무도 모르게 됩니다.
  // 오류도 나지 않아서, 요청 횟수를 세어 보기 전까지는
  // 문제가 있다는 사실조차 드러나지 않습니다.
  watchEffect(() => {
    localStorage.setItem('orderStatusFilter', statusFilter.value);
  });
}`,
            does:
              "필터가 바뀔 때마다 브라우저 저장소에 기록합니다.",
            connects:
              "반응형 값을 읽고 바깥 세상에 씁니다. 아무도 이 결과를 읽지 않습니다.",
            principle:
              "계산과 반응을 가릅니다. 계산은 값을 돌려주고 아무것도 바꾸지 않으며, 반응은 값을 돌려주지 않고 바깥을 바꿉니다.",
            production:
              "저장소 쓰기는 실패할 수 있고(용량 초과, 접근 차단) 값이 자주 바뀌면 횟수도 문제가 됩니다. 실제로는 오류 처리와 묶음 처리가 필요하며, 서버에도 저장해야 한다면 요청 빈도를 따로 제어해야 합니다.",
          },
        ],
      },
    ],
    omitted: [
      "같은 틱에 여러 번 바뀔 때의 묶음 처리(batching)",
      "더 이상 읽지 않게 된 의존의 정리",
      "순환 참조 감지",
      "깊은 객체의 반응형 변환 비용",
      "컴포넌트가 사라질 때 이펙트 정리",
    ],
  },

  changes: [
    {
      id: "new-derived",
      label: "평균 금액",
      trigger: "'평균 주문 금액'이 추가로 필요합니다.",
      before:
        "useOrderSummary에서 필터를 통과한 주문과 합계를 계산하고 OrderSummary가 두 값을 읽습니다.",
      impactPoint:
        "합계를 주문 수로 나누는 계산을 추가합니다. 주문이 없을 때는 평균 대신 빈 상태를 표시합니다.",
      touched: [
        {
          path: "composables/useOrderSummary.js",
          why: "computed 하나를 더합니다.",
        },
        { path: "components/OrderSummary.vue", why: "그 값을 읽어 그립니다." },
      ],
      untouched: [
        {
          path: "주문을 바꾸는 모든 경로",
          why: "갱신 호출이 애초에 없습니다.",
        },
        { path: "lib/reactive.js", why: "장치는 그대로입니다." },
      ],
      caveat:
        "식 안에서 무거운 계산을 하면 그 비용이 보이지 않는 곳에서 발생합니다. 주문이 수만 건이면 평균 계산이 매번 전체를 도는데, 그 사실이 호출 지점이 없어서 더 눈에 띄지 않습니다.",
      condition:
        "새 값이 기존 반응형 값에서 계산될 때만 성립합니다. 서버에서 받아야 하는 값이면 다른 문제입니다.",
      versus:
        "손으로 갱신하는 방식이었다면 다섯 경로를 전부 확인해야 했고, 여섯 번째 경로가 생기면 다시 확인해야 합니다.",
    },
    {
      id: "new-writer",
      label: "일괄 삭제",
      trigger: "주문을 일괄 삭제하는 새 경로가 생깁니다.",
      before:
        "주문 저장소가 원본 배열을 관리하고 요약 컴포넌트는 그 배열에서 계산한 합계와 경고를 읽습니다. 일괄 처리 화면은 이미 있습니다.",
      impactPoint:
        "저장소에서 삭제에 성공한 주문만 배열에서 제거합니다. 배열을 읽는 계산값도 갱신됩니다.",
      touched: [
        { path: "stores/useOrders.js", why: "배열을 바꾸는 함수를 더합니다." },
      ],
      untouched: [
        {
          path: "composables/useOrderSummary.js",
          why: "사슬은 이미 선언되어 있습니다.",
        },
        { path: "components/", why: "읽기만 하므로 그대로입니다." },
      ],
      caveat:
        "추적되는 방식으로 바꿔야 합니다. 반응형 객체 바깥에서 원본 배열을 직접 건드리면 가로채지지 않아 아무 일도 일어나지 않고, 역시 조용합니다. 어떤 조작이 추적되는지는 알고 써야 합니다.",
      condition:
        "관계가 계산 식으로 선언되어 있을 때 성립합니다. 갱신 호출로 흩어져 있으면 같은 문제가 반복됩니다.",
      versus:
        "이것이 이 방식의 가장 큰 이점입니다 — 쓰는 쪽이 읽는 쪽을 몰라도 되고, 쓰는 경로가 늘어도 코드가 늘지 않습니다.",
    },
    {
      id: "perf",
      label: "계산 비용",
      trigger: "주문이 늘자 필터를 바꿀 때마다 화면이 눈에 띄게 느려집니다.",
      before:
        "걸러진 목록이 매번 새 배열을 만들고, 그것을 읽는 계산들이 전부 다시 돌았습니다.",
      impactPoint:
        "사슬의 어느 단계가 실제로 매번 다시 계산되는지 찾아야 합니다. 호출 지점이 없으므로 측정으로 찾습니다.",
      touched: [
        {
          path: "composables/useOrderSummary.js",
          why: "비교 방식을 바꾸거나 단계를 합칩니다.",
        },
      ],
      untouched: [
        { path: "stores/", why: "쓰는 쪽은 무관합니다." },
        { path: "components/", why: "읽는 쪽도 무관합니다." },
      ],
      caveat:
        "이것이 이 방식의 실제 대가입니다. 연쇄가 자동이라 어디서 비용이 드는지 코드만 봐서는 알 수 없고, 실행해서 측정해야 합니다. 손으로 갱신할 때는 호출 지점이 곧 비용 지점이라 눈으로 찾을 수 있었습니다.",
      condition:
        "측정 도구가 있을 때 현실적으로 가능합니다. 없으면 추측으로 고치게 되고, 보통 틀립니다.",
      versus:
        "손으로 갱신하면 비용이 보이지만 빠뜨림이 생깁니다. 둘 다 가질 수는 없고, 어느 쪽 문제가 더 아픈지로 고릅니다.",
    },
  ],

  pros: [
    {
      claim: "갱신을 빠뜨릴 수가 없습니다",
      because:
        "연결이 읽는 행위에서 자동으로 만들어지므로, 사람이 적는 곳이 없어 빠뜨릴 곳도 없습니다.",
      unless:
        "값을 반응형으로 만들지 않았거나 추적되지 않는 방식으로 바꾸면 연결이 아예 없습니다. 그때는 역시 조용히 어긋납니다.",
    },
    {
      claim: "쓰는 쪽이 읽는 쪽을 몰라도 됩니다",
      because:
        "값을 바꾸기만 하면 되고, 누가 그 값을 보는지 알 필요가 없습니다. 바꾸는 경로가 늘어도 코드가 늘지 않습니다.",
      unless:
        "이 성질이 과하면 '이 값을 바꾸면 무엇이 일어나는가'를 코드만 보고 알 수 없게 됩니다. 추적이 쉬운 만큼 예측은 어려워집니다.",
    },
    {
      claim: "필요한 범위만 다시 실행됩니다",
      because:
        "실제로 읽힌 것만 의존으로 기록되고, 값이 정말 달라졌을 때만 전파가 이어집니다.",
      unless:
        "계산 결과가 매번 새 객체나 새 배열이면 값이 같아도 달라진 것으로 보여 전파가 멈추지 않습니다.",
    },
    {
      claim: "관계가 코드에 관계로 적힙니다",
      because:
        "'합계는 걸러진 목록에서 나온다'가 식 하나로 남고, 갱신 호출로 흩어지지 않습니다. 읽기도 쉽습니다.",
      unless:
        "계산 식 안에 바깥 세상을 건드리는 코드가 섞이면 그 식은 더 이상 관계가 아니라 명령이 됩니다.",
    },
  ],

  cons: [
    {
      claim: "비용이 어디서 드는지 코드만으로는 알 수 없습니다",
      because:
        "호출 지점이 없으므로, 한 번의 변경이 얼마나 긴 연쇄를 일으키는지 읽어서 알아내기 어렵습니다.",
      unless:
        "측정 도구로는 보입니다. 다만 '측정해야 안다'는 것 자체가 손으로 갱신할 때와의 차이입니다.",
    },
    {
      claim: "추적되는 조작과 아닌 조작을 구분해야 합니다",
      because:
        "가로채기로 만들어진 장치라, 그 경계를 벗어나는 방식으로 값을 바꾸면 아무 일도 일어나지 않습니다.",
      unless:
        "어떤 방식이 추적되는지 한 번 익히면 됩니다. 문서화된 범위 안에서는 예측 가능합니다.",
    },
    {
      claim: "의존 관계가 실행 시점에만 드러납니다",
      because:
        "Vue 문서는 이 시스템이 주로 런타임 기반이라고 밝힙니다. 조건문 안에서만 읽는 값은 그 경로를 탔을 때만 의존이 됩니다.",
      unless:
        "유연함의 대가이기도 합니다. 실제로 읽지 않는 값에는 연결이 생기지 않아 불필요한 갱신이 줄어듭니다.",
    },
    {
      claim: "무한 루프를 만들기 쉽습니다",
      because:
        "다시 실행되는 코드 안에서 반응형 값을 바꾸면 그 변경이 다시 자기를 실행시킵니다.",
      unless:
        "계산과 반응을 가르는 규칙을 지키면 거의 생기지 않습니다. 계산 식은 아무것도 바꾸지 않아야 합니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "값에서 값이 파생되는 사슬이 여러 단계일 때",
        why:
          "갱신 순서를 사람이 계산하지 않아도 되고, 중간에 멈춰야 할 지점도 자동으로 판단됩니다.",
      },
      {
        case: "같은 값을 바꾸는 경로가 여럿일 때",
        why:
          "쓰는 쪽이 읽는 쪽을 몰라도 되므로, 경로가 늘어도 갱신 코드가 늘지 않습니다.",
      },
      {
        case: "실시간으로 들어오는 데이터를 화면 여러 곳이 볼 때",
        why:
          "도착한 값을 넣기만 하면 그것을 읽는 곳들이 알아서 따라옵니다.",
      },
    ],
    overkillWhen: [
      {
        case: "파생이 없고 값 하나를 한 곳에서만 보여 줄 때",
        why:
          "추적할 관계가 없습니다. 장치를 들일 이유가 없습니다.",
      },
      {
        case: "변경 이력과 재현이 핵심 요구일 때",
        why:
          "액션이라는 중간 단계가 없으므로 '무엇이 어떤 순서로 일어났는가'를 기록하기 어렵습니다. 중앙 집중 스토어가 그 일을 더 잘합니다.",
      },
      {
        case: "값이 바뀌는 시점을 정확히 통제해야 할 때",
        why:
          "자동 전파가 오히려 걸림돌이 됩니다. 언제 반영할지를 명시적으로 정해야 하는 화면이 있습니다.",
      },
    ],
    teamNeeds:
      "계산과 반응을 가르는 규칙을 팀이 지켜야 합니다. 계산 식은 값을 돌려주고 아무것도 바꾸지 않으며, 바깥을 건드리는 코드는 따로 둡니다. 이 선이 흐려지면 다시 계산될 때마다 서버 요청이 나가거나 저장이 일어나는데, 오류가 나지 않아 한참 모릅니다. 또 '계산할 수 있는 것은 직접 쓰는 값으로 두지 않는다'는 기준도 함께 필요합니다 — 두 값이 어긋날 수 있으면 반응형을 쓰는 이유가 사라집니다.",
    smallProjectCost:
      "장치 자체는 대부분의 프레임워크에 이미 들어 있어서 추가 비용이 거의 없습니다. 다만 파생이 없는 화면에서 모든 값을 반응형으로 감싸면 이해할 것만 늘어납니다. 값에서 값이 나오는 사슬이 실제로 생겼을 때 그 부분만 계산 식으로 묶는 순서가 자연스럽습니다.",
  },

  misconceptions: [
    {
      claim: "반응형은 양방향 바인딩이다.",
      verdict: "아니요",
      explanation:
        "두 가지는 다른 이야기입니다. 반응형은 '값이 바뀌면 그것을 읽은 쪽이 따라 바뀐다'는 한 방향의 전파이고, 양방향 바인딩은 화면을 고쳐도 값이 바뀌고 값을 고쳐도 화면이 바뀌는 편의 문법입니다. 확인 범위에 대한 단서로, Vue 의 반응성 심화 문서에는 'two-way binding' 이라는 표현이 등장하지 않습니다. 양방향 문법은 반응형 위에 얹힌 한 가지 사용 방식이지 반응형 자체가 아닙니다.",
    },
    {
      claim: "계산 식 안에서 서버를 불러도 된다.",
      verdict: "아니요",
      explanation:
        "계산 식이 언제, 몇 번 다시 실행될지는 사람이 통제하지 않습니다. 의존 중 하나만 바뀌어도 다시 실행되므로, 그 안에 서버 호출이나 저장이 있으면 요청이 예측할 수 없는 횟수로 나갑니다. 오류가 나지 않기 때문에 요청 횟수를 세어 보기 전까지는 문제가 드러나지 않습니다. 바깥 세상을 건드리는 코드는 '반응' 쪽에 따로 두어야 합니다.",
    },
    {
      claim: "반응형을 쓰면 성능 걱정을 하지 않아도 된다.",
      verdict: "아니요",
      explanation:
        "필요한 범위만 다시 실행된다는 것은 사실이지만, 그 범위를 좁게 유지하는 것은 설계의 몫입니다. 계산 결과가 매번 새 배열이면 내용이 같아도 전파가 멈추지 않고, 사슬이 길고 중간에 무거운 계산이 있으면 한 번의 변경이 긴 연쇄를 일으킵니다. 더 어려운 점은 호출 지점이 없어서 그 비용이 코드만 봐서는 보이지 않는다는 것입니다 — 측정해야 압니다.",
    },
    {
      claim: "React 의 상태도 같은 방식으로 동작한다.",
      verdict: "아니요",
      explanation:
        "겉보기 목적은 비슷하지만 방식이 다릅니다. 여기서 말하는 반응형은 값을 읽는 순간 의존을 기록해 두었다가 그 값을 읽은 쪽만 다시 실행합니다. React 는 상태가 바뀌면 컴포넌트 함수를 다시 실행하고 그 결과를 비교하는 방식이며, 어떤 값을 읽었는지를 추적하지 않습니다. 두 방식은 최적화 방법도, 주의할 지점도 서로 다릅니다.",
    },
    {
      claim: "직접 쓰는 값과 계산되는 값을 굳이 구분할 필요는 없다.",
      verdict: "아니요",
      explanation:
        "계산할 수 있는 것을 직접 쓰는 값으로 두면 두 값이 어긋날 수 있습니다. 합계를 따로 저장해 두면 주문이 바뀌었는데 합계만 옛것으로 남는 경우가 생기고, 그것을 막으려고 다시 갱신 코드를 적게 됩니다 — 반응형을 쓰는 이유 자체가 사라집니다. 직접 쓰는 값은 다른 값에서 나올 수 없는 것만으로 최소화합니다.",
    },
  ],

  related: [
    {
      slug: "central-store",
      relation:
        "대비. 바꾸는 경로를 좁히는 대신, 바뀐 뒤를 자동화하는 반대 방향의 선택입니다.",
    },
    {
      slug: "component-based",
      relation:
        "짝. Vue 문서는 각 컴포넌트 인스턴스가 화면을 그리고 갱신하기 위한 반응형 이펙트를 만든다고 설명합니다.",
    },
    {
      slug: "lifting-state",
      relation:
        "조합. 어디에 둘지는 여전히 판단해야 하고, 반응형은 그 뒤의 갱신만 맡습니다.",
    },
    {
      slug: "server-state",
      relation:
        "구분. 서버 사본에는 '언제 다시 가져올까'라는 질문이 따로 붙고, 반응형은 그 질문에 답하지 않습니다.",
    },
    {
      slug: "event-driven",
      relation:
        "다른 영역의 비슷한 성질. 보내는 쪽이 받는 쪽을 모른다는 점이 같습니다.",
    },
  ],

  takeaways: [
    "값을 읽는 행위 자체가 의존 선언이 됩니다. 연결을 사람이 적지 않으므로 빠뜨릴 수가 없습니다.",
    "쓰는 쪽은 읽는 쪽을 모릅니다. 값을 바꾸는 경로가 늘어도 갱신 코드는 늘지 않습니다.",
    "계산 식은 계산만 해야 합니다. 그 안에서 서버를 부르거나 저장하면 예측할 수 없는 횟수로 그 일이 일어납니다.",
    "계산할 수 있는 것을 직접 쓰는 값으로 두지 않습니다. 두 값이 어긋나면 반응형을 쓰는 이유가 사라집니다.",
    "대가는 비용이 보이지 않는다는 점입니다. 호출 지점이 없으므로 어디서 느려지는지는 측정해야 압니다.",
  ],

  quiz: [
    {
      question:
        "합계를 계산하는 식 안에서 '합계가 바뀌면 서버에 기록'하는 호출을 넣었습니다. 무엇이 문제일까요?",
      options: [
        "문제없습니다 — 합계가 바뀔 때만 실행되므로 효율적입니다",
        "계산 식이 언제 몇 번 다시 실행될지 사람이 통제하지 않으므로, 요청이 예측할 수 없는 횟수로 나가고 오류도 나지 않아 한참 모릅니다",
        "합계 값이 틀리게 계산됩니다",
        "의존 추적이 동작하지 않습니다",
      ],
      answerIndex: 1,
      explanation:
        "계산 식은 의존 중 하나만 바뀌어도 다시 실행되고, 그 시점과 횟수는 시스템이 정합니다. 그 안에 바깥 세상을 건드리는 코드가 있으면 그 일이 몇 번 일어날지 알 수 없습니다. 더 나쁜 것은 오류가 나지 않는다는 점이라, 요청 횟수를 세어 보기 전까지 드러나지 않습니다. 계산과 반응은 가릅니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "'걸러진 목록 → 합계 → 경고 여부' 사슬에서 주문이 하나 추가되었습니다. 합계는 바뀌었지만 여전히 100만 원 아래입니다. 경고 띠는 어떻게 될까요?",
      options: [
        "경고 값이 다시 계산되고 띠도 다시 그려집니다",
        "경고 값은 그대로이므로 전파가 거기서 멈추고, 경고 띠는 다시 그려지지 않습니다",
        "사슬 전체가 처음부터 다시 실행됩니다",
        "경고를 수동으로 갱신해야 합니다",
      ],
      answerIndex: 1,
      explanation:
        "전파는 값이 실제로 달라졌을 때만 이어집니다. 합계가 바뀌어 경고 식은 다시 평가되지만, 결과가 이전과 같으면 그것을 읽는 쪽에는 알림이 가지 않습니다. 이 '멈추는 지점'이 자동으로 판단된다는 것이 손으로 갱신할 때와 가장 다른 부분입니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "Vue 공식 문서가 반응성에 대해 실제로 설명하는 내용으로 맞는 것은 무엇일까요?",
      options: [
        "반응성은 양방향 바인딩을 구현하기 위한 장치라고 설명합니다",
        "변화에 선언적으로 대응할 수 있게 해 주는 프로그래밍 패러다임이라고 설명하며, Vue 3 에서 반응형 객체에는 Proxy 를 ref 에는 getter/setter 를 쓴다고 적습니다",
        "컴파일 시점에 의존 관계를 모두 분석한다고 적습니다",
        "MVVM 패턴의 구현이라고 설명합니다",
      ],
      answerIndex: 1,
      explanation:
        "문서는 반응성을 선언적으로 변화에 대응하게 해 주는 패러다임으로 소개하고, 구현에 대해 Vue 3 에서 반응형 객체에는 Proxy 를 refs 에는 getter/setter 를 쓴다고 적습니다. 또 이 시스템이 주로 런타임 기반이라고 밝히므로 컴파일 시점 분석이라는 설명은 맞지 않습니다. 확인 범위에 대한 단서로, 이 문서에는 'two-way binding' 이나 'MVVM' 이라는 표현이 등장하지 않습니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
  ],

  sources: [
    {
      title: "Reactivity in Depth",
      author: "Vue 공식 문서 (vuejs.org)",
      url: "https://vuejs.org/guide/extras/reactivity-in-depth.html",
      helpsWith: "Vue가 반응형 값을 읽고 쓰는 시점에 의존성을 추적하고 갱신하는 방식입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Single-File Components",
      author: "Vue 공식 문서 (vuejs.org)",
      url: "https://vuejs.org/guide/scaling-up/sfc.html",
      helpsWith: "Vue에서 템플릿, 로직, 스타일을 하나의 컴포넌트 파일에 담는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Choosing the State Structure",
      author: "React 공식 문서 (react.dev)",
      url: "https://react.dev/learn/choosing-the-state-structure",
      helpsWith: "중복되거나 서로 모순되는 상태를 줄이는 기준을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
