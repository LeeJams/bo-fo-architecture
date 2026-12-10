import type { Architecture } from "../types";

export const cqrs: Architecture = {
  slug: "cqrs",
  title: "CQRS (명령·조회 책임 분리)",
  englishTitle: "Command Query Responsibility Segregation",
  domain: "backend",
  category: "data",
  difficulty: "advanced",
  concern: "pattern",
  readingMinutes: 15,

  oneLiner:
    "정보를 바꿀 때 쓰는 모델과 읽을 때 쓰는 모델을 서로 다르게 두는 패턴입니다.",
  solves:
    "하나의 모델로 쓰기와 읽기를 모두 감당하려다 보니, 업무 규칙을 담기에도 어중간하고 화면에 필요한 데이터를 뽑기에도 불편해지는 상황을 해결합니다.",
  coreIdea:
    "Martin Fowler의 설명이 가장 간결합니다 — \"At its heart is the notion that you can use a different model to update information than the model you use to read information.\" 그리고 그 이유를 이렇게 덧붙입니다 — \"The rationale is that for many problems, particularly in more complicated domains, having the same conceptual model for commands and queries leads to a more complex model that does neither well.\" 그는 이 패턴을 Greg Young에게서 처음 들었다고 밝혔습니다.",
  classificationNote:
    "특정 문제에 대한 설계 패턴이며, 애플리케이션 전체의 구조가 아닙니다. 시스템의 일부 영역에만 적용하는 것이 보통이고, 실제로 그렇게 쓰는 것이 권장됩니다. 그리고 두 가지를 분명히 해야 합니다 — ① 데이터베이스를 두 개 두는 것이 아닙니다. 분리되는 것은 모델이지 저장소가 아닙니다. ② 이벤트 소싱이 필요하지 않습니다. Fowler는 \"While CQRS fits well with event-based programming models... it doesn't require an event-driven approach\"라고 적었습니다.",
  combinesWith: [
    {
      slug: "event-driven",
      note: "이벤트로 읽기 모델을 갱신하는 조합이 흔합니다. 다만 필수가 아닙니다.",
    },
    {
      slug: "event-sourcing",
      note: "이벤트 소싱 구조에서는 조회를 위해 CQRS가 사실상 필요해집니다. 반대 방향의 필요는 없습니다.",
    },
    {
      slug: "hexagonal",
      note: "쓰기 모델은 도메인 중심으로, 읽기 모델은 별도 포트로 두는 구성이 자연스럽습니다.",
    },
    {
      slug: "bff",
      note: "읽기 모델을 클라이언트별 응답 형태에 맞추는 일과 맞물립니다.",
    },
    {
      slug: "microservices",
      note: "여러 서비스의 데이터를 합쳐 조회해야 할 때 읽기 전용 복제본을 두는 방식으로 쓰입니다.",
    },
  ],

  why: {
    scenario:
      "OMS의 주문 목록 화면이 느립니다. 한 화면에 주문 번호, 고객 이름, 상품 요약, 결제 상태, 배송 상태, 몰 이름이 함께 나오는데, 이 데이터가 여섯 테이블에 흩어져 있습니다. 쿼리는 다섯 번 조인하고, 거기에 상태별 건수 집계까지 붙습니다. 그런데 주문 도메인 모델은 '주문을 취소할 수 있는가', '부분 배송이 가능한가' 같은 업무 규칙을 담도록 만들어져 있어서, 이 화면에 필요한 모양과 전혀 다릅니다. 결국 조회용 쿼리가 도메인을 우회해 테이블을 직접 읽고 있고, 그 쿼리가 열 군데에 조금씩 다른 형태로 복사되어 있습니다.",
    painPoints: [
      {
        title: "한 모델이 두 가지 일을 어중간하게 합니다",
        detail:
          "업무 규칙을 담으려면 엔티티가 자기 상태를 보호해야 하고, 화면에 뿌리려면 평평하게 펼쳐진 데이터가 편합니다. 하나로 맞추려다 보면 양쪽 다 불편해집니다. Fowler가 지적한 \"a more complex model that does neither well\"이 이 상태입니다.",
      },
      {
        title: "조회 때문에 도메인 모델이 오염됩니다",
        detail:
          "화면에 고객 이름이 필요하다고 주문 엔티티에 고객 이름을 넣습니다. 업무상 필요 없는 필드가 쌓이고, 그것들이 쓰기 로직에도 영향을 줍니다.",
      },
      {
        title: "읽기 부하와 쓰기 부하가 같은 자원을 두고 경쟁합니다",
        detail:
          "대부분의 업무 시스템에서 조회가 변경보다 훨씬 많습니다. 무거운 집계 쿼리가 돌면 주문 생성까지 느려집니다.",
      },
      {
        title: "변경 로직을 리팩터링할 수 없습니다",
        detail:
          "테이블 구조를 바꾸고 싶은데, 그 테이블을 직접 읽는 조회 쿼리가 열 군데에 흩어져 있습니다. 도메인을 정리하려면 조회까지 전부 손봐야 합니다.",
      },
    ],
    resolution:
      "쓰기와 읽기에 서로 다른 모델을 씁니다. 쓰기 쪽은 업무 규칙을 담는 도메인 모델로, 읽기 쪽은 화면이 필요한 모양 그대로의 모델로 만듭니다. 그러면 각자가 자기 일에만 최적화됩니다 — 쓰기 모델은 불변식을 지키는 데 집중하고, 읽기 모델은 한 번의 조회로 화면을 채우는 데 집중합니다. 다만 Fowler는 이 패턴에 대해 분명한 경고를 남겼습니다 — \"Despite these benefits, you should be very cautious about using CQRS\"이고, 많은 정보 시스템은 읽는 방식과 같은 방식으로 갱신되는 모델에 잘 맞으며 그런 시스템에 CQRS를 더하면 상당한 복잡도가 추가된다고 했습니다.",
  },

  components: [
    {
      name: "명령 (Command)",
      role:
        "상태를 바꾸려는 의도를 나타냅니다. 결과 데이터를 돌려주지 않는 것이 원칙입니다.",
      notResponsibleFor: ["조회 결과 반환"],
      connects: "명령 처리기가 받아 도메인 모델을 통해 처리합니다.",
      inOms: "PlaceOrder, CancelOrder, ChangeShippingAddress.",
    },
    {
      name: "쓰기 모델 (Command Model)",
      role:
        "업무 규칙과 불변식을 지킵니다. 조회 편의는 고려하지 않습니다.",
      notResponsibleFor: [
        "화면이 필요한 형태로 데이터 제공",
        "집계와 통계",
      ],
      connects: "명령을 받아 상태를 바꾸고 저장합니다.",
      inOms: "Order 엔티티 — 취소 가능 여부, 상태 전이 규칙, 금액 계산.",
    },
    {
      name: "질의 (Query)",
      role:
        "데이터를 요청합니다. 상태를 바꾸지 않습니다.",
      notResponsibleFor: ["상태 변경"],
      connects: "읽기 모델을 직접 조회합니다. 도메인 모델을 거치지 않습니다.",
      inOms: "OrderListQuery(고객ID, 기간, 상태).",
    },
    {
      name: "읽기 모델 (Query Model / View)",
      role:
        "화면이나 API 응답이 필요한 모양 그대로의 데이터입니다. 업무 규칙을 담지 않습니다.",
      notResponsibleFor: ["상태 변경", "불변식 보장"],
      connects:
        "쓰기 쪽의 변경을 반영해 갱신됩니다. 갱신 방식이 이 패턴의 설계 핵심입니다.",
      inOms:
        "OrderListView — 주문 번호, 고객 이름, 상품 요약, 결제·배송 상태가 한 줄에 다 들어 있습니다.",
    },
    {
      name: "동기화 수단",
      role:
        "쓰기 쪽 변경을 읽기 모델에 반영합니다. 여기서 선택지가 갈립니다.",
      notResponsibleFor: [],
      connects:
        "같은 트랜잭션 안에서 함께 갱신할 수도 있고(즉시 일관), 이벤트로 나중에 갱신할 수도 있습니다(최종 일관). 선택에 따라 복잡도가 크게 달라집니다.",
      inOms: "같은 트랜잭션의 뷰 갱신, 또는 주문 이벤트 구독.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 4,
    nodes: [
      {
        id: "cmd-api",
        label: "명령 API",
        sublabel: "POST /orders",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "상태를 바꾸는 요청입니다. 응답으로 데이터를 돌려주지 않고 식별자나 접수 결과만 줍니다.",
      },
      {
        id: "qry-api",
        label: "조회 API",
        sublabel: "GET /orders",
        kind: "inbound",
        col: 0,
        row: 2,
        detail:
          "데이터를 읽는 요청입니다. 도메인 모델을 거치지 않고 읽기 모델을 직접 조회합니다.",
      },
      {
        id: "handler",
        label: "명령 처리기",
        sublabel: "규칙 적용",
        kind: "core",
        col: 1,
        row: 0,
        detail:
          "도메인 모델을 불러와 명령을 적용하고 저장합니다. 결과 데이터를 만들지 않습니다.",
      },
      {
        id: "domain",
        label: "주문 도메인 모델",
        sublabel: "쓰기 모델",
        kind: "domain",
        col: 2,
        row: 0,
        detail:
          "취소 가능 여부, 상태 전이, 금액 계산 같은 업무 규칙을 담습니다. 화면이 무엇을 필요로 하는지 전혀 모릅니다 — 그것이 이 모델이 단순하게 유지되는 이유입니다.",
      },
      {
        id: "wdb",
        label: "쓰기 저장소",
        sublabel: "정규화된 테이블",
        kind: "store",
        col: 3,
        row: 0,
        detail:
          "도메인 모델에 맞춘 구조입니다. 중복이 없고 일관성을 지키기 좋지만, 화면에 뿌리려면 여러 번 조인해야 합니다.",
      },
      {
        id: "sync",
        label: "동기화",
        sublabel: "같은 트랜잭션 또는 이벤트",
        kind: "core",
        col: 2,
        row: 1,
        detail:
          "이 선택이 CQRS 도입 비용의 대부분을 결정합니다. 같은 트랜잭션에서 함께 갱신하면 데이터가 항상 맞지만 쓰기가 느려지고, 이벤트로 나중에 갱신하면 쓰기가 가벼워지는 대신 '방금 바꿨는데 목록에 안 보이는' 구간이 생깁니다.",
      },
      {
        id: "readmodel",
        label: "주문 목록 뷰",
        sublabel: "읽기 모델",
        kind: "domain",
        col: 2,
        row: 2,
        detail:
          "화면이 필요한 모양 그대로입니다. 고객 이름과 상품 요약이 이미 들어 있어 조인이 없습니다. 업무 규칙은 전혀 담지 않습니다 — 그냥 데이터입니다.",
      },
      {
        id: "rdb",
        label: "읽기 저장소",
        sublabel: "같은 DB여도 됨",
        kind: "store",
        col: 3,
        row: 2,
        detail:
          "같은 데이터베이스의 다른 테이블일 수도 있고, 별도 DB나 검색 엔진일 수도 있습니다. CQRS가 요구하는 것은 모델의 분리이지 저장소의 분리가 아닙니다 — 가장 흔한 오해가 이 지점입니다.",
      },
    ],
    groups: [
      {
        label: "쓰기 경로 — 규칙을 지킨다",
        fromCol: 1,
        toCol: 3,
        fromRow: 0,
        toRow: 0,
        tone: "domain",
      },
      {
        label: "읽기 경로 — 화면에 맞춘다",
        fromCol: 2,
        toCol: 3,
        fromRow: 2,
        toRow: 2,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "cmd-api", to: "handler", kind: "runtime" },
      { from: "handler", to: "domain", kind: "runtime" },
      { from: "domain", to: "wdb", kind: "runtime", label: "저장" },
      { from: "wdb", to: "sync", kind: "data", label: "변경 반영" },
      { from: "sync", to: "readmodel", kind: "data" },
      { from: "readmodel", to: "rdb", kind: "runtime" },
      { from: "qry-api", to: "readmodel", kind: "runtime", label: "직접 조회" },
    ],
    dependencyEdges: [
      { from: "handler", to: "domain", kind: "dependency" },
      { from: "qry-api", to: "readmodel", kind: "dependency", label: "도메인을 거치지 않음" },
    ],
    runtimeNote:
      "두 경로가 완전히 갈립니다. 쓰기는 명령 API → 처리기 → 도메인 모델 → 저장소로 가고, 읽기는 조회 API → 읽기 모델로 바로 갑니다. 읽기 경로에 도메인 모델이 없다는 점이 핵심입니다 — 목록 화면을 그리려고 주문 엔티티 300개를 메모리에 올릴 이유가 없기 때문입니다. 두 경로를 잇는 것은 가운데 동기화뿐이고, 그 방식이 이 패턴의 비용 대부분을 결정합니다.",
    dependencyNote:
      "조회 API가 도메인 모델에 의존하지 않는다는 점이 가장 중요합니다. 덕분에 도메인 모델을 리팩터링해도 조회가 깨지지 않고, 반대로 화면이 바뀌어 읽기 모델을 고쳐도 업무 규칙은 영향받지 않습니다. 보통의 구조에서는 이 둘이 같은 엔티티를 공유하기 때문에 한쪽을 건드리면 다른 쪽이 흔들립니다. 다만 대가가 있습니다 — 같은 개념이 두 곳에 표현되므로, 주문에 새 필드가 생기면 양쪽을 다 봐야 합니다. 이것은 중복이 아니라 의도적인 분리이지만, 유지할 것이 늘어나는 것은 사실입니다.",
    altText:
      "왼쪽 위에 명령 API, 왼쪽 아래에 조회 API가 있습니다. 명령 API는 명령 처리기와 주문 도메인 모델을 거쳐 쓰기 저장소로 갑니다. 조회 API는 바로 주문 목록 뷰(읽기 모델)로 가고 읽기 저장소를 씁니다. 두 경로 사이에는 동기화 요소만 있습니다.",
  },

  flow: [
    {
      id: "cq1",
      title: "명령이 들어옴",
      actor: "명령 API → 처리기",
      what: "주문 취소 명령을 받습니다.",
      data: "CancelOrder { orderId, reason }",
      codeLocation: "command/CancelOrderHandler.java",
      failure:
        "명령이 결과 데이터를 돌려주도록 만들면 분리가 흐려집니다. 취소 후 화면을 갱신해야 한다면, 명령은 성공만 알리고 화면이 조회를 다시 하는 편이 구조에 맞습니다. 다만 그러면 방금 바꾼 결과가 아직 반영되지 않았을 수 있어, 이 부분을 어떻게 다룰지 정해야 합니다.",
      highlight: "handler",
    },
    {
      id: "cq2",
      title: "도메인 모델이 규칙을 판단",
      actor: "주문 도메인 모델",
      what: "이 주문이 취소 가능한 상태인지 확인하고 상태를 바꿉니다.",
      data: "Order 엔티티의 상태 전이.",
      codeLocation: "domain/Order.java",
      failure:
        "읽기 모델을 보고 판단하면 안 됩니다. 읽기 모델은 최신이 아닐 수 있고, 업무 규칙에 필요한 정보가 빠져 있을 수도 있습니다. 판단은 반드시 쓰기 모델에서 해야 합니다 — 이 원칙이 깨지면 '목록에서는 취소 가능으로 보이는데 실제로는 안 되는' 모순이 생깁니다.",
      highlight: "domain",
    },
    {
      id: "cq3",
      title: "쓰기 저장소에 반영",
      actor: "저장소",
      what: "주문 상태를 CANCELLED로 저장합니다.",
      data: "orders 테이블 갱신.",
      codeLocation: "infrastructure/JpaOrderRepository.java",
      failure:
        "여기까지가 '진실'입니다. 읽기 모델이 무엇을 보여 주든 실제 상태는 이쪽입니다. 둘이 어긋났을 때 어느 쪽이 맞는지를 분명히 해 두지 않으면 운영 중 혼란이 큽니다.",
      highlight: "wdb",
    },
    {
      id: "cq4",
      title: "읽기 모델을 갱신",
      actor: "동기화",
      what: "주문 목록 뷰의 해당 행을 갱신합니다.",
      data: "order_list_view 테이블 갱신.",
      codeLocation: "readmodel/OrderListProjector.java",
      failure:
        "방식에 따라 실패의 성격이 다릅니다. 같은 트랜잭션이면 함께 롤백되므로 어긋나지 않지만 쓰기가 느려지고 읽기 모델이 늘수록 더 느려집니다. 이벤트 방식이면 쓰기는 가볍지만 갱신이 실패했을 때 읽기 모델이 영원히 뒤처질 수 있어, 복구 수단이 반드시 필요합니다.",
      highlight: "sync",
    },
    {
      id: "cq5",
      title: "조회는 읽기 모델만 봄",
      actor: "조회 API",
      what: "목록을 한 번의 단순 조회로 가져옵니다.",
      data: "order_list_view 조회 — 조인 없음.",
      codeLocation: "query/OrderListQueryService.java",
      failure:
        "읽기 모델이 아직 갱신되지 않았다면 옛 데이터가 보입니다. 사용자가 방금 취소한 주문이 목록에 '배송 준비 중'으로 남아 있으면 혼란스럽습니다. 이 구간을 사용자 경험으로 어떻게 다룰지가 CQRS 도입에서 가장 자주 과소평가되는 부분입니다.",
      highlight: "readmodel",
    },
  ],

  directory: {
    tree: [
      { path: "order/", depth: 0, kind: "dir" },
      { path: "command/", depth: 1, kind: "dir", note: "쓰기 경로" },
      { path: "PlaceOrderHandler.java", depth: 2, kind: "file" },
      { path: "CancelOrderHandler.java", depth: 2, kind: "file" },
      { path: "domain/", depth: 1, kind: "dir", note: "쓰기 모델" },
      { path: "Order.java", depth: 2, kind: "file" },
      { path: "OrderRepository.java", depth: 2, kind: "file" },
      { path: "query/", depth: 1, kind: "dir", note: "읽기 경로" },
      { path: "OrderListQueryService.java", depth: 2, kind: "file" },
      { path: "OrderListView.java", depth: 2, kind: "file", note: "읽기 모델" },
      { path: "readmodel/", depth: 1, kind: "dir", note: "동기화" },
      { path: "OrderListProjector.java", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "command/와 query/가 나뉜 이유",
        detail:
          "두 경로가 공유하는 코드가 없어야 분리가 성립합니다. 폴더가 나뉘어 있으면 조회 코드가 도메인 엔티티를 쓰려 할 때 import가 눈에 띕니다.",
      },
      {
        title: "OrderListView가 domain/ 밖에 있는 이유",
        detail:
          "읽기 모델은 도메인 모델이 아닙니다. 업무 규칙이 없고 메서드도 거의 없는, 화면 모양 그대로의 데이터입니다. domain/ 안에 두면 '이것도 도메인 개념인가' 하는 혼동이 생기고, 메서드를 붙이고 싶어집니다.",
      },
      {
        title: "readmodel/이 따로 있는 이유",
        detail:
          "동기화는 쓰기도 읽기도 아닌 제3의 책임입니다. 여기에 모아 두면 '읽기 모델이 언제 어떻게 갱신되는가'를 한곳에서 확인할 수 있습니다. 읽기 모델이 여러 개가 되면 이 폴더가 핵심이 됩니다.",
      },
      {
        title: "저장소를 나누지 않은 이유",
        detail:
          "쓰기 테이블과 읽기 테이블이 같은 데이터베이스에 있어도 CQRS입니다. 분리해야 하는 것은 모델이고, 저장소 분리는 성능이나 확장 요구가 생겼을 때의 별개 결정입니다. 처음부터 DB를 나누면 복잡도만 먼저 치르게 됩니다.",
      },
    ],
    alternatives:
      "읽기 모델을 갱신하는 방법이 세 갈래입니다. ① 같은 트랜잭션에서 함께 갱신 — 가장 단순하고 데이터가 항상 맞습니다. 읽기 모델이 하나이고 쓰기 부하가 크지 않다면 이것으로 충분하고, 최종 일관성 문제가 아예 없습니다. ② 도메인 이벤트를 구독해 갱신 — 쓰기가 가벼워지고 읽기 모델을 여러 개 둘 수 있지만, 갱신 지연과 실패 복구를 다뤄야 합니다. ③ 조회 시점에 만들기 — 읽기 모델을 미리 만들지 않고 조회할 때 전용 쿼리로 뽑습니다. 동기화가 아예 없어서 가장 싸고, '모델은 분리하되 데이터는 하나'인 형태입니다. 많은 경우 ③으로 시작해도 충분합니다. 그리고 저장소도 선택입니다 — 같은 DB의 다른 테이블, 별도 DB, 검색 엔진, 캐시 중 무엇이든 될 수 있고, 이것은 성능 요구가 정합니다. microservices.io는 서비스가 소유한 데이터의 도메인 이벤트를 구독해 읽기 전용 복제본을 최신으로 유지하는 방식을 설명하는데, 이는 ②에 해당합니다.",
    caveat:
      "폴더를 나눴다고 CQRS가 되는 것이 아닙니다. 네 가지를 확인하세요. ① 조회 코드가 도메인 엔티티를 쓰고 있지 않은가 — 쓰고 있다면 모델이 분리된 것이 아닙니다. ② 명령이 데이터를 돌려주고 있지 않은가 — 돌려주면 두 책임이 다시 섞입니다. ③ 쓰기 쪽이 판단을 위해 읽기 모델을 보고 있지 않은가 — 읽기 모델은 최신이 아닐 수 있어 위험합니다. ④ 읽기 모델에 메서드가 붙고 있지 않은가 — 붙기 시작하면 두 번째 도메인 모델이 됩니다. 그리고 가장 중요한 질문은 따로 있습니다 — 이 분리가 지금 필요한가. Fowler는 CQRS가 생산성을 크게 떨어뜨리고 유능한 팀에게도 정당화되지 않는 위험을 더한 사례를 보았다고 적었습니다.",
  },

  code: {
    intro:
      "두 경로가 어떻게 갈라지는지를 봅니다. ① 쓰기 — 도메인 모델이 규칙을 판단하고 저장합니다. ② 읽기 — 도메인을 거치지 않고 화면 모양 그대로 조회합니다. 그리고 가장 중요한 선택인 동기화 방식을 두 가지로 보여 줍니다. 저장소는 같은 데이터베이스를 쓴다고 가정합니다 — CQRS에 DB 분리가 필요하지 않다는 점을 코드로 보이기 위해서입니다.",

    howToRun:
      "메모리 저장소로 돌아갑니다. 동기화 지연을 체감하려면 이벤트 방식 프로젝터에 의도적으로 지연을 넣고, 취소 직후 목록을 조회해 보세요 — 옛 상태가 보이는 구간이 그대로 재현됩니다.",
    omitted: [
      "읽기 모델 재구축 — 실무에서는 전체를 다시 만드는 수단이 반드시 필요합니다",
      "동시 갱신 처리",
      "읽기 모델 갱신 실패 시의 재시도와 경보",
      "인증·인가",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상 (jakarta.* 네임스페이스)",
        files: [
      {
        path: "order/command/CancelOrderHandler.java + order/domain/Order.java",
        lang: "java",
        does:
          "취소 명령을 받아 도메인 모델이 규칙을 판단하고 상태를 바꿉니다.",
        connects:
          "OrderRepository로 쓰기 모델을 불러오고 저장합니다. 읽기 모델을 모릅니다.",
        principle:
          "세 가지를 보세요. ① 처리기가 데이터를 돌려주지 않습니다 — void입니다. 취소 후 화면을 갱신해야 하면 조회를 다시 합니다. ② 도메인 모델이 판단을 독점합니다. `canBeCancelled()`가 Order 안에 있고, 처리기는 그 결과를 쓸 뿐입니다. ③ 도메인 모델에 화면용 필드가 없습니다 — 고객 이름도 상품 이름도 없습니다. 필요한 것은 상태 전이 규칙뿐이고, 그래서 이 클래스가 작게 유지됩니다. 이것이 Fowler가 말한 '두 가지를 다 어중간하게 하는 모델'을 피하는 방법입니다.",
        production:
          "동시에 같은 주문에 명령이 들어오면 둘 다 성공해 버릴 수 있습니다. 낙관적 잠금(버전 필드)이 필요합니다. 그리고 상태 전이 규칙이 늘어나면 상태 기계로 분리하는 편이 읽기 쉽습니다.",
        highlightLines: [15, 16, 17, 18, 39, 40, 41],
        highlightNote:
          "취소해도 되는지를 읽기 모델이 아니라 도메인 모델이 판단하는 부분입니다.",
        code: `package com.example.oms.order.command;

import com.example.oms.order.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CancelOrderHandler {
    private final OrderRepository orders;

    @Transactional
    public void handle(CancelOrder command) {
        Order order = orders.findById(command.orderId());

        // 판단은 도메인 모델이 한다.
        // 읽기 모델을 보고 판단하면 안 된다 —
        // 최신이 아닐 수 있고, 규칙에 필요한 정보가 빠져 있다.
        order.cancel(command.reason());

        orders.save(order);
        // 데이터를 돌려주지 않는다.
        // 화면 갱신이 필요하면 조회를 다시 한다.
    }
}

// ── order/domain/Order.java ───────────────────────────────

package com.example.oms.order.domain;

public class Order {
    private final OrderId id;
    private OrderStatus status;
    private final Money totalAmount;
    private final List<OrderLine> lines;
    private CancellationReason cancellationReason;

    // 주목: 고객 이름도, 상품 이름도, 몰 이름도 없다.
    // 화면에 필요하다는 이유로 넣기 시작하면
    // 쓰기 모델이 조회 요구에 끌려다니게 된다.

    public void cancel(String reason) {
        if (!canBeCancelled()) {
            throw new OrderCannotBeCancelledException(id, status);
        }
        this.status = OrderStatus.CANCELLED;
        this.cancellationReason = CancellationReason.of(reason);
    }

    private boolean canBeCancelled() {
        return status == OrderStatus.RECEIVED
                || status == OrderStatus.PAID;
        // 배송이 시작되면 취소할 수 없다 — 업무 규칙.
    }
}`,
      },
      {
        path: "order/query/OrderListQueryService.java + order/readmodel/OrderListProjector.java",
        lang: "java",
        does:
          "읽기 모델을 조회하고, 쓰기 변경을 읽기 모델에 반영합니다.",
        connects:
          "조회는 도메인을 거치지 않습니다. 프로젝터는 도메인 이벤트를 구독합니다.",
        principle:
          "조회 서비스에 도메인 import가 하나도 없다는 점이 핵심입니다 — Order 엔티티를 전혀 모르고, 뷰 테이블을 그대로 읽습니다. 그래서 목록 300건을 그리려고 엔티티 300개를 메모리에 올리지 않고, 조인도 없습니다. 프로젝터 쪽에서는 두 가지 방식을 나란히 보여 줍니다. 같은 트랜잭션 방식은 데이터가 항상 맞는 대신 쓰기 경로에 비용을 더하고, 이벤트 방식은 쓰기가 가벼운 대신 지연과 실패 복구를 다뤄야 합니다. 어느 쪽이 맞는지는 '사용자가 방금 바꾼 것이 즉시 보여야 하는가'가 정합니다.",
        production:
          "이벤트 방식에서는 읽기 모델을 처음부터 다시 만드는 수단이 반드시 필요합니다. 프로젝터에 버그가 있었거나 새 읽기 모델을 추가할 때 쓰기 저장소로부터 전체를 재구축할 수 있어야 하고, 이 수단이 없으면 작은 버그가 영구적인 데이터 불일치가 됩니다.",
        highlightLines: [9, 10, 11, 12, 35, 36, 37, 38],
        highlightNote:
          "조회 쪽이 도메인 모델을 거치지 않고 뷰 테이블을 바로 읽는 부분과, 읽기 모델을 갱신하는 두 방식 중 첫 번째입니다.",
        code: `package com.example.oms.order.query;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class OrderListQueryService {
    // 도메인 import 가 하나도 없다.
    // Order 엔티티를 모르고, 뷰 테이블을 그대로 읽는다.
    // 목록 300건에 엔티티 300개를 메모리에 올리지 않는다.
    private final JdbcTemplate jdbc;

    public List<OrderListView> search(OrderListCriteria criteria) {
        return jdbc.query("""
                SELECT order_id, order_number, customer_name,
                       product_summary, payment_status, shipping_status,
                       mall_name, total_amount, placed_at
                FROM   order_list_view
                WHERE  customer_id = ?
                  AND  placed_at BETWEEN ? AND ?
                ORDER  BY placed_at DESC
                LIMIT  ? OFFSET ?
                """,
                OrderListView.ROW_MAPPER,
                criteria.customerId(), criteria.from(), criteria.to(),
                criteria.size(), criteria.offset());
        // 조인이 없다. 필요한 값이 이미 한 행에 모여 있다.
    }
}

// ── order/readmodel/OrderListProjector.java ───────────────

package com.example.oms.order.readmodel;

/**
 * 방식 A — 같은 트랜잭션에서 함께 갱신.
 * 데이터가 항상 맞는다. 최종 일관성 문제가 없다.
 * 대신 쓰기 경로가 느려지고, 읽기 모델이 늘수록 더 느려진다.
 * 읽기 모델이 하나라면 대개 이것으로 충분하다.
 */
@Component
class SynchronousOrderListProjector {
    private final JdbcTemplate jdbc;

    void onOrderCancelled(OrderId orderId) {
        jdbc.update(
                "UPDATE order_list_view SET payment_status = '취소됨' WHERE order_id = ?",
                orderId.value());
    }
}

/**
 * 방식 B — 이벤트를 구독해 갱신.
 * 쓰기가 가볍고 읽기 모델을 여러 개 둘 수 있다.
 * 대신 "방금 취소했는데 목록에 아직 안 보이는" 구간이 생기고,
 * 갱신이 실패하면 읽기 모델이 영원히 뒤처질 수 있다.
 */
@Component
class EventDrivenOrderListProjector {
    private final JdbcTemplate jdbc;

    void handle(OrderCancelled event, String deliveryId) {
        // 같은 이벤트가 두 번 올 수 있다.
        // UPDATE 는 멱등하므로 이 경우는 안전하지만,
        // 집계를 증가시키는 투영이라면 중복 검사가 필요하다.
        jdbc.update("""
                UPDATE order_list_view
                SET    payment_status = '취소됨', updated_at = ?
                WHERE  order_id = ? AND updated_at < ?
                """,
                event.occurredAt(), event.orderId(), event.occurredAt());
        // updated_at 비교로 순서가 뒤바뀐 이벤트를 무시한다.
    }
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript / Express",
        stack: "Node.js 20+ · Express 5 (expressjs.com 기준 5.3.0, 2026-12-08 확인)",
        files: [
      {
        path: "order/command/cancelOrder.js",
        lang: "javascript",
        does:
          "취소 명령을 처리합니다. 쓰기 모델만 씁니다.",
        connects:
          "orderRepository와 eventBus를 주입받습니다. 읽기 모델을 모릅니다.",
        principle:
          "함수가 돌려주는 것이 데이터가 아니라 '성공했다'는 사실뿐이라는 점을 보세요. 그리고 이벤트 발행이 저장과 같은 트랜잭션 안에 있다는 점도 중요합니다 — 이것이 없으면 취소는 됐는데 읽기 모델이 영원히 갱신되지 않는 상태가 생깁니다. 이벤트 기반 투영을 쓴다면 아웃박스가 사실상 필수입니다.",
        production:
          "동시 취소 요청에 대한 낙관적 잠금이 필요합니다. 그리고 이미 취소된 주문에 대한 취소 요청을 오류로 다룰지 성공으로 다룰지 정해야 합니다 — 멱등성 관점에서는 성공으로 다루는 편이 다루기 쉽습니다.",
        highlightLines: [14, 15, 16, 17],
        highlightNote:
          "상태 변경과 이벤트 기록을 같은 트랜잭션에 묶는 부분입니다.",
        code: `'use strict';

function createCancelOrderHandler({ orderRepository, outbox, db }) {
  async function handle({ orderId, reason }) {
    await db.transaction(async (tx) => {
      const order = await orderRepository.findById(tx, orderId);

      // 판단은 쓰기 모델이 한다.
      if (!canBeCancelled(order.status)) {
        throw Object.assign(new Error('ORDER_CANNOT_BE_CANCELLED'), {
          status: order.status,
        });
      }

      await orderRepository.updateStatus(tx, orderId, 'CANCELLED', reason);

      // 저장과 같은 트랜잭션에서 이벤트를 남긴다.
      // 이게 없으면 취소는 됐는데
      // 읽기 모델이 영원히 갱신되지 않을 수 있다.
      await outbox.append(tx, {
        type: 'order.cancelled',
        payload: { orderId, occurredAt: new Date().toISOString() },
      });
    });

    // 데이터를 돌려주지 않는다.
  }

  return { handle };
}

function canBeCancelled(status) {
  return status === 'RECEIVED' || status === 'PAID';
}

module.exports = { createCancelOrderHandler };`,
      },
      {
        path: "order/query/orderListQuery.js",
        lang: "javascript",
        does:
          "읽기 모델을 조회합니다. 세 번째 방식(조회 시점 생성)도 함께 보여 줍니다.",
        connects:
          "읽기 저장소만 씁니다. 도메인 코드를 import하지 않습니다.",
        principle:
          "두 함수를 비교해 보세요. `searchFromView`는 미리 만들어 둔 뷰를 읽고, `searchByQuery`는 조회 시점에 조인으로 뽑습니다. 후자도 CQRS입니다 — 모델이 분리되어 있기 때문입니다. 도메인 엔티티를 쓰지 않고, 화면에 맞춘 전용 쿼리로 화면 모양 그대로의 결과를 만듭니다. 동기화가 아예 없으므로 지연도 없고 복구 수단도 필요 없습니다. 많은 프로젝트가 여기서 시작해도 충분하고, 조회 성능이 실제로 부족해질 때 비로소 뷰를 미리 만드는 쪽으로 옮기면 됩니다. Fowler의 경고를 생각하면 이 순서가 안전합니다.",
        production:
          "조회 시점 생성 방식은 쓰기 테이블을 읽으므로, 테이블 구조를 바꿀 때 이 쿼리도 함께 봐야 합니다. 그 결합을 줄이려면 뷰를 미리 만드는 쪽으로 가야 하고, 그것이 두 방식의 실질적인 차이입니다.",
        highlightLines: [23, 24, 25, 26, 27],
        highlightNote:
          "조회 전용 SQL입니다. 명령 쪽 모델을 거치지 않습니다.",
        code: `'use strict';

function createOrderListQuery({ readDb }) {
  // ── 방식 1: 미리 만들어 둔 뷰를 읽는다 ──────────────────
  async function searchFromView({ customerId, from, to, size, offset }) {
    return readDb.query(
      \`SELECT order_id, order_number, customer_name, product_summary,
              payment_status, shipping_status, mall_name, total_amount, placed_at
       FROM   order_list_view
       WHERE  customer_id = $1 AND placed_at BETWEEN $2 AND $3
       ORDER  BY placed_at DESC LIMIT $4 OFFSET $5\`,
      [customerId, from, to, size, offset],
    );
  }

  // ── 방식 2: 조회 시점에 전용 쿼리로 만든다 ──────────────
  async function searchByQuery({ customerId, from, to, size, offset }) {
    return readDb.query(
      \`SELECT o.id AS order_id, o.order_number, c.name AS customer_name,
              STRING_AGG(p.name, ', ') AS product_summary,
              o.payment_status, s.status AS shipping_status, m.name AS mall_name,
              o.total_amount, o.placed_at
       FROM   orders o
       JOIN   customers c ON c.id = o.customer_id
       JOIN   order_lines ol ON ol.order_id = o.id
       JOIN   products p ON p.id = ol.product_id
       LEFT   JOIN shipments s ON s.order_id = o.id
       JOIN   malls m ON m.code = o.mall_code
       WHERE  o.customer_id = $1 AND o.placed_at BETWEEN $2 AND $3
       GROUP  BY o.id, c.name, s.status, m.name
       ORDER  BY o.placed_at DESC LIMIT $4 OFFSET $5\`,
      [customerId, from, to, size, offset],
    );
    // 이것도 CQRS다. 모델이 분리되어 있다 —
    // 도메인 엔티티를 쓰지 않고 화면 모양 그대로 만든다.
    // 동기화가 없어 지연도 복구 수단도 필요 없다.
    // 많은 경우 여기서 시작해도 충분하다.
  }

  return { searchFromView, searchByQuery };
}

module.exports = { createOrderListQuery };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "new-screen",
      trigger:
        "CS팀이 '최근 7일 내 취소된 주문을 취소 사유별로 묶어 보는' 화면을 요청했습니다.",
      before:
        "주문 목록 뷰 하나가 있습니다.",
      impactPoint: "읽기 모델 추가. 쓰기 쪽은 건드리지 않습니다.",
      touched: [
        {
          path: "order/query/CancellationSummaryQuery.java (신규)",
          why: "새 조회를 추가합니다.",
        },
        {
          path: "order/readmodel/ (뷰를 미리 만든다면)",
          why: "새 뷰와 그 투영기를 추가합니다.",
        },
      ],
      untouched: [
        {
          path: "order/domain/Order.java",
          why: "조회 요구가 도메인 모델에 영향을 주지 않습니다. 이것이 CQRS의 가장 직접적인 이점입니다.",
        },
        {
          path: "order/command/",
          why: "쓰기 경로는 조회 모델을 모릅니다.",
        },
      ],
      caveat:
        "읽기 모델을 미리 만드는 방식이라면 추가 비용이 있습니다. ① 새 투영기를 만들어야 하고 ② 과거 데이터를 채워야 합니다 — 7일치가 아니라 전체를 재구축해야 할 수도 있습니다. ③ 그 재구축 수단이 없으면 새 화면은 '오늘부터의 데이터만' 보여 주게 됩니다. 그래서 읽기 모델을 미리 만들기로 했다면 재구축 수단을 처음부터 갖춰야 하고, 이것이 CQRS 도입 비용에서 자주 빠지는 항목입니다. 반면 조회 시점 생성 방식이라면 쿼리 하나를 추가하는 것으로 끝납니다 — 화면이 자주 추가되는 단계에서는 이쪽이 훨씬 유리합니다.",
      condition:
        "조회 코드가 도메인 엔티티를 쓰지 않고 있을 것. 쓰고 있었다면 새 화면 요구가 엔티티에 필드를 추가하게 만듭니다.",
      versus:
        "모델이 하나였다면 주문 엔티티에 취소 사유 분류 같은 필드를 붙이거나, 도메인을 우회하는 쿼리를 또 하나 만들었을 것입니다.",
    },
    {
      id: "read-load",
      trigger:
        "조회 부하가 커져 주문 생성까지 느려졌습니다.",
      before:
        "쓰기 테이블과 읽기 뷰가 같은 데이터베이스에 있습니다.",
      impactPoint: "저장소 분리 — 모델 분리와 별개의 결정입니다.",
      touched: [
        {
          path: "읽기 저장소 설정",
          why: "읽기 뷰를 복제본이나 별도 저장소로 옮깁니다.",
        },
        {
          path: "order/readmodel/",
          why: "동기화를 이벤트 방식으로 바꿔야 할 수 있습니다.",
        },
      ],
      untouched: [
        {
          path: "order/query/ 조회 코드",
          why: "조회 인터페이스가 그대로라면 저장소가 어디인지는 숨겨집니다.",
        },
        {
          path: "order/domain/, order/command/",
          why: "쓰기 경로는 영향이 없습니다.",
        },
      ],
      caveat:
        "이 변경이 CQRS에서 가장 큰 분기점입니다. 저장소를 나누는 순간 같은 트랜잭션 갱신이 불가능해지고, 반드시 최종 일관성을 받아들여야 합니다. 그러면 ① 사용자가 방금 바꾼 것이 목록에 바로 안 보이는 구간이 생기고 ② 동기화 실패 시 읽기 모델이 뒤처지는 것을 감지하고 복구해야 하며 ③ 두 저장소를 모두 운영해야 합니다. 중요한 것은 이것이 CQRS 자체의 요구가 아니라는 점입니다 — 모델 분리는 같은 DB에서도 성립합니다. 저장소 분리는 읽기 부하가 실제로 문제가 됐을 때의 별개 결정이고, 그 순서를 지키면 복잡도를 필요한 만큼만 치를 수 있습니다.",
      condition:
        "최종 일관성을 사용자 경험과 업무가 받아들일 수 있을 것.",
      versus:
        "모델이 분리되어 있지 않았다면 저장소를 나누는 것 자체가 불가능합니다. 조회 코드가 도메인 엔티티에 묶여 있기 때문입니다. CQRS는 이 선택지를 열어 두는 역할을 합니다.",
    },
    {
      id: "stale-view",
      trigger:
        "사용자가 주문을 취소했는데 목록에 몇 초간 '배송 준비 중'으로 남아 있어 문의가 들어옵니다.",
      before:
        "이벤트 기반으로 읽기 모델을 갱신합니다.",
      impactPoint: "사용자 경험 설계 — 기술만으로 해결되지 않습니다.",
      touched: [
        {
          path: "프론트엔드 동작",
          why: "취소 직후 화면을 낙관적으로 갱신하거나, 갱신 완료를 기다립니다.",
        },
        {
          path: "order/readmodel/",
          why: "중요한 화면만 같은 트랜잭션 갱신으로 바꿀 수 있습니다.",
        },
      ],
      untouched: [
        {
          path: "order/domain/",
          why: "업무 규칙과 무관한 문제입니다.",
        },
      ],
      caveat:
        "이 문제를 '동기화를 더 빠르게' 로 풀려는 시도가 흔한데, 지연을 줄일 수는 있어도 없앨 수는 없습니다. 실무적인 선택지는 셋입니다. ① 중요한 화면만 같은 트랜잭션으로 갱신 — 모든 읽기 모델이 같은 수준의 신선도를 필요로 하지 않습니다. 주문 목록은 즉시 반영이 필요하지만 월간 통계는 몇 분 늦어도 됩니다. ② 사용자가 방금 한 행동의 결과를 화면에서 낙관적으로 먼저 반영 — 서버가 성공을 알렸으니 화면도 바꾸고, 다음 조회 때 실제 데이터로 맞춥니다. ③ 명령 응답에 '언제쯤 반영되는지'를 담고 화면이 그만큼 기다리기. 어느 쪽이든 프론트엔드와 함께 결정해야 하고, 그래서 CQRS는 백엔드만의 선택이 아닙니다.",
      condition:
        "어느 화면이 어느 정도의 신선도를 필요로 하는지 업무와 합의되어 있을 것.",
      versus:
        "같은 트랜잭션 갱신이었다면 이 문제가 아예 없습니다. 그래서 읽기 모델이 하나이고 쓰기 부하가 크지 않다면 그 방식이 더 나은 선택입니다.",
    },
  ],

  pros: [
    {
      claim: "쓰기 모델이 업무 규칙에만 집중할 수 있습니다",
      because:
        "화면이 무엇을 필요로 하는지 모르므로, 조회 편의를 위한 필드나 관계가 섞이지 않습니다. 도메인 모델이 작고 명확하게 유지되고, 그만큼 규칙을 읽고 바꾸기 쉬워집니다. Fowler가 지적한 '두 가지를 다 어중간하게 하는 모델'을 피하는 것이 이 패턴의 본래 목적입니다.",
      unless:
        "도메인이 단순해서 애초에 모델이 복잡해지지 않는다면 얻을 것이 없습니다.",
    },
    {
      claim: "조회가 화면 모양에 맞춰 단순해집니다",
      because:
        "읽기 모델이 필요한 데이터를 이미 담고 있으므로 조인과 변환이 사라집니다. 목록 300건을 그리려고 엔티티 300개를 메모리에 올리지 않아도 되고, 화면이 바뀌면 읽기 모델만 고치면 됩니다.",
      unless:
        "읽기 모델을 미리 만든다면 동기화와 재구축 비용이 추가됩니다.",
    },
    {
      claim: "읽기와 쓰기를 따로 확장할 수 있습니다",
      because:
        "모델이 분리되어 있으면 읽기 쪽만 복제본이나 다른 저장소로 옮기는 선택지가 생깁니다. 조회가 변경보다 훨씬 많은 시스템에서 유용합니다.",
      unless:
        "저장소를 나누는 순간 최종 일관성을 받아들여야 합니다. 그리고 그 결정은 CQRS와 별개입니다.",
    },
    {
      claim: "화면 요구가 도메인을 흔들지 않습니다",
      because:
        "새 화면이 필요하면 읽기 모델을 추가합니다. 도메인 엔티티에 필드를 붙이거나 관계를 늘리지 않아도 됩니다. 화면 요구가 자주 바뀌는 제품에서 체감이 큽니다.",
      unless:
        "읽기 모델이 늘어날수록 관리할 것도 늘어납니다. 특히 미리 만드는 방식이라면 투영기 수만큼 복잡도가 커집니다.",
    },
  ],

  cons: [
    {
      claim: "같은 개념을 두 곳에 유지해야 합니다",
      because:
        "주문에 새 속성이 생기면 쓰기 모델과 읽기 모델을 모두 봐야 합니다. 의도적인 분리이지만 유지 비용인 것은 사실이고, 변경이 잦은 초기 단계에서 특히 부담입니다.",
      unless:
        "조회 시점 생성 방식이라면 읽기 모델이 쿼리뿐이라 부담이 작습니다.",
    },
    {
      claim: "최종 일관성을 다뤄야 할 수 있습니다",
      because:
        "이벤트로 읽기 모델을 갱신하면 '방금 바꿨는데 안 보이는' 구간이 생깁니다. 이것은 기술로 없앨 수 없고 사용자 경험으로 설계해야 하며, 프론트엔드와 함께 결정해야 합니다.",
      unless:
        "같은 트랜잭션에서 갱신하거나 조회 시점에 만들면 이 문제가 아예 없습니다. 그래서 동기화 방식의 선택이 중요합니다.",
    },
    {
      claim: "읽기 모델을 재구축할 수단이 반드시 필요합니다",
      because:
        "투영기에 버그가 있었거나 새 읽기 모델을 추가하면, 쓰기 저장소로부터 전체를 다시 만들어야 합니다. 이 수단이 없으면 작은 버그가 영구적인 데이터 불일치가 되고, 새 화면은 '오늘부터의 데이터만' 보여 주게 됩니다.",
      unless:
        "조회 시점 생성 방식이라면 재구축이라는 개념 자체가 없습니다.",
    },
    {
      claim: "팀 전체의 사고방식이 바뀌어야 합니다",
      because:
        "Fowler는 CQRS가 관련된 모두에게 상당한 정신적 도약이라고 표현하며, 그 도약이 가치 있을 만큼 이득이 분명하지 않으면 시도하지 말라고 했습니다. '저장한 것을 그대로 읽는다'는 익숙한 전제가 깨지므로, 익숙하지 않은 사람에게는 모든 작업이 느려집니다.",
      unless:
        "시스템의 한 영역에만 적용하면 학습 범위가 좁아집니다. 실제로 그렇게 쓰는 것이 권장됩니다.",
    },
    {
      claim: "잘못 쓰면 생산성을 크게 떨어뜨립니다",
      because:
        "Fowler는 CQRS가 생산성을 크게 떨어뜨리고 유능한 팀에게도 정당화되지 않는 위험을 더한 사례를 직접 보았다고 적었고, 이 패턴을 잘 쓰기 어려우며 중요한 부분을 잘라 낼 수 있다고 경고했습니다. 많은 정보 시스템은 읽는 방식과 같은 방식으로 갱신하는 모델에 잘 맞는다는 것이 그 이유입니다.",
      unless:
        "그 복잡도가 실제 문제를 해결하고 있다면 정당합니다. 판단 기준은 '지금 한 모델로 두 일을 하느라 겪는 고통이 있는가'입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "쓰기의 업무 규칙이 복잡하고 읽기 요구가 그것과 전혀 다를 때",
        why: "Fowler가 든 조건이 바로 이것입니다 — 복잡한 도메인에서 하나의 개념 모델로 명령과 질의를 모두 감당하면 양쪽 다 잘 못하는 복잡한 모델이 됩니다.",
      },
      {
        case: "조회 패턴이 다양하고 자주 바뀔 때",
        why: "화면마다 다른 모양이 필요하고 요구가 계속 추가된다면, 읽기 모델을 따로 두는 쪽이 도메인을 지켜 줍니다.",
      },
      {
        case: "읽기 부하가 쓰기보다 훨씬 클 때",
        why: "분리되어 있어야 읽기만 따로 확장할 수 있습니다. 다만 이것은 저장소 분리의 이유이고, 모델 분리가 그 전제를 만들어 줍니다.",
      },
      {
        case: "이벤트 소싱을 쓰고 있을 때",
        why: "이벤트 저장소는 '현재 상태'를 질의하기 어렵습니다. 조회를 위해 별도 읽기 모델이 사실상 필요해집니다.",
      },
    ],
    overkillWhen: [
      {
        case: "저장한 모양 그대로 읽으면 되는 영역",
        why: "Fowler의 표현대로 많은 정보 시스템은 읽는 방식과 같은 방식으로 갱신되는 모델에 잘 맞고, 그런 곳에 CQRS를 더하면 복잡도만 늘어납니다. 대부분의 CRUD 화면이 여기 해당합니다.",
      },
      {
        case: "도메인이 단순할 때",
        why: "모델이 복잡해지는 압력이 없으면 분리할 이유도 없습니다. 분리 자체가 목적이 되면 코드만 두 배가 됩니다.",
      },
      {
        case: "시스템 전체에 일괄 적용하려 할 때",
        why: "CQRS는 특정 영역에 적용하는 패턴입니다. 전체에 적용하면 단순한 영역까지 비용을 치릅니다.",
      },
      {
        case: "팀이 이 전환을 감당할 여력이 없을 때",
        why: "사고방식의 전환이 필요하고, 익숙하지 않으면 모든 작업이 느려집니다. Fowler의 경고가 가장 직접적으로 적용되는 상황입니다.",
      },
    ],
    teamNeeds:
      "① 명령과 질의의 구분에 대한 합의 — 명령이 데이터를 돌려주지 않는다는 규칙을 지킬 수 있어야 합니다. ② 동기화 방식의 선택 기준 — 어느 읽기 모델이 어느 정도의 신선도를 필요로 하는지. ③ 읽기 모델 재구축 수단 — 미리 만드는 방식이라면 필수입니다. ④ 프론트엔드와의 합의 — 최종 일관성을 쓴다면 화면 동작이 함께 바뀝니다. ⑤ 적용 범위에 대한 판단 — 어디에 쓰고 어디에 쓰지 않을지.",
    smallProjectCost:
      "작은 프로젝트에서 본격적인 CQRS는 거의 항상 과합니다. 다만 비용이 거의 없는 형태가 있습니다 — 조회 전용 쿼리를 도메인 모델과 분리해 두는 것. 목록 화면을 그릴 때 엔티티를 불러오지 않고 필요한 컬럼만 뽑는 전용 쿼리를 쓰고, 그것을 query/ 폴더에 모아 두면 됩니다. 이것만으로도 조회 요구가 도메인을 오염시키는 것을 막을 수 있고, 추가 저장소도 동기화도 필요 없습니다. 나중에 읽기 부하가 실제로 문제가 되면 그때 뷰를 미리 만드는 쪽으로 옮기면 되고, 경계가 이미 그어져 있어 전환이 어렵지 않습니다.",
  },

  misconceptions: [
    {
      claim: "CQRS는 데이터베이스를 두 개 쓰는 것이다.",
      verdict: "아니요",
      explanation:
        "분리되는 것은 모델입니다. Fowler의 정의도 \"you can use a different model to update information than the model you use to read information\"이고, 저장소에 대한 이야기가 아닙니다. 같은 데이터베이스의 같은 테이블을 쓰면서도 CQRS일 수 있습니다 — 쓰기는 도메인 엔티티로, 읽기는 화면에 맞춘 전용 쿼리로 하면 됩니다. 저장소를 나누는 것은 읽기 부하가 실제로 문제가 됐을 때의 별개 결정이고, 그 순간 최종 일관성이라는 큰 비용이 따라옵니다. 처음부터 DB를 나누면 복잡도만 먼저 치르게 됩니다.",
    },
    {
      claim: "CQRS를 쓰려면 이벤트 소싱이 필요하다.",
      verdict: "아니요",
      explanation:
        "Fowler는 \"While CQRS fits well with event-based programming models... it doesn't require an event-driven approach\"라고 분명히 적었습니다. 읽기 모델을 갱신하는 방법은 여러 가지이고, 가장 단순한 것은 쓰기와 같은 트랜잭션에서 함께 갱신하는 것입니다. 심지어 미리 만들지 않고 조회 시점에 전용 쿼리로 뽑아도 CQRS입니다. 반대 방향의 관계는 성립합니다 — 이벤트 소싱을 쓰면 이벤트 저장소에서 현재 상태를 질의하기 어려워서 CQRS가 사실상 필요해집니다. 두 패턴은 자주 함께 쓰이지만 한쪽이 다른 쪽을 요구하지 않습니다.",
    },
    {
      claim: "CQRS를 쓰면 데이터가 항상 늦게 반영된다.",
      verdict: "아니요",
      explanation:
        "최종 일관성은 CQRS의 필연이 아니라 동기화 방식의 결과입니다. 쓰기와 같은 트랜잭션에서 읽기 모델을 갱신하면 데이터가 항상 맞고 지연이 없습니다. 조회 시점에 만들면 지연이라는 개념 자체가 없습니다. 지연이 생기는 것은 이벤트로 나중에 갱신하기로 선택했을 때이고, 그 선택은 쓰기 성능이나 읽기 모델 수 때문에 내리는 것입니다. 그래서 '읽기 모델이 하나이고 쓰기 부하가 크지 않다면 같은 트랜잭션 갱신'이 합리적인 출발점입니다.",
    },
    {
      claim: "CQRS는 좋은 설계이므로 시스템 전체에 적용해야 한다.",
      verdict: "아니요",
      explanation:
        "Fowler는 이 패턴에 대해 매우 조심해야 한다고 경고하며, 많은 정보 시스템이 읽는 방식과 같은 방식으로 갱신되는 모델에 잘 맞고 그런 시스템에 CQRS를 더하면 상당한 복잡도가 추가된다고 했습니다. 그리고 생산성을 크게 떨어뜨린 사례를 직접 보았다고도 적었습니다. CQRS는 '쓰기 규칙이 복잡한데 읽기 요구가 전혀 다른' 특정 영역에 쓰는 패턴이고, 단순한 CRUD 화면까지 이렇게 만들면 코드만 두 배가 됩니다. 적용 범위를 정하는 것이 이 패턴을 쓰는 일의 절반입니다.",
    },
    {
      claim: "명령이 생성된 데이터를 돌려주면 안 된다는 건 지나친 규칙이다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "실무적으로 식별자 정도는 돌려주는 경우가 많고, 그것이 큰 문제를 일으키지는 않습니다. 문제가 되는 것은 명령이 '화면에 필요한 전체 데이터'를 돌려주기 시작할 때입니다. 그러면 명령 처리기가 조회 책임까지 지게 되고, 쓰기 모델이 화면 요구에 끌려다니게 됩니다. 결국 분리한 의미가 사라집니다. 기준은 '그 반환값이 쓰기 모델을 조회 요구에 묶고 있는가'이고, 식별자처럼 쓰기 과정에서 자연히 생기는 값은 괜찮습니다.",
    },
  ],

  related: [
    {
      slug: "event-sourcing",
      relation:
        "이벤트 소싱은 조회를 위해 CQRS를 사실상 필요로 합니다. 반대 방향의 필요는 없습니다.",
    },
    {
      slug: "event-driven",
      relation:
        "이벤트로 읽기 모델을 갱신하는 조합이 흔하지만 필수가 아닙니다.",
    },
    {
      slug: "hexagonal",
      relation:
        "쓰기는 도메인 중심 포트로, 읽기는 별도 조회 포트로 두는 구성이 자연스럽습니다.",
    },
    {
      slug: "bff",
      relation:
        "클라이언트마다 다른 응답 형태가 필요한 문제와 맞닿아 있습니다. 읽기 모델을 클라이언트별로 두는 선택이 가능합니다.",
    },
    {
      slug: "microservices",
      relation:
        "여러 서비스의 데이터를 합쳐 조회해야 할 때, 읽기 전용 복제본을 두는 방식으로 쓰입니다.",
    },
  ],

  takeaways: [
    "핵심은 한 문장입니다 — 정보를 갱신할 때 쓰는 모델과 읽을 때 쓰는 모델을 다르게 둘 수 있다는 것.",
    "이유는 하나의 모델로 둘 다 하려다 보면 양쪽 다 잘 못하는 복잡한 모델이 되기 때문입니다.",
    "데이터베이스를 나누는 것이 아니고, 이벤트 소싱이 필요하지도 않습니다. 둘 다 흔한 오해입니다.",
    "최종 일관성은 필연이 아니라 동기화 방식의 결과입니다. 같은 트랜잭션에서 갱신하면 지연이 없습니다.",
    "Fowler는 이 패턴에 매우 조심하라고 경고했습니다. 시스템의 특정 영역에만, 그 복잡도가 실제 문제를 풀 때만 씁니다.",
  ],

  quiz: [
    {
      question:
        "팀에서 'CQRS를 도입하자'며 읽기 전용 DB를 추가하고 모든 조회를 거기로 옮기자고 합니다. 무엇을 먼저 짚어야 합니까?",
      options: [
        "읽기 DB 제품을 무엇으로 할지 정해야 한다.",
        "CQRS는 모델의 분리이지 저장소의 분리가 아니다. 같은 DB에서 모델만 분리해도 되고, 저장소를 나누면 최종 일관성이라는 큰 비용이 따라온다.",
        "이벤트 소싱을 먼저 도입해야 한다.",
        "조회 API를 전부 없애야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "Fowler의 정의는 \"you can use a different model to update information than the model you use to read information\"이고, 저장소에 대한 언급이 아닙니다. 같은 데이터베이스에서 쓰기는 도메인 엔티티로, 읽기는 화면에 맞춘 전용 쿼리로 하는 것만으로도 CQRS의 핵심 이점(도메인이 조회 요구에 오염되지 않는 것)을 얻습니다. 저장소를 나누는 순간 같은 트랜잭션 갱신이 불가능해지고, 사용자가 방금 바꾼 것이 안 보이는 구간과 동기화 실패 복구와 두 저장소 운영이 한꺼번에 생깁니다. 그 비용은 읽기 부하가 실제로 문제가 됐을 때 치르면 됩니다. 이벤트 소싱(세 번째)도 필요 없습니다 — Fowler는 CQRS가 이벤트 기반 접근을 요구하지 않는다고 명시했습니다.",
      sectionAnchor: "overview",
      sectionLabel: "한눈에 이해하기",
    },
    {
      question:
        "주문 취소 처리기에서, 취소 가능 여부를 주문 목록 뷰(읽기 모델)를 조회해 판단하고 있습니다. 무엇이 문제입니까?",
      options: [
        "성능이 느려진다.",
        "읽기 모델은 최신이 아닐 수 있고 업무 규칙에 필요한 정보가 빠져 있을 수 있다. 판단은 반드시 쓰기 모델에서 해야 한다.",
        "읽기 모델을 조회하면 CQRS가 아니다.",
        "읽기 모델에 메서드를 추가하면 된다.",
      ],
      answerIndex: 1,
      explanation:
        "읽기 모델은 화면에 뿌리기 위한 데이터일 뿐이고, 이벤트 방식 동기화라면 몇 초 뒤처져 있을 수 있습니다. 그 상태로 '취소 가능'을 판단하면, 이미 배송이 시작된 주문을 취소해 버리는 일이 생깁니다. 그리고 읽기 모델에는 규칙 판단에 필요한 정보가 빠져 있을 가능성도 큽니다 — 화면에 안 보이는 값은 담지 않았을 테니까요. 쓰기 경로의 판단은 쓰기 모델에서만 해야 하고, 이 원칙이 깨지면 '목록에서는 취소 가능으로 보이는데 실제로는 안 되는' 모순이 양방향으로 생깁니다. 네 번째는 더 나쁜 방향입니다 — 읽기 모델에 메서드를 붙이면 두 번째 도메인 모델이 되어 규칙이 두 곳에 생깁니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "Fowler는 CQRS에 대해 \"you should be very cautious about using CQRS\"라고 썼습니다. 그가 든 이유에 가장 가까운 것은?",
      options: [
        "CQRS는 성능이 나쁘기 때문이다.",
        "많은 정보 시스템은 읽는 방식과 같은 방식으로 갱신되는 모델에 잘 맞고, 그런 시스템에 CQRS를 더하면 상당한 복잡도가 추가되기 때문이다.",
        "CQRS는 아직 검증되지 않은 패턴이기 때문이다.",
        "CQRS를 쓰면 데이터가 유실될 수 있기 때문이다.",
      ],
      answerIndex: 1,
      explanation:
        "Fowler의 경고는 복잡도에 관한 것입니다. 그는 많은 정보 시스템이 읽는 방식과 같은 방식으로 갱신되는 정보 기반이라는 개념에 잘 맞으며, 그런 시스템에 CQRS를 더하면 상당한 복잡도가 추가된다고 했습니다. 그리고 생산성을 크게 떨어뜨리고 유능한 팀에게도 정당화되지 않는 위험을 더한 사례를 직접 보았다고 덧붙였습니다. 즉 CQRS가 나쁜 패턴이어서가 아니라, 대부분의 영역에서는 그 분리가 해결하는 문제가 애초에 없기 때문입니다. 판단 기준은 '지금 한 모델로 두 일을 하느라 겪는 고통이 실제로 있는가'이고, 없다면 분리는 비용만 남깁니다.",
      sectionAnchor: "fit",
      sectionLabel: "언제 적합하고 언제 과한가",
    },
  ],

  sources: [
    {
      title: "CQRS",
      author: "Martin Fowler · 2011-07-14",
      url: "https://martinfowler.com/bliki/CQRS.html",
      helpsWith:
        "이 페이지의 정의와 경고 전부의 출처입니다. 패턴의 이름과 유래 \"CQRS stands for Command Query Responsibility Segregation. It's a pattern that I first heard described by Greg Young\", 핵심 정의 \"At its heart is the notion that you can use a different model to update information than the model you use to read information\", 근거 \"The rationale is that for many problems, particularly in more complicated domains, having the same conceptual model for commands and queries leads to a more complex model that does neither well\", 이벤트와의 관계 \"While CQRS fits well with event-based programming models... it doesn't require an event-driven approach\", 그리고 경고 \"Despite these benefits, you should be very cautious about using CQRS\"와 많은 정보 시스템이 읽는 방식과 같은 방식으로 갱신되는 모델에 잘 맞으므로 그런 시스템에 CQRS를 더하면 상당한 복잡도가 추가된다는 서술, 생산성을 크게 떨어뜨리고 유능한 팀에게도 정당화되지 않는 위험을 더한 사례를 보았다는 서술, 잘 쓰기 어려우며 중요한 부분을 잘라 낼 수 있다는 서술, 관련된 모두에게 상당한 정신적 도약이므로 이득이 그만한 가치가 있지 않으면 시도하지 말라는 서술을 인용했습니다. 확인 범위에 대한 단서: 이 글에는 Bertrand Meyer나 명령-질의 분리(CQS) 원칙에 대한 언급이 등장하지 않았습니다. CQRS의 이름이 그 원칙과 닮았다는 설명이 널리 퍼져 있지만, 이번 조사에서 그 연결을 원문으로 확인하지 못했으므로 이 페이지에서는 다루지 않았습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Pattern: Command Query Responsibility Segregation (CQRS)",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/cqrs.html",
      helpsWith:
        "읽기 모델을 이벤트로 갱신하는 방식의 근거입니다. 질의를 지원하도록 설계된 읽기 전용 복제본(뷰 데이터베이스)을 정의하고, 데이터를 소유한 서비스가 발행하는 도메인 이벤트를 구독해 그 복제본을 최신으로 유지한다는 설명을 참조했습니다. 또한 이 방식의 이점(비정규화된 여러 뷰를 확장성 있게 유지할 수 있다는 점, 명령과 질의 모델이 단순해진다는 점, 이벤트 소싱 구조에서 필요하다는 점)과 단점(복잡도 증가, 코드 중복 가능성, 복제 지연에 따른 최종 일관성)도 이 페이지의 장단점 서술에 반영했습니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "Pattern: Transactional outbox",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/transactional-outbox.html",
      helpsWith:
        "이벤트 기반 투영을 쓸 때 저장과 이벤트 발행을 원자적으로 처리해야 한다는 서술의 근거입니다. JavaScript 예제에서 취소 저장과 이벤트 기록을 같은 트랜잭션에 둔 이유입니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "Express 공식 홈페이지",
      author: "Express · OpenJS Foundation",
      url: "https://expressjs.com/",
      helpsWith:
        "JavaScript 예제가 기준으로 삼은 Express 버전(홈페이지 표기 5.3.0)을 확인했습니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
  ],
};
