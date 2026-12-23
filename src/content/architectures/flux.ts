import type { Architecture } from "../types";

export const flux: Architecture = {
  slug: "flux",
  title: "Flux 아키텍처",
  englishTitle: "Flux",
  domain: "frontend",
  category: "state",
  difficulty: "core",
  concern: "interaction",
  readingMinutes: 19,

  oneLiner:
    "화면에서 일어난 일을 '액션'이라는 사실로 바꿔 한 곳으로 보내고, 그 사실을 받은 저장소만 상태를 고치게 해서 데이터가 한 방향으로만 흐르게 하는 방식입니다.",
  solves:
    "값이 바뀌는 경로가 여러 갈래라 한 곳을 고치면 예상치 못한 곳이 연쇄로 따라 바뀌고, 지금 화면이 왜 이 모습인지 거슬러 올라갈 수 없는 상황을 해결합니다.",
  coreIdea:
    "상태를 바꾸는 유일한 입구를 하나로 만듭니다. 화면은 상태를 직접 고칠 수 없고, '무슨 일이 일어났다'는 사실만 보낼 수 있습니다. 그 사실을 어떻게 반영할지는 저장소가 혼자 정합니다.",
  classificationNote:
    "Flux 는 라이브러리가 아니라 패턴입니다. 원문도 공식 프레임워크라기보다 패턴에 가깝다고 적습니다. 또 상태를 '어디에 둘지'가 아니라 '어떻게 바꿀지'에 대한 것이라, 상태 끌어올리기와 대체 관계가 아닙니다.",
  combinesWith: [
    {
      slug: "lifting-state",
      note: "먼저 하는 판단입니다. 값을 어디에 둘지 정한 다음, 그 값을 바꾸는 규칙을 정하는 것이 Flux 입니다.",
    },
    {
      slug: "central-store",
      note: "Flux 의 생각을 더 좁게 정리한 형태입니다. 저장소를 하나로 줄이고 변경을 순수 함수로 제한합니다.",
    },
    {
      slug: "component-based",
      note: "전제. 원문도 Flux 가 React 의 조합 가능한 뷰 컴포넌트를 보완한다고 적습니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 화면에 '주문 확인' 버튼이 생겼습니다. 누르면 그 주문의 상태가 바뀌고, 상단의 '미확인 주문' 배지 숫자가 줄고, 왼쪽 요약 패널의 집계가 바뀌고, 목록에서 '미확인만 보기' 필터가 켜져 있으면 그 줄이 사라져야 합니다. 각 화면이 서로를 직접 호출해서 갱신하도록 만들었더니, 어느 날 배지만 줄고 집계는 그대로인 상태가 생겼는데 어디서 끊겼는지 알 수가 없습니다.",
    badCode: {
      lang: "javascript",
      caption:
        "버튼이 자기 일을 하면서 다른 화면들까지 직접 갱신합니다. 갱신 경로가 호출의 수만큼 늘어나고, 그중 하나가 빠지면 조용히 어긋납니다.",
      code: `function ConfirmOrderButton({ order, badge, summary, list }) {
  async function handleClick() {
    await api.confirmOrder(order.id);

    // 여기서부터가 문제입니다.
    // 이 버튼이 "누가 갱신되어야 하는지"를 알고 있습니다.
    order.status = 'CONFIRMED';         // 1. 직접 고칩니다
    badge.decrease();                    // 2. 배지에게 알립니다
    summary.recount();                   // 3. 집계에게 알립니다
    list.removeIfFilteredOut(order.id);  // 4. 목록에게 알립니다

    // 그런데 집계가 다시 세는 과정에서
    // 배지를 또 갱신하도록 만들어져 있다면?
    // 갱신이 갱신을 부르고, 어디서 끝나는지 알 수 없습니다.
  }

  return <button onClick={handleClick}>주문 확인</button>;
}

// 새 화면이 하나 생길 때마다 이 버튼에 줄이 하나 늘어납니다.
// 그리고 "주문 확인"을 하는 다른 자리 — 일괄 확인, 단축키,
// 알림에서 바로 확인 — 마다 같은 네 줄을 다시 써야 합니다.`,
    },
    painPoints: [
      {
        title: "갱신이 갱신을 부릅니다",
        detail:
          "집계를 다시 세는 코드가 배지를 건드리고, 배지가 다시 무언가를 건드리면 연쇄가 시작됩니다. Flux 원문은 MVC 에서 겪은 문제를 설명하면서 바로 이 연쇄 갱신(cascading updates)과, 데이터 흐름이 얽혀 결과를 예측할 수 없게 되는 상황을 지목합니다.",
      },
      {
        title: "같은 일을 하는 자리마다 코드가 복제됩니다",
        detail:
          "주문을 확인하는 입구가 버튼·일괄 처리·단축키·알림 넷이면, 네 곳에 같은 갱신 네 줄이 생깁니다. 다섯 번째 화면이 추가되면 네 곳을 모두 찾아 한 줄씩 더해야 하고, 한 곳을 빠뜨리면 그 입구로 들어올 때만 어긋납니다.",
      },
      {
        title: "지금 화면이 왜 이런지 거슬러 올라갈 수 없습니다",
        detail:
          "값을 바꿀 수 있는 곳이 여러 군데면, 잘못된 값을 보고도 누가 그렇게 만들었는지 알 수 없습니다. 중단점을 걸 자리가 한 곳으로 정해지지 않습니다.",
      },
      {
        title: "양방향 연결이 흐름을 더 흐립니다",
        detail:
          "화면과 값을 양쪽으로 묶어 두면 화면을 고쳐도 값이 바뀌고 값을 고쳐도 화면이 바뀝니다. 원문은 양방향 바인딩이 연쇄 갱신을 불렀다고 적습니다. 편해 보이지만 흐름의 방향이 사라집니다.",
      },
    ],
    resolution:
      "버튼은 '주문을 확인했다'는 사실만 만들어 한 곳으로 보냅니다. 그 사실을 받은 저장소들이 각자 알아서 자기 상태를 고치고, 바뀌었다고 알립니다. 화면은 그 알림을 듣고 다시 그립니다. 버튼은 배지도 집계도 목록도 모릅니다 — 새 화면이 생겨도 버튼은 그대로입니다.",
  },

  components: [
    {
      name: "액션 (Action)",
      role:
        "일어난 일을 나타내는 평범한 객체입니다. 원문은 새 데이터와 그것을 식별하는 type 속성을 담은 단순한 객체라고 적습니다.",
      notResponsibleFor: [
        "어떤 화면이 갱신되어야 하는지 — 그건 받는 쪽이 정합니다",
        "상태를 직접 고치는 일",
        "서버를 부르는 일",
      ],
      connects:
        "액션 생성자가 만들어 디스패처에 넘깁니다. 모든 저장소가 같은 객체를 받습니다.",
      inOms:
        "{ type: 'ORDER_CONFIRMED', orderId: 'A-1024' } — '무엇이 일어났는가'만 담습니다.",
    },
    {
      name: "디스패처 (Dispatcher)",
      role:
        "원문의 표현으로, Flux 애플리케이션의 모든 데이터 흐름을 관리하는 중앙 허브입니다. 받은 액션을 등록된 모든 저장소에 전달합니다.",
      notResponsibleFor: [
        "상태를 가지는 일",
        "무엇을 할지 판단하는 일 — 전달만 합니다",
      ],
      connects:
        "액션 생성자에게서 액션을 받고, 등록된 저장소 전부에 콜백으로 넘깁니다.",
      inOms:
        "'ORDER_CONFIRMED' 하나를 주문 저장소·배지 저장소·집계 저장소 모두에 전달합니다.",
    },
    {
      name: "저장소 (Store)",
      role:
        "원문의 표현으로, 애플리케이션의 상태와 로직을 담습니다. 자기 상태를 고칠 수 있는 유일한 주체입니다.",
      notResponsibleFor: [
        "다른 저장소의 상태를 고치는 일",
        "화면을 직접 바꾸는 일 — 바뀌었다고 알릴 뿐입니다",
      ],
      connects:
        "디스패처에 콜백을 등록하고, 상태가 바뀌면 변경 이벤트를 냅니다. 원문은 저장소의 역할이 전통적 MVC 의 모델과 다소 비슷하다고 설명합니다.",
      inOms:
        "주문 저장소는 주문 목록을, 배지 저장소는 미확인 건수를 각각 따로 가집니다.",
    },
    {
      name: "뷰 · 컨트롤러-뷰 (View · Controller-View)",
      role:
        "저장소의 변경 알림을 듣고 상태를 읽어 다시 그립니다. 원문은 저장소에서 데이터를 가져오는 접착 코드를 제공하는 컴포넌트를 '컨트롤러-뷰' 라고 부릅니다.",
      notResponsibleFor: [
        "상태를 직접 고치는 일",
        "다른 화면을 갱신하는 일",
      ],
      connects:
        "저장소의 변경 이벤트를 듣고, 자식들에게 props 로 값을 내려보냅니다. 사용자 입력이 생기면 액션을 만듭니다.",
      inOms:
        "주문 목록 페이지가 컨트롤러-뷰입니다. 아래의 표와 줄들은 받은 값만 그립니다.",
    },
    {
      name: "액션 생성자 (Action Creator)",
      role:
        "액션을 만들어 디스패처에 보내는 함수입니다. 원문은 이를 디스패처 헬퍼 메서드라고 부르고, Flux 갱신 주기의 네 번째 부분으로 생각하면 유용하다고 적습니다.",
      notResponsibleFor: [
        "상태를 고치는 일",
      ],
      connects:
        "화면이 부릅니다. 서버 호출이 필요한 경우 보통 여기서 처리하고, 결과를 액션으로 바꿉니다.",
      inOms:
        "confirmOrder(orderId) 가 서버를 부르고 성공하면 ORDER_CONFIRMED 액션을 보냅니다.",
    },
  ],

  diagram: {
    runtimeHeading: "디스패처가 한 액션을 모든 저장소에 전달합니다.",
    dependencyHeading: "각 저장소는 디스패처를 참조하고 서로는 참조하지 않습니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "app",
        id: "view",
        label: "뷰",
        sublabel: "주문 확인 버튼",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "사용자 입력을 받습니다. 상태를 고칠 권한이 없고, '무슨 일이 일어났는지'만 말할 수 있습니다. 누가 갱신되어야 하는지도 모릅니다.",
      },
      {
        icon: "worker",
        id: "creator",
        label: "액션 생성자",
        sublabel: "confirmOrder()",
        kind: "inbound",
        col: 1,
        row: 0,
        detail:
          "서버를 부르고, 결과를 액션으로 바꿉니다. 원문은 이것을 디스패처 헬퍼 메서드라 부르며 갱신 주기의 네 번째 부분으로 볼 수 있다고 적습니다.",
      },
      {
        icon: "event",
        id: "action",
        label: "액션",
        sublabel: "{ type, orderId }",
        kind: "store",
        col: 2,
        row: 0,
        detail:
          "일어난 일을 담은 평범한 객체입니다. type 으로 무엇인지 알리고, 필요한 데이터를 함께 싣습니다. 명령이 아니라 사실입니다.",
      },
      {
        icon: "send",
        id: "dispatcher",
        label: "디스패처",
        sublabel: "중앙 허브",
        kind: "core",
        col: 1,
        row: 1,
        colSpan: 2,
        detail:
          "모든 데이터 흐름이 지나는 한 지점입니다. 판단하지 않고 등록된 저장소 전부에 전달하기만 합니다. 중단점을 걸 자리가 여기 하나로 정해집니다.",
      },
      {
        icon: "order",
        id: "store-order",
        label: "주문 저장소",
        shortLabel: "주문 저장소",
        sublabel: "주문 목록",
        kind: "domain",
        col: 0,
        row: 2,
        detail:
          "자기 상태를 고칠 수 있는 유일한 주체입니다. 같은 액션을 받아도 다른 저장소와 무관하게 자기 몫만 처리합니다.",
      },
      {
        icon: "tag",
        id: "store-badge",
        label: "배지 저장소",
        shortLabel: "배지 저장소",
        sublabel: "미확인 건수",
        kind: "domain",
        col: 1,
        row: 2,
        detail:
          "같은 액션을 받아 숫자를 줄입니다. 주문 저장소가 알려 주는 것이 아니라 액션을 직접 받습니다 — 그래서 둘 사이에 호출 관계가 없습니다.",
      },
      {
        icon: "stat",
        id: "store-summary",
        label: "집계 저장소",
        shortLabel: "집계 저장소",
        sublabel: "상태별 건수",
        kind: "domain",
        col: 2,
        row: 2,
        detail:
          "역시 같은 액션을 받습니다. 새 저장소를 더해도 액션을 보내는 쪽은 고칠 것이 없습니다.",
      },
      {
        icon: "bell",
        id: "controller-view",
        label: "컨트롤러-뷰",
        shortLabel: "상태 구독",
        sublabel: "변경 이벤트 수신",
        kind: "outbound",
        col: 3,
        row: 2,
        detail:
          "저장소의 변경 알림을 듣고 값을 읽어 아래로 내려보냅니다. 원문은 트리 깊은 곳에 컨트롤러-뷰를 여럿 두면 단일한 데이터 흐름을 해칠 수 있다고 경고합니다.",
      },
      {
        icon: "sync",
        id: "rerender",
        label: "다시 그리기",
        sublabel: "화면 전체가 같은 사실을 반영",
        kind: "outbound",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "세 저장소가 각자 갱신되고, 그것을 듣는 화면들이 다시 그려집니다. 어느 한 곳이 빠질 수 없습니다 — 모두가 같은 액션을 직접 받았기 때문입니다.",
      },
    ],
    runtimeEdges: [
      { from: "view", to: "creator", kind: "runtime", label: "클릭" },
      { from: "creator", to: "action", kind: "data", label: "서버 성공 후" },
      { from: "action", to: "dispatcher", kind: "runtime" },
      { from: "dispatcher", to: "store-order", kind: "runtime", label: "전달" },
      { from: "dispatcher", to: "store-badge", kind: "runtime", label: "전달" },
      { from: "dispatcher", to: "store-summary", kind: "runtime", label: "전달" },
      { from: "store-order", to: "controller-view", kind: "async", label: "변경 알림" },
      { from: "store-badge", to: "controller-view", kind: "async", label: "변경 알림" },
      { from: "store-summary", to: "controller-view", kind: "async", label: "변경 알림" },
      { from: "controller-view", to: "rerender", kind: "data" },
    ],
    dependencyEdges: [
      { from: "view", to: "creator", kind: "dependency" },
      { from: "creator", to: "dispatcher", kind: "dependency" },
      { from: "store-order", to: "dispatcher", kind: "dependency" },
      { from: "store-badge", to: "dispatcher", kind: "dependency" },
      { from: "store-summary", to: "dispatcher", kind: "dependency" },
      { from: "controller-view", to: "store-order", kind: "dependency" },
      { from: "controller-view", to: "store-badge", kind: "dependency" },
      { from: "controller-view", to: "store-summary", kind: "dependency" },
    ],
    runtimeNote:
      "흐름이 원을 그립니다 — 뷰에서 액션으로, 디스패처를 거쳐 저장소로, 다시 뷰로. 되돌아가는 지름길이 없습니다. 버튼이 배지를 직접 부르지 않고, 배지는 액션을 스스로 받습니다. 그래서 새 저장소가 생겨도 액션을 보내는 쪽은 한 줄도 고치지 않습니다. 원문은 이것을 단방향 데이터 흐름이라 부르고, 양방향 바인딩이 없다고 분명히 적습니다.",
    dependencyNote:
      "저장소도 액션 생성자도 모두 디스패처만 import 합니다. 저장소끼리는 서로를 모릅니다 — 배지 저장소가 주문 저장소를 import 하는 줄이 생기면 그 순간 연쇄 갱신의 첫 고리가 만들어집니다. 뷰는 저장소를 읽지만 고치지 못합니다. 읽기 경로와 쓰기 경로가 서로 다른 파일을 지나는 것이 이 패턴의 핵심입니다.",
    groups: [
      {
        shortLabel: "액션 전달",
        label: "쓰기 경로 — 한 방향",
        fromCol: 0,
        toCol: 3,
        fromRow: 0,
        toRow: 1,
        tone: "core",
      },
      {
        shortLabel: "저장소",
        label: "상태를 가진 쪽",
        fromCol: 0,
        toCol: 2,
        fromRow: 2,
        toRow: 2,
        tone: "domain",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄에 뷰, 액션 생성자, 액션이 왼쪽에서 오른쪽으로 놓이고, 둘째 줄 가운데에 디스패처가 있습니다. 셋째 줄에는 주문·배지·집계 세 저장소가 나란히 있고 모두 디스패처에서 같은 액션을 받으며, 오른쪽 끝에 컨트롤러-뷰가 있어 세 저장소의 변경 알림을 듣습니다. 맨 아랫줄은 다시 그리기이며 전체 폭에 걸쳐 있습니다. 흐름은 뷰에서 시작해 저장소를 거쳐 다시 뷰로 돌아오는 한 방향의 원입니다.",
  },

  flow: [
    {
      action: "주문 확인 클릭",
      trace: [["view", "creator"]],
      id: "click",
      title: "사용자가 주문 확인을 누릅니다",
      actor: "뷰",
      what: "버튼은 액션 생성자를 부르기만 합니다. 상태를 고치지 않고, 다른 화면도 부르지 않습니다.",
      data: "orderId 하나.",
      codeLocation: "components/order/ConfirmOrderButton.jsx",
      failure:
        "여기서 상태를 직접 고치면 흐름 바깥의 경로가 하나 생깁니다. 그 뒤로는 '이 값을 누가 바꿨는가'에 답할 수 없게 됩니다.",
      highlight: "view",
    },
    {
      action: "서버 결과로 액션 생성",
      trace: [["creator", "action"]],
      id: "side-effect",
      title: "액션 생성자가 서버를 부릅니다",
      actor: "액션 생성자",
      what: "서버에 확인 요청을 보내고, 성공하면 액션을 만듭니다. 실패하면 실패를 나타내는 다른 액션을 만듭니다.",
      data: "POST /orders/A-1024/confirm → 성공 → { type: 'ORDER_CONFIRMED', orderId }.",
      codeLocation: "actions/orderActions.js",
      failure:
        "서버 응답을 기다리지 않고 먼저 액션을 보내면 화면은 바뀌었는데 서버는 그대로인 상태가 됩니다. 일부러 그렇게 하는 설계도 있지만, 그때는 실패했을 때 되돌리는 액션이 반드시 있어야 합니다.",
      highlight: "creator",
    },
    {
      action: "액션을 모든 저장소에 전달",
      trace: [["action", "dispatcher"], ["dispatcher", "store-order"], ["dispatcher", "store-badge"], ["dispatcher", "store-summary"]],
      id: "dispatch",
      title: "디스패처가 모든 저장소에 전달합니다",
      actor: "디스패처",
      what: "판단하지 않고, 등록된 저장소 전부에 같은 액션을 넘깁니다.",
      data: "액션 객체 하나 → 저장소 세 곳.",
      codeLocation: "dispatcher.js",
      failure:
        "저장소 하나의 처리 중에 또 다른 액션을 보내면 전달 중에 전달이 시작됩니다. 원래의 Flux 디스패처가 이 경우를 오류로 막는 이유입니다.",
      highlight: "dispatcher",
    },
    {
      action: "각 저장소의 상태 변경",
      trace: [],
      id: "stores",
      title: "저장소들이 각자 자기 상태를 고칩니다",
      actor: "주문 · 배지 · 집계 저장소",
      what: "같은 액션을 받아 각자 다르게 반응합니다. 주문 저장소는 상태를 바꾸고, 배지 저장소는 숫자를 줄이고, 집계 저장소는 다시 셉니다.",
      data: "각 저장소의 내부 상태 갱신.",
      codeLocation: "stores/orderStore.js 외",
      failure:
        "한 저장소가 다른 저장소를 import 해서 읽으면 순서 의존이 생깁니다. 원래의 Flux 디스패처에 '다른 저장소를 기다린다'는 기능이 있는 이유이고, 그 기능을 쓰기 시작하면 복잡도가 빠르게 올라갑니다.",
      highlight: "store-order",
    },
    {
      action: "변경 사실을 구독자에게 알림",
      trace: [["store-order", "controller-view"], ["store-badge", "controller-view"], ["store-summary", "controller-view"]],
      id: "emit",
      title: "저장소가 바뀌었다고 알립니다",
      actor: "저장소",
      what: "누가 듣는지 모른 채 변경 이벤트를 냅니다. 특정 화면을 지목하지 않습니다.",
      data: "변경 이벤트 — 보통 내용 없이 '바뀜'이라는 사실만.",
      codeLocation: "stores/orderStore.js 의 알림 부분",
      failure:
        "바뀌지 않았는데도 매번 알리면 화면이 불필요하게 다시 그려집니다. 실제로 값이 달라졌을 때만 알리는 편이 낫습니다.",
      highlight: "store-badge",
    },
    {
      action: "새 상태로 화면 갱신",
      trace: [["controller-view", "rerender"]],
      id: "rerender",
      title: "컨트롤러-뷰가 읽어서 다시 그립니다",
      actor: "컨트롤러-뷰",
      what: "알림을 듣고 저장소에서 값을 읽어 자식들에게 내려보냅니다.",
      data: "저장소의 현재 상태 → props.",
      codeLocation: "pages/OrderListPage.jsx",
      failure:
        "원문은 트리 깊은 곳에 컨트롤러-뷰를 여럿 두면 단일한 데이터 흐름을 해칠 수 있다고 경고하고, 컴포넌트가 단순해지는 이득과 복잡도를 저울질하라고 적습니다. 아무 데서나 저장소를 읽기 시작하면 '값이 어디서 들어오는가'를 다시 추적할 수 없게 됩니다.",
      highlight: "controller-view",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      {
        path: "dispatcher.js",
        depth: 1,
        kind: "file",
        note: "앱 전체에 하나. 모든 흐름이 지나는 지점.",
      },
      {
        path: "actions",
        depth: 1,
        kind: "dir",
        note: "일어난 일의 종류와, 그것을 만들어 보내는 함수.",
      },
      { path: "actionTypes.js", depth: 2, kind: "file" },
      { path: "orderActions.js", depth: 2, kind: "file" },
      {
        path: "stores",
        depth: 1,
        kind: "dir",
        note: "상태와 로직. 서로를 import 하지 않습니다.",
      },
      { path: "orderStore.js", depth: 2, kind: "file" },
      { path: "badgeStore.js", depth: 2, kind: "file" },
      { path: "summaryStore.js", depth: 2, kind: "file" },
      {
        path: "pages",
        depth: 1,
        kind: "dir",
        note: "컨트롤러-뷰. 저장소를 듣는 자리를 여기로 제한합니다.",
      },
      { path: "OrderListPage.jsx", depth: 2, kind: "file" },
      {
        path: "components",
        depth: 1,
        kind: "dir",
        note: "받은 값만 그립니다. 저장소를 읽지 않습니다.",
      },
      { path: "order/ConfirmOrderButton.jsx", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "actionTypes 를 따로 둔 이유",
        detail:
          "액션의 type 은 보내는 쪽과 받는 쪽이 문자열로 맞춰야 하는 값입니다. 한 파일에 상수로 모아 두면 오타가 즉시 드러나고, '이 앱에서 일어날 수 있는 일의 목록'을 한눈에 볼 수 있습니다. 그 목록 자체가 좋은 문서가 됩니다.",
      },
      {
        title: "저장소를 업무별로 나눈 이유",
        detail:
          "Flux 는 저장소 개수를 제한하지 않습니다. 업무별로 나누면 각 파일이 작아지고, 같은 액션에 여러 저장소가 각자 반응하는 구조가 자연스러워집니다. 다만 저장소끼리 서로를 import 하지 않는다는 규칙이 함께 있어야 합니다.",
      },
      {
        title: "저장소를 듣는 자리를 pages 로 제한한 이유",
        detail:
          "원문이 경고하는 '깊은 곳의 컨트롤러-뷰' 문제를 막기 위해서입니다. 듣는 자리를 한 층으로 모으면 '이 화면의 값이 어디서 오는가'를 파일 하나로 답할 수 있습니다. 대신 값을 아래로 내려보내는 층이 생기고, 그것이 이 제한의 비용입니다.",
      },
    ],
    alternatives:
      "저장소를 하나로 줄이고 변경을 순수 함수로 제한하면 중앙 집중 스토어(Redux) 쪽에 가까워집니다. 반대로 저장소를 기능별 폴더 안에 함께 두는 구성도 흔한데, Redux 공식 FAQ 는 바로 그 방식 — 한 기능의 로직을 한 슬라이스 파일에 모으는 기능 폴더 — 을 권합니다.",
    caveat:
      "폴더를 actions 와 stores 로 나눴다고 단방향이 지켜지는 것은 아닙니다. 컴포넌트 안에서 저장소의 내부 배열을 직접 꺼내 고치는 한 줄이면 흐름 바깥의 경로가 생기고, 폴더 이름은 그 사실을 숨깁니다. 저장소가 상태를 복사해서 내주거나, 적어도 'components 는 stores 를 import 할 수 없다'를 린트로 막아야 실제로 지켜집니다.",
  },

  code: {
    intro:
      "앞의 나쁜 예를 Flux 로 고칩니다. 첫 번째 탭은 라이브러리 없이 디스패처·저장소·액션을 직접 만들어, 패턴 자체가 무엇인지 보여 줍니다. 원문도 Flux 가 공식 프레임워크라기보다 패턴에 가깝고 많은 새 코드 없이 바로 시작할 수 있다고 적습니다. 두 번째 탭은 같은 구조를 React 화면에 연결합니다.",
    howToRun:
      "dispatcher.js 하나를 만들고, 저장소들이 거기에 자기 콜백을 등록합니다. 액션 생성자가 dispatch 를 부르면 모든 저장소가 같은 객체를 받습니다. 브라우저 없이 Node 에서도 돌아갑니다 — dispatcher 와 store 파일만 불러와 액션을 보내고 저장소 상태를 찍어 보면 흐름을 그대로 확인할 수 있습니다.",
    tracks: [
      {
        id: "plain",
        label: "패턴 자체 (라이브러리 없이)",
        stack: "JavaScript (CommonJS) · 외부 의존 없음 · Node 20+ 에서 실행 가능",
        files: [
          {
            path: "dispatcher.js",
            lang: "javascript",
            highlightLines: [20, 24, 29, 30, 33],
            highlightNote:
              "판단하지 않고 전부에게 전달하기만 하는 부분과, 전달 도중에 또 전달이 시작되는 것을 오류로 막는 부분입니다.",
            code: `'use strict';

/**
 * 원문의 표현으로, 디스패처는 Flux 애플리케이션의 모든
 * 데이터 흐름을 관리하는 중앙 허브입니다.
 */
function createDispatcher() {
  // 전달 "만" 합니다. 어떤 저장소가 이 액션에 관심이 있는지
  // 판단하지 않고, 등록된 전부에게 같은 객체를 넘깁니다.
  // 그래서 저장소를 하나 더해도 보내는 쪽은 고칠 것이 없습니다.
  const callbacks = [];
  let dispatching = false;

  function register(callback) {
    callbacks.push(callback);
    return callbacks.length - 1;
  }

  function dispatch(action) {
    if (dispatching) {
      // 전달 도중에 또 전달이 시작되면 연쇄가 됩니다.
      // Flux 가 애초에 없애려던 그 연쇄입니다.
      // 조용히 허용하지 않고 즉시 오류로 드러냅니다.
      throw new Error('전달 중에 또 전달할 수 없습니다: ' + action.type);
    }

    dispatching = true;
    try {
      for (const callback of callbacks) {
        callback(action);
      }
    } finally {
      dispatching = false;
    }
  }

  return { register, dispatch };
}

// 앱 전체에 하나입니다.
module.exports = createDispatcher();`,
            does:
              "저장소들의 콜백을 등록받고, 액션이 들어오면 등록된 전부에게 같은 객체를 전달합니다.",
            connects:
              "액션 생성자가 dispatch 를, 저장소가 register 를 부릅니다. 다른 것은 아무것도 import 하지 않습니다.",
            principle:
              "모든 데이터 흐름이 이 한 함수를 지납니다. 그래서 '값이 왜 바뀌었는가'를 알고 싶을 때 중단점을 걸 자리가 여기 하나로 정해집니다.",
            production:
              "실제 Flux 디스패처에는 한 저장소가 다른 저장소의 처리를 기다리게 하는 기능이 있습니다. 편리하지만 저장소 사이에 순서 의존을 만들기 때문에, 쓰기 시작하면 복잡도가 빠르게 올라갑니다. 예제에서는 생략했습니다.",
          },
          {
            path: "actions/actionTypes.js + actions/orderActions.js",
            treePaths: ["actions/actionTypes.js", "actions/orderActions.js"],
            lang: "javascript",
            highlightLines: [9, 10, 11, 22, 28, 29, 35],
            highlightNote:
              "이 앱에서 일어날 수 있는 일의 목록이 한곳에 모인 부분과, 서버 호출 같은 바깥일이 액션 생성자 안에서 끝나는 부분입니다.",
            code: `// ── actions/actionTypes.js ───────────────────────────
'use strict';

// 이 앱에서 "일어날 수 있는 일"의 전체 목록입니다.
// 보내는 쪽과 받는 쪽이 문자열로 맞춰야 하는 값이라
// 한곳에 모아 두면 오타가 바로 드러나고,
// 이 목록 자체가 앱의 동작을 설명하는 문서가 됩니다.
module.exports = {
  ORDER_CONFIRM_REQUESTED: 'ORDER_CONFIRM_REQUESTED',
  ORDER_CONFIRMED: 'ORDER_CONFIRMED',
  ORDER_CONFIRM_FAILED: 'ORDER_CONFIRM_FAILED',
};

// ── actions/orderActions.js ──────────────────────────
'use strict';

const dispatcher = require('../dispatcher');
const types = require('./actionTypes');
const api = require('../api/orders');

async function confirmOrder(orderId) {
  dispatcher.dispatch({ type: types.ORDER_CONFIRM_REQUESTED, orderId });

  // 서버 호출 같은 "바깥일"은 여기서 끝냅니다.
  // 저장소는 결과만 액션으로 받습니다 —
  // 그래야 저장소가 네트워크 없이도 테스트됩니다.
  try {
    const updated = await api.confirmOrder(orderId);
    dispatcher.dispatch({
      type: types.ORDER_CONFIRMED,
      orderId,
      order: updated,
    });
  } catch (err) {
    dispatcher.dispatch({
      type: types.ORDER_CONFIRM_FAILED,
      orderId,
      message: err.message,
    });
  }
}

module.exports = { confirmOrder };`,
            does:
              "액션의 종류를 상수로 모으고, 서버를 부른 뒤 결과를 액션으로 바꿔 디스패처에 보냅니다.",
            connects:
              "dispatcher 와 api 모듈을 씁니다. 저장소는 전혀 모릅니다 — 누가 이 액션을 받을지 알 필요가 없습니다.",
            principle:
              "원문은 액션 생성자를 디스패처 헬퍼 메서드라고 부르며 갱신 주기의 네 번째 부분으로 볼 수 있다고 적습니다. 서버 호출이 여기 모이므로 저장소는 순수한 상태 변환만 남습니다.",
            production:
              "실제로는 같은 주문에 대한 중복 요청을 막는 처리, 재시도, 요청 취소가 필요합니다. 또 실패 액션을 받은 화면이 무엇을 보여 줄지도 정해야 합니다.",
          },
          {
            path: "stores/orderStore.js + stores/badgeStore.js",
            treePaths: ["stores/orderStore.js", "stores/badgeStore.js"],
            lang: "javascript",
            highlightLines: [14, 15, 16, 17, 18, 20, 34, 59, 60, 66],
            highlightNote:
              "저장소가 자기 상태만 고치고 다른 저장소를 모른다는 점, 그리고 두 저장소가 같은 액션을 각자 직접 받는다는 점입니다.",
            code: `// ── stores/orderStore.js ─────────────────────────────
'use strict';

const dispatcher = require('../dispatcher');
const types = require('../actions/actionTypes');

function createOrderStore() {
  let orders = Object.freeze([]);
  const listeners = new Set();

  // 자기 상태만 고칩니다. badgeStore 를 require 하는 줄이
  // 생기는 순간 저장소 사이에 순서 의존이 생기고,
  // Flux 가 없애려던 연쇄 갱신의 첫 고리가 만들어집니다.
  dispatcher.register((action) => {
    switch (action.type) {
      case types.ORDER_CONFIRMED:
        orders = Object.freeze(orders.map((o) =>
          o.id === action.orderId ? Object.freeze({ ...o, status: 'CONFIRMED' }) : o
        ));
        emit();
        break;
      default:
        break;
    }
  });

  function emit() {
    for (const l of listeners) l();
  }

  return {
    // 상태가 그대로일 때는 같은 배열을 반환합니다.
    // useSyncExternalStore는 이전 참조와 비교해 변경을 감지합니다.
    getOrders: () => orders,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    // 테스트용 주입구. 실제로는 초기 로드 액션으로 채웁니다.
    _seed: (next) => {
      orders = Object.freeze(next.map((order) => Object.freeze({ ...order })));
      emit();
    },
  };
}

module.exports = createOrderStore();

// ── stores/badgeStore.js ─────────────────────────────
'use strict';
// 같은 액션을 "직접" 받습니다.
// 주문 저장소가 알려 주는 것이 아닙니다.
// 그래서 둘 사이에는 아무 호출 관계도 없습니다.
const dispatcher = require('../dispatcher');
const types = require('../actions/actionTypes');
const listeners = new Set();
// 처음 조회한 미확인 주문의 ID를 넣습니다.
const pending = new Set();
dispatcher.register((action) => {
  if (action.type === types.ORDER_CONFIRMED && pending.delete(action.orderId)) {
    for (const notify of listeners) notify();
  }
});

module.exports = {
  getCount: () => pending.size,
  subscribe(notify) {
    listeners.add(notify);
    return () => listeners.delete(notify);
  },
  _seed(ids) {
    pending.clear();
    for (const id of ids) pending.add(id);
    for (const notify of listeners) notify();
  },
};`,
            does:
              "주문 저장소는 확인된 주문의 상태를 바꾸고, 배지 저장소는 같은 액션으로 미확인 건수를 줄입니다.",
            connects:
              "둘 다 dispatcher 에만 등록합니다. 서로를 require 하지 않고, 화면도 모릅니다.",
            principle:
              "각 저장소는 같은 액션을 받아 자기 상태만 바꿉니다. 주문 저장소는 변경이 있을 때 새 배열을 만들고, 그 사이에는 같은 배열을 반환해 React가 변경 여부를 판단할 수 있게 합니다.",
            production:
              "스냅샷은 상태가 바뀔 때만 교체합니다. 실제 앱에서는 초기 데이터를 액션으로 넣고, 주문 객체도 직접 수정하지 않도록 관리합니다.",
          },
        ],
      },
      {
        id: "react",
        label: "React 에 붙이기",
        stack: "React 19 · JavaScript (JSX) · 위의 dispatcher/store 모듈을 그대로 사용",
        files: [
          {
            path: "pages/OrderListPage.jsx",
            lang: "jsx",
            highlightLines: [13, 14, 20, 24],
            highlightNote:
              "저장소를 듣는 자리를 이 한 층으로 제한하는 부분입니다. 원문이 깊은 곳의 컨트롤러-뷰를 경고하는 이유가 여기 있습니다.",
            code: `import { useSyncExternalStore } from 'react';
import orderStore from '../stores/orderStore';
import badgeStore from '../stores/badgeStore';
import { OrderTable } from '../components/order/OrderTable';
import { UnconfirmedBadge } from '../components/order/UnconfirmedBadge';

export function OrderListPage() {
  // 원문이 말하는 "컨트롤러-뷰"입니다.
  // 저장소를 듣는 자리를 이 한 층으로 모읍니다.
  // 트리 깊은 곳에서도 저장소를 읽기 시작하면
  // 값이 어디서 들어오는지 다시 추적할 수 없게 되고,
  // 원문도 그것이 단일한 데이터 흐름을 해칠 수 있다고 적습니다.
  const orders = useSyncExternalStore(orderStore.subscribe, orderStore.getOrders);
  const unconfirmed = useSyncExternalStore(badgeStore.subscribe, badgeStore.getCount);

  return (
    <main>
      <header>
        <h1>주문 목록</h1>
        <UnconfirmedBadge count={unconfirmed} />
      </header>

      {/* 아래는 전부 받은 값만 그립니다. */}
      <OrderTable orders={orders} />
    </main>
  );
}`,
            does:
              "두 저장소를 구독해 현재 값을 읽고, 자식들에게 props 로 내려보냅니다.",
            connects:
              "stores 를 읽고 components 에 값을 넘깁니다. 액션은 보내지 않습니다 — 그건 버튼이 합니다.",
            principle:
              "저장소를 듣는 자리가 한 층으로 모여 있어, 이 화면의 값이 어디서 오는지 파일 하나로 답할 수 있습니다.",
            production:
              "useSyncExternalStore 는 getSnapshot 이 매번 새 배열을 돌려주면 무한 루프에 빠집니다. 예제의 getOrders 가 slice() 를 하므로 실제로는 캐시가 필요합니다 — 값이 바뀌었을 때만 새 배열을 만들도록 저장소 쪽에서 관리해야 합니다.",
          },
          {
            path: "components/order/ConfirmOrderButton.jsx",
            lang: "jsx",
            highlightLines: [11],
            highlightNote:
              "처음의 나쁜 예에서 네 줄이던 것이 한 줄로 줄어든 자리입니다. 버튼은 누가 갱신되어야 하는지 더 이상 모릅니다.",
            code: `import { confirmOrder } from '../../actions/orderActions';

export function ConfirmOrderButton({ orderId }) {
  return (
    // 처음 예제에서는 여기 네 줄이 있었습니다 —
    // 주문을 고치고, 배지를 줄이고, 집계를 다시 세고,
    // 목록에서 빼는 네 줄. 이제 한 줄입니다.
    // 배지 저장소가 하나 더 생겨도 이 파일은 그대로입니다.
    // 일괄 확인, 단축키, 알림에서의 확인도
    // 전부 이 한 함수를 부르면 끝납니다.
    <button type="button" onClick={() => confirmOrder(orderId)}>
      주문 확인
    </button>
  );
}`,
            does:
              "클릭하면 액션 생성자를 부릅니다. 그게 전부입니다.",
            connects:
              "actions/orderActions 만 import 합니다. 저장소도, 다른 화면도 모릅니다.",
            principle:
              "'무엇이 일어났는가'만 말하고 '누가 갱신되어야 하는가'는 말하지 않습니다. 그래서 받는 쪽이 늘어도 보내는 쪽은 고칠 것이 없습니다.",
            production:
              "요청 중에 버튼을 비활성화하거나 중복 클릭을 막는 처리가 필요합니다. 그 상태 역시 ORDER_CONFIRM_REQUESTED 액션을 받는 저장소가 관리하는 편이 일관됩니다.",
          },
        ],
      },
    ],
    omitted: [
      "원래 Flux 디스패처의 waitFor — 저장소 사이 처리 순서 지정",
      "중복 요청 방지와 요청 취소",
      "useSyncExternalStore 를 위한 스냅샷 캐싱",
      "낙관적 갱신과 실패 시 되돌리기",
      "액션 기록을 이용한 디버깅 도구",
    ],
  },

  changes: [
    {
      id: "new-store",
      label: "처리 건수 표시",
      trigger:
        "주문을 확인하면 '오늘 처리한 건수' 위젯도 함께 올라가야 합니다.",
      before:
        "주문을 확인하면 디스패처가 ORDER_CONFIRMED를 전달합니다. 주문 목록과 미확인 배지가 이 액션을 구독합니다.",
      impactPoint:
        "오늘의 처리 건수를 관리하는 저장소를 등록하고 페이지에서 구독합니다.",
      touched: [
        {
          path: "stores/todayCountStore.js",
          why: "ORDER_CONFIRMED 를 받아 숫자를 올립니다.",
        },
        { path: "pages/OrderListPage.jsx", why: "새 값을 읽어 위젯에 넘깁니다." },
      ],
      untouched: [
        {
          path: "components/order/ConfirmOrderButton.jsx",
          why: "누가 받는지 모릅니다.",
        },
        { path: "actions/orderActions.js", why: "보내는 액션은 그대로입니다." },
        { path: "stores/orderStore.js", why: "다른 저장소를 모릅니다." },
      ],
      caveat:
        "확인하는 입구가 전부 같은 액션 생성자를 지나고 있다는 전제가 필요합니다. 어딘가에서 서버만 부르고 액션을 보내지 않는 경로가 남아 있으면, 그 입구로 들어올 때만 새 위젯이 안 움직입니다.",
      condition:
        "받는 쪽이 액션을 직접 구독할 때 성립합니다. 저장소끼리 서로 알려 주는 구조였다면 연결을 또 이어야 했습니다.",
      versus:
        "처음 방식이었다면 주문을 확인하는 네 입구를 모두 찾아 한 줄씩 더해야 했고, 한 곳을 빠뜨리면 그 경로에서만 어긋났을 것입니다.",
    },
    {
      id: "new-entry",
      label: "일괄 확인",
      trigger: "주문 목록에서 체크한 여러 건을 한 번에 확인하는 기능이 생깁니다.",
      before:
        "현재 액션 생성자는 주문 한 건을 확인합니다. 일괄 확인 API는 성공한 주문과 실패한 주문을 구분해 반환합니다.",
      impactPoint:
        "일괄 요청과 결과를 나타내는 액션을 추가하고, 성공한 주문에 한해 목록과 배지를 갱신합니다.",
      touched: [
        { path: "pages/OrderListPage.jsx", why: "선택한 주문 ID를 모아 일괄 확인을 요청합니다." },
        { path: "actions/actionTypes.js", why: "일괄 확인의 요청·성공·실패를 나타내는 액션을 정의합니다." },
        { path: "actions/orderActions.js", why: "일괄 API를 호출하고 결과를 디스패처에 전달합니다." },
        { path: "stores/*.js", why: "성공한 주문만 확인 처리하고 실패한 항목은 다시 시도할 수 있게 둡니다." },
      ],
      untouched: [
        {
          path: "components/order/ConfirmOrderButton.jsx",
          why: "한 건짜리 입구는 그대로 남습니다.",
        },
        { path: "dispatcher.js", why: "전달만 하므로 액션 종류와 무관합니다." },
      ],
      caveat:
        "여러 건 중 일부만 성공할 수 있습니다. 이미 성공한 주문을 다시 요청하거나 배지 숫자를 두 번 줄이지 않도록 주문 ID별 결과를 구분합니다.",
      condition:
        "'무엇이 일어났는가'를 액션으로 표현해 두었기 때문에 새 입구가 같은 사실을 재사용할 수 있습니다.",
      versus:
        "갱신 코드가 버튼 안에 있었다면 일괄 처리용으로 네 줄을 복사해야 했고, 두 경로가 조금씩 달라지는 것은 시간문제였습니다.",
    },
    {
      id: "to-redux",
      label: "스토어 통합",
      trigger: "저장소가 열 개를 넘고, 상태를 통째로 들여다보기 어려워집니다.",
      before:
        "저장소마다 자기 알림과 자기 읽기 함수가 있어, 전체 상태를 한 번에 보거나 기록해 두기 어려웠습니다.",
      impactPoint:
        "여러 저장소를 한 상태 트리와 리듀서로 통합합니다. 액션을 보내는 곳과 구독하는 곳을 새 스토어에 연결합니다.",
      touched: [
        { path: "stores/", why: "저장소들이 리듀서로 바뀝니다." },
        { path: "actions/orderActions.js", why: "기존 디스패처 대신 새 스토어에 같은 액션을 전달합니다." },
        { path: "pages/", why: "읽는 방법이 바뀝니다." },
      ],
      untouched: [
        {
          path: "actions/actionTypes.js",
          why: "'일어날 수 있는 일'의 목록은 그대로입니다.",
        },
        {
          path: "components/order/ConfirmOrderButton.jsx",
          why: "여전히 액션 생성자를 부를 뿐입니다.",
        },
      ],
      caveat:
        "Flux 원문은 저장소 개수를 제한하지 않습니다. 하나로 합치는 것은 Flux 의 요구가 아니라 다른 선택이며, 전체 상태를 한눈에 보고 기록하기 쉬워지는 대신 모든 변경이 한 트리를 지나게 됩니다.",
      condition:
        "액션을 '사실'로 표현해 두었기 때문에 받는 쪽의 구조를 바꿔도 보내는 쪽이 안전합니다.",
      versus:
        "화면이 저장소를 직접 고치고 있었다면, 받는 쪽을 바꾸는 순간 모든 화면을 함께 고쳐야 했을 것입니다.",
    },
  ],

  pros: [
    {
      claim: "값이 바뀌는 경로가 한 곳으로 모입니다",
      because:
        "모든 변경이 디스패처를 지나므로, '이 값이 왜 바뀌었는가'를 알고 싶을 때 중단점을 걸 자리가 하나로 정해집니다.",
      unless:
        "화면이 저장소의 내부를 직접 고칠 수 있으면 흐름 바깥의 경로가 생깁니다. 상태를 복사해서 내주거나 읽기 전용으로 감싸야 합니다.",
    },
    {
      claim: "보내는 쪽과 받는 쪽이 서로를 모릅니다",
      because:
        "액션은 '무엇이 일어났는가'만 담고 '누가 갱신되어야 하는가'는 담지 않습니다. 받는 쪽이 늘어도 보내는 쪽은 그대로입니다.",
      unless:
        "저장소끼리 서로를 참조하기 시작하면 그 이점이 사라지고, 다시 연쇄 갱신의 고리가 생깁니다.",
    },
    {
      claim: "같은 일을 하는 여러 입구가 한 함수를 공유합니다",
      because:
        "'주문 확인'이라는 사실이 코드로 존재하므로, 버튼·일괄 처리·단축키·알림이 모두 같은 액션 생성자를 부르면 됩니다.",
      unless:
        "어떤 경로가 액션을 거치지 않고 서버만 부르면 그 경로에서만 화면이 어긋납니다. 예외가 하나라도 있으면 보장이 깨집니다.",
    },
    {
      claim: "흐름에 방향이 생겨 추적할 수 있습니다",
      because:
        "원문이 단방향 데이터 흐름이라 부르는 것이며, 양방향 바인딩이 없다고 분명히 적습니다. 되돌아가는 지름길이 없으면 경로를 따라갈 수 있습니다.",
      unless:
        "트리 깊은 곳에서 저장소를 직접 읽는 컴포넌트가 늘면 흐려집니다. 원문도 이것을 경고합니다.",
    },
  ],

  cons: [
    {
      claim: "간단한 일에도 거쳐야 할 파일이 많습니다",
      because:
        "값 하나를 바꾸려 해도 액션 타입·액션 생성자·저장소 처리·화면 읽기 네 군데를 손대게 됩니다.",
      unless:
        "그 값을 보는 곳이 하나뿐이라면 애초에 Flux 를 거칠 이유가 없습니다. 지역 상태로 두면 한 파일에서 끝납니다.",
    },
    {
      claim: "저장소 사이 순서 의존이 생기면 복잡해집니다",
      because:
        "한 저장소가 다른 저장소의 결과를 알아야 하는 상황이 생기면 '기다리기'가 필요해지고, 그때부터 흐름이 다시 얽힙니다.",
      unless:
        "그 계산을 저장소 밖에서 — 액션을 만들 때나 화면에서 읽을 때 — 하면 순서 의존을 피할 수 있습니다.",
    },
    {
      claim: "깊은 곳에서 저장소를 읽기 시작하면 이점이 줄어듭니다",
      because:
        "원문이 직접 경고하는 지점입니다. 컨트롤러-뷰가 여럿 생기면 단일한 흐름을 해칠 수 있고, 컴포넌트가 단순해지는 이득과 저울질해야 한다고 적습니다.",
      unless:
        "값을 아래로 내려보내는 층이 지나치게 길어지면 깊은 곳에서 읽는 편이 나을 수도 있습니다. 어느 쪽이든 선택의 결과를 알고 해야 합니다.",
    },
    {
      claim: "원래의 Flux 구현은 더 이상 관리되지 않습니다",
      because:
        "공식 문서가 Flux 프로젝트는 보관 처리되었으며 더 이상 변경되지 않는다고 밝히고 있습니다.",
      unless:
        "Flux 는 라이브러리가 아니라 패턴이고, 원문도 공식 프레임워크라기보다 패턴에 가깝다고 적습니다. 패턴 자체는 지금도 여러 상태 관리 도구의 바탕에 남아 있습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "한 번의 행동이 여러 화면을 함께 바꿔야 할 때",
        why:
          "받는 쪽이 각자 구독하므로, 화면이 늘어도 보내는 쪽을 고치지 않습니다.",
      },
      {
        case: "같은 행동의 입구가 여럿일 때",
        why:
          "버튼·일괄 처리·단축키가 같은 사실을 보내면 되므로 코드가 복제되지 않습니다.",
      },
      {
        case: "'값이 왜 바뀌었는지'를 추적해야 할 때",
        why:
          "모든 변경이 한 지점을 지나므로 기록하고 되짚을 수 있습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "값을 보는 곳이 하나뿐일 때",
        why:
          "지역 상태로 두면 한 파일에서 끝납니다. 네 군데를 거칠 이유가 없습니다.",
      },
      {
        case: "서버 데이터를 담아 두는 용도로만 쓸 때",
        why:
          "서버 데이터는 '언제 다시 가져올까'가 핵심이라, 캐시를 다루는 수단이 더 잘 맞습니다.",
      },
      {
        case: "화면이 몇 개 안 되고 서로 영향을 주지 않을 때",
        why:
          "연쇄 갱신이라는 문제 자체가 없으므로, 그 문제를 푸는 구조를 도입할 이유가 없습니다.",
      },
    ],
    teamNeeds:
      "액션이 '명령'이 아니라 '사실'이라는 구분에 팀이 합의해야 합니다. SET_BADGE_COUNT 처럼 명령형으로 쓰기 시작하면 보내는 쪽이 다시 받는 쪽을 알게 되고, Flux 를 쓰면서 처음 문제로 돌아갑니다. 또 저장소끼리 서로를 참조하지 않는다는 규칙도 함께 지켜야 하며, 이 둘은 린트로 완전히 막기 어려워 리뷰에서 걸러야 합니다.",
    smallProjectCost:
      "화면이 몇 개뿐이고 서로 영향을 주지 않는다면 비용만 남습니다. 값 하나를 바꾸는 데 네 파일을 거치게 되고, 그 대가로 얻는 '추적 가능성'은 연쇄 갱신이 없는 곳에서는 쓸 일이 없습니다. 한 번의 행동이 세 곳 이상을 바꾸기 시작할 때 도입해도 늦지 않습니다.",
  },

  misconceptions: [
    {
      claim: "Flux 는 라이브러리이고, 쓰려면 설치해야 한다.",
      verdict: "아니요",
      explanation:
        "원문은 Flux 가 공식 프레임워크라기보다 패턴에 가까우며, 많은 새 코드 없이 바로 쓸 수 있다고 적습니다. 실제로 이 페이지의 첫 번째 코드 탭은 외부 의존 없이 디스패처·저장소·액션을 직접 만듭니다. 덧붙여 공식 문서는 Flux 프로젝트가 보관 처리되어 더 이상 변경되지 않는다고 밝히고 있으므로, 패턴을 배우는 것과 그 구현체를 쓰는 것은 별개입니다.",
    },
    {
      claim: "Flux 는 상태를 하나의 저장소에 모으는 것이다.",
      verdict: "아니요",
      explanation:
        "원문은 Flux 애플리케이션의 주요 부분으로 디스패처, 저장소'들', 뷰를 들며 저장소 개수를 제한하지 않습니다. 오히려 업무별로 여러 저장소를 두고 각자 같은 액션에 반응하는 구성이 원래 모습에 가깝습니다. 저장소를 하나의 객체 트리로 합치고 변경을 순수 함수로 제한하는 것은 Redux 가 내세우는 원칙이지 Flux 의 요구가 아닙니다.",
    },
    {
      claim: "액션은 '무엇을 하라'는 명령이다.",
      verdict: "아니요",
      explanation:
        "액션은 '무엇이 일어났는가'를 나타내는 사실입니다. 원문도 액션을 새 데이터와 그것을 식별하는 type 속성을 담은 단순한 객체라고 설명합니다. SET_BADGE_COUNT 처럼 명령형으로 이름을 지으면 보내는 쪽이 다시 받는 쪽을 알게 되고, 받는 쪽이 늘 때마다 보내는 쪽을 고쳐야 합니다 — Flux 가 없애려던 그 결합이 이름을 통해 돌아옵니다.",
    },
    {
      claim: "MVC 가 나빠서 Flux 가 나왔다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "원문은 MVC 를 언급하며 연쇄 갱신과, 데이터 흐름이 얽혀 결과를 예측할 수 없게 되는 상황을 문제로 듭니다. 양방향 바인딩이 연쇄 갱신을 불렀다고도 적습니다. 다만 원문이 밝히는 출발점은 'MVC 가 나쁘다'가 아니라 파생 데이터를 올바르게 다루는 문제였습니다. 또 저장소의 역할이 전통적 MVC 의 모델과 다소 비슷하다고 스스로 설명하기도 합니다.",
    },
    {
      claim: "Flux 를 쓰면 컴포넌트 아무 데서나 저장소를 읽어도 된다.",
      verdict: "아니요",
      explanation:
        "원문은 트리 깊은 곳에 컨트롤러-뷰를 두면 단일한 데이터 흐름을 해칠 수 있다고 경고하고, 컴포넌트가 단순해지는 이득과 그로 인한 복잡도를 저울질하라고 적습니다. 저장소를 듣는 자리를 제한하지 않으면 '이 값이 어디서 들어오는가'를 다시 추적할 수 없게 되어, 단방향으로 얻은 이점이 줄어듭니다.",
    },
  ],

  related: [
    {
      slug: "central-store",
      relation:
        "다음에 읽기 좋습니다. 저장소를 하나로 줄이고 변경을 순수 함수로 제한한 형태입니다.",
    },
    {
      slug: "lifting-state",
      relation:
        "먼저 하는 판단. 값을 어디에 둘지 정한 뒤에 바꾸는 규칙을 정합니다.",
    },
    {
      slug: "component-based",
      relation:
        "전제. 원문도 Flux 가 React 의 조합 가능한 뷰 컴포넌트를 보완한다고 적습니다.",
    },
    {
      slug: "event-driven",
      relation:
        "다른 영역의 같은 생각. 보내는 쪽이 받는 쪽을 모르고, 일어난 사실만 알리는 구조입니다.",
    },
    {
      slug: "cqrs",
      relation:
        "다른 영역의 같은 생각. 읽는 경로와 쓰는 경로를 다른 길로 가르는 발상이 같습니다.",
    },
  ],

  takeaways: [
    "상태를 바꾸는 입구를 하나로 만듭니다. 화면은 '무슨 일이 일어났다'는 사실만 보내고, 반영 방법은 저장소가 정합니다.",
    "액션은 명령이 아니라 사실입니다. 이름이 명령형이 되는 순간 보내는 쪽이 다시 받는 쪽을 알게 됩니다.",
    "받는 쪽이 각자 액션을 구독하므로, 화면이 늘어도 보내는 쪽은 고칠 것이 없습니다.",
    "Flux 는 라이브러리가 아니라 패턴입니다. 저장소 개수도 정해져 있지 않습니다 — 하나로 모으는 것은 다른 선택입니다.",
    "트리 깊은 곳에서 저장소를 직접 읽기 시작하면 단방향으로 얻은 이점이 줄어듭니다. 원문도 이것을 경고합니다.",
  ],

  quiz: [
    {
      question:
        "주문을 확인하면 배지·집계·목록이 함께 바뀌어야 합니다. Flux 에서 이 연결은 어디에 적힐까요?",
      options: [
        "버튼 컴포넌트의 클릭 핸들러에 세 줄로 적습니다",
        "주문 저장소가 바뀐 뒤 다른 두 저장소를 불러 줍니다",
        "세 저장소가 각자 같은 액션을 구독하고, 보내는 쪽은 누가 받는지 모릅니다",
        "디스패처가 어느 저장소에 보낼지 판단해서 전달합니다",
      ],
      answerIndex: 2,
      explanation:
        "디스패처는 판단하지 않고 등록된 저장소 전부에 같은 액션을 전달합니다. 각 저장소가 자기에게 해당하는 액션에만 반응하므로, 받는 쪽이 늘어도 보내는 쪽은 고칠 것이 없습니다. 저장소가 다른 저장소를 부르는 구조는 Flux 가 없애려던 연쇄 갱신을 다시 만듭니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "다음 중 액션 이름으로 적절하지 않은 것은 무엇이고, 그 이유는 무엇일까요?",
      options: [
        "ORDER_CONFIRMED — 일어난 사실을 나타냅니다",
        "ORDER_CONFIRM_FAILED — 역시 일어난 사실입니다",
        "SET_BADGE_COUNT — 받는 쪽이 무엇을 해야 하는지를 보내는 쪽이 지시합니다",
        "ORDER_CONFIRM_REQUESTED — 요청이 시작되었다는 사실입니다",
      ],
      answerIndex: 2,
      explanation:
        "액션은 '무엇이 일어났는가'를 담는 사실이어야 합니다. SET_BADGE_COUNT 는 배지라는 특정 수신자와 그 수신자가 할 일을 보내는 쪽이 알고 있다는 뜻이고, 그러면 받는 쪽이 늘 때마다 보내는 쪽을 고쳐야 합니다. Flux 가 없애려던 결합이 이름을 통해 돌아옵니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "Flux 공식 문서가 저장소(store)에 대해 실제로 말하는 것은 무엇일까요?",
      options: [
        "애플리케이션의 상태와 로직을 담으며, 그 역할이 전통적 MVC 의 모델과 다소 비슷하다고 설명합니다",
        "애플리케이션 전체에 반드시 하나만 두어야 한다고 적습니다",
        "상태를 담되 로직은 두지 않아야 한다고 적습니다",
        "순수 함수로만 상태를 바꿔야 한다고 규정합니다",
      ],
      answerIndex: 0,
      explanation:
        "원문은 저장소가 애플리케이션의 상태와 로직을 담는다고 적고, 그 역할이 전통적 MVC 의 모델과 다소 비슷하다고 설명합니다. 개수를 하나로 제한하지 않으며 '주요 부분은 디스패처, 저장소들, 뷰'라고 복수로 적습니다. 상태를 하나의 트리에 모으고 순수 함수로만 바꾸는 것은 Redux 가 내세우는 세 가지 원칙이지 Flux 의 규정이 아닙니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
  ],

  sources: [
    {
      title: "Flux: In-Depth Overview",
      author: "Facebook (Meta) · 보관된 공식 문서",
      url: "https://facebookarchive.github.io/flux/docs/in-depth-overview/",
      helpsWith: "초기 Flux의 디스패처와 스토어, 뷰 사이의 단방향 흐름을 설명하는 보관 문서입니다.",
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
      title: "Writing Resilient Components",
      author: "Dan Abramov (overreacted.io)",
      url: "https://overreacted.io/writing-resilient-components/",
      helpsWith: "컴포넌트가 입력과 상태 변화에 일관되게 반응하도록 설계하는 원칙을 다룹니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
    },
  ],
};
