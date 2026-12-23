import type { Architecture } from "../types";

export const eventDriven: Architecture = {
  slug: "event-driven",
  title: "이벤트 기반 아키텍처",
  englishTitle: "Event-Driven Architecture",
  domain: "backend",
  category: "communication",
  difficulty: "core",
  concern: "interaction",
  readingMinutes: 16,

  oneLiner:
    "'무엇이 일어났다'는 사실을 알리면, 거기에 관심 있는 쪽이 각자 반응하는 방식입니다. 알리는 쪽은 누가 받는지 모르고, 응답도 기대하지 않습니다.",
  solves:
    "하나의 사건에 반응해야 할 곳이 계속 늘어나는데, 그때마다 사건을 만든 코드를 고쳐야 하는 상황을 해결하려 합니다.",
  coreIdea:
    "Martin Fowler는 '이벤트 기반'이라는 말이 서로 다른 것들을 가리킨다고 지적하며 최소 네 가지 패턴을 구분합니다 — 이벤트 알림(Event Notification), 이벤트 전달 상태 전이(Event-Carried State Transfer), 이벤트 소싱(Event Sourcing), CQRS. 이 페이지가 주로 다루는 것은 앞의 둘입니다. 가장 기본이 되는 이벤트 알림에 대해 그는 \"This is the pattern where a system sends event messages to notify other systems of a change in their domain\"이라고 설명하고, 결정적인 성질을 이렇게 짚습니다 — \"A key element of event notification is that the source system doesn't really care much about the response.\"",
  classificationNote:
    "상호작용 방식에 관한 선택이며, 시스템 구성(모놀리스·MSA)과는 다른 축입니다. 모놀리스 안에서도 이벤트 기반으로 모듈을 연결할 수 있고, 마이크로서비스를 전부 동기 호출로 묶을 수도 있습니다. 그리고 이벤트를 발행하는 것과 이벤트 소싱은 다릅니다 — Fowler가 네 패턴을 따로 나눈 이유가 그것이고, 이 구분을 흐리면 '이벤트를 쓰니까 이벤트 소싱이다' 같은 오해가 생깁니다.",
  combinesWith: [
    {
      slug: "message-queue",
      note: "이벤트를 실어 나르는 수단입니다. 이벤트 기반은 '무엇을 보내는가', 큐는 '어떻게 보내는가'입니다.",
    },
    {
      slug: "modular-monolith",
      note: "같은 프로세스 안에서도 모듈 간 결합을 줄이는 데 씁니다. 분산이 전제가 아닙니다.",
    },
    {
      slug: "cqrs",
      note: "이벤트로 읽기 모델을 갱신하는 조합이 흔합니다. 다만 CQRS가 이벤트를 요구하지는 않습니다.",
    },
    {
      slug: "saga",
      note: "코레오그래피 방식의 사가는 이벤트 연쇄로 이루어집니다.",
    },
    {
      slug: "request-response",
      note: "대립이 아닙니다. 결과가 필요한 경로는 동기, 알리기만 하면 되는 경로는 이벤트로 나눠 씁니다.",
    },
  ],

  why: {
    scenario:
      "주문이 생성되면 할 일이 하나였습니다 — 고객에게 메일을 보냅니다. 그래서 주문 서비스가 메일 서비스를 호출했습니다. 그런데 요구가 늘었습니다. 재고를 차감하고, 매출 통계에 반영하고, 추천 모델에 학습 데이터를 보내고, 특정 등급 고객이면 CS팀에 알리고, 첫 주문이면 쿠폰을 발급합니다. 지금 주문 서비스의 `placeOrder` 메서드는 여섯 개의 다른 서비스를 호출하고 있고, 새 요구가 올 때마다 또 길어집니다.",
    painPoints: [
      {
        title: "주문 코드가 다른 모든 것을 알게 됩니다",
        detail:
          "주문을 만드는 코드가 통계, 추천, 쿠폰 정책을 알고 있습니다. 주문의 본질과 상관없는 지식이 한곳에 쌓입니다.",
      },
      {
        title: "새 요구가 올 때마다 주문 코드를 고칩니다",
        detail:
          "쿠폰 발급을 추가하려고 주문 서비스를 수정하고 배포합니다. 쿠폰 팀의 요구 때문에 주문 팀이 일하고, 주문이 깨질 위험을 집니다.",
      },
      {
        title: "부수적인 처리의 장애가 주문을 막습니다",
        detail:
          "추천 시스템이 느려지면 주문이 느려집니다. 통계 서비스가 죽으면 주문이 실패합니다. 업무적으로는 주문이 성공했는데도 그렇습니다.",
      },
      {
        title: "일부만 성공한 상태가 생깁니다",
        detail:
          "여섯 호출 중 네 번째에서 실패하면 앞의 셋은 이미 실행됐습니다. 되돌릴지 이어 갈지 결정해야 하는데, 주문 코드 안에서 그걸 다루면 복잡도가 급격히 올라갑니다.",
      },
    ],
    resolution:
      "주문 서비스가 '주문이 생성되었다'는 사실만 알리고 끝냅니다. 누가 듣는지 모르고, 응답도 기다리지 않습니다 — Fowler의 표현으로 \"the source system doesn't really care much about the response\". 통계든 추천이든 쿠폰이든 각자 구독해서 반응합니다. 그러면 새 요구가 와도 주문 코드는 바뀌지 않습니다. 다만 공짜가 아닙니다. Fowler는 같은 글에서 이 방식의 위험을 분명히 경고합니다 — 이벤트 알림으로 잘 분리된 시스템을 만들기는 쉽지만, 그 과정에서 전체 흐름을 보는 시야를 잃기 쉽고 그것이 나중에 문제가 된다는 것입니다. 코드 어디에도 '주문 후 무슨 일이 일어나는가'가 적혀 있지 않게 되기 때문입니다.",
  },

  components: [
    {
      name: "이벤트 (Event)",
      role:
        "이미 일어난 사실을 나타냅니다. 과거형으로 이름 짓는 관례가 여기서 나옵니다 — OrderPlaced, PaymentCompleted.",
      notResponsibleFor: [
        "무엇을 하라는 지시 — 그것은 명령(command)이지 이벤트가 아닙니다",
        "누가 처리할지의 결정",
      ],
      connects:
        "발행자가 만들고 구독자가 해석합니다. 양쪽이 공유하는 유일한 것입니다.",
      inOms: "OrderPlaced { orderId, customerId, lines, totalAmount, placedAt }",
    },
    {
      name: "발행자 (Publisher / Producer)",
      role:
        "사건이 일어났음을 알립니다. 누가 받는지, 받아서 무엇을 하는지 모릅니다.",
      notResponsibleFor: [
        "구독자의 처리 성공 여부",
        "구독자가 몇 개인지",
      ],
      connects:
        "브로커에 발행하고 끝냅니다. 응답을 기다리지 않습니다.",
      inOms: "주문 서비스. 주문을 저장한 뒤 OrderPlaced를 발행합니다.",
    },
    {
      name: "구독자 (Subscriber / Consumer)",
      role:
        "관심 있는 이벤트를 받아 자기 할 일을 합니다. 발행자를 모릅니다.",
      notResponsibleFor: [
        "다른 구독자의 처리",
        "전체 흐름의 통제",
      ],
      connects:
        "브로커에서 이벤트를 받습니다. 처리 실패는 자기 책임입니다.",
      inOms: "알림 서비스, 통계 서비스, 쿠폰 서비스.",
    },
    {
      name: "브로커 (Event Broker)",
      role:
        "발행자와 구독자 사이에서 이벤트를 전달합니다. 양쪽이 서로를 모르게 만드는 장치입니다.",
      notResponsibleFor: ["업무 판단 — 여기에 로직을 넣으면 숨은 중앙 집중이 생깁니다"],
      connects:
        "발행과 구독을 중개합니다. 전달 방식은 구현에 따라 다릅니다.",
      inOms: "메시지 브로커 또는 이벤트 스트림 플랫폼.",
    },
    {
      name: "이벤트 계약 (Schema)",
      role:
        "이벤트의 형식과 의미에 대한 약속입니다. 발행자와 구독자가 직접 소통하지 않으므로, 이것이 유일한 연결점입니다.",
      notResponsibleFor: [],
      connects:
        "발행자가 형식을 바꾸면 모든 구독자가 영향을 받습니다. 누가 쓰는지 모르기 때문에 영향 범위도 알기 어렵습니다.",
      inOms: "OrderPlaced의 필드 정의와 각 필드의 의미.",
    },
  ],

  diagram: {
    runtimeHeading: "같은 주문 이벤트가 모든 구독자에게 전달됩니다.",
    dependencyHeading: "구독자는 서로의 코드 없이 브로커의 이벤트를 받습니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "order",
        id: "order",
        label: "주문 서비스",
        sublabel: "발행자",
        kind: "core",
        col: 0,
        row: 1,
        detail:
          "주문을 저장하고 OrderPlaced를 발행한 뒤 끝냅니다. 구독자가 몇 개인지, 무엇을 하는지 모릅니다. \"the source system doesn't really care much about the response.\"",
      },
      {
        icon: "event",
        id: "broker",
        label: "이벤트 브로커",
        shortLabel: "브로커",
        sublabel: "전달",
        kind: "inbound",
        col: 1,
        row: 1,
        detail:
          "발행과 구독을 중개합니다. 여기에 변환이나 분기 같은 업무 로직을 넣으면, 겉보기엔 분리된 시스템인데 실제로는 브로커가 중앙 집중 지점이 됩니다.",
      },
      {
        icon: "bell",
        id: "notify",
        label: "알림 서비스",
        sublabel: "구독자",
        kind: "outbound",
        col: 2,
        row: 0,
        detail:
          "메일과 문자를 보냅니다. 주문 서비스는 이 서비스의 존재를 모릅니다.",
      },
      {
        icon: "stat",
        id: "stats",
        label: "통계 서비스",
        sublabel: "구독자",
        kind: "outbound",
        col: 2,
        row: 1,
        detail:
          "매출 집계를 갱신합니다. 실패해도 주문은 이미 성사되었습니다 — 이 분리가 이벤트 기반의 실질적 이점입니다.",
      },
      {
        icon: "tag",
        id: "coupon",
        label: "쿠폰 서비스",
        sublabel: "나중에 추가됨",
        kind: "outbound",
        col: 2,
        row: 2,
        detail:
          "첫 주문이면 쿠폰을 발급합니다. 이 서비스를 추가할 때 주문 서비스는 한 줄도 바뀌지 않았습니다.",
      },
      {
        icon: "stock",
        id: "inventory",
        label: "재고 서비스",
        sublabel: "구독자 + 발행자",
        kind: "domain",
        col: 2,
        row: 3,
        detail:
          "재고를 차감하고, 실패하면 StockReservationFailed를 발행합니다. 구독자가 다시 발행자가 되는 연쇄가 시작되는 지점이고, 여기서 전체 흐름을 아는 비용이 급격히 올라갑니다.",
      },
      {
        icon: "undo",
        id: "compensate",
        label: "주문 취소 처리",
        shortLabel: "주문 취소",
        sublabel: "되돌아온 이벤트",
        kind: "domain",
        col: 3,
        row: 3,
        detail:
          "재고 실패 이벤트를 주문 쪽이 다시 구독해 주문을 취소 상태로 바꿉니다. 이벤트가 돌고 도는 구조가 되면, 코드를 읽어서는 흐름을 알 수 없습니다.",
      },
      {
        icon: "db",
        id: "readdb",
        label: "통계 저장소",
        shortLabel: "통계 DB",
        sublabel: "",
        kind: "store",
        col: 3,
        row: 1,
        detail:
          "구독자가 자기 저장소를 갖습니다. 각자 필요한 형태로 보관하므로 발행자의 스키마에 묶이지 않습니다.",
      },
    ],
    groups: [
      {
        shortLabel: "구독자",
        label: "구독자 — 서로를 모름",
        fromCol: 2,
        toCol: 2,
        fromRow: 0,
        toRow: 3,
        tone: "outbound",
      },
    ],
    runtimeEdges: [
      { from: "order", to: "broker", kind: "async", label: "OrderPlaced 발행" },
      { from: "broker", to: "notify", kind: "async" },
      { from: "broker", to: "stats", kind: "async" },
      { from: "broker", to: "coupon", kind: "async" },
      { from: "broker", to: "inventory", kind: "async" },
      { from: "stats", to: "readdb", kind: "runtime" },
      { from: "inventory", to: "compensate", kind: "async", label: "실패 시 역방향" },
    ],
    dependencyEdges: [
      { from: "order", to: "broker", kind: "dependency", label: "계약에만 의존" },
      { from: "notify", to: "broker", kind: "dependency" },
      { from: "stats", to: "broker", kind: "dependency" },
      { from: "coupon", to: "broker", kind: "dependency" },
      { from: "inventory", to: "broker", kind: "dependency" },
    ],
    runtimeNote:
      "주문 서비스는 이벤트를 발행하고 바로 끝납니다. 그 뒤의 일들은 각자의 속도로, 각자의 순서로 일어납니다 — 알림이 먼저 갈 수도, 통계가 먼저 갱신될 수도 있습니다. 순서를 보장받고 싶다면 그것을 따로 설계해야 합니다. 가장 아래 선을 보세요. 재고 서비스가 실패하면 다시 이벤트를 발행하고, 그것을 주문 쪽이 받아 취소 처리를 합니다. 이런 역방향 연쇄가 생기면 '주문 후 무슨 일이 일어나는가'를 코드 한 곳에서 읽을 수 없게 됩니다. Fowler가 경고한 것이 정확히 이 상황입니다 — 분리는 쉽게 얻지만 전체 흐름에 대한 시야를 잃습니다.",
    dependencyNote:
      "의존선이 모두 브로커(정확히는 이벤트 계약)를 향합니다. 주문 서비스는 알림·통계·쿠폰을 모르고, 그들도 주문 서비스를 모릅니다. 그래서 쿠폰 서비스를 추가할 때 주문 코드가 한 줄도 바뀌지 않았습니다. 여기서 중요한 점은 실행 흐름과 의존 방향이 완전히 어긋난다는 것입니다. 실행은 주문 → 구독자들로 흐르는데, 의존은 양쪽에서 계약으로 모입니다. 이것이 결합을 끊는 원리이자 동시에 추적을 어렵게 만드는 원인입니다. '누가 이 이벤트를 받는가'를 알려면 코드가 아니라 구독 설정이나 운영 도구를 봐야 합니다.",
    altText:
      "왼쪽에 주문 서비스(발행자)가 있고, 그 오른쪽에 이벤트 브로커가 있습니다. 브로커 오른쪽에 알림 서비스, 통계 서비스, 쿠폰 서비스, 재고 서비스가 구독자로 세로로 묶여 있습니다. 통계 서비스는 자기 저장소를 가지고, 재고 서비스는 실패 시 이벤트를 다시 발행해 주문 취소 처리로 이어집니다. 모든 의존은 브로커의 이벤트 계약으로 모입니다.",
  },

  flow: [
    {
      action: "OrderPlaced 발행",
      trace: [["order", "broker"]],
      id: "ed1",
      title: "주문을 저장하고 이벤트를 발행",
      actor: "주문 서비스",
      what: "주문을 DB에 저장하고 OrderPlaced를 발행합니다.",
      data: "주문 → DB, 이벤트 → 브로커.",
      codeLocation: "order/PlaceOrderService.java",
      failure:
        "가장 중요한 실패 지점입니다. DB 저장과 이벤트 발행은 한 트랜잭션이 아닙니다. 저장 후 발행 전에 죽으면 이벤트가 사라지고, 아무도 모른 채 알림도 통계도 누락됩니다. 반대로 발행 후 저장이 롤백되면 존재하지 않는 주문에 대한 이벤트가 나갑니다. 아웃박스 패턴이 이 문제를 다루는 대표적인 방법입니다.",
      highlight: "order",
    },
    {
      action: "모든 구독자에게 전달",
      trace: [["broker", "notify"], ["broker", "stats"], ["broker", "coupon"], ["broker", "inventory"]],
      id: "ed2",
      title: "브로커가 구독자들에게 전달",
      actor: "브로커",
      what: "등록된 구독자 각각에게 이벤트를 보냅니다.",
      data: "이벤트 복사본.",
      codeLocation: "브로커 설정 — 코드가 아님",
      failure:
        "구독자가 일시적으로 죽어 있으면 어떻게 되는지가 방식에 따라 다릅니다. Microsoft의 설명에 따르면 발행-구독 모델에서는 이벤트를 받고 나면 재생할 수 없고 새 구독자는 지난 이벤트를 보지 못하는 반면, 이벤트 스트림 모델에서는 이벤트가 로그에 기록되고 클라이언트가 스트림의 어느 지점에서든 읽을 수 있으며 자기 위치를 스스로 관리합니다. 이 차이가 '놓친 이벤트를 복구할 수 있는가'를 가릅니다.",
      highlight: "broker",
    },
    {
      action: "알림·통계·쿠폰을 각자 처리",
      trace: [["broker", "notify"], ["broker", "stats"], ["broker", "coupon"], ["stats", "readdb"]],
      id: "ed3",
      title: "각 구독자가 독립적으로 처리",
      actor: "구독자들",
      what: "알림을 보내고, 통계를 갱신하고, 쿠폰을 검토합니다.",
      data: "각자의 저장소에 기록.",
      codeLocation: "notification/OrderPlacedHandler.java 등",
      failure:
        "같은 이벤트가 두 번 전달될 수 있습니다. 멱등하게 처리하지 않으면 메일이 두 번 가고 통계가 두 배가 됩니다. 그리고 한 구독자의 실패가 다른 구독자에게 알려지지 않으므로, 통계만 누락된 상태를 아무도 모를 수 있습니다 — 구독자별 처리 현황을 관측할 수 있어야 합니다.",
      highlight: "stats",
    },
    {
      action: "재고 예약 실패 이벤트 발행",
      trace: [["broker", "inventory"], ["inventory", "compensate"]],
      id: "ed4",
      title: "구독자가 다시 이벤트를 발행",
      actor: "재고 서비스",
      what: "재고 차감에 실패해 StockReservationFailed를 발행합니다.",
      data: "새 이벤트 → 브로커.",
      codeLocation: "inventory/ReserveStockHandler.java",
      failure:
        "여기서 연쇄가 시작됩니다. 이벤트가 이벤트를 낳기 시작하면 '주문 하나에 몇 개의 이벤트가 발생하는가'를 예측하기 어려워지고, 잘못하면 순환이 생겨 끝나지 않습니다. 그리고 연쇄가 깊어질수록 장애 원인을 찾는 비용이 급격히 올라갑니다.",
      highlight: "inventory",
    },
    {
      action: "실패를 받은 주문 서비스에서 취소",
      trace: [],
      id: "ed5",
      title: "역방향 이벤트로 보상 처리",
      actor: "주문 서비스",
      what: "실패 이벤트를 받아 주문을 취소 상태로 바꾸고 고객에게 알립니다.",
      data: "주문 상태 변경.",
      codeLocation: "order/StockFailureHandler.java",
      failure:
        "고객은 이미 '주문 완료' 화면을 봤습니다. 이벤트 기반에서는 실패가 나중에 드러나므로, 그 사이에 사용자가 본 것과 실제 상태가 어긋나는 구간이 생깁니다. 이것은 기술로 없앨 수 없고 업무적으로 설계해야 하는 부분입니다 — 어떤 상태를 '확정'으로 보여 줄지를 정해야 합니다.",
      highlight: "compensate",
    },
  ],

  directory: {
    tree: [
      { path: "events", depth: 0, kind: "dir", note: "공유 계약" },
      { path: "OrderPlaced.java", depth: 1, kind: "file" },
      { path: "StockReservationFailed.java", depth: 1, kind: "file" },
      { path: "order", depth: 0, kind: "dir" },
      { path: "PlaceOrderService.java", depth: 1, kind: "file", note: "발행" },
      { path: "outbox", depth: 1, kind: "dir", note: "저장과 발행을 잇는 장치" },
      { path: "OutboxRelay.java", depth: 2, kind: "file" },
      { path: "StockFailureHandler.java", depth: 1, kind: "file", note: "구독" },
      { path: "notification", depth: 0, kind: "dir" },
      { path: "OrderPlacedHandler.java", depth: 1, kind: "file" },
      { path: "docs/events", depth: 0, kind: "dir", note: "흐름 문서 — 코드로는 안 보임" },
      { path: "order-flow.md", depth: 1, kind: "file" },
    ],
    rationale: [
      {
        title: "events/가 독립 모듈인 이유",
        detail:
          "이벤트 정의가 발행자 안에 있으면 구독자가 발행자 전체에 의존하게 됩니다. 별도로 두면 양쪽이 계약만 공유합니다. 서비스가 분리된 환경이라면 이 모듈을 별도 artifact로 배포합니다.",
      },
      {
        title: "outbox/가 필요한 이유",
        detail:
          "DB 저장과 이벤트 발행이 한 트랜잭션이 아니라는 문제를 다룹니다. 이벤트를 같은 트랜잭션 안에서 아웃박스 테이블에 쓰고, 별도 프로세스가 그것을 읽어 발행합니다. 그러면 '저장됐는데 이벤트가 없는' 상태가 생기지 않습니다. 다만 '발행됐는데 응답을 못 받아 또 발행'하는 경우는 남으므로, 중복 전달은 여전히 전제해야 합니다.",
      },
      {
        title: "발행과 구독이 같은 모듈 안에 섞여 있는 이유",
        detail:
          "order/ 안에 발행하는 코드와 구독하는 코드가 함께 있습니다. 실제로 이렇게 됩니다 — 한 모듈이 어떤 이벤트는 내고 어떤 이벤트는 받습니다. 파일 이름에 역할을 드러내면(Service vs Handler) 혼동이 줄어듭니다.",
      },
      {
        title: "docs/events/가 코드만큼 중요한 이유",
        detail:
          "'주문 후 무슨 일이 일어나는가'가 코드 어디에도 없습니다. 각 구독자는 자기 몫만 알고, 전체를 아는 파일이 없습니다. Fowler가 경고한 '전체 흐름을 보는 시야의 상실'이 여기서 현실이 되므로, 흐름을 그림과 글로 남기고 바뀔 때 함께 갱신하는 규율이 필요합니다. 이것은 문서 작업이 아니라 설계의 일부입니다.",
      },
    ],
    alternatives:
      "전달 방식이 크게 둘로 나뉩니다. Microsoft의 정리에 따르면 발행-구독 모델에서는 메시징 인프라가 구독을 관리하고 이벤트가 발행되면 각 구독자에게 보내는데, 받고 나면 재생할 수 없고 새 구독자는 지난 이벤트를 보지 못합니다. 이벤트 스트림 모델에서는 이벤트가 로그에 기록되고 (파티션 안에서) 순서가 보장되며 내구성이 있고, 클라이언트가 스트림의 어느 지점에서든 읽으면서 자기 위치를 직접 관리합니다. 선택 기준은 '지난 이벤트를 다시 읽을 필요가 있는가'입니다 — 새 구독자가 과거 데이터를 채워야 하거나 처리 오류를 재생으로 복구하고 싶다면 스트림 쪽이 맞습니다. 그리고 이벤트에 무엇을 담을지도 선택입니다. Fowler가 구분한 두 번째 패턴인 이벤트 전달 상태 전이는 이벤트에 필요한 데이터를 충분히 담아, 구독자가 원본 시스템에 되묻지 않고도 일할 수 있게 하는 방식입니다. 원본 시스템의 부하가 줄지만 데이터가 복제되고 최종 일관성을 다뤄야 합니다.",
    caveat:
      "폴더를 나누고 이벤트를 발행한다고 결합이 끊기는 것이 아닙니다. 네 가지를 확인하세요. ① 이벤트가 사실인가, 지시인가 — `SendEmailRequested`라는 이름은 이벤트가 아니라 명령입니다. 발행자가 '무엇을 해야 하는지' 알고 있다는 뜻이고, 그러면 결합이 이름만 바뀐 채 남아 있습니다. ② 발행자가 구독자의 처리를 기다리는가 — 기다린다면 그것은 동기 호출을 이벤트로 포장한 것입니다. ③ 이벤트에 구독자 전용 필드가 들어가 있는가 — `couponEligible` 같은 필드가 생기면 발행자가 쿠폰 정책을 아는 것입니다. ④ 전체 흐름을 아는 사람이 있는가 — 없다면 구조는 깔끔한데 아무도 시스템을 이해하지 못하는 상태입니다.",
  },

  code: {
    intro:
      "두 가지를 봅니다. ① 발행 쪽에서 '저장과 발행이 한 트랜잭션이 아니다'는 문제를 다루는 법 — 아웃박스. ② 구독 쪽에서 '같은 이벤트가 두 번 올 수 있다'는 문제를 다루는 법 — 멱등 처리. 이 둘이 이벤트 기반에서 가장 자주 빠뜨리는 부분이고, 빠뜨리면 평소엔 멀쩡하다가 장애 때 데이터가 어긋납니다.",

    howToRun:
      "브로커 없이 메모리 구현으로 돌아갑니다. 중복 전달을 확인하려면 같은 이벤트를 두 번 넣어 보세요 — 알림이 한 번만 가고 통계가 한 번만 늘어야 합니다. 아웃박스를 확인하려면 발행 직전에 예외를 던져 보고, 재시도 시 이벤트가 다시 발행되는지 보세요.",
    omitted: [
      "실제 브로커 연동 — 제품마다 API와 보장이 다릅니다",
      "이벤트 스키마 버전 관리",
      "순서 보장 — 필요하다면 파티션 키 설계가 따로 필요합니다",
      "실패한 이벤트를 따로 모으는 처리",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상. 브로커는 인터페이스로 추상화하고 메모리 구현을 씁니다.",
        files: [
      {
        path: "order/PlaceOrderService.java + order/outbox/OutboxRelay.java",
        treePaths: ["order/PlaceOrderService.java", "order/outbox/OutboxRelay.java"],
        lang: "java",
        does:
          "주문을 저장하면서 같은 트랜잭션으로 이벤트를 아웃박스에 쓰고, 별도 프로세스가 그것을 발행합니다.",
        connects:
          "events/ 모듈의 OrderPlaced를 씁니다. 구독자가 누구인지 모릅니다.",
        principle:
          "핵심은 `@Transactional` 안에 주문 저장과 아웃박스 기록이 함께 있고, 브로커 발행은 밖에 있다는 점입니다. 왜 이렇게 하는지가 중요합니다 — DB와 브로커는 서로 다른 시스템이라 하나의 트랜잭션으로 묶을 수 없습니다. 그냥 저장 후 발행하면 그 사이에 죽었을 때 이벤트가 영원히 사라지고, 아무도 그 사실을 모릅니다. 아웃박스는 '사라지지 않음'을 보장하는 대신 '두 번 발행될 수 있음'을 남깁니다. 즉 문제를 없앤 게 아니라 더 다루기 쉬운 문제로 바꾼 것이고, 그래서 구독자 쪽의 멱등 처리가 반드시 짝으로 필요합니다.",
        production:
          "아웃박스 테이블이 계속 커지므로 발행된 행을 정리해야 합니다. 그리고 릴레이가 여러 인스턴스로 뜨면 같은 행을 중복 발행할 수 있어, 행 잠금이나 리더 선출이 필요합니다. 발행 순서를 보장해야 한다면 그것도 별도 설계가 필요합니다.",
        highlightLines: [12, 15, 22, 50, 54],
        highlightNote:
          "DB 저장과 이벤트 발행을 한 트랜잭션으로 묶을 수 없어 아웃박스를 거치는 부분입니다.",
        code: `package com.example.oms.order;

import com.example.oms.events.OrderPlaced;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

@Service
public class PlaceOrderService {
    private final OrderRepository orders;
    private final OutboxRepository outbox;

    @Transactional
    public OrderId place(PlaceOrderCommand cmd) {
        Order order = Order.create(cmd);
        orders.save(order);

        // DB와 브로커는 다른 시스템이라 한 트랜잭션으로 묶을 수 없다.
        // 그냥 저장 후 발행하면, 그 사이에 죽었을 때
        // 이벤트가 영원히 사라지고 아무도 모른다.
        // 같은 트랜잭션 안에서 아웃박스에 쓰면
        // "주문은 있는데 이벤트가 없는" 상태가 생기지 않는다.
        outbox.append(new OrderPlaced(
                order.id().value(),
                order.customerId().value(),
                order.lines().stream().map(OrderLine::toEventLine).toList(),
                order.totalAmount().value(),
                order.placedAt()));

        return order.id();
        // 여기서 메서드가 끝난다.
        // 누가 이 이벤트를 받는지, 받아서 무엇을 하는지 모른다.
    }
}

// ── order/outbox/OutboxRelay.java ─────────────────────────

package com.example.oms.order.outbox;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class OutboxRelay {
    private final OutboxRepository outbox;
    private final EventPublisher publisher;

    @Scheduled(fixedDelay = 500)
    public void relay() {
        for (OutboxRecord record : outbox.findUnpublished(100)) {
            publisher.publish(record.topic(), record.payload());

            // 발행은 됐는데 이 표시 전에 죽으면 다시 발행된다.
            // 중복은 남는다 — 구독자가 멱등해야 하는 이유다.
            outbox.markPublished(record.id());
        }
    }
}`,
      },
      {
        path: "notification/OrderPlacedHandler.java",
        lang: "java",
        does:
          "OrderPlaced를 받아 알림을 보냅니다. 중복 전달을 걸러 냅니다.",
        connects:
          "events/ 모듈의 OrderPlaced만 압니다. 주문 서비스의 존재를 모릅니다.",
        principle:
          "import 목록을 보세요. 주문 모듈이 없습니다 — 이벤트 계약만 공유합니다. 그래서 주문 서비스가 내부를 어떻게 리팩터링하든 이 핸들러는 영향받지 않습니다. 그리고 처리 기록을 먼저 남기는 순서가 의도적입니다. 중복 전달은 피할 수 없는 전제이므로, '이미 처리했는가'를 확인하고 기록하는 일이 업무 처리만큼 중요합니다. 여기서 한 가지 더 — 이 핸들러가 실패해도 주문은 이미 성사되었고 다른 구독자는 영향받지 않습니다. 그것이 이벤트 기반이 실제로 주는 것입니다.",
        production:
          "확인과 기록 사이에 다른 호출이 끼어들 수 있으므로, 실제로는 유니크 제약이나 조건부 쓰기로 막아야 합니다. 그리고 반복 실패하는 이벤트를 무한 재시도하지 않도록 따로 모아 두는 장치가 필요합니다.",
        highlightLines: [16, 17, 22, 25],
        highlightNote:
          "처리 기록을 확인하고 발송 후 기록합니다. 두 동작 사이에 중단되면 중복 발송될 수 있습니다.",
        code: `package com.example.oms.notification;

import com.example.oms.events.OrderPlaced;
// 주문 모듈을 import 하지 않는다. 이벤트 계약만 안다.

public class OrderPlacedHandler {
    private final ProcessedEventRepository processed;
    private final CustomerRepository customers;
    private final MailSender mail;

    public void handle(OrderPlaced event, String deliveryId) {
        // 같은 이벤트가 두 번 올 수 있다.
        // 아웃박스가 "사라지지 않음"을 보장하는 대신
        // "두 번 올 수 있음"을 남기기 때문이다.
        // 이 검사가 없으면 고객에게 메일이 두 통 간다.
        if (processed.contains("notification", deliveryId)) {
            return;
        }

        Customer customer = customers.findById(event.customerId());
        if (customer.wantsOrderNotification()) {
            mail.send(customer.email(), OrderMailTemplate.of(event));
        }

        processed.record("notification", deliveryId);
        // 이 핸들러가 실패해도 주문은 이미 성사되었고,
        // 통계나 쿠폰 처리에는 영향이 없다.
    }
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript",
        stack: "Node.js 20+ · Express 5",
        files: [
      {
        path: "events/bus.js + order/placeOrder.js",
        lang: "javascript",
        does:
          "간단한 이벤트 버스와, 아웃박스를 거쳐 발행하는 주문 서비스입니다.",
        connects:
          "구독자는 bus.subscribe로 등록합니다. 주문 서비스는 구독자 목록을 모릅니다.",
        principle:
          "publish 함수가 구독자의 처리 결과를 기다리지 않는다는 점을 보세요. 한 구독자가 느리거나 실패해도 다른 구독자와 발행자는 영향받지 않습니다. 이것이 \"the source system doesn't really care much about the response\"의 코드 모습입니다. 반대로 여기서 `await Promise.all(handlers)`로 바꾸면 겉모습만 이벤트일 뿐 동기 호출과 같아집니다 — 발행자가 모든 구독자의 성공을 기다리게 되고, 느린 구독자 하나가 주문을 느리게 만듭니다. 이 실수가 꽤 흔합니다.",
        production:
          "메모리 버스는 프로세스가 죽으면 이벤트가 사라집니다. 실제로는 영속적인 브로커가 필요하고, 구독자별 처리 위치와 재시도도 브로커나 별도 저장소가 관리해야 합니다.",
        highlightLines: [13, 17, 18, 19],
        highlightNote:
          "발행이 구독자의 처리를 기다리지 않는 지점입니다. 여기서 await로 바꾸면 겉모습만 이벤트가 됩니다.",
        code: `'use strict';

// ── events/bus.js ─────────────────────────────────────────

function createEventBus() {
  const handlers = new Map();

  function subscribe(eventType, handler) {
    if (!handlers.has(eventType)) handlers.set(eventType, []);
    handlers.get(eventType).push(handler);
  }

  function publish(eventType, payload, deliveryId) {
    // 구독자의 처리 결과를 기다리지 않는다.
    // 여기서 await Promise.all(...) 로 바꾸면
    // 겉모습만 이벤트이고 실제로는 동기 호출이 된다.
    for (const handler of handlers.get(eventType) ?? []) {
      queueMicrotask(() => {
        handler(payload, deliveryId).catch((err) => {
          // 한 구독자의 실패가 다른 구독자에게 번지지 않는다.
          // 대신 이 실패를 아무도 모를 수 있으므로 기록이 필요하다.
          console.error('[event-handler-failed]', eventType, err.message);
        });
      });
    }
  }

  return { subscribe, publish };
}

// ── order/placeOrder.js ───────────────────────────────────

function createPlaceOrder({ orders, outbox, db }) {
  async function placeOrder(input) {
    // 주문 저장과 아웃박스 기록을 한 트랜잭션으로 묶는다.
    const order = await db.transaction(async (tx) => {
      const saved = await orders.save(tx, input);
      await outbox.append(tx, {
        type: 'order.placed',
        payload: {
          orderId: saved.id,
          customerId: saved.customerId,
          lines: saved.lines,
          totalAmount: saved.totalAmount,
          placedAt: saved.placedAt,
        },
      });
      return saved;
    });

    return order.id;
    // 누가 이 이벤트를 받는지 여기서는 알 수 없다.
  }

  return { placeOrder };
}

module.exports = { createEventBus, createPlaceOrder };`,
      },
      {
        path: "statistics/onOrderPlaced.js",
        lang: "javascript",
        does:
          "통계를 갱신하는 구독자입니다. 멱등 처리가 들어 있습니다.",
        connects:
          "이벤트 타입과 페이로드 형식만 압니다. 자기 저장소에 씁니다.",
        principle:
          "구독자가 자기 저장소를 갖는다는 점이 중요합니다. 주문 DB를 직접 읽지 않으므로 주문 쪽 스키마 변경에 영향받지 않고, 통계에 필요한 형태로 자유롭게 보관할 수 있습니다. 그리고 deliveryId로 중복을 거르는 부분 — 통계는 중복에 특히 취약합니다. 메일이 두 번 가는 것은 눈에 띄지만 매출이 두 배로 집계되는 것은 한참 뒤에 발견되고, 그때는 어느 시점부터 틀렸는지 찾기도 어렵습니다.",
        production:
          "확인과 기록 사이의 경쟁 조건을 저장소의 유니크 제약으로 막아야 합니다. 그리고 집계가 틀어졌을 때 원본 이벤트로부터 다시 계산할 수 있는 경로를 마련해 두면 복구가 가능해집니다 — 이벤트 스트림 방식이라면 재생으로 할 수 있습니다.",
        highlightLines: [8, 9, 10, 15],
        highlightNote:
          "중복 전달을 소비자 쪽에서 막는 부분입니다.",
        code: `'use strict';

function createStatisticsSubscriber({ db }) {
  async function onOrderPlaced(event, deliveryId) {
    // 통계는 중복에 특히 취약하다.
    // 메일이 두 번 가는 건 눈에 띄지만,
    // 매출이 두 배로 집계되는 건 한참 뒤에 발견된다.
    await db.transaction(async ({ processedEvents, dailySales }) => {
      const isNew = await processedEvents.recordIfNew('statistics', deliveryId);
      if (!isNew) return;

      const day = event.placedAt.slice(0, 10);

      // 매출 집계가 실패하면 중복 확인용 기록도 함께 롤백한다.
      await dailySales.increment(day, {
        orderCount: 1,
        amount: event.totalAmount,
      });
    });
  }

  return { onOrderPlaced };
}

module.exports = { createStatisticsSubscriber };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "new-subscriber",
      label: "쿠폰 발급",
      trigger:
        "첫 주문 고객에게 쿠폰을 발급하는 기능이 추가됩니다.",
      before:
        "주문 서비스가 OrderPlaced를 발행하고, 알림·통계·재고가 구독하고 있습니다.",
      impactPoint: "주문 이벤트를 받는 쿠폰 구독자를 추가하고, 고객별 첫 주문 여부와 중복 발급 여부를 확인합니다.",
      touched: [
        {
          path: "coupon/OnOrderPlaced.java (신규)",
          why: "이벤트를 받아 첫 주문인지 확인하고 쿠폰을 발급합니다.",
        },
        {
          path: "구독 설정",
          why: "새 구독자를 등록합니다.",
        },
      ],
      untouched: [
        {
          path: "order/PlaceOrderService",
          why: "발행자는 구독자를 모릅니다. 이것이 이벤트 기반의 핵심 이점입니다.",
        },
        {
          path: "notification/, statistics/",
          why: "구독자끼리도 서로를 모릅니다.",
        },
      ],
      caveat:
        "여기서 흔한 함정이 '이벤트에 필드를 추가하는 것'입니다. 쿠폰 서비스가 '첫 주문인지'를 알아야 하는데, 그 정보를 OrderPlaced에 넣고 싶어집니다. 하지만 `isFirstOrder` 필드를 넣는 순간 주문 서비스가 쿠폰 정책을 알게 되고, 결합이 이름만 바뀐 채 되살아납니다. 쿠폰 서비스가 스스로 판단하게 하는 편이 맞습니다. 다만 그러려면 쿠폰 서비스가 그 고객의 과거 주문을 알아야 하고, 그것은 주문 서비스에 되묻거나(결합이 다른 방향으로 생김) 자기 저장소에 쌓아 두거나(Fowler가 말한 이벤트 전달 상태 전이에 가까워짐) 해야 합니다. 어느 쪽이든 공짜가 아니고, 이 판단이 이벤트 설계에서 가장 자주 마주치는 갈림길입니다.",
      condition:
        "이벤트가 '사실'만 담고 있을 것. 구독자 전용 필드가 섞이기 시작하면 이 이점이 빠르게 사라집니다.",
      versus:
        "동기 호출 구조였다면 주문 서비스에 쿠폰 호출을 추가하고 주문 서비스를 배포해야 합니다. 쿠폰 팀의 요구 때문에 주문 팀이 일하고 주문이 깨질 위험을 집니다.",
    },
    {
      id: "event-schema-change",
      label: "이벤트 형식",
      trigger:
        "주문 항목에 '증정품 여부'를 추가해야 해서 OrderPlaced의 형식이 바뀝니다.",
      before:
        "네 개의 구독자가 OrderPlaced를 받고 있습니다.",
      impactPoint: "발행자가 새 필드를 채우고, 증정품에 다른 규칙을 적용하는 구독자가 이를 읽습니다.",
      touched: [
        {
          path: "events/OrderPlaced",
          why: "필드를 추가합니다.",
        },
        {
          path: "order/PlaceOrderService",
          why: "새 필드를 채웁니다.",
        },
        {
          path: "영향받는 구독자들",
          why: "새 필드를 해석해야 하는 구독자만 고칩니다.",
        },
      ],
      untouched: [
        { path: "새 필드와 무관한 구독자", why: "알 수 없는 필드를 무시하는 역직렬화 방식일 때 기존 코드를 유지할 수 있습니다." },
      ],
      caveat:
        "이것이 이벤트 기반의 실질적인 대가입니다. 필드 추가는 대체로 안전하지만, 필드 제거나 의미 변경은 다릅니다. 그리고 문제는 '누가 이 이벤트를 쓰는지 모른다'는 점입니다 — 발행자는 구독자 목록을 갖고 있지 않습니다. 동기 호출이라면 IDE로 호출처를 찾을 수 있지만, 이벤트는 그 추적이 코드에서 끊깁니다. 그래서 실무에서는 ① 이벤트 스키마를 저장소에 명시적으로 두고 ② 구독자 목록을 (코드가 아니라 운영 정보로라도) 관리하고 ③ 필드 제거 시 유예 기간을 두는 규칙이 필요합니다. 셋 다 도구가 아니라 합의의 문제이고, 없으면 어느 날 조용히 통계가 틀어집니다.",
      condition:
        "변경이 '추가'일 것. 구독자가 모르는 필드를 무시하도록 만들어져 있을 것.",
      versus:
        "동기 호출이라면 계약 변경의 영향 범위를 컴파일러나 IDE로 찾을 수 있습니다. 이벤트는 그 안전망이 없고, 대신 변경의 자유를 얻습니다.",
    },
    {
      id: "trace-a-problem",
      label: "누락 추적",
      trigger:
        "고객이 '주문했는데 쿠폰을 못 받았다'고 문의했습니다.",
      before:
        "주문 하나에 네 개의 구독자가 반응합니다.",
      impactPoint: "주문 ID로 발행 기록부터 쿠폰 처리 결과까지 추적합니다. 발행과 소비를 연결할 기록이 이미 있다고 가정합니다.",
      touched: [
        { path: "이벤트 추적 대시보드", why: "이벤트 ID로 발행·전달·처리 결과를 한 화면에서 대조하도록 조회 조건을 추가합니다." },
      ],
      untouched: [
        { path: "주문·쿠폰 처리 코드", why: "장애 원인을 확인하기 전에는 업무 로직을 변경하지 않습니다." },
      ],
      caveat:
        "이 시나리오를 넣은 이유는, 이벤트 기반의 가장 큰 운영 비용이 여기 있기 때문입니다. 확인해야 할 지점이 최소 다섯입니다 — ① 주문이 저장됐는가 ② 아웃박스에 기록됐는가 ③ 발행됐는가 ④ 쿠폰 구독자에게 전달됐는가 ⑤ 처리에 실패했는가. 동기 호출이었다면 스택 트레이스 하나로 끝날 일입니다. 그래서 이벤트 기반을 도입할 때는 관측성을 나중에 붙이는 선택지가 사실상 없습니다 — 이벤트마다 추적 ID를 실어 보내고, 구독자별 처리 결과를 기록하고, 실패한 이벤트를 따로 모으는 장치가 처음부터 있어야 합니다. 이것이 '이벤트 기반은 공짜가 아니다'의 가장 구체적인 모습입니다.",
      condition:
        "이벤트에 추적 ID가 실려 있고, 구독자별 처리 기록이 남아 있을 것.",
      versus:
        "동기 호출이라면 한 요청의 전체 경로가 하나의 스택 트레이스와 로그로 이어집니다. 이벤트 기반에서는 그것을 직접 만들어야 합니다.",
    },
  ],

  pros: [
    {
      claim: "반응하는 쪽이 늘어도 발행하는 코드가 바뀌지 않습니다",
      because:
        "발행자가 구독자를 모르기 때문입니다. 쿠폰 서비스를 추가할 때 주문 서비스는 한 줄도 바뀌지 않았고, 주문이 깨질 위험도 없었습니다. 한 사건에 관심 갖는 쪽이 계속 늘어나는 업무에서 이 이점이 큽니다.",
      unless:
        "이벤트에 구독자 전용 필드가 섞이기 시작하면 결합이 이름만 바뀐 채 되살아납니다.",
    },
    {
      claim: "부수적인 처리의 장애가 핵심 흐름을 막지 않습니다",
      because:
        "구독자의 실패가 발행자에게 전달되지 않습니다. 통계 서비스가 죽어도 주문은 성사되고, 추천 시스템이 느려도 주문 응답은 빠릅니다. 업무적으로 주문은 이미 성립했는데 기술적 이유로 실패시키던 문제가 사라집니다.",
      unless:
        "반대로 실패를 아무도 모를 수 있습니다. 구독자별 처리 현황을 관측하지 않으면 통계만 조용히 누락됩니다.",
    },
    {
      claim: "서로 다른 속도로 일할 수 있습니다",
      because:
        "구독자가 각자의 속도로 처리합니다. 느린 처리가 빠른 처리를 붙잡지 않고, 밀린 작업은 쌓였다가 소화됩니다. 트래픽이 몰릴 때 핵심 경로만 빠르게 유지할 수 있습니다.",
      unless:
        "순서가 중요한 처리라면 별도 설계가 필요하고, 그 비용이 작지 않습니다.",
    },
    {
      claim: "팀 사이의 조율 비용이 줄어듭니다",
      because:
        "쿠폰 팀이 주문 팀에게 요청하지 않고 스스로 구독합니다. 배포 일정도 따로 잡을 수 있습니다. 조직이 커질수록 이 이점이 커집니다.",
      unless:
        "이벤트 계약을 바꿀 때는 오히려 조율이 더 어렵습니다 — 누가 쓰는지 모르기 때문입니다.",
    },
  ],

  cons: [
    {
      claim: "전체 흐름이 코드 어디에도 없습니다",
      because:
        "각 구독자는 자기 몫만 알고, '주문 후 무슨 일이 일어나는가'를 담은 파일이 없습니다. Fowler는 이 위험을 분명히 경고합니다 — 이벤트 알림으로 잘 분리된 시스템을 만들기는 쉽지만, 그러면서 더 큰 규모의 흐름을 보는 시야를 잃고 있다는 것을 깨닫지 못하기 쉽고, 그것이 몇 년 뒤의 문제를 만든다는 것입니다.",
      unless:
        "흐름을 문서로 남기고 변경 시 함께 갱신하면 완화됩니다. 다만 그것은 규율의 문제라 쉽게 무너집니다.",
    },
    {
      claim: "추적과 디버깅 비용이 큽니다",
      because:
        "한 요청의 결과를 확인하려면 발행·전달·처리의 여러 지점을 각각 봐야 합니다. 동기 호출의 스택 트레이스 하나로 끝날 일이 다섯 군데 확인으로 늘어납니다. 그래서 관측성을 나중에 붙이는 선택지가 사실상 없습니다.",
      unless:
        "추적 ID와 구독자별 처리 기록을 처음부터 넣으면 많이 완화됩니다. 그 자체가 초기 비용입니다.",
    },
    {
      claim: "중복 전달과 순서를 직접 다뤄야 합니다",
      because:
        "같은 이벤트가 두 번 올 수 있고, 발행 순서대로 도착한다는 보장도 방식에 따라 다릅니다. 모든 구독자가 멱등해야 하고, 순서가 중요하면 별도 설계가 필요합니다. 이것을 빠뜨리면 평소에는 멀쩡하다가 장애 복구 시점에 데이터가 어긋납니다.",
      unless:
        "처리 내용 자체가 멱등하다면(같은 값으로 덮어쓰기) 부담이 적습니다.",
    },
    {
      claim: "저장과 발행 사이의 틈을 메워야 합니다",
      because:
        "DB와 브로커는 다른 시스템이라 한 트랜잭션으로 묶을 수 없습니다. 그냥 저장 후 발행하면 그 사이에 죽었을 때 이벤트가 사라지고, 아무도 모릅니다. 아웃박스 같은 장치가 필요하고, 그것은 테이블과 릴레이 프로세스와 정리 작업을 추가합니다.",
      unless:
        "이벤트가 누락돼도 큰 문제가 없는 용도(단순 로그 적재)라면 생략할 수 있습니다. 다만 그런 경우가 생각보다 적습니다.",
    },
    {
      claim: "일관성이 즉시 보장되지 않습니다",
      because:
        "구독자가 처리하기 전까지 시스템의 여러 부분이 서로 다른 상태입니다. 주문은 생겼는데 통계에는 아직 없는 구간이 있고, 이 구간의 길이를 보장하기 어렵습니다. 사용자에게 무엇을 '확정'으로 보여 줄지 업무적으로 정해야 합니다.",
      unless:
        "그 지연이 업무상 허용되는 영역이라면 비용이 아닙니다. 통계나 알림은 대체로 허용되고, 재고나 결제는 그렇지 않습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "한 사건에 반응할 곳이 계속 늘어나는 업무",
        why: "발행자를 고치지 않고 구독자만 추가하면 됩니다. 주문·결제·배송처럼 파생 처리가 많은 영역이 대표적입니다.",
      },
      {
        case: "부수적인 처리가 핵심 흐름을 막으면 안 될 때",
        why: "통계·알림·추천의 장애가 주문을 실패시키는 것은 업무적으로 틀립니다. 이벤트로 분리하면 그 틀림이 사라집니다.",
      },
      {
        case: "팀이 여럿이고 독립적으로 배포하고 싶을 때",
        why: "구독자를 추가·변경하는 데 발행 팀의 작업이 필요 없습니다. 조직이 클수록 조율 비용 절감이 큽니다.",
      },
      {
        case: "처리량이 들쭉날쭉할 때",
        why: "밀린 작업이 쌓였다가 소화되므로, 몰리는 순간에도 핵심 경로의 응답 시간을 지킬 수 있습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "결과를 알아야 다음을 결정할 수 있을 때",
        why: "재고가 있는지 모르면 결제로 넘어갈 수 없습니다. 이런 경로를 이벤트로 바꾸면 '나중에 실패를 알고 되돌리는' 복잡한 구조가 됩니다.",
      },
      {
        case: "반응하는 곳이 하나뿐이고 늘어날 계획이 없을 때",
        why: "이벤트의 이점은 '누가 받는지 모른다'에서 나옵니다. 받는 쪽이 하나로 고정되어 있다면 그냥 호출하는 편이 훨씬 단순하고 추적도 쉽습니다.",
      },
      {
        case: "관측성을 갖출 여력이 없을 때",
        why: "추적 수단 없이 이벤트 기반을 쓰면, 문제가 생겼을 때 어디서 끊겼는지 알 방법이 없습니다. 이것은 나중에 붙이기 매우 어렵습니다.",
      },
      {
        case: "즉시 일관성이 필요한 처리",
        why: "재고 차감처럼 '지금 확정되어야 하는' 처리는 이벤트로 미루면 과판매 같은 문제가 생깁니다.",
      },
    ],
    teamNeeds:
      "① 멱등성에 대한 공통 이해 — 모든 구독자가 중복 전달을 전제해야 합니다. ② 추적 수단 — 이벤트에 추적 ID를 싣고 구독자별 처리 결과를 기록하는 것이 처음부터 필요합니다. ③ 이벤트 설계 규칙 — 사실만 담을 것, 과거형으로 이름 지을 것, 구독자 전용 필드를 넣지 말 것. ④ 전체 흐름을 문서로 유지하는 규율 — Fowler가 경고한 시야 상실을 막는 유일한 방법입니다. ⑤ 스키마 변경 절차 — 누가 쓰는지 모르기 때문에 규칙이 없으면 조용히 깨집니다.",
    smallProjectCost:
      "작은 프로젝트에서 전면 도입은 대체로 과합니다. 브로커 운영, 멱등 처리, 아웃박스, 관측성이 모두 추가 비용인데 얻는 분리가 아직 필요하지 않기 때문입니다. 다만 비용이 거의 없는 형태가 있습니다 — 같은 프로세스 안에서 도메인 이벤트를 쓰는 것. 주문 모듈이 이벤트를 발행하고 다른 모듈이 구독하되 브로커 없이 메모리에서 처리하면, 코드 결합은 줄이면서 분산의 비용은 치르지 않습니다. 나중에 정말 분리가 필요해지면 그때 브로커를 넣으면 되고, 이벤트 경계가 이미 그어져 있어 전환이 쉽습니다.",
  },

  misconceptions: [
    {
      claim: "이벤트 기반이면 마이크로서비스다.",
      verdict: "아니요",
      explanation:
        "서로 다른 축입니다. 모놀리스 안에서도 모듈 간에 이벤트를 주고받을 수 있고 — 같은 프로세스에서 브로커 없이도 가능합니다 — 마이크로서비스를 전부 동기 HTTP 호출로 연결할 수도 있습니다. 실제로 이벤트 기반을 가장 싸게 시작하는 방법이 모놀리스 안의 도메인 이벤트입니다. 분산의 비용을 치르지 않으면서 코드 결합을 줄일 수 있고, 나중에 분리가 필요해지면 경계가 이미 그어져 있습니다.",
    },
    {
      claim: "이벤트를 발행하면 이벤트 소싱이다.",
      verdict: "아니요",
      explanation:
        "Fowler가 '이벤트 기반'이라는 말 아래 최소 네 가지 패턴이 섞여 있다고 지적하며 이벤트 알림과 이벤트 소싱을 따로 나눈 이유가 이것입니다. 이벤트 알림은 '일어난 일을 알리는 것'이고, 상태는 여전히 각자의 테이블에 저장합니다. 이벤트 소싱은 '이벤트가 곧 저장된 상태'여서 현재 상태를 이벤트를 재생해 만들어 냅니다. 전자는 알림 수단이고 후자는 저장 방식입니다. OrderPlaced를 발행하면서 주문을 orders 테이블에 저장한다면, 그것은 이벤트 알림이지 이벤트 소싱이 아닙니다.",
    },
    {
      claim: "이벤트 기반으로 만들면 시스템이 느슨하게 결합된다.",
      verdict: "조건부",
      explanation:
        "이벤트를 쓴다고 자동으로 그렇게 되지 않습니다. 결합이 이름만 바꿔 남아 있는 경우가 흔합니다. ① `SendEmailRequested` 같은 이름 — 이것은 사실이 아니라 지시이고, 발행자가 '무엇을 해야 하는지' 알고 있다는 뜻입니다. ② 이벤트에 구독자 전용 필드가 들어간 경우 — `couponEligible` 필드가 생기면 주문 서비스가 쿠폰 정책을 아는 것입니다. ③ 발행자가 구독자의 처리를 기다리는 경우 — 동기 호출을 이벤트로 포장한 것입니다. 이벤트가 '일어난 사실'만 담고 발행자가 응답에 관심 없을 때만 Fowler가 말한 분리가 실제로 생깁니다.",
    },
    {
      claim: "이벤트 기반은 비동기이고, 비동기는 요청·응답보다 빠르다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "사용자가 받는 응답은 빨라집니다 — 부수 처리를 기다리지 않기 때문입니다. 하지만 전체 처리 시간이 줄어드는 것은 아니고, '언제 끝났는지'를 알기 어려워집니다. 그리고 실패가 나중에 드러나므로 되돌릴 범위가 늘어납니다. 고객은 이미 '주문 완료' 화면을 봤는데 재고가 없었다면, 취소하고 환불하고 사과해야 합니다. 즉 속도를 얻는 대신 '사용자가 본 것과 실제 상태가 어긋나는 구간'을 업무적으로 설계해야 합니다.",
    },
    {
      claim: "이벤트 브로커를 쓰면 메시지 유실 걱정이 없다.",
      verdict: "아니요",
      explanation:
        "브로커가 받은 뒤는 보장될 수 있지만, 그 앞이 문제입니다. 주문을 DB에 저장하고 브로커에 발행하는 두 동작은 서로 다른 시스템에 대한 것이라 한 트랜잭션으로 묶이지 않습니다. 저장 후 발행 전에 프로세스가 죽으면 이벤트는 영원히 사라지고, 주문은 있는데 알림도 통계도 없는 상태가 남습니다. 더 나쁜 것은 아무도 그 사실을 모른다는 점입니다. 아웃박스 패턴이 이 틈을 메우는 대표적인 방법인데, 그 대가로 중복 발행 가능성이 생기므로 구독자의 멱등 처리가 반드시 짝으로 필요합니다.",
    },
  ],

  related: [
    {
      slug: "message-queue",
      relation:
        "이벤트를 실어 나르는 수단입니다. 이벤트 기반이 '무엇을 보내는가'라면 큐는 '어떻게 보내는가'입니다.",
    },
    {
      slug: "event-sourcing",
      relation:
        "다른 것입니다. 이벤트를 발행하는 것과 이벤트를 저장 방식으로 삼는 것은 별개입니다.",
    },
    {
      slug: "cqrs",
      relation:
        "이벤트로 읽기 모델을 갱신하는 조합이 흔하지만, CQRS가 이벤트를 요구하지는 않습니다.",
    },
    {
      slug: "saga",
      relation:
        "코레오그래피 방식의 사가는 이벤트 연쇄로 이루어집니다. 이 페이지의 역방향 보상 흐름이 그 맛보기입니다.",
    },
    {
      slug: "request-response",
      relation:
        "대립이 아니라 다른 용도입니다. 결과가 필요하면 동기, 알리기만 하면 되면 이벤트.",
    },
  ],

  takeaways: [
    "'이벤트 기반'은 하나가 아닙니다. Fowler는 최소 네 가지 패턴을 구분하며, 이벤트 알림과 이벤트 소싱은 전혀 다른 것입니다.",
    "핵심 성질은 발행자가 응답에 관심이 없다는 것입니다. 구독자를 기다리기 시작하면 동기 호출을 포장한 것일 뿐입니다.",
    "얻는 것은 분리입니다 — 구독자가 늘어도 발행 코드가 바뀌지 않고, 부수 처리의 장애가 핵심 흐름을 막지 않습니다.",
    "치르는 것은 시야입니다. 전체 흐름이 코드 어디에도 없게 되고, Fowler는 이 상실을 분명히 경고합니다.",
    "중복 전달과 저장·발행 사이의 틈은 반드시 다뤄야 합니다. 빠뜨리면 평소엔 멀쩡하다가 장애 복구 시점에 데이터가 어긋납니다.",
  ],

  quiz: [
    {
      question:
        "주문 서비스가 `SendEmailRequested`라는 메시지를 발행하고, 알림 서비스가 그것을 받아 메일을 보냅니다. 이 설계의 문제는?",
      options: [
        "메시지 이름이 너무 길다.",
        "이것은 사실이 아니라 지시이므로, 발행자가 '무엇을 해야 하는지' 알고 있다. 결합이 이름만 바뀐 채 남아 있다.",
        "메일 발송은 이벤트로 처리하면 안 된다.",
        "발행자가 응답을 기다리지 않으므로 메일이 발송되지 않을 수 있다.",
      ],
      answerIndex: 1,
      explanation:
        "이벤트는 '일어난 사실'이고, 과거형 이름이 그 성질을 드러냅니다 — OrderPlaced. `SendEmailRequested`는 명령에 가깝습니다. 주문 서비스가 '메일을 보내야 한다'는 것을 알고 있다는 뜻이고, 그러면 쿠폰 발급이 추가될 때 `IssueCouponRequested`를 또 발행해야 합니다. 결국 주문 서비스가 모든 후속 처리를 알게 되어, 메시징으로 포장했을 뿐 원래의 결합이 그대로 남습니다. OrderPlaced를 발행하면 알림이든 쿠폰이든 각자 판단해서 반응하고, 주문 서비스는 아무것도 모릅니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "주문을 DB에 저장한 직후, 이벤트를 발행하기 전에 서버가 죽었습니다. 어떤 일이 벌어지며 어떻게 대응합니까?",
      options: [
        "주문도 롤백되므로 문제가 없다.",
        "주문은 저장됐지만 이벤트가 영원히 사라지고 아무도 그 사실을 모른다. 아웃박스 패턴으로 저장과 기록을 한 트랜잭션에 묶는다.",
        "브로커가 자동으로 복구해 준다.",
        "구독자가 주기적으로 DB를 조회해 누락을 찾는다.",
      ],
      answerIndex: 1,
      explanation:
        "DB와 브로커는 서로 다른 시스템이라 하나의 트랜잭션으로 묶을 수 없습니다. 주문은 커밋되었으므로 롤백되지 않고(첫 번째), 브로커는 받은 적이 없으니 복구할 것도 없습니다(세 번째). 결과는 '주문은 있는데 알림도 통계도 쿠폰도 없는' 상태이고, 가장 나쁜 점은 아무도 모른다는 것입니다. 아웃박스 패턴은 이벤트를 같은 트랜잭션으로 아웃박스 테이블에 쓰고 별도 프로세스가 발행하게 해서 누락을 없앱니다. 대신 '발행했는데 표시 전에 죽어 다시 발행'하는 중복이 남으므로, 구독자의 멱등 처리가 반드시 함께 필요합니다 — 문제를 없앤 게 아니라 더 다루기 쉬운 문제로 바꾼 것입니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "이벤트 기반으로 전환한 뒤 서비스들은 깔끔하게 분리되었는데, 장애가 나면 원인을 찾는 데 몇 시간이 걸립니다. Fowler가 이 글에서 경고한 내용과 어떻게 연결됩니까?",
      options: [
        "브로커 성능이 부족하다는 뜻이므로 더 나은 제품으로 바꿔야 한다.",
        "이벤트 알림으로 분리된 시스템을 만들기는 쉽지만 그 과정에서 전체 흐름을 보는 시야를 잃기 쉽고, 그것이 나중에 문제가 된다는 경고가 현실이 된 것이다.",
        "구독자 수가 너무 많으므로 줄여야 한다.",
        "이벤트 기반이 잘못된 선택이었으므로 동기 호출로 되돌려야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "Fowler는 이벤트 알림의 위험을 분명히 짚습니다 — 잘 분리된 시스템을 만들기는 쉬운데, 그러는 동안 더 큰 규모의 흐름에 대한 시야를 잃고 있다는 것을 깨닫지 못하기 쉽고, 그것이 몇 년 뒤의 문제를 만든다는 것입니다. 각 구독자는 자기 몫만 알고 '주문 후 무슨 일이 일어나는가'를 담은 파일이 없기 때문입니다. 대응은 되돌리는 것(네 번째)이 아니라 잃은 시야를 다른 수단으로 채우는 것입니다 — 이벤트마다 추적 ID를 싣고, 구독자별 처리 결과를 기록하고, 전체 흐름을 문서로 유지하는 것. 이 비용을 미리 계산하는 것이 이벤트 기반을 고를 때의 핵심 판단입니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "What do you mean by \"Event-Driven\"?",
      author: "Martin Fowler · 2017-02-07",
      url: "https://martinfowler.com/articles/201701-event-driven.html",
      helpsWith: "이벤트 알림, 상태 전달, 이벤트 소싱, CQRS의 차이를 정리합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "Event-driven architecture style",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven",
      helpsWith: "이벤트 생산자와 소비자, 전달 경로, 비동기 처리의 일관성 문제를 다룹니다.",
      checkedOn: "2026-12-15",
      kind: "기업 엔지니어링 문서",
    },
    {
      title: "Pattern: Transactional outbox",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/transactional-outbox.html",
      helpsWith: "업무 데이터와 발행할 메시지를 함께 기록하는 방법과 중복 발행 가능성을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
    },
    {
      title: "Competing Consumers pattern",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers",
      helpsWith: "여러 소비자가 한 큐의 작업을 나누는 방식과 중복 처리 및 순서 문제를 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "기업 엔지니어링 문서",
    },
    {
      title: "Express 공식 홈페이지",
      author: "Express · OpenJS Foundation",
      url: "https://expressjs.com/",
      helpsWith: "Express에서 HTTP 요청을 라우트 핸들러로 처리하는 기본 예입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
