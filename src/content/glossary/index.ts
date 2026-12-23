/**
 * 이 말을 어느 쪽 글에서 쓰는가.
 *
 * "shared"는 양쪽에서 같은 뜻으로 쓰이는 일반 용어입니다 — 정의 자체에
 * 프론트엔드·백엔드 구분이 없고, 두 영역의 페이지가 모두 이 말을 씁니다.
 * 이런 용어는 어느 쪽으로 걸러도 함께 보여 줍니다.
 */
export type GlossaryScope = "frontend" | "backend" | "shared";

export interface GlossaryTerm {
  /** 본문에서 <Term id="..."> 로 참조하는 키. */
  id: string;
  /** 목록을 조립할 때 붙습니다. 개별 항목에는 적지 않습니다. */
  scope?: GlossaryScope;
  term: string;
  english?: string;
  /** 1. 쉬운 정의 */
  plain: string;
  /** 2. OMS 예시 */
  oms: string;
  /** 3. 관련 페이지 */
  related: { slug: string; label: string }[];
  /** 자주 같이 오해되는 개념이 있으면 짚습니다. */
  notToConfuse?: string;
}

import { FRONTEND_GLOSSARY } from "./frontend";

const BACKEND_GLOSSARY: GlossaryTerm[] = [
  {
    id: "domain",
    term: "도메인",
    english: "Domain",
    plain:
      "소프트웨어가 다루는 업무 영역입니다. 주문 관리에서는 접수부터 취소까지의 업무와 규칙이 여기에 속합니다.",
    oms: "주문 관리 시스템의 도메인은 '주문'입니다. 주문이 언제 생기고, 어떤 상태를 거치고, 언제 취소할 수 있는지에 관한 규칙 전부가 도메인에 속합니다. PostgreSQL을 쓰는지 MySQL을 쓰는지는 도메인이 아닙니다.",
    related: [
      { slug: "ddd", label: "도메인 주도 설계 기반 구조" },
      { slug: "clean", label: "클린 아키텍처" },
    ],
  },
  {
    id: "domain-model",
    term: "도메인 모델",
    english: "Domain Model",
    plain:
      "업무 개념과 규칙을 코드로 표현한 모델입니다. 주문이 어떤 값을 가지고 언제 확정될 수 있는지 함께 표현합니다.",
    oms: "Order 클래스가 '확정된 주문은 다시 확정할 수 없다'는 규칙을 confirm() 메서드 안에 가지고 있다면, Order는 도메인 모델입니다. 반대로 getter와 setter만 있고 모든 규칙이 Service에 있다면 그건 빈약한 도메인 모델입니다.",
    related: [
      { slug: "onion", label: "어니언 아키텍처" },
      { slug: "ddd", label: "도메인 주도 설계 기반 구조" },
    ],
    notToConfuse:
      "DB 테이블과 1:1로 대응하는 엔티티 클래스는 영속 모델이지 반드시 도메인 모델은 아닙니다. 둘을 같은 클래스로 쓰면 저장 기술의 제약이 업무 규칙의 표현을 결정하게 됩니다.",
  },
  {
    id: "entity",
    term: "엔티티",
    english: "Entity",
    plain:
      "속성이 바뀌어도 '같은 것'으로 식별되는 대상입니다. 식별자(ID)로 구분합니다.",
    oms: "주문 번호 ORD-1001은 상태가 PENDING에서 CONFIRMED로 바뀌어도 같은 주문입니다. 반면 '수량 2, 단가 12,000원'이라는 주문 항목은 값이 같으면 같은 것으로 취급해도 되므로 값 객체에 가깝습니다.",
    related: [
      { slug: "clean", label: "클린 아키텍처" },
      { slug: "ddd", label: "도메인 주도 설계 기반 구조" },
    ],
    notToConfuse:
      "JPA의 @Entity와 DDD의 엔티티는 이름만 같고 층위가 다릅니다. 전자는 영속 매핑의 단위, 후자는 식별성을 가진 도메인 개념입니다.",
  },
  {
    id: "usecase",
    term: "유스케이스",
    english: "Use Case",
    plain:
      "사용자나 다른 시스템이 이 애플리케이션으로 달성하려는 하나의 일입니다. '무엇을 할 수 있는가'의 단위입니다.",
    oms: "'주문을 생성한다', '주문을 취소한다', '주문 상태를 조회한다'가 각각 하나의 유스케이스입니다. 클린 아키텍처에서는 이것이 독립된 클래스(CreateOrderUseCase)가 되고, 레이어드에서는 보통 Service의 메서드 하나가 됩니다.",
    related: [
      { slug: "clean", label: "클린 아키텍처" },
      { slug: "hexagonal", label: "헥사고날 아키텍처" },
    ],
  },
  {
    id: "dependency",
    term: "의존성",
    english: "Dependency",
    plain:
      "A가 동작하기 위해 B를 알아야 한다면 A는 B에 의존합니다. 코드에서는 import 또는 타입 참조로 드러납니다.",
    oms: "OrderService가 OrderRepository 타입을 참조하면 OrderService는 OrderRepository에 의존합니다. 이때 중요한 건 '누가 누구를 아는가'이지 '실행 중에 누가 먼저 호출되는가'가 아닙니다.",
    related: [
      { slug: "layered", label: "레이어드 아키텍처" },
      { slug: "clean", label: "클린 아키텍처" },
    ],
  },
  {
    id: "dip",
    term: "의존성 역전",
    english: "Dependency Inversion",
    plain:
      "상위 정책과 하위 구현이 모두 추상화에 의존하도록 설계하는 원칙입니다. 예를 들어 주문 로직이 정의한 저장 인터페이스를 데이터베이스 어댑터가 구현합니다.",
    oms: "OrderService가 '주문을 저장할 무언가'라는 인터페이스를 자기 쪽에 정의하고, PostgreSQL 저장 코드가 그 인터페이스를 구현합니다. 실행 중에는 여전히 Service가 저장 코드를 호출하지만, 소스 코드상으로는 저장 코드가 Service 쪽을 바라봅니다.",
    related: [
      { slug: "clean", label: "클린 아키텍처" },
      { slug: "hexagonal", label: "헥사고날 아키텍처" },
      { slug: "onion", label: "어니언 아키텍처" },
    ],
    notToConfuse:
      "의존성 주입(DI)과 다릅니다. 주입은 '객체를 밖에서 넣어 주는' 기법이고, 역전은 '인터페이스를 누가 소유하는가'의 문제입니다. 주입만 쓰고 역전은 하지 않는 코드가 매우 흔합니다.",
  },
  {
    id: "interface",
    term: "인터페이스",
    english: "Interface",
    plain:
      "무엇을 할 수 있는지만 적어 두고 어떻게 하는지는 비워 둔 계약입니다. 호출하는 쪽과 구현하는 쪽을 떼어 놓습니다.",
    oms: "OrderRepository에 save(order)와 findById(id)만 선언해 두면, 호출하는 코드는 그것이 SQL인지 Map인지 알 필요가 없습니다. 다만 계약에 저장 기술의 어휘가 들어가면 분리 효과는 사라집니다.",
    related: [
      { slug: "hexagonal", label: "헥사고날 아키텍처" },
      { slug: "layered", label: "레이어드 아키텍처" },
    ],
  },
  {
    id: "port",
    term: "포트",
    english: "Port",
    plain:
      "애플리케이션이 외부와 주고받을 수 있는 작업을 정의한 계약입니다. 입력 포트는 앱이 제공하는 기능을, 출력 포트는 앱에 필요한 외부 기능을 정합니다.",
    oms: "'주문을 접수한다'는 들어오는 쪽 포트이고, '주문을 저장한다'는 나가는 쪽 포트입니다. HTTP인지 메시지 큐인지, PostgreSQL인지 Mongo인지는 포트가 아니라 어댑터의 문제입니다.",
    related: [{ slug: "hexagonal", label: "헥사고날 아키텍처" }],
    notToConfuse:
      "네트워크 포트 번호와는 아무 관계가 없습니다. 또한 '인터페이스를 만들면 전부 포트'인 것도 아닙니다. 포트는 애플리케이션 경계에 선 인터페이스를 가리킵니다.",
  },
  {
    id: "adapter",
    term: "어댑터",
    english: "Adapter",
    plain:
      "포트가 정한 계약을 실제 기술로 옮기는 코드입니다. 바깥 세계의 말과 애플리케이션의 말을 서로 번역합니다.",
    oms: "OrderController는 HTTP 요청을 유스케이스 호출로 바꾸는 인바운드 어댑터이고, JdbcOrderRepository는 저장 포트를 SQL로 바꾸는 아웃바운드 어댑터입니다. 쇼핑몰이 하나 늘면 어댑터가 하나 늘고 코어는 그대로입니다.",
    related: [
      { slug: "hexagonal", label: "헥사고날 아키텍처" },
      { slug: "clean", label: "클린 아키텍처" },
    ],
  },
  {
    id: "inbound",
    term: "인바운드",
    english: "Inbound / Driving",
    plain:
      "사용자나 외부 시스템이 애플리케이션의 기능을 호출하는 방향입니다.",
    oms: "쇼핑몰의 HTTP 호출, 운영자의 관리 화면, 야간 배치 스크립트가 전부 인바운드입니다. 전부 다른 어댑터지만 같은 유스케이스를 호출합니다.",
    related: [{ slug: "hexagonal", label: "헥사고날 아키텍처" }],
  },
  {
    id: "outbound",
    term: "아웃바운드",
    english: "Outbound / Driven",
    plain:
      "애플리케이션이 데이터를 저장하거나 알림을 보내려고 외부 기능을 호출하는 방향입니다.",
    oms: "DB에 저장하기, 알림 서버 호출하기, 택배사 API 부르기가 아웃바운드입니다. 이쪽 인터페이스는 애플리케이션이 소유하고, 구현은 바깥에 둡니다.",
    related: [{ slug: "hexagonal", label: "헥사고날 아키텍처" }],
  },
  {
    id: "module",
    term: "모듈",
    english: "Module",
    plain:
      "함께 바뀌는 것들을 묶고, 바깥에는 일부만 공개하는 코드 단위입니다. 공개된 부분이 그 모듈의 계약입니다.",
    oms: "'주문' 모듈이 OrderService·Order·OrderRepository를 안에 숨기고 바깥에는 OrderFacade만 공개하면, 다른 모듈은 주문의 내부 구조를 몰라도 됩니다. 공개 범위를 좁게 유지하는 것이 모듈의 핵심입니다.",
    related: [
      { slug: "modular", label: "모듈형 아키텍처" },
      { slug: "modular-monolith", label: "모듈형 모놀리스" },
    ],
  },
  {
    id: "bounded-context",
    term: "바운디드 컨텍스트",
    english: "Bounded Context",
    plain:
      "하나의 모델과 하나의 용어 체계가 일관되게 통하는 경계입니다. 경계를 넘으면 같은 단어도 뜻이 달라질 수 있습니다.",
    oms: "'주문'은 판매 영역에서는 '고객이 결제한 건'이고, 물류 영역에서는 '창고에서 꺼내야 할 출고 지시'입니다. 두 모델을 하나로 합치려 하면 어느 쪽에서도 어색한 모델이 됩니다. 경계를 인정하고 사이에 번역을 두는 쪽이 낫습니다.",
    related: [
      { slug: "ddd", label: "도메인 주도 설계 기반 구조" },
      { slug: "microservices", label: "마이크로서비스 아키텍처" },
    ],
    notToConfuse:
      "바운디드 컨텍스트가 곧 마이크로서비스는 아닙니다. 컨텍스트는 모델의 경계이고 서비스는 배포의 경계이며, 한 배포 단위 안에 여러 컨텍스트가 있어도 됩니다.",
  },
  {
    id: "transaction",
    term: "트랜잭션",
    english: "Transaction",
    plain:
      "여러 작업을 '전부 성공하거나 전부 없던 일이 되도록' 묶는 단위입니다.",
    oms: "주문 저장과 재고 차감을 한 트랜잭션으로 묶으면, 재고 차감이 실패했을 때 주문도 남지 않습니다. 하지만 이 보장은 하나의 DB 안에서만 쉽게 얻을 수 있고, 서비스가 나뉘는 순간 사라집니다.",
    related: [
      { slug: "saga", label: "사가 패턴" },
      { slug: "layered", label: "레이어드 아키텍처" },
    ],
  },
  {
    id: "idempotency",
    term: "멱등성",
    english: "Idempotency",
    plain:
      "같은 요청을 여러 번 처리해도 서버에 의도한 효과가 한 번 처리했을 때와 같은 성질입니다. 응답 내용이나 상태 코드는 달라질 수 있습니다.",
    oms: "첫 요청이 주문을 저장했지만 응답이 유실될 수 있습니다. 같은 주문 시도에 같은 키를 보내고 서버가 키와 주문을 원자적으로 기록하면, 재시도해도 주문이 한 건만 남습니다. 같은 키로 다른 주문을 보내면 거절합니다.",
    related: [
      { slug: "message-queue", label: "메시지 큐 기반 비동기 처리" },
      { slug: "saga", label: "사가 패턴" },
    ],
  },
  {
    id: "event",
    term: "이벤트",
    english: "Event",
    plain:
      "이미 일어난 일에 대한 기록입니다. 과거형으로 이름 붙입니다. 받는 쪽이 무엇을 할지는 받는 쪽이 정합니다.",
    oms: "OrderConfirmed(주문이 확정되었다)가 이벤트입니다. 발행하는 주문 서비스는 누가 이걸 받는지, 받아서 뭘 하는지 몰라도 됩니다.",
    related: [
      { slug: "event-driven", label: "이벤트 기반 아키텍처" },
      { slug: "event-sourcing", label: "이벤트 소싱" },
    ],
    notToConfuse:
      "명령(Command)과 다릅니다. '알림을 보내라'는 명령이고 '주문이 확정되었다'는 이벤트입니다. Martin Fowler는 받는 쪽이 특정 행동을 하길 기대하면서 이벤트 형식으로 보내는 것을 '수동공격적 명령'이라 불렀습니다.",
  },
  {
    id: "message",
    term: "메시지",
    english: "Message",
    plain:
      "시스템 사이를 오가는 데이터 한 덩어리입니다. 이벤트도 명령도 전부 메시지 형태로 전달될 수 있습니다.",
    oms: "'ORD-1001이 확정됨'이라는 이벤트도, '이 주문의 알림을 발송하라'는 명령도 큐에 넣으면 메시지입니다. 메시지는 전달 수단이고, 이벤트와 명령은 의도의 구분입니다.",
    related: [{ slug: "message-queue", label: "메시지 큐 기반 비동기 처리" }],
  },
  {
    id: "sync-async",
    term: "동기와 비동기",
    english: "Synchronous / Asynchronous",
    plain:
      "요청을 보낸 쪽이 결과를 기다리면 동기, 기다리지 않고 다음 일을 하면 비동기입니다.",
    oms: "주문 생성 API는 보통 동기입니다. 쇼핑몰이 주문 번호를 바로 받아야 하기 때문입니다. 반면 알림 발송은 비동기로 돌리는 편이 낫습니다. 알림 서버가 느리다고 주문 응답이 느려질 이유가 없습니다.",
    related: [
      { slug: "request-response", label: "요청·응답 기반 구조" },
      { slug: "message-queue", label: "메시지 큐 기반 비동기 처리" },
    ],
  },
  {
    id: "eventual-consistency",
    term: "최종 일관성",
    english: "Eventual Consistency",
    plain:
      "지금 당장은 시스템마다 값이 다를 수 있지만, 더 이상 변경이 없으면 결국 같아진다는 보장입니다.",
    oms: "주문이 확정된 직후 조회 전용 DB에는 아직 반영이 안 되어 목록에 안 보일 수 있습니다. 몇백 밀리초 뒤면 보입니다. 문제는 그 사이에 사용자가 새로고침을 누른다는 점이고, 그래서 화면 설계가 함께 바뀌어야 합니다.",
    related: [
      { slug: "cqrs", label: "CQRS" },
      { slug: "microservices", label: "마이크로서비스 아키텍처" },
    ],
  },
  {
    id: "compensation",
    term: "보상 작업",
    english: "Compensating Transaction",
    plain:
      "이미 커밋되어 되돌릴 수 없는 작업의 효과를 '반대 작업'으로 상쇄하는 것입니다.",
    oms: "재고를 이미 차감했는데 결제가 실패하면, 차감을 되돌리는 '재고 복원' 작업을 실행합니다. DB 롤백과 달리 이 복원 자체도 실패할 수 있고, 되돌리는 동안 다른 사람이 그 재고를 본 사실은 지워지지 않습니다.",
    related: [{ slug: "saga", label: "사가 패턴" }],
    notToConfuse:
      "트랜잭션 롤백과 같지 않습니다. 롤백은 아무도 그 변경을 본 적이 없게 만들지만, 보상은 '일어난 일을 취소하는 또 하나의 일'입니다.",
  },
  {
    id: "orchestration",
    term: "오케스트레이션",
    english: "Orchestration",
    plain:
      "중앙의 조율자가 '다음은 네가 이걸 해'라고 지시하며 전체 절차를 끌고 가는 방식입니다.",
    oms: "주문 사가 조율자가 결제 서비스에 '결제하라'고 명령하고, 응답을 보고 배송 서비스에 '출고하라'고 명령합니다. 전체 흐름이 한 곳에 적혀 있어 읽기 쉽지만, 조율자가 많은 것을 알게 됩니다.",
    related: [{ slug: "saga", label: "사가 패턴" }],
  },
  {
    id: "choreography",
    term: "코레오그래피",
    english: "Choreography",
    plain:
      "중앙 조율자 없이, 각자가 이벤트를 듣고 자기 할 일을 하면서 전체 절차가 이어지는 방식입니다.",
    oms: "주문 서비스가 OrderCreated를 발행하면 결제 서비스가 듣고 결제한 뒤 PaymentCompleted를 발행하고, 배송 서비스가 그걸 듣고 출고합니다. 결합은 느슨하지만 '주문부터 배송까지의 전체 흐름'이 어느 코드에도 적혀 있지 않습니다.",
    related: [
      { slug: "saga", label: "사가 패턴" },
      { slug: "event-driven", label: "이벤트 기반 아키텍처" },
    ],
  },
  {
    id: "outbox",
    term: "아웃박스 패턴",
    english: "Transactional Outbox",
    plain:
      "업무 데이터와 발행할 메시지를 같은 트랜잭션에 저장합니다. 별도 작업이 이 기록을 읽어 메시지를 발행합니다.",
    oms: "주문을 orders 테이블에 저장하면서 같은 트랜잭션으로 outbox 테이블에 'OrderCreated 발행 필요'를 기록합니다. 커밋되면 둘 다 남고, 롤백되면 둘 다 사라집니다. 릴레이 프로세스가 outbox를 읽어 브로커로 보냅니다.",
    related: [
      { slug: "saga", label: "사가 패턴" },
      { slug: "event-driven", label: "이벤트 기반 아키텍처" },
    ],
    notToConfuse:
      "릴레이가 발행 후 기록 직전에 죽으면 같은 메시지를 다시 보낼 수 있습니다. Chris Richardson도 이 점을 지적하며 소비자가 멱등해야 한다고 말합니다. 아웃박스는 '정확히 한 번'을 주지 않습니다.",
  },
  {
    id: "observability",
    term: "관측성",
    english: "Observability",
    plain:
      "밖에서 보이는 신호(로그·지표·추적)만으로 시스템 내부에서 무슨 일이 일어나는지 알아낼 수 있는 정도입니다.",
    oms: "주문 하나가 5개 서비스를 거친다면, 그 주문의 추적 ID로 전 구간 로그를 이어 볼 수 없는 한 장애 원인을 찾을 수 없습니다. 분산 구조로 가는 순간 관측성은 선택이 아니라 전제 조건이 됩니다.",
    related: [
      { slug: "microservices", label: "마이크로서비스 아키텍처" },
      { slug: "event-driven", label: "이벤트 기반 아키텍처" },
    ],
  },
  {
    id: "cqrs",
    term: "명령과 조회의 분리",
    english: "CQRS · Command Query Responsibility Segregation",
    plain: "상태를 바꾸는 명령과 데이터를 읽는 조회에 서로 다른 모델을 씁니다.",
    oms: "주문 확정은 재고와 결제 조건을 확인하는 주문 모델을 거칩니다. 주문 목록은 화면에 필요한 상품명과 배송 상태를 모아 둔 조회 모델에서 읽습니다.",
    notToConfuse: "두 모델은 같은 데이터베이스를 쓸 수 있습니다. 저장소를 분리하더라도 읽기와 쓰기에 같은 모델을 쓰면 두 모델을 분리한 효과를 얻기 어렵습니다.",
    related: [{ slug: "cqrs", label: "CQRS" }, { slug: "event-sourcing", label: "이벤트 소싱" }],
  },
];

