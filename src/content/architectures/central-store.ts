import type { Architecture } from "../types";

export const centralStore: Architecture = {
  slug: "central-store",
  title: "중앙 집중 스토어",
  englishTitle: "Centralized Store",
  domain: "frontend",
  category: "state",
  difficulty: "core",
  concern: "code-structure",
  readingMinutes: 19,

  oneLiner:
    "여러 화면이 공유하는 상태와 변경 규칙을 한곳에 모아 관리합니다. 여기서는 Redux의 액션과 리듀서로 구현합니다.",
  solves:
    "상태가 여러 저장소에 흩어져 있어 전체를 한 번에 들여다볼 수 없고, 어떤 순서로 무엇이 바뀌어 지금 모습이 되었는지 되짚을 수 없는 상황을 해결합니다.",
  coreIdea:
    "Redux에서는 이전 상태와 액션을 받아 다음 상태를 만드는 순수 함수를 리듀서라고 합니다. 초기 상태와 액션 순서가 같다면 같은 저장소 상태를 재현할 수 있습니다. 외부 API 응답이나 별도의 지역 상태까지 자동으로 복원되지는 않습니다.",
  classificationNote:
    "Flux 의 생각을 더 좁게 정리한 형태입니다. Flux 는 저장소 개수를 제한하지 않지만, 여기서는 하나로 모으고 변경을 순수 함수로 제한합니다. 그 제한이 비용이자 동시에 이 방식이 주는 것의 전부입니다.",
  combinesWith: [
    {
      slug: "flux",
      note: "바탕이 되는 생각입니다. 단방향 흐름과 액션이라는 개념을 그대로 가져옵니다.",
    },
    {
      slug: "lifting-state",
      note: "먼저 해 봐야 하는 단계입니다. 끌어올려 보고 정말 너무 멀어졌을 때 꺼냅니다.",
    },
    {
      slug: "server-state",
      note: "역할 분담. 서버에서 온 데이터는 여기 넣지 않고 캐시에 두는 편이 낫습니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 앱에 저장소가 아홉 개로 늘었습니다. 고객이 '어제 오후에 목록이 비어 보였다'고 하는데, 그때 어떤 필터가 걸려 있었고 어떤 주문이 로드돼 있었는지 알 길이 없습니다. 재현하려면 같은 순서로 클릭을 다시 해야 하고, 그 순서를 아무도 기억하지 못합니다. 설상가상으로 상태를 고치는 코드가 저장소마다 조금씩 달라서, 어떤 곳은 배열을 그 자리에서 바꾸고 어떤 곳은 새로 만듭니다.",
    badCode: {
      lang: "javascript",
      caption:
        "상태를 그 자리에서 바꾸면, 바뀌기 전 모습이 남지 않습니다. 비교할 기준이 없으니 '무엇이 달라졌는지'도 알 수 없습니다.",
      code: `const orderStore = {
  orders: [],
  filters: { status: 'all' },

  confirm(orderId) {
    // 그 자리에서 고칩니다.
    const order = this.orders.find((o) => o.id === orderId);
    order.status = 'CONFIRMED';
    order.confirmedAt = Date.now();  // 호출할 때마다 결과가 달라집니다

    this.notify();
  },

  setFilter(next) {
    // 여기서는 통째로 바꿉니다. 규칙이 파일마다 다릅니다.
    this.filters = { ...this.filters, ...next };
    this.notify();
  },
};

// 문제가 쌓입니다.
// 1. order.status 를 직접 고쳤으므로 "바뀌기 전 배열"이 남지 않습니다.
//    이전과 지금을 비교할 수 없으니 화면이 무엇을 다시 그려야 하는지
//    알 수 없고, 되돌리기도 불가능합니다.
// 2. Date.now() 가 안에 있어서 같은 입력에 같은 결과가 나오지 않습니다.
//    테스트에서 시간을 고정해야만 검증됩니다.
// 3. 상태를 바꾸는 규칙이 메서드마다 달라서 새 사람이 어느 쪽을
//    따라야 할지 알 수 없습니다.`,
    },
    painPoints: [
      {
        title: "전체 상태를 한 번에 볼 수 없습니다",
        detail:
          "저장소가 아홉 개면 '지금 앱의 상태'라는 것이 아홉 조각으로 흩어져 있습니다. 버그 보고에 붙일 수도, 저장해 두었다가 재현할 수도 없습니다.",
      },
      {
        title: "바뀌기 전 모습이 남지 않습니다",
        detail:
          "배열의 원소를 그 자리에서 고치면 이전 배열과 지금 배열이 같은 객체입니다. 비교할 기준이 사라지므로 '무엇이 달라졌는가'를 계산할 수 없고, 되돌리기도 만들 수 없습니다.",
      },
      {
        title: "같은 입력에 같은 결과가 나오지 않습니다",
        detail:
          "상태를 바꾸는 함수 안에 현재 시각이나 무작위 값, 서버 호출이 들어 있으면 그 함수는 호출할 때마다 다른 결과를 냅니다. 액션 목록만으로 상태를 재현할 수 없게 되고, 테스트도 어려워집니다.",
      },
      {
        title: "상태를 바꾸는 규칙이 파일마다 다릅니다",
        detail:
          "어떤 저장소는 통째로 교체하고 어떤 저장소는 일부만 고칩니다. 새로 합류한 사람은 어느 쪽을 따라야 할지 알 수 없고, 리뷰에서도 매번 같은 지적이 반복됩니다.",
      },
    ],
    resolution:
      "Redux 공식 문서가 세 가지 원칙으로 정리한 그대로입니다 — 전역 상태를 하나의 스토어 안 객체 트리에 담고, 상태를 바꾸는 유일한 방법을 액션을 보내는 것으로 제한하고, 그 변화를 순수 함수로 기술합니다. 문서는 리듀서를 이전 상태와 액션을 받아 다음 상태를 돌려주는 순수 함수라고 적고, 이전 상태를 고치는 대신 새 상태 객체를 돌려주라고 당부합니다. 그렇게 하면 '지금 상태'와 '거기까지 온 액션 목록' 두 가지만으로 어떤 화면이든 그대로 재현할 수 있습니다.",
  },

  components: [
    {
      name: "스토어 (Store)",
      role:
        "앱의 전역 상태를 담는 하나의 객체 트리입니다. Redux 문서는 이것을 단일 진실 공급원이라는 원칙으로 설명합니다.",
      notResponsibleFor: [
        "상태를 어떻게 바꿀지 판단하는 일 — 리듀서의 몫입니다",
        "서버 호출",
        "화면을 그리는 일",
      ],
      connects:
        "액션을 받아 리듀서에 넘기고, 결과를 새 상태로 삼아 구독자에게 알립니다.",
      inOms:
        "{ orders: {...}, filters: {...}, ui: {...} } 하나입니다. 이것을 통째로 떠서 버그 보고에 붙일 수 있습니다.",
    },
    {
      name: "액션 (Action)",
      role:
        "일어난 일을 설명하는 객체입니다. Redux 문서는 상태를 바꾸는 유일한 방법이 무슨 일이 일어났는지 기술하는 객체인 액션을 보내는 것이라고 적습니다.",
      notResponsibleFor: [
        "상태를 직접 고치는 일",
        "어떻게 바뀌어야 하는지 지시하는 일",
      ],
      connects:
        "화면이나 비동기 처리에서 만들어져 스토어로 보내집니다. 리듀서가 받습니다.",
      inOms:
        "{ type: 'orders/confirmed', payload: { id, confirmedAt } } — 시각까지 액션에 담는 것이 핵심입니다.",
    },
    {
      name: "리듀서 (Reducer)",
      role:
        "이전 상태와 액션을 받아 다음 상태를 돌려주는 순수 함수입니다. Redux 문서의 세 번째 원칙이 이것입니다.",
      notResponsibleFor: [
        "서버 호출이나 현재 시각 읽기 — 그러면 순수하지 않게 됩니다",
        "이전 상태를 고치는 일 — 새 객체를 돌려줍니다",
      ],
      connects:
        "스토어가 부릅니다. 바깥을 전혀 모르므로 단독으로 테스트됩니다.",
      inOms:
        "ordersReducer 는 'orders/confirmed' 를 받아 해당 주문만 바꾼 새 배열을 돌려줍니다.",
    },
    {
      name: "선택자 (Selector)",
      role:
        "상태 트리에서 화면이 필요한 모양으로 값을 꺼내는 함수입니다. 트리의 구조를 화면들로부터 숨깁니다.",
      notResponsibleFor: ["상태를 바꾸는 일"],
      connects:
        "화면이 부르고, 상태 트리를 읽습니다. 트리 모양이 바뀌어도 선택자만 고치면 화면은 그대로입니다.",
      inOms:
        "selectVisibleOrders(state) 가 주문과 필터를 함께 읽어 걸러진 목록을 돌려줍니다.",
    },
    {
      name: "비동기 처리 자리",
      role:
        "서버 호출처럼 결과가 매번 다른 일을 리듀서 바깥에서 처리하고, 결과만 액션으로 바꿔 보냅니다.",
      notResponsibleFor: ["상태를 직접 고치는 일"],
      connects:
        "화면이 부르고, 스토어에 액션을 보냅니다. 리듀서는 결과만 봅니다.",
      inOms:
        "confirmOrder(id) 가 서버를 부르고, 성공하면 서버가 준 시각을 담아 액션을 보냅니다.",
    },
  ],

  diagram: {
    runtimeHeading: "리듀서가 새 상태를 계산하면 한 스토어가 이를 교체합니다.",
    dependencyHeading: "스토어가 리듀서를 가져오고 화면은 선택자를 사용합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "app",
        id: "view",
        label: "화면",
        sublabel: "주문 확인 버튼",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "상태를 직접 고칠 수 없습니다. 액션을 보내거나, 비동기 처리 함수를 부를 뿐입니다.",
      },
      {
        icon: "clock",
        id: "thunk",
        label: "비동기 처리",
        sublabel: "서버 호출 · 현재 시각",
        kind: "inbound",
        col: 1,
        row: 0,
        detail:
          "매번 결과가 달라지는 일을 전부 여기서 끝냅니다. 리듀서를 순수하게 유지하려면 이 경계가 필요합니다.",
      },
      {
        icon: "event",
        id: "action",
        label: "액션",
        sublabel: "{ type, payload }",
        kind: "store",
        col: 2,
        row: 0,
        colSpan: 2,
        detail:
          "무슨 일이 일어났는지 기술하는 객체입니다. 서버가 준 시각처럼 '바깥에서 온 값'도 여기 실어 보내면 리듀서는 계속 순수합니다.",
      },
      {
        icon: "db",
        id: "store",
        label: "스토어",
        sublabel: "하나의 객체 트리",
        kind: "core",
        col: 1,
        row: 1,
        colSpan: 2,
        detail:
          "앱의 전역 상태가 여기 하나에 모입니다. 통째로 떠서 버그 보고에 붙이거나, 저장해 두었다가 그대로 되살릴 수 있습니다.",
      },
      {
        icon: "worker",
        id: "reducer",
        label: "리듀서",
        sublabel: "(이전 상태, 액션) → 다음 상태",
        kind: "domain",
        col: 0,
        row: 2,
        colSpan: 2,
        detail:
          "순수 함수입니다. 바깥을 모르므로 단독으로 테스트되고, 같은 액션 목록을 같은 순서로 넣으면 언제나 같은 상태가 나옵니다.",
      },
      {
        icon: "box",
        id: "newstate",
        label: "새 상태 객체",
        shortLabel: "새 상태",
        sublabel: "이전 것은 그대로 남음",
        kind: "store",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "이전 상태를 고치지 않고 새로 만듭니다. 그래서 이전과 지금을 비교할 수 있고, 되돌리기와 변경 감지가 가능해집니다.",
      },
      {
        icon: "filter",
        id: "selector",
        label: "선택자",
        sublabel: "트리 → 화면이 원하는 모양",
        kind: "outbound",
        col: 0,
        row: 3,
        detail:
          "트리의 구조를 화면들로부터 숨깁니다. 트리 모양을 바꿔도 선택자만 고치면 화면은 그대로입니다.",
      },
      {
        icon: "sync",
        id: "rerender",
        label: "다시 그리기",
        sublabel: "바뀐 부분만",
        kind: "outbound",
        col: 1,
        row: 3,
        colSpan: 3,
        detail:
          "이전 상태가 남아 있으므로 '무엇이 달라졌는지'를 참조 비교로 알 수 있고, 바뀐 부분만 다시 그릴 수 있습니다.",
      },
    ],
    runtimeEdges: [
      { from: "view", to: "thunk", kind: "runtime", label: "클릭" },
      { from: "thunk", to: "action", kind: "data", label: "결과를 담아" },
      { from: "action", to: "store", kind: "runtime", label: "dispatch" },
      { from: "store", to: "reducer", kind: "runtime", label: "(상태, 액션)" },
      { from: "reducer", to: "newstate", kind: "data", label: "반환" },
      { from: "newstate", to: "store", kind: "data", label: "교체" },
      { from: "store", to: "selector", kind: "async", label: "변경 알림" },
      { from: "selector", to: "rerender", kind: "data" },
    ],
    dependencyEdges: [
      { from: "view", to: "thunk", kind: "dependency" },
      { from: "view", to: "selector", kind: "dependency" },
      { from: "store", to: "reducer", kind: "dependency" },
      { from: "selector", to: "store", kind: "dependency" },
    ],
    runtimeNote:
      "흐름이 한 방향으로 원을 그립니다. 중요한 것은 '매번 결과가 달라지는 일'이 전부 왼쪽 위에서 끝난다는 점입니다. 서버 호출도 현재 시각도 액션이 만들어지기 전에 처리되고, 리듀서는 이미 확정된 값만 받습니다. 그래서 같은 액션 목록을 같은 순서로 다시 넣으면 언제나 같은 상태가 나옵니다.",
    dependencyNote:
      "리듀서는 아무것도 import 하지 않습니다 — 스토어도, API 모듈도, 화면도 모릅니다. 거꾸로 스토어가 리듀서를 부릅니다. 이 방향 덕분에 리듀서는 브라우저 없이, 서버 없이, 심지어 React 없이 테스트됩니다. 화면은 선택자를 통해서만 상태를 읽으므로 트리 구조에 직접 의존하지 않습니다.",
    groups: [
      {
        shortLabel: "비동기 처리",
        label: "순수하지 않은 일은 여기까지",
        fromCol: 0,
        toCol: 1,
        fromRow: 0,
        toRow: 0,
        tone: "inbound",
      },
      {
        shortLabel: "상태 계산",
        label: "순수한 영역",
        fromCol: 0,
        toCol: 3,
        fromRow: 2,
        toRow: 2,
        tone: "domain",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄에 화면, 비동기 처리, 액션이 왼쪽에서 오른쪽으로 놓이고 왼쪽 둘이 '순수하지 않은 일은 여기까지'로 묶여 있습니다. 둘째 줄 가운데에 하나의 객체 트리인 스토어가 있고, 셋째 줄에는 리듀서와 새 상태 객체가 '순수한 영역'으로 묶여 있습니다. 맨 아랫줄은 선택자와 다시 그리기입니다. 흐름은 화면에서 액션으로, 스토어와 리듀서를 거쳐 다시 화면으로 돌아오는 한 방향의 원입니다.",
  },

  flow: [
    {
      action: "주문 확인 요청",
      trace: [["view", "thunk"]],
      id: "intent",
      title: "화면이 '하고 싶은 일'을 알립니다",
      actor: "화면",
      what: "버튼이 비동기 처리 함수를 부릅니다. 상태를 직접 고치지 않습니다.",
      data: "orderId 하나.",
      codeLocation: "components/order/ConfirmOrderButton.jsx",
      failure:
        "여기서 스토어의 상태 객체를 직접 고치면 모든 보장이 깨집니다. 상태를 읽기 전용으로 두거나, 적어도 린트로 막아야 합니다.",
      highlight: "view",
    },
    {
      action: "서버 결과로 액션 구성",
      trace: [["thunk", "action"]],
      id: "effect",
      title: "순수하지 않은 일을 먼저 끝냅니다",
      actor: "비동기 처리",
      what: "서버를 부릅니다. 성공하면 서버가 준 확인 시각을 받습니다.",
      data: "POST /orders/A-1024/confirm → { confirmedAt: '2026-12-09T05:12:00Z' }.",
      codeLocation: "features/orders/ordersThunks.js",
      failure:
        "여기서 하지 않고 리듀서 안에서 Date.now() 를 부르면, 같은 액션을 다시 넣어도 다른 상태가 나옵니다. 재현과 테스트가 모두 깨집니다.",
      highlight: "thunk",
    },
    {
      action: "스토어에 액션 전달",
      trace: [["action", "store"]],
      id: "dispatch",
      title: "확정된 값을 담아 액션을 보냅니다",
      actor: "액션",
      what: "{ type: 'orders/confirmed', payload: { id, confirmedAt } } 를 스토어에 보냅니다.",
      data: "이미 확정된 값만 담깁니다 — 바깥 세상은 여기서 끝납니다.",
      codeLocation: "features/orders/ordersReducer.js 의 액션",
      failure:
        "payload 에 함수나 클래스 인스턴스를 담으면 기록과 재현이 어려워집니다. 평범한 값만 담는 편이 낫습니다.",
      highlight: "action",
    },
    {
      action: "기존 상태와 액션으로 계산",
      trace: [["store", "reducer"], ["reducer", "newstate"]],
      id: "reduce",
      title: "리듀서가 다음 상태를 만듭니다",
      actor: "리듀서",
      what: "이전 상태를 고치지 않고, 바뀐 부분만 새 객체로 만든 새 트리를 돌려줍니다.",
      data: "(이전 상태, 액션) → 다음 상태.",
      codeLocation: "features/orders/ordersReducer.js",
      failure:
        "Redux 문서는 이전 상태를 고치는 대신 새 상태 객체를 돌려주라고 당부합니다. 그 자리에서 고치면 이전과 지금이 같은 객체가 되어 변경 감지가 작동하지 않고, 화면이 다시 그려지지 않습니다.",
      highlight: "reducer",
    },
    {
      action: "새 상태를 저장하고 알림",
      trace: [["newstate", "store"], ["store", "selector"]],
      id: "swap",
      title: "스토어가 상태를 교체하고 알립니다",
      actor: "스토어",
      what: "새 트리를 현재 상태로 삼고, 구독자에게 바뀌었다고 알립니다.",
      data: "이전 트리는 버려지지 않고 기록 도구가 들고 있을 수 있습니다.",
      codeLocation: "app/store.js",
      failure:
        "모든 액션이 트리 전체의 참조를 바꾸면, 상관없는 화면까지 다시 확인하게 됩니다. 선택자와 비교로 걸러야 합니다.",
      highlight: "store",
    },
    {
      action: "필요한 값만 골라 화면 갱신",
      trace: [["selector", "rerender"]],
      id: "select",
      title: "선택자가 화면이 원하는 모양으로 꺼냅니다",
      actor: "선택자",
      what: "주문과 필터를 함께 읽어 걸러진 목록을 만듭니다.",
      data: "상태 트리 → 화면용 배열.",
      codeLocation: "features/orders/selectors.js",
      failure:
        "선택자가 매번 새 배열을 만들면 값이 같아도 '바뀐 것'으로 보입니다. 결과를 기억해 두는 수단이 필요합니다.",
      highlight: "selector",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      { path: "app", depth: 1, kind: "dir", note: "스토어를 조립하는 자리." },
      { path: "store.js", depth: 2, kind: "file" },
      {
        path: "features",
        depth: 1,
        kind: "dir",
        note: "기능별로 상태·리듀서·선택자를 함께 둡니다.",
      },
      { path: "orders", depth: 2, kind: "dir" },
      {
        path: "ordersReducer.js",
        depth: 3,
        kind: "file",
        note: "액션을 받아 주문 상태를 계산합니다.",
      },
      { path: "ordersReducer.test.js", depth: 3, kind: "file" },
      { path: "ordersThunks.js", depth: 3, kind: "file", note: "서버 호출." },
      { path: "selectors.js", depth: 3, kind: "file", note: "읽는 방법." },
      { path: "OrderListPage.jsx", depth: 3, kind: "file" },
      { path: "filters", depth: 2, kind: "dir" },
      { path: "filtersSlice.js", depth: 3, kind: "file" },
      {
        path: "components",
        depth: 1,
        kind: "dir",
        note: "스토어를 모르는 조각들.",
      },
    ],
    rationale: [
      {
        title: "기능별 폴더에 액션과 리듀서를 함께 둔 이유",
        detail:
          "Redux 공식 FAQ 는 코드 구조에 대해 한 기능과 관련된 로직을 한 파일에 모으는 '기능 폴더' 방식을 권합니다. 액션 타입·액션 생성자·리듀서를 종류별 폴더로 흩어 두면 기능 하나를 고칠 때 세 폴더를 오가게 되는데, 기능별로 모으면 한 파일에서 끝납니다.",
      },
      {
        title: "서버 호출을 슬라이스 바깥 파일로 분리한 이유",
        detail:
          "리듀서를 순수하게 유지하려면 '매번 결과가 달라지는 일'이 물리적으로 다른 파일에 있어야 합니다. 같은 파일에 두면 실수로 리듀서 안에서 부르기 쉽고, 리뷰에서도 눈에 덜 띕니다. 파일이 갈려 있으면 import 한 줄이 신호가 됩니다.",
      },
      {
        title: "선택자를 따로 둔 이유",
        detail:
          "화면이 state.orders.items.filter(...) 처럼 트리 구조를 직접 아는 순간, 트리를 바꿀 때 모든 화면을 찾아 고쳐야 합니다. 읽는 방법을 한 파일에 모으면 트리 구조가 그 파일 안쪽에만 알려집니다.",
      },
    ],
    alternatives:
      "같은 생각을 더 가볍게 구현한 상태 관리 라이브러리들도 있습니다. 스토어를 여러 개로 나누거나, 액션 객체 없이 함수 호출로 상태를 바꾸는 방식입니다. 무엇을 포기하는지가 분명합니다 — 액션 목록이 없으면 '어떤 순서로 무엇이 일어나 지금 모습이 되었는가'를 되짚을 수 없습니다. 기록과 재현이 필요 없다면 합리적인 맞바꿈입니다.",
    caveat:
      "폴더를 features 로 나눴다고 원칙이 지켜지는 것은 아닙니다. 리듀서 안에서 Date.now() 를 한 번 부르면 그 리듀서는 더 이상 순수하지 않고, 폴더 이름은 그 사실을 말해 주지 않습니다. 또 상태 객체를 읽기 전용으로 감싸지 않으면 화면 어디에서든 그 자리에서 고칠 수 있습니다 — 개발 모드에서 그런 변경을 감지해 오류로 알려 주는 설정이 실질적인 방어선입니다.",
  },

  code: {
    intro:
      "앞의 나쁜 예를 고칩니다. 첫 번째 탭은 라이브러리 없이 스토어와 리듀서를 직접 만들어 원칙 자체를 보여 줍니다 — Redux 공식 문서도 이 저수준 구조를 설명하면서, 실제 앱에서는 보통 Redux Toolkit 의 도구를 쓰고 이 코드를 직접 쓰지는 않는다고 적습니다. 두 번째 탭은 그 스토어를 React 화면에 연결합니다.",
    howToRun:
      "app/store.js는 스토어를 만드는 함수를 제공합니다. 화면에 연결할 때는 주문과 필터 리듀서를 묶어 store를 만들고 내보내세요. 리듀서만 따로 확인하려면 Node에서 ordersReducer.test.js를 실행합니다. 스토어를 만들고 액션을 차례로 보낸 뒤 getState() 를 찍어 보면, 같은 액션 목록이 언제나 같은 상태를 만든다는 것을 직접 확인할 수 있습니다. 리듀서 테스트도 같은 방식입니다 — 이전 상태와 액션을 넣고 돌아온 값을 비교하면 끝이고, 스토어도 React 도 필요 없습니다.",
    tracks: [
      {
        id: "plain",
        label: "원칙 자체 (라이브러리 없이)",
        stack: "JavaScript (CommonJS) · 외부 의존 없음 · Node 20+ 에서 실행 가능",
        files: [
          {
            path: "app/store.js",
            lang: "javascript",
            highlightLines: [18, 31],
            highlightNote:
              "상태를 바꾸는 방법이 이 한 줄로 제한되는 부분입니다. 바깥에서는 getState 로 읽을 수만 있고, 고치려면 반드시 액션을 보내야 합니다.",
            code: `'use strict';

/**
 * Redux 공식 문서는 이 저수준 구조를 설명하면서,
 * 실제 앱에서는 보통 Redux Toolkit 의 도구를 쓰고
 * 이 코드를 직접 작성하지는 않는다고 적습니다.
 * 여기서는 원칙이 무엇인지 보려고 직접 만듭니다.
 */
function createStore(reducer, preloadedState) {
  let state = preloadedState;
  const listeners = new Set();

  function dispatch(action) {
    // 상태를 바꾸는 유일한 경로입니다.
    // 리듀서가 "다음 상태"를 돌려주고, 그것으로 교체합니다.
    // 이전 상태는 고쳐지지 않았으므로 그대로 남아 있고,
    // 기록 도구가 들고 있을 수도 있습니다.
    state = reducer(state, action);
    for (const l of listeners) l();
    return action;
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  // 초기 상태를 만들기 위한 첫 호출입니다.
  dispatch({ type: '@@INIT' });

  return { getState: () => state, dispatch, subscribe };
}

module.exports = { createStore };`,
            does:
              "상태 하나를 들고, 액션이 들어오면 리듀서를 불러 새 상태로 교체한 뒤 구독자에게 알립니다.",
            connects:
              "리듀서를 인자로 받습니다. 어떤 리듀서인지 전혀 모르므로 어떤 앱에도 쓸 수 있습니다.",
            principle:
              "Redux 문서의 두 번째 원칙 그대로입니다 — 상태를 바꾸는 유일한 방법은 무슨 일이 일어났는지 기술하는 객체를 보내는 것입니다. 바깥에서는 읽기만 가능합니다.",
            production:
              "실제 구현에는 미들웨어, 리듀서 교체, 개발자 도구 연결 같은 기능이 더 있습니다. 또 상태를 읽기 전용으로 감싸 개발 모드에서 그 자리 변경을 오류로 알려 주는 장치도 중요합니다 — 예제에는 없습니다.",
          },
          {
            path: "features/orders/ordersReducer.js",
            lang: "javascript",
            highlightLines: [14, 18, 19, 21],
            highlightNote:
              "순수 함수라는 조건을 지키는 두 지점입니다 — 현재 시각을 액션에서 받고, 이전 배열을 고치지 않고 새 배열을 만듭니다.",
            code: `'use strict';

const initialState = {
  items: [],
  confirmingIds: [],
};

function ordersReducer(state = initialState, action) {
  switch (action.type) {
    case 'orders/confirmed': {
      // 현재 시각을 여기서 읽지 않습니다.
      // Date.now() 를 부르는 순간 같은 액션에 다른 결과가 나오고,
      // 액션 목록만으로 상태를 재현할 수 없게 됩니다.
      const { id, confirmedAt } = action.payload;

      return {
        ...state,
        items: state.items.map((o) =>
          o.id === id ? { ...o, status: 'CONFIRMED', confirmedAt } : o
        ),
        confirmingIds: state.confirmingIds.filter((x) => x !== id),
      };
      // map 과 filter 는 새 배열을 만듭니다.
      // 이전 배열은 그대로 남으므로 이전과 지금을 비교할 수 있고,
      // 바뀌지 않은 주문 객체는 참조가 같아서
      // 그 줄은 다시 그리지 않아도 된다는 것을 알 수 있습니다.
    }

    case 'orders/confirmRequested':
      return {
        ...state,
        confirmingIds: [...state.confirmingIds, action.payload.id],
      };

    case 'orders/confirmFailed':
      return {
        ...state,
        confirmingIds: state.confirmingIds.filter(
          (x) => x !== action.payload.id
        ),
      };

    default:
      return state; // 모르는 액션은 상태를 그대로 돌려줍니다.
  }
}

module.exports = { ordersReducer, initialState };`,
            does:
              "주문 확인의 시작·성공·실패 세 가지 액션에 각각 반응해 다음 상태를 만듭니다.",
            connects:
              "아무것도 require 하지 않습니다. 스토어가 이 함수를 부를 뿐입니다.",
            principle:
              "Redux 문서의 세 번째 원칙입니다 — 상태 트리가 액션에 의해 어떻게 변환되는지를 순수한 리듀서로 기술합니다. 바깥을 모르므로 브라우저도 서버도 React 도 없이 테스트됩니다.",
            production:
              "주문이 많아지면 매번 전체 배열을 map 하는 비용이 생깁니다. 실제로는 id 로 찾아가는 객체 형태로 두거나, 그 자리 변경처럼 보이는 코드를 써도 내부적으로 새 객체를 만들어 주는 도구를 씁니다. 또 default 에서 state 를 그대로 돌려주는 것이 중요합니다 — undefined 를 돌려주면 상태가 사라집니다.",
          },
          {
            path: "features/orders/ordersThunks.js + selectors.js",
            treePaths: ["features/orders/ordersThunks.js", "features/orders/selectors.js"],
            lang: "javascript",
            highlightLines: [14, 15, 16, 17, 35, 36, 37],
            highlightNote:
              "순수하지 않은 일이 전부 리듀서 바깥에서 끝나는 부분과, 화면이 트리 구조를 직접 알지 않게 막는 부분입니다.",
            code: `// ── features/orders/ordersThunks.js ──────────────────
'use strict';

const api = require('../../api/orders');

async function confirmOrder(store, orderId) {
  store.dispatch({ type: 'orders/confirmRequested', payload: { id: orderId } });

  // 서버 호출도, 시각도 전부 여기서 끝냅니다.
  // 리듀서에 도착할 때쯤이면 모든 값이 이미 확정되어 있고,
  // 그래서 같은 액션 목록을 다시 넣으면
  // 언제나 같은 상태가 나옵니다.
  try {
    const { confirmedAt } = await api.confirmOrder(orderId);
    store.dispatch({
      type: 'orders/confirmed',
      payload: { id: orderId, confirmedAt },
    });
  } catch (err) {
    store.dispatch({
      type: 'orders/confirmFailed',
      payload: { id: orderId, message: err.message },
    });
  }
}
module.exports = { confirmOrder };

// ── features/orders/selectors.js ─────────────────────
'use strict';

// 화면이 state.orders.items.filter(...) 를 직접 쓰면
// 트리 모양을 바꿀 때 모든 화면을 찾아 고쳐야 합니다.
// 읽는 방법을 여기 모아 두면
// 트리 구조는 이 파일 안쪽에만 알려집니다.
function selectVisibleOrders(state) {
  const { status, keyword } = state.filters;
  return state.orders.items.filter(
    (o) =>
      (status === 'all' || o.status === status) &&
      (keyword === '' || o.id.includes(keyword))
  );
}

function selectIsConfirming(state, id) {
  return state.orders.confirmingIds.includes(id);
}

module.exports = { selectVisibleOrders, selectIsConfirming };`,
            does:
              "서버 호출을 하고 결과를 액션으로 바꿔 보냅니다. 선택자는 트리에서 화면이 원하는 값을 꺼냅니다.",
            connects:
              "비동기 처리는 스토어와 API 모듈을, 선택자는 상태 트리의 모양을 압니다. 리듀서는 둘 다 모릅니다.",
            principle:
              "순수하지 않은 일과 순수한 일 사이에 파일 경계를 둡니다. 그 경계가 '액션 목록만으로 재현 가능하다'를 지탱합니다.",
            production:
              "선택자가 매번 새 배열을 만들면 값이 같아도 바뀐 것으로 보여 화면이 불필요하게 다시 그려집니다. 실제로는 입력이 같으면 이전 결과를 그대로 돌려주는 기억 장치를 씌웁니다. 또 같은 주문에 대한 중복 요청을 막는 처리도 필요합니다.",
          },
        ],
      },
      {
        id: "react",
        label: "React 에 붙이기",
        stack: "React 19 · JavaScript (JSX) · 위의 store 모듈을 그대로 사용",
        files: [
          {
            path: "features/orders/OrderListPage.jsx",
            lang: "jsx",
            highlightLines: [8, 9, 15],
            highlightNote:
              "화면이 상태를 읽는 유일한 통로가 선택자라는 점입니다. 트리 구조는 이 파일에 드러나지 않습니다.",
            code: `import { useSyncExternalStore } from 'react';
import { store } from '../../app/store';
import { selectVisibleOrders } from './selectors';
import { confirmOrder } from './ordersThunks';
import { OrderTable } from '../../components/order/OrderTable';

export function OrderListPage() {
  const state = useSyncExternalStore(store.subscribe, store.getState);
  const orders = selectVisibleOrders(state);

  return (
    <main>
      <h1>주문 목록</h1>
      <OrderTable
        orders={orders}
        onConfirm={(id) => confirmOrder(store, id)}
      />
    </main>
  );
}`,
            does:
              "선택자로 걸러진 주문 목록을 읽어 표에 넘기고, 확인 버튼이 눌리면 비동기 처리 함수를 부릅니다.",
            connects:
              "스토어를 구독하고 선택자를 통해 읽습니다. 리듀서는 모릅니다.",
            principle:
              "화면은 상태를 읽고 선택자로 표시할 값을 계산합니다. 변경은 confirmOrder가 보내는 액션을 통해 요청합니다.",
            production:
              "저장소의 상태가 그대로라면 getState는 같은 참조를 돌려줘야 합니다. 선택자가 만든 새 배열을 스냅샷으로 반환하면 반복 렌더링이 생길 수 있습니다. 여기서는 전체 상태를 구독한 뒤 필터링합니다. 큰 화면에서는 필요한 값만 구독하도록 최적화하세요.",
          },
          {
            path: "features/orders/ordersReducer.test.js",
            lang: "javascript",
            highlightLines: [18, 19, 20, 23, 24, 26, 27],
            highlightNote:
              "순수 함수라서 얻는 것이 그대로 드러나는 부분입니다 — 준비할 것도, 흉내 낼 것도 없이 값만 넣고 값을 비교합니다.",
            code: `const assert = require('node:assert/strict');
const { test } = require('node:test');
const { ordersReducer } = require('./ordersReducer');

test('확인된 주문만 상태가 바뀐다', () => {
  // 서버도, 브라우저도, React 도 필요 없습니다.
  // 리듀서가 바깥을 전혀 모르기 때문에
  // 이전 상태와 액션을 값으로 넣고
  // 돌아온 값을 비교하면 그것으로 끝입니다.
  const before = {
    items: [
      { id: 'A-1', status: 'PLACED' },
      { id: 'A-2', status: 'PLACED' },
    ],
    confirmingIds: ['A-1'],
  };

  const after = ordersReducer(before, {
    type: 'orders/confirmed',
    payload: { id: 'A-1', confirmedAt: '2026-12-09T05:12:00Z' },
  });

  assert.equal(after.items[0].status, 'CONFIRMED');
  assert.equal(after.items[1].status, 'PLACED');
  // 이전 상태가 그대로 남아 있다는 것도 함께 확인합니다.
  assert.equal(before.items[0].status, 'PLACED');
  assert.deepEqual(after.confirmingIds, []);
});`,
            does:
              "리듀서에 이전 상태와 액션을 넣고 돌아온 상태를 확인합니다. 이전 상태가 고쳐지지 않았는지도 함께 봅니다.",
            connects: "리듀서만 require 합니다. 스토어도 필요 없습니다.",
            principle:
              "'이전 상태를 고치지 않는다'는 규칙이 테스트로 검증 가능한 성질이 됩니다. 마지막 단언이 그 규칙을 직접 확인합니다.",
            production:
              "실제로는 액션마다 테스트를 두고, 상태를 그 자리에서 고치는 코드를 개발 모드에서 오류로 잡아 주는 설정도 함께 씁니다. 테스트만으로는 모든 경로를 막을 수 없습니다.",
          },
        ],
      },
    ],
    omitted: [
      "미들웨어 — 액션이 리듀서에 닿기 전에 가로채는 층",
      "선택자 결과 기억(memoization)",
      "상태를 읽기 전용으로 감싸 그 자리 변경을 막는 설정",
      "개발자 도구 연결과 액션 기록 재생",
      "스토어 상태를 저장했다가 되살리기(persist)",
    ],
  },

  changes: [
    {
      id: "repro",
      label: "오류 재현",
      trigger: "'어제 오후에 목록이 비어 보였다'는 제보를 재현해야 합니다.",
      before:
        "주문과 필터 상태를 한 스토어로 관리하지만, 문제가 생기기 전의 상태나 액션 순서를 기록하지 않습니다.",
      impactPoint:
        "초기 상태와 액션을 기록하고 같은 버전의 리듀서에 순서대로 적용합니다. 기록이 없던 어제의 상황은 단서로 재구성해야 합니다.",
      touched: [
        { path: "app/store.js", why: "진단용 기록을 추가하고 개인정보를 제외한 재현 데이터를 만듭니다." },
      ],
      untouched: [
        {
          path: "features/orders/ordersReducer.js",
          why: "순수 함수라 그대로입니다.",
        },
        { path: "features/orders/selectors.js", why: "읽는 방법은 그대로입니다." },
        { path: "components/", why: "화면은 전혀 모릅니다." },
      ],
      caveat:
        "리듀서 어딘가에서 현재 시각이나 무작위 값을 한 번이라도 읽으면 이 재현이 깨집니다. 같은 액션을 넣어도 다른 상태가 나오기 때문입니다. '순수함'은 선택 사항이 아니라 이 기능의 전제입니다.",
      condition:
        "순수하지 않은 일이 전부 액션이 만들어지기 전에 끝날 때만 성립합니다.",
      versus:
        "저장소가 흩어져 있었다면 아홉 곳을 각각 떠서 맞춰야 했고, 그 사이의 순서는 끝내 알 수 없었습니다.",
    },
    {
      id: "undo",
      label: "되돌리기",
      trigger: "'방금 한 확인을 되돌리기' 기능이 필요합니다.",
      before:
        "리듀서는 매번 새 주문 상태를 반환합니다. 지금은 스토어가 최신 상태만 보관합니다.",
      impactPoint:
        "주문 확인 직전의 상태를 별도로 보관하고 화면에서 되돌릴 수 있게 합니다. 서버 확정 취소는 별도 요청이 필요합니다.",
      touched: [
        { path: "app/store.js", why: "되돌릴 수 있는 주문 변경만 기록하고 기록의 크기를 제한합니다." },
        { path: "components/UndoButton.jsx", why: "새로 만듭니다." },
      ],
      untouched: [
        {
          path: "features/orders/ordersReducer.js",
          why: "되돌리기를 알 필요가 없습니다.",
        },
        { path: "features/filters/filtersSlice.js", why: "같습니다." },
      ],
      caveat:
        "화면 상태만 되돌아가고 서버는 그대로입니다. 서버에 이미 보낸 확인을 취소하려면 취소 요청을 따로 보내야 하고, 그 요청이 실패할 수도 있습니다. 되돌리기는 생각보다 어려운 기능이며, 이 구조는 그중 한 부분만 쉽게 해 줍니다.",
      condition:
        "이전 상태를 고치지 않는다는 규칙이 모든 리듀서에서 지켜질 때만 가능합니다. 한 곳이라도 그 자리에서 고치면 그 부분은 되돌아가지 않습니다.",
      versus:
        "그 자리에서 고치는 방식이었다면 되돌리기를 위해 모든 변경 지점에 '이전 값 저장'을 손으로 넣어야 했습니다.",
    },
    {
      id: "server-move",
      label: "서버 상태 분리",
      trigger:
        "주문 목록이 스토어에 있는데, 다른 사람이 바꾼 내용이 반영되지 않아 새로고침해야 합니다.",
      before:
        "서버에서 받은 주문 배열을 스토어에 넣어 두고 직접 관리했습니다. 언제 다시 가져올지, 언제 오래된 것으로 볼지를 손으로 정해야 했습니다.",
      impactPoint:
        "서버 주문은 조회 캐시로 옮기고 화면의 필터와 선택 상태는 스토어에 남깁니다. 다른 사용자의 변경은 재조회 시점에 반영합니다.",
      touched: [
        { path: "features/orders/ordersReducer.js", why: "items 를 걷어냅니다." },
        { path: "features/orders/OrderListPage.jsx", why: "목록을 다른 경로로 읽습니다." },
        {
          path: "features/orders/selectors.js",
          why: "스토어의 items를 직접 읽던 선택자가 조회 결과와 필터를 입력으로 받게 합니다.",
        },
        { path: "features/orders/ordersThunks.js", why: "확인 성공 시 관련 주문 목록 캐시를 무효화합니다." },
      ],
      untouched: [
        {
          path: "features/filters/filtersSlice.js",
          why: "화면이 만든 값이라 그대로 남습니다.",
        },
        { path: "app/store.js", why: "구조는 같습니다." },
      ],
      caveat:
        "두 종류의 상태가 공존하게 되어 '이 값은 어디서 읽나'라는 질문이 하나 늘어납니다. 그 경계를 팀이 명확히 하지 않으면 같은 데이터가 양쪽에 생길 수 있고, 그것이 처음 문제보다 나쁩니다.",
      condition:
        "서버 데이터와 화면이 만든 값을 구분할 수 있을 때 성립합니다. 구분이 어려운 값 — 예를 들어 서버에서 받아 사용자가 편집 중인 폼 — 은 따로 판단해야 합니다.",
      versus:
        "전부 스토어에 두면 일관돼 보이지만, 다시 가져오기·오래됨 판단·요청 중복 제거를 전부 직접 만들게 됩니다.",
    },
  ],

  pros: [
    {
      claim: "앱의 상태를 통째로 떠서 옮길 수 있습니다",
      because:
        "전역 상태가 하나의 객체 트리에 있으므로 보고에 붙이거나, 저장했다가 되살리거나, 서버에서 만든 상태를 그대로 이어받을 수 있습니다.",
      unless:
        "트리 안에 함수나 클래스 인스턴스를 넣으면 떠낼 수 없게 됩니다. 평범한 값만 담아야 성립합니다.",
    },
    {
      claim: "같은 액션 목록이 언제나 같은 상태를 만듭니다",
      because:
        "리듀서가 순수 함수이기 때문입니다. 재현, 기록 재생, 테스트가 전부 이 성질 위에 서 있습니다.",
      unless:
        "리듀서 안에서 현재 시각이나 무작위 값을 한 번만 읽어도 깨집니다. 예외가 하나도 없어야 합니다.",
    },
    {
      claim: "무엇이 달라졌는지 값싸게 알 수 있습니다",
      because:
        "이전 상태를 고치지 않고 새로 만들므로, 바뀌지 않은 부분은 참조가 같습니다. 깊이 비교하지 않고도 판단할 수 있습니다.",
      unless:
        "매번 트리 전체를 새로 만들면 모든 것이 바뀐 것으로 보입니다. 바뀐 가지만 새로 만들어야 이 이점이 살아납니다.",
    },
    {
      claim: "상태를 바꾸는 규칙이 한 가지로 통일됩니다",
      because:
        "모든 변경이 '액션을 받아 다음 상태를 돌려주는 함수'를 지납니다. 파일마다 다른 방식이 생길 자리가 없습니다.",
      unless:
        "화면이 상태 객체를 직접 고칠 수 있으면 규칙 바깥의 경로가 생깁니다. 읽기 전용으로 감싸거나 개발 모드에서 감지해야 합니다.",
    },
  ],

  cons: [
    {
      claim: "작은 변경에도 거쳐야 할 자리가 많습니다",
      because:
        "값 하나를 바꾸려 해도 액션 정의·리듀서 분기·선택자·화면 연결을 손대게 됩니다.",
      unless:
        "그 값을 보는 곳이 한 화면뿐이라면 애초에 전역에 둘 이유가 없습니다. 지역 상태로 두면 한 파일에서 끝납니다.",
    },
    {
      claim: "서버 데이터에는 잘 맞지 않습니다",
      because:
        "서버에서 온 데이터는 '어디에 둘까'보다 '언제 오래된 것으로 볼까', '언제 다시 가져올까'가 핵심 질문인데, 이 구조는 그 질문에 답하지 않습니다. 직접 만들면 다시 가져오기·중복 요청 제거·오래됨 판단을 전부 손으로 짜게 됩니다.",
      unless:
        "서버 상태를 다루는 수단을 따로 쓰고, 스토어에는 화면이 스스로 만든 값만 남기면 됩니다.",
    },
    {
      claim: "모든 변경이 한 트리를 지납니다",
      because:
        "관계없는 기능의 액션도 같은 스토어를 거치므로, 구독과 비교를 잘못 설계하면 상관없는 화면까지 다시 확인하게 됩니다.",
      unless:
        "선택자와 결과 기억을 제대로 쓰면 실제 다시 그리기는 걸러집니다. 다만 그 설계가 필요하다는 점 자체가 비용입니다.",
    },
    {
      claim: "'순수함'을 코드로 강제하기 어렵습니다",
      because:
        "리듀서 안에서 Date.now() 를 부르는 것을 막아 주는 장치가 기본으로는 없습니다. 지키는 것은 사람입니다.",
      unless:
        "순수하지 않은 일을 다른 파일로 분리하고 린트 규칙을 두면 상당 부분 막힙니다. 완전하지는 않습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "여러 화면이 같은 값을 보고, 그 값이 자주 바뀔 때",
        why:
          "한 곳에 모아 두면 어긋날 수가 없고, 변경 경로가 하나라 추적도 됩니다.",
      },
      {
        case: "'어떻게 이 상태가 되었는지'를 되짚어야 할 때",
        why:
          "액션 목록과 순수한 리듀서가 있으면 어떤 화면이든 그대로 재현됩니다.",
      },
      {
        case: "되돌리기·다시 하기 같은 기능이 필요할 때",
        why:
          "이전 상태들이 고쳐지지 않고 남아 있으므로 목록을 들고 오가면 됩니다.",
      },
    ],
    overkillWhen: [
      {
        case: "상태 대부분이 서버에서 온 데이터일 때",
        why:
          "다시 가져오기와 오래됨 판단을 직접 만들게 됩니다. 그 일을 전담하는 수단이 따로 있습니다.",
      },
      {
        case: "끌어올리기로 충분한 범위일 때",
        why:
          "공통 부모가 가까우면 전역에 둘 이유가 없습니다. 먼저 끌어올려 보고 정말 멀 때 꺼냅니다.",
      },
      {
        case: "기록도 재현도 필요 없을 때",
        why:
          "이 구조가 주는 것의 상당 부분이 그 두 가지입니다. 쓰지 않을 기능을 위해 제약을 질 이유는 없습니다.",
      },
    ],
    teamNeeds:
      "리듀서 안에서 바깥 세상을 건드리지 않는다는 규칙을 팀 전체가 지켜야 합니다. 한 사람이 한 번 Date.now() 를 넣으면 재현도 기록 재생도 그 지점부터 깨지는데, 그 사실이 즉시 드러나지 않는다는 것이 어렵습니다. 또 '무엇을 전역에 두고 무엇을 지역에 둘 것인가'의 기준이 없으면 스토어가 모든 값의 쓰레기통이 됩니다 — 여러 화면이 보는 값만 올린다는 선이 필요합니다.",
    smallProjectCost:
      "화면이 몇 개뿐이라면 비용만 남습니다. 값 하나에 네 자리를 거치게 되고, 그 대가인 재현과 되돌리기는 쓸 일이 없습니다. 상태 끌어올리기로 시작해서, 공통 부모가 실제로 앱 최상위까지 올라가고 그 값을 보는 화면이 셋을 넘을 때 도입해도 늦지 않습니다. 그때도 액션과 화면은 거의 그대로 옮겨집니다.",
  },

  misconceptions: [
    {
      claim: "Flux 와 같은 것이다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "단방향 흐름과 액션이라는 생각은 Flux 에서 왔습니다. 하지만 Flux 공식 문서는 주요 부분을 디스패처·저장소'들'·뷰로 들며 저장소 개수를 제한하지 않습니다. 전역 상태를 하나의 객체 트리에 담고, 상태를 읽기 전용으로 두고, 변경을 순수 함수로 기술한다는 세 가지는 Redux 가 자기 원칙으로 내세우는 것입니다. 더 넓은 Flux 안의 한 가지 선택이라고 보는 편이 정확합니다.",
    },
    {
      claim: "전역 상태 관리 도구를 쓰면 상태 관리가 해결된다.",
      verdict: "아니요",
      explanation:
        "이 구조가 답하는 질문은 '여러 화면이 보는 값을 어떻게 한 곳에서 일관되게 바꿀 것인가'입니다. '서버 데이터가 언제 오래된 것이 되는가', '이 값은 전역에 둘 값인가' 같은 질문에는 답하지 않습니다. 특히 상태 대부분이 서버에서 온 데이터라면, 여기에 담는 순간 다시 가져오기·중복 요청 제거·오래됨 판단을 전부 직접 만들게 됩니다.",
    },
    {
      claim: "리듀서 안에서 서버를 부르면 코드가 짧아지니 더 낫다.",
      verdict: "아니요",
      explanation:
        "리듀서가 순수하다는 것이 이 구조가 주는 것의 전제입니다. 서버 호출이나 현재 시각 읽기가 들어가면 같은 액션에 다른 결과가 나오고, 액션 목록으로 상태를 재현할 수 없게 되며, 테스트는 시간을 고정하거나 서버를 흉내 내야 합니다. 짧아진 몇 줄의 대가가 그 전부입니다. 바깥 세상의 값은 액션에 실어 보냅니다.",
    },
    {
      claim: "상태를 그 자리에서 고쳐도 알림만 보내면 화면은 갱신된다.",
      verdict: "아니요",
      explanation:
        "Redux 문서는 이전 상태를 고치는 대신 새 상태 객체를 돌려주라고 당부합니다. 그 자리에서 고치면 이전 상태와 지금 상태가 같은 객체가 되어, 참조를 비교하는 변경 감지가 '바뀌지 않았다'고 판단합니다. 알림을 보내도 화면이 다시 그려지지 않는 버그가 여기서 나오고, 되돌리기와 기록 재생도 함께 불가능해집니다.",
    },
    {
      claim: "화면에서 state.orders.items 를 직접 읽어도 똑같다.",
      verdict: "아니요",
      explanation:
        "트리 구조를 화면이 직접 알게 되면, 나중에 트리 모양을 바꿀 때 그 구조를 아는 모든 화면을 찾아 고쳐야 합니다. 선택자를 거치면 구조는 한 파일 안쪽에만 알려집니다. 또 선택자는 여러 가지를 조합한 계산 — 주문과 필터를 함께 읽어 걸러진 목록을 만드는 일 — 을 한 곳에 모으는 자리이기도 합니다.",
    },
  ],

  related: [
    {
      slug: "flux",
      relation: "바탕. 단방향 흐름과 액션이라는 개념을 여기서 가져왔습니다.",
    },
    {
      slug: "lifting-state",
      relation:
        "먼저 해 볼 것. 끌어올려 보고 정말 공통 부모가 멀 때 이쪽을 꺼냅니다.",
    },
    {
      slug: "server-state",
      relation:
        "역할 분담. 서버 데이터를 빼내면 스토어에는 화면이 만든 값만 남습니다.",
    },
    {
      slug: "reactivity",
      relation:
        "다른 접근. 값이 바뀌면 그 값을 읽은 곳이 알아서 따라 바뀌는 방식으로, 액션이라는 중간 단계가 없습니다.",
    },
    {
      slug: "event-sourcing",
      relation:
        "다른 영역의 같은 생각. 상태가 아니라 일어난 일의 목록을 진실로 삼고, 상태는 그것을 접어서 얻습니다.",
    },
  ],

  takeaways: [
    "전역 상태를 하나의 객체 트리에 담고, 바꾸는 유일한 방법을 액션 보내기로 제한하고, 변화를 순수 함수로 기술합니다 — Redux 가 내세우는 세 원칙입니다.",
    "리듀서는 바깥 세상을 몰라야 합니다. 서버 호출도 현재 시각도 액션이 만들어지기 전에 끝내고, 확정된 값만 실어 보냅니다.",
    "이전 상태를 고치지 않고 새로 만듭니다. 그래야 변경 감지와 되돌리기와 기록 재생이 가능해집니다.",
    "Flux 와 같은 것이 아닙니다. Flux 는 저장소 개수를 제한하지 않으며, 하나로 모으는 것은 여기서 더해진 선택입니다.",
    "서버 데이터는 여기 넣지 않는 편이 낫습니다. 넣는 순간 다시 가져오기와 오래됨 판단을 직접 만들게 됩니다.",
  ],

  quiz: [
    {
      question:
        "리듀서 안에서 confirmedAt 을 Date.now() 로 채우면 무엇이 깨질까요?",
      options: [
        "아무것도 깨지지 않습니다 — 코드가 짧아져서 더 낫습니다",
        "화면이 다시 그려지지 않습니다",
        "같은 액션 목록을 다시 넣어도 다른 상태가 나오므로, 재현과 기록 재생과 테스트가 함께 깨집니다",
        "액션의 payload 가 커집니다",
      ],
      answerIndex: 2,
      explanation:
        "Redux 의 세 번째 원칙은 상태 변화를 순수한 리듀서로 기술하는 것입니다. 순수하다는 것은 같은 입력에 언제나 같은 출력을 낸다는 뜻이고, 그 성질 위에 재현·기록 재생·테스트가 서 있습니다. 현재 시각은 호출할 때마다 달라지므로 그 전부가 무너집니다. 바깥에서 온 값은 액션에 실어 보냅니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "리듀서에서 state.items.find(o => o.id === id).status = 'CONFIRMED' 로 고치고 알림을 보냈는데 화면이 그대로입니다. 이유는 무엇일까요?",
      options: [
        "알림을 두 번 보내야 합니다",
        "이전 상태를 그 자리에서 고쳤으므로 이전과 지금이 같은 객체이고, 참조를 비교하는 변경 감지가 '바뀌지 않았다'고 판단합니다",
        "선택자를 쓰지 않아서입니다",
        "액션의 type 이름이 잘못되었습니다",
      ],
      answerIndex: 1,
      explanation:
        "Redux 문서는 이전 상태를 고치는 대신 새 상태 객체를 돌려주라고 당부합니다. 그 자리에서 고치면 이전 상태와 지금 상태가 같은 객체를 가리키게 되어, 값싼 참조 비교로는 차이를 알 수 없습니다. 같은 이유로 되돌리기와 기록 재생도 불가능해집니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "Flux 와 중앙 집중 스토어(Redux)의 관계로 가장 정확한 설명은 무엇일까요?",
      options: [
        "완전히 같은 것이며 이름만 다릅니다",
        "Flux 공식 문서는 저장소를 여러 개 두며 개수를 제한하지 않고, 하나의 객체 트리·읽기 전용 상태·순수 함수 변경은 Redux 가 자기 원칙으로 내세우는 것입니다",
        "Flux 가 Redux 보다 나중에 나왔습니다",
        "Redux 는 단방향 흐름을 쓰지 않습니다",
      ],
      answerIndex: 1,
      explanation:
        "Flux 공식 문서는 주요 부분을 디스패처·저장소들·뷰로 들며 저장소를 복수로 적고 개수를 제한하지 않습니다. 반면 Redux 공식 문서는 세 가지 원칙으로 단일 진실 공급원, 읽기 전용 상태, 순수 함수에 의한 변경을 제시합니다. 단방향 흐름이라는 바탕은 공유하되, 하나로 모으는 것은 Redux 쪽에서 더해진 선택입니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
  ],

  sources: [
    {
      title: "useSyncExternalStore",
      author: "React",
      url: "https://react.dev/reference/react/useSyncExternalStore",
      helpsWith: "외부 저장소의 상태가 바뀌기 전까지 스냅샷이 같은 값을 반환해야 하는 이유를 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Redux: Three Principles",
      author: "Redux 공식 문서 (redux.js.org)",
      url: "https://redux.js.org/understanding/thinking-in-redux/three-principles",
      helpsWith: "Redux에서 상태를 한곳에 두고 액션과 순수 함수로 변경하는 세 가지 원칙입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Flux: In-Depth Overview",
      author: "Facebook (Meta) · 보관된 공식 문서",
      url: "https://facebookarchive.github.io/flux/docs/in-depth-overview/",
      helpsWith: "초기 Flux의 디스패처와 스토어, 뷰 사이의 단방향 흐름을 설명하는 보관 문서입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Redux FAQ: Code Structure",
      author: "Redux 공식 문서 (redux.js.org)",
      url: "https://redux.js.org/faq/code-structure",
      helpsWith: "Redux가 특정 폴더 구성을 강제하지 않는 이유와 기능별 파일 구성을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "TanStack Query — Overview",
      author: "TanStack 공식 문서 (tanstack.com)",
      url: "https://tanstack.com/query/latest/docs/framework/react/overview",
      helpsWith: "서버가 관리하는 데이터의 캐싱, 중복 요청 처리, 동기화 문제를 정리합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
