import type { Architecture } from "../types";

export const hexagonal: Architecture = {
  slug: "hexagonal",
  title: "헥사고날 아키텍처",
  englishTitle: "Hexagonal Architecture (Ports and Adapters)",
  domain: "backend",
  category: "internal",
  difficulty: "core",
  concern: "code-structure",
  readingMinutes: 20,

  oneLiner:
    "애플리케이션이 제공하거나 필요로 하는 기능을 포트로 정의하고, 어댑터로 HTTP나 데이터베이스 같은 외부 기술을 연결합니다.",
  solves:
    "업무 로직이 UI 코드와 데이터베이스 접근 코드에 엉켜서, 화면 없이는 규칙을 테스트할 수 없고 DB가 준비되지 않으면 개발을 진행할 수 없는 상황을 해결합니다.",
  coreIdea:
    "중요한 것은 위/아래가 아니라 안/밖입니다. 애플리케이션 안쪽은 '무엇을 할 수 있는가'만 선언하고, 그것을 HTTP로 받을지 배치로 받을지, PostgreSQL에 저장할지 메모리에 저장할지는 전부 바깥쪽 어댑터의 문제로 밀어냅니다.",
  classificationNote:
    "헥사고날은 하나의 애플리케이션 안에서 코드를 나누는 방식입니다. MSA의 대안이 아니라, 모놀리스 안에서도 MSA의 개별 서비스 안에서도 쓸 수 있습니다. Cockburn 본인은 이 구조가 '계층 구조를 대체한다'기보다 계층 그림으로는 표현되지 않는 비대칭을 드러낸다고 설명했습니다.",
  combinesWith: [
    {
      slug: "ddd",
      note: "포트 안쪽에 풍부한 도메인 모델을 두는 조합이 가장 흔합니다. 포트는 경계를, DDD는 그 안의 모델링을 담당합니다.",
    },
    {
      slug: "modular-monolith",
      note: "모듈마다 자신의 포트와 어댑터를 가지게 하면, 모듈 간 결합을 포트 수준으로 묶을 수 있습니다.",
    },
    {
      slug: "microservices",
      note: "각 서비스 내부를 헥사고날로 구성합니다. 서비스 간 통신 방식이 바뀌어도 코어는 그대로입니다.",
    },
    {
      slug: "event-driven",
      note: "이벤트 발행을 아웃바운드 포트로, 이벤트 수신을 인바운드 어댑터로 표현하면 두 구조가 자연스럽게 맞물립니다.",
    },
    {
      slug: "cqrs",
      note: "명령 측과 조회 측에 각각 다른 포트를 두는 식으로 함께 쓸 수 있습니다.",
    },
  ],

  why: {
    scenario:
      "레이어드로 잘 나눠 둔 주문 서비스가 있습니다. Controller, Service, Repository가 분리되어 있고 Service에는 SQL이 없습니다. 그런데 다음 세 가지 요청이 연달아 들어옵니다. ① 쇼핑몰 CSV를 읽어 주문을 만드는 야간 배치가 필요하다. ② 통합 테스트를 DB 없이 돌리고 싶다. ③ 주문 저장소를 PostgreSQL에서 다른 것으로 바꿔야 한다. 레이어드에서도 못 할 일은 아니지만, 매번 '이게 되나?'를 확인해야 합니다. 보장이 없기 때문입니다.",
    badCode: {
      lang: "java",
      caption:
        "레이어드에서 흔히 보는 모습입니다. OrderService는 SQL을 모르지만, persistence 패키지를 '아래 계층으로서' 참조하고 있습니다. 화살표가 여전히 저장 기술 쪽을 향합니다.",
      code: `package com.example.oms.business;

// business가 persistence를 import한다. 방향이 바깥(저장 기술)을 향한다.
import com.example.oms.persistence.OrderRepository;
import com.example.oms.persistence.entity.OrderEntity;   // JPA 엔티티가 새어 나온 경우

@Service
public class OrderService {
    private final OrderRepository orderRepository;   // persistence 계층 소유의 타입

    @Transactional
    public Order createOrder(CreateOrderCommand command) {
        // ...업무 규칙...

        // 저장 기술의 모델이 업무 코드 안으로 들어온다.
        OrderEntity entity = OrderEntity.from(order);
        orderRepository.save(entity);

        return order;
    }
}`,
    },
    painPoints: [
      {
        title: "업무 규칙을 테스트하려면 여전히 저장 기술이 필요합니다",
        detail:
          "Repository 인터페이스가 persistence 패키지에 있으면, 테스트에서 가짜 구현을 만들 때도 그 패키지를 참조해야 합니다. JPA 엔티티가 인터페이스 시그니처에 들어와 있다면 가짜를 만드는 것조차 어렵습니다. Cockburn은 'DB가 멈추거나 교체되면 개발자가 일을 못 하게 된다'는 점을 이 구조의 동기로 들었습니다.",
      },
      {
        title: "진입점이 늘어날 때마다 같은 질문을 다시 합니다",
        detail:
          "배치가 추가되면 '배치 코드는 Service를 그냥 호출하면 되나?'를 묻게 됩니다. 규칙이 '위 계층이 아래를 호출한다'뿐이라서, 배치가 어느 계층인지에 대한 답이 없습니다. 헥사고날은 '배치도 인바운드 어댑터 중 하나'라는 이름을 줍니다.",
      },
      {
        title: "계층을 뚫어도 아무도 알려 주지 않습니다",
        detail:
          "Cockburn은 계층을 새로 만들어도 '위반을 감지할 메커니즘이 없어서' 로직이 다시 스며든다고 지적했습니다. 패키지 이름은 의도일 뿐 강제가 아닙니다.",
      },
      {
        title: "외부 시스템이 늘어날수록 '아래'가 모호해집니다",
        detail:
          "DB, 알림 서버, 택배사 API, 메시지 브로커가 전부 '아래 계층'이 되면 한 줄로 쌓인 그림이 현실과 맞지 않습니다. Cockburn은 포트가 두 개를 넘어가면 1차원 계층 그림에 들어가지 않는다는 점을 지적하며 육각형을 제안했습니다.",
      },
    ],
    resolution:
      "헥사고날은 질문의 축을 바꿉니다. '이 코드가 위인가 아래인가'가 아니라 '애플리케이션 안인가 밖인가'를 묻습니다. 안쪽은 포트 — 목적이 있는 대화의 종류 — 만 선언하고, 그 대화를 HTTP로 할지 CSV로 할지, PostgreSQL에 쓸지 Map에 쓸지는 바깥 어댑터가 정합니다. 포트를 애플리케이션이 소유하므로 소스 코드 의존이 바깥에서 안쪽을 향하게 되고, 그 결과 ① 가짜 어댑터로 코어만 테스트할 수 있고 ② 진입점 추가가 '어댑터 추가'로 이름이 붙고 ③ 저장 기술 교체가 코어를 건드리지 않습니다. 대신 인터페이스와 변환 코드가 늘어납니다.",
  },

  components: [
    {
      name: "인바운드 포트 (Primary / Driving Port)",
      role:
        "애플리케이션이 바깥에 제공하는 기능의 목록입니다. '주문을 생성한다', '주문을 조회한다'처럼 유스케이스 단위로 선언합니다. Cockburn의 표현으로는 '목적이 있는 대화를 식별하는' 것입니다.",
      notResponsibleFor: [
        "그 대화가 HTTP로 오는지 메시지로 오는지",
        "요청 형식 파싱이나 응답 직렬화",
        "인증·권한 확인 같은 전달 수단의 관심사",
      ],
      connects:
        "바깥의 인바운드 어댑터가 이 인터페이스를 '호출'하고, 안쪽의 애플리케이션 서비스가 '구현'합니다. 의존 화살표는 어댑터 → 포트 방향, 즉 바깥에서 안쪽입니다.",
      inOms:
        "CreateOrderUseCase.createOrder(command)가 인바운드 포트입니다. REST 컨트롤러, CSV 배치, 메시지 컨슈머가 모두 같은 포트를 호출합니다.",
    },
    {
      name: "애플리케이션 서비스 (코어)",
      role:
        "인바운드 포트를 구현하고, 유스케이스의 절차를 기술합니다. 검증 순서, 도메인 객체 호출, 아웃바운드 포트 호출, 트랜잭션 경계를 정합니다.",
      notResponsibleFor: [
        "SQL, HTTP, 메시지 브로커 등 어떤 구체 기술에 대한 지식",
        "프레임워크 타입에 대한 의존 (원칙상. 실무에서는 @Transactional 정도는 타협하는 경우가 많습니다)",
      ],
      connects:
        "인바운드 포트를 구현하고, 아웃바운드 포트를 '사용'합니다. 바깥의 어떤 클래스 이름도 이 파일에 등장하지 않습니다.",
      inOms:
        "CreateOrderService가 상품을 조회하고 재고를 확인하고 Order를 만들고 LoadProductPort·SaveOrderPort를 호출합니다.",
    },
    {
      name: "아웃바운드 포트 (Secondary / Driven Port)",
      role:
        "애플리케이션이 바깥에 요구하는 것의 목록입니다. '주문을 저장해 달라', '알림을 보내 달라'를 업무 어휘로 선언합니다. 이 인터페이스의 소유자가 애플리케이션이라는 점이 핵심입니다.",
      notResponsibleFor: [
        "어떤 저장 기술인지, 어떤 프로토콜인지",
        "재시도·타임아웃 같은 전송 정책 (어댑터의 몫입니다)",
      ],
      connects:
        "코어가 이 인터페이스를 호출하고, 바깥의 아웃바운드 어댑터가 구현합니다. 실행 중에는 안 → 밖으로 호출이 나가지만 소스 코드 의존은 밖 → 안입니다. 이 둘이 반대라는 점이 헥사고날에서 가장 많이 혼동되는 부분입니다.",
      inOms:
        "SaveOrderPort.save(order), LoadProductPort.load(productId), SendNotificationPort.notify(order)가 아웃바운드 포트입니다.",
    },
    {
      name: "인바운드 어댑터 (Driving Adapter)",
      role:
        "바깥 세계의 입력을 포트 호출로 번역합니다. HTTP 본문을 Command로, CSV 한 줄을 Command로, 메시지 페이로드를 Command로 바꿉니다.",
      notResponsibleFor: [
        "업무 규칙 판단 — 재고가 충분한지, 금액 한도를 넘는지",
        "어떤 순서로 처리할지",
      ],
      connects:
        "인바운드 포트를 호출합니다. 어댑터가 여러 개여도 포트는 하나이므로 업무 규칙이 한 벌로 유지됩니다.",
      inOms:
        "OrderRestAdapter(REST), MallCsvImportAdapter(배치), OrderMessageConsumer(큐)가 모두 CreateOrderUseCase를 호출합니다.",
    },
    {
      name: "아웃바운드 어댑터 (Driven Adapter)",
      role:
        "아웃바운드 포트를 실제 기술로 구현합니다. SQL을 쓰거나 HTTP를 호출하거나 메시지를 발행합니다. 도메인 모델과 저장 모델 사이의 변환도 여기서 합니다.",
      notResponsibleFor: ["업무 규칙 판단", "유스케이스의 순서 결정"],
      connects:
        "코어가 선언한 포트를 구현합니다. 코어는 이 클래스의 존재를 모릅니다. 교체하려면 조립 지점만 바꾸면 됩니다.",
      inOms:
        "JdbcOrderPersistenceAdapter(PostgreSQL), InMemoryOrderAdapter(테스트), KakaoNotificationAdapter(알림톡)가 있습니다.",
    },
    {
      name: "조립 지점 (Configuration)",
      role:
        "어떤 어댑터를 어떤 포트에 꽂을지 결정합니다. Cockburn의 원문에는 '컨피규레이터'라는 용어가 나오지 않지만, 예제에서 모의 저장소와 실제 저장소를 바꿔 끼우는 팩토리가 같은 역할을 합니다. 관련 패턴으로 의존성 주입을 명시하고 Spring을 언급합니다.",
      notResponsibleFor: ["업무 규칙", "변환 로직"],
      connects:
        "모든 포트와 어댑터를 아는 유일한 곳입니다. 여기가 비대해진다는 것은 포트가 너무 잘게 쪼개졌다는 신호일 수 있습니다.",
      inOms:
        "Spring의 @Configuration이나 Node 쪽의 app.js가 이 역할을 합니다. 테스트 환경에서는 메모리 어댑터를, 운영에서는 JDBC 어댑터를 꽂습니다.",
    },
  ],

  diagram: {
    runtimeHeading: "REST와 CSV가 같은 입력 포트로 주문을 만듭니다.",
    dependencyHeading: "저장 어댑터가 코어의 출력 포트를 구현합니다.",
    cols: 3,
    rows: 4,
    nodes: [
      {
        icon: "web",
        id: "rest",
        label: "REST 컨트롤러",
        shortLabel: "REST 입력",
        sublabel: "인바운드 어댑터",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "HTTP 요청을 CreateOrderCommand로 번역해 인바운드 포트를 호출합니다. 여기에 '재고가 부족하면 거절' 같은 판단이 들어가면 다른 어댑터(배치, 메시지)에서는 그 규칙이 적용되지 않게 됩니다.",
      },
      {
        icon: "file",
        id: "batch",
        label: "CSV 배치",
        shortLabel: "CSV 입력",
        sublabel: "인바운드 어댑터",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "쇼핑몰이 보낸 CSV를 읽어 같은 포트를 호출합니다. 어댑터가 하나 늘어난 것일 뿐 코어는 전혀 바뀌지 않습니다. Cockburn이 말한 '사용자, 프로그램, 자동 테스트, 배치 스크립트가 똑같이 애플리케이션을 구동할 수 있어야 한다'는 의도가 이것입니다.",
      },
      {
        icon: "port",
        id: "inport",
        label: "CreateOrderUseCase",
        shortLabel: "입력 포트",
        sublabel: "인바운드 포트",
        kind: "core",
        col: 1,
        row: 0,
        detail:
          "애플리케이션이 제공하는 기능의 선언입니다. 어떤 전달 수단으로 호출되는지는 이 인터페이스에 드러나지 않습니다. HttpServletRequest가 파라미터에 등장하는 순간 포트가 아니게 됩니다.",
      },
      {
        icon: "core",
        id: "core",
        label: "CreateOrderService",
        shortLabel: "주문 처리",
        sublabel: "애플리케이션 코어",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "유스케이스의 절차가 여기 있습니다. 바깥의 어떤 클래스 이름도 이 파일에 import되지 않습니다. 이 사실이 '코어만 떼어 테스트할 수 있다'는 보장을 만듭니다.",
      },
      {
        icon: "model",
        id: "domain",
        label: "Order · OrderLine",
        shortLabel: "주문 모델",
        sublabel: "도메인 모델",
        kind: "domain",
        col: 1,
        row: 2,
        detail:
          "주문의 불변 조건을 가진 객체들입니다. 가장 안쪽이며 아무것도 의존하지 않습니다. 저장 기술의 어노테이션이 여기 붙기 시작하면 헥사고날의 이점은 빠르게 사라집니다.",
      },
      {
        icon: "port",
        id: "outport",
        label: "아웃바운드 포트",
        shortLabel: "출력 포트",
        sublabel: "저장 · 조회 · 알림",
        kind: "core",
        col: 1,
        row: 3,
        detail:
          "코어가 저장(SaveOrderPort), 조회(LoadProductPort), 알림(SendNotificationPort)에 필요한 인터페이스를 정의합니다. 바깥의 어댑터가 각각의 포트를 구현합니다.",
      },
      {
        icon: "repo",
        id: "jdbc",
        label: "JDBC 어댑터",
        shortLabel: "JDBC 저장",
        sublabel: "아웃바운드 어댑터",
        kind: "outbound",
        col: 2,
        row: 3,
        detail:
          "SaveOrderPort를 PostgreSQL로 구현합니다. 도메인 Order를 테이블 행으로 변환하는 매핑 코드가 여기 있습니다. 이 매핑이 헥사고날의 실질적인 비용입니다.",
      },
      {
        icon: "bell",
        id: "notify",
        label: "알림 어댑터",
        shortLabel: "알림 전송",
        sublabel: "아웃바운드 어댑터",
        kind: "outbound",
        col: 2,
        row: 2,
        detail:
          "SendNotificationPort를 카카오 알림톡 API로 구현합니다. 재시도와 타임아웃 정책도 이 어댑터의 몫이고, 코어는 '알림을 요청했다'는 사실만 압니다.",
      },
      {
        icon: "db",
        id: "db",
        label: "PostgreSQL",
        shortLabel: "DB",
        sublabel: "외부 시스템",
        kind: "store",
        col: 2,
        row: 0,
        detail:
          "실제 저장이 일어나는 곳입니다. 헥사고날에서 DB는 구조의 '아래'가 아니라 '바깥'입니다. 위치가 달라지면 질문도 달라집니다. '어느 계층인가'가 아니라 '어느 포트에 꽂히는가'를 묻게 됩니다.",
      },
    ],
    groups: [
      {
        shortLabel: "코어",
        label: "애플리케이션 (안쪽)",
        fromCol: 1,
        toCol: 1,
        fromRow: 0,
        toRow: 3,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "inport", to: "rest", kind: "data", label: "응답 변환" },
      { from: "rest", to: "inport", kind: "runtime", label: "호출" },
      { from: "batch", to: "inport", kind: "runtime", label: "호출" },
      { from: "inport", to: "core", kind: "runtime" },
      { from: "core", to: "domain", kind: "runtime", label: "Order 생성" },
      { from: "core", to: "outport", kind: "runtime", label: "저장 · 알림 요청" },
      { from: "outport", to: "jdbc", kind: "runtime", label: "save(order)" },
      { from: "jdbc", to: "db", kind: "runtime", label: "SQL 실행" },
      { from: "outport", to: "notify", kind: "async", label: "알림 요청" },
    ],
    dependencyEdges: [
      { from: "rest", to: "inport", kind: "dependency", label: "포트 타입 참조" },
      { from: "batch", to: "inport", kind: "dependency" },
      { from: "core", to: "inport", kind: "dependency", label: "구현" },
      { from: "core", to: "outport", kind: "dependency" },
      { from: "core", to: "domain", kind: "dependency" },
      { from: "jdbc", to: "outport", kind: "dependency", label: "구현 (밖 → 안)" },
      { from: "notify", to: "outport", kind: "dependency", label: "구현 (밖 → 안)" },
    ],
    runtimeNote:
      "실행 흐름은 바깥에서 들어와 코어를 통과하고 다시 바깥으로 나갑니다. REST든 배치든 같은 포트로 들어오고, 저장이든 알림이든 포트를 거쳐 나갑니다. 여기까지는 레이어드와 크게 다르지 않습니다.",
    dependencyNote:
      "결정적인 차이는 여기입니다. JDBC 어댑터와 알림 어댑터의 화살표가 '바깥에서 안쪽'을 향합니다. 포트 인터페이스를 애플리케이션이 소유하고 어댑터가 그것을 구현하기 때문입니다. 코어 파일을 열어 보면 org.postgresql도 okhttp도 import되어 있지 않습니다. 실행 중에는 코어가 어댑터를 호출하지만, 소스 코드상으로는 코어가 어댑터의 존재를 모릅니다. 이 두 방향이 반대라는 점이 헥사고날·클린·어니언이 공유하는 핵심이고, 레이어드와 갈리는 유일한 지점입니다.",
    altText:
      "가운데 세로로 애플리케이션 코어가 있습니다. 위에서부터 인바운드 포트, 애플리케이션 서비스, 도메인 모델, 아웃바운드 포트 순입니다. 왼쪽에는 REST 컨트롤러와 CSV 배치가 있어 인바운드 포트를 호출합니다. 오른쪽에는 JDBC 어댑터와 알림 어댑터가 있어 아웃바운드 포트를 구현하고 PostgreSQL 같은 외부 시스템과 통신합니다. 실행 흐름은 왼쪽에서 오른쪽으로 흐르지만, 소스 코드 의존은 양쪽 바깥에서 가운데 코어를 향합니다.",
  },

  flow: [
    {
      action: "HTTP 본문 해석",
      trace: [],
      id: "h1",
      title: "어댑터가 요청을 받음",
      actor: "인바운드 어댑터",
      what:
        "REST 어댑터가 HTTP 본문을 읽거나, 배치 어댑터가 CSV 한 줄을 읽습니다. 입력 형식의 차이는 전부 여기서 흡수됩니다.",
      data:
        "HTTP JSON 또는 CSV 라인 → CreateOrderCommand. Command는 코어 소속 타입이므로 어댑터가 코어를 참조합니다.",
      codeLocation: "adapter/in/web/OrderRestAdapter.java · adapter/in/web/orderRouter.js",
      failure:
        "형식 오류, 인코딩 문제, 필드 누락. 전부 어댑터에서 끝나야 하며 코어까지 내려가면 코어가 전달 수단을 알게 됩니다.",
      highlight: "rest",
    },
    {
      action: "주문 생성 명령",
      trace: [["rest", "inport"]],
      id: "h2",
      title: "인바운드 포트 호출",
      actor: "어댑터 → 포트",
      what:
        "어댑터가 CreateOrderUseCase.createOrder(command)를 호출합니다. 어댑터는 이 뒤에 무엇이 있는지 모릅니다.",
      data:
        "CreateOrderCommand 객체 하나. 이 타입의 필드에 쇼핑몰별 특수 필드가 들어가면 포트가 특정 어댑터에 오염됩니다.",
      codeLocation: "application/port/in/CreateOrderUseCase.java",
      failure:
        "포트 시그니처에 HttpServletRequest나 Express의 req가 들어가는 설계 실수. 이 순간 배치에서 재사용이 불가능해집니다.",
      highlight: "inport",
    },
    {
      action: "주문 모델 생성",
      trace: [["inport", "core"], ["core", "domain"]],
      id: "h3",
      title: "유스케이스 실행",
      actor: "애플리케이션 코어",
      what:
        "상품을 조회하고 재고를 확인하고 금액을 계산한 뒤 Order 도메인 객체를 만듭니다. 절차의 순서가 이곳에 적힙니다.",
      data:
        "Command + LoadProductPort로 가져온 Product → Order 도메인 객체. 모두 코어 소속 타입입니다.",
      codeLocation: "application/service/CreateOrderService.java",
      failure:
        "재고 확인과 차감 사이의 경쟁 상태. 헥사고날이 이 문제를 풀어 주지는 않습니다. 포트 뒤에서 조건부 UPDATE로 처리하거나, 포트 자체를 'reserveStock(productId, qty) → boolean'처럼 원자적 의도를 담도록 설계해야 합니다.",
      highlight: "core",
    },
    {
      action: "저장 요청",
      trace: [["core", "outport"]],
      id: "h4",
      title: "아웃바운드 포트 호출",
      actor: "코어 → 포트",
      what:
        "SaveOrderPort.save(order)를 호출합니다. 코어는 이것이 SQL이 될지 HTTP가 될지 모릅니다.",
      data:
        "Order 도메인 객체. 여기서 JPA 엔티티나 DB 행이 오가면 저장 기술이 코어로 역류합니다.",
      codeLocation: "application/port/out/SaveOrderPort.java",
      failure:
        "포트 시그니처에 저장 기술의 타입이 섞이는 경우. findByCriteria(Criteria c) 같은 메서드가 생기면 포트는 이름만 포트가 됩니다.",
      highlight: "outport",
    },
    {
      action: "SQL 실행",
      trace: [["outport", "jdbc"], ["jdbc", "db"]],
      id: "h5",
      title: "어댑터가 실제 기술로 수행",
      actor: "아웃바운드 어댑터",
      what:
        "JDBC 어댑터가 Order를 테이블 행으로 변환해 INSERT합니다. 알림 어댑터는 HTTP를 호출합니다.",
      data: "Order → OrderJpaEntity → SQL. 매핑 코드가 이 어댑터 안에 있습니다.",
      codeLocation: "adapter/out/persistence/OrderPersistenceAdapter.java",
      failure:
        "DB 커넥션 고갈, 외부 API 타임아웃. 재시도·서킷브레이커 같은 정책이 이 어댑터의 책임입니다. 코어에 그 정책이 새어 나가면 테스트가 다시 느려집니다.",
      highlight: "jdbc",
    },
    {
      action: "주문 결과 반환",
      trace: [["inport", "rest"]],
      id: "h6",
      title: "결과가 거꾸로 나감",
      actor: "코어 → 어댑터",
      what:
        "코어가 Order를 반환하고, 인바운드 어댑터가 그것을 HTTP 응답이나 배치 로그로 바꿉니다.",
      data: "Order → OrderResponse JSON 또는 처리 결과 리포트. 어댑터마다 다른 모양이 됩니다.",
      codeLocation: "adapter/in/web/OrderRestAdapter.java",
      failure:
        "도메인 객체를 그대로 직렬화하면 내부 모델이 API 계약이 되어, 도메인을 리팩터링할 때마다 연동이 깨집니다.",
      highlight: "rest",
    },
  ],

  directory: {
    tree: [
      { path: "src/main/java/com/example/oms", depth: 0, kind: "dir" },
      { path: "domain", depth: 1, kind: "dir", note: "가장 안쪽. 아무것도 의존하지 않음" },
      { path: "Order.java", depth: 2, kind: "file" },
      { path: "OrderLine.java", depth: 2, kind: "file" },
      { path: "Product.java", depth: 2, kind: "file" },
      { path: "application", depth: 1, kind: "dir", note: "포트와 유스케이스" },
      { path: "port/in/CreateOrderUseCase.java", depth: 2, kind: "file", note: "인바운드 포트" },
      { path: "port/in/CreateOrderCommand.java", depth: 2, kind: "file" },
      { path: "port/out/SaveOrderPort.java", depth: 2, kind: "file", note: "아웃바운드 포트" },
      { path: "port/out/LoadProductPort.java", depth: 2, kind: "file" },
      { path: "port/out/SendNotificationPort.java", depth: 2, kind: "file" },
      { path: "service/CreateOrderService.java", depth: 2, kind: "file", note: "포트 구현" },
      { path: "adapter", depth: 1, kind: "dir", note: "바깥. 기술이 사는 곳" },
      { path: "in/web/OrderRestAdapter.java", depth: 2, kind: "file" },
      { path: "in/batch/MallCsvImportAdapter.java", depth: 2, kind: "file" },
      { path: "out/persistence/OrderPersistenceAdapter.java", depth: 2, kind: "file" },
      { path: "out/persistence/OrderJpaEntity.java", depth: 2, kind: "file", note: "저장 모델" },
      { path: "out/notification/KakaoNotificationAdapter.java", depth: 2, kind: "file" },
      { path: "config", depth: 1, kind: "dir", note: "포트에 어댑터를 꽂는 곳" },
      { path: "BeanConfig.java", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "port/in과 port/out을 나누는 이유",
        detail:
          "Cockburn은 포트가 주요(primary, driving)와 보조(secondary, driven) 두 종류로 나타난다고 했고, 주요 포트는 왼쪽이나 위에, 보조 포트는 오른쪽이나 아래에 그리라고 했습니다. 폴더를 나누면 '이 인터페이스는 우리가 제공하는 것인가, 요구하는 것인가'가 이름만으로 드러납니다. 둘을 한 폴더에 섞으면 그 구분이 사라집니다.",
      },
      {
        title: "port/out이 application 아래에 있는 이유",
        detail:
          "이게 레이어드와 갈리는 지점입니다. 아웃바운드 포트를 adapter 폴더로 옮기면 코어가 adapter를 참조하게 되어 의존 방향이 원래대로 돌아갑니다. 인터페이스 파일의 '위치'가 아키텍처의 이름을 결정합니다.",
      },
      {
        title: "domain이 application보다 안쪽인 이유",
        detail:
          "유스케이스는 바뀌어도 주문의 불변 조건은 덜 바뀝니다. '주문 항목이 비어 있으면 주문이 아니다'는 규칙은 REST든 배치든 똑같습니다. 바뀌는 빈도가 다른 것을 같은 폴더에 두면 변경 영향이 서로 번집니다.",
      },
      {
        title: "OrderJpaEntity가 adapter 쪽에 있는 이유",
        detail:
          "저장 모델은 테이블 사정에 맞춰 바뀝니다. 도메인 Order와 분리해 두면 인덱스를 위해 컬럼을 쪼개는 작업이 도메인을 건드리지 않습니다. 다만 매핑 코드를 써야 하고, 이것이 헥사고날의 가장 흔한 불만입니다. 작은 서비스에서는 둘을 합치는 타협도 흔한데, 그 순간 '저장 기술 교체가 코어를 건드리지 않는다'는 보장은 사라집니다.",
      },
    ],
    alternatives:
      "도메인이 여러 개면 최상위를 order/, product/, shipping/ 으로 먼저 나누고 각 폴더 안에 domain/application/adapter를 두는 구성이 더 읽기 좋습니다. 또 포트를 유스케이스마다 하나씩(CreateOrderUseCase, CancelOrderUseCase) 둘지, OrderUseCase 하나에 메서드를 모을지도 선택입니다. Cockburn은 '무엇이 포트이고 무엇이 아닌지는 상당 부분 취향의 문제'라고 했고, 보통 애플리케이션의 포트는 두세 개, 많아야 네 개라고 했습니다. 유스케이스 하나당 포트 하나를 기계적으로 만들면 인터페이스만 수십 개가 됩니다.",
    caveat:
      "adapter/application/domain 폴더를 만들었다고 헥사고날이 되지 않습니다. 확인 방법은 간단합니다. application과 domain 폴더의 import 문을 전부 모아 보고, 거기에 adapter 패키지나 기술 라이브러리(javax.sql, okhttp, redis)가 하나라도 있으면 경계는 뚫린 것입니다. Java에서는 ArchUnit으로 '..domain..은 ..adapter..에 의존할 수 없다'를 테스트로 고정하고, JavaScript에서는 eslint-plugin-boundaries나 dependency-cruiser를 씁니다. 이 테스트가 없으면 헥사고날은 폴더 이름입니다.",
  },

  code: {
    intro:
      "레이어드 예제와 같은 업무를 헥사고날로 구현합니다. 레이어드 코드와 나란히 놓고 보면 차이는 딱 하나입니다. 저장소 인터페이스가 어느 패키지에 있고, 누가 그것을 참조하는가. 그 한 가지가 의존 방향을 뒤집습니다.",

    howToRun:
      "Java는 config/BeanConfig가 어댑터를 포트에 꽂고, 스프링 부트를 띄우면 POST /orders가 열립니다. JavaScript는 app.js에서 어댑터 → 서비스 → 라우터 순으로 조립한 뒤 node app.js로 실행합니다. 어댑터 구현과 조립 설정은 일부만 담았습니다. 포트에 메모리 구현을 연결하면 DB 없이 유스케이스를 테스트할 수 있습니다.",
    omitted: [
      "인증·인가 — 보통 인바운드 어댑터에서 처리합니다",
      "동시성 제어 — 재고 확인과 차감 사이의 경쟁 상태는 포트 설계로 풀어야 합니다",
      "아웃바운드 어댑터의 재시도·타임아웃·서킷브레이커",
      "트랜잭션 경계 — 메모리 어댑터에는 롤백이 없습니다",
      "도메인 ↔ 저장 모델 매핑의 복잡한 경우 (연관 관계, 지연 로딩)",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상 (jakarta.* 네임스페이스 기준)",
        files: [
      {
        path: "application/port/in/CreateOrderUseCase.java + port/out/*.java",
        treePaths: [
          "application/port/in/CreateOrderUseCase.java",
          "application/port/in/CreateOrderCommand.java",
          "application/port/out/SaveOrderPort.java",
          "application/port/out/LoadProductPort.java",
          "application/port/out/SendNotificationPort.java",
        ],
        lang: "java",
        does:
          "애플리케이션이 제공하는 것(인바운드 포트)과 요구하는 것(아웃바운드 포트)을 선언합니다.",
        connects:
          "인바운드 포트는 어댑터가 호출하고 CreateOrderService가 구현합니다. 아웃바운드 포트는 CreateOrderService가 호출하고 adapter/out의 클래스가 구현합니다.",
        principle:
          "이 파일들에 등장하는 타입이 전부 domain 패키지와 자바 표준 타입뿐이라는 점이 핵심입니다. 아웃바운드 포트가 application 패키지에 있기 때문에, 이것을 구현하는 어댑터는 안쪽을 향해 의존하게 됩니다. 레이어드에서는 같은 인터페이스가 persistence 패키지에 있었고, 위치만 바뀌었는데 화살표가 반대가 됩니다.",
        production:
          "포트를 유스케이스마다 하나씩 기계적으로 만들면 인터페이스가 폭발합니다. Cockburn 본인도 포트를 보통 두세 개로 봤습니다. '목적이 있는 대화' 단위로 묶고, 인터페이스가 하나뿐인 구현을 위해 존재한다면 그 포트가 정말 필요한지 다시 보세요.",
        highlightLines: [2, 6, 31, 37, 42, 47, 53, 57],
        highlightNote:
          "인바운드 포트와 아웃바운드 포트가 모두 application 패키지 안에 있다는 점입니다. 이 위치가 의존 방향을 결정합니다.",
        code: `// ── port/in/CreateOrderUseCase.java : 우리가 제공하는 것 ──
package com.example.oms.application.port.in;

import com.example.oms.domain.Order;

public interface CreateOrderUseCase {
    Order createOrder(CreateOrderCommand command);
}

// ── port/in/CreateOrderCommand.java ────────────────────
package com.example.oms.application.port.in;

import java.util.List;

// HTTP도 CSV도 모르는 순수한 입력. 어댑터가 무엇이든 이 모양으로 번역한다.
public record CreateOrderCommand(
        String mallId,
        String customerId,
        List<Line> lines
) {
    public record Line(String productId, int quantity) {}

    public CreateOrderCommand {
        if (lines == null || lines.isEmpty()) {
            throw new IllegalArgumentException("주문 항목이 비어 있습니다.");
        }
    }
}

// ── port/out/SaveOrderPort.java : 우리가 요구하는 것 ────
package com.example.oms.application.port.out;

import com.example.oms.domain.Order;

// 이 인터페이스의 소유자가 application이라는 점이 헥사고날의 전부다.
// 이것을 adapter 패키지로 옮기면 그 순간 평범한 레이어드가 된다.
public interface SaveOrderPort {
    void save(Order order);
}

// ── port/out/LoadProductPort.java ──────────────────────
package com.example.oms.application.port.out;

import com.example.oms.domain.Product;
import java.util.Optional;

public interface LoadProductPort {
    Optional<Product> load(String productId);
    void decreaseStock(String productId, int quantity);
}

// ── port/out/SendNotificationPort.java ─────────────────
package com.example.oms.application.port.out;

import com.example.oms.domain.Order;

public interface SendNotificationPort {
    void orderCreated(Order order);
}`,
      },
      {
        path: "application/service/CreateOrderService.java",
        lang: "java",
        does:
          "인바운드 포트를 구현하고 유스케이스의 절차를 기술합니다. 애플리케이션의 심장입니다.",
        connects:
          "CreateOrderUseCase를 구현하고, 세 개의 아웃바운드 포트를 생성자로 주입받습니다. 어떤 어댑터가 꽂히는지는 config가 정합니다.",
        principle:
          "업무 처리는 domain과 application.port에 의존합니다. Spring의 @Service와 @Transactional을 사용하지만 구체적인 어댑터 클래스는 참조하지 않습니다. 그래서 이 클래스는 메모리 어댑터 세 개만 넣으면 DB도 HTTP 서버도 없이 테스트됩니다. Cockburn이 말한 '최종 런타임 장치와 데이터베이스로부터 격리된 채 개발·테스트할 수 있어야 한다'가 코드로 나타난 모습입니다.",
        production:
          "@Transactional이 붙어 있다는 것은 이미 스프링에 한 발 걸친 것입니다. 순수함을 끝까지 지키려면 트랜잭션도 포트로 추상화해야 하는데, 그 비용이 얻는 것보다 큰 경우가 많아 대부분의 팀이 여기서 타협합니다. 또 알림 발송을 트랜잭션 안에서 호출하고 있는데, 운영에서는 커밋 이후로 옮기거나 아웃박스를 거쳐야 합니다.",
        highlightLines: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
        highlightNote:
          "업무 코드는 포트와 도메인에 의존합니다. 이 예제에서는 서비스 등록과 트랜잭션 처리를 위해 Spring도 사용합니다.",
        code: `package com.example.oms.application.service;

// 어댑터는 가져오지 않는다. Spring은 빈 등록과 트랜잭션에 사용한다.
import com.example.oms.application.port.in.CreateOrderCommand;
import com.example.oms.application.port.in.CreateOrderUseCase;
import com.example.oms.application.port.out.LoadProductPort;
import com.example.oms.application.port.out.SaveOrderPort;
import com.example.oms.application.port.out.SendNotificationPort;
import com.example.oms.domain.Order;
import com.example.oms.domain.OrderLine;
import com.example.oms.domain.Product;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class CreateOrderService implements CreateOrderUseCase {
    private static final long MAX_ORDER_AMOUNT = 10_000_000L;

    private final LoadProductPort loadProductPort;
    private final SaveOrderPort saveOrderPort;
    private final SendNotificationPort sendNotificationPort;

    public CreateOrderService(LoadProductPort loadProductPort,
                              SaveOrderPort saveOrderPort,
                              SendNotificationPort sendNotificationPort) {
        this.loadProductPort = loadProductPort;
        this.saveOrderPort = saveOrderPort;
        this.sendNotificationPort = sendNotificationPort;
    }

    @Override
    @Transactional
    public Order createOrder(CreateOrderCommand command) {
        List<OrderLine> lines = new ArrayList<>();
        long total = 0;

        for (CreateOrderCommand.Line requested : command.lines()) {
            Product product = loadProductPort.load(requested.productId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "존재하지 않는 상품: " + requested.productId()));

            if (!product.hasStockFor(requested.quantity())) {
                throw new OutOfStockException(product.id(), requested.quantity(),
                        product.stock());
            }

            lines.add(new OrderLine(product.id(), requested.quantity(), product.price()));
            total += product.price() * requested.quantity();
        }

        if (total > MAX_ORDER_AMOUNT) {
            throw new OrderLimitExceededException(total, MAX_ORDER_AMOUNT);
        }

        Order order = Order.create(command.mallId(), command.customerId(), lines, total);

        saveOrderPort.save(order);
        for (OrderLine line : lines) {
            // 교육용 단순화: 확인과 차감 사이가 원자적이지 않다.
            loadProductPort.decreaseStock(line.productId(), line.quantity());
        }

        sendNotificationPort.orderCreated(order);
        return order;
    }
}`,
      },
      {
        path: "adapter/in/web/OrderRestAdapter.java",
        lang: "java",
        does:
          "HTTP를 포트 호출로 번역하는 인바운드 어댑터입니다. 레이어드의 Controller와 모양은 같지만 이름과 위치가 다릅니다.",
        connects:
          "CreateOrderUseCase 인터페이스에만 의존합니다. 구현 클래스인 CreateOrderService는 이 파일에 등장하지 않습니다.",
        principle:
          "이 파일을 통째로 지워도 애플리케이션은 컴파일되고 배치 어댑터로 주문을 만들 수 있습니다. 그게 '어댑터'라는 이름의 의미입니다. 반대로 레이어드의 Controller를 지우면 보통 그 아래 계층도 함께 흔들립니다. 의존 방향이 어느 쪽이냐의 차이입니다.",
        production:
          "@Valid 검증, 멱등성 키 처리, 인증이 모두 이 계층의 몫입니다. 중요한 건 그 코드가 코어로 내려가지 않게 하는 것입니다. 예외 → 상태 코드 번역도 여기에 두어야, 같은 예외가 배치에서는 다른 방식으로 처리될 수 있습니다.",
        highlightLines: [3, 4, 5, 22, 23],
        highlightNote:
          "어댑터가 구현체가 아니라 포트만 알고, 하는 일은 HTTP 어휘를 포트 어휘로 옮기는 번역뿐이라는 점입니다.",
        code: `package com.example.oms.adapter.in.web;

import com.example.oms.application.port.in.CreateOrderCommand;
import com.example.oms.application.port.in.CreateOrderUseCase;
// 구현체(CreateOrderService)는 import하지 않는다. 포트만 안다.
import com.example.oms.domain.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
public class OrderRestAdapter {
    private final CreateOrderUseCase createOrderUseCase;

    public OrderRestAdapter(CreateOrderUseCase createOrderUseCase) {
        this.createOrderUseCase = createOrderUseCase;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> create(@RequestBody CreateOrderRequest request) {
        // HTTP 어휘 → 포트 어휘. 번역이 이 어댑터의 유일한 일이다.
        CreateOrderCommand command = new CreateOrderCommand(
                request.mallId(),
                request.customerId(),
                request.lines().stream()
                        .map(l -> new CreateOrderCommand.Line(l.productId(), l.quantity()))
                        .toList()
        );

        Order order = createOrderUseCase.createOrder(command);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(OrderResponse.from(order));
    }

    public record CreateOrderRequest(String mallId, String customerId,
                                     List<LineRequest> lines) {
        public record LineRequest(String productId, int quantity) {}
    }
}`,
      },
      {
        path: "adapter/out/persistence/OrderPersistenceAdapter.java",
        lang: "java",
        does:
          "아웃바운드 포트를 실제 저장 기술로 구현하고, 도메인 모델과 저장 모델 사이를 변환합니다.",
        connects:
          "SaveOrderPort와 LoadProductPort를 구현합니다. 코어는 이 클래스 이름을 모르고, 스프링이 포트 타입으로 주입합니다.",
        principle:
          "화살표의 방향을 보세요. 이 파일이 com.example.oms.application.port.out을 import합니다. 바깥이 안쪽을 참조합니다. 레이어드에서는 정확히 반대였습니다. 이 한 줄의 import 방향이 '저장소를 바꿔도 코어가 안 바뀐다'는 주장을 규율이 아니라 컴파일러의 문제로 만듭니다.",
        production:
          "여기 있는 toDomain/toEntity 매핑이 헥사고날의 실제 비용입니다. 필드가 20개짜리 엔티티라면 매핑도 그만큼 길어지고, MapStruct 같은 도구를 쓰게 됩니다. 이 비용이 아깝다면 엔티티를 도메인으로 그대로 쓰는 타협을 할 수 있지만, 그러면 저장 기술이 도메인에 들어오므로 헥사고날을 쓰는 이유 자체가 줄어듭니다. 정직하게 저울질해야 하는 지점입니다.",
        highlightLines: [4, 5],
        highlightNote:
          "저장 어댑터가 안쪽의 포트를 가져옵니다. 화살표가 바깥에서 안으로 향합니다.",
        code: `package com.example.oms.adapter.out.persistence;

// 바깥(adapter)이 안쪽(application)을 import한다. 이 방향이 핵심이다.
import com.example.oms.application.port.out.LoadProductPort;
import com.example.oms.application.port.out.SaveOrderPort;
import com.example.oms.domain.Order;
import com.example.oms.domain.Product;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class OrderPersistenceAdapter implements SaveOrderPort, LoadProductPort {
    // 실제 구현에서는 JdbcTemplate이나 JPA Repository가 들어온다.
    private final Map<String, OrderRecord> orders = new ConcurrentHashMap<>();
    private final Map<String, ProductRecord> products = new ConcurrentHashMap<>();

    @Override
    public void save(Order order) {
        orders.put(order.id(), OrderRecord.from(order));   // 도메인 → 저장 모델
    }

    @Override
    public Optional<Product> load(String productId) {
        return Optional.ofNullable(products.get(productId))
                .map(ProductRecord::toDomain);             // 저장 모델 → 도메인
    }

    @Override
    public void decreaseStock(String productId, int quantity) {
        // 실제 DB라면 조건부 UPDATE로 경쟁 상태를 막는다:
        //   UPDATE products SET stock = stock - ?
        //   WHERE id = ? AND stock >= ?
        // 영향 행 수가 0이면 재고 부족으로 처리한다.
        products.computeIfPresent(productId,
                (id, rec) -> rec.withStock(rec.stock() - quantity));
    }

    /** 저장 모델. 테이블 사정에 맞춰 바뀌며, 도메인 Order와 분리되어 있다. */
    record OrderRecord(String id, String mallId, String customerId,
                       long totalAmount, String status, String linesJson) {
        static OrderRecord from(Order order) {
            return new OrderRecord(order.id(), order.mallId(), order.customerId(),
                    order.totalAmount(), order.status().name(),
                    LineJson.serialize(order.lines()));
        }
    }

    record ProductRecord(String id, long price, int stock) {
        Product toDomain() { return new Product(id, price, stock); }
        ProductRecord withStock(int next) { return new ProductRecord(id, price, next); }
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
        path: "application/ports.js",
        lang: "javascript",
        does:
          "JavaScript에는 interface 키워드가 없으므로, 포트를 '지켜야 할 계약'으로 문서화하고 런타임에 확인합니다.",
        connects:
          "app.js가 어댑터를 조립할 때 assertPort로 계약을 확인합니다. 서비스는 이 계약을 전제로 작성됩니다.",
        principle:
          "Java 예제의 interface 선언과 같은 자리를 차지합니다. 중요한 건 이 파일이 application 폴더에 있다는 점입니다. 어댑터가 이 계약을 보고 구현하므로, 개념상의 의존 방향은 Java와 같습니다. 다만 컴파일러가 강제하지 않으므로 보장의 강도가 약합니다.",
        production:
          "실무에서는 TypeScript를 쓰면 이 파일이 그냥 interface 선언이 되고 컴파일러가 검사해 줍니다. JavaScript로 간다면 assertPort 같은 런타임 확인이나, 모든 어댑터 구현에 같은 계약 테스트를 돌리는 방식(contract test)으로 보완하는 것이 현실적입니다.",
        highlightLines: [8, 9, 10, 11],
        highlightNote:
          "애플리케이션이 바깥에 요구하는 것의 목록, 즉 아웃바운드 포트입니다.",
        code: `'use strict';

/**
 * 포트 = 애플리케이션이 바깥과 나누는 '대화의 종류'.
 * 이 파일은 application 폴더에 있고, 어댑터가 이쪽을 보고 구현한다.
 */

// 우리가 요구하는 것 (아웃바운드 포트)
const SAVE_ORDER_PORT = ['save'];
const LOAD_PRODUCT_PORT = ['load', 'decreaseStock'];
const SEND_NOTIFICATION_PORT = ['orderCreated'];

/** 조립 시점에 계약을 확인한다. 런타임 첫 호출까지 기다리지 않기 위해서다. */
function assertPort(name, impl, required) {
  const missing = required.filter((m) => typeof impl?.[m] !== 'function');
  if (missing.length > 0) {
    throw new TypeError(
      name + ' 포트 구현에 다음 메서드가 없습니다: ' + missing.join(', ')
    );
  }
  return impl;
}

module.exports = {
  SAVE_ORDER_PORT,
  LOAD_PRODUCT_PORT,
  SEND_NOTIFICATION_PORT,
  assertPort,
};`,
      },
      {
        path: "application/createOrderService.js",
        lang: "javascript",
        does: "Java의 CreateOrderService와 같은 유스케이스를 같은 순서로 수행합니다.",
        connects:
          "세 개의 아웃바운드 포트를 인자로 받습니다. 어떤 구현이 들어오는지는 app.js가 정합니다. 반환값은 도메인 Order입니다.",
        principle:
          "require 목록에 express도 pg도 없습니다. domain과 같은 폴더 안의 것만 가져옵니다. 이 파일을 테스트할 때 필요한 건 세 개의 가짜 객체뿐이고, 서버도 DB도 띄우지 않습니다.",
        production:
          "Java와 달리 @Transactional이 없습니다. 실제 DB를 쓴다면 트랜잭션을 어떻게 다룰지 결정해야 하는데, 포트에 'withTransaction(fn)' 같은 메서드를 두는 방식과, 조립 시점에 트랜잭션으로 감싼 어댑터를 넣는 방식이 있습니다. 전자는 코어가 트랜잭션을 알게 되고, 후자는 유스케이스 단위 경계를 어댑터가 정하게 됩니다. 둘 다 타협이고 공짜 답은 없습니다.",
        highlightLines: [3, 4],
        highlightNote:
          "안쪽만 가져옵니다. express도 pg도 이 파일에 없습니다.",
        code: `'use strict';

// domain과 같은 안쪽의 것만 가져온다. express도 pg도 여기 없다.
const { createOrder: newOrder, hasStockFor } = require('../domain/order');
const { OutOfStockError, OrderLimitExceededError } = require('./errors');

const MAX_ORDER_AMOUNT = 10000000;

/**
 * 인바운드 포트의 구현. 반환되는 객체가 곧 '우리가 제공하는 기능'의 목록이다.
 */
function createOrderService({ loadProductPort, saveOrderPort, sendNotificationPort }) {
  async function createOrder(command) {
    const lines = [];
    let total = 0;

    for (const requested of command.lines) {
      const product = await loadProductPort.load(requested.productId);
      if (!product) {
        throw new TypeError('존재하지 않는 상품: ' + requested.productId);
      }

      if (!hasStockFor(product, requested.quantity)) {
        throw new OutOfStockError(product.id, requested.quantity, product.stock);
      }

      lines.push({
        productId: product.id,
        quantity: requested.quantity,
        unitPrice: product.price,
      });
      total += product.price * requested.quantity;
    }

    if (total > MAX_ORDER_AMOUNT) {
      throw new OrderLimitExceededError(total, MAX_ORDER_AMOUNT);
    }

    const order = newOrder({
      mallId: command.mallId,
      customerId: command.customerId,
      lines,
      totalAmount: total,
    });

    await saveOrderPort.save(order);
    for (const line of lines) {
      // 교육용 단순화: 확인과 차감 사이가 원자적이지 않다.
      await loadProductPort.decreaseStock(line.productId, line.quantity);
    }

    await sendNotificationPort.orderCreated(order);
    return order;
  }

  return { createOrder };
}

module.exports = { createOrderService };`,
      },
      {
        path: "adapter/in/web/orderRouter.js + adapter/in/batch/csvImport.js",
        lang: "javascript",
        does:
          "같은 인바운드 포트를 호출하는 두 개의 어댑터입니다. 하나는 HTTP, 하나는 CSV 파일입니다.",
        connects:
          "둘 다 createOrderUseCase 객체 하나만 인자로 받습니다. 저장소도 알림도 모릅니다.",
        principle:
          "이것이 헥사고날의 가장 설득력 있는 장면입니다. 두 어댑터는 입력 형식이 완전히 다르지만 업무 규칙은 한 벌입니다. 재고 확인 규칙을 바꾸면 양쪽에 동시에 적용됩니다. Cockburn이 Intent에서 말한 '사용자, 프로그램, 자동 테스트, 배치 스크립트가 똑같이 애플리케이션을 구동할 수 있게 한다'가 이것입니다.",
        production:
          "배치 어댑터는 실패한 행을 어떻게 처리할지 — 건너뛸지, 전체를 중단할지, 재처리 큐에 넣을지 — 를 정해야 합니다. 그 정책은 어댑터의 책임이지 코어의 책임이 아닙니다. REST에서는 400을 돌려주면 끝이지만 배치에서는 그럴 대상이 없기 때문입니다.",
        highlightLines: [16, 54],
        highlightNote:
          "HTTP와 CSV라는 서로 다른 입구가 같은 유스케이스를 부르는 두 지점입니다.",
        code: `// ── adapter/in/web/orderRouter.js ─────────────────────
'use strict';
const express = require('express');

function createOrderRouter(createOrderUseCase) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      const { mallId, customerId, lines } = req.body ?? {};
      if (!mallId || !Array.isArray(lines) || lines.length === 0) {
        return res.status(400).json({ code: 'INVALID_REQUEST' });
      }

      // HTTP 어휘 → 포트 어휘
      const order = await createOrderUseCase.createOrder({
        mallId,
        customerId,
        lines: lines.map((l) => ({
          productId: l.productId,
          quantity: Number(l.quantity),
        })),
      });

      res.status(201).json({
        orderId: order.id,
        status: order.status,
        totalAmount: order.totalAmount,
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
module.exports = { createOrderRouter };

// ── adapter/in/batch/csvImport.js ─────────────────────
'use strict';
const fs = require('node:fs/promises');

// 같은 포트를 호출하는 두 번째 어댑터. 코어는 한 줄도 바뀌지 않는다.
function createCsvImporter(createOrderUseCase) {
  async function importFile(path, mallId) {
    const text = await fs.readFile(path, 'utf8');
    const rows = text.trim().split('\\n').slice(1);   // 헤더 제외
    const results = { ok: 0, failed: [] };

    for (const row of rows) {
      const [customerId, productId, quantity] = row.split(',');
      try {
        // CSV 어휘 → 포트 어휘. 번역만 다를 뿐 호출 대상은 같다.
        await createOrderUseCase.createOrder({
          mallId,
          customerId: customerId.trim(),
          lines: [{ productId: productId.trim(), quantity: Number(quantity) }],
        });
        results.ok += 1;
      } catch (err) {
        // 실패 정책은 어댑터의 몫이다. REST라면 400을 주면 되지만
        // 배치에는 응답할 상대가 없으므로 여기서 정해야 한다.
        results.failed.push({ row, reason: err.message });
      }
    }
    return results;
  }

  return { importFile };
}

module.exports = { createCsvImporter };`,
      },
      {
        path: "app.js (조립 지점)",
        lang: "javascript",
        does:
          "어떤 어댑터를 어떤 포트에 꽂을지 결정하고 서버를 띄웁니다. 전체에서 유일하게 모든 것을 아는 파일입니다.",
        connects:
          "어댑터를 만들고, 계약을 확인하고, 서비스에 주입하고, 인바운드 어댑터를 붙입니다. 환경에 따라 다른 어댑터를 꽂는 분기도 여기 있습니다.",
        principle:
          "USE_REAL_DB 분기 한 줄로 저장 기술이 바뀝니다. createOrderService는 어느 쪽이 들어오는지 모릅니다. 저장소 교체가 '설정 변경'이 되는 것, 그게 헥사고날이 약속하는 바입니다. 단, 포트 시그니처가 두 구현에 모두 자연스러울 때만 성립합니다.",
        production:
          "분기가 늘어나면 이 파일이 커집니다. 환경별 파일을 나누거나 awilix 같은 컨테이너를 쓰기도 합니다. 중요한 건 조립 지점이 '한 곳'으로 유지되는 것입니다. 어댑터를 서비스 안에서 require하기 시작하면 의존 방향이 다시 뒤집힙니다.",
        highlightLines: [17, 18, 19, 20],
        highlightNote:
          "어떤 어댑터를 꽂을지 조립 지점에서만 정합니다. 서비스 코드는 그대로입니다.",
        code: `'use strict';

const express = require('express');
const { createOrderService } = require('./application/createOrderService');
const { assertPort, SAVE_ORDER_PORT, LOAD_PRODUCT_PORT,
        SEND_NOTIFICATION_PORT } = require('./application/ports');
const { createInMemoryPersistenceAdapter } =
  require('./adapter/out/persistence/inMemoryAdapter');
const { createPostgresPersistenceAdapter } =
  require('./adapter/out/persistence/postgresAdapter');
const { createConsoleNotificationAdapter } =
  require('./adapter/out/notification/consoleAdapter');
const { createOrderRouter } = require('./adapter/in/web/orderRouter');
const { createCsvImporter } = require('./adapter/in/batch/csvImport');

// ① 어댑터를 고른다. 코어는 이 선택을 모른다.
const persistence = process.env.USE_REAL_DB === '1'
  ? createPostgresPersistenceAdapter({ connectionString: process.env.DATABASE_URL })
  : createInMemoryPersistenceAdapter([
      { id: 'P-1', price: 12000, stock: 50 },
      { id: 'P-2', price: 38000, stock: 3 },
    ]);

const notification = createConsoleNotificationAdapter();

// ② 계약을 확인한다. 런타임 첫 호출이 아니라 지금 터지게 한다.
assertPort('SaveOrder', persistence, SAVE_ORDER_PORT);
assertPort('LoadProduct', persistence, LOAD_PRODUCT_PORT);
assertPort('SendNotification', notification, SEND_NOTIFICATION_PORT);

// ③ 코어를 만든다.
const createOrderUseCase = createOrderService({
  loadProductPort: persistence,
  saveOrderPort: persistence,
  sendNotificationPort: notification,
});

// ④ 인바운드 어댑터를 꽂는다. 둘 다 같은 포트를 본다.
const app = express();
app.use(express.json());
app.use('/orders', createOrderRouter(createOrderUseCase));

const csvImporter = createCsvImporter(createOrderUseCase);
if (process.argv[2] === 'import') {
  csvImporter.importFile(process.argv[3], process.argv[4])
    .then((r) => console.log('완료:', r.ok, '실패:', r.failed.length));
} else {
  app.listen(3000, () => console.log('listening on :3000'));
}

// 실행:
//   node app.js                       → REST 어댑터
//   node app.js import orders.csv M1  → 배치 어댑터 (같은 코어)`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "swap-storage",
      label: "저장 기술 변경",
      trigger: "주문 저장소를 PostgreSQL에서 다른 저장 기술로 바꿔야 합니다.",
      before:
        "CreateOrderService는 주문을 저장할 때 SaveOrderPort를 호출합니다. 현재 이 포트를 구현한 OrderPersistenceAdapter가 PostgreSQL을 사용합니다.",
      impactPoint:
        "같은 포트를 구현하는 어댑터를 만들고 조립 설정과 드라이버 의존성을 교체합니다.",
      touched: [
        {
          path: "adapter/out/persistence/MongoOrderAdapter.java (신규)",
          why: "같은 포트를 다른 기술로 구현합니다. 도메인 ↔ 저장 모델 매핑도 여기서 새로 씁니다.",
        },
        {
          path: "config/BeanConfig.java (또는 app.js)",
          why: "어느 어댑터를 꽂을지 결정하는 한 줄.",
        },
        { path: "build.gradle / package.json", why: "드라이버 의존성." },
      ],
      untouched: [
        {
          path: "application/service/CreateOrderService.java",
          why: "이 파일은 adapter 패키지를 import하지 않습니다. 컴파일러가 보장하는 사실입니다.",
        },
        {
          path: "application/port/out/SaveOrderPort.java",
          why: "계약이 업무 어휘(save(order))로만 쓰여 있어 기술이 바뀌어도 그대로입니다.",
        },
        {
          path: "domain/Order.java",
          why: "주문의 불변 조건은 저장 기술과 무관합니다.",
        },
        {
          path: "adapter/in/web/OrderRestAdapter.java",
          why: "인바운드 어댑터는 아웃바운드 쪽을 모릅니다.",
        },
      ],
      caveat:
        "여기서도 '코드 수정이 전혀 없다'고 말하면 과장입니다. 실제로 함께 바뀌는 것들이 있습니다. ① 트랜잭션 경계. 한 DB 안의 ACID를 전제로 '저장과 재고 차감이 한 트랜잭션'이라고 가정했다면, 그 가정이 깨지는 저장소로 옮길 때 유스케이스의 실패 처리를 다시 설계해야 합니다. 이건 코어의 변경입니다. ② 포트가 암묵적으로 전제한 보장. 예를 들어 decreaseStock이 '원자적으로 차감된다'를 전제했다면, 그 보장이 없는 저장소에서는 포트 시그니처부터 바뀝니다. ③ 조회 요구. 복잡한 조건 검색이 필요해지면 포트에 메서드가 추가되고, 그 메서드가 특정 기술에서 비효율적이면 설계가 흔들립니다. 헥사고날이 막아 주는 것은 '기술의 이름이 코어에 등장하는 것'이지 '기술의 성질이 설계에 영향을 주는 것'이 아닙니다.",
      condition:
        "변경 비용이 실제로 줄어드는 조건은 두 가지입니다. ① 포트 시그니처에 저장 기술의 타입과 어휘가 없을 것. ② 도메인 모델과 저장 모델이 실제로 분리되어 있을 것. 두 번째를 타협해서 JPA 엔티티를 도메인으로 쓰고 있다면, 폴더가 아무리 헥사고날이어도 교체 비용은 레이어드와 같습니다.",
      versus:
        "레이어드에서는 같은 작업이 '규율로 지켜지는 분리'에 의존합니다. Service가 persistence 패키지를 참조하고 있으므로, 분리가 유지되는지는 사람이 확인해야 합니다. 헥사고날에서는 의존 방향이 반대라서 '코어가 어댑터를 참조하는 코드'는 아예 컴파일 단계에서 순환 의존이 되거나 ArchUnit 테스트에서 걸립니다. 보장의 종류가 다릅니다.",
    },
    {
      id: "new-entry",
      label: "CSV 일괄 등록",
      trigger: "쇼핑몰이 CSV 파일로 주문을 일괄 등록해 달라고 요청했습니다.",
      before: "현재 REST 요청만 받습니다. 디렉터리의 MallCsvImportAdapter는 일괄 등록을 추가한 뒤의 모습입니다.",
      impactPoint:
        "CSV의 각 행을 기존 주문 명령으로 바꾸는 입력 어댑터를 추가합니다. 한 행이 실패해도 나머지는 처리한다고 가정합니다.",
      touched: [
        {
          path: "adapter/in/batch/MallCsvImportAdapter.java (신규)",
          why: "CSV 한 줄을 CreateOrderCommand로 번역하고, 행 단위 실패 정책을 정합니다.",
        },
        {
          path: "config (또는 app.js)",
          why: "배치 실행 진입점을 등록합니다.",
        },
      ],
      untouched: [
        {
          path: "application/** 전체",
          why: "포트 시그니처가 전달 수단을 모르게 설계되어 있으므로, 호출하는 쪽이 늘어나도 변화가 없습니다.",
        },
        { path: "adapter/out/**", why: "저장 방식이 달라지지 않았습니다." },
        {
          path: "adapter/in/web/**",
          why: "어댑터끼리는 서로를 모릅니다.",
        },
      ],
      caveat:
        "'코어가 전혀 안 바뀐다'가 깨지는 경우가 실제로 있습니다. 배치는 보통 수천 건을 처리하므로, 건별로 유스케이스를 호출하면 트랜잭션이 수천 번 열립니다. 성능이 문제가 되면 '여러 건을 한 번에 처리하는' 유스케이스가 필요해지고, 그건 새 포트이자 코어의 변경입니다. 또 배치에서는 부분 실패가 정상 시나리오이므로, 코어가 예외를 던지는 방식이 맞는지 — 결과 객체를 반환하는 편이 나은지 — 재검토하게 됩니다. 어댑터 추가가 코어 변경으로 번지는 전형적인 경로입니다.",
      condition:
        "포트가 특정 어댑터의 어휘에 오염되지 않아야 합니다. CreateOrderCommand에 csvRowNumber나 httpRequestId 같은 필드가 들어가는 순간, 다음 어댑터는 그 필드를 뭘로 채울지 고민하게 됩니다.",
      versus:
        "레이어드에서도 같은 일을 할 수 있습니다. 배치가 Service를 호출하면 됩니다. 차이는 '이름'과 '보장'입니다. 헥사고날에서는 배치가 '또 하나의 인바운드 어댑터'라는 자리를 처음부터 가지고 있어서 어디에 둘지 논의할 필요가 없고, 포트 시그니처가 HTTP 타입을 쓰지 못하게 되어 있어 재사용 가능성이 설계 단계에서 보장됩니다.",
    },
    {
      id: "add-notification-channel",
      label: "알림 채널 선택",
      trigger:
        "알림을 SMS로만 보내고 있었는데, 쇼핑몰별로 알림톡·이메일·웹훅 중에서 고를 수 있어야 합니다.",
      before:
        "SendNotificationPort를 SmsNotificationAdapter 하나가 구현합니다.",
      impactPoint:
        "아웃바운드 어댑터가 여러 개가 되고, '어느 것을 쓸지' 고르는 결정이 어디에 있어야 하는지가 쟁점이 됩니다.",
      touched: [
        {
          path: "adapter/out/notification/",
          why: "KakaoNotificationAdapter와 이메일·웹훅 어댑터를 채널별로 구현합니다.",
        },
        {
          path: "adapter/out/notification/RoutingNotificationAdapter.java",
          why: "쇼핑몰 설정에 따라 적절한 채널로 보내는 어댑터. 코어는 여전히 포트 하나만 봅니다.",
        },
        { path: "config/BeanConfig.java", why: "알림 포트에 채널 선택을 담당하는 어댑터를 연결합니다." },
      ],
      untouched: [
        {
          path: "application/service/CreateOrderService.java",
          why: "'알림을 보낸다'는 의도는 그대로고, 채널 선택은 그 의도의 구현 세부사항이기 때문입니다.",
        },
        { path: "domain/**", why: "주문 자체가 달라지지 않았습니다." },
      ],
      caveat:
        "'채널 선택이 업무 규칙인가 기술 세부사항인가'에 따라 답이 갈립니다. '쇼핑몰이 설정한 채널로 보낸다' 정도면 라우팅 어댑터에 두는 게 맞습니다. 그러나 '1천만 원 이상 주문은 반드시 SMS와 이메일 둘 다 보낸다'처럼 금액이 채널을 결정한다면 그건 업무 규칙이고, 코어에 있어야 합니다. 그 경우 포트가 notify(order, channels)로 바뀌고 코어도 바뀝니다. 헥사고날은 이 경계를 자동으로 그어 주지 않습니다. '이게 업무인가 기술인가'를 매번 사람이 판단해야 하고, 그 판단이 틀리면 폴더만 헥사고날인 코드가 됩니다.",
      condition:
        "코어가 안 바뀌는 조건은 '채널 선택에 도메인 지식이 필요하지 않을 것' 하나입니다. 라우팅 어댑터가 Order의 금액을 꺼내 보기 시작하면 업무 규칙이 어댑터로 샌 것입니다.",
      versus:
        "이벤트 기반으로 가면 코어가 OrderCreated 이벤트만 발행하고 채널별 리스너가 알아서 구독합니다. 결합이 더 느슨해지지만, '주문하면 어떤 알림이 나가는가'를 코드에서 추적할 수 없게 됩니다. Martin Fowler가 이벤트 알림의 가장 큰 비용으로 지적한 '전체 흐름이 어떤 프로그램 텍스트에도 명시되지 않는다'는 문제입니다. 포트를 쓰면 흐름은 명시적이고 결합은 조금 더 강합니다.",
    },
  ],

  pros: [
    {
      claim: "저장소나 외부 시스템 없이 애플리케이션을 실행하고 테스트할 수 있습니다",
      because:
        "코어가 포트 인터페이스에만 의존하고 그 인터페이스를 코어가 소유하므로, 메모리 구현을 꽂으면 DB도 HTTP 서버도 없이 유스케이스 전체가 돕니다. 테스트가 밀리초 단위로 끝나면 사람들이 실제로 테스트를 씁니다. Cockburn이 Intent에 '최종 런타임 장치와 데이터베이스로부터 격리된 채 개발·테스트할 수 있게 한다'고 적은 것이 이 효과입니다.",
      unless:
        "코어가 @Transactional이나 지연 로딩 같은 프레임워크 동작에 의존하면, 메모리 구현으로는 진짜 동작을 검증할 수 없게 됩니다. 테스트는 빨라지지만 '통과해도 운영에서 깨지는' 테스트가 됩니다.",
    },
    {
      claim: "진입점을 추가할 자리가 구조에 미리 마련되어 있습니다",
      because:
        "REST, 배치, 메시지 컨슈머, 관리자 CLI가 전부 '인바운드 어댑터'라는 같은 지위를 가집니다. 새 진입점을 추가할 때 '어느 계층에 넣지?'를 논의할 필요가 없고, 업무 규칙이 한 벌로 유지되는 것이 설계상 보장됩니다.",
      unless:
        "진입점마다 처리 단위나 실패 정책이 다르면(건별 vs 일괄, 즉시 실패 vs 부분 실패) 결국 포트가 늘어납니다. 이건 헥사고날의 실패가 아니라 '요구가 실제로 다르다'는 사실이 드러난 것입니다.",
    },
    {
      claim: "경계 위반을 사람 대신 도구가 잡아냅니다",
      because:
        "의존 방향이 바깥 → 안쪽이므로 'application이 adapter를 참조한다'는 위반이 import 문 하나로 검출됩니다. ArchUnit이나 dependency-cruiser 규칙 한 줄이면 CI가 막습니다. 레이어드에서는 같은 위반이 '정상적인 아래 방향 참조'와 구분되지 않아 자동 검출이 어렵습니다.",
      unless:
        "그 테스트를 실제로 작성했을 때만 성립합니다. 폴더만 나눠 두고 규칙 테스트가 없으면 보장은 레이어드와 같습니다.",
    },
    {
      claim: "외부 시스템이 여럿일 때 구조가 흐트러지지 않습니다",
      because:
        "DB, 알림 서버, 택배 API, 메시지 브로커가 전부 '아웃바운드 어댑터'로 같은 지위를 가집니다. 한 줄로 쌓는 계층 그림에서는 이것들의 순서를 정해야 하는데, 그 순서에 의미가 없습니다. Cockburn이 육각형을 쓴 이유가 '여섯이 중요해서가 아니라 포트와 어댑터를 필요한 만큼 그려 넣을 공간을 주려고'였습니다.",
      unless:
        "외부 시스템이 DB 하나뿐이라면 이 이점은 거의 없습니다. 포트가 두 개를 넘지 않는 애플리케이션에서는 Cockburn 본인도 계층 그림이 자연스러워 보인다고 인정했습니다.",
    },
  ],

  cons: [
    {
      claim: "파일 수와 변환 코드가 눈에 띄게 늘어납니다",
      because:
        "유스케이스 하나에 인바운드 포트, 서비스, 아웃바운드 포트, 어댑터, Command, 도메인 모델, 저장 모델, 그리고 둘 사이의 매핑이 필요합니다. 필드 하나를 추가하면 매핑까지 포함해 대여섯 군데를 고칩니다. 이 마찰은 기능 수가 적을 때 가장 크게 느껴집니다.",
      unless:
        "도메인 모델과 저장 모델을 같은 클래스로 쓰면 매핑이 사라집니다. 다만 그 타협이 저장 기술을 도메인에 들이는 일이라, 헥사고날을 쓰는 이유의 절반을 포기하는 것입니다.",
    },
    {
      claim: "포트를 잘게 쪼개면 인터페이스만 가득한 코드가 됩니다",
      because:
        "유스케이스마다 포트를 하나씩 만드는 규칙을 기계적으로 적용하면, 구현이 하나뿐인 인터페이스가 수십 개 생깁니다. 코드를 읽을 때마다 인터페이스를 거쳐 구현으로 점프해야 하고, 그 점프가 이해를 돕지 않습니다. Cockburn은 애플리케이션의 포트를 보통 두세 개, 많아야 네 개로 봤고 '무엇이 포트인지는 상당 부분 취향'이라고 했습니다.",
      unless:
        "포트를 '목적이 있는 대화' 단위로 묶으면 — 저장 포트 하나, 알림 포트 하나 — 숫자가 관리 가능한 수준에 머뭅니다.",
    },
    {
      claim: "팀에 설명해야 할 어휘가 늘어납니다",
      because:
        "포트, 어댑터, 인바운드, 아웃바운드, 구동/피구동이라는 단어를 팀 전체가 같은 뜻으로 써야 합니다. 합의가 없으면 'Repository는 포트인가 어댑터인가' 같은 논쟁이 리뷰마다 반복되고, 사람마다 다른 구조가 만들어집니다. Controller/Service/Repository는 설명이 필요 없다는 점에서 레이어드가 유리합니다.",
      unless:
        "팀이 이미 DDD나 클린 아키텍처에 익숙하면 추가 비용이 거의 없습니다. 어휘는 달라도 개념이 같기 때문입니다.",
    },
    {
      claim: "분산 환경의 문제는 전혀 풀어 주지 않습니다",
      because:
        "포트와 어댑터는 한 프로세스 안의 코드 구성 방식입니다. 재고 확인과 차감 사이의 경쟁 상태, DB 저장과 메시지 발행의 불일치, 외부 API 타임아웃은 헥사고날로 바꿔도 그대로 남습니다. 오히려 포트 뒤에 숨어서 '어딘가에서 해결됐겠지'라고 착각하기 쉬워집니다.",
      unless:
        "포트 시그니처를 원자적 의도를 담도록 설계하면(reserveStock(productId, qty)처럼) 어댑터가 그 보장을 책임지게 만들 수는 있습니다. 설계로 풀어야 할 문제이지 구조가 주는 것이 아닙니다.",
    },
    {
      claim: "프레임워크와 끝까지 분리하려 하면 비용이 급격히 커집니다",
      because:
        "@Transactional, 보안 컨텍스트, 페이징 같은 것들을 전부 포트 뒤로 밀어내려면 프레임워크를 다시 만드는 수준의 작업이 됩니다. 대부분의 팀이 '트랜잭션 정도는 코어에 둔다'로 타협하는데, 그 선을 어디에 그을지는 매번 논쟁거리입니다.",
      unless:
        "타협 지점을 팀 규칙으로 문서화하면 논쟁이 한 번으로 끝납니다. 중요한 건 완벽한 순수함이 아니라 '여기까지는 허용한다'는 합의입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "같은 업무를 여러 경로로 실행해야 하는 시스템",
        why: "REST, 배치, 메시지 컨슈머가 같은 규칙을 공유해야 한다면 포트가 그 공유를 설계 수준에서 보장합니다. OMS처럼 쇼핑몰 연동 방식이 몰마다 다른 경우가 전형적입니다.",
      },
      {
        case: "외부 시스템이 여럿이고 각각 교체 가능성이 있는 경우",
        why: "결제사, 택배사, 알림 채널이 계약 만료나 정책 변화로 바뀌는 환경에서는 어댑터 단위 교체가 실제 가치를 냅니다.",
      },
      {
        case: "업무 규칙이 복잡해 빠른 테스트가 중요한 경우",
        why: "DB 없이 밀리초 단위로 도는 유스케이스 테스트가 있으면 규칙을 공격적으로 리팩터링할 수 있습니다. 규칙이 복잡할수록 이 효과가 커집니다.",
      },
      {
        case: "레거시를 점진적으로 걷어내는 중인 시스템",
        why: "기존 저장소를 어댑터로 감싸 두면, 코어를 새로 쓰면서 저장소는 나중에 교체할 수 있습니다. 교체 순서를 분리할 수 있다는 점이 마이그레이션에서 큰 도움이 됩니다.",
      },
    ],
    overkillWhen: [
      {
        case: "CRUD가 대부분이고 외부 연동이 DB 하나뿐인 서비스",
        why: "포트가 두 개를 넘지 않으면 Cockburn 본인 말대로 계층 그림이 자연스럽습니다. 매핑 코드만 늘어나고 얻는 것이 없습니다.",
      },
      {
        case: "도메인 모델과 저장 모델을 분리할 생각이 없는 팀",
        why: "JPA 엔티티를 도메인으로 쓰기로 했다면 폴더를 헥사고날로 나눠도 저장 기술은 이미 코어 안에 있습니다. 이름만 남고 비용만 남습니다.",
      },
      {
        case: "수명이 짧은 프로토타입이나 내부 도구",
        why: "교체 가능성에 대비하는 구조인데 교체가 일어나기 전에 수명이 끝납니다. 그 대비 비용은 매일 지불됩니다.",
      },
      {
        case: "경계 규칙을 테스트로 고정할 의지가 없는 팀",
        why: "코어가 어댑터를 참조하는 코드 한 줄이면 보장이 사라지는데, 그 위반은 리뷰에서 눈에 잘 띄지 않습니다. 자동 검사가 없는 헥사고날은 파일만 많은 레이어드입니다.",
      },
    ],
    teamNeeds:
      "운영 역량은 추가로 필요하지 않습니다. 배포 단위가 하나이므로 레이어드와 같습니다. 필요한 것은 설계 어휘의 합의와 경계 테스트입니다. 구체적으로는 ① 포트 단위를 무엇으로 볼지(유스케이스별 vs 역할별), ② 도메인과 저장 모델을 분리할지, ③ 프레임워크 의존을 어디까지 허용할지 — 이 세 가지를 팀이 먼저 정하고 문서로 남기면 그 뒤는 매끄럽습니다. 정하지 않으면 사람마다 다른 헥사고날이 만들어집니다.",
    smallProjectCost:
      "엔드포인트 세 개짜리 서비스에 적용하면 파일이 스무 개 가까이 되고, 그중 절반이 인터페이스와 매핑입니다. 필드 하나를 추가할 때 요청 DTO, Command, 도메인, 저장 모델, 매핑 두 곳, 응답 DTO를 고칩니다. 레이어드보다 한두 군데 더 많습니다. 작은 프로젝트에서는 포트를 아웃바운드 쪽에만 도입하고 인바운드는 평범한 컨트롤러로 두는 절충이 현실적입니다. 가장 큰 이득인 '저장소 없이 테스트'는 아웃바운드 포트만으로도 대부분 얻을 수 있습니다.",
  },

  misconceptions: [
    {
      claim: "Repository 인터페이스를 만들었으면 헥사고날 아키텍처다.",
      verdict: "아니요",
      explanation:
        "인터페이스의 존재가 아니라 '누가 그것을 소유하는가'가 기준입니다. OrderRepository가 persistence 패키지에 있고 Service가 그 패키지를 import한다면, 인터페이스가 있어도 의존 방향은 여전히 저장 기술 쪽을 향합니다. 같은 인터페이스를 application/port/out으로 옮기고 어댑터가 그것을 구현하게 만들면 그때 방향이 뒤집힙니다. 확인 방법은 간단합니다. 코어 패키지의 import 문을 전부 모아 보고 adapter나 기술 라이브러리가 하나라도 있으면 아직 아닙니다.",
    },
    {
      claim: "헥사고날은 포트를 여섯 개 만드는 구조다.",
      verdict: "아니요",
      explanation:
        "Cockburn은 '육각형인 이유는 숫자 6이 중요해서가 아니라, 그리는 사람이 필요한 만큼 포트와 어댑터를 넣을 공간을 갖도록 하기 위해서'라고 명시했습니다. 그는 포트가 보통 두세 개, 지금까지 본 최대가 네 개라고 했고, 많은 애플리케이션이 포트를 두 개만 가진다고 했습니다. 육각형은 안과 밖의 비대칭을 보여 주는 그림일 뿐 개수의 규정이 아닙니다.",
    },
    {
      claim: "헥사고날에서는 실행 흐름도 바깥에서 안쪽으로만 흐른다.",
      verdict: "아니요",
      explanation:
        "실행 흐름과 의존 방향은 다른 이야기입니다. 실행 중에는 코어가 아웃바운드 포트를 호출하고 그 호출이 어댑터로 나가므로, 흐름은 안에서 바깥으로도 갑니다. 반면 소스 코드 의존은 어댑터 → 포트, 즉 바깥에서 안쪽으로만 향합니다. Robert C. Martin은 이 둘이 반대로 보이는 것을 '겉보기 모순'이라 부르고 의존성 역전 원칙으로 푼다고 설명했습니다. 이 구분을 놓치면 '왜 코어가 DB를 호출하는데 DB를 모른다고 하지?'에서 막힙니다.",
    },
    {
      claim: "헥사고날로 만들면 DB를 바꿔도 코드 수정이 전혀 없다.",
      verdict: "조건부",
      explanation:
        "'기술의 이름이 코어에 등장하지 않는다'는 보장은 컴파일러가 해 줍니다. 그러나 '기술의 성질이 설계에 영향을 주지 않는다'는 보장은 아무도 해 주지 않습니다. 트랜잭션 모델이 다른 저장소로 옮기면 유스케이스의 실패 처리를 다시 설계해야 하고, 포트가 암묵적으로 전제한 원자성이 없는 저장소라면 포트 시그니처부터 바뀝니다. 또한 도메인과 저장 모델을 같은 클래스로 쓰기로 타협했다면 교체 비용은 레이어드와 다르지 않습니다.",
    },
    {
      claim: "헥사고날은 마이크로서비스를 위한 구조다.",
      verdict: "아니요",
      explanation:
        "2005년 글이고 마이크로서비스라는 말이 쓰이기 전입니다. 헥사고날은 하나의 애플리케이션 '안에서' 코드를 나누는 방식이고, 마이크로서비스는 시스템을 몇 개의 배포 단위로 나눌지에 대한 선택입니다. 층위가 다르므로 둘 다 선택하거나 둘 다 선택하지 않을 수 있습니다. 실제로는 모놀리스 안에서 헥사고날을 쓰는 경우가 가장 흔하고, MSA의 각 서비스 내부 구조로 쓰이기도 합니다.",
    },
    {
      claim: "어댑터는 얇아야 하므로 로직이 들어가면 안 된다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "어댑터에 '업무 규칙'이 들어가면 안 된다는 건 맞습니다. 재고 판단이 REST 어댑터에 있으면 배치에서는 적용되지 않으니까요. 하지만 어댑터가 반드시 얇아야 하는 건 아닙니다. 재시도, 타임아웃, 서킷브레이커, 외부 API의 이상한 응답 형식을 정상화하는 코드, 배치의 부분 실패 정책은 전부 어댑터의 정당한 책임이고 꽤 두꺼워질 수 있습니다. 기준은 두께가 아니라 '이 코드가 다른 어댑터에서도 똑같이 적용돼야 하는가'입니다. 그렇다면 코어로, 아니라면 어댑터에 둡니다.",
    },
  ],

  related: [
    {
      slug: "layered",
      relation:
        "직접적인 비교 대상입니다. 두 구조의 차이는 '저장소 인터페이스가 어느 패키지에 있는가' 하나로 요약되며, 그 하나가 의존 방향을 뒤집습니다.",
    },
    {
      slug: "clean",
      relation:
        "Uncle Bob이 헥사고날을 포함한 여러 구조를 통합하려 만든 것입니다. 동심원과 의존성 규칙이라는 더 일반적인 형태로 같은 아이디어를 표현합니다.",
    },
    {
      slug: "onion",
      relation:
        "Palermo가 같은 시기에 독립적으로 제안한 구조입니다. '인터페이스는 안쪽 계층이 정의하고 바깥 계층이 구현한다'는 핵심이 같습니다. 어니언은 도메인 모델을 중심에 두는 쪽을 더 강조합니다.",
    },
    {
      slug: "ddd",
      relation:
        "포트 안쪽을 무엇으로 채울지에 대한 답입니다. 헥사고날이 경계를, DDD가 그 안의 모델링을 담당해 자주 함께 쓰입니다.",
    },
    {
      slug: "vertical-slice",
      relation:
        "정반대 방향의 제안입니다. 포트와 추상화를 미리 세우는 대신, 요청 단위로 코드를 모으고 추상화는 필요해질 때 만들자고 주장합니다.",
    },
  ],

  takeaways: [
    "핵심은 위/아래가 아니라 안/밖입니다. Cockburn 본인도 좌우 구분보다 '안과 밖의 비대칭'이 이 패턴의 주된 목적이라고 했습니다.",
    "포트는 '목적이 있는 대화'를 식별하는 인터페이스이고, 애플리케이션이 그것을 소유합니다. 인터페이스를 만들었느냐가 아니라 어느 쪽이 소유하느냐가 헥사고날을 가릅니다.",
    "실행 흐름은 안에서 바깥으로도 나가지만, 소스 코드 의존은 바깥에서 안쪽으로만 향합니다. 이 둘이 반대라는 점이 레이어드와 갈리는 유일한 지점입니다.",
    "가장 확실한 이득은 저장소 없이 유스케이스 전체를 실행·테스트할 수 있다는 것이고, 가장 확실한 비용은 도메인과 저장 모델 사이의 매핑 코드입니다.",
    "포트를 유스케이스마다 기계적으로 만들지 마세요. Cockburn은 포트를 보통 두세 개, 많아야 네 개로 봤고 '무엇이 포트인지는 상당 부분 취향의 문제'라고 했습니다.",
  ],

  quiz: [
    {
      question:
        "팀이 OrderRepository 인터페이스를 persistence 패키지에 두고, OrderService가 그것을 주입받아 쓰고 있습니다. 폴더는 adapter/application/domain으로 나눠져 있습니다. 이 코드는 헥사고날인가요?",
      options: [
        "그렇다. 인터페이스로 저장 기술이 추상화되어 있으므로 포트와 어댑터 구조다.",
        "아니다. 인터페이스를 코어가 소유하지 않으므로 의존 방향이 여전히 저장 기술 쪽을 향한다.",
        "그렇다. 폴더가 adapter/application/domain으로 나뉘어 있으면 정의상 헥사고날이다.",
        "판단할 수 없다. 어떤 DB를 쓰는지 알아야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "헥사고날을 가르는 기준은 인터페이스의 존재가 아니라 소유권입니다. 인터페이스가 persistence(바깥) 소속이면 코어가 바깥을 import하게 되고, 화살표는 레이어드와 똑같이 저장 기술을 향합니다. 같은 인터페이스를 application/port/out으로 옮기고 어댑터가 그것을 구현하게 하면 그때 방향이 뒤집힙니다. 폴더 이름은 아무것도 보장하지 않습니다. 확인 방법은 코어 패키지의 import 문을 전부 모아 보는 것이고, 거기에 adapter나 기술 라이브러리가 있으면 아직 아닙니다. 어떤 DB인지는 이 판단과 무관합니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "CreateOrderService가 SaveOrderPort.save(order)를 호출하고, JdbcOrderAdapter가 그 포트를 구현합니다. 이때 실행 흐름과 소스 코드 의존 방향은?",
      options: [
        "둘 다 코어 → 어댑터 방향이다.",
        "둘 다 어댑터 → 코어 방향이다.",
        "실행 흐름은 코어 → 어댑터, 소스 코드 의존은 어댑터 → 코어로 서로 반대다.",
        "실행 흐름은 어댑터 → 코어, 소스 코드 의존은 코어 → 어댑터로 서로 반대다.",
      ],
      answerIndex: 2,
      explanation:
        "실행 중에는 코어가 포트를 통해 어댑터의 코드를 호출하므로 흐름은 안에서 바깥으로 나갑니다. 하지만 소스 코드에서는 어댑터 파일이 application.port.out을 import하고, 코어 파일에는 어댑터 이름이 전혀 없습니다. 즉 의존은 바깥에서 안쪽입니다. 이 역전이 의존성 역전 원칙으로 이루어지며, Robert C. Martin은 클린 아키텍처 글에서 이것을 '겉보기 모순'이라 부르고 같은 방식으로 모든 경계를 넘는다고 설명했습니다. 이 구분을 놓치면 '코어가 DB를 호출하는데 왜 DB를 모른다고 하나'에서 막히게 됩니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "주문 서비스에 헥사고날을 적용했습니다. 도메인 Order와 JPA 엔티티를 분리하는 매핑 코드가 번거로워서, OrderJpaEntity를 그대로 도메인 모델로 쓰기로 했습니다. 이 타협의 실제 결과는?",
      options: [
        "문제없다. 포트 인터페이스가 그대로 있으므로 의존 방향은 유지된다.",
        "매핑만 사라질 뿐 모든 이점이 유지된다. 실무에서 권장되는 최적화다.",
        "저장 기술이 코어 안으로 들어오므로, '저장소를 바꿔도 코어가 안 바뀐다'는 보장이 사라진다. 얻는 이점과 남는 비용을 다시 저울질해야 한다.",
        "컴파일 에러가 발생해 적용할 수 없다.",
      ],
      answerIndex: 2,
      explanation:
        "포트가 Order를 주고받는데 그 Order에 @Entity와 @Column이 붙어 있다면, 코어 패키지가 jakarta.persistence를 import하게 됩니다. 저장 기술이 이미 안쪽에 있는 상태이고, 테이블 구조를 바꾸면 도메인 모델이 바뀝니다. 이 타협 자체가 항상 잘못된 것은 아닙니다. 작은 서비스에서는 매핑 비용이 교체 가능성의 가치보다 클 수 있습니다. 중요한 것은 그것이 타협이라는 사실을 알고 하는 것입니다. 타협해 놓고도 '우리는 헥사고날이라 DB를 바꿔도 안전하다'고 믿는 것이 가장 위험합니다. 참고로 컴파일은 정상적으로 됩니다. 그래서 더 눈에 띄지 않습니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
  ],

  sources: [
    {
      title: "Hexagonal architecture (the original 2005 article)",
      author: "Alistair Cockburn · HaT Technical Report 2005.02",
      url: "https://alistair.cockburn.us/hexagonal-architecture/",
      helpsWith: "포트와 어댑터로 사용자 인터페이스와 저장 기술을 분리하고 독립적으로 테스트하는 구조를 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "The Clean Architecture",
      author: "Robert C. Martin (Uncle Bob)",
      url: "https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html",
      helpsWith: "소스 코드의 의존 방향과 실행 흐름을 구분하고, 경계를 넘는 데이터와 인터페이스를 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "The Onion Architecture : part 1",
      author: "Jeffrey Palermo",
      url: "https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/",
      helpsWith: "어니언 아키텍처에서 도메인을 중심에 두고 인프라를 외부로 분리하는 이유를 다룹니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "What do you mean by 'Event-Driven'?",
      author: "Martin Fowler",
      url: "https://martinfowler.com/articles/201701-event-driven.html",
      helpsWith: "이벤트 알림, 상태 전달, 이벤트 소싱, CQRS의 차이를 정리합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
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