/**
 * 어느 한쪽 파일에 들어 있지만 실제로는 양쪽에서 같은 뜻으로 쓰는 말들.
 *
 * 판단 기준은 두 가지입니다. 하나, 정의 문장 자체에 프론트엔드·백엔드
 * 구분이 없는가. 둘, 다른 쪽 영역의 페이지가 이 말을 실제로 쓰는가.
 * 예를 들어 '의존성 역전'은 백엔드 파일에 있지만 프론트엔드의
 * '서비스 계층과 의존성 주입' 페이지가 바로 그 이야기이고,
 * '독립 배포 가능성'은 프론트엔드 파일에 있지만 마이크로서비스의
 * 핵심 성질이기도 합니다.
 */
const SHARED_IDS = new Set([
  "dependency", // 의존성
  "dip", // 의존성 역전
  "interface", // 인터페이스
  "module", // 모듈
  "sync-async", // 동기와 비동기
  "single-source-of-truth", // 단일 진실 공급원
  "independent-deployability", // 독립 배포 가능성
  "layer-slice", // 레이어와 슬라이스
]);

function scoped(terms: GlossaryTerm[], domain: "frontend" | "backend") {
  return terms.map((t) => ({
    ...t,
    scope: (SHARED_IDS.has(t.id) ? "shared" : domain) as GlossaryScope,
  }));
}

export const GLOSSARY: GlossaryTerm[] = [
  ...scoped(BACKEND_GLOSSARY, "backend"),
  ...scoped(FRONTEND_GLOSSARY, "frontend"),
];

export const GLOSSARY_BY_ID = new Map(GLOSSARY.map((t) => [t.id, t]));
