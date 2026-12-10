import type { Architecture } from "../types";

export const microservices: Architecture = {
  slug: "microservices",
  title: "마이크로서비스 아키텍처",
  englishTitle: "Microservices Architecture",
  domain: "backend",
  category: "system",
  difficulty: "advanced",
  concern: "deployment",
  readingMinutes: 18,

  oneLiner:
    "하나의 애플리케이션을 각자 자기 프로세스로 돌고 독립적으로 배포되는 여러 개의 작은 서비스로 구성하는 방식입니다.",
  solves:
    "하나의 배포 단위가 여러 팀의 속도를 묶고, 한 기능의 장애가 전체를 멈추고, 필요한 부분만 확장할 수 없는 상황을 해결합니다. 대신 분산 시스템의 모든 문제를 떠안습니다.",
  coreIdea:
    "Lewis와 Fowler의 정의가 기준입니다. \"the microservice architectural style is an approach to developing a single application as a suite of small services\", \"each running in its own process and communicating with lightweight mechanisms, often an HTTP resource API\", \"These services are built around business capabilities and independently deployable by fully automated deployment machinery.\" 같은 글이 밝히듯 \"We cannot say there is a formal definition of the microservices architectural style\"이고, 아홉 가지 공통 특징도 \"not all microservice architectures have all the characteristics\"입니다.",
  classificationNote:
    "마이크로서비스는 배포와 운영 단위에 관한 선택입니다. 코드 구성 방식(레이어드·헥사고날·수직 슬라이스)과는 다른 축이고, 통신 방식(동기 요청·응답이냐 이벤트냐)과도 다른 축입니다. 마이크로서비스가 곧 이벤트 기반이라는 말은 틀렸습니다 — Lewis와 Fowler가 가장 흔한 수단으로 든 것은 \"often an HTTP resource API\"입니다. 서비스 하나의 내부는 레이어드일 수도 헥사고날일 수도 있고, 그 선택은 서비스마다 달라도 됩니다.",
  combinesWith: [
    {
      slug: "api-gateway",
      note: "클라이언트가 여러 서비스를 직접 부르지 않도록 단일 진입점을 둡니다. 사실상 기본 구성입니다.",
    },
    {
      slug: "saga",
      note: "서비스를 넘는 트랜잭션을 분산 트랜잭션 없이 처리하는 수단입니다. 데이터를 나눈 대가로 거의 반드시 필요해집니다.",
    },
    {
      slug: "event-driven",
      note: "서비스 간 결합을 줄이는 선택지입니다. 필수가 아니며, 동기 호출만 쓰는 마이크로서비스도 많습니다.",
    },
    {
      slug: "ddd",
      note: "서비스 경계를 어디에 그을지의 후보를 제공합니다. 바운디드 컨텍스트가 가장 자주 쓰이는 기준입니다.",
    },
    {
      slug: "cqrs",
      note: "서비스를 가로지르는 조회가 조인으로 불가능해지므로, 조회 전용 모델을 따로 두는 선택을 자주 하게 됩니다.",
    },
    {
      slug: "hexagonal",
      note: "서비스 하나의 내부 구조로 씁니다. 외부 서비스 호출을 어댑터로 감싸면 테스트가 쉬워집니다.",
    },
  ],

  why: {
    scenario:
      "OMS가 5년 운영되며 개발자가 60명, 팀이 여섯 개가 되었습니다. 문제는 세 가지입니다. ① 배포 — 하나의 파이프라인에 여섯 팀의 변경이 섞이고, 배포 한 번에 50분이 걸리며, 문제가 생기면 누구 변경 때문인지 찾는 데 또 시간이 듭니다. ② 장애 — 정산 배치가 메모리를 다 쓰면 주문도 받지 못합니다. ③ 확장 — 프로모션 때 주문만 20배가 필요한데 전체를 20벌 띄워야 하고, DB 커넥션이 먼저 고갈됩니다. 세 문제 모두 '배포 단위가 하나'라는 사실에서 나옵니다.",
    painPoints: [
      {
        title: "하나의 파이프라인이 모든 팀의 속도 상한이 됩니다",
        detail:
          "Fowler가 복잡도의 원천으로 \"dealing with large teams\"를 든 이유입니다. 팀이 늘어도 배포 창구가 하나면 대기가 길어지고, 한 번에 나가는 변경이 커지고, 되돌리기가 어려워집니다.",
      },
      {
        title: "같은 프로세스라서 장애가 격리되지 않습니다",
        detail:
          "Microsoft Learn이 마이크로서비스의 이점으로 Fault isolation을 따로 꼽는 것이 이 때문입니다. 모놀리스에서는 한 기능의 메모리 누수가 전체를 죽이고, 이것은 코드를 아무리 잘 나눠도 해결되지 않습니다.",
      },
      {
        title: "확장 단위가 전체입니다",
        detail:
          "주문만 늘리고 싶어도 전부 복제됩니다. 자원이 낭비될 뿐 아니라, 모든 인스턴스가 모든 기능의 DB 커넥션을 열기 때문에 데이터베이스가 먼저 포화됩니다.",
      },
      {
        title: "기술 선택이 하나로 묶입니다",
        detail:
          "모든 기능이 같은 언어와 같은 라이브러리 버전을 씁니다. 특정 기능에 더 맞는 기술이 있어도 쓸 수 없고, 업그레이드가 전체에 영향을 줍니다.",
      },
    ],
    resolution:
      "마이크로서비스는 배포 단위를 나눠 이 네 가지를 해결합니다. Fowler가 이점으로 정리한 것은 세 가지입니다 — Strong Module Boundaries(\"Microservices reinforce modular structure, which is particularly important for larger teams\"), Independent Deployment(\"Simple services are easier to deploy\"), Technology Diversity(\"you can mix multiple languages, development frameworks and data-storage technologies\"). 그러나 같은 글이 비용도 세 가지로 정리합니다 — Distribution, Eventual Consistency, Operational Complexity. 그리고 결론은 분명합니다. \"microservices impose a cost on productivity that can only be made up for in more complex systems\", \"So if you can manage your system's complexity with a monolithic architecture then you shouldn't be using microservices.\" 즉 이것은 '더 나은 구조'가 아니라 '복잡도가 임계를 넘었을 때 치르는 거래'입니다.",
  },

  components: [
    {
      name: "서비스 (독립 배포 단위)",
      role:
        "하나의 업무 능력을 담당하며 자기 프로세스로 실행되고 독립적으로 배포됩니다. Lewis와 Fowler의 표현으로 \"services organized around business capability\"이고, 컴포넌트의 정의는 \"a unit of software that is independently replaceable and upgradeable\"입니다.",
      notResponsibleFor: [
        "다른 서비스의 데이터 직접 접근",
        "다른 서비스의 내부 구조",
      ],
      connects:
        "가벼운 수단으로 통신합니다 — \"lightweight mechanisms, often an HTTP resource API\". 메시지 브로커를 쓰기도 하지만 필수는 아닙니다.",
      inOms:
        "주문 서비스, 재고 서비스, 배송 서비스, 정산 서비스가 각각 별도 프로세스로 뜹니다.",
    },
    {
      name: "서비스별 데이터 저장소",
      role:
        "서비스마다 자기 데이터를 소유합니다. Lewis와 Fowler: \"Microservices prefer letting each service manage its own database\". 이것이 서비스 분리의 핵심이자 가장 큰 비용입니다.",
      notResponsibleFor: [
        "서비스를 가로지르는 조인",
        "서비스를 가로지르는 ACID 트랜잭션",
      ],
      connects:
        "다른 서비스의 데이터는 API 호출이나 이벤트로만 얻습니다. 그래서 \"consistency may only be eventual consistency\"가 됩니다.",
      inOms:
        "주문 DB, 재고 DB, 배송 DB가 각각 따로입니다. 주문 목록에 배송 상태를 붙이려면 조인이 아니라 호출이 필요합니다.",
    },
    {
      name: "서비스 간 통신 수단",
      role:
        "동기 요청·응답(HTTP, gRPC)이나 비동기 메시지입니다. Lewis와 Fowler의 원칙은 \"Smart endpoints and dumb pipes\" — 로직을 파이프가 아니라 서비스에 둡니다.",
      notResponsibleFor: [
        "업무 로직 — ESB처럼 중간에 로직을 넣으면 그것이 새로운 모놀리스가 됩니다",
      ],
      connects:
        "동기 호출을 사슬처럼 엮으면 위험합니다. Lewis와 Fowler가 경고한 \"the multiplicative effect of downtime\"입니다 — 각 서비스가 99.9%여도 다섯 개를 거치면 99.5%가 됩니다.",
      inOms:
        "주문이 재고를 HTTP로 호출하고, 배송과 정산에는 이벤트로 알립니다.",
    },
    {
      name: "자동화된 배포 기반",
      role:
        "정의에 포함된 요소입니다 — \"independently deployable by fully automated deployment machinery\". 서비스 수만큼의 빌드·배포·롤백이 자동으로 돌아야 합니다.",
      notResponsibleFor: [],
      connects:
        "Fowler가 든 최소 전제 세 가지가 여기 해당합니다 — \"Rapid provisioning\", \"Basic Monitoring\", \"Rapid application deployment\". 그는 \"if you don't have certain baseline competencies, you shouldn't consider using the microservice style\"이라고 했습니다.",
      inOms:
        "서비스마다 별도 파이프라인, 별도 이미지, 별도 롤백 경로.",
    },
    {
      name: "관측 수단 (로그·메트릭·분산 추적)",
      role:
        "요청 하나가 여러 서비스를 지나므로, 어디서 느려졌고 어디서 실패했는지 알려면 추적이 필요합니다.",
      notResponsibleFor: ["장애 예방 — 보이게 할 뿐입니다"],
      connects:
        "모든 서비스가 같은 상관관계 ID를 전파해야 의미가 있습니다. 하나라도 빠지면 추적이 끊깁니다.",
      inOms:
        "주문 생성 요청 하나가 네 서비스를 지나는 경로를 하나의 트레이스로 봅니다.",
    },
    {
      name: "장애 대비 장치",
      role:
        "타임아웃, 재시도, 서킷 브레이커, 폴백. Lewis와 Fowler는 \"Design for failure\"를 특징 중 하나로 들면서 \"This is a disadvantage compared to a monolithic design as it introduces additional complexity to handle it\"이라고 명시했습니다.",
      notResponsibleFor: [],
      connects:
        "재시도는 중복 처리를 만들므로 멱등성과 짝을 이뤄야 합니다. 하나만 넣으면 더 나빠질 수 있습니다.",
      inOms:
        "재고 서비스가 느릴 때 주문을 실패시킬지, 일단 받고 나중에 확인할지를 업무 규칙으로 정해야 합니다.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 4,
    nodes: [
      {
        id: "client",
        label: "클라이언트",
        sublabel: "웹 · 모바일 · 외부 몰",
        kind: "external",
        col: 0,
        row: 1,
        detail:
          "서비스가 여럿이므로 클라이언트가 어디를 불러야 할지 알아야 합니다. 그 문제 때문에 거의 항상 게이트웨이를 둡니다.",
      },
      {
        id: "gw",
        label: "API 게이트웨이",
        sublabel: "단일 진입점",
        kind: "inbound",
        col: 1,
        row: 1,
        detail:
          "클라이언트가 보는 주소를 하나로 유지하고, 인증과 라우팅을 담당합니다. microservices.io의 표현으로 \"the single entry point for all clients\"입니다. 여기에 업무 로직을 넣기 시작하면 새로운 모놀리스가 됩니다.",
      },
      {
        id: "order",
        label: "주문 서비스",
        sublabel: "독립 프로세스",
        kind: "core",
        col: 2,
        row: 0,
        detail:
          "자기 프로세스로 돌고 독립적으로 배포됩니다. 재고 서비스를 HTTP로 호출하는데, 그 호출은 실패할 수 있고 느릴 수 있습니다.",
      },
      {
        id: "inv",
        label: "재고 서비스",
        sublabel: "독립 프로세스",
        kind: "core",
        col: 2,
        row: 1,
        detail:
          "주문 서비스와 다른 언어로 쓸 수도 있습니다. Fowler가 이점으로 든 Technology Diversity입니다. 다만 그 자유가 실제로 필요한 경우는 생각보다 적습니다.",
      },
      {
        id: "ship",
        label: "배송 서비스",
        sublabel: "독립 프로세스",
        kind: "core",
        col: 2,
        row: 2,
        detail:
          "OrderPlaced 이벤트를 구독합니다. 이 서비스가 다운되어도 주문은 계속 받을 수 있다는 점이 장애 격리의 실제 모습입니다. 대신 배송 생성이 지연되는 상태를 업무가 받아들여야 합니다.",
      },
      {
        id: "broker",
        label: "메시지 브로커",
        sublabel: "비동기 전달",
        kind: "outbound",
        col: 3,
        row: 2,
        detail:
          "필수가 아니라 선택입니다. 동기 HTTP만 쓰는 마이크로서비스도 많습니다. 브로커를 쓰면 결합이 줄지만 유실·중복·순서 문제와 아웃박스 패턴이 따라옵니다.",
      },
      {
        id: "db-order",
        label: "주문 DB",
        sublabel: "주문 서비스 소유",
        kind: "store",
        col: 3,
        row: 0,
        detail:
          "\"Microservices prefer letting each service manage its own database.\" 다른 서비스는 이 DB에 접근하지 않습니다. 그래서 주문·배송을 함께 보는 조회가 조인으로 불가능해집니다.",
      },
      {
        id: "db-inv",
        label: "재고 DB",
        sublabel: "재고 서비스 소유",
        kind: "store",
        col: 3,
        row: 1,
        detail:
          "주문 DB와 물리적으로 다른 데이터베이스입니다. 주문 저장과 재고 차감을 하나의 트랜잭션으로 묶을 수 없고, 그래서 사가가 필요해집니다.",
      },
    ],
    groups: [
      {
        label: "각자 배포 · 각자 데이터 · 각자 확장",
        fromCol: 2,
        toCol: 2,
        fromRow: 0,
        toRow: 2,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "client", to: "gw", kind: "runtime", label: "HTTPS" },
      { from: "gw", to: "order", kind: "runtime", label: "POST /orders" },
      { from: "order", to: "inv", kind: "runtime", label: "HTTP · 실패 가능" },
      { from: "order", to: "broker", kind: "async", label: "OrderPlaced" },
      { from: "broker", to: "ship", kind: "async", label: "구독" },
      { from: "order", to: "db-order", kind: "runtime" },
      { from: "inv", to: "db-inv", kind: "runtime" },
    ],
    dependencyEdges: [
      { from: "gw", to: "order", kind: "dependency", label: "HTTP 계약" },
      { from: "order", to: "inv", kind: "dependency", label: "HTTP 계약" },
      { from: "order", to: "broker", kind: "dependency", label: "이벤트 계약" },
      { from: "ship", to: "broker", kind: "dependency" },
      { from: "order", to: "db-order", kind: "dependency" },
      { from: "inv", to: "db-inv", kind: "dependency" },
    ],
    runtimeNote:
      "모놀리스 그림과 비교해 보면 차이가 분명합니다. 네트워크를 건너는 지점이 두 곳에서 여섯 곳으로 늘었고, 각 지점마다 실패·지연·재시도를 설계해야 합니다. 특히 주문 → 재고 호출을 보세요. 모놀리스에서는 함수 호출이었고 실패하지 않았습니다. 이제는 타임아웃이 나면 '재고가 차감됐는지 모르는' 상태가 생기고, 재시도하면 중복 차감 위험이 생깁니다. Lewis와 Fowler가 경고한 \"the multiplicative effect of downtime\"도 여기서 시작됩니다.",
    dependencyNote:
      "소스 코드 수준의 의존이 사라졌다는 점이 핵심입니다. 주문 서비스는 재고 서비스의 클래스를 import하지 않고 HTTP 계약만 압니다. 그래서 경계가 물리적으로 강제됩니다 — 아무리 급해도 남의 DB를 조인할 수 없습니다. Fowler의 \"Microservices reinforce modular structure\"가 이 뜻입니다. 대신 컴파일러가 더 이상 도와주지 않습니다. 계약이 바뀌었는데 호출하는 쪽을 안 고쳐도 빌드는 통과하고, 운영에서 터집니다. 그래서 계약 테스트와 버전 관리가 필요해집니다 — Microsoft Learn이 과제로 꼽은 \"Updates to a service must not break services that depend on it\"입니다.",
    altText:
      "왼쪽에 클라이언트, 그 다음 API 게이트웨이가 있습니다. 가운데 열에 주문·재고·배송 서비스가 각각 독립 프로세스로 있고, 오른쪽에 주문 DB와 재고 DB가 서비스별로 따로, 그리고 메시지 브로커가 있습니다. 주문은 재고를 HTTP로 호출하고 배송에는 브로커를 통해 이벤트로 알립니다. 서비스가 다른 서비스의 데이터베이스에 연결되는 선은 없습니다.",
  },

  flow: [
    {
      id: "ms1",
      title: "게이트웨이가 요청을 받아 라우팅",
      actor: "클라이언트 → API 게이트웨이",
      what: "인증을 확인하고 주문 서비스로 전달합니다.",
      data: "HTTP 요청. 게이트웨이가 토큰을 검증하고 사용자 정보를 헤더에 붙입니다.",
      codeLocation: "게이트웨이 라우팅 설정",
      failure:
        "게이트웨이가 단일 실패 지점이 됩니다. 이중화가 필수이고, 여기가 느려지면 모든 요청이 느려집니다.",
      highlight: "gw",
    },
    {
      id: "ms2",
      title: "주문 서비스가 재고 서비스를 호출",
      actor: "주문 서비스 → 재고 서비스",
      what: "HTTP로 재고를 확인하고 차감 요청을 보냅니다. 타임아웃과 재시도 정책이 필요합니다.",
      data: "JSON 요청·응답. 직렬화와 네트워크 지연이 발생합니다.",
      codeLocation: "order/client/InventoryClient.java",
      failure:
        "여기가 이 구조에서 가장 중요한 지점입니다. 타임아웃이 나면 '차감됐는지 모름' 상태가 되고, 재시도하면 중복 차감 위험이 생깁니다. 그래서 요청에 멱등성 키를 넣고 재고 서비스가 중복을 거르게 해야 합니다.",
      highlight: "inv",
    },
    {
      id: "ms3",
      title: "각자 자기 DB에 저장 — 트랜잭션은 따로",
      actor: "주문 서비스 → 주문 DB",
      what: "주문을 저장합니다. 재고 차감은 다른 DB에서 이미 일어났거나 실패했습니다.",
      data: "주문 DB에만 쓰기. 재고 DB와 원자적으로 묶이지 않습니다.",
      codeLocation: "order/repository/OrderRepository.java",
      failure:
        "재고는 차감됐는데 주문 저장이 실패하는 경우가 실제로 생깁니다. 보상 작업으로 재고를 되돌려야 하고, 그 설계가 사가입니다. microservices.io의 표현으로 \"the changes made by the completed steps are undone by compensating transactions\"입니다.",
      highlight: "db-order",
    },
    {
      id: "ms4",
      title: "이벤트 발행 — 커밋과 원자적이지 않음",
      actor: "주문 서비스 → 브로커",
      what: "OrderPlaced를 발행합니다. 배송과 정산이 구독합니다.",
      data: "이벤트 메시지. 주문 객체 전체가 아니라 필요한 최소한만 담습니다.",
      codeLocation: "order/messaging/OrderEventPublisher.java",
      failure:
        "DB 커밋과 메시지 발행 사이에 장애가 나면 둘이 어긋납니다. microservices.io의 지적대로 \"sending a message in the middle of a transaction is not reliable\"이고, 그래서 아웃박스 패턴이 필요합니다 — 메시지를 같은 트랜잭션으로 DB에 먼저 저장하고 별도 프로세스가 전송합니다.",
      highlight: "broker",
    },
    {
      id: "ms5",
      title: "배송 서비스가 이벤트를 받아 처리",
      actor: "브로커 → 배송 서비스",
      what: "Shipment를 만듭니다. 주문 서비스는 이 처리가 끝났는지 모릅니다.",
      data: "이벤트 → 배송 DB.",
      codeLocation: "shipping/consumer/OrderPlacedConsumer.java",
      failure:
        "같은 메시지가 두 번 올 수 있습니다. 아웃박스 문서의 표현으로 \"The Message relay might publish a message more than once\"이고, 따라서 \"a message consumer must be idempotent\"입니다. orderId로 중복을 거르지 않으면 배송이 두 번 생깁니다.",
      highlight: "ship",
    },
    {
      id: "ms6",
      title: "조회는 조인이 아니라 조합으로",
      actor: "게이트웨이 또는 BFF",
      what: "주문 목록에 배송 상태를 붙이려면 두 서비스를 호출해 애플리케이션에서 합칩니다.",
      data: "두 번의 HTTP 호출 결과를 조합.",
      codeLocation: "gateway/OrderListAggregator.java",
      failure:
        "두 시점의 데이터가 섞이고, 한쪽이 느리면 전체가 느려지고, 건별로 호출하면 N번의 네트워크 왕복이 됩니다. 이 문제가 커지면 조회 전용 모델을 따로 만들게 되고, 그것이 CQRS입니다.",
      highlight: "gw",
    },
  ],

  directory: {
    tree: [
      { path: "oms-order-service/", depth: 0, kind: "dir", note: "독립 저장소 또는 모노레포 하위" },
      { path: "src/main/java/.../order/", depth: 1, kind: "dir" },
      { path: "api/OrderController.java", depth: 2, kind: "file", note: "이 서비스의 HTTP API" },
      { path: "domain/", depth: 2, kind: "dir" },
      { path: "client/InventoryClient.java", depth: 2, kind: "file", note: "남의 서비스 호출" },
      { path: "messaging/OrderEventPublisher.java", depth: 2, kind: "file" },
      { path: "repository/OutboxRepository.java", depth: 2, kind: "file", note: "아웃박스" },
      { path: "db/migration/", depth: 1, kind: "dir", note: "이 서비스의 DB만" },
      { path: "Dockerfile", depth: 1, kind: "file", note: "서비스마다 하나" },
      { path: ".github/workflows/deploy.yml", depth: 1, kind: "file", note: "파이프라인도 하나씩" },
      { path: "contracts/order-api.yaml", depth: 1, kind: "file", note: "공개 계약 명세" },
      { path: "oms-inventory-service/", depth: 0, kind: "dir", note: "완전히 별개" },
      { path: "oms-shipping-service/", depth: 0, kind: "dir" },
      { path: "oms-gateway/", depth: 0, kind: "dir" },
    ],
    rationale: [
      {
        title: "서비스마다 최상위 폴더(또는 저장소)가 따로인 이유",
        detail:
          "독립 배포가 정의의 일부이므로 빌드와 배포가 서비스마다 완결되어야 합니다. 저장소를 나눌지 모노레포로 둘지는 별개 선택입니다 — 모노레포로 두면 변경을 한눈에 보기 쉽고, 저장소를 나누면 소유권과 권한이 분명해집니다. 중요한 것은 '서비스 A를 빌드하는 데 서비스 B의 코드가 필요하지 않다'는 상태입니다.",
      },
      {
        title: "client/ 폴더가 있는 이유",
        detail:
          "모놀리스에서는 다른 모듈을 직접 호출했지만, 이제는 HTTP 클라이언트가 필요합니다. 이 폴더가 '분산 비용이 코드로 나타나는 자리'입니다 — 타임아웃, 재시도, 서킷 브레이커, 직렬화가 전부 여기 들어갑니다. 모놀리스에는 존재하지 않던 코드입니다.",
      },
      {
        title: "OutboxRepository가 있는 이유",
        detail:
          "DB 커밋과 이벤트 발행을 원자적으로 하려면 메시지를 같은 트랜잭션에 저장해야 합니다. microservices.io의 표현으로 \"first store the message in the database as part of the transaction that updates the business entities\"이고, \"A separate process then sends the messages to the message broker\"입니다. 모놀리스에서는 필요 없던 테이블과 프로세스가 하나씩 더 생기는 것입니다.",
      },
      {
        title: "contracts/ 가 별도로 있는 이유",
        detail:
          "컴파일러가 더 이상 계약 위반을 잡아 주지 않습니다. OpenAPI 명세나 스키마를 두고 계약 테스트를 돌려야 '내가 바꾼 응답이 누군가를 깨뜨리는지'를 배포 전에 알 수 있습니다. Microsoft Learn이 과제로 꼽은 Versioning — \"Updates to a service must not break services that depend on it\" — 에 대한 대응입니다.",
      },
    ],
    alternatives:
      "저장소 전략(모노레포 vs 멀티레포), 통신 방식(동기 HTTP·gRPC vs 비동기 메시지), 데이터 접근(서비스별 DB vs 서비스별 스키마), 배포 방식(쿠버네티스 vs 서버리스 함수) 모두 별도 선택입니다. 서비스 수에도 정답이 없습니다 — Fowler는 사례의 편차로 \"a team of 60 with 20 services to a team of 4 with 200 services\"를 들었고, 이것은 기준이 아니라 편차의 예시입니다. 그는 서비스 크기가 비용에 미치는 영향에 대해서도 \"It's not clear to what degree service size affects the premium\"이라고 썼습니다. 팀 크기에 대해 참조할 만한 것은 \"The largest sizes reported follow Amazon's notion of the Two Pizza Team\" 정도입니다.",
    caveat:
      "폴더나 저장소를 나눴다고 마이크로서비스가 되는 것이 아닙니다. 가장 흔한 실패는 '분산된 모놀리스'입니다 — 서비스는 나뉘었는데 모두가 같은 데이터베이스를 쓰거나, 하나를 배포하려면 다른 것도 같이 배포해야 하는 상태입니다. 세 가지로 확인할 수 있습니다. ① 서비스 하나만 배포할 수 있는가. ② 서비스 하나가 죽어도 나머지가 동작하는가(최소한 기능 축소 형태로라도). ③ 다른 서비스의 DB에 직접 연결하는 곳이 없는가. 셋 중 하나라도 '아니오'라면 분산의 비용은 전부 지불하면서 이점은 받지 못하는 상태이고, 그것은 모놀리스보다 나쁩니다.",
  },

  code: {
    intro:
      "모놀리스 페이지의 OrderService와 같은 업무를 마이크로서비스로 구현합니다. 코드를 나란히 놓고 보면 차이가 분명해집니다 — 모놀리스에서 @Transactional 한 줄이던 것이 여기서는 클라이언트, 멱등성 키, 아웃박스, 보상 작업으로 흩어집니다. 길이가 서너 배가 되는 것이 분산의 비용이 코드로 나타난 모습입니다.",

    howToRun:
      "서비스 수만큼 프로세스를 띄워야 합니다. 로컬에서는 docker compose로 서비스들과 데이터베이스들과 브로커를 함께 올리는 것이 일반적입니다. 이것이 Microsoft Learn이 과제로 꼽은 \"Development and testing: Existing tools aren't always designed to work with service dependencies\"의 구체적인 모습입니다 — 모놀리스에서는 명령 하나면 되던 일입니다.",
    omitted: [
      "인증·인가 — 보통 게이트웨이에서 처리하고 서비스는 검증된 신원을 받습니다",
      "서킷 브레이커 — 재시도만으로는 장애가 번지는 것을 막지 못합니다",
      "분산 추적 — 상관관계 ID 전파가 실제로는 필수입니다",
      "계약 테스트",
      "아웃박스 릴레이 프로세스의 구현",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상. 서비스마다 별도 프로젝트, 별도 데이터베이스.",
        files: [
      {
        path: "order-service/application/PlaceOrderService.java",
        lang: "java",
        does:
          "모놀리스의 OrderService와 같은 일을 합니다. 다만 트랜잭션이 하나가 아니므로 실패 처리가 전부 명시적입니다.",
        connects:
          "InventoryClient로 재고 서비스를 호출하고, OutboxRepository로 이벤트를 남깁니다. 배송 서비스는 직접 모릅니다.",
        principle:
          "모놀리스 코드와 나란히 보세요. 거기서는 @Transactional 한 줄이 세 모듈의 작업을 묶었습니다. 여기서는 ① 멱등성 키를 만들어 넘기고, ② 재고 호출 실패를 명시적으로 처리하고, ③ 주문 저장이 실패하면 재고를 되돌리는 보상 작업을 하고, ④ 이벤트를 아웃박스에 남깁니다. 네 가지 모두 모놀리스에는 없던 코드입니다. 특히 catch 블록의 보상 작업을 보세요 — microservices.io의 표현으로 \"rather than relying on the automatic rollback feature of ACID transactions\" 직접 되돌리는 것이고, 그 보상 자체도 실패할 수 있어서 완전하지 않습니다.",
        production:
          "보상 작업이 실패하면 재고가 묶인 채 남습니다. 실무에서는 보상 실패를 기록하고 재시도하는 별도 경로나, 주기적으로 불일치를 찾아 정리하는 배치를 둡니다. 그리고 이 흐름은 격리가 없습니다 — microservices.io의 표현으로 \"Lack of isolation (the 'I' in ACID)\"이고, 재고를 차감한 시점과 주문을 확정한 시점 사이에 다른 사가가 그 데이터를 볼 수 있습니다.",
        highlightLines: [18, 19, 20, 35, 36, 37],
        highlightNote:
          "모놀리스에는 없던 두 가지입니다. 재시도용 멱등성 키, 그리고 재고 DB를 포함하지 못하는 트랜잭션 경계.",
        code: `package com.example.oms.order.application;

import com.example.oms.order.client.InventoryClient;
import com.example.oms.order.domain.*;
import com.example.oms.order.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class PlaceOrderService {
    private final OrderRepository orders;
    private final OutboxRepository outbox;
    private final InventoryClient inventory;   // HTTP 클라이언트. 실패할 수 있다.

    public Order place(PlaceOrderCommand command) {
        // 1) 멱등성 키. 재시도가 중복 차감이 되지 않게 한다.
        //    모놀리스에는 없던 개념이다.
        String reservationId = UUID.randomUUID().toString();

        // 2) 재고 서비스 호출. 네트워크를 건넌다.
        InventoryClient.ReserveResult reserved;
        try {
            reserved = inventory.reserve(reservationId, command.items());
        } catch (InventoryClient.Unavailable e) {
            // 타임아웃이면 "차감됐는지 모르는" 상태다.
            // 주문을 거절할지, 일단 받고 나중에 확인할지는 업무 결정이다.
            throw new OrderRejectedException("재고 확인 불가", e);
        }
        if (!reserved.success()) {
            throw new InsufficientStockException(reserved.shortages());
        }

        try {
            // 3) 주문 저장과 아웃박스 기록은 같은 트랜잭션.
            //    재고 DB는 여기 포함되지 않는다.
            return saveWithOutbox(command, reservationId);
        } catch (RuntimeException e) {
            // 4) 보상 작업. ACID 롤백이 아니라 직접 되돌린다.
            //    이 호출 자체도 실패할 수 있어서 완전하지 않다.
            inventory.cancelReservation(reservationId);
            throw e;
        }
    }

    @Transactional
    protected Order saveWithOutbox(PlaceOrderCommand command, String reservationId) {
        Order order = Order.place(command.mallId(), command.customerId(),
                command.items(), reservationId);
        orders.save(order);

        // 커밋과 발행을 원자적으로 만들기 위해 메시지를 DB에 먼저 쓴다.
        // 별도 릴레이 프로세스가 이것을 읽어 브로커로 보낸다.
        outbox.append("OrderPlaced", order.id(),
                OrderPlacedPayload.from(order, command.shippingAddress()));

        return order;
    }
}`,
      },
      {
        path: "order-service/client/InventoryClient.java",
        lang: "java",
        does:
          "재고 서비스를 HTTP로 호출합니다. 모놀리스에는 존재하지 않던 파일입니다.",
        connects:
          "재고 서비스의 공개 HTTP 계약만 압니다. 그쪽 클래스를 import하지 않습니다.",
        principle:
          "이 파일 전체가 '분산의 비용'입니다. 모놀리스에서는 stockService.check(items) 한 줄이었습니다. 여기에는 타임아웃, 재시도, 멱등성 키 전파, 상태 코드 해석, 직렬화가 들어 있고, 그래도 아직 서킷 브레이커와 분산 추적은 빠져 있습니다. Fowler가 \"Distributed systems are harder to program, since remote calls are slow and always at risk of failure\"라고 한 것이 코드로는 이렇게 보입니다. 또 재시도가 멱등성 키와 짝을 이룬다는 점을 보세요 — 키 없이 재시도만 넣으면 중복 차감이 생겨 더 나빠집니다.",
        production:
          "서킷 브레이커가 필요합니다. 재고 서비스가 완전히 죽었을 때 재시도만 하면 요청이 쌓이고 주문 서비스의 스레드가 고갈되어 장애가 번집니다. 그리고 타임아웃 값은 상대의 지연 분포를 보고 정해야 하며, 너무 짧으면 멀쩡한 요청을 실패시키고 너무 길면 장애를 늦게 감지합니다.",
        highlightLines: [21, 22, 23, 24, 25],
        highlightNote:
          "멱등성 키를 헤더로 보내는 부분입니다. 이게 없으면 재시도가 이중 차감이 됩니다.",
        code: `package com.example.oms.order.client;

import org.springframework.stereotype.Component;
import java.net.http.*;
import java.net.URI;
import java.time.Duration;
import java.util.List;

/**
 * 모놀리스에는 없던 파일이다.
 * 여기 있는 모든 코드가 "분산의 비용"이다.
 */
@Component
public class InventoryClient {
    private static final Duration TIMEOUT = Duration.ofMillis(800);
    private static final int MAX_ATTEMPTS = 3;

    private final HttpClient http;
    private final String baseUrl;

    public ReserveResult reserve(String reservationId, List<Item> items) {
        // 멱등성 키를 헤더로 보낸다.
        // 재고 서비스가 같은 키의 요청을 두 번 처리하지 않도록.
        // 이 키가 없으면 아래 재시도가 중복 차감을 만든다.
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl + "/reservations"))
                .timeout(TIMEOUT)
                .header("Content-Type", "application/json")
                .header("Idempotency-Key", reservationId)
                .POST(HttpRequest.BodyPublishers.ofString(toJson(items)))
                .build();

        RuntimeException last = null;
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                HttpResponse<String> response =
                        http.send(request, HttpResponse.BodyHandlers.ofString());

                if (response.statusCode() == 200) return parse(response.body());
                if (response.statusCode() == 409) return ReserveResult.insufficient(
                        parseShortages(response.body()));

                // 5xx는 재시도 대상, 4xx는 아니다
                if (response.statusCode() < 500) {
                    throw new IllegalStateException("재고 서비스 거절: "
                            + response.statusCode());
                }
                last = new Unavailable("재고 서비스 오류: " + response.statusCode());
            } catch (java.io.IOException | InterruptedException e) {
                last = new Unavailable("재고 서비스 연결 실패", e);
            }
            sleepBackoff(attempt);   // 지수 백오프
        }
        throw last;
    }

    public void cancelReservation(String reservationId) {
        // 보상 작업. 이 호출도 실패할 수 있다.
        // 실패하면 재고가 묶인 채 남으므로 기록하고 재시도해야 한다.
    }

    public static class Unavailable extends RuntimeException { /* ... */ }
    public record ReserveResult(boolean success, List<Shortage> shortages) {
        public record Shortage(String productId, int requested, int available) {}
        static ReserveResult insufficient(List<Shortage> s) {
            return new ReserveResult(false, s);
        }
    }
    public record Item(String productId, int quantity) {}
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript / Express",
        stack: "Node.js 20+ · Express 5 (expressjs.com 기준 5.3.0, 2026-12-08 확인). 서비스마다 별도 프로세스.",
        files: [
      {
        path: "inventory-service/reservations.js",
        lang: "javascript",
        does:
          "재고 예약 요청을 받습니다. 멱등성 키로 중복 요청을 거릅니다.",
        connects:
          "주문 서비스가 HTTP로 호출합니다. 주문 서비스의 코드를 전혀 모릅니다.",
        principle:
          "호출하는 쪽이 재시도하면 같은 요청이 두 번 옵니다. 그래서 받는 쪽이 멱등해야 합니다 — 같은 키의 요청을 두 번째 받으면 처리하지 않고 첫 번째 결과를 그대로 돌려줍니다. 이 짝이 맞지 않으면 재시도가 중복 차감을 만들고, 그것은 재시도를 아예 안 하는 것보다 나쁩니다. 아웃박스 문서의 표현 \"a message consumer must be idempotent\"가 메시지뿐 아니라 HTTP 호출에도 그대로 적용되는 이유입니다.",
        production:
          "멱등성 기록에는 만료가 필요합니다. 무한정 쌓이면 테이블이 커지고, 너무 짧으면 늦은 재시도를 중복 처리합니다. 보통 24시간 정도를 둡니다. 그리고 조건부 UPDATE(WHERE available >= ?)로 동시 요청에서 음수 재고가 되지 않게 해야 합니다.",
        highlightLines: [11, 12, 13, 14],
        highlightNote:
          "같은 키의 두 번째 요청을 다시 처리하지 않고 첫 결과를 그대로 돌려주는 부분입니다.",
        code: `'use strict';

const express = require('express');

function createReservationRouter({ db }) {
  const router = express.Router();

  router.post('/reservations', async (req, res, next) => {
    try {
      const key = req.get('Idempotency-Key');
      if (!key) return res.status(400).json({ code: 'MISSING_IDEMPOTENCY_KEY' });

      // 호출하는 쪽이 재시도하면 같은 요청이 두 번 온다.
      // 두 번째는 처리하지 않고 첫 번째 결과를 그대로 준다.
      const previous = await db.findReservation(key);
      if (previous) return res.status(previous.status).json(previous.body);

      const result = await db.transaction(async (tx) => {
        const shortages = [];
        for (const item of req.body.items) {
          // 조건부 UPDATE. 동시 요청에서 음수 재고를 막는다.
          const updated = await tx.query(
            'UPDATE stocks SET available = available - $2 ' +
              'WHERE product_id = $1 AND available >= $2 RETURNING available',
            [item.productId, item.quantity]
          );
          if (updated.length === 0) {
            const row = await tx.query(
              'SELECT available FROM stocks WHERE product_id = $1',
              [item.productId]
            );
            shortages.push({
              productId: item.productId,
              requested: item.quantity,
              available: row.length ? Number(row[0].available) : 0,
            });
          }
        }

        if (shortages.length > 0) throw Object.assign(
          new Error('INSUFFICIENT'), { shortages });

        await tx.insertReservation(key, req.body.items);
        return { status: 200, body: { success: true } };
      });

      await db.rememberIdempotent(key, result);   // 다음 재시도를 위해
      res.status(result.status).json(result.body);
    } catch (err) {
      if (err.message === 'INSUFFICIENT') {
        const body = { success: false, shortages: err.shortages };
        await db.rememberIdempotent(req.get('Idempotency-Key'),
          { status: 409, body });
        return res.status(409).json(body);
      }
      next(err);
    }
  });

  return router;
}

module.exports = { createReservationRouter };`,
      },
      {
        path: "order-service/outboxRelay.js",
        lang: "javascript",
        does:
          "아웃박스 테이블을 읽어 브로커로 보냅니다. 별도 프로세스로 돕니다.",
        connects:
          "주문 서비스가 트랜잭션 안에서 아웃박스에 쓰고, 이 릴레이가 읽어서 보냅니다.",
        principle:
          "이 프로세스가 존재하는 이유는 하나입니다 — DB 커밋과 메시지 발행을 원자적으로 할 방법이 없기 때문입니다. microservices.io의 표현으로 \"If the database transaction commits then the messages must be sent\"이고 \"if the database rolls back, the messages must not be sent\"인데, 둘을 직접 묶을 수 없으니 메시지를 DB에 먼저 쓰는 것입니다. 그리고 보장은 '정확히 한 번'이 아닙니다 — 보낸 뒤 표시하기 전에 죽으면 다시 보내므로, 받는 쪽이 멱등해야 합니다. 모놀리스에서는 이 파일도, 이 테이블도, 이 고민도 없었습니다.",
        production:
          "폴링 간격이 지연과 DB 부하의 트레이드오프입니다. 더 나은 방법으로 DB의 변경 로그를 읽는 방식(트랜잭션 로그 테일링)이 있고, microservices.io도 관련 패턴으로 \"Transaction log tailing\"과 \"Polling publisher\"를 듭니다. 그리고 이 릴레이가 죽으면 이벤트가 멈추므로 모니터링 대상입니다.",
        highlightLines: [12, 13, 14],
        highlightNote:
          "보낸 뒤 표시하기 전에 죽으면 같은 메시지를 다시 보냅니다. 받는 쪽이 멱등해야 하는 이유입니다.",
        code: `'use strict';

// 주문 서비스와 별개로 도는 프로세스.
// 모놀리스에는 존재하지 않던 구성 요소다.
async function runOutboxRelay({ db, broker, intervalMs = 500 }) {
  for (;;) {
    try {
      const batch = await db.query(
        'SELECT id, type, aggregate_id, payload FROM outbox ' +
          'WHERE sent_at IS NULL ORDER BY id LIMIT 100'
      );

      for (const row of batch) {
        // 보낸 뒤 표시하기 전에 죽으면 다시 보낸다.
        // 그래서 보장은 "최소 한 번"이고,
        // 받는 쪽이 멱등하지 않으면 중복 처리가 생긴다.
        await broker.publish(row.type, {
          messageId: String(row.id),       // 수신 측 중복 제거용
          aggregateId: row.aggregate_id,
          ...JSON.parse(row.payload),
        });

        await db.query('UPDATE outbox SET sent_at = now() WHERE id = $1',
          [row.id]);
      }
    } catch (err) {
      // 릴레이가 멈추면 이벤트가 멈춘다. 반드시 모니터링 대상이다.
      console.error('[outbox-relay]', err);
    }

    await new Promise((r) => setTimeout(r, intervalMs));
  }
}

module.exports = { runOutboxRelay };

// ── shipping-service/consumer.js (받는 쪽) ─────────────
'use strict';

function createOrderPlacedConsumer({ db }) {
  return async function onOrderPlaced(message) {
    // 같은 메시지가 두 번 올 수 있다. 반드시 걸러야 한다.
    const seen = await db.wasProcessed(message.messageId);
    if (seen) return;

    await db.transaction(async (tx) => {
      await tx.insertShipment({
        orderId: message.orderId,
        address: message.shippingAddress,
        items: message.items,
      });
      // 처리 기록을 같은 트랜잭션에 남긴다.
      await tx.markProcessed(message.messageId);
    });
  };
}

module.exports = { createOrderPlacedConsumer };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "independent-deploy",
      trigger:
        "정산 로직에 급한 수정이 필요합니다. 다른 팀의 변경과 섞이지 않고 바로 내보내야 합니다.",
      before:
        "정산 서비스가 독립 저장소와 독립 파이프라인을 갖고 있습니다.",
      impactPoint: "정산 서비스 하나.",
      touched: [
        {
          path: "settlement-service/**",
          why: "코드를 고치고 그 서비스만 테스트하고 그 서비스만 배포합니다.",
        },
      ],
      untouched: [
        {
          path: "order-service, inventory-service, shipping-service",
          why: "HTTP 계약과 이벤트 계약이 그대로면 재배포할 이유가 없습니다.",
        },
      ],
      caveat:
        "'계약이 그대로면'이 조건입니다. 응답에 필드를 추가하는 것은 보통 안전하지만, 필드를 없애거나 의미를 바꾸거나 상태 코드를 바꾸면 호출하는 쪽이 깨집니다. 그리고 컴파일러가 잡아 주지 않으므로 운영에서 터집니다 — Microsoft Learn이 과제로 꼽은 \"Updates to a service must not break services that depend on it\"입니다. 그래서 계약 테스트를 돌리고, 바꿀 때는 기존 것을 남긴 채 새 것을 추가한 뒤 사용처가 모두 옮겨 간 다음 제거하는 단계를 밟습니다. 이 절차가 마이크로서비스 운영 비용의 상당 부분입니다.",
      condition:
        "서비스가 다른 서비스와 데이터베이스를 공유하지 않을 것. 공유한다면 스키마 변경이 다른 서비스의 배포를 요구하게 되고, 그것이 '분산된 모놀리스'입니다.",
      versus:
        "모놀리스였다면 전체 테스트를 통과하고 전체를 재배포해야 하며, 그 배포에 다른 팀의 변경이 섞입니다. 이 차이가 마이크로서비스를 선택하는 가장 흔한 실질적 이유입니다.",
    },
    {
      id: "partial-scale",
      trigger: "프로모션으로 주문만 20배가 됩니다. 정산과 배송은 평소와 같습니다.",
      before: "서비스마다 자기 인스턴스와 자기 데이터베이스를 갖고 있습니다.",
      impactPoint: "주문 서비스와 그 데이터베이스.",
      touched: [
        {
          path: "주문 서비스 인스턴스 수",
          why: "주문 서비스만 20배로 늘립니다.",
        },
        {
          path: "재고 서비스",
          why: "주문이 재고를 호출하므로 함께 늘려야 합니다. 호출 사슬을 따라 확장 범위가 번집니다.",
        },
      ],
      untouched: [
        {
          path: "정산 서비스, 배송 서비스",
          why: "주문 폭증이 이들에게는 이벤트 처리량으로만 나타나고, 비동기라서 완만하게 흡수됩니다.",
        },
      ],
      caveat:
        "'필요한 것만 늘린다'는 이점에 두 가지 단서가 있습니다. ① 동기 호출 사슬을 따라 확장이 번집니다. 주문을 늘리면 주문이 부르는 재고도 늘려야 하고, 재고가 부르는 무언가가 있으면 그것도 늘려야 합니다. 그리고 사슬이 길수록 Lewis와 Fowler가 경고한 \"the multiplicative effect of downtime\"이 커집니다. ② 비동기 구독자는 즉시 늘지 않아도 되지만, 처리가 밀리면 이벤트가 쌓이고 배송 생성이 수십 분 지연됩니다. 그 지연을 업무가 받아들일 수 있는지가 설계 조건입니다. 또 하나 — 이 이점을 누리려면 평소에 여러 서비스를 운영하는 비용을 계속 지불해야 합니다. 1년에 두세 번의 프로모션을 위해 그 비용을 낼지가 실제 판단입니다.",
      condition:
        "서비스가 상태를 갖지 않을 것, 그리고 각 서비스의 데이터베이스가 그 부하를 감당할 것.",
      versus:
        "모놀리스에서는 전체를 20벌 띄워야 하고 DB 커넥션이 먼저 고갈됩니다. 다만 모놀리스에서도 캐시와 읽기 복제본으로 상당히 밀어낼 수 있으므로, 확장만을 이유로 나누기 전에 그쪽을 먼저 시도할 가치가 있습니다.",
    },
    {
      id: "cross-service-query",
      trigger:
        "주문 목록에 배송 상태와 정산 완료 여부를 함께 보여 달라는 요구가 들어왔습니다.",
      before:
        "주문·배송·정산 데이터가 서로 다른 데이터베이스에 있습니다.",
      impactPoint:
        "조인이 불가능하므로 조회 전략을 새로 설계해야 합니다.",
      touched: [
        {
          path: "각 서비스의 조회 API",
          why: "목록을 한 번에 받는 메서드를 추가합니다. 건별 호출은 N번의 네트워크 왕복이 됩니다.",
        },
        {
          path: "게이트웨이 또는 BFF",
          why: "세 호출의 결과를 조합합니다. 한쪽이 느리면 전체가 느려지므로 타임아웃과 부분 응답을 설계해야 합니다.",
        },
      ],
      untouched: [
        {
          path: "각 서비스의 내부 로직",
          why: "조회 메서드만 추가하고 저장 구조는 그대로입니다.",
        },
      ],
      caveat:
        "모놀리스에서 조인 한 줄이던 것이 여기서는 설계 과제가 됩니다. 선택지는 세 가지이고 각각 대가가 다릅니다. ① 호출 조합 — 간단하지만 느리고, 세 시점의 데이터가 섞이고, 한 서비스가 죽으면 화면이 깨집니다. ② 조회 전용 모델을 만들고 이벤트로 채우기 — 빠르지만 만들 것이 많고 최종 일관성이 생깁니다. microservices.io가 CQRS의 해법으로 든 \"Define a view database, which is a read-only 'replica' that is designed specifically to support that query\"가 이것이고, 같은 페이지가 단점으로 \"Replication lag/eventually consistent views\"를 듭니다. ③ 요약 데이터를 주문 서비스가 이벤트로 받아 자기 DB에 복제해 두기 — 조회는 빠르지만 중복 데이터를 관리해야 합니다. 어느 쪽이든 모놀리스의 조인보다 훨씬 비쌉니다. 이런 요구가 많은 업무라면 그 자체가 '아직 나눌 때가 아니다'의 신호일 수 있습니다.",
      condition:
        "조회 요구의 빈도와 허용 지연이 명확할 것. 실시간 정확성이 필요한지 몇 초 지연이 괜찮은지에 따라 선택이 달라집니다.",
      versus:
        "모놀리스였다면 조인 한 줄이고 10분이면 끝납니다. 모듈형 모놀리스였다면 계약 호출 조합이지만 적어도 네트워크는 건너지 않습니다. 마이크로서비스에서만 이것이 아키텍처 결정이 됩니다.",
    },
  ],

  pros: [
    {
      claim: "서비스별로 독립 배포할 수 있습니다",
      because:
        "Fowler가 이점으로 든 Independent Deployment입니다 — \"Simple services are easier to deploy\". 팀마다 자기 속도로 배포할 수 있어, 하나의 파이프라인이 모든 팀의 상한이 되는 문제가 사라집니다. 팀이 많을수록 가치가 커집니다.",
      unless:
        "서비스들이 같은 DB를 쓰거나 계약이 자주 함께 바뀌면 결국 함께 배포하게 됩니다. 그 상태가 '분산된 모놀리스'이고, 비용만 지불하는 최악의 구성입니다.",
    },
    {
      claim: "경계가 물리적으로 강제됩니다",
      because:
        "Fowler: \"Microservices reinforce modular structure, which is particularly important for larger teams.\" 다른 서비스의 내부를 import할 방법이 아예 없고 남의 DB를 조인할 수도 없습니다. 규율이 필요 없다는 것이 모듈형 모놀리스와의 실질적 차이입니다.",
      unless:
        "Fowler 본인이 단서를 달았습니다 — \"there is no reason, in theory, why a microservices should have stronger module boundaries than a monolith.\" 경계는 프로세스 분리의 부산물이지 목적이 아니고, 경계만 원한다면 더 싼 방법이 있습니다.",
    },
    {
      claim: "장애가 격리됩니다",
      because:
        "다른 프로세스에 있으므로 정산 서비스가 죽어도 주문은 계속 받습니다. Microsoft Learn이 Fault isolation을 이점으로 꼽는 것이 이것이고, 모놀리스에서는 구조적으로 불가능한 성질입니다.",
      unless:
        "동기 호출로 묶여 있으면 오히려 장애가 번집니다. 주문이 재고를 동기로 부르는데 재고가 느려지면 주문의 스레드가 쌓여 함께 죽습니다. 서킷 브레이커와 타임아웃 없이는 격리가 아니라 전파가 됩니다.",
    },
    {
      claim: "필요한 부분만 확장할 수 있습니다",
      because:
        "Microsoft Learn이 이점으로 든 Scalability입니다. 주문만 20배로 늘리고 정산은 그대로 둘 수 있어 자원 효율이 좋습니다.",
      unless:
        "동기 호출 사슬을 따라 확장이 번지고, 평소에 여러 서비스를 운영하는 비용을 계속 지불해야 합니다. 가끔 있는 피크 때문에 상시 비용을 지불하는 거래입니다.",
    },
    {
      claim: "서비스마다 기술을 다르게 쓸 수 있습니다",
      because:
        "Fowler의 Technology Diversity — \"you can mix multiple languages, development frameworks and data-storage technologies.\" 특정 업무에 맞는 기술을 그 서비스에만 쓸 수 있고, 라이브러리 업그레이드가 전체에 영향을 주지 않습니다.",
      unless:
        "언어가 늘면 공통 라이브러리, 모니터링 연동, 채용과 인수인계가 모두 언어 수만큼 늘어납니다. Lewis와 Fowler도 \"We prefer using the right tool for the job\"이라고 했지만, 실무에서는 이 자유를 의도적으로 제한하는 팀이 많습니다.",
    },
  ],

  cons: [
    {
      claim: "모든 호출이 실패할 수 있고 느려질 수 있습니다",
      because:
        "Fowler: \"Distributed systems are harder to program, since remote calls are slow and always at risk of failure.\" 함수 호출이었다면 성공 아니면 예외였던 것이, 이제 '모름' 상태를 포함합니다. 타임아웃, 재시도, 멱등성, 서킷 브레이커를 모든 호출 지점에 설계해야 하고, Lewis와 Fowler가 경고한 \"the multiplicative effect of downtime\"도 생깁니다.",
      unless:
        "동기 호출을 줄이고 비동기로 바꾸면 완화되지만, 그러면 Fowler의 말대로 \"Asynchronous programming is hard: hard to get right, and much harder to debug\"가 됩니다. 문제를 없애는 것이 아니라 옮기는 것입니다.",
    },
    {
      claim: "강한 일관성을 포기해야 합니다",
      because:
        "Fowler: \"Maintaining strong consistency is extremely difficult for a distributed system.\" 서비스마다 DB가 다르므로 하나의 트랜잭션으로 묶을 수 없고, 사가와 보상 작업이 필요합니다. microservices.io가 사가의 한계로 명시한 것이 \"Lack of automatic rollback\"과 \"Lack of isolation (the 'I' in ACID)\"입니다. 보상은 롤백이 아니라서 중간 상태가 다른 트랜잭션에 보일 수 있고, 보상 자체가 실패할 수도 있습니다.",
      unless:
        "함께 바뀌어야 하는 데이터를 같은 서비스에 두면 피할 수 있습니다. 그래서 서비스 경계를 '트랜잭션 경계'를 기준으로 잡는 것이 중요합니다.",
    },
    {
      claim: "운영 복잡도가 서비스 수에 비례해 늘어납니다",
      because:
        "Fowler: \"You need a mature operations team to manage lots of services, which are being redeployed regularly.\" 그리고 \"you also need to introduce a devops culture\"와 \"Cultural change is difficult, especially in larger and older organizations\"라고도 했습니다. 파이프라인, 모니터링, 로그 수집, 배포 설정, 시크릿 관리가 전부 서비스 수만큼 생깁니다.",
      unless:
        "플랫폼 팀이 공통 기반을 제공하면 서비스당 비용이 줄어듭니다. 다만 그 플랫폼을 만들고 유지하는 비용이 새로 생깁니다.",
    },
    {
      claim: "개발과 테스트가 어려워집니다",
      because:
        "Microsoft Learn: \"Development and testing: Existing tools aren't always designed to work with service dependencies.\" 로컬에서 전체를 띄우기 어렵고, 요청 하나를 추적하려면 분산 추적이 필요하고, 통합 테스트가 여러 서비스의 상태에 의존합니다. 스택 트레이스가 서비스 경계에서 끊깁니다.",
      unless:
        "계약 테스트와 서비스 가상화로 상당히 완화되지만, 그 도구들을 세팅하고 유지하는 것 자체가 일입니다.",
    },
    {
      claim: "경계를 잘못 그으면 되돌리기가 매우 비쌉니다",
      because:
        "Fowler: \"Any refactoring of functionality between services is much harder than it is in a monolith.\" 두 서비스가 사실 하나였다는 것을 알게 되면 코드, 데이터, 배포 파이프라인, 운영 설정을 모두 합쳐야 합니다. 그리고 좋은 경계는 도메인을 겪어 봐야 알 수 있습니다 — \"they only work well if you come up with good, stable boundaries between the services.\"",
      unless:
        "모놀리스에서 모듈 경계를 먼저 검증한 뒤 떼어내면 위험이 크게 줄어듭니다. Fowler의 \"gradually peel off microservices at the edges\"입니다.",
    },
    {
      claim: "팀의 기술 수준 요구가 올라갑니다",
      because:
        "Fowler: \"the low bar for skill is higher in a microservice environment\"이고, \"a more skillful team will be better able to deal with the problems of distribution\"입니다. 그는 또 \"Soft factors such as the quality of people on the team\"이 아키텍처 선택보다 더 큰 영향을 준다고 했습니다.",
      unless:
        "서비스 수가 적고 통신 패턴이 단순하면 요구 수준이 낮아집니다. 두세 개로 시작하는 것이 안전한 이유입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "모놀리스로 관리할 수 없을 만큼 복잡해진 시스템",
        why: "Fowler의 기준 그대로입니다 — \"don't even consider microservices unless you have a system that's too complex to manage as a monolith.\" 이것이 유일한 1차 판단 기준입니다.",
      },
      {
        case: "팀이 여럿이고 서로의 배포를 기다리느라 멈추는 경우",
        why: "독립 배포가 그 문제를 직접 해결합니다. Fowler도 복잡도의 원천으로 \"dealing with large teams\"를 들었습니다.",
      },
      {
        case: "운영 역량을 이미 갖춘 조직",
        why: "Fowler의 전제 — \"Rapid provisioning\", \"Basic Monitoring\", \"Rapid application deployment\" — 가 충족되어야 합니다. 없으면 \"you shouldn't consider using the microservice style\"입니다.",
      },
      {
        case: "기능별 부하 차이가 크고 비용이 실제 문제인 경우",
        why: "부분 확장이 가능하므로 자원 효율이 좋아집니다. 다만 캐시와 복제본으로 먼저 해결되는지 확인할 가치가 있습니다.",
      },
      {
        case: "장애 격리가 업무적으로 필요한 경우",
        why: "정산 배치가 주문 접수를 멈추면 안 되는 상황처럼, 프로세스 분리로만 해결되는 요구가 있습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "새로 시작하는 프로젝트",
        why: "Fowler: \"you shouldn't start a new project with microservices.\" 경계를 아직 모르고, 잘못 그으면 되돌리기가 매우 비쌉니다.",
      },
      {
        case: "팀이 작고 운영 인력이 따로 없는 경우",
        why: "운영이 병목이 되어 개발 속도가 오히려 떨어집니다. Fowler의 표현으로 \"a high premium, one that can slow down your development considerably\"입니다.",
      },
      {
        case: "여러 영역을 가로지르는 트랜잭션과 조회가 업무의 핵심인 경우",
        why: "조인이 불가능해지고 사가가 필요해집니다. 그런 업무라면 나누는 비용이 이득보다 큽니다.",
      },
      {
        case: "모놀리스로도 복잡도를 관리할 수 있는 경우",
        why: "Fowler: \"So if you can manage your system's complexity with a monolithic architecture then you shouldn't be using microservices.\"",
      },
      {
        case: "'모듈 경계'만 원하는 경우",
        why: "그것은 모듈형 모놀리스로 훨씬 싸게 얻을 수 있습니다. 분산의 비용을 지불할 이유가 없습니다.",
      },
    ],
    teamNeeds:
      "Fowler가 든 최소 전제가 세 가지입니다 — 몇 시간 안에 서버를 띄울 수 있을 것, 기본 모니터링이 있을 것, 빠르게 배포할 수 있을 것. 그는 \"if you don't have certain baseline competencies, you shouldn't consider using the microservice style\"이라고 명시했습니다. 여기에 실무에서 거의 필수인 것들이 더 붙습니다 — 분산 추적, 중앙 로그 수집, 계약 테스트, 서킷 브레이커 같은 장애 대비 장치, 그리고 서비스별 온콜 체계. 그리고 Fowler가 강조한 문화적 요구가 있습니다 — \"you also need to introduce a devops culture\"이고 \"Cultural change is difficult, especially in larger and older organizations\"입니다. 기술보다 이쪽이 더 오래 걸립니다.",
    smallProjectCost:
      "작은 프로젝트에서는 거의 확실히 손해입니다. 서비스 두 개만 나눠도 파이프라인 둘, 모니터링 둘, 배포 설정 둘이 생기고, 사이에 HTTP 클라이언트와 멱등성과 보상 작업이 들어옵니다. 모놀리스에서 50줄이던 기능이 200줄이 됩니다. Fowler의 요약이 이 판단의 기준입니다 — \"microservices impose a cost on productivity that can only be made up for in more complex systems.\" 작은 시스템에서는 만회할 복잡도 자체가 없습니다.",
  },

  misconceptions: [
    {
      claim: "마이크로서비스는 더 발전한 아키텍처이고, 모놀리스는 낡은 방식이다.",
      verdict: "아니요",
      explanation:
        "둘은 우열이 아니라 거래입니다. Fowler는 \"The majority of software systems should be built as a single monolithic application\"이라고 했고, \"microservices impose a cost on productivity that can only be made up for in more complex systems\"라고 썼습니다. 즉 마이크로서비스는 생산성을 깎고, 그 손해를 복잡도가 큰 시스템에서만 만회합니다. 그리고 그는 \"Monoliths and microservices are not a simple binary choice\"라고도 했습니다 — 일부만 떼어내고 나머지는 모놀리스로 두는 상태가 아주 흔합니다. 참고로 Lewis와 Fowler의 2014년 글은 이 스타일이 \"becoming the default style for building enterprise applications\"이라고 했지만, 같은 저자가 2015년에 쓴 두 글은 새 프로젝트에 쓰지 말라고 권합니다. 연도와 문맥을 함께 봐야 합니다.",
    },
    {
      claim: "마이크로서비스는 이벤트 기반이어야 한다.",
      verdict: "아니요",
      explanation:
        "다른 축의 선택입니다. Lewis와 Fowler가 통신 수단으로 가장 먼저 든 것은 \"lightweight mechanisms, often an HTTP resource API\"입니다. 동기 HTTP나 gRPC만 쓰는 마이크로서비스가 흔하고, 그것도 정상입니다. 반대로 모놀리스 안에서 인프로세스 이벤트를 쓰는 것도 가능합니다. 이벤트는 결합을 줄이는 선택지일 뿐이고, 쓰면 유실·중복·순서 문제와 아웃박스 패턴이 따라오며 Fowler의 말대로 \"Asynchronous programming is hard: hard to get right, and much harder to debug\"가 됩니다. 필요한 곳에만 쓰는 것이 맞습니다.",
    },
    {
      claim: "서비스를 나눴으니 각 서비스는 작아야 한다. 코드 몇백 줄 정도가 적당하다.",
      verdict: "아니요",
      explanation:
        "Lewis와 Fowler의 글에는 서비스 크기에 대한 수치 기준이 없습니다. 조직하는 기준으로 든 것은 \"services organized around business capability\"이고, 팀에 대해 참조할 만한 것은 \"The largest sizes reported follow Amazon's notion of the Two Pizza Team\" 정도입니다. Fowler는 서비스 크기와 비용의 관계에 대해서도 \"It's not clear to what degree service size affects the premium\"이라고 명시적으로 모른다고 썼습니다. 그가 사례의 편차로 든 \"a team of 60 with 20 services to a team of 4 with 200 services\"는 기준이 아니라 '정해진 답이 없다'는 증거입니다. 무리하게 잘게 나누면 호출 사슬이 길어져 지연과 장애 전파가 커집니다.",
    },
    {
      claim: "서비스를 나눠 두면 나중에 합치기도 쉽다.",
      verdict: "아니요",
      explanation:
        "반대입니다. Fowler: \"Any refactoring of functionality between services is much harder than it is in a monolith.\" 모놀리스 안에서 모듈 경계를 옮기는 것은 IDE의 리팩터링 기능으로도 되지만, 서비스 사이에서는 코드, 데이터베이스, 배포 파이프라인, 운영 설정, 모니터링을 모두 합쳐야 하고 그 사이 운영은 계속되어야 합니다. 그래서 그는 경계를 모르는 상태에서 나누지 말라고 한 것입니다 — \"they only work well if you come up with good, stable boundaries between the services.\"",
    },
    {
      claim: "서비스별로 코드를 나누고 각자 배포하면 마이크로서비스다.",
      verdict: "조건부",
      explanation:
        "데이터가 빠지면 '분산된 모놀리스'가 됩니다. Lewis와 Fowler는 \"Microservices prefer letting each service manage its own database\"라고 했는데, 서비스들이 같은 데이터베이스를 공유하면 스키마 변경이 여러 서비스의 동시 배포를 요구하게 되고, 결국 독립 배포가 불가능해집니다. 그 상태는 분산의 비용(네트워크 실패, 최종 일관성, 운영 복잡도)은 전부 지불하면서 이점은 받지 못하므로 모놀리스보다 나쁩니다. 확인 방법은 세 가지입니다 — 서비스 하나만 배포할 수 있는가, 하나가 죽어도 나머지가 동작하는가, 남의 DB에 직접 연결하는 곳이 없는가.",
    },
    {
      claim: "마이크로서비스로 가면 개발 속도가 빨라진다.",
      verdict: "조건부",
      explanation:
        "팀이 많고 배포 대기가 병목인 상황에서는 빨라집니다. 그 외에는 느려집니다. Fowler는 \"the microservices approach brings a high premium, one that can slow down your development considerably\"라고 했고, 그 비용이 복잡한 시스템에서만 만회된다고 했습니다. 기능 하나를 만들 때 모놀리스에서는 함수 호출 한 줄이던 것이 HTTP 클라이언트, 타임아웃, 재시도, 멱등성 키, 보상 작업, 계약 명세로 늘어납니다. 속도가 빨라지는 것은 '한 팀이 기능을 만드는 속도'가 아니라 '여러 팀이 서로를 기다리지 않는 정도'입니다.",
    },
  ],

  related: [
    {
      slug: "monolith",
      relation:
        "출발점이자 비교 대상입니다. Fowler의 기준으로는 모놀리스로 관리할 수 없을 때만 넘어옵니다.",
    },
    {
      slug: "modular-monolith",
      relation:
        "모듈 경계와 데이터 소유는 같고 배포 분리만 없습니다. '경계만 원한다면' 훨씬 싼 선택지입니다.",
    },
    {
      slug: "saga",
      relation:
        "서비스를 나누면 분산 트랜잭션을 쓸 수 없으므로 거의 반드시 필요해집니다. 데이터 분리의 직접적인 대가입니다.",
    },
    {
      slug: "api-gateway",
      relation:
        "클라이언트가 여러 서비스를 직접 부르는 문제를 해결합니다. 사실상 기본 구성입니다.",
    },
    {
      slug: "event-driven",
      relation:
        "서비스 간 결합을 줄이는 선택지입니다. 필수가 아니며, 쓰면 유실·중복·순서 문제가 따라옵니다.",
    },
    {
      slug: "cqrs",
      relation:
        "서비스를 가로지르는 조회가 조인으로 불가능해지므로 조회 전용 모델을 두게 됩니다.",
    },
    {
      slug: "ddd",
      relation:
        "서비스 경계의 후보를 제공합니다. 바운디드 컨텍스트가 가장 자주 쓰이는 기준입니다.",
    },
    {
      slug: "soa",
      relation:
        "관계에 대해 합의가 없습니다. Lewis와 Fowler도 \"others consider microservices to be one form of SOA\"라고만 적었습니다.",
    },
  ],

  takeaways: [
    "정의는 '하나의 애플리케이션을 각자 프로세스로 돌고 독립 배포되는 작은 서비스들로 만드는 것'입니다. 같은 글이 밝히듯 형식적 정의는 없고, 아홉 특징을 모두 갖출 필요도 없습니다.",
    "이점 셋(강한 모듈 경계, 독립 배포, 기술 다양성)과 비용 셋(분산, 최종 일관성, 운영 복잡도)의 거래입니다. 우열의 문제가 아닙니다.",
    "판단 기준은 하나입니다. 모놀리스로 복잡도를 관리할 수 있다면 쓰지 않습니다. 새 프로젝트에는 쓰지 않습니다.",
    "데이터를 나누지 않으면 '분산된 모놀리스'가 되어 비용만 지불합니다. 서비스 하나만 배포할 수 있는가, 하나가 죽어도 나머지가 도는가로 확인하세요.",
    "서비스 크기와 개수에 정답은 없습니다. Fowler 본인이 \"It's not clear to what degree service size affects the premium\"이라고 썼습니다.",
  ],

  quiz: [
    {
      question:
        "팀이 OMS를 네 서비스로 나눴습니다. 그런데 모든 서비스가 같은 데이터베이스를 쓰고 있고, orders 테이블에 컬럼을 추가하면 네 서비스를 모두 다시 배포해야 합니다. 이 상태에 대한 가장 정확한 평가는?",
      options: [
        "정상적인 마이크로서비스다. 데이터베이스 공유는 흔한 구성이다.",
        "분산된 모놀리스다. 독립 배포가 불가능하므로 분산의 비용은 전부 지불하면서 이점은 받지 못하고, 모놀리스보다 나쁜 상태다.",
        "서비스를 더 잘게 나누면 해결된다.",
        "메시지 브로커를 도입하면 해결된다.",
      ],
      answerIndex: 1,
      explanation:
        "Lewis와 Fowler는 \"Microservices prefer letting each service manage its own database\"라고 했고, 정의에 \"independently deployable\"이 포함되어 있습니다. 데이터베이스를 공유하면 스키마 변경이 여러 서비스의 동시 배포를 요구하게 되어 독립 배포가 성립하지 않습니다. 그러면 네트워크 호출의 실패와 지연, 운영 대상 네 배 같은 비용은 전부 지불하면서 핵심 이점은 하나도 받지 못합니다. 더 잘게 나누는 것(세 번째)은 문제를 키우고, 브로커 도입(네 번째)은 통신 방식의 변경일 뿐 데이터 소유 문제를 건드리지 않습니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "주문 서비스가 재고 서비스를 HTTP로 호출합니다. 안정성을 높이려고 3회 재시도를 추가했습니다. 그런데 재고가 세 번 차감되는 사고가 발생했습니다. 빠진 것은?",
      options: [
        "타임아웃 값을 더 길게 잡아야 한다.",
        "멱등성이다. 재시도를 넣으려면 받는 쪽이 같은 요청을 두 번 처리하지 않도록 멱등성 키로 중복을 걸러야 한다.",
        "재시도 횟수를 1회로 줄여야 한다.",
        "동기 호출 대신 이벤트를 써야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "타임아웃이 났다는 것은 '처리됐는지 모른다'는 뜻이지 '처리되지 않았다'는 뜻이 아닙니다. 상대가 요청을 받아 처리한 뒤 응답만 늦은 경우가 있고, 그때 재시도하면 중복 처리가 됩니다. 그래서 재시도와 멱등성은 반드시 짝으로 설계합니다 — 호출하는 쪽이 멱등성 키를 보내고, 받는 쪽이 같은 키의 요청을 두 번째 받으면 처리하지 않고 첫 결과를 돌려줍니다. 멱등성 없는 재시도는 재시도를 안 하는 것보다 나쁠 수 있습니다. 타임아웃을 늘리는 것(첫 번째)은 장애 감지를 늦출 뿐이고, 재시도를 줄이는 것(세 번째)은 확률만 낮춥니다. 이벤트로 바꾸는 것(네 번째)도 중복 전달 문제를 그대로 안고 있어 똑같이 멱등성이 필요합니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "다섯 명 팀이 새 OMS를 시작하면서 '모듈 경계를 확실히 강제하고 싶다'는 이유로 마이크로서비스를 검토합니다. 가장 적절한 조언은?",
      options: [
        "경계 강제가 목적이라면 마이크로서비스가 맞다. 물리적으로 분리되기 때문이다.",
        "경계만 원한다면 모듈형 모놀리스로 훨씬 싸게 얻을 수 있다. Fowler도 모놀리스가 더 약한 경계를 가질 이론적 이유가 없다고 했다.",
        "서비스를 두 개만 만들면 비용 없이 경계를 얻을 수 있다.",
        "경계는 코드 리뷰로 지키면 되므로 평범한 모놀리스로 충분하다.",
      ],
      answerIndex: 1,
      explanation:
        "Fowler는 \"there is no reason, in theory, why a microservices should have stronger module boundaries than a monolith\"라고 썼습니다. 경계는 프로세스 분리의 부산물이지 목적이 아니고, 빌드 설정과 CI 규칙으로도 얻을 수 있습니다. 경계만을 위해 분산의 비용을 전부 지불하는 것은 비싼 거래이고, 특히 다섯 명 팀에서는 운영이 병목이 됩니다. 서비스를 둘로 줄여도(세 번째) 파이프라인 둘, 모니터링 둘, 네트워크 호출과 멱등성과 보상 작업이 그대로 생깁니다. 다만 네 번째도 권하기 어렵습니다 — Fowler의 표현대로 모놀리스의 경계는 \"requires discipline\"이고, 규율은 시간이 지나면 무너지므로 CI 검사로 옮기는 편이 낫습니다.",
      sectionAnchor: "fit",
      sectionLabel: "적합한 상황과 과한 상황",
    },
  ],

  sources: [
    {
      title: "Microservices",
      author: "James Lewis, Martin Fowler · 2014-03-25",
      url: "https://martinfowler.com/articles/microservices.html",
      helpsWith:
        "정의와 아홉 가지 특징의 출처입니다. \"the microservice architectural style is an approach to developing a single application as a suite of small services\", \"each running in its own process and communicating with lightweight mechanisms, often an HTTP resource API\", \"These services are built around business capabilities and independently deployable by fully automated deployment machinery\", \"We cannot say there is a formal definition of the microservices architectural style\", \"not all microservice architectures have all the characteristics\", 컴포넌트 정의 \"a unit of software that is independently replaceable and upgradeable\", \"Microservices prefer letting each service manage its own database\", \"consistency may only be eventual consistency and problems are dealt with by compensating operations\", \"The largest sizes reported follow Amazon's notion of the Two Pizza Team\", 동기 호출 사이드바의 \"you will encounter the multiplicative effect of downtime\", Design for failure에 대한 \"This is a disadvantage compared to a monolithic design as it introduces additional complexity to handle it\", SOA 관계에 대한 \"others consider microservices to be one form of SOA\"가 모두 이 글에 있습니다. 2014년 글이며 당시 이 스타일이 \"becoming the default style for building enterprise applications\"이라고 적었다는 점도 함께 밝힙니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Trade-Offs",
      author: "Martin Fowler · 2015-07-01",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith:
        "이점 셋과 비용 셋의 출처입니다. Strong Module Boundaries · Independent Deployment · Technology Diversity와 Distribution · Eventual Consistency · Operational Complexity가 이 글의 섹션 제목입니다. \"Distributed systems are harder to program, since remote calls are slow\", \"Maintaining strong consistency is extremely difficult for a distributed system\", \"You need a mature operations team to manage lots of services\", \"there is no reason, in theory, why a microservices should have stronger module boundaries than a monolith\", \"Asynchronous programming is hard: hard to get right, and much harder to debug\", \"you also need to introduce a devops culture\", \"the low bar for skill is higher in a microservice environment\", \"microservices impose a cost on productivity that can only be made up for in more complex systems\", \"So if you can manage your system's complexity with a monolithic architecture then you shouldn't be using microservices\", \"Monoliths and microservices are not a simple binary choice\"가 이 글에 있습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Premium",
      author: "Martin Fowler · 2015-05-13",
      url: "https://martinfowler.com/bliki/MicroservicePremium.html",
      helpsWith:
        "도입 판단 기준의 출처입니다. \"The fulcrum of whether or not to use microservices is the complexity of the system you're contemplating\", \"don't even consider microservices unless you have a system that's too complex to manage as a monolith\", \"The majority of software systems should be built as a single monolithic application\", 복잡도의 원천으로 든 \"dealing with large teams\", 사례 편차 \"a team of 60 with 20 services to a team of 4 with 200 services\", 그리고 서비스 크기에 대해 \"It's not clear to what degree service size affects the premium\"이라고 모른다고 밝힌 문장을 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Monolith First",
      author: "Martin Fowler · 2015-06-03",
      url: "https://martinfowler.com/bliki/MonolithFirst.html",
      helpsWith:
        "새 프로젝트에 쓰지 말라는 권고의 출처입니다. \"you shouldn't start a new project with microservices\", \"they only work well if you come up with good, stable boundaries between the services\", \"Any refactoring of functionality between services is much harder than it is in a monolith\", \"A more common approach is to start with a monolith and gradually peel off microservices at the edges\"를 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Prerequisites",
      author: "Martin Fowler · 2014-08-28",
      url: "https://martinfowler.com/bliki/MicroservicePrerequisites.html",
      helpsWith:
        "최소 운영 역량 세 가지의 출처입니다. \"if you don't have certain baseline competencies, you shouldn't consider using the microservice style\"과 \"Rapid provisioning\", \"Basic Monitoring\", \"Rapid application deployment\"를 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservices Architecture Style",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices",
      helpsWith:
        "이점과 과제 목록의 출처입니다. 이점 항목(Agility, Small focused teams, Small code base, Mix of technologies, Fault isolation, Scalability, Data isolation)과 과제 항목(Complexity, Development and testing, Lack of governance, Network congestion and latency, Data integrity, Management, Versioning, Skill set)이 이 문서의 제목들이며, \"Development and testing: Existing tools aren't always designed to work with service dependencies\"와 \"Versioning: Updates to a service must not break services that depend on it\"을 인용했습니다. 본문에 발행일이 없고 메타데이터 갱신일은 2026-08-06입니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "Pattern: Saga",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/saga.html",
      helpsWith:
        "서비스 분리 후 트랜잭션 처리의 근거입니다. \"the changes made by the completed steps are undone by compensating transactions\", \"Lack of automatic rollback\", \"rather than relying on the automatic rollback feature of ACID transactions\", \"Lack of isolation (the 'I' in ACID)\"를 인용했습니다. 발행일 표시가 없는 페이지입니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "Pattern: Transactional outbox",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/transactional-outbox.html",
      helpsWith:
        "아웃박스 패턴의 근거입니다. \"How to atomically update the database and send messages to a message broker?\", \"sending a message in the middle of a transaction is not reliable\", \"first store the message in the database as part of the transaction that updates the business entities\", \"A separate process then sends the messages to the message broker\", \"The Message relay might publish a message more than once\", \"a message consumer must be idempotent\"를 인용했습니다. 발행일 표시가 없는 페이지입니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "Pattern: Command Query Responsibility Segregation (CQRS)",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/cqrs.html",
      helpsWith:
        "서비스를 가로지르는 조회 대안의 근거입니다. \"Define a view database, which is a read-only 'replica' that is designed specifically to support that query\"와 단점 \"Replication lag/eventually consistent views\"를 인용했습니다. 발행일 표시가 없는 페이지입니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "Pattern: API Gateway / Backends for Frontends",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/apigateway.html",
      helpsWith:
        "게이트웨이가 필요해지는 이유의 근거입니다. \"Implement an API gateway that is the single entry point for all clients\"를 인용했습니다. 발행일 표시가 없는 페이지입니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
  ],
};
