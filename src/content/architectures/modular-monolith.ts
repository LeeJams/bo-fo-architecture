import type { Architecture } from "../types";

export const modularMonolith: Architecture = {
  slug: "modular-monolith",
  title: "모듈형 모놀리스",
  englishTitle: "Modular Monolith",
  domain: "backend",
  category: "system",
  difficulty: "core",
  concern: "deployment",
  readingMinutes: 15,

  oneLiner:
    "하나의 배포 단위를 유지하면서, 모듈마다 자기 데이터를 소유하고 공개 계약으로만 소통하게 만들어 마이크로서비스의 경계를 분산의 비용 없이 얻는 구성입니다.",
  solves:
    "모놀리스의 '2년 뒤에는 나눌 수 없게 된다'와 마이크로서비스의 '아직 감당할 수 없는 운영 비용' 사이에서, 둘 다 피할 수 있는 지점을 만듭니다.",
  coreIdea:
    "세 가지를 동시에 지킵니다. ① 배포는 하나 — 함수 호출, 하나의 트랜잭션, 하나의 파이프라인. ② 코드 경계는 강제 — 다른 모듈의 내부를 import하면 빌드가 깨짐. ③ 데이터도 모듈이 소유 — 다른 모듈의 테이블을 직접 읽지 않음. 세 번째가 평범한 모듈화와의 결정적인 차이이고, 가장 어려운 부분입니다.",
  classificationNote:
    "모듈형 모놀리스는 시스템 구성과 배포에 관한 선택이며, 모놀리스와 마이크로서비스 사이에 있습니다. Fowler의 표현으로 \"Monoliths and microservices are not a simple binary choice\"이고, 이것이 그 사이의 지점입니다. 코드 구성 방식인 모듈형 아키텍처와는 다른 축입니다 — 모듈형 아키텍처는 코드 경계까지, 모듈형 모놀리스는 거기에 데이터 소유와 배포 전략을 더합니다. 모듈 안을 레이어드로 짜든 수직 슬라이스로 짜든 그것은 또 다른 축의 선택입니다.",
  combinesWith: [
    {
      slug: "ddd",
      note: "모듈 경계를 바운디드 컨텍스트에 맞추는 것이 가장 흔하고 안정적인 조합입니다.",
    },
    {
      slug: "modular",
      note: "코드 경계 강제는 모듈형 아키텍처의 기법을 그대로 씁니다. 모듈형 모놀리스는 거기에 데이터 소유를 더한 것입니다.",
    },
    {
      slug: "event-driven",
      note: "모듈 간 결합을 줄이려 인프로세스 이벤트를 씁니다. 나중에 서비스로 나눌 때 이 지점이 그대로 메시지 브로커로 바뀝니다.",
    },
    {
      slug: "vertical-slice",
      note: "모듈 안을 기능 단위로 자르면 모듈 경계와 기능 경계가 맞물립니다.",
    },
    {
      slug: "hexagonal",
      note: "모듈이 자기 포트를 정의하면, 나중에 그 구현만 HTTP 클라이언트로 바꿔 서비스로 떼어낼 수 있습니다.",
    },
  ],

  why: {
    scenario:
      "OMS가 3년 운영되며 개발자가 다섯에서 열다섯으로 늘었습니다. 두 가지 문제가 동시에 생겼습니다. 하나는 배포입니다 — 정산 쪽 수정 하나를 내보내려면 전체 테스트 40분을 기다리고, 그 사이 주문 쪽 변경이 섞여 들어와 문제가 생기면 둘 중 무엇 때문인지 알 수 없습니다. 다른 하나는 경계입니다 — '정산을 서비스로 떼어내자'는 얘기가 나왔는데, 조사해 보니 정산 코드가 배송 엔티티를 import하는 곳이 17군데이고 네 영역을 가로지르는 조인 쿼리가 200개가 넘습니다. 떼어내기가 아니라 다시 쓰기입니다.",
    painPoints: [
      {
        title: "마이크로서비스는 아직 비쌉니다",
        detail:
          "Fowler가 든 전제 — \"Rapid provisioning\", \"Basic Monitoring\", \"Rapid application deployment\" — 를 아직 갖추지 못했습니다. 그 상태에서 네 서비스로 나누면 개발이 아니라 운영이 병목이 되고, Fowler의 표현대로 \"a high premium, one that can slow down your development considerably\"를 지불하게 됩니다.",
      },
      {
        title: "그렇다고 지금 상태를 유지하면 선택지가 사라집니다",
        detail:
          "경계가 없는 상태로 1년이 더 지나면 조인 쿼리와 교차 import가 더 쌓입니다. 나중에 나누겠다는 계획은 매년 더 비싸집니다.",
      },
      {
        title: "코드 경계만 그어도 데이터가 묶여 있습니다",
        detail:
          "import 규칙을 CI에 넣어도 SQL은 그것을 모릅니다. 조인 한 줄이면 남의 테이블을 읽을 수 있고, 그러면 그 테이블의 스키마는 사실상 공개 API가 됩니다. 소유자는 그 사실을 모른 채 컬럼을 바꾸고, 어느 날 다른 팀의 화면이 깨집니다.",
      },
      {
        title: "배포가 하나라 팀들이 서로를 기다립니다",
        detail:
          "Fowler가 복잡도의 원천으로 꼽은 \"dealing with large teams\"의 구체적인 모습입니다. 파이프라인이 하나면 그 속도가 모든 팀의 속도 상한이 됩니다.",
      },
    ],
    resolution:
      "모듈형 모놀리스는 세 가지 중 두 가지만 가져옵니다. 마이크로서비스에서 '모듈 경계'와 '데이터 소유'를 가져오고, '배포 분리'는 가져오지 않습니다. Fowler가 \"there is no reason, in theory, why a microservices should have stronger module boundaries than a monolith\"라고 한 것이 이 선택의 근거입니다. 경계는 프로세스를 나눠야만 얻어지는 것이 아니라 빌드와 규칙으로도 얻어집니다. 대신 배포를 나누지 않으므로 Fowler가 비용으로 꼽은 Distribution, Eventual Consistency, Operational Complexity를 지불하지 않습니다. 그리고 데이터 소유까지 지켜 두면, 나중에 정말 나눠야 할 때 그 작업이 '다시 쓰기'가 아니라 '떼어내기'가 됩니다. Fowler의 \"gradually peel off microservices at the edges\"가 실제로 가능한 상태를 만드는 것입니다.",
  },

  components: [
    {
      name: "모듈 (자기 데이터를 소유하는 단위)",
      role:
        "하나의 업무 영역을 코드와 데이터 양쪽에서 책임집니다. 평범한 모듈화와의 차이가 '데이터까지'라는 부분에 있습니다.",
      notResponsibleFor: [
        "다른 모듈의 테이블",
        "독립 배포 — 배포는 여전히 전체가 함께입니다",
      ],
      connects:
        "다른 모듈의 공개 계약만 호출합니다. 데이터는 공개 계약을 통해서만 받습니다.",
      inOms:
        "order, inventory, shipping, settlement. 각각 자기 테이블 그룹을 소유합니다.",
    },
    {
      name: "모듈 공개 계약 (api)",
      role:
        "다른 모듈이 볼 수 있는 전부입니다. 인터페이스와 그것이 주고받는 단순 데이터 구조, 그리고 발행하는 이벤트 타입입니다.",
      notResponsibleFor: [
        "엔티티나 ORM 매핑 노출",
        "테이블 구조 노출",
      ],
      connects:
        "이 계약은 나중에 서비스로 나눌 때 그대로 네트워크 API가 됩니다. 그래서 지금 설계하는 것이 나중의 자산이 됩니다.",
      inOms:
        "inventory.api.StockService와 StockCheckResult. StockEntity는 여기 없습니다.",
    },
    {
      name: "모듈별 스키마 소유",
      role:
        "테이블마다 소유 모듈이 정해져 있고, 다른 모듈은 그 테이블을 직접 읽지도 쓰지도 않습니다. 이것이 모듈형 모놀리스의 가장 어려운 규칙입니다.",
      notResponsibleFor: [
        "물리적 데이터베이스 분리 — 보통 하나의 DB 안에서 스키마나 접두사로 나눕니다",
      ],
      connects:
        "모듈 간 조회는 조인이 아니라 공개 계약 호출로 합니다. 이것이 성능과 편의를 일부 포기하는 지점입니다.",
      inOms:
        "orders·order_lines는 order 모듈, stocks는 inventory 모듈, shipments는 shipping 모듈의 것입니다.",
    },
    {
      name: "인프로세스 이벤트 버스",
      role:
        "모듈 간 느슨한 연결 수단입니다. 발행하는 쪽이 누가 받는지 모릅니다.",
      notResponsibleFor: [
        "메시지 영속화나 재시도 — 인프로세스라서 프로세스가 죽으면 사라집니다",
      ],
      connects:
        "나중에 서비스로 나눌 때 이 자리가 그대로 메시지 브로커로 바뀝니다. 그때 아웃박스 패턴과 멱등 처리가 추가로 필요해집니다.",
      inOms: "OrderPlaced를 발행하면 shipping과 settlement가 각자 반응합니다.",
    },
    {
      name: "단일 배포 단위와 단일 트랜잭션",
      role:
        "모듈을 나눴어도 배포는 하나이고, 필요하면 모듈을 넘는 트랜잭션도 가능합니다. 이것이 마이크로서비스와의 핵심 차이입니다.",
      notResponsibleFor: [
        "장애 격리 — 한 모듈이 프로세스를 죽이면 전부 멈춥니다",
        "모듈별 독립 확장",
      ],
      connects:
        "모든 모듈이 같은 프로세스, 같은 커넥션 풀, 같은 JVM 힙을 씁니다.",
      inOms:
        "oms.jar 하나. 주문 저장과 재고 차감을 하나의 트랜잭션으로 묶을 수 있습니다.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 4,
    nodes: [
      {
        id: "web",
        label: "Web / API",
        sublabel: "단일 진입점",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "요청을 받는 주소가 하나입니다. 게이트웨이도 서비스 디스커버리도 필요 없습니다.",
      },
      {
        id: "order",
        label: "order 모듈",
        sublabel: "api · internal",
        kind: "core",
        col: 1,
        row: 0,
        detail:
          "자기 코드와 자기 테이블을 소유합니다. 다른 모듈에는 api 패키지만 노출합니다.",
      },
      {
        id: "inv",
        label: "inventory 모듈",
        sublabel: "api · internal",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "order가 이것을 호출하는 것은 함수 호출입니다. 네트워크가 없으므로 타임아웃도 재시도도 없고, 같은 트랜잭션에 들어갑니다.",
      },
      {
        id: "ship",
        label: "shipping 모듈",
        sublabel: "api · internal",
        kind: "core",
        col: 1,
        row: 2,
        detail:
          "OrderPlaced 이벤트를 구독합니다. order는 shipping의 존재를 모릅니다.",
      },
      {
        id: "bus",
        label: "인프로세스 이벤트 버스",
        sublabel: "느슨한 연결",
        kind: "outbound",
        col: 2,
        row: 1,
        detail:
          "같은 프로세스 안의 이벤트입니다. 브로커가 없으므로 유실·중복·순서 문제가 없는 대신, 프로세스가 죽으면 처리 중이던 것은 사라집니다. 서비스로 나눌 때 이 자리가 브로커로 바뀌고 그때 아웃박스와 멱등 처리가 필요해집니다.",
      },
      {
        id: "sch-order",
        label: "orders · order_lines",
        sublabel: "order 소유",
        kind: "store",
        col: 3,
        row: 0,
        detail:
          "order 모듈만 이 테이블에 접근합니다. 다른 모듈이 조인해서 읽는 것이 금지이고, 이 규칙이 모듈형 모놀리스의 핵심입니다. 지키기 가장 어려운 부분이기도 합니다.",
      },
      {
        id: "sch-inv",
        label: "stocks",
        sublabel: "inventory 소유",
        kind: "store",
        col: 3,
        row: 1,
        detail:
          "물리적으로는 같은 데이터베이스 안에 있을 수 있습니다. 중요한 것은 '누가 접근하는가'이고, 보통 DB 스키마를 나누고 모듈별 계정에 권한을 제한해 강제합니다.",
      },
      {
        id: "sch-ship",
        label: "shipments",
        sublabel: "shipping 소유",
        kind: "store",
        col: 3,
        row: 2,
        detail:
          "주문 목록에 배송 상태를 함께 보여 주려면 조인이 아니라 shipping의 공개 계약을 호출해야 합니다. 이것이 모듈형 모놀리스가 지불하는 비용입니다.",
      },
    ],
    groups: [
      {
        label: "하나의 배포 단위 · 하나의 프로세스",
        fromCol: 1,
        toCol: 2,
        fromRow: 0,
        toRow: 2,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "web", to: "order", kind: "runtime", label: "POST /orders" },
      { from: "order", to: "inv", kind: "runtime", label: "함수 호출" },
      { from: "order", to: "bus", kind: "async", label: "OrderPlaced" },
      { from: "bus", to: "ship", kind: "async", label: "구독" },
      { from: "order", to: "sch-order", kind: "runtime" },
      { from: "inv", to: "sch-inv", kind: "runtime" },
      { from: "ship", to: "sch-ship", kind: "runtime" },
    ],
    dependencyEdges: [
      { from: "web", to: "order", kind: "dependency", label: "api만" },
      { from: "order", to: "inv", kind: "dependency", label: "api만" },
      { from: "order", to: "bus", kind: "dependency" },
      { from: "ship", to: "bus", kind: "dependency" },
      { from: "order", to: "sch-order", kind: "dependency" },
      { from: "inv", to: "sch-inv", kind: "dependency" },
      { from: "ship", to: "sch-ship", kind: "dependency" },
    ],
    runtimeNote:
      "두 가지를 동시에 보세요. 모듈 간 호출은 함수 호출이라 실패하지 않고 같은 트랜잭션에 들어갑니다(마이크로서비스에 없는 것). 그리고 각 모듈이 자기 테이블에만 연결됩니다(평범한 모놀리스에 없는 것). 이 두 가지의 조합이 모듈형 모놀리스입니다.",
    dependencyNote:
      "화살표 중에 모듈에서 다른 모듈의 테이블로 향하는 것이 하나도 없다는 점이 핵심입니다. order가 shipments를 조인해서 읽는 선이 없습니다. 평범한 모놀리스에서는 이 선이 반드시 생기고, 그것이 나중에 나눌 수 없게 만드는 가장 큰 원인입니다. 이 그림이 지켜지는지는 코드 리뷰가 아니라 DB 권한과 CI 규칙이 보증해야 합니다.",
    altText:
      "왼쪽에 단일 웹 진입점이 있고, 가운데 열에 order, inventory, shipping 세 모듈이 세로로 놓여 하나의 배포 단위를 이룹니다. 그 오른쪽에 인프로세스 이벤트 버스가 있고, 가장 오른쪽에 모듈별로 소유한 테이블 그룹이 각각 있습니다. 각 모듈은 자기 테이블에만 연결되고, 다른 모듈의 테이블로 향하는 선은 없습니다.",
  },

  flow: [
    {
      id: "mm1",
      title: "진입점이 order 모듈의 공개 계약 호출",
      actor: "Web → order.api",
      what: "HTTP 요청을 모듈의 공개 인터페이스 호출로 바꿉니다.",
      data: "JSON → PlaceOrderCommand.",
      codeLocation: "web/OrderController.java",
      failure:
        "진입점이 여러 모듈의 데이터를 직접 조합하기 시작하면, 진입점이 새로운 '모든 것을 아는 계층'이 됩니다.",
      highlight: "web",
    },
    {
      id: "mm2",
      title: "order가 inventory의 계약을 함수로 호출",
      actor: "order.internal → inventory.api",
      what: "재고를 확인하고 차감합니다. 같은 프로세스, 같은 트랜잭션입니다.",
      data: "productId 목록 → CheckResult. StockEntity는 넘어오지 않습니다.",
      codeLocation: "inventory/api/StockService.java",
      failure:
        "급할 때 stocks 테이블을 직접 조인하고 싶어지는 지점입니다. DB 권한으로 막아 두지 않으면 언젠가 그렇게 됩니다.",
      highlight: "inv",
    },
    {
      id: "mm3",
      title: "각자 자기 테이블에 저장",
      actor: "order → orders, inventory → stocks",
      what: "두 모듈이 각자 자기 테이블에 씁니다. 하나의 트랜잭션으로 묶입니다.",
      data: "두 스키마에 대한 쓰기가 원자적으로 커밋됩니다.",
      codeLocation: "@Transactional이 붙은 애플리케이션 서비스",
      failure:
        "모듈을 넘는 트랜잭션은 큰 편의이지만, 이것에 기대면 나중에 나눌 때 그 자리가 사가로 바뀌어야 합니다. 어디서 이 편의를 쓰고 있는지 기록해 두는 것이 좋습니다.",
      highlight: "sch-order",
    },
    {
      id: "mm4",
      title: "이벤트 발행",
      actor: "order → 이벤트 버스",
      what: "OrderPlaced를 발행합니다. shipping과 settlement가 구독하지만 order는 모릅니다.",
      data: "단순 데이터 구조. Order 객체를 담지 않습니다.",
      codeLocation: "shared/events/EventBus.java",
      failure:
        "인프로세스 이벤트는 프로세스가 죽으면 사라집니다. 중요한 처리라면 트랜잭션 커밋 후 처리하거나, 처리 상태를 테이블에 남겨야 합니다.",
      highlight: "bus",
    },
    {
      id: "mm5",
      title: "조회는 조인이 아니라 계약 호출로",
      actor: "order → shipping.api",
      what: "주문 목록에 배송 상태를 붙이려면 shipping의 공개 메서드를 호출해 받습니다.",
      data: "orderId 목록 → 배송 상태 맵.",
      codeLocation: "shipping/api/ShipmentQuery.java",
      failure:
        "여기가 모듈형 모놀리스가 비용을 지불하는 지점입니다. 조인 한 번이면 될 일을 두 번의 조회와 애플리케이션 조합으로 합니다. N+1이 되지 않도록 묶어서 조회하는 메서드를 계약에 두어야 합니다.",
      highlight: "sch-ship",
    },
  ],

  directory: {
    tree: [
      { path: "oms/", depth: 0, kind: "dir", note: "빌드 산출물은 하나" },
      { path: "modules/", depth: 1, kind: "dir" },
      { path: "order/", depth: 2, kind: "dir" },
      { path: "api/OrderService.java", depth: 3, kind: "file", note: "공개" },
      { path: "api/OrderPlaced.java", depth: 3, kind: "file", note: "이벤트 계약" },
      { path: "internal/", depth: 3, kind: "dir", note: "비공개" },
      { path: "db/migration/", depth: 3, kind: "dir", note: "이 모듈의 테이블만" },
      { path: "build.gradle.kts", depth: 3, kind: "file" },
      { path: "inventory/", depth: 2, kind: "dir" },
      { path: "api/StockService.java", depth: 3, kind: "file" },
      { path: "internal/", depth: 3, kind: "dir" },
      { path: "db/migration/", depth: 3, kind: "dir" },
      { path: "shipping/", depth: 2, kind: "dir" },
      { path: "shared/", depth: 1, kind: "dir", note: "최소한만" },
      { path: "events/EventBus.java", depth: 2, kind: "file" },
      { path: "app/", depth: 1, kind: "dir", note: "조립과 단일 진입점" },
      { path: "OmsApplication.java", depth: 2, kind: "file" },
      { path: "ModuleBoundaryTest.java", depth: 2, kind: "file", note: "코드 경계 검사" },
      { path: "SchemaOwnershipTest.java", depth: 2, kind: "file", note: "데이터 경계 검사" },
      { path: "Dockerfile", depth: 1, kind: "file", note: "이미지는 여전히 하나" },
    ],
    rationale: [
      {
        title: "마이그레이션이 모듈 안에 있는 이유",
        detail:
          "평범한 모놀리스는 db/migration/을 최상위에 두고 모든 테이블을 섞습니다. 모듈형 모놀리스는 모듈마다 자기 마이그레이션을 두어 '이 테이블은 누구 것인가'를 폴더 위치로 선언합니다. 그리고 나중에 모듈을 서비스로 떼어낼 때 그 폴더를 통째로 가져가면 됩니다.",
      },
      {
        title: "SchemaOwnershipTest가 따로 있는 이유",
        detail:
          "코드 경계 검사(ArchUnit)는 import만 봅니다. SQL 문자열 안의 테이블 이름은 보지 못합니다. 그래서 '이 모듈의 쿼리에 다른 모듈 소유 테이블 이름이 등장하는가'를 별도로 검사합니다. 더 확실한 방법은 DB 계정을 모듈별로 나누고 권한을 제한하는 것이고, 그러면 런타임에 막힙니다.",
      },
      {
        title: "Dockerfile이 여전히 하나인 이유",
        detail:
          "이것이 마이크로서비스와의 차이 전부입니다. 모듈을 아무리 잘 나눠도 산출물은 하나이고, 배포는 한 번이고, 프로세스는 하나입니다. 그래서 분산의 비용이 전혀 없고, 동시에 독립 배포와 장애 격리도 없습니다.",
      },
      {
        title: "app/이 유일하게 모든 모듈을 아는 이유",
        detail:
          "모듈을 조립하고 라우팅을 붙이는 곳이 한 군데여야 순환 의존이 생기지 않습니다. 그리고 나중에 모듈 하나를 떼어낼 때 바뀌는 곳도 주로 여기입니다.",
      },
    ],
    alternatives:
      "데이터 소유를 강제하는 방법은 여러 단계가 있습니다. 가장 약한 것은 명명 규칙과 코드 리뷰, 중간은 CI에서 SQL 문자열을 검사하는 테스트, 가장 강한 것은 모듈별 DB 계정과 스키마 권한 분리입니다. 마지막 방법이 확실하지만 커넥션 풀이 모듈 수만큼 생기고 모듈을 넘는 트랜잭션이 어려워집니다 — 그 시점에 이미 마이크로서비스의 제약 일부를 받아들이는 셈입니다. 현실적인 절충은 스키마를 나누되 하나의 계정으로 접근하고, CI 검사로 교차 접근을 막는 것입니다. 또 모듈을 Gradle 서브프로젝트로 나눌지 패키지로만 나눌지도 선택지인데, 서브프로젝트 쪽이 강제력이 훨씬 강합니다.",
    caveat:
      "모듈형 모놀리스를 자처하는 코드베이스 대부분이 실제로는 '모듈형 아키텍처'에 머물러 있습니다. 차이는 데이터입니다. 두 가지를 확인하세요. ① 다른 모듈 소유 테이블을 조인하는 쿼리가 있는가 — grep으로 금방 셀 수 있습니다. ② 모듈을 넘는 트랜잭션을 어디에서 쓰고 있는가 — 이것은 금지가 아니지만, 쓰고 있다면 나중에 나눌 때 그 자리마다 사가가 필요하다는 뜻이므로 목록을 유지해야 합니다. 폴더 구조와 api/internal 분리는 두 질문에 아무 답도 주지 않습니다.",
  },

  code: {
    intro:
      "모듈형 모놀리스에서 중요한 코드는 업무 로직이 아니라 경계를 지키는 장치입니다. 세 가지를 봅니다. ① 모듈 간 조회가 조인이 아니라 계약 호출로 이뤄지는 모습 — 여기서 비용이 발생합니다. ② 데이터 소유를 검사하는 테스트. ③ 나중에 서비스로 나눌 때 바뀌는 지점이 어디인지. 세 번째를 주석으로 표시해 두었습니다.",

    howToRun:
      "./gradlew bootRun 하나로 전체가 뜹니다. 모듈이 나뉘어 있어도 실행은 하나이고, 로컬 개발 환경에 필요한 것은 데이터베이스 하나뿐입니다. 모듈별 Flyway 설정으로 각 모듈의 마이그레이션이 자기 스키마에만 적용되게 합니다.",
    omitted: [
      "인증·인가",
      "동시성 제어 — 재고 차감에는 조건부 UPDATE가 필요합니다",
      "모듈별 DB 계정 분리 — 예제는 단일 계정에 CI 검사만 적용합니다",
      "이벤트 처리 실패 시의 재처리",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상 · Gradle 멀티 프로젝트 · Flyway(모듈별 마이그레이션) · ArchUnit",
        files: [
      {
        path: "order/internal/OrderListQuery.java",
        lang: "java",
        does:
          "주문 목록에 배송 상태를 붙여 보여 줍니다. 조인 대신 shipping 모듈의 계약을 호출합니다.",
        connects:
          "자기 테이블은 직접 읽고, 배송 정보는 shipping.api를 통해 받습니다.",
        principle:
          "이 파일이 모듈형 모놀리스의 비용과 가치를 동시에 보여 줍니다. 평범한 모놀리스라면 LEFT JOIN shipments 한 줄로 끝났을 일을, 두 번의 조회와 애플리케이션 조합으로 처리합니다. 느리고 코드도 깁니다. 대신 shipping이 테이블 구조를 바꿔도 이 코드는 영향받지 않고, 나중에 shipping을 서비스로 떼어낼 때 바뀌는 곳은 ShipmentQuery 구현 한 곳뿐입니다. 그리고 statusesOf가 목록을 한 번에 받는 형태라는 점이 중요합니다 — 건별로 호출하면 N+1이 되고, 그것은 서비스로 나눈 뒤 N번의 네트워크 호출이 됩니다.",
        production:
          "두 번 조회하므로 두 시점의 데이터가 섞입니다. 주문을 읽은 뒤 배송 상태를 읽는 사이에 배송이 바뀔 수 있고, 조인이었다면 같은 스냅샷이었을 것입니다. 대부분의 화면에서는 문제가 되지 않지만, 정확성이 중요한 화면이라면 기준 시각을 명시하거나 조회 전용 뷰를 따로 만드는 편이 낫습니다.",
        highlightLines: [22, 23, 24, 25],
        highlightNote:
          "다른 모듈의 데이터를 테이블이 아니라 모듈의 API로 가져오고, 목록을 한 번에 넘기는 부분입니다.",
        code: `package com.example.oms.order.internal;

import com.example.oms.shipping.api.ShipmentQuery;   // api만 참조
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class OrderListQuery {
    private final OrderJdbc orderJdbc;             // 자기 테이블
    private final ShipmentQuery shipmentQuery;     // 남의 모듈은 계약으로

    public OrderListQuery(OrderJdbc orderJdbc, ShipmentQuery shipmentQuery) {
        this.orderJdbc = orderJdbc;
        this.shipmentQuery = shipmentQuery;
    }

    public List<OrderListItem> byMall(String mallId) {
        // 1) 자기 테이블만 읽는다. shipments를 조인하지 않는다.
        List<OrderRow> rows = orderJdbc.findByMallId(mallId, 50);

        // 2) 배송 상태는 shipping 모듈에 물어본다.
        //    목록을 한 번에 넘긴다 — 건별 호출은 N+1이 되고,
        //    서비스로 분리한 뒤에는 N번의 네트워크 호출이 된다.
        List<String> orderIds = rows.stream().map(OrderRow::id).toList();
        Map<String, ShipmentQuery.Status> statuses =
                shipmentQuery.statusesOf(orderIds);

        // 3) 애플리케이션에서 조합한다.
        return rows.stream()
                .map(r -> new OrderListItem(
                        r.id(), r.totalAmount(), r.status(),
                        statuses.getOrDefault(r.id(),
                                ShipmentQuery.Status.NOT_CREATED)))
                .toList();
    }
}

// ── shipping/api/ShipmentQuery.java ───────────────────
package com.example.oms.shipping.api;

import java.util.List;
import java.util.Map;

public interface ShipmentQuery {
    // 서비스로 분리하면 이 인터페이스의 구현만
    // HTTP 클라이언트로 바뀐다. 호출하는 쪽은 그대로다.
    // 다만 그때부터 실패와 타임아웃을 다뤄야 한다.
    Map<String, Status> statusesOf(List<String> orderIds);

    enum Status { NOT_CREATED, PREPARING, DISPATCHED, DELIVERED }
}`,
      },
      {
        path: "app/SchemaOwnershipTest.java + modules/order/db/migration",
        lang: "java",
        does:
          "데이터 경계를 검사합니다. 모듈의 SQL에 다른 모듈 소유 테이블이 등장하면 실패합니다.",
        connects:
          "CI에서 실행됩니다. ArchUnit의 import 검사와 짝을 이룹니다.",
        principle:
          "이 테스트가 모듈형 모놀리스와 평범한 모듈형 아키텍처를 가르는 지점입니다. import 검사만으로는 'SELECT ... JOIN shipments'를 막을 수 없고, 그 조인 하나가 쌓이기 시작하면 데이터 경계는 사라집니다. 소유 테이블 목록을 명시적으로 선언해 두는 것도 중요합니다 — 새 테이블을 만들 때 누구 것인지 정하게 강제하기 때문입니다.",
        production:
          "정규식 검사는 완벽하지 않습니다. 동적으로 조립한 SQL이나 ORM이 생성하는 쿼리는 놓칠 수 있습니다. 더 확실한 방법은 모듈별 DB 계정에 스키마 권한을 제한해 런타임에 막는 것인데, 커넥션 풀이 모듈 수만큼 늘고 모듈 간 트랜잭션이 어려워집니다. 많은 팀이 CI 검사로 시작하고, 분리가 임박했을 때 권한 분리로 올립니다.",
        highlightLines: [10, 11, 12, 13],
        highlightNote:
          "테이블마다 소유 모듈을 적어 두고 테스트로 강제하는 부분입니다.",
        code: `package com.example.oms.app;

import org.junit.jupiter.api.Test;
import java.nio.file.*;
import java.util.*;
import java.util.regex.Pattern;
import static org.junit.jupiter.api.Assertions.fail;

class SchemaOwnershipTest {
    // 테이블마다 소유 모듈을 명시한다.
    // 새 테이블을 만들면 여기 등록해야 하므로
    // "이건 누구 것인가"를 반드시 결정하게 된다.
    private static final Map<String, String> OWNER = Map.of(
            "orders", "order",
            "order_lines", "order",
            "stocks", "inventory",
            "stock_movements", "inventory",
            "shipments", "shipping",
            "settlements", "settlement");

    @Test
    void 모듈은_자기_소유_테이블만_조회한다() throws Exception {
        List<String> violations = new ArrayList<>();

        for (Path file : javaAndSqlFilesUnder("modules")) {
            String module = moduleNameOf(file);          // modules/<여기>/...
            String text = Files.readString(file);

            for (var entry : OWNER.entrySet()) {
                String table = entry.getKey();
                String owner = entry.getValue();
                if (owner.equals(module)) continue;      // 자기 것은 통과

                // FROM/JOIN/UPDATE/INSERT INTO 뒤에 남의 테이블이 오면 위반
                Pattern p = Pattern.compile(
                        "(?i)\\\\b(from|join|update|into)\\\\s+" + table + "\\\\b");
                if (p.matcher(text).find()) {
                    violations.add(file + " → " + table + " (" + owner + " 소유)");
                }
            }
        }

        if (!violations.isEmpty()) {
            fail("모듈 경계를 넘는 테이블 접근:\\n  "
                    + String.join("\\n  ", violations)
                    + "\\n해당 모듈의 공개 계약을 통해 조회하세요.");
        }
    }
}

// ── modules/order/db/migration/V1__orders.sql ─────────
-- 이 모듈이 소유하는 테이블만 여기서 만든다.
-- 모듈을 서비스로 떼어낼 때 이 폴더를 통째로 가져간다.
CREATE TABLE orders (
    id            VARCHAR(36) PRIMARY KEY,
    mall_id       VARCHAR(50)  NOT NULL,
    customer_id   VARCHAR(50)  NOT NULL,
    total_amount  BIGINT       NOT NULL,
    status        VARCHAR(20)  NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL
    -- shipments를 참조하는 외래 키를 두지 않는다.
    -- FK가 생기는 순간 두 모듈의 테이블이 물리적으로 묶인다.
);`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript / Express",
        stack: "Node.js 20+ · Express 5 (expressjs.com 기준 5.3.0, 2026-12-08 확인) · dependency-cruiser",
        files: [
      {
        path: "modules/order/index.js",
        lang: "javascript",
        does:
          "주문 생성을 처리하고, 조회 시 배송 모듈의 계약을 호출합니다.",
        connects:
          "stock과 shipmentQuery를 인자로 받습니다. app.js가 실제 모듈 객체를 넘깁니다.",
        principle:
          "두 가지를 보세요. ① 생성 경로는 하나의 트랜잭션으로 묶입니다 — 마이크로서비스에는 없는 편의입니다. ② 조회 경로는 조인 대신 계약 호출을 씁니다 — 평범한 모놀리스에는 없는 제약입니다. 이 둘의 조합이 모듈형 모놀리스의 성격 전부입니다. 그리고 주석으로 표시한 '서비스로 분리하면' 지점들이 나중의 작업 목록이 됩니다.",
        production:
          "모듈을 넘는 트랜잭션을 쓰고 있다는 사실을 기록해 두어야 합니다. 나중에 분리할 때 그 자리마다 사가나 보상 작업이 필요하기 때문입니다. 많은 팀이 '모듈 간 트랜잭션 사용처' 목록을 따로 유지합니다.",
        highlightLines: [14, 15, 16],
        highlightNote:
          "모듈을 넘는 하나의 트랜잭션입니다. 서비스로 쪼개면 사라지는 보장입니다.",
        code: `'use strict';

const express = require('express');
const { placeOrder } = require('./internal/domain/order');
const { createOrderRepository } = require('./internal/orderRepository');

function createOrderModule({ db, bus, stock, shipmentQuery }) {
  const orders = createOrderRepository({ db });   // orders 테이블만 접근
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      const order = await db.transaction(async (tx) => {
        // 모듈을 넘는 트랜잭션. 모놀리스이기에 가능하다.
        // 서비스로 분리하면 이 보장이 사라지고
        // 사가 · 보상 작업 · 멱등 처리가 그 자리를 대신한다.
        const check = await stock.check(req.body.items, tx);
        if (!check.sufficient) {
          const e = new Error('INSUFFICIENT_STOCK');
          e.shortages = check.shortages;
          throw e;
        }

        const created = placeOrder(req.body);
        await orders.insert(created, tx);
        await stock.decrease(req.body.items, tx);
        return created;
      });

      // 커밋 후에 이벤트를 낸다. 인프로세스라 유실 가능성이 있다.
      // 서비스로 분리하면 여기에 아웃박스 패턴이 필요해진다.
      bus.emit('OrderPlaced', order.toEvent(req.body.shippingAddress));

      res.status(201).json({ orderId: order.id, total: order.totalAmount });
    } catch (err) {
      if (err.message === 'INSUFFICIENT_STOCK') {
        return res.status(409).json({ code: err.message, shortages: err.shortages });
      }
      next(err);
    }
  });

  router.get('/', async (req, res, next) => {
    try {
      // 자기 테이블만 읽는다. shipments를 조인하지 않는다.
      const rows = await orders.listByMall(req.query.mallId, 50);

      // 배송 상태는 계약으로 받는다. 목록을 한 번에 넘겨 N+1을 피한다.
      const statuses = await shipmentQuery.statusesOf(rows.map((r) => r.id));

      res.json(rows.map((r) => ({
        orderId: r.id,
        totalAmount: r.totalAmount,
        status: r.status,
        shipping: statuses[r.id] ?? 'NOT_CREATED',
      })));
    } catch (err) { next(err); }
  });

  return { router, api: { /* 다른 모듈에 공개할 것만 */ } };
}

module.exports = { createOrderModule };`,
      },
      {
        path: ".dependency-cruiser.js + scripts/check-schema-ownership.js",
        lang: "javascript",
        does:
          "코드 경계와 데이터 경계를 각각 검사합니다.",
        connects: "CI에서 두 검사가 모두 실행됩니다.",
        principle:
          "두 검사가 모두 있어야 모듈형 모놀리스입니다. 첫 번째만 있으면 모듈형 아키텍처이고, 조인으로 데이터가 묶여 있는 상태입니다. 두 번째 검사의 소유 테이블 선언이 중요한 부수 효과를 냅니다 — 새 테이블을 만들 때마다 '누구 것인가'를 결정하게 만듭니다.",
        production:
          "정규식 기반 검사는 ORM이 생성하는 쿼리나 동적 SQL을 놓칠 수 있습니다. 더 확실한 방법은 모듈별 DB 사용자를 만들고 스키마 권한을 제한하는 것이지만, 그러면 모듈 간 트랜잭션이 어려워집니다. 분리 시점이 가까워지면 그 전환을 검토하게 됩니다.",
        highlightLines: [23, 24, 25],
        highlightNote:
          "경계를 규칙 파일로 적어 두고 빌드에서 검사하는 부분입니다.",
        code: `// ── .dependency-cruiser.js (코드 경계) ────────────────
module.exports = {
  forbidden: [
    {
      name: 'no-cross-module-internal',
      severity: 'error',
      from: { path: '^modules/([^/]+)/' },
      to: {
        path: '^modules/([^/]+)/internal/',
        pathNot: '^modules/$1/internal/',
      },
    },
  ],
};

// ── scripts/check-schema-ownership.js (데이터 경계) ───
'use strict';
const fs = require('node:fs');
const path = require('node:path');

// 테이블마다 소유 모듈을 선언한다.
// 새 테이블을 만들면 여기 등록해야 하므로
// "누구 것인가"를 반드시 정하게 된다.
const OWNER = {
  orders: 'order', order_lines: 'order',
  stocks: 'inventory', stock_movements: 'inventory',
  shipments: 'shipping', settlements: 'settlement',
};

function check(root = 'modules') {
  const violations = [];

  for (const file of walk(root)) {
    if (!/\\.(js|sql)$/.test(file)) continue;
    const moduleName = file.split(path.sep)[1];
    const text = fs.readFileSync(file, 'utf8');

    for (const [table, owner] of Object.entries(OWNER)) {
      if (owner === moduleName) continue;
      const re = new RegExp('\\\\b(from|join|update|into)\\\\s+' + table + '\\\\b', 'i');
      if (re.test(text)) {
        violations.push(file + ' → ' + table + ' (' + owner + ' 소유)');
      }
    }
  }

  if (violations.length > 0) {
    console.error('모듈 경계를 넘는 테이블 접근:');
    violations.forEach((v) => console.error('  ' + v));
    console.error('해당 모듈의 공개 계약을 통해 조회하세요.');
    process.exit(1);
  }
}

check();`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "extract-one",
      trigger:
        "정산 처리가 무거워져 다른 기능의 응답에 영향을 줍니다. 정산 모듈만 별도 서비스로 떼어냅니다.",
      before:
        "정산 모듈이 자기 테이블을 소유하고, 다른 모듈은 settlement.api만 호출하며, 이벤트로도 연결되어 있습니다.",
      impactPoint:
        "모듈의 내부 로직은 그대로 두고, 호출 수단과 데이터 위치, 배포 구성이 바뀝니다.",
      touched: [
        {
          path: "settlement.api의 구현",
          why: "인프로세스 객체에서 HTTP 클라이언트로 바뀝니다. 인터페이스는 그대로 둘 수 있습니다.",
        },
        {
          path: "이벤트 버스",
          why: "인프로세스 버스에서 메시지 브로커로 바뀌고, 발행 측에 아웃박스 패턴이 추가됩니다.",
        },
        {
          path: "settlement 모듈의 DB 연결",
          why: "자기 데이터베이스로 이사합니다. 마이그레이션 폴더를 통째로 가져갑니다.",
        },
        {
          path: "배포·모니터링 구성",
          why: "두 번째 파이프라인, 두 번째 로그 수집, 헬스체크가 생깁니다.",
        },
      ],
      untouched: [
        {
          path: "settlement/internal의 업무 로직",
          why: "경계 안에서 완결되어 있었고, 다른 모듈의 테이블을 읽지 않았기 때문입니다.",
        },
        {
          path: "order, inventory, shipping의 내부",
          why: "이들은 settlement.api와 이벤트만 알고 있었습니다.",
        },
        {
          path: "settlement의 마이그레이션 내용",
          why: "테이블이 이미 이 모듈 소유였으므로 스키마를 재설계할 필요가 없습니다.",
        },
      ],
      caveat:
        "인터페이스가 같다고 쉬운 것이 아닙니다. 바뀌는 것은 세 가지입니다. ① 호출이 실패할 수 있게 됩니다 — 타임아웃, 재시도, 실패 시 동작을 전부 정해야 하고, 재시도하면 중복 처리가 생길 수 있어 멱등성이 필요합니다. ② 이벤트가 네트워크를 건너면서 유실·중복·순서 뒤바뀜이 가능해집니다. 커밋과 발행의 원자성이 깨지므로 아웃박스가 필요하고, 구독 측은 중복 전달에 대비해야 합니다. ③ 정산 데이터와 다른 데이터가 다른 DB에 있게 되어, 둘을 함께 보는 조회가 최종 일관성 위에서 동작합니다. 그리고 모듈을 넘는 트랜잭션을 쓰고 있던 자리가 있다면 그곳마다 사가나 보상 작업이 필요합니다. Fowler의 세 비용(Distribution, Eventual Consistency, Operational Complexity)이 이 순간 전부 들어옵니다. 모듈형 모놀리스가 줄여 주는 것은 '어디를 자를지 찾고 데이터를 분리하는' 작업이고, 그것이 보통 전체 작업의 절반 이상입니다. 나머지 절반은 그대로 남습니다.",
      condition:
        "모듈이 자기 테이블만 읽고 있었을 것. 그리고 모듈을 넘는 트랜잭션 사용처가 파악되어 있을 것.",
      versus:
        "평범한 모놀리스였다면 먼저 '정산이 어디까지인가'를 조사해야 하고, 교차 import와 조인 쿼리를 하나씩 걷어내야 합니다. 그 작업만 몇 달이 걸리고, 그 사이에도 새 조인이 추가됩니다. Fowler가 말한 \"gradually peel off microservices at the edges\"가 가능한 상태인지 아닌지의 차이입니다.",
    },
    {
      id: "cross-module-report",
      trigger:
        "경영진이 '주문-배송-정산을 한 화면에 모은 운영 리포트'를 요구합니다. 네 모듈의 데이터가 필요합니다.",
      before:
        "모듈마다 자기 테이블을 소유하고 조인이 금지되어 있습니다.",
      impactPoint:
        "조회 전용 경로를 어떻게 만들지 결정해야 합니다. 모듈형 모놀리스에서 가장 자주 부딪치는 갈등입니다.",
      touched: [
        {
          path: "각 모듈의 조회 계약",
          why: "리포트에 필요한 데이터를 한 번에 주는 메서드를 각 모듈에 추가합니다.",
        },
        {
          path: "app/reporting/ (신규)",
          why: "네 모듈의 계약을 호출해 조합하는 조회 전용 모듈을 둡니다. 어떤 모듈에도 속하지 않는 자리입니다.",
        },
      ],
      untouched: [
        {
          path: "각 모듈의 internal",
          why: "계약 메서드를 추가할 뿐 내부 구조는 그대로입니다.",
        },
      ],
      caveat:
        "여기서 '그냥 조인하자'는 압력이 가장 강하게 들어옵니다. 조인이면 10분이고 계약 호출 조합이면 하루이며 성능도 조인이 낫기 때문입니다. 세 가지 선택지가 있고 각각 대가가 다릅니다. ① 계약 호출로 조합 — 경계를 지키지만 느리고 코드가 깁니다. ② 조회 전용 읽기 모델을 따로 두고 각 모듈의 이벤트로 채우기 — 빠르고 경계도 지키지만 최종 일관성이 생기고 만들 것이 많습니다. 사실상 CQRS입니다. ③ 리포트 용도에 한해 조인 허용 — 가장 싸지만 예외가 한 번 생기면 늘어납니다. 많은 팀이 ③을 고르되 '읽기 전용 리포트 모듈만, 목록에 등록된 쿼리만'이라는 좁은 예외로 명문화합니다. 중요한 것은 어느 쪽이든 결정을 기록하는 것입니다 — 나중에 분리할 때 이 예외들이 작업 목록이 됩니다.",
      condition:
        "예외를 허용한다면 그 범위가 명문화되고 목록으로 관리될 것.",
      versus:
        "평범한 모놀리스에서는 고민 없이 조인하고, 그 쿼리가 200개가 되었을 때 비로소 문제를 발견합니다. 마이크로서비스에서는 조인이라는 선택지 자체가 없어서 처음부터 읽기 모델을 만들어야 하고, 그 비용을 항상 지불합니다.",
    },
  ],

  pros: [
    {
      claim: "마이크로서비스의 경계를 분산의 비용 없이 얻습니다",
      because:
        "Fowler의 지적대로 \"there is no reason, in theory, why a microservices should have stronger module boundaries than a monolith\"입니다. 경계는 프로세스 분리의 부산물일 뿐 본질이 아니고, 빌드와 규칙으로도 얻을 수 있습니다. 그러면서 호출은 함수 호출이고 트랜잭션은 하나이며 운영 대상은 한 종류입니다.",
      unless:
        "경계 검사를 CI에 넣지 않으면 아무것도 보장되지 않습니다. 프로세스 분리와 달리 이 경계는 자동으로 유지되지 않습니다.",
    },
    {
      claim: "나중에 나누는 작업이 '다시 쓰기'가 아니라 '떼어내기'가 됩니다",
      because:
        "모듈이 자기 데이터를 소유하고 있으면 분리 작업의 가장 큰 덩어리 — 어디를 자를지 찾고 데이터를 가르는 일 — 가 이미 끝나 있습니다. Fowler의 \"gradually peel off microservices at the edges\"가 실제로 가능해집니다.",
      unless:
        "분리 후에도 Fowler의 세 비용은 그대로 들어옵니다. 쉬워지는 것은 절반입니다.",
    },
    {
      claim: "팀별 소유권이 분명해지면서도 배포는 단순합니다",
      because:
        "모듈마다 소유 팀을 정하면 변경이 자기 모듈 안에서 끝나고 리뷰 범위가 좁아집니다. 그러면서 배포는 하나라서 버전 호환성 문제가 없습니다 — Microsoft Learn이 마이크로서비스의 과제로 꼽은 \"Updates to a service must not break services that depend on it\"이 발생하지 않습니다.",
      unless:
        "배포가 하나이므로 한 팀의 문제가 다른 팀의 배포를 막습니다. 팀이 많아지면 이것이 결국 병목이 됩니다.",
    },
    {
      claim: "필요한 모듈만 골라서 나눌 수 있습니다",
      because:
        "전부를 마이크로서비스로 바꿀 필요가 없습니다. 부하가 큰 하나, 배포 주기가 다른 하나만 떼어내고 나머지는 모놀리스로 둡니다. Fowler의 \"Monoliths and microservices are not a simple binary choice\"가 이 상태입니다.",
      unless:
        "떼어낸 서비스가 하나라도 생기면 분산 시스템의 운영 요구가 시작됩니다. '하나만 나누니까 부담이 작다'는 생각은 절반만 맞습니다.",
    },
  ],

  cons: [
    {
      claim: "데이터 경계를 지키는 비용이 매일 발생합니다",
      because:
        "조인 한 번이면 될 조회를 두 번의 호출과 애플리케이션 조합으로 처리해야 합니다. 느리고, 코드가 길고, N+1을 피하려 계약을 설계해야 하고, 두 시점의 데이터가 섞입니다. 그리고 리포트 요구가 올 때마다 '그냥 조인하자'는 압력을 받습니다.",
      unless:
        "조회 전용 읽기 모델을 두면 성능 문제는 해결되지만, 그것을 이벤트로 채워야 하므로 최종 일관성과 추가 코드가 생깁니다. 사실상 CQRS를 도입하는 것입니다.",
    },
    {
      claim: "경계가 자동으로 유지되지 않습니다",
      because:
        "마이크로서비스에서는 다른 서비스의 테이블을 읽는 것이 물리적으로 불가능하지만, 모듈형 모놀리스에서는 그냥 조인 한 줄입니다. Fowler의 \"it requires discipline\"이 그대로 적용되고, CI 검사를 끄거나 예외를 늘리면 몇 달 안에 평범한 모놀리스로 되돌아갑니다.",
      unless:
        "모듈별 DB 계정으로 권한을 제한하면 런타임에 막히지만, 모듈 간 트랜잭션이 어려워지고 커넥션 풀이 늘어납니다.",
    },
    {
      claim: "장애 격리와 독립 확장은 여전히 없습니다",
      because:
        "같은 프로세스에 있으므로 한 모듈의 메모리 누수나 무한 루프가 전체를 죽입니다. 한 모듈만 늘리는 것도 불가능합니다. 모듈화는 이 두 가지를 전혀 해결하지 못하고, 그것이 서비스로 나누는 가장 정당한 이유이기도 합니다.",
      unless:
        "무거운 작업을 워커 프로세스로 분리하면 일부는 완화됩니다. 코드는 하나로 두고 실행만 나누는 방식입니다.",
    },
    {
      claim: "초기 설계 부담이 모놀리스보다 큽니다",
      because:
        "모듈 경계를 정하고, 공개 계약을 설계하고, 테이블 소유를 정하고, 검사 장치를 만들어야 합니다. 그리고 경계는 도메인을 겪어 본 뒤에야 제대로 그을 수 있는데, 프로젝트 초기에는 그 근거가 없습니다.",
      unless:
        "하나의 모듈로 시작해 변경 이력이 쌓인 뒤 나누면 경계가 훨씬 정확해집니다. Fowler의 Monolith First와 같은 논리이고, 모듈형 모놀리스는 보통 '중간부터' 도입하는 구조입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "모놀리스가 커졌지만 마이크로서비스의 운영 비용은 아직 감당하기 어려운 단계",
        why: "모듈형 모놀리스가 존재하는 이유 자체입니다. Fowler가 든 전제(빠른 프로비저닝, 모니터링, 빠른 배포)를 아직 못 갖췄다면 이쪽이 맞습니다.",
      },
      {
        case: "팀이 여럿이고 각자 담당 영역이 분명한 경우",
        why: "모듈 소유권으로 변경 범위와 리뷰 범위를 나눌 수 있습니다. 배포까지 나누지 않아도 상당한 효과가 있습니다.",
      },
      {
        case: "언젠가 일부를 서비스로 떼어낼 가능성이 보이는 시스템",
        why: "지금 데이터 소유를 지켜 두면 그때 작업의 절반이 이미 끝나 있습니다.",
      },
      {
        case: "도메인 경계는 어느 정도 보이지만 아직 확신이 없는 경우",
        why: "모듈 경계는 모놀리스 안에서 옮길 수 있습니다. 서비스 경계는 그렇지 않습니다 — \"Any refactoring of functionality between services is much harder than it is in a monolith.\"",
      },
    ],
    overkillWhen: [
      {
        case: "개발자가 서넛이고 영역 구분이 뚜렷하지 않은 초기 프로젝트",
        why: "경계를 추측으로 긋게 되고, 계약 설계와 조회 조합 비용만 남습니다. 평범한 모놀리스로 시작해 모듈 경계만 CI로 지키는 편이 낫습니다.",
      },
      {
        case: "장애 격리나 독립 확장이 지금 당장 필요한 경우",
        why: "모듈형 모놀리스는 이 둘을 전혀 해결하지 못합니다. 그것이 필요하다면 프로세스를 나눠야 합니다.",
      },
      {
        case: "데이터 경계를 CI나 권한으로 강제할 생각이 없는 경우",
        why: "검사 없는 모듈형 모놀리스는 폴더가 예쁜 모놀리스이고, 조인은 그대로 쌓입니다.",
      },
      {
        case: "팀이 이미 마이크로서비스 운영 역량을 갖췄고 영역이 확실한 경우",
        why: "중간 단계를 거칠 이유가 적습니다. 다만 Fowler의 기준대로 '모놀리스로 관리할 수 없을 만큼 복잡한가'를 먼저 물을 가치는 있습니다.",
      },
    ],
    teamNeeds:
      "마이크로서비스 수준의 운영 역량은 필요 없습니다. 필요한 것은 네 가지입니다. ① 모듈 경계와 소유 팀 정하기(CODEOWNERS). ② 코드 경계 검사를 CI에 넣기(ArchUnit, dependency-cruiser). ③ 데이터 소유 검사를 CI에 넣기 — 이것이 평범한 모듈화와의 차이입니다. ④ 모듈을 넘는 트랜잭션 사용처를 목록으로 관리하기 — 나중에 분리할 때 각각이 사가가 될 자리입니다. 네 가지 모두 기술보다 합의의 문제이고, 유지하는 쪽이 훨씬 어렵습니다.",
    smallProjectCost:
      "작은 프로젝트에서는 과합니다. 모듈이 둘셋뿐이면 계약을 설계하고 조회를 조합하는 비용만 남고, 경계로 얻는 것이 거의 없습니다. 다만 비용이 거의 없는 부분은 지금 해도 좋습니다 — 도메인별 패키지 구분과 코드 경계 검사 한 줄은 어느 규모에서나 손해가 아닙니다. 데이터 소유 규칙은 모듈이 넷 이상이고 팀이 둘 이상일 때 도입을 검토할 만합니다.",
  },

  misconceptions: [
    {
      claim: "모듈형 모놀리스는 마이크로서비스로 가기 전의 임시 단계다.",
      verdict: "아니요",
      explanation:
        "많은 시스템에서 종착지입니다. Fowler는 \"The majority of software systems should be built as a single monolithic application\"이라고 했고, \"don't even consider microservices unless you have a system that's too complex to manage as a monolith\"라고도 했습니다. 모듈형 모놀리스는 그 '모놀리스로 관리할 수 있는 상태'를 더 오래 유지하는 방법입니다. 나중에 나누기 쉬워지는 것은 부수 효과이고, 나누지 않기로 하더라도 모듈 경계 자체가 변경 범위를 좁혀 주는 값을 합니다. '언젠가 마이크로서비스로 갈 거니까' 외에 다른 이유가 없다면 도입 동기를 다시 생각해 볼 만합니다.",
    },
    {
      claim: "패키지를 모듈별로 나누고 api/internal을 구분하면 모듈형 모놀리스다.",
      verdict: "아니요",
      explanation:
        "그것은 모듈형 아키텍처까지입니다. 차이는 데이터입니다. 코드 경계가 완벽해도 settlement의 쿼리가 shipments 테이블을 조인하고 있다면, shipping은 테이블 구조를 자유롭게 바꿀 수 없고 나중에 떼어낼 수도 없습니다. import 규칙은 SQL 문자열을 검사하지 않습니다. 확인 방법은 간단합니다 — 각 모듈의 코드에서 다른 모듈 소유 테이블 이름을 grep해 보세요. 결과가 0이 아니면 데이터 경계는 없습니다.",
    },
    {
      claim: "모듈형 모놀리스로 만들면 나중에 마이크로서비스로 쉽게 바꿀 수 있다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "절반이 맞습니다. 분리 작업에서 가장 큰 덩어리인 '어디를 자를지 찾고 데이터를 가르는 일'이 이미 끝나 있고, 보통 그것이 전체의 절반 이상입니다. 하지만 나머지 절반은 그대로 남습니다. 인프로세스 호출이 네트워크 호출이 되면서 실패·타임아웃·재시도·멱등성을 다뤄야 하고, 인프로세스 이벤트가 브로커를 거치면서 유실·중복·순서 문제가 생겨 아웃박스 패턴이 필요해집니다. 모듈을 넘던 트랜잭션은 사가가 되어야 하고, 두 데이터베이스 사이에 최종 일관성이 생깁니다. Fowler가 비용으로 꼽은 Distribution, Eventual Consistency, Operational Complexity는 모듈화로 미리 지불할 수 없는 종류입니다.",
    },
    {
      claim: "모듈형 모놀리스에서는 모듈 간 트랜잭션을 쓰면 안 된다.",
      verdict: "아니요",
      explanation:
        "쓸 수 있고, 그것이 이 구조를 선택하는 큰 이유 중 하나입니다. 주문 저장과 재고 차감을 하나의 커밋으로 묶을 수 있다는 것은 마이크로서비스가 줄 수 없는 가치입니다. 다만 두 가지를 알고 써야 합니다. ① 그 자리는 나중에 분리할 때 사가나 보상 작업이 필요한 지점이므로 목록으로 관리하는 것이 좋습니다. ② 모듈별 DB 계정으로 권한을 분리하는 방식을 선택하면 이 편의가 사라집니다. 즉 '쓰지 말아야 할 것'이 아니라 '쓰고 있다는 것을 알아야 할 것'입니다.",
    },
    {
      claim: "모듈형 모놀리스는 장애 격리를 제공한다.",
      verdict: "아니요",
      explanation:
        "전혀 제공하지 않습니다. 모든 모듈이 같은 프로세스, 같은 힙, 같은 커넥션 풀을 공유합니다. 정산 배치가 메모리를 다 쓰면 주문도 멈추고, 한 모듈의 무한 루프가 전체를 죽입니다. Microsoft Learn이 마이크로서비스의 이점으로 Fault isolation을 따로 꼽는 것이 이 때문입니다. 모듈 경계는 '변경의 영향'을 격리하지 '런타임 장애'를 격리하지 않습니다. 장애 격리가 필요하다면 프로세스를 나눠야 하고, 가장 가벼운 형태가 무거운 작업을 워커로 분리하는 것입니다.",
    },
  ],

  related: [
    {
      slug: "monolith",
      relation:
        "같은 단일 배포 단위입니다. 차이는 모듈 경계와 데이터 소유를 강제하는가입니다.",
    },
    {
      slug: "microservices",
      relation:
        "모듈 경계와 데이터 소유는 공유하고 배포 분리만 하지 않습니다. 그래서 분산의 비용이 없습니다.",
    },
    {
      slug: "modular",
      relation:
        "코드 경계를 강제하는 기법을 그대로 씁니다. 모듈형 모놀리스는 거기에 데이터 소유와 배포 전략을 더한 것입니다.",
    },
    {
      slug: "ddd",
      relation:
        "모듈 경계를 바운디드 컨텍스트에 맞추는 것이 가장 안정적입니다. 기술 기준으로 자른 경계는 자주 흔들립니다.",
    },
    {
      slug: "cqrs",
      relation:
        "모듈을 가로지르는 조회가 필요할 때 읽기 전용 모델을 따로 두는 선택지입니다. 조인을 포기한 대가를 치르는 방법입니다.",
    },
    {
      slug: "event-driven",
      relation:
        "모듈 간 느슨한 연결 수단입니다. 서비스로 나눌 때 이 지점이 그대로 브로커로 바뀝니다.",
    },
  ],

  takeaways: [
    "세 가지 중 둘만 가져옵니다. 모듈 경계와 데이터 소유는 가져오고, 배포 분리는 가져오지 않습니다.",
    "평범한 모듈화와의 차이는 데이터입니다. 다른 모듈 소유 테이블을 조인하지 않는다는 규칙이 지켜지는지가 이 구조의 유일한 판별 기준입니다.",
    "코드 경계 검사와 데이터 경계 검사가 모두 CI에 있어야 합니다. import 규칙은 SQL을 보지 못합니다.",
    "나중에 나누는 작업의 절반이 미리 끝납니다. 나머지 절반(네트워크 실패, 최종 일관성, 운영 복잡도)은 미리 지불할 수 없습니다.",
    "장애 격리와 독립 확장은 제공하지 않습니다. 그 둘이 필요하다면 프로세스를 나눠야 합니다.",
  ],

  quiz: [
    {
      question:
        "팀이 '모듈형 모놀리스로 전환했다'고 선언했습니다. 실제로 그런지 확인하는 가장 결정적인 검사는?",
      options: [
        "모듈별로 api/internal 패키지가 나뉘어 있는지 확인한다.",
        "각 모듈의 코드와 SQL에서 다른 모듈이 소유한 테이블 이름을 검색해, 조인이나 직접 조회가 있는지 확인한다.",
        "모듈 수가 네 개 이상인지 확인한다.",
        "모듈 간 통신이 모두 이벤트로 이뤄지는지 확인한다.",
      ],
      answerIndex: 1,
      explanation:
        "코드 경계(api/internal, import 규칙)는 모듈형 아키텍처까지이고, 모듈형 모놀리스를 가르는 것은 데이터 소유입니다. import 검사는 SQL 문자열을 보지 못하므로, 조인 한 줄로 남의 테이블을 읽는 것을 막지 못합니다. 그리고 그 조인이 쌓이면 소유 모듈은 테이블 구조를 바꿀 수 없고 나중에 떼어낼 수도 없습니다. 모듈 수(세 번째)는 기준이 아니고, 모든 통신을 이벤트로 하는 것(네 번째)은 과한 조건입니다 — 모듈 간 직접 계약 호출은 모듈형 모놀리스에서 정상이고, 오히려 흐름을 추적하기 쉬운 장점이 있습니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "모듈형 모놀리스에서 정산 모듈을 별도 서비스로 떼어냅니다. 데이터 소유가 잘 지켜지고 있었습니다. 이 분리에서 '미리 끝나 있지 않은' 작업은?",
      options: [
        "정산이 어느 테이블을 쓰는지 파악하는 일",
        "정산 코드가 다른 모듈의 엔티티를 import하는 곳을 찾아 제거하는 일",
        "호출 실패와 타임아웃 처리, 이벤트의 유실·중복 대비, 두 데이터베이스 사이의 최종 일관성 설계",
        "정산 모듈의 업무 로직을 다시 작성하는 일",
      ],
      answerIndex: 2,
      explanation:
        "모듈형 모놀리스가 미리 해 두는 것은 '어디를 자를지'와 '데이터를 어떻게 가를지'입니다. 테이블 파악(첫 번째)과 교차 import 제거(두 번째)는 이미 끝나 있고, 업무 로직(네 번째)도 경계 안에서 완결되어 있었다면 그대로입니다. 미리 지불할 수 없는 것은 분산 자체의 비용입니다. 인프로세스 호출이 네트워크 호출이 되면 실패·타임아웃·재시도·멱등성을 다뤄야 하고, 인프로세스 이벤트가 브로커를 거치면 유실과 중복이 생겨 아웃박스 패턴이 필요해지며, 두 데이터베이스 사이에 최종 일관성이 들어옵니다. Fowler가 비용으로 꼽은 Distribution, Eventual Consistency, Operational Complexity가 정확히 이 부분입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
    {
      question:
        "주문 목록에 배송 상태를 함께 보여 주는 화면이 필요합니다. 모듈형 모놀리스에서 가장 적절한 처리는?",
      options: [
        "orders와 shipments를 조인한다. 같은 데이터베이스에 있으므로 가장 빠르다.",
        "shipping 모듈의 공개 계약에 orderId 목록을 한 번에 받아 상태를 돌려주는 메서드를 두고, 애플리케이션에서 조합한다.",
        "주문 목록을 조회한 뒤 각 주문마다 shipping의 단건 조회를 호출한다.",
        "orders 테이블에 배송 상태 컬럼을 추가하고 shipping 모듈이 그것을 갱신한다.",
      ],
      answerIndex: 1,
      explanation:
        "조인(첫 번째)은 가장 빠르지만 데이터 경계를 무너뜨리고, 그 순간 shipments의 스키마가 사실상 공개 API가 됩니다. 건별 호출(세 번째)은 경계는 지키지만 N+1이 되고, 나중에 서비스로 분리하면 N번의 네트워크 호출이 되어 훨씬 나빠집니다 — 그래서 계약을 설계할 때 목록을 한 번에 받는 형태로 두는 것이 중요합니다. 네 번째는 두 모듈이 하나의 테이블에 쓰게 만드는 것이라 소유 규칙을 정면으로 어깁니다. 참고로 성능이 정말 문제가 된다면 조회 전용 읽기 모델을 이벤트로 채우는 선택지가 있고, 그것이 CQRS로 가는 길입니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
  ],

  sources: [
    {
      title: "Microservice Trade-Offs",
      author: "Martin Fowler · 2015-07-01",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith:
        "이 구조의 존재 근거입니다. \"there is no reason, in theory, why a microservices should have stronger module boundaries than a monolith\"가 '프로세스를 나누지 않고도 경계를 얻는다'는 주장의 출처이고, \"it's perfectly possible to have firm module boundaries with a monolith, but it requires discipline\"이 CI 검사가 필요한 이유입니다. \"Monoliths and microservices are not a simple binary choice\"는 이 구조가 중간 지점이라는 설명의 근거이며, 분리 시 지불하는 비용 세 가지(Distribution, Eventual Consistency, Operational Complexity)와 \"You need a mature operations team to manage lots of services\"도 이 글에서 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Premium",
      author: "Martin Fowler · 2015-05-13",
      url: "https://martinfowler.com/bliki/MicroservicePremium.html",
      helpsWith:
        "모놀리스 안의 모듈화를 권하는 근거입니다. \"Yet there's no reason why you can't make a single monolith with well defined module boundaries\", \"Do pay attention to good modularity within that monolith\", \"The majority of software systems should be built as a single monolithic application\", \"don't even consider microservices unless you have a system that's too complex to manage as a monolith\", 복잡도의 원천으로 든 \"dealing with large teams\", 그리고 \"the microservices approach brings a high premium, one that can slow down your development considerably\"를 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Monolith First",
      author: "Martin Fowler · 2015-06-03",
      url: "https://martinfowler.com/bliki/MonolithFirst.html",
      helpsWith:
        "점진적 분리와 경계 발견에 관한 근거입니다. \"A more common approach is to start with a monolith and gradually peel off microservices at the edges\", \"Any refactoring of functionality between services is much harder than it is in a monolith\", \"By building a monolith first, you can figure out what the right boundaries are\"를 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservices",
      author: "James Lewis, Martin Fowler · 2014-03-25",
      url: "https://martinfowler.com/articles/microservices.html",
      helpsWith:
        "데이터 소유 원칙의 근거입니다. \"Microservices prefer letting each service manage its own database\"를 인용했고, 모듈형 모놀리스가 배포를 나누지 않고 이 원칙만 가져온다는 설명에 썼습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservices Architecture Style",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices",
      helpsWith:
        "모듈형 모놀리스가 제공하지 않는 것(Fault isolation, Scalability)과, 제공하지 않아도 되는 것(Versioning — \"Updates to a service must not break services that depend on it\")을 설명하는 데 썼습니다. 본문에 발행일이 없고 메타데이터 갱신일은 2026-08-06입니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "Pattern: Transactional outbox",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/transactional-outbox.html",
      helpsWith:
        "모듈을 서비스로 분리할 때 인프로세스 이벤트에 추가로 필요해지는 것의 근거입니다. \"How to atomically update the database and send messages to a message broker?\"와 \"The Message relay might publish a message more than once\", \"a message consumer must be idempotent\"를 인용했습니다. 이 페이지에는 발행일이 표시되어 있지 않습니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "용어에 관한 참고",
      author: "이 사이트의 편집 주석",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith:
        "'모듈형 모놀리스(Modular Monolith)'라는 용어 자체를 정의한 단일 원문은 이번 조사에서 확인하지 못했습니다. 이 페이지의 설명은 Fowler의 위 글들에서 확인된 문장들 — 모놀리스에서도 단단한 모듈 경계가 가능하다는 것, 그것이 규율을 요구한다는 것, 모놀리스와 마이크로서비스가 이분 선택이 아니라는 것, 서비스가 자기 데이터를 소유한다는 것 — 을 조합해 구성했습니다. 특정 저자의 정의를 인용한 것이 아니라는 점을 밝혀 둡니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
  ],
};
