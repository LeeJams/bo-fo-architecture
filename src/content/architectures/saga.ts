import type { Architecture } from "../types";

export const saga: Architecture = {
  slug: "saga",
  title: "사가 (Saga)",
  englishTitle: "Saga Pattern",
  domain: "backend",
  category: "data",
  difficulty: "advanced",
  concern: "pattern",
  readingMinutes: 16,

  oneLiner:
    "여러 서비스의 로컬 트랜잭션을 연결하고, 실패 유형에 따라 재시도하거나 앞선 작업의 효과를 보상하는 패턴입니다.",
  solves:
    "주문·재고·결제·배송이 서로 다른 서비스와 데이터베이스에 있어서 하나의 트랜잭션으로 묶을 수 없는데, 업무적으로는 전부 되거나 전부 안 돼야 하는 상황을 다룹니다.",
  coreIdea:
    "microservices.io의 정의가 명확합니다 — 사가는 로컬 트랜잭션의 연속입니다. 각 로컬 트랜잭션은 자기 데이터베이스를 갱신하고, 사가의 다음 로컬 트랜잭션을 촉발할 메시지나 이벤트를 발행합니다. 그리고 어떤 로컬 트랜잭션이 업무 규칙을 위반해 실패하면, 사가는 앞선 로컬 트랜잭션들이 만든 변경을 되돌리는 보상 트랜잭션들을 실행합니다. 핵심은 '되돌린다'의 의미입니다 — 데이터베이스의 롤백이 아니라, 업무적으로 반대 작업을 새로 수행하는 것입니다.",
  classificationNote:
    "특정 문제에 대한 설계 패턴입니다. 분산된 서비스들 사이에서 데이터 일관성을 유지해야 할 때 쓰며, 애플리케이션 전체의 구조가 아닙니다. 그리고 분산 시스템에서만 쓰는 것도 아닙니다 — 외부 결제사처럼 트랜잭션에 참여할 수 없는 대상이 끼어 있으면 모놀리스 안에서도 같은 문제가 생깁니다.",
  combinesWith: [
    {
      slug: "microservices",
      note: "서비스마다 자기 데이터베이스를 가지면 분산 트랜잭션을 쓸 수 없어, 사가가 사실상 필요해집니다.",
    },
    {
      slug: "event-driven",
      note: "코레오그래피 방식의 사가는 이벤트 연쇄로 이루어집니다.",
    },
    {
      slug: "message-queue",
      note: "단계 사이의 전달 수단으로 쓰입니다. 전달 보장이 사가의 신뢰성을 좌우합니다.",
    },
    {
      slug: "event-sourcing",
      note: "각 단계와 보상이 이벤트로 남아 진행 이력이 자연히 기록됩니다.",
    },
  ],

  why: {
    scenario:
      "OMS에서 주문을 처리합니다. 주문을 저장하고, 재고를 차감하고, 결제를 승인하고, 배송을 지시합니다. 예전에는 전부 한 데이터베이스에 있어서 `@Transactional` 하나로 묶었습니다 — 중간에 실패하면 전부 롤백됐습니다. 그런데 재고를 별도 서비스로 분리하고 결제를 외부 결제사에 맡기면서 상황이 바뀌었습니다. 주문 DB의 트랜잭션은 재고 서비스의 DB를 되돌릴 수 없고, 외부 결제사는 애초에 우리 트랜잭션에 참여할 수 없습니다. 그런데 업무는 그대로입니다 — 결제가 실패하면 재고를 풀어 줘야 하고, 배송이 불가능하면 결제를 취소해야 합니다.",
    painPoints: [
      {
        title: "하나의 트랜잭션으로 묶을 수 없습니다",
        detail:
          "데이터베이스가 여럿이면 각자의 트랜잭션만 있습니다. 한쪽을 커밋한 뒤 다른 쪽이 실패해도 앞의 커밋은 되돌아가지 않습니다.",
      },
      {
        title: "외부 시스템은 롤백이라는 개념이 없습니다",
        detail:
          "결제사에 '승인'을 요청해 승인됐다면, 그것은 이미 일어난 일입니다. 우리 트랜잭션을 롤백해도 승인은 남아 있고, 취소하려면 별도의 취소 요청을 보내야 합니다.",
      },
      {
        title: "중간 실패 처리가 코드 곳곳에 흩어집니다",
        detail:
          "'결제가 실패하면 재고 풀기'를 결제 호출 자리에 넣고, '배송 실패하면 결제 취소하기'를 또 다른 자리에 넣습니다. 전체적으로 어떤 보상이 언제 일어나는지 아무도 모르게 됩니다.",
      },
      {
        title: "어디까지 진행됐는지 알 수 없습니다",
        detail:
          "중간에 프로세스가 죽으면 '재고는 차감됐는데 결제는 안 된' 상태가 남습니다. 그 상태를 기록해 두지 않았다면 복구할 방법이 없습니다.",
      },
    ],
    resolution:
      "큰 트랜잭션을 포기하고, 작은 로컬 트랜잭션들의 연속으로 다시 설계합니다. 각 단계는 자기 데이터베이스만 갱신하고 커밋하며, 다음 단계를 촉발합니다. 그리고 각 단계마다 그것을 되돌리는 보상 작업을 미리 정의해 둡니다 — 재고 차감의 보상은 재고 복원, 결제 승인의 보상은 결제 취소입니다. 실패하면 이미 완료된 단계들의 보상을 역순으로 실행합니다. 이것이 사가입니다. 공짜가 아닙니다. microservices.io도 개발자가 보상 트랜잭션을 명시적으로 설계해야 한다는 점을 이 패턴의 부담으로 듭니다. 그리고 더 중요한 문제가 있습니다 — 사가에는 격리성이 없습니다.",
  },

  components: [
    {
      name: "로컬 트랜잭션 (단계)",
      role:
        "한 서비스가 자기 데이터베이스를 갱신하고 커밋합니다. 커밋된 순간 그 변경은 다른 트랜잭션에 보입니다.",
      notResponsibleFor: [
        "다른 서비스의 데이터",
        "전체 사가의 성공 보장",
      ],
      connects:
        "완료되면 다음 단계를 촉발하는 메시지나 이벤트를 발행합니다.",
      inOms: "주문 생성, 재고 예약, 결제 승인, 배송 지시.",
    },
    {
      name: "보상 트랜잭션 (Compensating Transaction)",
      role:
        "앞선 단계가 만든 변경을 업무적으로 되돌립니다. 데이터베이스 롤백이 아니라 반대 작업을 새로 수행하는 것입니다.",
      notResponsibleFor: ["변경 흔적의 제거 — 되돌린 기록도 남습니다"],
      connects:
        "각 단계마다 짝으로 정의되어야 합니다. 설계하지 않으면 존재하지 않습니다.",
      inOms: "재고 복원, 결제 취소, 주문 상태를 취소로 변경.",
    },
    {
      name: "사가 상태",
      role:
        "어디까지 진행됐는지 기록합니다. 프로세스가 죽어도 복구할 수 있게 하는 유일한 수단입니다.",
      notResponsibleFor: [],
      connects:
        "각 단계가 끝날 때마다 갱신됩니다. 이것이 없으면 중간에 멈춘 사가를 찾을 수 없습니다.",
      inOms: "주문 처리 사가의 현재 단계와 각 단계의 결과.",
    },
    {
      name: "오케스트레이터 (조율 방식 중 하나)",
      role:
        "microservices.io의 설명에 따르면 오케스트레이터가 참여자들에게 어떤 로컬 트랜잭션을 실행할지 알려 줍니다. 전체 흐름을 아는 주체입니다.",
      notResponsibleFor: ["각 서비스의 내부 처리"],
      connects:
        "각 단계에 명령을 보내고 결과를 받아 다음을 결정합니다.",
      inOms: "OrderSagaOrchestrator.",
    },
    {
      name: "코레오그래피 (조율 방식 중 하나)",
      role:
        "microservices.io의 설명에 따르면 각 로컬 트랜잭션이 도메인 이벤트를 발행하고, 그것이 다른 서비스의 로컬 트랜잭션을 촉발합니다. 중앙 조율자가 없습니다.",
      notResponsibleFor: [],
      connects:
        "각 서비스가 어떤 이벤트에 반응할지 스스로 압니다.",
      inOms: "재고 서비스가 OrderCreated를 구독하고, 결제 서비스가 StockReserved를 구독합니다.",
    },
  ],

  diagram: {
    runtimeHeading: "배송이 실패하면 결제부터 거꾸로 보상합니다.",
    dependencyHeading: "조율자가 각 서비스의 계약과 진행 상태를 관리합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "branch",
        id: "orch",
        label: "사가 오케스트레이터",
        shortLabel: "조율자",
        sublabel: "전체 흐름을 안다",
        kind: "core",
        col: 0,
        row: 1,
        detail:
          "각 단계에 명령을 보내고 결과를 받아 다음을 정합니다. 실패하면 보상 순서를 결정하는 것도 여기입니다. 코레오그래피 방식에서는 이 자리가 없고, 각 서비스가 이벤트를 보고 알아서 움직입니다.",
      },
      {
        icon: "save",
        id: "state",
        label: "사가 상태",
        shortLabel: "진행 상태",
        sublabel: "어디까지 왔나",
        kind: "store",
        col: 0,
        row: 2,
        detail:
          "각 단계의 완료 여부를 기록합니다. 프로세스가 죽어도 이 기록이 있으면 복구할 수 있고, 없으면 '재고는 차감됐는데 결제는 안 된' 상태가 영원히 방치됩니다.",
      },
      {
        icon: "order",
        id: "s1",
        label: "① 주문 생성",
        shortLabel: "주문 생성",
        sublabel: "로컬 트랜잭션",
        kind: "domain",
        col: 1,
        row: 0,
        detail:
          "주문 서비스의 DB에 커밋합니다. 이 시점에 주문은 '처리 중' 상태입니다 — 아직 확정이 아니라는 사실을 상태로 드러내는 것이 중요합니다.",
      },
      {
        icon: "stock",
        id: "s2",
        label: "② 재고 예약",
        shortLabel: "재고 예약",
        sublabel: "로컬 트랜잭션",
        kind: "domain",
        col: 2,
        row: 0,
        detail:
          "재고 서비스의 DB에 커밋합니다. '차감'이 아니라 '예약'인 점이 중요합니다 — 되돌릴 수 있는 형태로 설계하면 보상이 훨씬 안전해집니다.",
      },
      {
        icon: "money",
        id: "s3",
        label: "③ 결제 승인",
        shortLabel: "결제 승인",
        sublabel: "외부 시스템",
        kind: "external",
        col: 3,
        row: 0,
        detail:
          "외부 결제사입니다. 우리 트랜잭션에 참여할 수 없고, 승인되면 그것은 이미 일어난 일입니다. 되돌리려면 별도의 취소 요청을 보내야 합니다.",
      },
      {
        icon: "undo",
        id: "c1",
        label: "① 보상: 주문 취소",
        shortLabel: "주문 취소",
        sublabel: "역순 실행",
        kind: "outbound",
        col: 1,
        row: 2,
        detail:
          "주문을 취소 상태로 바꿉니다. 주문 기록 자체를 지우지 않습니다 — 취소된 주문이 있었다는 사실도 업무적으로 의미가 있습니다.",
      },
      {
        icon: "undo",
        id: "c2",
        label: "② 보상: 재고 복원",
        shortLabel: "재고 복원",
        sublabel: "반대 작업",
        kind: "outbound",
        col: 2,
        row: 2,
        detail:
          "예약을 해제합니다. 롤백이 아니라 '예약을 취소한다'는 새로운 업무 동작이고, 그 기록도 남습니다.",
      },
      {
        icon: "undo",
        id: "c3",
        label: "③ 보상: 결제 취소",
        shortLabel: "결제 취소",
        sublabel: "실패할 수도 있음",
        kind: "outbound",
        col: 3,
        row: 2,
        detail:
          "가장 어려운 보상입니다. 취소 요청 자체가 실패할 수 있고, 결제사 정책상 즉시 취소가 안 될 수도 있습니다. 보상이 실패하면 어떻게 할지까지 설계해야 합니다.",
      },
      {
        icon: "bad",
        id: "fail",
        label: "④ 배송 지시 실패",
        shortLabel: "배송 실패",
        sublabel: "여기서 되돌림 시작",
        kind: "external",
        col: 3,
        row: 1,
        detail:
          "배송 가능 지역이 아니어서 실패했습니다. 이 시점에 ①②③은 이미 커밋되어 있고, 되돌리려면 보상을 역순으로 실행해야 합니다.",
      },
    ],
    groups: [
      {
        shortLabel: "거래 진행",
        label: "정방향 — 각자 커밋",
        fromCol: 1,
        toCol: 3,
        fromRow: 0,
        toRow: 0,
        tone: "domain",
      },
      {
        shortLabel: "역순 보상",
        label: "보상 — 역순으로 되돌림",
        fromCol: 1,
        toCol: 3,
        fromRow: 2,
        toRow: 2,
        tone: "outbound",
      },
    ],
    runtimeEdges: [
      { from: "orch", to: "s1", kind: "runtime", label: "명령" },
      { from: "s1", to: "s2", kind: "async", label: "완료 → 다음" },
      { from: "s2", to: "s3", kind: "async" },
      { from: "s3", to: "fail", kind: "async" },
      { from: "fail", to: "c3", kind: "data", label: "보상 시작" },
      { from: "c3", to: "c2", kind: "data" },
      { from: "c2", to: "c1", kind: "data" },
      { from: "orch", to: "state", kind: "runtime", label: "단계마다 기록" },
    ],
    dependencyEdges: [
      { from: "orch", to: "s1", kind: "dependency", label: "명령 계약" },
      { from: "orch", to: "s2", kind: "dependency" },
      { from: "orch", to: "s3", kind: "dependency" },
      { from: "orch", to: "state", kind: "dependency" },
    ],
    runtimeNote:
      "위쪽이 정방향 흐름입니다. 각 단계가 자기 DB에 커밋하고 다음을 촉발합니다 — 중요한 점은 ②가 끝난 순간 ①의 결과는 이미 다른 모든 트랜잭션에 보인다는 것입니다. 아래쪽이 보상입니다. ④에서 실패하면 ③②① 순으로 되돌립니다. 각 보상도 하나의 로컬 트랜잭션이고, 그래서 보상 자체가 실패할 수 있습니다. 가장 오른쪽 결제 취소가 특히 그런데, 외부 시스템이라 우리가 통제할 수 없습니다. '보상이 실패하면 어떻게 하는가'까지 설계해야 사가가 완성됩니다.",
    dependencyNote:
      "오케스트레이션 방식에서는 조율자가 모든 참여자를 알고, 참여자들은 서로를 모릅니다. 그래서 전체 흐름이 조율자 코드 한 곳에 있고, 단계를 추가하거나 순서를 바꾸는 것이 그 파일을 고치는 일이 됩니다. 코레오그래피 방식이라면 이 의존이 반대가 됩니다 — 조율자가 없고 각 서비스가 이벤트를 구독하므로 결합은 더 느슨하지만, 전체 흐름을 아는 자리가 사라집니다. 어느 쪽이든 사가 상태에 대한 의존은 남습니다. 진행 상황을 기록하지 않으면 중간에 멈춘 사가를 찾을 방법이 없기 때문입니다.",
    altText:
      "왼쪽에 사가 오케스트레이터와 그 아래 사가 상태가 있습니다. 위쪽 행에 주문 생성, 재고 예약, 결제 승인이 정방향으로 이어지고, 오른쪽에 배송 지시 실패가 있습니다. 아래쪽 행에는 보상 작업인 주문 취소, 재고 복원, 결제 취소가 역순으로 이어집니다.",
  },

  flow: [
    {
      action: "시작 상태 기록",
      trace: [["orch", "state"]],
      id: "sg1",
      title: "사가를 시작하고 상태를 기록",
      actor: "오케스트레이터",
      what: "사가 인스턴스를 만들고 '시작됨'으로 기록한 뒤 첫 단계를 호출합니다.",
      data: "사가 ID, 주문 정보, 현재 단계.",
      codeLocation: "saga/OrderSagaOrchestrator.java",
      failure:
        "상태 기록 없이 시작하면 복구할 수 없습니다. 프로세스가 중간에 죽었을 때 '진행 중이던 사가'를 찾는 유일한 방법이 이 기록입니다.",
      highlight: "state",
    },
    {
      action: "주문 생성",
      trace: [["orch", "s1"]],
      id: "sg2",
      title: "주문을 생성하고 커밋",
      actor: "주문 서비스",
      what: "주문을 '처리 중' 상태로 저장합니다.",
      data: "orders 테이블 커밋.",
      codeLocation: "order/CreateOrderHandler.java",
      failure:
        "여기서 주문 상태를 '완료'로 두면 안 됩니다. 아직 재고도 결제도 확정되지 않았는데 조회 화면에 완료로 보이면, 사용자와 CS가 잘못된 판단을 합니다. 중간 상태를 업무 상태로 드러내는 것이 사가의 중요한 설계 요소입니다.",
      highlight: "s1",
    },
    {
      action: "재고 예약",
      trace: [["s1", "s2"]],
      id: "sg3",
      title: "재고를 예약하고 커밋",
      actor: "재고 서비스",
      what: "해당 상품의 가용 수량을 줄이고 예약 기록을 남깁니다.",
      data: "재고 서비스 DB 커밋.",
      codeLocation: "inventory/ReserveStockHandler.java",
      failure:
        "이 시점에 재고는 실제로 줄었습니다. 다른 고객이 조회하면 그 수량이 빠진 상태로 보입니다 — 아직 주문이 확정되지 않았는데도 그렇습니다. 사가에 격리성이 없다는 말의 구체적인 모습이 이것입니다.",
      highlight: "s2",
    },
    {
      action: "결제 승인",
      trace: [["s2", "s3"]],
      id: "sg4",
      title: "결제를 승인",
      actor: "외부 결제사",
      what: "결제를 요청하고 승인을 받습니다.",
      data: "외부 시스템의 상태 변경.",
      codeLocation: "payment/PaymentClient.java",
      failure:
        "여기가 가장 조심해야 할 단계입니다. 타임아웃이 나면 승인됐는지 모르고, 그냥 재시도하면 이중 결제가 됩니다. 멱등성 키와 상태 조회 경로가 반드시 필요하고, 그것이 없으면 사가 전체의 신뢰성이 무너집니다.",
      highlight: "s3",
    },
    {
      action: "배송 거절",
      trace: [["s3", "fail"]],
      id: "sg5",
      title: "배송 지시가 실패",
      actor: "배송 서비스",
      what: "배송 불가 지역이어서 거부됩니다.",
      data: "실패 결과 → 오케스트레이터.",
      codeLocation: "shipping/RequestShipmentHandler.java",
      failure:
        "이 실패는 업무 규칙 위반이라 재시도해도 소용없습니다. 일시적 장애와 구분해야 하는데, 구분하지 않으면 멀쩡한 주문이 네트워크 오류 한 번에 취소되거나 반대로 영원히 재시도됩니다.",
      highlight: "fail",
    },
    {
      action: "결제 취소부터 역순 실행",
      trace: [["fail", "c3"], ["c3", "c2"], ["c2", "c1"]],
      id: "sg6",
      title: "보상을 역순으로 실행",
      actor: "오케스트레이터",
      what: "결제 취소 → 재고 복원 → 주문 취소 순으로 되돌립니다.",
      data: "각 서비스에 보상 명령.",
      codeLocation: "saga/OrderSagaOrchestrator.java",
      failure:
        "보상도 실패할 수 있습니다. 결제 취소 요청이 거부되거나 결제사가 응답하지 않으면 사가가 중간에 멈춥니다. 이때 무한 재시도하면 시스템이 막히고, 포기하면 데이터가 어긋난 채 남습니다. 실무적으로는 일정 횟수 재시도 후 사람이 처리하도록 표시하는 방법을 씁니다 — 자동으로 해결되지 않는 상황이 존재한다는 것을 인정하는 설계입니다.",
      highlight: "c3",
    },
    {
      action: "최종 상태 기록",
      trace: [["orch", "state"]],
      id: "sg7",
      title: "사가를 종료 상태로 기록",
      actor: "오케스트레이터",
      what: "'보상 완료'로 기록하고 끝냅니다.",
      data: "사가 상태 갱신.",
      codeLocation: "saga/OrderSagaOrchestrator.java",
      failure:
        "종료 기록이 없으면 복구 작업이 이미 끝난 사가를 다시 처리할 수 있습니다. 그리고 '보상 중 실패'로 멈춘 사가에 경보를 걸지 않으면, 아무도 모르는 채 데이터가 어긋난 상태로 남습니다.",
      highlight: "state",
    },
  ],

  directory: {
    tree: [
      { path: "saga", depth: 0, kind: "dir", note: "흐름과 보상이 모이는 곳" },
      { path: "OrderSagaOrchestrator.java", depth: 1, kind: "file", note: "전체 흐름" },
      { path: "OrderSagaState.java", depth: 1, kind: "file", note: "진행 기록" },
      { path: "SagaStep.java", depth: 1, kind: "file", note: "실행 + 보상 쌍" },
      { path: "SagaRecovery.java", depth: 1, kind: "file", note: "멈춘 사가 복구" },
      { path: "order", depth: 0, kind: "dir" },
      { path: "CreateOrderHandler.java", depth: 1, kind: "file" },
      { path: "CancelOrderHandler.java", depth: 1, kind: "file", note: "보상" },
      { path: "inventory", depth: 0, kind: "dir" },
      { path: "ReserveStockHandler.java", depth: 1, kind: "file" },
      { path: "ReleaseStockHandler.java", depth: 1, kind: "file", note: "보상" },
    ],
    rationale: [
      {
        title: "saga/가 독립 폴더인 이유",
        detail:
          "오케스트레이션 방식에서는 전체 흐름이 한곳에 있어야 가치가 있습니다. 이 폴더를 열면 '주문 처리가 어떤 단계를 거치고 실패하면 무엇을 되돌리는가'를 전부 알 수 있어야 합니다.",
      },
      {
        title: "실행과 보상을 짝으로 두는 이유",
        detail:
          "ReserveStockHandler 옆에 ReleaseStockHandler가 있습니다. 보상은 나중에 생각할 것이 아니라 단계를 설계할 때 함께 정해야 하는 것이고, 파일이 짝으로 보이면 빠뜨리기 어려워집니다.",
      },
      {
        title: "OrderSagaState가 영속화되어야 하는 이유",
        detail:
          "메모리에만 두면 프로세스가 죽는 순간 진행 상황이 사라집니다. 그러면 '재고는 차감됐는데 결제는 안 된' 상태를 찾을 방법이 없습니다. 사가에서 상태 영속화는 선택이 아닙니다.",
      },
      {
        title: "SagaRecovery가 필요한 이유",
        detail:
          "중간에 멈춘 사가는 반드시 생깁니다. 주기적으로 '오래 진행 중인 사가'를 찾아 이어 가거나 보상하는 장치가 필요하고, 이것이 없으면 어긋난 데이터가 쌓입니다.",
      },
    ],
    alternatives:
      "조율 방식이 두 가지입니다. microservices.io의 정리에 따르면 코레오그래피는 각 로컬 트랜잭션이 도메인 이벤트를 발행해 다른 서비스의 로컬 트랜잭션을 촉발하는 방식이고, 오케스트레이션은 오케스트레이터가 참여자들에게 어떤 로컬 트랜잭션을 실행할지 알려 주는 방식입니다. 코레오그래피는 중앙 조율자가 없어 결합이 느슨하고 단순한 사가에 가볍지만, 전체 흐름이 코드 어디에도 없어서 단계가 늘수록 이해하기 어려워집니다. 오케스트레이션은 흐름이 한곳에 모여 추적과 보상 순서 관리가 쉽지만, 조율자가 모든 참여자를 알게 되어 결합이 생기고 조율자 자체가 복잡해집니다. 실무적으로는 단계가 두셋이고 분기가 없으면 코레오그래피, 단계가 많거나 조건에 따라 흐름이 갈리면 오케스트레이션을 고르는 경우가 많습니다. 그리고 보상이 필요 없게 설계하는 선택지도 있습니다 — 되돌리기 어려운 작업(결제, 외부 발송)을 사가의 맨 뒤로 미루면, 앞 단계들만 보상하면 되고 가장 어려운 보상을 피할 수 있습니다. 이것이 가능한지 먼저 검토하는 편이 좋습니다.",
    caveat:
      "폴더 구조로는 가장 중요한 것이 드러나지 않습니다. 다섯 가지를 확인하세요. ① 모든 단계에 보상이 정의되어 있는가 — 하나라도 빠지면 그 지점 이후의 실패를 처리할 수 없습니다. ② 각 단계와 보상이 멱등한가 — 메시지는 중복 전달되고 복구 작업은 다시 실행됩니다. ③ 중간 상태가 업무 상태로 드러나는가 — '처리 중'을 '완료'로 보여 주면 사용자와 CS가 잘못 판단합니다. ④ 보상이 실패했을 때의 경로가 있는가 — 자동으로 해결되지 않는 상황이 반드시 생깁니다. ⑤ 멈춘 사가를 찾는 장치가 도는가. 그리고 가장 근본적인 질문 — 애초에 트랜잭션을 나눌 필요가 있었는가. 한 데이터베이스로 묶을 수 있다면 사가의 모든 비용이 불필요합니다.",
  },

  code: {
    intro:
      "세 가지를 봅니다. ① 단계와 보상을 짝으로 정의하고 순서대로 실행하는 오케스트레이터. ② 실패 시 역순으로 보상하는 처리와 보상 자체가 실패할 때의 대응. ③ 중단된 사가를 찾아 복구하는 장치. 이 셋이 없으면 사가는 '잘 될 때만 동작하는' 구조가 됩니다.",

    howToRun:
      "각 참여자를 메모리 구현으로 두고 특정 단계에서 실패를 던지게 하면 보상 흐름을 확인할 수 있습니다. 더 중요한 실험은 보상 자체를 실패시키는 것입니다 — 그때 시스템이 어떻게 반응하는지가 설계의 품질을 보여 줍니다.",
    omitted: [
      "메시지 기반 비동기 단계 — 예제는 동기 호출로 단순화했습니다",
      "격리성 결여에 대한 대응 수단",
      "타임아웃 처리 — 단계가 영원히 응답하지 않는 경우",
      "사가 상태의 동시 갱신 제어",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상",
        files: [
      {
        path: "saga/SagaStep.java + saga/OrderSagaOrchestrator.java",
        treePaths: ["saga/SagaStep.java", "saga/OrderSagaOrchestrator.java"],
        lang: "java",
        does:
          "단계와 보상을 짝으로 정의하고, 순서대로 실행하다 실패하면 역순으로 되돌립니다.",
        connects:
          "각 참여 서비스의 명령 처리기를 호출하고, 사가 상태를 기록합니다.",
        principle:
          "SagaStep이 실행과 보상을 한 쌍으로 묶는다는 점이 핵심입니다. 단계를 정의할 때 보상을 함께 쓰게 되므로 빠뜨리기 어렵습니다. 그리고 실행 목록에서 전체 흐름이 보입니다 — 주문 생성, 재고 예약, 결제 승인, 배송 지시가 순서대로 적혀 있고, 각각의 보상도 그 자리에 있습니다. 실패 처리를 보세요. 완료된 단계만 역순으로 보상하고, 보상 자체가 실패하면 사가를 '수동 개입 필요' 상태로 표시합니다. 자동으로 해결되지 않는 상황이 존재한다는 것을 인정하고 그것을 드러내는 것이, 조용히 실패하는 것보다 훨씬 낫습니다.",
        production:
          "실제로는 각 단계를 메시지로 비동기 호출하는 경우가 많고, 그러면 오케스트레이터가 '응답을 기다리는 상태'를 관리해야 합니다. 그리고 단계가 영원히 응답하지 않는 경우를 위한 타임아웃이 필요합니다. 사가 상태를 갱신하는 코드가 여러 곳에 흩어지면 추적이 어려워지므로, 상태 전이를 한곳에 모으는 편이 좋습니다.",
        highlightLines: [9, 11, 16, 41, 42, 43, 59, 60, 61],
        highlightNote:
          "실행과 보상을 짝으로 선언하고, 성공한 단계를 기록해 두는 부분입니다.",
        code: `package com.example.oms.saga;

import java.util.function.Consumer;

/**
 * 실행과 보상을 한 쌍으로 묶는다.
 * 단계를 정의할 때 보상을 함께 쓰게 되므로 빠뜨리기 어렵다.
 */
public record SagaStep(
        String name,
        Consumer<OrderSagaState> execute,
        // 보상은 나중에 생각할 것이 아니라
        // 단계를 설계할 때 함께 정해야 하는 것이다.
        // 짝으로 두면 "이 단계의 보상은 무엇인가"를
        // 반드시 답하게 된다.
        Consumer<OrderSagaState> compensate) {}

// ── saga/OrderSagaOrchestrator.java ───────────────────────

package com.example.oms.saga;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class OrderSagaOrchestrator {
    private final SagaStateRepository states;
    private final List<SagaStep> steps;

    public OrderSagaOrchestrator(OrderService orders,
                                 InventoryService inventory,
                                 PaymentService payment,
                                 ShippingService shipping,
                                 SagaStateRepository states) {
        this.states = states;
        // 전체 흐름이 여기 다 보인다.
        this.steps = List.of(
                new SagaStep("create-order",
                        s -> orders.create(s),
                        s -> orders.cancel(s)),
                new SagaStep("reserve-stock",
                        s -> inventory.reserve(s),
                        s -> inventory.release(s)),
                new SagaStep("authorize-payment",
                        s -> payment.authorize(s),
                        s -> payment.cancel(s)),
                new SagaStep("request-shipment",
                        s -> shipping.request(s),
                        // 마지막 단계는 보상이 필요 없다.
                        // 실패하면 아직 아무것도 하지 않은 상태다.
                        s -> {}));
    }

    public void run(OrderSagaState state) {
        Deque<SagaStep> completed = new ArrayDeque<>();

        for (SagaStep step : steps) {
            try {
                step.execute().accept(state);
                completed.push(step);
                states.markStepDone(state.sagaId(), step.name());

            } catch (BusinessRuleViolation e) {
                // 업무 규칙 위반 — 재시도해도 소용없다. 되돌린다.
                compensate(state, completed, e.getMessage());
                return;

            } catch (TransientFailure e) {
                // 일시적 장애 — 재시도 대상이다.
                // 이 구분이 없으면 네트워크 오류 한 번에
                // 멀쩡한 주문이 취소된다.
                states.markRetryable(state.sagaId(), step.name(), e.getMessage());
                return;
            }
        }

        states.markCompleted(state.sagaId());
    }

    private void compensate(OrderSagaState state, Deque<SagaStep> completed, String reason) {
        states.markCompensating(state.sagaId(), reason);

        while (!completed.isEmpty()) {
            SagaStep step = completed.pop();
            try {
                step.compensate().accept(state);
                states.markCompensated(state.sagaId(), step.name());

            } catch (Exception e) {
                // 보상도 실패할 수 있다.
                // 무한 재시도하면 막히고, 조용히 포기하면 데이터가 어긋난다.
                // 자동으로 해결되지 않는 상황이 있다는 것을 인정하고
                // 사람이 볼 수 있게 드러낸다.
                states.markNeedsManualIntervention(
                        state.sagaId(), step.name(), e.getMessage());
                return;
            }
        }
        states.markCompensated(state.sagaId());
    }
}`,
      },
      {
        path: "saga/SagaRecovery.java + inventory/ReleaseStockHandler.java",
        treePaths: ["saga/SagaRecovery.java", "inventory/ReleaseStockHandler.java"],
        lang: "java",
        does:
          "중단된 사가를 찾아 이어 가고, 보상이 멱등하게 동작하도록 합니다.",
        connects:
          "사가 상태를 읽어 재개하고, 각 참여 서비스의 보상 처리기를 호출합니다.",
        principle:
          "두 가지가 중요합니다. ① 복구 작업이 반드시 필요합니다. 프로세스는 언제든 죽고, 그때 진행 중이던 사가는 중간 상태로 남습니다. 이것을 찾아 처리하는 장치가 없으면 '재고는 차감됐는데 결제는 안 된' 데이터가 조용히 쌓입니다. ② 보상이 멱등해야 합니다. 복구 작업이 이미 보상된 사가를 다시 보상할 수 있고, 메시지는 중복 전달됩니다. 재고 복원이 두 번 실행되면 없던 재고가 생깁니다 — 이것이 사가에서 멱등성이 선택이 아닌 이유입니다. 예약 ID 단위로 상태를 확인하고 바꾸는 방식이 가장 단순한 해법입니다.",
        production:
          "복구 주기와 '오래된'의 기준을 정해야 합니다. 너무 짧으면 정상 진행 중인 사가를 건드리고, 너무 길면 어긋난 상태가 오래 남습니다. 그리고 수동 개입이 필요한 사가에는 반드시 경보를 걸어야 합니다 — 아무도 보지 않으면 상태를 표시한 의미가 없습니다.",
        highlightLines: [12, 17, 19, 20, 21, 23, 48, 50, 51],
        highlightNote:
          "중간 상태로 멈춘 사가를 찾아내는 장치와, 보상이 여러 번 실행돼도 안전해야 하는 이유입니다.",
        code: `package com.example.oms.saga;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.Duration;

@Component
public class SagaRecovery {
    private final SagaStateRepository states;
    private final OrderSagaOrchestrator orchestrator;

    @Scheduled(fixedDelay = 60_000)
    public void recoverStuckSagas() {
        // 프로세스는 언제든 죽고, 그때 진행 중이던 사가는
        // 중간 상태로 남는다. 이걸 찾아 처리하는 장치가 없으면
        // "재고는 차감됐는데 결제는 안 된" 데이터가 조용히 쌓인다.
        var stuck = states.findInProgressOlderThan(Duration.ofMinutes(10));

        for (OrderSagaState state : stuck) {
            if (state.isCompensating()) {
                orchestrator.resumeCompensation(state);
            } else {
                orchestrator.resume(state);
            }
        }

        // 수동 개입이 필요한 사가에는 반드시 경보를 건다.
        // 아무도 보지 않으면 상태를 표시한 의미가 없다.
        var needsHelp = states.findNeedsManualIntervention();
        if (!needsHelp.isEmpty()) {
            alerts.notify("수동 처리 필요한 사가 " + needsHelp.size() + "건");
        }
    }
}

// ── inventory/ReleaseStockHandler.java ────────────────────

package com.example.oms.inventory;

@Service
public class ReleaseStockHandler {
    @Transactional
    public void release(String reservationId) {
        // 보상은 반드시 멱등해야 한다.
        // 복구 작업이 이미 보상된 사가를 다시 보상할 수 있고,
        // 메시지는 중복 전달된다.
        // 재고 복원이 두 번 실행되면 없던 재고가 생긴다.
        Reservation reservation = reservations.findById(reservationId);

        if (reservation.isReleased()) {
            return;   // 이미 해제됨 — 아무것도 하지 않는다
        }

        stockRepository.increaseAvailable(
                reservation.productId(), reservation.quantity());
        reservation.markReleased();
        // 예약 기록 자체는 지우지 않는다.
        // "예약했다가 해제했다"는 사실도 업무적으로 의미가 있다.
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
        path: "saga/orderSaga.js",
        lang: "javascript",
        does:
          "같은 오케스트레이터를 JavaScript로 표현했습니다.",
        connects:
          "참여 서비스들을 인자로 받고, 사가 상태 저장소에 진행을 기록합니다.",
        principle:
          "단계 배열에서 전체 흐름이 보이고, 각 단계가 `{ name, execute, compensate }`로 자기 보상을 들고 있습니다. 실행 중 완료된 단계를 쌓아 두었다가 역순으로 되돌리는 구조도 같습니다. 주목할 부분은 실패를 두 종류로 나누는 것입니다 — 업무 규칙 위반은 되돌리고, 일시적 장애는 재시도 대상으로 남깁니다. 이 구분이 없으면 네트워크 오류 한 번에 멀쩡한 주문이 취소되거나, 반대로 절대 성공할 수 없는 단계를 영원히 재시도하게 됩니다.",
        production:
          "실제로는 단계를 메시지로 비동기 호출하는 경우가 많아, 이 함수가 한 번에 끝나지 않고 '응답을 기다리는 상태'로 중단됐다가 재개됩니다. 그러면 구조가 상태 기계에 가까워집니다.",
        highlightLines: [40, 41, 42, 44, 45],
        highlightNote:
          "실패를 업무 거절과 일시 장애 두 종류로 나누는 지점입니다.",
        code: `'use strict';

function createOrderSaga({ orders, inventory, payment, shipping, sagaStates }) {
  const steps = [
    {
      name: 'create-order',
      execute: (s) => orders.create(s),
      compensate: (s) => orders.cancel(s),
    },
    {
      name: 'reserve-stock',
      execute: (s) => inventory.reserve(s),
      compensate: (s) => inventory.release(s),
    },
    {
      name: 'authorize-payment',
      execute: (s) => payment.authorize(s),
      compensate: (s) => payment.cancel(s),
    },
    {
      name: 'request-shipment',
      execute: (s) => shipping.request(s),
      compensate: async () => {},   // 마지막 단계는 보상이 필요 없다
    },
  ];

  async function run(state) {
    const completed = [];

    for (const step of steps) {
      try {
        await step.execute(state);
        completed.push(step);
        await sagaStates.markStepDone(state.sagaId, step.name);
      } catch (err) {
        // 실패를 두 종류로 나눈다.
        // 이 구분이 없으면 네트워크 오류 한 번에
        // 멀쩡한 주문이 취소되거나,
        // 절대 성공할 수 없는 단계를 영원히 재시도한다.
        if (err.kind !== 'BUSINESS') {
          await sagaStates.markRetryable(state.sagaId, step.name, err.message);
          return { status: 'RETRY_LATER', step: step.name };
        }
        const restored = await compensate(state, completed, err.message);
        return { status: restored ? 'COMPENSATED' : 'NEEDS_HELP', failedStep: step.name };
      }
    }

    await sagaStates.markCompleted(state.sagaId);
    return { status: 'COMPLETED' };
  }

  async function compensate(state, completed, reason) {
    await sagaStates.markCompensating(state.sagaId, reason);

    // 역순으로 되돌린다.
    for (const step of completed.reverse()) {
      try {
        await step.compensate(state);
        await sagaStates.markCompensated(state.sagaId, step.name);
      } catch (err) {
        // 보상도 실패한다. 사람이 볼 수 있게 드러낸다.
        await sagaStates.markNeedsManualIntervention(
          state.sagaId, step.name, err.message);
        return false;
      }
    }
    return true;
  }

  return { run };
}

module.exports = { createOrderSaga };`,
      },
      {
        path: "inventory/reserveStock.js",
        lang: "javascript",
        does:
          "재고 예약과 해제입니다. 둘 다 멱등하게 만들었습니다.",
        connects:
          "사가의 한 단계와 그 보상입니다.",
        principle:
          "'차감'이 아니라 '예약'으로 설계한 점이 중요합니다. 재고 수량을 직접 줄이면 보상할 때 '얼마나 되돌려야 하는지'를 따로 추적해야 하고, 그 사이에 다른 변경이 끼어들면 틀어집니다. 예약 기록을 남기면 보상이 '그 예약을 해제한다'로 단순해지고, 멱등성도 예약 상태 확인만으로 보장됩니다. 되돌릴 수 있는 형태로 단계를 설계하는 것이 보상을 쉽게 만드는 가장 효과적인 방법입니다. 그리고 예약 기록을 지우지 않고 상태만 바꾸는 점도 의도적입니다 — '예약했다가 해제했다'는 이력이 남아야 나중에 추적할 수 있습니다.",
        production:
          "예약에 만료 시간을 두면 사가가 완전히 사라져도 재고가 영원히 묶이지 않습니다. 실무에서 이 안전장치가 꽤 중요합니다 — 보상이 실패해 수동 개입을 기다리는 동안에도 재고가 자동으로 풀립니다.",
        highlightLines: [8, 9, 37, 38, 39],
        highlightNote:
          "같은 사가의 예약이 이미 있으면 그대로 돌려주는 멱등 처리입니다.",
        code: `'use strict';

function createInventoryService({ db }) {
  async function reserve({ sagaId, lines }) {
    return db.transaction(async (tx) => {
      // 멱등성: 같은 사가가 두 번 와도 예약은 하나다.
      // 복구 작업이 재실행하거나 메시지가 중복 전달될 수 있다.
      const existing = await tx.findReservation(sagaId);
      if (existing) return existing;

      for (const line of lines) {
        // 조건부 갱신 — 가용 수량이 충분할 때만 줄인다.
        const updated = await tx.query(
          \`UPDATE stock SET available = available - $1
           WHERE product_id = $2 AND available >= $1\`,
          [line.quantity, line.productId],
        );
        if (updated.rowCount === 0) {
          throw Object.assign(new Error('INSUFFICIENT_STOCK'), {
            kind: 'BUSINESS_RULE',   // 재시도 대상이 아니다
            productId: line.productId,
          });
        }
      }

      // 예약 기록을 남긴다. 보상이 "이 예약을 해제한다"로 단순해진다.
      // 만료 시간을 두면 사가가 사라져도 재고가 영원히 묶이지 않는다.
      return tx.createReservation({
        sagaId, lines, status: 'RESERVED',
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      });
    });
  }

  async function release({ sagaId }) {
    return db.transaction(async (tx) => {
      const reservation = await tx.findReservation(sagaId);
      if (!reservation || reservation.status === 'RELEASED') {
        return;   // 멱등: 이미 해제됨
      }

      for (const line of reservation.lines) {
        await tx.query(
          'UPDATE stock SET available = available + $1 WHERE product_id = $2',
          [line.quantity, line.productId],
        );
      }
      // 기록을 지우지 않고 상태만 바꾼다 — 이력이 남는다.
      await tx.updateReservation(sagaId, { status: 'RELEASED' });
    });
  }

  return { reserve, release };
}

module.exports = { createInventoryService };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "add-step",
      label: "적립금 차감",
      trigger:
        "주문 처리에 '적립금 차감' 단계를 추가해야 합니다. 결제 전에 들어갑니다.",
      before:
        "주문 생성 → 재고 예약 → 결제 승인 → 배송 지시 네 단계입니다.",
      impactPoint: "차감 단계를 넣고 이후 단계가 실패하면 같은 적립금 거래를 취소하도록 보상 동작을 연결합니다.",
      touched: [
        {
          path: "saga/OrderSagaOrchestrator.java",
          why: "단계 목록에 끼워 넣습니다.",
        },
        {
          path: "point/DeductPointHandler.java + RestorePointHandler.java (신규)",
          why: "실행과 보상을 짝으로 만듭니다.",
        },
      ],
      untouched: [
        {
          path: "기존 단계들",
          why: "각 단계는 자기 일만 알고 앞뒤를 모릅니다.",
        },
      ],
      caveat:
        "오케스트레이션 방식이라 '목록에 한 줄 추가'로 끝나는 것이고, 코레오그래피였다면 훨씬 번거롭습니다 — 재고 서비스가 발행하던 이벤트를 적립금 서비스가 받고, 적립금 서비스가 새 이벤트를 발행하고, 결제 서비스가 구독 대상을 바꿔야 합니다. 즉 끼워 넣으려면 앞뒤 서비스를 모두 고쳐야 하고, 전체 흐름을 아는 사람이 없으면 무엇을 고쳐야 하는지도 알기 어렵습니다. 단계가 늘어날 것 같으면 오케스트레이션이 유리한 이유가 이것입니다. 그리고 새 단계의 보상을 설계할 때 질문이 하나 생깁니다 — 적립금을 복원했는데 그 사이에 고객이 다른 주문에서 적립금을 썼다면? 이런 상호작용이 보상 설계를 어렵게 만드는 전형적인 경우이고, 단계를 추가할 때마다 조합이 늘어납니다.",
      condition:
        "새 단계의 보상이 정의 가능할 것. 되돌릴 수 없는 작업이면 사가의 맨 뒤로 보내야 합니다.",
      versus:
        "한 트랜잭션이었다면 메서드에 한 줄 추가하고 끝입니다. 사가는 보상까지 설계해야 하고, 그 보상이 다른 단계와 어떻게 상호작용하는지도 봐야 합니다.",
    },
    {
      id: "isolation-anomaly",
      label: "재고 경합",
      trigger:
        "재고가 1개 남은 상품에 두 고객이 동시에 주문했는데, 둘 다 주문 완료 화면을 보고 나중에 한 명이 취소되었습니다.",
      before:
        "재고 예약이 사가의 두 번째 단계입니다.",
      impactPoint: "사용 가능한 재고를 원자적으로 확인·예약하고 사가가 끝나기 전까지 주문을 처리 중으로 표시합니다.",
      touched: [
        {
          path: "inventory/ReserveStockHandler",
          why: "조건부 갱신으로 동시 예약을 막습니다.",
        },
        {
          path: "주문 상태 표시",
          why: "'처리 중'과 '확정'을 구분해 보여 줍니다.",
        },
      ],
      untouched: [
        { path: "사가의 단계 순서", why: "재고 예약 단계에서 동시성을 제어하므로 기존 실행 순서와 보상 순서를 유지할 수 있습니다." },
      ],
      caveat:
        "이것이 사가에서 가장 중요하고 가장 과소평가되는 문제입니다. 데이터베이스 트랜잭션은 원자성·일관성·격리성·지속성을 보장하지만, 사가는 격리성이 없습니다 — microservices.io도 이 점을 사가의 어려움으로 들며 대응 수단을 써야 한다고 설명합니다. 구체적으로 무슨 뜻이냐면, 사가가 진행되는 동안 각 단계의 결과가 이미 커밋되어 다른 트랜잭션에 보인다는 것입니다. 그래서 ① 아직 확정되지 않은 주문의 재고 차감이 다른 고객에게 보이고 ② 나중에 보상되면 '있었다가 없어진' 데이터가 생기고 ③ 그 사이에 다른 작업이 그 데이터를 읽고 판단할 수 있습니다. 이 문제는 구조로 없앨 수 없고 개별적으로 대응해야 합니다 — 조건부 갱신으로 동시 변경을 막거나, 중간 상태를 명시적으로 표시해 다른 작업이 건드리지 않게 하거나, 읽은 값을 다시 확인하는 식입니다. 어느 것도 완전하지 않습니다.",
      condition:
        "어떤 이상 상황이 업무적으로 허용되고 어떤 것이 안 되는지 정해져 있을 것.",
      versus:
        "한 트랜잭션이었다면 격리 수준 설정만으로 해결됩니다. 사가로 나누는 순간 그 보장을 잃고, 각 상황을 직접 다뤄야 합니다. 이것이 분산의 가장 큰 숨은 비용입니다.",
    },
    {
      id: "compensation-fails",
      label: "보상 실패",
      trigger:
        "결제 취소 요청이 결제사 정책상 거부되었습니다. 당일 취소만 가능한데 사가가 자정을 넘겼습니다.",
      before:
        "결제 승인 후 배송 단계에서 실패해 보상 중입니다.",
      impactPoint: "같은 취소 요청을 반복해도 성공할 수 없으므로 자동 재시도를 멈추고 운영자가 조치할 수 있게 합니다.",
      touched: [
        {
          path: "saga/OrderSagaOrchestrator",
          why: "수동 개입 필요 상태로 표시하고 경보를 보냅니다.",
        },
        {
          path: "운영 화면",
          why: "담당자가 처리할 수 있는 목록을 제공합니다.",
        },
      ],
      untouched: [
        {
          path: "다른 사가들",
          why: "한 사가의 수동 처리가 다른 사가를 막지 않아야 합니다.",
        },
      ],
      caveat:
        "보상이 실패하는 상황은 반드시 생깁니다. 외부 시스템의 정책, 시간 제약, 상대의 장애는 우리가 통제할 수 없습니다. 중요한 것은 이 상황을 설계에 포함시키는 것입니다. ① 무한 재시도는 안 됩니다 — 결제사 정책상 안 되는 것은 몇 번을 해도 안 되고, 그동안 다른 처리가 막힙니다. ② 조용히 포기해도 안 됩니다 — 데이터가 어긋난 채 아무도 모르게 됩니다. ③ 사람이 처리할 수 있게 드러내는 것이 현실적인 답입니다. 그러려면 어느 단계까지 보상됐는지, 무엇이 남았는지, 무엇을 해야 하는지가 기록되어 있어야 합니다. 그리고 보상을 쉽게 만드는 설계가 더 근본적인 대응입니다 — 되돌리기 어려운 작업을 사가의 맨 뒤로 미루면, 결제 승인 후에 실패할 단계가 없어져 이 상황 자체가 줄어듭니다. 배송 가능 여부를 결제 전에 확인하도록 순서를 바꾸는 것이 그 예입니다.",
      condition:
        "수동 처리에 필요한 정보가 사가 상태에 기록되어 있을 것.",
      versus:
        "한 트랜잭션이었다면 롤백이 실패하는 일이 사실상 없습니다. 사가의 보상은 또 하나의 업무 작업이라 똑같이 실패할 수 있습니다.",
    },
  ],

  pros: [
    {
      claim: "분산된 서비스에 걸친 업무를 완결할 수 있습니다",
      because:
        "서비스마다 데이터베이스가 다르면 하나의 트랜잭션으로 묶을 수 없습니다. 사가는 그 제약 안에서 '전부 되거나 전부 되돌려진' 상태를 만드는 방법을 제공합니다. 분산 트랜잭션을 쓰지 않고도 가능합니다.",
      unless:
        "격리성이 없어서 진행 중인 상태가 밖에서 보입니다. 완전히 같은 보장이 아닙니다.",
    },
    {
      claim: "각 서비스가 자기 데이터만 다룹니다",
      because:
        "단계마다 자기 DB에 커밋하고 끝냅니다. 다른 서비스의 데이터베이스를 알 필요가 없고, 서비스 간 결합이 낮게 유지됩니다.",
      unless:
        "보상을 설계하려면 결국 다른 단계와의 상호작용을 알아야 합니다. 완전히 독립적일 수는 없습니다.",
    },
    {
      claim: "외부 시스템을 흐름에 포함시킬 수 있습니다",
      because:
        "외부 결제사는 우리 트랜잭션에 참여할 수 없지만, 사가의 한 단계로는 들어옵니다. '승인'과 '취소'라는 업무 동작이 있으면 충분합니다. 모놀리스에서도 외부 시스템이 끼면 같은 문제가 생기므로, 사가의 적용 범위는 마이크로서비스보다 넓습니다.",
      unless:
        "외부 시스템의 보상이 실패할 수 있고 그것은 우리가 통제할 수 없습니다.",
    },
    {
      claim: "진행 상황과 실패 처리가 한곳에 드러납니다",
      because:
        "오케스트레이션 방식이라면 전체 흐름과 보상이 한 파일에 있습니다. 어떤 단계가 있고 실패하면 무엇을 되돌리는지를 읽을 수 있고, 사가 상태를 보면 어디까지 왔는지 알 수 있습니다. 흩어진 try-catch보다 훨씬 낫습니다.",
      unless:
        "코레오그래피 방식이라면 이 이점이 없습니다. 흐름이 각 서비스에 흩어집니다.",
    },
  ],

  cons: [
    {
      claim: "격리성이 없습니다",
      because:
        "사가가 진행되는 동안 각 단계의 결과가 이미 커밋되어 다른 트랜잭션에 보입니다. 확정되지 않은 주문의 재고 차감이 다른 고객에게 보이고, 나중에 보상되면 '있었다가 없어진' 데이터가 생깁니다. microservices.io도 이것을 사가의 어려움으로 들며 대응 수단을 써야 한다고 설명합니다. 이 문제는 구조로 없앨 수 없습니다.",
      unless:
        "중간 상태가 밖에서 보여도 업무적으로 괜찮은 영역이라면 부담이 적습니다. 다만 재고나 잔액처럼 희소한 자원이 끼면 거의 항상 문제가 됩니다.",
    },
    {
      claim: "보상을 하나하나 직접 설계해야 합니다",
      because:
        "microservices.io는 개발자가 사가 초반에 만든 변경을 명시적으로 되돌리는 보상 트랜잭션을 설계해야 한다는 점을 이 패턴의 부담으로 듭니다. 자동으로 되는 것이 아니고, 단계가 늘면 보상 사이의 상호작용까지 고려해야 해서 조합이 빠르게 늘어납니다.",
      unless:
        "되돌리기 쉬운 형태로 단계를 설계하면(차감 대신 예약) 보상이 단순해집니다.",
    },
    {
      claim: "보상 자체가 실패할 수 있습니다",
      because:
        "보상도 하나의 업무 작업이라 똑같이 실패합니다. 외부 시스템의 정책이나 장애는 통제할 수 없고, 무한 재시도도 조용한 포기도 답이 아닙니다. 결국 사람이 처리하는 경로를 만들어야 합니다.",
      unless:
        "되돌리기 어려운 작업을 사가의 맨 뒤로 미루면 이 상황 자체가 줄어듭니다.",
    },
    {
      claim: "중간 상태를 업무와 화면에서 다뤄야 합니다",
      because:
        "'처리 중'인 주문이 존재하고, 그것이 사용자와 CS에게 보입니다. 완료로 보여 주면 잘못된 판단을 하고, 아예 안 보여 주면 '주문했는데 없다'가 됩니다. 상태 모델과 화면이 함께 바뀌어야 하므로 백엔드만의 변경이 아닙니다.",
      unless:
        "사가가 매우 빨리 끝나는 영역이라면 체감이 적습니다. 다만 장애 시에는 길어집니다.",
    },
    {
      claim: "추적과 운영 비용이 큽니다",
      because:
        "한 업무가 여러 서비스에 걸쳐 일어나고, 중간에 멈추거나 보상 중일 수 있습니다. 상태를 기록하고, 멈춘 사가를 찾고, 수동 처리 대기를 모니터링하는 장치가 모두 필요합니다. 이것들은 나중에 붙이기 어렵습니다.",
      unless:
        "단계가 둘셋이고 실패가 드물면 부담이 작습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "서비스마다 데이터베이스가 분리되어 있을 때",
        why: "하나의 트랜잭션으로 묶을 수 없으므로 선택지가 사실상 사가뿐입니다. 마이크로서비스에서 이 패턴이 자주 언급되는 이유입니다.",
      },
      {
        case: "외부 시스템이 흐름에 포함될 때",
        why: "결제사, 물류사, 외부 인증은 우리 트랜잭션에 참여할 수 없습니다. 모놀리스에서도 같은 문제가 생기므로, 분산 여부와 무관하게 필요할 수 있습니다.",
      },
      {
        case: "각 단계의 보상이 업무적으로 정의 가능할 때",
        why: "예약과 해제, 승인과 취소처럼 반대 작업이 자연스러운 영역입니다. 보상이 정의되지 않으면 사가가 성립하지 않습니다.",
      },
      {
        case: "중간 상태가 밖에서 보여도 업무적으로 감당할 수 있을 때",
        why: "격리성이 없다는 전제를 받아들일 수 있어야 합니다. '처리 중' 상태를 업무가 인정하는지가 관건입니다.",
      },
    ],
    overkillWhen: [
      {
        case: "한 데이터베이스로 묶을 수 있을 때",
        why: "묶을 수 있다면 묶는 것이 압도적으로 낫습니다. 트랜잭션은 원자성뿐 아니라 격리성까지 공짜로 주고, 사가는 그 격리성을 잃습니다.",
      },
      {
        case: "되돌릴 수 없는 작업이 중간에 있을 때",
        why: "메일 발송, 물리적 출고, 외부 공시는 보상할 수 없습니다. 이런 작업은 사가의 맨 뒤로 보내야 하고, 중간에 있어야만 한다면 사가가 맞지 않습니다.",
      },
      {
        case: "격리성 결여가 업무적으로 허용되지 않을 때",
        why: "금액이 잠시라도 어긋나면 안 되는 영역이라면, 사가의 중간 상태를 받아들일 수 없습니다. 설계를 다시 보는 편이 낫습니다.",
      },
      {
        case: "단계가 둘이고 둘 다 같은 DB일 때",
        why: "트랜잭션으로 끝날 일에 사가 상태와 보상과 복구 장치를 만드는 것은 순손실입니다.",
      },
    ],
    teamNeeds:
      "① 보상 설계 능력 — 각 단계의 반대 작업을 업무적으로 정의할 수 있어야 합니다. ② 멱등성에 대한 이해 — 모든 단계와 보상이 중복 실행을 견뎌야 합니다. ③ 중간 상태를 포함한 상태 모델 — 업무와 화면 담당자가 함께 정해야 합니다. ④ 운영 장치 — 멈춘 사가 탐지, 수동 처리 화면, 경보. ⑤ 격리성 결여에 대한 합의 — 어떤 이상 상황이 허용되는지 업무가 판단해야 합니다.",
    smallProjectCost:
      "단계가 둘셋이고 같은 데이터베이스를 쓴다면 사가는 과합니다. 트랜잭션으로 묶으세요. 다만 외부 시스템이 끼어 있다면 규모와 무관하게 비슷한 문제를 만나므로, 가장 가벼운 형태를 쓸 수 있습니다 — 처리 상태를 테이블에 기록하고, 실패 시 되돌릴 작업을 명시적인 함수로 두고, 멈춘 건을 찾는 배치를 하나 두는 것. 사가라고 부르지 않아도 필요한 것은 같고, 프레임워크나 메시지 브로커 없이도 됩니다. 중요한 것은 이름이 아니라 '중간에 멈춘 상태가 반드시 생긴다'는 사실을 설계에 포함시키는 것입니다.",
  },

  misconceptions: [
    {
      claim: "보상 트랜잭션은 데이터베이스 롤백과 같은 것이다.",
      verdict: "아니요",
      explanation:
        "완전히 다릅니다. 롤백은 아직 커밋되지 않은 변경을 없던 일로 만들고, 아무 흔적도 남기지 않으며, 다른 트랜잭션은 그 변경을 본 적조차 없습니다. 보상은 이미 커밋되어 세상에 영향을 준 변경을 '반대 작업으로 상쇄'하는 것입니다. 그래서 ① 그 사이에 다른 작업이 중간 상태를 보고 판단했을 수 있고 ② 보상 자체가 업무 작업이라 실패할 수 있고 ③ '했다가 되돌렸다'는 이력이 남습니다. 결제를 취소해도 승인 기록과 취소 기록이 둘 다 남고, 고객 명세서에 찍힐 수도 있습니다. 이 차이를 이해하지 못하면 사가 설계가 전부 어긋납니다.",
    },
    {
      claim: "사가를 쓰면 분산 트랜잭션과 같은 보장을 얻는다.",
      verdict: "아니요",
      explanation:
        "가장 중요한 차이가 격리성입니다. 데이터베이스 트랜잭션은 진행 중인 변경을 다른 트랜잭션에 숨기지만, 사가는 각 단계가 커밋되는 즉시 모두에게 보입니다. microservices.io도 이 점을 사가의 어려움으로 들며 대응 수단이 필요하다고 설명합니다. 실제 모습은 이렇습니다 — 아직 확정되지 않은 주문 때문에 재고가 줄어 다른 고객이 구매하지 못하고, 그 주문이 나중에 취소되면 재고가 돌아옵니다. 그 사이에 다른 작업이 줄어든 재고를 보고 판단했다면 그 판단은 잘못된 전제 위에 있습니다. 이 문제는 구조로 없앨 수 없고, 상황마다 개별 대응해야 합니다.",
    },
    {
      claim: "사가는 마이크로서비스에서만 필요하다.",
      verdict: "아니요",
      explanation:
        "트랜잭션에 참여할 수 없는 대상이 끼면 모놀리스에서도 같은 문제가 생깁니다. 외부 결제사에 승인을 요청하고 그 뒤 DB 작업이 실패하면, 우리 트랜잭션은 롤백되지만 결제 승인은 남아 있습니다. 되돌리려면 취소 요청을 보내야 하고, 그 요청이 실패할 수도 있습니다 — 사가가 다루는 문제 그대로입니다. 그래서 단일 데이터베이스를 쓰는 시스템에서도 외부 연동이 있으면 보상과 상태 추적이 필요하고, 그것을 사가라고 부르든 아니든 설계는 같습니다.",
    },
    {
      claim: "오케스트레이션보다 코레오그래피가 더 좋은 설계다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "코레오그래피는 중앙 조율자가 없어 결합이 느슨하고, 단계가 둘셋인 단순한 사가에서는 가볍고 자연스럽습니다. 하지만 단계가 늘면 문제가 생깁니다 — 전체 흐름이 코드 어디에도 없어서 '주문 후 무슨 일이 일어나는가'를 아무도 모르고, 보상 순서를 관리하기 어렵고, 중간에 단계를 끼워 넣으려면 앞뒤 서비스를 모두 고쳐야 합니다. 오케스트레이션은 조율자가 모든 참여자를 알게 되는 결합이 생기지만, 흐름과 보상이 한곳에 모여 추적과 변경이 쉽습니다. 어느 쪽이 '더 좋은 설계'가 아니라, 단계 수와 분기 유무가 선택을 정합니다.",
    },
    {
      claim: "보상만 잘 만들면 사가는 안전하다.",
      verdict: "아니요",
      explanation:
        "보상 외에 세 가지가 더 필요합니다. ① 사가 상태의 영속화 — 프로세스가 죽으면 진행 상황이 사라지고, 그러면 중간 상태를 찾을 방법이 없습니다. ② 멱등성 — 단계와 보상이 중복 실행될 수 있고, 재고 복원이 두 번 되면 없던 재고가 생깁니다. ③ 멈춘 사가를 찾는 장치 — 중단은 반드시 생기고, 찾지 않으면 어긋난 데이터가 쌓입니다. 그리고 '보상이 실패하면 어떻게 하는가'까지 정해야 사가가 완성됩니다. 보상 함수를 작성한 것만으로는 잘 될 때만 동작하는 구조입니다.",
    },
  ],

  related: [
    {
      slug: "microservices",
      relation:
        "서비스마다 데이터베이스를 가지면 분산 트랜잭션을 쓸 수 없어 사가가 사실상 필요해집니다.",
    },
    {
      slug: "event-driven",
      relation:
        "코레오그래피 방식의 사가는 이벤트 연쇄로 이루어집니다. 전체 흐름이 흩어지는 문제도 함께 따라옵니다.",
    },
    {
      slug: "message-queue",
      relation:
        "단계 사이의 전달 수단입니다. 중복 전달이 생기므로 모든 단계가 멱등해야 합니다.",
    },
    {
      slug: "event-sourcing",
      relation:
        "각 단계와 보상이 이벤트로 남으면 진행 이력을 따로 기록할 필요가 줄어듭니다.",
    },
    {
      slug: "modular-monolith",
      relation:
        "같은 데이터베이스를 쓰면 트랜잭션으로 묶을 수 있어 사가가 필요 없습니다. 나누기 전에 검토할 대안입니다.",
    },
  ],

  takeaways: [
    "큰 트랜잭션을 작은 로컬 트랜잭션의 연속으로 바꾸고, 실패하면 앞의 것들을 보상 작업으로 되돌립니다.",
    "보상은 롤백이 아닙니다. 이미 커밋되어 세상에 영향을 준 변경을 반대 작업으로 상쇄하는 것이고, 그래서 보상도 실패할 수 있습니다.",
    "사가 전체의 격리성이 자동으로 보장되지는 않습니다. 다른 작업이 중간 상태를 읽을 수 있으므로 보류 상태나 버전 검사 같은 대책이 필요합니다.",
    "조율 방식은 둘입니다 — 흐름이 한곳에 모이는 오케스트레이션과 결합이 느슨한 코레오그래피. 단계 수와 분기가 선택을 정합니다.",
    "보상 함수만으로는 부족합니다. 상태 영속화, 멱등성, 멈춘 사가 탐지, 보상 실패 시의 경로가 함께 있어야 합니다.",
  ],

  quiz: [
    {
      question:
        "'보상 트랜잭션은 결국 롤백이니까 데이터가 원래대로 돌아간다'는 설명의 문제는?",
      options: [
        "보상이 롤백보다 느리다.",
        "보상은 이미 커밋되어 다른 작업에 보인 변경을 반대 작업으로 상쇄하는 것이다. 그 사이에 다른 작업이 중간 상태를 보고 판단했을 수 있고, 보상 자체가 실패할 수도 있으며, 이력도 남는다.",
        "보상은 같은 트랜잭션 안에서 실행되어야 한다.",
        "보상은 자동으로 생성된다.",
      ],
      answerIndex: 1,
      explanation:
        "롤백은 커밋되지 않은 변경을 없던 일로 만들고 다른 트랜잭션은 그것을 본 적조차 없습니다. 보상은 다릅니다 — 재고가 이미 줄어 다른 고객에게 보였고, 결제가 이미 승인되어 고객 명세서에 찍혔을 수 있습니다. 보상은 그것을 '되돌리는 새로운 업무 작업'이고, 결제사 정책상 거부될 수도 있습니다. 그래서 사가 설계에서는 '보상이 실패하면 어떻게 하는가'까지 정해야 하고, 그 답은 대개 '사람이 처리할 수 있게 드러낸다'입니다. 이 차이를 롤백과 같다고 생각하면 설계 전체가 어긋납니다.",
      sectionAnchor: "overview",
      sectionLabel: "한눈에 이해하기",
    },
    {
      question:
        "재고가 1개 남은 상품에 두 고객이 동시에 주문했습니다. 둘 다 주문 완료 화면을 봤지만 한 명은 나중에 취소되었습니다. 사가의 어떤 성질 때문입니까?",
      options: [
        "보상 트랜잭션이 잘못 설계되었다.",
        "사가에는 격리성이 없다. 각 단계가 커밋되는 즉시 결과가 모두에게 보이고, 확정되지 않은 사가의 중간 상태가 다른 작업의 판단에 섞여 든다.",
        "메시지가 중복 전달되었다.",
        "오케스트레이션 대신 코레오그래피를 썼기 때문이다.",
      ],
      answerIndex: 1,
      explanation:
        "데이터베이스 트랜잭션은 진행 중인 변경을 다른 트랜잭션에 숨기지만, 사가는 각 로컬 트랜잭션이 커밋되는 즉시 결과를 공개합니다. microservices.io도 이 격리성 결여를 사가의 어려움으로 들며 대응 수단이 필요하다고 설명합니다. 이것은 보상 설계의 문제가 아니라 사가의 본질적 성질이라, 구조를 바꿔서 없앨 수 없습니다. 대응은 개별적입니다 — 조건부 갱신으로 동시 예약을 막고, '처리 중'과 '확정'을 구분해 보여 주고, 판단에 쓸 값을 다시 확인하는 식입니다. 그리고 이 중 어느 것도 완전하지 않다는 점을 인정하고 업무와 합의해야 합니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
    {
      question:
        "사가의 모든 단계에 보상 함수를 작성했습니다. 아직 빠진 것 중 가장 치명적인 것은?",
      options: [
        "보상 함수의 단위 테스트",
        "사가 상태의 영속화와 멈춘 사가를 찾는 장치. 프로세스가 죽으면 진행 상황이 사라지고, 중간 상태를 찾을 방법이 없어진다.",
        "코레오그래피 방식으로의 전환",
        "분산 트랜잭션 관리자 도입",
      ],
      answerIndex: 1,
      explanation:
        "보상 함수는 '실패를 감지했을 때' 쓰는 것인데, 프로세스가 중간에 죽으면 감지할 주체 자체가 사라집니다. 그러면 '재고는 예약됐는데 결제는 안 된' 상태가 남고, 상태 기록이 없으면 그런 사가가 존재한다는 사실조차 알 수 없습니다. 그래서 사가에서는 ① 단계마다 상태를 영속 저장소에 기록하고 ② 주기적으로 오래 진행 중인 사가를 찾아 이어 가거나 보상하는 장치가 필수입니다. 여기에 멱등성이 더해져야 합니다 — 복구가 이미 끝난 작업을 다시 실행할 수 있고, 재고 복원이 두 번 되면 없던 재고가 생깁니다. 보상 함수만 있는 사가는 잘 될 때만 동작합니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
  ],

  sources: [
    {
      title: "Pattern: Saga",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/saga.html",
      helpsWith: "서비스별 로컬 트랜잭션과 보상 작업, 두 가지 조율 방식, 격리의 한계를 다룹니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
    },
    {
      title: "Pattern: Database per service",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/database-per-service.html",
      helpsWith: "서비스가 데이터를 소유하고 다른 서비스는 공개된 API로 접근하는 패턴을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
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
      title: "Microservice Trade-Offs",
      author: "Martin Fowler · 2015-07-01",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith: "서비스 경계의 이점과 원격 호출, 일관성, 운영 복잡성의 비용을 비교합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
  ],
};
