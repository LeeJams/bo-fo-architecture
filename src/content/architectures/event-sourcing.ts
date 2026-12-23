import type { Architecture } from "../types";

export const eventSourcing: Architecture = {
  slug: "event-sourcing",
  title: "이벤트 소싱",
  englishTitle: "Event Sourcing",
  domain: "backend",
  category: "data",
  difficulty: "advanced",
  concern: "pattern",
  readingMinutes: 16,

  oneLiner:
    "상태를 변경한 이벤트 기록을 기준으로 삼고, 이를 순서대로 재생해 현재 상태를 복원합니다. 조회용 상태나 스냅샷도 함께 저장할 수 있습니다.",
  solves:
    "'지금 어떤 상태인가'만 남기고 '어떻게 그렇게 되었는가'를 잃어버리는 문제, 그리고 상태 변경과 이벤트 발행을 원자적으로 처리할 수 없는 문제를 함께 다룹니다.",
  coreIdea:
    "주문 생성, 배송지 변경, 주문 취소를 순서가 있는 이벤트로 기록합니다. 주문을 다시 읽을 때 해당 주문의 이벤트를 순서대로 적용합니다. 이력이 길면 스냅샷을 읽고 그 이후의 이벤트만 적용할 수 있습니다.",
  classificationNote:
    "저장 방식에 관한 패턴입니다. 이벤트를 발행하는 것(이벤트 알림)과는 전혀 다릅니다 — Martin Fowler가 '이벤트 기반'이라는 말 아래 네 가지 패턴을 구분하며 둘을 따로 나눈 이유가 그것입니다. 주문을 orders 테이블에 저장하면서 OrderPlaced를 발행한다면 그것은 이벤트 알림이고, 이벤트 소싱이 아닙니다. 그리고 시스템 전체가 아니라 특정 엔티티에만 적용하는 것이 보통입니다.",
  combinesWith: [
    {
      slug: "cqrs",
      note: "사실상 필수입니다. 이벤트 저장소는 질의가 어려워서 조회용 읽기 모델이 따로 필요합니다.",
    },
    {
      slug: "event-driven",
      note: "이벤트 저장소가 메시지 브로커처럼 동작해, 상태 변경 시 이벤트를 신뢰성 있게 발행하는 문제를 함께 해결합니다.",
    },
    {
      slug: "ddd",
      note: "애그리거트 단위로 이벤트 스트림을 두는 구성이 자연스럽습니다.",
    },
    {
      slug: "saga",
      note: "사가의 각 단계가 이벤트를 남기므로 진행 상황과 보상 이력이 자연히 기록됩니다.",
    },
  ],

  why: {
    scenario:
      "OMS에서 분쟁이 생겼습니다. 고객은 '배송지를 바꿨는데 예전 주소로 왔다'고 하고, CS는 주문 테이블을 봅니다. 거기에는 현재 배송지만 있습니다. 언제 누가 바꿨는지, 바꾸기 전 주소가 무엇이었는지 알 수 없습니다. 감사 로그 테이블이 있긴 한데 모든 변경이 들어가 있지는 않고, 어떤 필드는 누락되어 있습니다. 그리고 비슷한 요청이 계속 옵니다 — '이 주문이 왜 취소됐지?', '할인이 언제 적용됐지?', '지난달 15일 시점의 주문 상태가 뭐였지?'",
    painPoints: [
      {
        title: "현재 상태만 남고 과정이 사라집니다",
        detail:
          "UPDATE 문은 이전 값을 덮어씁니다. 무엇이 어떻게 바뀌었는지는 사라지고, 결과만 남습니다.",
      },
      {
        title: "감사 로그는 항상 불완전합니다",
        detail:
          "별도 로그 테이블은 '기록하는 것을 잊지 않았을 때만' 기록됩니다. 새 필드를 추가하면서 로그에 빠뜨리거나, 특정 경로의 변경이 누락되는 일이 흔합니다. 그리고 로그와 실제 데이터가 어긋나도 아무도 모릅니다.",
      },
      {
        title: "상태 변경과 이벤트 발행이 원자적이지 않습니다",
        detail:
          "주문을 저장하고 이벤트를 발행하는 두 동작은 서로 다른 시스템에 대한 것이라 한 트랜잭션으로 묶이지 않습니다. 저장 후 발행 전에 죽으면 이벤트가 사라집니다. microservices.io가 이벤트 소싱의 맥락으로 드는 문제가 바로 이것입니다 — 서비스의 명령은 보통 데이터베이스를 갱신하면서 메시지나 이벤트도 보내야 합니다.",
      },
      {
        title: "과거 시점의 상태를 알 수 없습니다",
        detail:
          "'지난달 마감 시점의 미출고 주문 목록'을 뽑으려면 그때의 상태를 알아야 하는데, 현재 상태만 있으면 불가능합니다.",
      },
    ],
    resolution:
      "상태 대신 사건을 저장합니다. 주문이 생기면 OrderPlaced를, 주소를 바꾸면 ShippingAddressChanged를, 취소하면 OrderCancelled를 순서대로 덧붙입니다. 현재 상태가 필요하면 그 이벤트들을 처음부터 재생해 만들어 냅니다. 그러면 네 가지가 따라옵니다. ① 변경 이력이 저장 방식 그 자체이므로 누락될 수 없습니다 — 기록을 잊는다는 것이 곧 변경을 안 하는 것입니다. ② 이벤트 저장이 하나의 연산이라 원자적이고, 이벤트 저장소가 구독 기능을 제공하므로 상태 변경 시 이벤트를 신뢰성 있게 발행하는 문제가 해결됩니다. ③ 임의 시점까지만 재생하면 그때의 상태가 나옵니다. ④ 대신 조회가 매우 어려워집니다 — 그래서 CQRS가 사실상 필수로 따라옵니다.",
  },

  components: [
    {
      name: "이벤트 (Event)",
      role:
        "이미 일어난 상태 변경을 나타냅니다. 불변이고, 한 번 쌓이면 수정되지 않습니다.",
      notResponsibleFor: ["현재 상태의 표현", "지시나 의도"],
      connects:
        "애그리거트가 만들고, 이벤트 저장소에 쌓이고, 재생될 때 다시 읽힙니다.",
      inOms:
        "OrderPlaced, StockReserved, PaymentCompleted, ShippingAddressChanged, OrderCancelled.",
    },
    {
      name: "이벤트 스트림 (Event Stream)",
      role:
        "한 엔티티에 일어난 이벤트들의 순서 있는 목록입니다.",
      notResponsibleFor: [],
      connects:
        "보통 엔티티 하나당 하나의 스트림입니다. 이 단위가 일관성 경계가 됩니다.",
      inOms: "주문 ORD-2026-001의 이벤트 목록.",
    },
    {
      name: "이벤트 저장소 (Event Store)",
      role:
        "이벤트를 쌓고 꺼내는 저장소입니다. microservices.io의 설명에 따르면 엔티티의 이벤트를 추가하고 조회하는 API를 제공하며, 동시에 메시지 브로커처럼 동작해 서비스가 이벤트를 구독할 수 있게 합니다.",
      notResponsibleFor: ["복잡한 조회 — 이것이 이 방식의 가장 큰 제약입니다"],
      connects:
        "쓰기는 덧붙이기만 하고, 읽기는 스트림 단위로 전부 가져옵니다.",
      inOms: "전용 제품일 수도 있고, 적절히 설계된 테이블일 수도 있습니다.",
    },
    {
      name: "애그리거트 (Aggregate)",
      role:
        "이벤트를 재생해 현재 상태를 만들고, 명령을 받아 새 이벤트를 만듭니다. 업무 규칙이 여기 있습니다.",
      notResponsibleFor: ["저장 — 이벤트를 만들 뿐 직접 쓰지 않습니다"],
      connects:
        "두 방향의 메서드를 가집니다 — 이벤트를 적용해 상태를 만드는 쪽(apply)과, 명령을 받아 이벤트를 만드는 쪽(handle).",
      inOms: "Order 애그리거트.",
    },
    {
      name: "스냅샷 (Snapshot)",
      role:
        "이벤트가 많아졌을 때 재생 비용을 줄이기 위한 중간 저장입니다.",
      notResponsibleFor: ["진실의 보관 — 진실은 항상 이벤트입니다"],
      connects:
        "N번째 이벤트까지의 상태를 저장해 두고, 이후 이벤트만 재생합니다. 버리고 다시 만들 수 있어야 합니다.",
      inOms: "이벤트 100개마다 주문 상태 스냅샷.",
    },
    {
      name: "읽기 모델 (Projection)",
      role:
        "이벤트를 구독해 조회용 데이터를 만듭니다. 이벤트 소싱에서는 선택이 아니라 필수에 가깝습니다.",
      notResponsibleFor: ["업무 규칙"],
      connects:
        "이벤트 저장소의 구독 기능을 통해 갱신됩니다. 언제든 버리고 이벤트로부터 다시 만들 수 있습니다.",
      inOms: "주문 목록 뷰, 일별 매출 집계.",
    },
  ],

  diagram: {
    runtimeHeading: "지난 이벤트를 재생하고 새 사실을 이력 끝에 추가합니다.",
    dependencyHeading: "쓰기와 투영은 이벤트 저장소를, 조회는 읽기 모델을 사용합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "edit",
        id: "cmd",
        label: "명령",
        sublabel: "배송지 변경",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "상태를 바꾸려는 요청입니다. 직접 상태를 바꾸지 않고, 애그리거트가 이것을 이벤트로 바꿉니다.",
      },
      {
        icon: "order",
        id: "aggregate",
        label: "Order 애그리거트",
        shortLabel: "주문 집합",
        sublabel: "재생 → 판단 → 이벤트 생성",
        kind: "domain",
        col: 1,
        row: 1,
        detail:
          "두 가지 일을 합니다. ① 이벤트를 재생해 현재 상태를 만듭니다. ② 그 상태에서 명령이 가능한지 판단하고 새 이벤트를 만듭니다. 상태를 직접 바꾸는 코드가 없다는 점이 가장 큰 차이입니다.",
      },
      {
        icon: "db",
        id: "store",
        label: "이벤트 저장소",
        sublabel: "덧붙이기만",
        kind: "store",
        col: 2,
        row: 1,
        detail:
          "UPDATE도 DELETE도 없고 APPEND만 있습니다. 이벤트 저장이 하나의 연산이라 본질적으로 원자적이고, 그래서 '저장은 됐는데 이벤트가 없는' 상태가 생길 수 없습니다.",
      },
      {
        icon: "list",
        id: "stream",
        label: "주문 이벤트 스트림",
        shortLabel: "이벤트 스트림",
        sublabel: "생성 · 예약 · 결제 · 변경",
        kind: "store",
        col: 2,
        row: 0,
        detail:
          "한 주문의 이벤트를 Placed, StockReserved, Paid, AddressChanged 순서로 기록한 예입니다. 각 이벤트가 '언제 무엇이 왜 바뀌었는가'를 담고 있어, 변경 이력을 따로 기록할 필요가 없습니다 — 기록이 곧 저장 방식입니다.",
      },
      {
        icon: "clock",
        id: "snapshot",
        label: "스냅샷",
        sublabel: "재생 비용 절감",
        kind: "store",
        col: 1,
        row: 2,
        detail:
          "이벤트가 수천 개가 되면 매번 전부 재생하기 어렵습니다. 중간 상태를 저장해 두고 이후 이벤트만 재생합니다. 진실은 여전히 이벤트이므로, 스냅샷은 언제든 버리고 다시 만들 수 있어야 합니다.",
      },
      {
        icon: "worker",
        id: "proj",
        label: "투영기",
        sublabel: "이벤트 구독",
        kind: "core",
        col: 3,
        row: 1,
        detail:
          "이벤트 저장소가 메시지 브로커처럼 동작해 구독을 제공합니다. 투영기는 이벤트를 받아 조회용 모델을 만듭니다.",
      },
      {
        icon: "table",
        id: "readmodel",
        label: "주문 목록 뷰",
        shortLabel: "목록 뷰",
        sublabel: "CQRS의 읽기 모델",
        kind: "domain",
        col: 3,
        row: 2,
        detail:
          "이벤트 저장소는 '취소된 주문 목록' 같은 질의를 할 수 없습니다. 그래서 조회는 전부 이쪽으로 옵니다 — 이벤트 소싱이 CQRS를 사실상 요구하는 이유입니다.",
      },
      {
        icon: "search",
        id: "query",
        label: "조회",
        sublabel: "읽기 모델만 봄",
        kind: "inbound",
        col: 3,
        row: 3,
        detail:
          "조회가 이벤트 저장소를 직접 보지 않습니다. 보려면 모든 주문의 전체 이벤트를 재생해야 하는데, 현실적이지 않습니다.",
      },
    ],
    groups: [
      {
        shortLabel: "원본",
        label: "원본 이력 · 주문별 이벤트 스트림",
        fromCol: 2,
        toCol: 2,
        fromRow: 0,
        toRow: 1,
        tone: "store",
      },
    ],
    runtimeEdges: [
      { from: "cmd", to: "aggregate", kind: "runtime" },
      { from: "store", to: "aggregate", kind: "data", label: "① 이벤트 재생" },
      { from: "snapshot", to: "aggregate", kind: "data", label: "재생 단축" },
      { from: "aggregate", to: "store", kind: "runtime", label: "② 새 이벤트 덧붙이기" },
      { from: "store", to: "proj", kind: "async", label: "③ 구독" },
      { from: "proj", to: "readmodel", kind: "runtime" },
      { from: "query", to: "readmodel", kind: "runtime" },
    ],
    dependencyEdges: [
      { from: "aggregate", to: "store", kind: "dependency" },
      { from: "proj", to: "store", kind: "dependency", label: "이벤트 계약에 의존" },
      { from: "query", to: "readmodel", kind: "dependency" },
    ],
    runtimeNote:
      "명령이 오면 먼저 과거 이벤트를 재생해 현재 상태를 만들고(①), 그 상태에서 판단해 새 이벤트를 덧붙입니다(②). 그리고 그 이벤트를 투영기가 받아 읽기 모델을 갱신합니다(③). 보통의 저장 방식과 가장 다른 점은 '상태를 불러와 바꾸고 저장한다'가 아니라 '이력을 불러와 상태를 만들고, 새 이력을 덧붙인다'는 것입니다. 그래서 UPDATE 문이 코드에 등장하지 않습니다. 조회가 전혀 다른 경로로 간다는 점도 주목하세요 — 이벤트 저장소를 거치지 않고 읽기 모델만 봅니다.",
    dependencyNote:
      "모든 것이 이벤트 저장소를 향하고, 그중 애그리거트만 양방향입니다. 읽기 모델과 스냅샷은 전부 이벤트로부터 파생된 것이고, 언제든 버리고 다시 만들 수 있습니다 — 이것이 이 구조의 중요한 성질입니다. 투영기에 버그가 있었다면 고치고 처음부터 다시 돌리면 되고, 새 읽기 모델이 필요하면 과거 이벤트 전체를 재생해 채울 수 있습니다. 보통의 구조에서는 불가능한 일입니다. 대신 이벤트 자체는 바꿀 수 없다는 제약이 생깁니다. 한 번 쌓인 이벤트는 영원히 그 형식으로 남고, 코드가 바뀌어도 옛 이벤트를 읽을 수 있어야 합니다.",
    altText:
      "왼쪽에 명령이 있고, 그 오른쪽에 Order 애그리거트가 있습니다. 애그리거트 아래에 스냅샷이 있고, 오른쪽에 이벤트 저장소와 그 위에 이벤트 스트림이 있습니다. 가장 오른쪽에 투영기와 주문 목록 뷰, 조회가 세로로 있습니다. 애그리거트는 이벤트를 재생해 상태를 만들고 새 이벤트를 덧붙이며, 조회는 읽기 모델만 봅니다.",
  },

  flow: [
    {
      action: "배송지 변경 요청",
      trace: [["cmd", "aggregate"]],
      id: "es1",
      title: "명령이 들어옴",
      actor: "명령 처리기",
      what: "배송지 변경 명령을 받습니다.",
      data: "ChangeShippingAddress { orderId, newAddress }",
      codeLocation: "command/ChangeShippingAddressHandler.java",
      failure:
        "명령과 이벤트를 혼동하면 안 됩니다. 명령은 '해 달라'는 요청이고 거부될 수 있지만, 이벤트는 '이미 일어났다'는 사실이라 거부될 수 없습니다. 명령 이름은 명령형, 이벤트 이름은 과거형으로 짓는 관례가 이 구분을 지켜 줍니다.",
      highlight: "cmd",
    },
    {
      action: "이벤트 재생",
      trace: [["store", "aggregate"]],
      id: "es2",
      title: "과거 이벤트를 재생해 현재 상태를 만듦",
      actor: "애그리거트",
      what: "이 주문의 이벤트를 전부 불러와 순서대로 적용합니다.",
      data: "이벤트 목록 → 메모리상의 현재 상태.",
      codeLocation: "domain/Order.java의 apply 메서드들",
      failure:
        "이벤트가 많아지면 이 단계가 느려집니다. 주문처럼 생애가 짧은 엔티티는 괜찮지만, 계좌나 재고처럼 수천 수만 개의 이벤트가 쌓이는 엔티티는 스냅샷이 필요합니다. 그리고 재생 결과가 틀리면 모든 판단이 틀리므로, apply 메서드에 버그가 들어가면 영향이 큽니다.",
      highlight: "aggregate",
    },
    {
      action: "새 이벤트 생성",
      trace: [],
      id: "es3",
      title: "규칙을 판단하고 새 이벤트를 만듦",
      actor: "애그리거트",
      what: "이미 배송이 시작됐는지 확인하고, 가능하면 ShippingAddressChanged를 만듭니다.",
      data: "명령 + 현재 상태 → 새 이벤트.",
      codeLocation: "domain/Order.java",
      failure:
        "여기서 이벤트에 '무엇이 바뀌었는가'만 담고 '왜'를 빠뜨리는 실수가 흔합니다. 나중에 이력을 볼 때 '주소가 바뀌었다'만 있고 '고객 요청으로'인지 'CS가 오타를 고쳐서'인지 모르면, 이력을 남긴 가치가 절반으로 줄어듭니다.",
      highlight: "aggregate",
    },
    {
      action: "이력에 추가",
      trace: [["aggregate", "store"]],
      id: "es4",
      title: "이벤트를 덧붙임",
      actor: "이벤트 저장소",
      what: "스트림의 끝에 새 이벤트를 추가합니다.",
      data: "APPEND — UPDATE도 DELETE도 없습니다.",
      codeLocation: "infrastructure/EventStore.java",
      failure:
        "동시에 같은 주문에 명령이 들어오면 둘 다 같은 상태를 보고 판단해 모순된 이벤트를 쌓을 수 있습니다. 그래서 '내가 읽은 버전이 아직 최신일 때만 덧붙인다'는 조건부 추가가 필요합니다. 이것이 이벤트 소싱에서 동시성을 다루는 기본 방법입니다.",
      highlight: "store",
    },
    {
      action: "조회용 화면 갱신",
      trace: [["store", "proj"], ["proj", "readmodel"]],
      id: "es5",
      title: "투영기가 읽기 모델을 갱신",
      actor: "투영기",
      what: "새 이벤트를 받아 주문 목록 뷰의 주소를 갱신합니다.",
      data: "이벤트 → 읽기 모델.",
      codeLocation: "projection/OrderListProjector.java",
      failure:
        "갱신이 지연되거나 실패하면 조회 결과가 뒤처집니다. 다만 이벤트 소싱에서는 복구가 쉽습니다 — 읽기 모델을 버리고 이벤트를 처음부터 재생하면 됩니다. 보통의 구조라면 과거 데이터를 복원할 방법이 없습니다.",
      highlight: "proj",
    },
    {
      action: "목록 조회",
      trace: [["query", "readmodel"]],
      id: "es6",
      title: "조회는 읽기 모델만 봄",
      actor: "조회",
      what: "주문 목록을 읽기 모델에서 가져옵니다.",
      data: "단순 조회.",
      codeLocation: "query/OrderListQueryService.java",
      failure:
        "이벤트 저장소에 직접 질의하려는 시도가 함정입니다. '취소된 주문 목록'을 뽑으려면 모든 주문의 전체 이벤트를 재생해야 하는데, 현실적이지 않습니다. microservices.io도 이벤트 저장소는 질의가 어려우며 그래서 애플리케이션이 CQRS를 써야 한다고 분명히 적었습니다.",
      highlight: "readmodel",
    },
  ],

  directory: {
    tree: [
      { path: "order", depth: 0, kind: "dir" },
      { path: "domain", depth: 1, kind: "dir" },
      { path: "Order.java", depth: 2, kind: "file", note: "재생 + 판단" },
      { path: "events", depth: 2, kind: "dir", note: "불변 — 바꿀 수 없음" },
      { path: "OrderPlaced.java", depth: 3, kind: "file" },
      { path: "ShippingAddressChanged.java", depth: 3, kind: "file" },
      { path: "command", depth: 1, kind: "dir" },
      { path: "ChangeShippingAddressHandler.java", depth: 2, kind: "file" },
      { path: "projection", depth: 1, kind: "dir", note: "조회용 — 재구축 가능" },
      { path: "OrderListProjector.java", depth: 2, kind: "file" },
      { path: "RebuildProjections.java", depth: 2, kind: "file", note: "필수 도구" },
      { path: "query", depth: 1, kind: "dir" },
      { path: "OrderListQueryService.java", depth: 2, kind: "file" },
      { path: "infrastructure/JdbcEventStore.java", depth: 0, kind: "file" },
    ],
    rationale: [
      {
        title: "events/가 domain/ 안에 있는 이유",
        detail:
          "이벤트는 도메인 개념입니다. '배송지가 변경되었다'는 기술적 사건이 아니라 업무적 사실이고, 이름과 담긴 내용이 업무의 언어여야 합니다. 기술 폴더에 두면 DTO처럼 다뤄지기 쉽습니다.",
      },
      {
        title: "이벤트 클래스를 바꾸지 않는다는 원칙",
        detail:
          "한 번 쌓인 이벤트는 영원히 그 형식으로 저장소에 남습니다. 필드를 제거하거나 의미를 바꾸면 옛 이벤트를 읽을 수 없게 되고, 그러면 과거 상태를 복원할 수 없습니다. 그래서 변경이 필요하면 보통 새 버전의 이벤트 타입을 추가합니다.",
      },
      {
        title: "RebuildProjections가 필수 도구인 이유",
        detail:
          "투영기에 버그가 있었거나 새 읽기 모델을 추가하면 전체를 다시 만들어야 합니다. 이벤트 소싱에서는 이것이 가능하고, 그 가능성이 이 방식의 큰 이점입니다. 다만 도구를 만들어 둬야 실제로 쓸 수 있습니다.",
      },
      {
        title: "query/가 이벤트 저장소를 모르는 이유",
        detail:
          "조회는 읽기 모델만 봅니다. 이벤트 저장소에 질의하려는 코드가 생기면 성능 문제가 바로 나타나고, 그래서 애초에 접근하지 못하게 분리해 두는 편이 안전합니다.",
      },
    ],
    alternatives:
      "저장소 선택이 있습니다. 이벤트 소싱 전용 제품을 쓰면 구독, 스냅샷, 스트림 관리가 제공되지만 운영할 시스템이 늘어납니다. 반면 일반 관계형 데이터베이스에 이벤트 테이블을 두어도 됩니다 — (스트림ID, 순번, 타입, 페이로드, 발생시각) 정도면 시작할 수 있고, 순번에 유니크 제약을 걸면 동시성 제어도 됩니다. 구독은 폴링으로 대신할 수 있습니다. 적용 범위도 선택입니다. 시스템 전체가 아니라 '이력이 정말 중요한 엔티티'에만 적용하는 것이 보통이고, 권장됩니다 — 주문과 결제는 이벤트 소싱으로, 상품 마스터와 설정은 평범하게 저장하는 식입니다. 두 방식이 한 시스템에 공존해도 문제가 없습니다. 그리고 스냅샷은 필요해지기 전까지 미루는 편이 낫습니다 — 엔티티당 이벤트가 수십 개 수준이면 재생 비용이 무시할 만합니다.",
    caveat:
      "폴더 구조로는 가장 중요한 것들이 드러나지 않습니다. 네 가지를 확인하세요. ① UPDATE 문이 어딘가에 남아 있지 않은가 — 하나라도 있으면 이벤트가 진실이 아니게 됩니다. ② 이벤트에 '왜'가 담겨 있는가 — 결과만 담으면 이력을 남긴 가치가 줄어듭니다. ③ 읽기 모델을 재구축하는 도구가 실제로 동작하는가 — 만들어만 두고 한 번도 안 돌려 보면 정작 필요할 때 안 됩니다. ④ 옛 이벤트를 지금 코드가 읽을 수 있는가 — 이벤트 클래스를 리팩터링하면서 과거를 읽지 못하게 만드는 일이 실제로 일어납니다. 그리고 가장 근본적인 질문 — 이 엔티티에 이력이 정말 필요한가. 필요하지 않다면 모든 비용이 순손실입니다.",
  },

  code: {
    intro:
      "세 가지를 봅니다. ① 애그리거트가 이벤트를 재생해 상태를 만들고, 명령을 받아 새 이벤트를 만드는 구조. ② 이벤트 저장소에 조건부로 덧붙여 동시성을 다루는 법. ③ 읽기 모델을 이벤트로부터 재구축하는 도구. 이 셋이 이벤트 소싱 코드의 뼈대입니다.",

    howToRun:
      "메모리 이벤트 저장소로 돌아갑니다. 핵심을 확인하려면 주문에 여러 명령을 적용한 뒤 이벤트 목록을 출력해 보세요 — 전 생애가 순서대로 보입니다. 그리고 읽기 모델을 지우고 재구축 도구를 돌려 같은 결과가 나오는지 확인해 보세요. 그것이 이 방식의 핵심 이점입니다.",
    omitted: [
      "스냅샷 — 이벤트가 많아졌을 때 필요합니다",
      "이벤트 형식 변경 대응 — 실무에서 반드시 마주칩니다",
      "구독 위치 관리 — 투영기가 어디까지 처리했는지 기록해야 합니다",
      "개인정보 삭제 요구 — 불변 저장과 충돌하는 어려운 문제입니다",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상. 이벤트 저장소는 관계형 DB의 테이블로 가정합니다.",
        files: [
      {
        path: "order/domain/Order.java",
        lang: "java",
        does:
          "이벤트를 재생해 상태를 만들고, 명령을 받아 새 이벤트를 만듭니다.",
        connects:
          "events/의 이벤트 타입들을 씁니다. 저장소를 모릅니다.",
        principle:
          "메서드가 두 종류로 나뉩니다. ① apply — 이벤트를 받아 상태를 바꿉니다. 판단이 없고 그냥 적용만 합니다. ② 명령 메서드(changeShippingAddress) — 현재 상태로 판단하고 이벤트를 만듭니다. 이 분리가 중요한 이유는 재생할 때 규칙을 다시 검사하면 안 되기 때문입니다. 과거에 허용됐던 일이 지금 규칙으로는 안 될 수 있는데, 재생 중에 거부하면 과거를 복원할 수 없습니다. 이벤트는 '이미 일어난 사실'이므로 무조건 적용해야 합니다. 그리고 상태를 직접 바꾸는 public 메서드가 없다는 점도 보세요 — 모든 변경이 이벤트를 거칩니다.",
        production:
          "이벤트가 많아지면 재생이 느려지므로 스냅샷이 필요합니다. 그리고 이벤트 클래스를 바꿀 때가 가장 어렵습니다 — 저장소에는 옛 형식 이벤트가 남아 있으므로, 새 필드에 기본값을 주거나 버전별 변환기를 두어야 합니다. 이 문제는 이벤트 소싱을 운영하면 반드시 마주치는데, 처음 설계할 때는 잘 보이지 않습니다.",
        highlightLines: [18, 23, 24, 46, 48, 49, 55],
        highlightNote:
          "과거 이벤트를 다시 적용할 때는 규칙을 검사하지 않고, 새 명령을 받을 때만 판단하는 구분입니다.",
        code: `package com.example.oms.order.domain;

import com.example.oms.order.domain.events.*;
import java.util.*;

public class Order {
    private OrderId id;
    private OrderStatus status;
    private Address shippingAddress;
    private Money totalAmount;
    private long version;

    private final List<DomainEvent> uncommitted = new ArrayList<>();

    /** 이벤트를 재생해 현재 상태를 만든다. */
    public static Order replay(List<DomainEvent> history) {
        Order order = new Order();
        for (DomainEvent event : history) {
            // 재생 중에는 규칙을 검사하지 않는다.
            // 과거에 허용됐던 일이 지금 규칙으로는 안 될 수 있는데,
            // 여기서 거부하면 과거를 복원할 수 없다.
            // 이벤트는 "이미 일어난 사실"이므로 무조건 적용한다.
            order.apply(event);
            order.version++;
        }
        return order;
    }

    private void apply(DomainEvent event) {
        switch (event) {
            case OrderPlaced e -> {
                this.id = new OrderId(e.orderId());
                this.status = OrderStatus.RECEIVED;
                this.shippingAddress = e.shippingAddress();
                this.totalAmount = e.totalAmount();
            }
            case PaymentCompleted e -> this.status = OrderStatus.PAID;
            case ShippingStarted e -> this.status = OrderStatus.SHIPPING;
            case ShippingAddressChanged e -> this.shippingAddress = e.newAddress();
            case OrderCancelled e -> this.status = OrderStatus.CANCELLED;
            default -> { /* 모르는 이벤트는 무시 — 옛 버전 호환 */ }
        }
    }

    /** 명령: 현재 상태로 판단하고 새 이벤트를 만든다. */
    public void changeShippingAddress(Address newAddress, String reason) {
        // 판단은 여기서만 한다.
        if (status == OrderStatus.SHIPPING || status == OrderStatus.DELIVERED) {
            throw new AddressCannotBeChangedException(id, status);
        }
        if (newAddress.equals(shippingAddress)) {
            return;   // 변화가 없으면 이벤트를 만들지 않는다
        }

        raise(new ShippingAddressChanged(
                id.value(), shippingAddress, newAddress,
                reason,                      // "왜"를 담는다. 결과만 담으면
                                             // 이력을 남긴 가치가 절반이 된다.
                Instant.now()));
    }

    private void raise(DomainEvent event) {
        apply(event);              // 메모리 상태도 즉시 반영
        uncommitted.add(event);    // 저장소에 쓸 목록에 추가
    }

    public List<DomainEvent> uncommittedEvents() { return List.copyOf(uncommitted); }
    public long version() { return version; }
}`,
      },
      {
        path: "order/command/ChangeShippingAddressHandler.java + infrastructure/JdbcEventStore.java",
        treePaths: [
          "order/command/ChangeShippingAddressHandler.java",
          "infrastructure/JdbcEventStore.java",
        ],
        lang: "java",
        does:
          "이벤트를 불러와 명령을 처리하고, 조건부로 덧붙입니다.",
        connects:
          "이벤트 저장소에서 읽고 씁니다. 애그리거트는 저장소를 모릅니다.",
        principle:
          "핵심은 조건부 추가입니다. `expectedVersion`을 함께 보내서, 내가 읽은 이후에 다른 이벤트가 쌓였다면 실패하게 만듭니다. 이것이 없으면 두 사람이 동시에 주소를 바꿀 때 둘 다 같은 상태를 보고 판단해 모순된 이벤트가 쌓입니다. 구현은 (스트림ID, 순번)에 유니크 제약을 거는 것만으로 충분합니다 — 전용 제품 없이 관계형 DB로도 이벤트 소싱을 할 수 있는 이유입니다. 그리고 INSERT만 있고 UPDATE가 없다는 점을 보세요. 이벤트 저장이 하나의 연산이라 본질적으로 원자적이고, 그래서 '상태는 바뀌었는데 이벤트가 없는' 상태가 생길 수 없습니다.",
        production:
          "구독을 제공해야 투영기가 동작합니다. 전용 제품은 이것을 내장하지만, 테이블로 구현했다면 순번을 기준으로 폴링하거나 데이터베이스의 변경 데이터 수집 기능을 쓰게 됩니다. 그리고 이벤트 테이블은 계속 커지므로 보관 정책을 정해야 하는데, 지우면 과거를 복원할 수 없다는 점이 일반 로그와 다릅니다.",
        highlightLines: [22, 36, 38, 41, 42, 49, 52, 53],
        highlightNote:
          "같은 스트림을 동시에 고칠 때 한쪽만 성공하게 만드는 두 장치입니다.",
        code: `package com.example.oms.order.command;

import com.example.oms.order.domain.Order;
import org.springframework.stereotype.Service;

@Service
public class ChangeShippingAddressHandler {
    private final EventStore eventStore;

    public void handle(ChangeShippingAddress command) {
        String streamId = "order-" + command.orderId();

        var history = eventStore.readStream(streamId);
        Order order = Order.replay(history);

        order.changeShippingAddress(command.newAddress(), command.reason());

        // 내가 읽은 버전이 아직 최신일 때만 덧붙인다.
        // 이게 없으면 두 사람이 동시에 주소를 바꿀 때
        // 둘 다 같은 상태를 보고 판단해
        // 모순된 이벤트가 쌓인다.
        eventStore.append(streamId, order.uncommittedEvents(), order.version());
    }
}

// ── infrastructure/JdbcEventStore.java ────────────────────

package com.example.oms.infrastructure;

@Repository
public class JdbcEventStore implements EventStore {
    private final JdbcTemplate jdbc;

    @Override
    public void append(String streamId, List<DomainEvent> events, long expectedVersion) {
        long seq = expectedVersion;
        for (DomainEvent event : events) {
            seq++;
            try {
                jdbc.update("""
                        INSERT INTO event_store
                               (stream_id, sequence_no, event_type, payload, occurred_at)
                        VALUES (?, ?, ?, ?::jsonb, ?)
                        """,
                        // (stream_id, sequence_no) 에 유니크 제약.
                        // 다른 명령이 먼저 이 번호를 썼다면 여기서 실패한다.
                        // 전용 제품 없이 관계형 DB로도
                        // 이벤트 소싱을 할 수 있는 이유다.
                        streamId, seq, event.getClass().getSimpleName(),
                        JsonCodec.write(event), event.occurredAt());

            } catch (DuplicateKeyException e) {
                throw new ConcurrentModificationException(streamId, seq);
            }
        }
        // UPDATE 도 DELETE 도 없다. INSERT 뿐이다.
    }

    @Override
    public List<DomainEvent> readStream(String streamId) {
        return jdbc.query(
                "SELECT event_type, payload FROM event_store "
                        + "WHERE stream_id = ? ORDER BY sequence_no",
                EVENT_MAPPER, streamId);
    }
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript",
        stack: "Node.js 20+ (Express는 이 예제에 직접 쓰이지 않습니다)",
        files: [
      {
        path: "order/domain/order.js",
        lang: "javascript",
        does:
          "같은 애그리거트를 JavaScript로 표현했습니다.",
        connects:
          "이벤트 객체만 다룹니다. 저장소를 모릅니다.",
        principle:
          "replay 함수가 순수 함수라는 점을 보세요 — 이벤트 배열을 받아 상태를 돌려줄 뿐, 바깥을 건드리지 않습니다. 그래서 테스트가 아주 쉽습니다. 이벤트 배열을 만들어 넣고 결과 상태를 확인하면 되고, DB도 모의 객체도 필요 없습니다. 그리고 decide 함수가 '현재 상태 + 명령 → 새 이벤트'인 것도 마찬가지로 순수 함수입니다. 이벤트 소싱의 도메인 코드가 테스트하기 좋은 이유가 여기 있습니다 — 상태 변경이 전부 명시적인 데이터로 표현되기 때문입니다.",
        production:
          "모르는 이벤트 타입을 무시하는 처리가 중요합니다. 새 코드가 옛 이벤트를 읽거나, 옛 코드가 새 이벤트를 만나는 상황이 배포 중에 생깁니다. 무시하면 상태가 불완전해질 수 있으므로, 어떤 이벤트를 무시해도 되고 어떤 것은 안 되는지 판단이 필요합니다.",
        highlightLines: [10, 11, 14, 15, 16, 17],
        highlightNote:
          "이벤트 목록만 있으면 상태가 나오므로 DB도 모의 객체도 없이 테스트할 수 있는 부분입니다.",
        code: `'use strict';

const EMPTY = Object.freeze({
  id: null, status: null, shippingAddress: null, totalAmount: 0,
});

// 순수 함수: 이벤트 배열 → 상태.
// DB도 모의 객체도 없이 테스트할 수 있다.
// 이벤트 소싱의 도메인 코드가 테스트하기 좋은 이유가 여기 있다.
function replay(events) {
  return events.reduce(apply, EMPTY);
}

function apply(state, event) {
  switch (event.type) {
    case 'OrderPlaced':
      return { ...state, id: event.orderId, status: 'RECEIVED',
               shippingAddress: event.shippingAddress,
               totalAmount: event.totalAmount };
    case 'PaymentCompleted':
      return { ...state, status: 'PAID' };
    case 'ShippingStarted':
      return { ...state, status: 'SHIPPING' };
    case 'ShippingAddressChanged':
      return { ...state, shippingAddress: event.newAddress };
    case 'OrderCancelled':
      return { ...state, status: 'CANCELLED' };
    default:
      // 모르는 이벤트는 무시한다 — 배포 중 버전 차이를 견디기 위해서다.
      // 다만 무시하면 상태가 불완전해질 수 있으므로
      // 무엇을 무시해도 되는지는 판단이 필요하다.
      return state;
  }
}

// 순수 함수: 상태 + 명령 → 새 이벤트들.
function decide(state, command) {
  switch (command.type) {
    case 'ChangeShippingAddress': {
      if (state.status === 'SHIPPING' || state.status === 'DELIVERED') {
        throw new Error('ADDRESS_CANNOT_BE_CHANGED');
      }
      if (sameAddress(state.shippingAddress, command.newAddress)) {
        return [];   // 변화가 없으면 이벤트를 만들지 않는다
      }
      return [{
        type: 'ShippingAddressChanged',
        orderId: state.id,
        previousAddress: state.shippingAddress,
        newAddress: command.newAddress,
        reason: command.reason,      // "왜"를 담는다
        occurredAt: new Date().toISOString(),
      }];
    }
    default:
      throw new Error('UNKNOWN_COMMAND:' + command.type);
  }
}

module.exports = { replay, apply, decide };`,
      },
      {
        path: "order/projection/rebuild.js",
        lang: "javascript",
        does:
          "읽기 모델을 이벤트로부터 처음부터 다시 만듭니다.",
        connects:
          "이벤트 저장소 전체를 순회하며 투영기에 넘깁니다.",
        principle:
          "이 파일이 이벤트 소싱의 가장 큰 이점을 보여 줍니다. 투영기에 버그가 있었거나 새 화면이 필요하면, 읽기 모델을 지우고 이것을 돌리면 됩니다. 보통의 구조에서는 불가능한 일입니다 — 과거 데이터가 이미 덮어쓰여 없기 때문입니다. 그리고 새 읽기 모델을 추가할 때도 '오늘부터의 데이터만' 보여 주는 제약이 없습니다. 다만 이 도구는 만들어만 두고 한 번도 안 돌려 보면 정작 필요할 때 동작하지 않으므로, 주기적으로 검증용으로 돌려 보는 편이 좋습니다.",
        production:
          "이벤트가 수백만 개라면 재구축에 시간이 걸립니다. 그동안 조회가 불완전한 결과를 주지 않도록, 새 테이블에 만들고 완료 후 교체하는 방식이 안전합니다. 그리고 재구축 중에도 새 이벤트가 계속 쌓이므로, 마지막에 그 구간을 따라잡는 처리가 필요합니다.",
        highlightLines: [10, 11, 18, 21, 22, 23, 24, 29],
        highlightNote:
          "과거 이벤트가 그대로 남아 있어 투영을 처음부터 다시 만들 수 있는 부분입니다.",
        code: `'use strict';

async function rebuildProjections({ eventStore, projectors, readDb }) {
  // 읽기 모델을 비우고 이벤트로부터 처음부터 다시 만든다.
  //
  // 이것이 이벤트 소싱의 가장 큰 이점이다.
  // 투영기에 버그가 있었어도 고치고 다시 돌리면 되고,
  // 새 화면이 필요해도 과거 데이터를 전부 채울 수 있다.
  // 보통의 구조에서는 과거가 이미 덮어쓰여 없다.
  for (const projector of projectors) {
    await readDb.truncate(projector.targetTable);
  }

  let position = 0;
  const BATCH = 1000;

  for (;;) {
    const events = await eventStore.readAll(position, BATCH);
    if (events.length === 0) break;

    for (const event of events) {
      for (const projector of projectors) {
        if (projector.handles(event.type)) {
          await projector.apply(event);
        }
      }
    }

    position = events[events.length - 1].globalPosition;
    console.log('[rebuild] position=' + position);
  }

  // 재구축 중에도 새 이벤트가 쌓이므로
  // 실무에서는 여기서 그 구간을 따라잡는 처리가 필요하다.
}

module.exports = { rebuildProjections };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "audit-question",
      label: "변경 이력 조회",
      trigger:
        "'이 주문의 배송지가 언제 누구에 의해 왜 바뀌었는지' 알아야 하는 분쟁이 생겼습니다.",
      before:
        "예제의 ShippingAddressChanged에는 이전 주소와 새 주소, 사유, 시각이 있습니다. 변경 담당자는 기록하지 않습니다.",
      impactPoint: "기존 기록에서 시각과 사유를 조회하고, 앞으로 저장할 이벤트에는 인증된 변경자의 식별자도 기록합니다.",
      touched: [
        {
          path: "order/query/OrderHistoryQuery.java",
          why: "주문별 이벤트를 읽고 담당자 기록이 없는 항목은 ‘기록 없음’으로 표시합니다.",
        },
        {
          path: "order/command/ChangeShippingAddressHandler.java",
          why: "인증 정보에서 변경자를 확인해 명령에 전달합니다.",
        },
        { path: "order/domain/Order.java", why: "주소를 바꿀 때 변경자 정보를 새 이벤트에 함께 담습니다." },
        {
          path: "order/domain/events/ShippingAddressChanged.java",
          why: "기존 이벤트도 읽을 수 있도록 변경자 필드를 선택 사항으로 추가합니다.",
        },
      ],
      untouched: [
        { path: "기존 이벤트 원본", why: "누락된 담당자를 추측해서 과거 이벤트를 덮어쓰지 않습니다." },
      ],
      caveat:
        "과거 담당자를 확인하려면 별도 감사 로그와 연결할 식별자가 필요합니다. 그런 자료가 없다면 이벤트만으로 과거 변경자를 복원할 수 없습니다.",
      condition:
        "분쟁에 필요한 사실을 처음부터 기록하고, 새 필드를 추가할 때 이전 이벤트도 재생할 수 있어야 합니다.",
      versus:
        "현재 주소만 저장하는 구조라면 변경 전 주소와 시각을 확인하기 위해 별도 이력 테이블이나 감사 로그가 필요합니다.",
    },
    {
      id: "event-schema-change",
      label: "이벤트 형식",
      trigger:
        "ShippingAddressChanged에 '변경 요청 채널'(앱/CS/몰)을 추가해야 합니다.",
      before:
        "저장소에 옛 형식 이벤트가 수만 개 있습니다.",
      impactPoint: "새 이벤트에는 요청 채널을 담고 예전 이벤트는 ‘채널 기록 없음’으로 읽습니다.",
      touched: [
        {
          path: "order/domain/events/ShippingAddressChanged.java",
          why: "채널 필드를 추가하고 이전 버전을 읽을 때의 기본값을 정합니다.",
        },
        { path: "order/domain/Order.java", why: "새 변경 이벤트를 만들 때 요청 채널을 전달합니다." },
        {
          path: "order/command/ChangeShippingAddressHandler.java",
          why: "요청을 받은 채널을 확인해 도메인에 전달합니다.",
        },
      ],
      untouched: [
        {
          path: "저장된 이벤트",
          why: "이벤트는 불변입니다. 과거를 고치면 그 시점의 사실이 왜곡됩니다.",
        },
      ],
      caveat:
        "이것이 이벤트 소싱 운영에서 가장 자주 마주치고 가장 과소평가되는 문제입니다. 보통의 저장 방식이라면 컬럼을 추가하고 마이그레이션하면 끝인데, 이벤트는 '그때 일어난 사실'이라 소급해 고칠 수 없습니다. 옛 이벤트에는 그 정보가 애초에 없었고, 지어내서 채우면 거짓 이력이 됩니다. 실무적인 대응은 셋입니다. ① 새 필드를 선택적으로 두고 없으면 '알 수 없음'으로 다룬다 — 가장 흔하고 정직한 방법입니다. ② 새 이벤트 타입(ShippingAddressChangedV2)을 추가하고 둘 다 처리한다 — 의미가 크게 바뀔 때 씁니다. ③ 읽을 때 옛 형식을 새 형식으로 변환하는 계층을 둔다. 어느 쪽이든 코드에 '과거를 다루는 분기'가 영구적으로 남습니다. 시간이 지날수록 이 분기가 쌓이는 것이 이벤트 소싱의 장기 비용이고, 그래서 이벤트를 처음 설계할 때 충분히 담아 두는 것이 중요합니다. 참고로 이 문제는 이번 조사에서 확인한 microservices.io의 이벤트 소싱 문서에서는 다루지 않았습니다 — 이 서술은 불변 저장이라는 성질에서 따라 나오는 결과를 정리한 것입니다.",
      condition:
        "모르는 필드와 모르는 이벤트 타입을 견디도록 코드가 작성되어 있을 것.",
      versus:
        "보통의 테이블이라면 컬럼 추가와 기본값 설정으로 끝납니다. 이벤트 소싱은 과거를 보존하는 대신 과거와 계속 함께 살아야 합니다.",
    },
    {
      id: "new-projection",
      label: "통계 추가",
      trigger:
        "'배송지 변경이 잦은 주문' 분석 화면을 만들어야 합니다. 과거 데이터부터 필요합니다.",
      before:
        "주문 목록 뷰만 있습니다.",
      impactPoint: "주소 변경을 집계하는 투영기를 만들고 기존 이벤트를 처음부터 재생한 뒤 새 이벤트를 이어서 처리합니다.",
      touched: [
        { path: "order/projection/AddressChangeProjector.java", why: "주문별 배송지 변경 횟수를 집계합니다." },
        { path: "order/projection/RebuildProjections.java", why: "새 투영기를 등록하고 과거 이벤트를 재생합니다." },
        { path: "order/query/", why: "분석 화면에서 집계 결과를 읽는 조회를 추가합니다." },
      ],
      untouched: [
        {
          path: "도메인과 명령 경로",
          why: "이미 필요한 이벤트가 쌓여 있습니다.",
        },
      ],
      caveat:
        "이 시나리오가 이벤트 소싱의 진짜 가치를 보여 줍니다. 보통의 구조였다면 '오늘부터 기록을 시작'해야 하고, 과거 데이터는 영영 얻을 수 없습니다. 이벤트 소싱에서는 재구축 도구를 돌리면 첫 주문부터의 모든 주소 변경이 집계됩니다. '나중에 필요할지 모르는 것'을 미리 설계하지 않아도 된다는 뜻이고, 이것이 이력이 중요한 도메인에서 큰 이점입니다. 다만 조건이 있습니다 — 그 분석에 필요한 정보가 이벤트에 담겨 있어야 합니다. 변경 사유를 안 담았다면 '사유별 분석'은 여전히 불가능합니다. 즉 이벤트 소싱이 주는 것은 '과거 데이터의 보존'이지 '안 담은 정보의 복원'이 아닙니다.",
      condition:
        "필요한 정보가 이벤트에 담겨 있을 것. 그리고 재구축 도구가 실제로 동작할 것.",
      versus:
        "일반적인 저장 방식에서는 과거를 소급해 분석할 방법이 없습니다. 새 요구가 생길 때마다 '오늘부터'가 됩니다.",
    },
  ],

  pros: [
    {
      claim: "변경 이력이 저장 방식 그 자체입니다",
      because:
        "별도 감사 로그를 만들 필요가 없고, 기록을 빠뜨릴 수도 없습니다. 기록하지 않는다는 것이 곧 변경하지 않는다는 뜻이기 때문입니다. microservices.io는 이것을 업무 엔티티에 가해진 변경의 완전히 신뢰할 수 있는 감사 로그라고 표현합니다.",
      unless:
        "이벤트가 업무적 의미와 '왜'를 담고 있을 때만 그렇습니다. 결과만 담으면 로그는 있는데 쓸모가 적습니다.",
    },
    {
      claim: "상태 변경과 이벤트 발행 사이의 틈이 없습니다",
      because:
        "이벤트를 저장하는 일이 하나의 연산이라 본질적으로 원자적이고, 이벤트 저장소가 구독 기능을 제공합니다. microservices.io는 이것이 이벤트 기반 아키텍처 구현의 핵심 문제 하나를 해결하며 상태가 바뀔 때마다 이벤트를 신뢰성 있게 발행할 수 있게 한다고 설명합니다. 아웃박스 같은 별도 장치가 필요 없어집니다.",
      unless:
        "이벤트 저장소를 직접 구현했다면 구독을 어떻게 제공할지 따로 정해야 합니다.",
    },
    {
      claim: "과거 시점의 상태를 복원할 수 있습니다",
      because:
        "원하는 시점까지만 재생하면 그때의 상태가 나옵니다. '지난달 마감 시점의 미출고 주문'처럼 보통은 답할 수 없는 질문에 답할 수 있습니다.",
      unless:
        "그런 질문이 실제로 필요하지 않다면 쓰이지 않는 능력입니다.",
    },
    {
      claim: "읽기 모델을 언제든 다시 만들 수 있습니다",
      because:
        "진실이 이벤트에 있으므로 파생된 것은 전부 버리고 다시 만들 수 있습니다. 투영기 버그를 고치고 재구축하면 되고, 새 화면도 과거 데이터부터 채울 수 있습니다. 보통의 구조에서는 불가능한 일입니다.",
      unless:
        "재구축 도구를 만들어 두고 실제로 동작하는지 확인해 둬야 쓸 수 있습니다.",
    },
    {
      claim: "도메인 코드가 테스트하기 좋아집니다",
      because:
        "상태 변경이 전부 명시적인 데이터로 표현됩니다. '이 이벤트들을 넣으면 이 상태가 되고, 이 명령을 주면 이 이벤트가 나온다'를 DB 없이 검증할 수 있습니다.",
      unless: "",
    },
  ],

  cons: [
    {
      claim: "조회가 매우 어렵습니다",
      because:
        "microservices.io는 이벤트 저장소가 질의하기 어려우며, 일반적인 질의를 하려면 업무 엔티티의 상태를 재구성해야 해서 복잡하고 비효율적일 가능성이 높고, 그 결과 애플리케이션이 질의를 구현하기 위해 CQRS를 써야 한다고 적었습니다. 즉 CQRS가 선택이 아니라 딸려 옵니다.",
      unless:
        "조회가 거의 없는 영역이라면 부담이 적지만, 그런 경우는 드뭅니다.",
    },
    {
      claim: "익숙하지 않은 프로그래밍 방식입니다",
      because:
        "microservices.io도 이것이 다르고 익숙하지 않은 스타일이라 학습 곡선이 있다고 적었습니다. '저장한 것을 그대로 읽는다'는 전제가 깨지고, UPDATE 대신 이벤트를 설계해야 하며, 모든 조회가 투영을 거칩니다. 팀 전체가 이 전환을 해야 합니다.",
      unless:
        "특정 엔티티에만 적용하면 학습 범위가 좁아집니다. 실제로 그렇게 쓰는 것이 보통입니다.",
    },
    {
      claim: "이벤트 형식을 바꾸기 어렵습니다",
      because:
        "저장소에 옛 형식 이벤트가 영원히 남고, 소급해 고칠 수 없습니다. 필드를 추가하면 옛 이벤트에는 없고, 의미를 바꾸면 과거 해석이 틀어집니다. 결국 '과거를 다루는 분기'가 코드에 영구적으로 쌓입니다. 이 서술은 이번 조사에서 확인한 microservices.io 문서에 명시된 내용이 아니라, 불변 저장이라는 성질에서 따라 나오는 결과입니다.",
      unless:
        "이벤트를 처음에 충분히 담아 두면 변경 필요가 줄어듭니다. 다만 완전히 피할 수는 없습니다.",
    },
    {
      claim: "데이터 삭제 요구와 충돌합니다",
      because:
        "개인정보 삭제 요구가 오면 곤란해집니다. 이벤트는 불변이고 지우면 과거 복원이 깨지는데, 법적으로는 지워야 합니다. 암호화 후 키를 폐기하는 방법 등이 쓰이지만 어느 것도 간단하지 않고, 설계 초기에 고려하지 않으면 나중에 매우 비싸집니다.",
      unless:
        "개인정보를 이벤트에 담지 않고 참조만 두면 완화됩니다. 다만 그러면 과거 상태 복원이 불완전해집니다.",
    },
    {
      claim: "이벤트가 쌓일수록 재생 비용이 커집니다",
      because:
        "상태를 만들려면 매번 이벤트를 전부 읽어야 합니다. 생애가 긴 엔티티는 이벤트가 수천 개가 되고, 그러면 스냅샷이 필요해지며 그 자체가 또 다른 관리 대상이 됩니다.",
      unless:
        "주문처럼 생애가 짧고 이벤트가 수십 개 수준이면 문제가 되지 않습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "변경 이력 자체가 업무 요구일 때",
        why: "금융 거래, 재고 변동, 계약 변경처럼 '어떻게 그렇게 되었는가'를 증명해야 하는 영역입니다. 감사 요구가 법적 의무인 경우가 대표적입니다.",
      },
      {
        case: "과거 시점의 상태를 자주 물을 때",
        why: "마감 시점 재계산, 소급 정산, 분쟁 조사처럼 '그때는 어땠나'가 반복되는 업무입니다.",
      },
      {
        case: "상태 변경 시 이벤트를 신뢰성 있게 발행해야 할 때",
        why: "이벤트 저장과 발행이 하나의 일이 되므로, 상태는 바뀌었는데 이벤트가 사라지는 문제가 구조적으로 없어집니다.",
      },
      {
        case: "나중에 어떤 분석이 필요할지 모를 때",
        why: "이벤트가 남아 있으면 새 요구가 생겨도 과거부터 소급해 계산할 수 있습니다. '오늘부터 기록 시작'이 되지 않습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "현재 상태만 있으면 되는 영역",
        why: "상품 마스터, 설정값, 참조 데이터는 이력이 거의 필요 없습니다. 이벤트 소싱의 비용만 치르게 됩니다.",
      },
      {
        case: "조회 요구가 많고 복잡한데 CQRS를 감당할 여력이 없을 때",
        why: "이벤트 저장소는 질의가 어려워 읽기 모델이 필수입니다. 그 구축과 운영을 함께 감당할 수 있어야 합니다.",
      },
      {
        case: "시스템 전체에 일괄 적용하려 할 때",
        why: "이력이 필요 없는 엔티티까지 비용을 치릅니다. 필요한 곳에만 적용하고 나머지는 평범하게 저장하는 것이 보통입니다.",
      },
      {
        case: "개인정보 삭제 요구가 빈번한 도메인",
        why: "불변 저장과 삭제 의무가 정면으로 충돌합니다. 대응 방법은 있지만 간단하지 않습니다.",
      },
    ],
    teamNeeds:
      "① 이벤트 설계 능력 — 무엇을 이벤트로 볼지, 거기에 무엇을 담을지가 전부를 좌우하고 나중에 고칠 수 없습니다. ② CQRS에 대한 이해 — 조회가 전부 읽기 모델을 거칩니다. ③ 재구축 도구와 그것을 검증하는 습관. ④ 이벤트 버전 관리 규칙 — 운영하면 반드시 마주칩니다. ⑤ 개인정보 처리 방침 — 설계 초기에 정해야 합니다. ⑥ 팀 전체의 학습 시간 — 익숙하지 않은 방식이라 초기 생산성이 떨어집니다.",
    smallProjectCost:
      "작은 프로젝트에서 전면 도입은 거의 항상 과합니다. 다만 '이력이 정말 중요한 엔티티 하나'에만 적용하는 것은 충분히 현실적입니다 — 주문 상태 변경이나 결제 이력처럼. 전용 제품 없이 이벤트 테이블 하나로 시작할 수 있고, 다른 엔티티는 평범하게 저장하면 됩니다. 비용이 거의 없는 중간 형태도 있습니다 — 보통처럼 저장하되 상태 변경 이력을 구조화된 이벤트 형태로 함께 남기는 것. 이벤트 소싱은 아니지만 이력의 상당 부분을 얻고, 나중에 필요하면 그 이력이 전환의 출발점이 됩니다.",
  },

  misconceptions: [
    {
      claim: "이벤트를 발행하면 이벤트 소싱이다.",
      verdict: "아니요",
      explanation:
        "둘은 전혀 다릅니다. Martin Fowler가 '이벤트 기반'이라는 말 아래 네 가지 패턴을 구분하며 이벤트 알림과 이벤트 소싱을 따로 나눈 이유가 이것입니다. 주문을 orders 테이블에 UPDATE로 저장하면서 OrderPlaced를 발행한다면, 이벤트는 '알림 수단'이고 진실은 여전히 테이블에 있습니다. 이벤트 소싱은 이벤트가 곧 저장된 상태여서, orders 테이블이 아예 없거나 있더라도 이벤트로부터 만들어진 파생물입니다. 구분하는 질문은 하나입니다 — 이벤트를 전부 지우면 데이터를 복원할 수 있는가. 복원할 수 있다면 이벤트 소싱이 아닙니다.",
    },
    {
      claim: "이벤트 소싱을 쓰면 조회가 느려진다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "이벤트 저장소에 직접 질의하면 매우 느립니다 — '취소된 주문 목록'을 뽑으려면 모든 주문의 전체 이벤트를 재생해야 합니다. microservices.io도 이벤트 저장소는 질의가 어렵고 복잡하고 비효율적일 가능성이 높다고 적었습니다. 하지만 실제 구조에서는 조회가 읽기 모델을 보므로, 조회 성능은 그 읽기 모델을 어떻게 만들었느냐에 달립니다. 오히려 화면에 맞춰 최적화된 읽기 모델을 자유롭게 만들 수 있어 더 빠를 수도 있습니다. 느린 것은 조회가 아니라 '이벤트 저장소에 대한 조회'입니다.",
    },
    {
      claim: "이벤트 소싱을 쓰면 자동으로 완벽한 감사 로그가 생긴다.",
      verdict: "조건부",
      explanation:
        "구조적으로 누락이 없는 것은 맞습니다 — 기록하지 않는다는 것이 곧 변경하지 않는다는 뜻이니까요. 하지만 '쓸모 있는 이력'이 되려면 조건이 있습니다. ① 이벤트에 '왜'와 '누가'가 담겨 있어야 합니다. 안 담았다면 과거 이벤트에는 영원히 없고, 나중에 추가할 수 없습니다. ② 이벤트 이름이 업무의 언어여야 합니다 — `OrderUpdated { field: \"address\" }` 같은 이벤트는 저장은 되지만 이력으로서 거의 쓸모가 없습니다. ③ UPDATE 문이 하나도 없어야 합니다. 급해서 테이블을 직접 고친 일이 한 번이라도 있으면 구멍이 생깁니다. 즉 이벤트 설계를 제대로 했을 때만 얻는 이점입니다.",
    },
    {
      claim: "이벤트 소싱을 하려면 전용 이벤트 저장소 제품이 필요하다.",
      verdict: "아니요",
      explanation:
        "관계형 데이터베이스의 테이블 하나로 시작할 수 있습니다. (스트림ID, 순번, 타입, 페이로드, 발생시각) 정도면 충분하고, (스트림ID, 순번)에 유니크 제약을 걸면 동시성 제어까지 됩니다. 구독은 순번 기준 폴링으로 대신할 수 있습니다. 전용 제품은 구독·스냅샷·스트림 관리를 내장해 편하지만, 운영할 시스템이 하나 늘어납니다. 처음에는 테이블로 시작해서 규모가 커지면 옮기는 쪽이 대부분의 팀에 현실적입니다.",
    },
    {
      claim: "이벤트 소싱은 시스템 전체에 적용하는 것이다.",
      verdict: "아니요",
      explanation:
        "특정 엔티티에만 적용하는 것이 보통이고 권장됩니다. 주문과 결제는 이벤트 소싱으로, 상품 마스터와 설정은 평범하게 저장하는 식으로 한 시스템에 공존해도 문제가 없습니다. 판단 기준은 '이 엔티티의 변경 이력이 업무적으로 중요한가'입니다. 상품 이름이 언제 바뀌었는지는 대개 중요하지 않지만, 주문 금액이 언제 왜 바뀌었는지는 중요합니다. 전체에 적용하면 이력이 필요 없는 곳까지 학습 비용과 조회 복잡도를 치르게 됩니다.",
    },
  ],

  related: [
    {
      slug: "cqrs",
      relation:
        "사실상 짝으로 따라옵니다. 이벤트 저장소는 질의가 어려워 조회용 읽기 모델이 필요합니다.",
    },
    {
      slug: "event-driven",
      relation:
        "이벤트를 발행하는 것과는 다릅니다. 다만 이벤트 저장소가 구독을 제공해 둘이 맞물립니다.",
    },
    {
      slug: "ddd",
      relation:
        "애그리거트 단위로 이벤트 스트림을 두는 구성이 자연스럽고, 이벤트 이름이 업무의 언어여야 한다는 점도 맞닿아 있습니다.",
    },
    {
      slug: "saga",
      relation:
        "사가의 각 단계와 보상이 이벤트로 남아, 진행 이력을 따로 기록할 필요가 없어집니다.",
    },
    {
      slug: "microservices",
      relation:
        "서비스마다 자기 이벤트 저장소를 갖는 구성이 쓰입니다. 다만 둘은 독립적인 선택입니다.",
    },
  ],

  takeaways: [
    "상태 대신 상태를 바꾼 사건들을 저장하고, 재생해서 현재 상태를 만듭니다. 통장에 잔액이 아니라 내역이 적히는 것과 같습니다.",
    "이벤트를 발행하는 것과 전혀 다릅니다. 구분 질문은 하나 — 이벤트를 지우면 데이터를 복원할 수 있는가.",
    "이벤트 저장이 하나의 연산이라 원자적이고, 저장소가 구독을 제공해 상태 변경 시 이벤트를 신뢰성 있게 발행할 수 있습니다.",
    "조회가 매우 어려워 CQRS가 사실상 필수로 따라옵니다. 이것이 가장 큰 비용입니다.",
    "이벤트는 소급해 고칠 수 없습니다. 무엇을 담을지 처음에 정하는 일이 이 방식의 성패를 가릅니다.",
  ],

  quiz: [
    {
      question:
        "어떤 시스템이 주문을 orders 테이블에 UPDATE로 저장하면서 OrderPlaced, OrderCancelled 이벤트도 발행합니다. 이것은 이벤트 소싱입니까?",
      options: [
        "그렇다. 이벤트를 발행하므로 이벤트 소싱이다.",
        "아니다. 진실은 여전히 테이블에 있고 이벤트는 알림 수단일 뿐이다. 이벤트를 전부 지워도 데이터를 복원할 수 있다면 이벤트 소싱이 아니다.",
        "이벤트 저장소 제품을 쓰면 이벤트 소싱이 된다.",
        "CQRS를 함께 쓰면 이벤트 소싱이 된다.",
      ],
      answerIndex: 1,
      explanation:
        "이것은 이벤트 알림입니다 — Fowler가 '이벤트 기반'이라는 말 아래 구분한 네 패턴 중 하나이고, 이벤트 소싱과는 별개입니다. 이벤트 소싱에서는 이벤트가 곧 저장된 상태라서, orders 테이블이 아예 없거나 있더라도 이벤트로부터 만들어진 파생물입니다. 구분하는 가장 간단한 질문이 '이벤트를 전부 지우면 데이터를 복원할 수 있는가'입니다. 복원할 수 있다면 진실이 다른 곳에 있다는 뜻이고, 이벤트 소싱이 아닙니다. 그리고 이 구분이 중요한 이유는 둘의 비용과 이점이 전혀 다르기 때문입니다 — 이벤트 알림은 가볍고, 이벤트 소싱은 CQRS까지 딸려 옵니다.",
      sectionAnchor: "overview",
      sectionLabel: "한눈에 이해하기",
    },
    {
      question:
        "애그리거트가 이벤트를 재생하는 apply 메서드에서, 과거 이벤트에 대해서도 현재의 업무 규칙을 검사해 어긋나면 예외를 던지도록 만들었습니다. 무엇이 문제입니까?",
      options: [
        "성능이 느려진다.",
        "이벤트는 이미 일어난 사실이므로 거부될 수 없다. 과거에 허용됐던 일이 지금 규칙으로는 안 될 수 있는데, 재생 중에 거부하면 과거 상태를 복원할 수 없게 된다.",
        "apply 메서드에서는 예외를 던질 수 없다.",
        "규칙 검사는 투영기에서 해야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "명령과 이벤트의 차이가 여기서 결정적입니다. 명령은 '해 달라'는 요청이라 거부될 수 있지만, 이벤트는 '이미 일어났다'는 사실이라 거부라는 개념이 없습니다. 업무 규칙은 시간이 지나면 바뀝니다 — 작년에는 배송 시작 후에도 주소 변경이 가능했는데 올해부터 막았다면, 작년 주문의 ShippingAddressChanged 이벤트를 지금 규칙으로 거부하게 되고 그 주문은 상태를 복원할 수 없습니다. 그래서 판단은 명령을 받을 때만 하고, 재생은 무조건 적용합니다. 이 분리가 애그리거트의 메서드가 두 종류로 나뉘는 이유입니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "이벤트 소싱 도입을 검토 중입니다. microservices.io가 드는 단점 중 설계에 가장 직접적인 영향을 주는 것은?",
      options: [
        "이벤트 저장소 제품이 비싸다.",
        "이벤트 저장소는 질의가 어렵고, 일반적인 질의를 하려면 엔티티 상태를 재구성해야 해 복잡하고 비효율적이다. 그래서 질의를 구현하려면 CQRS를 써야 한다.",
        "이벤트가 유실될 수 있다.",
        "트랜잭션을 쓸 수 없다.",
      ],
      answerIndex: 1,
      explanation:
        "이것이 설계에 미치는 영향이 가장 큽니다. CQRS가 선택이 아니라 딸려 오므로, 읽기 모델 설계·투영기·재구축 도구·동기화 지연 대응이 전부 도입 비용에 포함됩니다. '이벤트 소싱을 하자'는 결정은 실제로는 '이벤트 소싱 + CQRS를 하자'는 결정입니다. 이벤트 유실(세 번째)은 오히려 반대입니다 — 이벤트 저장이 하나의 연산이라 원자적이고, 저장소가 구독을 제공해 상태 변경 시 이벤트를 신뢰성 있게 발행하는 문제를 해결해 줍니다. 그것이 이 방식의 이점 중 하나로 꼽힙니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "Pattern: Event sourcing",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/event-sourcing.html",
      helpsWith: "상태 변경을 이벤트로 저장하고 기록을 재생해 상태를 복원하는 방식을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
    },
    {
      title: "What do you mean by \"Event-Driven\"?",
      author: "Martin Fowler · 2017-02-07",
      url: "https://martinfowler.com/articles/201701-event-driven.html",
      helpsWith: "이벤트 알림, 상태 전달, 이벤트 소싱, CQRS의 차이를 정리합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "CQRS",
      author: "Martin Fowler · 2011-07-14",
      url: "https://martinfowler.com/bliki/CQRS.html",
      helpsWith: "읽기와 쓰기에 별도 모델을 쓰는 이유와 분리 비용이 효과보다 클 수 있는 상황을 다룹니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "Pattern: Transactional outbox",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/transactional-outbox.html",
      helpsWith: "업무 데이터와 발행할 메시지를 함께 기록하는 방법과 중복 발행 가능성을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
    },
  ],
};
