import type { Architecture } from "../types";

export const clean: Architecture = {
  slug: "clean",
  title: "클린 아키텍처",
  englishTitle: "Clean Architecture",
  domain: "backend",
  category: "internal",
  difficulty: "core",
  concern: "code-structure",
  readingMinutes: 20,

  oneLiner:
    "동심원으로 그린 계층에서 소스 코드 의존이 항상 안쪽을 향하도록 고정하고, 안쪽 원은 바깥 원의 이름을 전혀 모르게 만드는 방식입니다.",
  solves:
    "업무 규칙이 프레임워크·UI·데이터베이스의 사정에 묶여서, 프레임워크를 올리면 업무 코드가 깨지고 DB를 바꾸면 규칙을 다시 써야 하는 상황을 해결합니다.",
  coreIdea:
    "안쪽의 업무 규칙은 바깥쪽의 웹 프레임워크나 데이터베이스를 몰라도 동작해야 합니다. 주문 저장이 필요하면 안쪽에서 저장 계약을 정의하고 바깥에서 구현합니다. 실행 중에는 안쪽에서 바깥 구현을 호출해도 코드의 의존 방향은 안쪽을 향합니다.",
  classificationNote:
    "클린 아키텍처는 하나의 애플리케이션 안에서 코드를 나누는 방식입니다. 배포 단위에 대한 선택(모놀리스/MSA)과는 다른 층위입니다. Martin 본인도 이 글을 '헥사고날, 어니언, DCI, BCE 같은 여러 구조를 하나의 실행 가능한 아이디어로 통합하려는 시도'라고 설명했습니다. 완전히 새로운 것이 아니라 공통점의 정리입니다.",
  combinesWith: [
    {
      slug: "ddd",
      note: "가장 안쪽 Entities를 DDD의 도메인 모델로 채우는 조합이 자연스럽습니다.",
    },
    {
      slug: "modular-monolith",
      note: "모듈을 먼저 나누고 각 모듈 안에서 의존성 규칙을 지키는 구성이 현실적입니다.",
    },
    {
      slug: "microservices",
      note: "각 서비스 내부 구조로 씁니다. 서비스 경계와 원의 경계는 다른 이야기입니다.",
    },
    {
      slug: "cqrs",
      note: "명령 측 유스케이스와 조회 측 유스케이스를 나누고, 조회는 원을 가로질러 더 단순하게 가는 타협도 흔합니다.",
    },
  ],

  why: {
    scenario:
      "3년 된 주문 서비스가 있습니다. 프레임워크 메이저 버전을 올려야 하는데, 업무 규칙이 들어 있는 클래스마다 프레임워크 어노테이션이 붙어 있습니다. 도메인 객체는 ORM 엔티티이고, 응답 DTO는 컨트롤러 어노테이션에 묶여 있습니다. 결과적으로 '프레임워크 업그레이드'가 '업무 규칙 재검증'이 됩니다. 아무도 그 PR을 리뷰하고 싶어 하지 않습니다.",
    badCode: {
      lang: "java",
      caption:
        "업무 규칙과 프레임워크·저장 기술이 한 클래스에 있습니다. 이 클래스는 스프링과 JPA 없이는 존재할 수 없습니다.",
      code: `@Entity                                   // 저장 기술
@Table(name = "orders")
public class Order {
    @Id @GeneratedValue
    private Long id;

    @OneToMany(cascade = ALL, fetch = LAZY)  // 저장 전략이 모델 모양을 결정
    private List<OrderLineEntity> lines;

    @Column(name = "total_amount")
    private Long totalAmount;

    // 업무 규칙이 저장 기술 한가운데 있다.
    public void confirm(PaymentGateway gateway) {   // 외부 시스템까지 끌어들임
        if (this.totalAmount > 10_000_000L) {
            throw new IllegalStateException("한도 초과");
        }
        gateway.charge(this.totalAmount);           // 도메인이 결제사를 안다
        this.status = "CONFIRMED";
    }
}

// 이 규칙을 테스트하려면: JPA 컨텍스트 + 결제 게이트웨이 스텁 + 스프링 컨텍스트.
// '1천만 원 초과는 거절' 한 줄을 확인하기 위해서.`,
    },
    painPoints: [
      {
        title: "프레임워크 수명이 업무 규칙의 수명을 결정합니다",
        detail:
          "업무 규칙은 10년이 가도 크게 바뀌지 않는데, 프레임워크는 3년마다 메이저가 올라갑니다. 규칙이 프레임워크에 묶여 있으면 짧은 쪽 수명에 맞춰 긴 쪽이 흔들립니다. Martin이 '프레임워크로부터 독립'을 첫 번째 특성으로 꼽은 이유입니다.",
      },
      {
        title: "가장 중요한 코드가 가장 테스트하기 어렵습니다",
        detail:
          "금액 한도, 재고 판정, 취소 가능 조건처럼 틀리면 돈이 걸린 규칙일수록 깊은 곳에 있고, 그 깊은 곳이 DB와 프레임워크에 묶여 있습니다. Martin은 'UI, 데이터베이스, 웹 서버, 기타 외부 요소 없이 업무 규칙을 테스트할 수 있어야 한다'고 했습니다.",
      },
      {
        title: "저장 기술의 모델이 업무 모델의 모양을 결정합니다",
        detail:
          "'이 필드는 지연 로딩이라 여기서 접근하면 안 된다', '이 연관은 양방향이라 둘 다 세팅해야 한다' 같은 제약이 업무 코드의 작성 방식을 지시합니다. 업무를 생각하면서 코드를 쓰는 게 아니라 ORM을 생각하면서 쓰게 됩니다.",
      },
      {
        title: "어디까지가 '우리 것'인지 경계가 없습니다",
        detail:
          "새 라이브러리를 도입할 때 그것이 어디까지 퍼질지 예측할 수 없습니다. Martin의 표현을 빌리면 '웹은 세부사항이고 데이터베이스도 세부사항'인데, 세부사항이 어디까지 퍼져 있는지 모르면 교체 비용을 계산할 수 없습니다.",
      },
    ],
    resolution:
      "클린 아키텍처는 규칙 하나로 답합니다. 소스 코드 의존은 오직 안쪽을 향한다. 안쪽 원은 바깥 원에 선언된 어떤 이름도 모르고, 바깥에서 생성된 데이터 형식도 쓰지 않습니다. 그러면 Entities는 프레임워크 없이 존재하고, Use Cases는 DB 없이 테스트되며, 프레임워크 교체는 가장 바깥 원에서 끝납니다. 대가는 경계를 넘을 때마다 필요한 데이터 변환과, 출력 포트 같은 추가 추상화입니다. Martin 본인은 '이 단순한 규칙을 지키는 것은 어렵지 않고 앞으로의 두통을 많이 덜어 준다'고 했지만, 실제 비용은 팀과 프로젝트에 따라 다릅니다.",
  },

  components: [
    {
      name: "Entities (엔티티)",
      role:
        "Martin의 정의로는 '전사적 업무 규칙(Enterprise wide business rules)'을 캡슐화합니다. 객체일 수도 있고 자료 구조와 함수의 묶음일 수도 있습니다. 외부에서 무언가 바뀔 때 가장 덜 바뀌는 부분입니다.",
      notResponsibleFor: [
        "자기 자신을 저장하는 방법",
        "어떤 유스케이스에서 쓰이는지",
        "프레임워크나 라이브러리의 존재",
      ],
      connects:
        "아무것도 의존하지 않습니다. 가장 안쪽 원입니다. Use Cases가 이것을 사용합니다.",
      inOms:
        "Order와 OrderLine. '주문 항목이 비어 있으면 주문이 아니다', '확정된 주문은 다시 확정할 수 없다'처럼 어떤 화면에서든 어떤 경로로 들어오든 참인 규칙이 여기 있습니다.",
    },
    {
      name: "Use Cases (유스케이스 / Application Business Rules)",
      role:
        "Martin의 정의로는 '애플리케이션 고유의 업무 규칙'을 담고, 시스템의 모든 유스케이스를 캡슐화·구현하며 엔티티로 데이터를 넣고 빼는 흐름을 조율합니다.",
      notResponsibleFor: [
        "HTTP 상태 코드, 화면 구성, SQL",
        "어떤 DB를 쓰는지",
        "결과를 어떤 형식으로 보여 줄지",
      ],
      connects:
        "Entities를 사용하고, 자신이 정의한 출력 포트(Output Port) 인터페이스를 호출합니다. 바깥 원인 Interface Adapters가 그 인터페이스를 구현합니다. Martin은 이 계층의 변경이 엔티티나 DB, UI, 프레임워크에 영향을 주지 않아야 한다고 했습니다.",
      inOms:
        "CreateOrderUseCase. 상품 조회 → 재고 확인 → Order 생성 → 저장 요청 → 결과 전달의 순서를 정합니다.",
    },
    {
      name: "Interface Adapters (인터페이스 어댑터)",
      role:
        "Martin의 표현으로 '데이터를 변환하는 어댑터의 집합'입니다. 유스케이스와 엔티티에 편한 형식과, DB나 웹 같은 외부 기관에 편한 형식 사이를 오가게 합니다. MVC의 Presenter, View, Controller가 이 원에 속합니다.",
      notResponsibleFor: ["업무 규칙 판단", "유스케이스의 절차 결정"],
      connects:
        "Use Cases의 입력 포트를 호출하고 출력 포트를 구현합니다. Martin은 '이 원보다 안쪽의 어떤 코드도 데이터베이스에 대해 전혀 알아서는 안 된다'고 명시했습니다.",
      inOms:
        "OrderController(요청을 Request Model로), OrderPresenter(결과를 View Model로), OrderGateway 구현(저장 포트를 SQL로).",
    },
    {
      name: "Frameworks and Drivers (프레임워크와 드라이버)",
      role:
        "가장 바깥 원입니다. 데이터베이스, 웹 프레임워크 같은 도구들이 여기 있고, Martin은 '이 계층에는 안쪽과 통신하는 글루 코드 말고는 별로 코드를 쓰지 않는다'고 했습니다.",
      notResponsibleFor: ["업무 규칙", "유스케이스 절차"],
      connects:
        "안쪽을 향해 의존합니다. Martin의 문장으로 '웹은 세부사항이고 데이터베이스도 세부사항'입니다.",
      inOms: "Spring Boot 설정, JDBC 드라이버, Express 앱 인스턴스, 커넥션 풀.",
    },
    {
      name: "Input Port / Output Port + Boundary 데이터",
      role:
        "원을 가로지르는 통로입니다. 유스케이스가 출력 포트 인터페이스를 정의하고 바깥의 Presenter가 그것을 구현합니다. 경계를 넘는 데이터는 Martin의 표현으로 '단순한 자료 구조' — 기본 구조체, 단순 DTO, 함수 인자, 해시맵 — 여야 합니다.",
      notResponsibleFor: ["변환 이상의 일"],
      connects:
        "Martin은 '엔티티나 데이터베이스 행을 그대로 넘기는 편법을 쓰지 말라'고 했고, 데이터는 '안쪽 원에 가장 편한 형태'여야 한다고 했습니다.",
      inOms:
        "CreateOrderRequestModel(입력), OrderResponseModel(출력), SaveOrderGateway(출력 포트).",
    },
  ],

  diagram: {
    runtimeHeading: "입력은 주문 규칙으로 모이고 결과는 저장과 화면 표시로 나뉩니다.",
    dependencyHeading: "저장 구현과 화면 변환기가 안쪽의 계약을 참조합니다.",
    cols: 3,
    rows: 4,
    nodes: [
      {
        icon: "web",
        id: "web",
        label: "Spring / Express",
        shortLabel: "웹 환경",
        sublabel: "Frameworks & Drivers",
        kind: "external",
        col: 0,
        row: 0,
        detail:
          "가장 바깥 원입니다. Martin은 여기에 '안쪽과 통신하는 글루 코드 말고는 별로 쓸 게 없다'고 했습니다. 웹은 세부사항입니다.",
      },
      {
        icon: "api",
        id: "controller",
        label: "Controller",
        shortLabel: "컨트롤러",
        sublabel: "Interface Adapters",
        kind: "inbound",
        col: 1,
        row: 0,
        detail:
          "HTTP 요청을 Request Model로 변환합니다. MVC의 Controller가 이 원에 속한다고 Martin이 명시했습니다. 업무 판단은 하지 않습니다.",
      },
      {
        icon: "port",
        id: "inport",
        label: "Input Boundary",
        shortLabel: "입력 경계",
        sublabel: "유스케이스 입력 포트",
        kind: "core",
        col: 2,
        row: 0,
        detail:
          "유스케이스가 바깥에 제공하는 인터페이스입니다. Controller는 이 인터페이스만 알고 구현 클래스는 모릅니다.",
      },
      {
        icon: "core",
        id: "usecase",
        label: "CreateOrderUseCase",
        shortLabel: "유스케이스",
        sublabel: "Use Cases",
        kind: "core",
        col: 2,
        row: 1,
        detail:
          "애플리케이션 고유의 업무 규칙입니다. 유스케이스의 절차를 조율하고 엔티티를 사용합니다. 이 계층의 변경이 엔티티·DB·UI·프레임워크에 영향을 주지 않아야 합니다.",
      },
      {
        icon: "order",
        id: "entity",
        label: "Order · OrderLine",
        shortLabel: "주문 모델",
        sublabel: "Entities",
        kind: "domain",
        col: 2,
        row: 2,
        detail:
          "전사적 업무 규칙입니다. 가장 안쪽이고 가장 덜 바뀝니다. 바깥에서 무언가 바뀌어도 이 원은 영향받지 않아야 합니다.",
      },
      {
        icon: "port",
        id: "outport",
        label: "Output Boundary",
        shortLabel: "출력 경계",
        sublabel: "출력 포트 (게이트웨이)",
        kind: "core",
        col: 2,
        row: 3,
        detail:
          "유스케이스가 '필요하다'고 선언한 것입니다. 저장, 알림 같은 요구를 인터페이스로 적어 둡니다. 소유자가 유스케이스 계층이라는 점이 의존 방향을 결정합니다.",
      },
      {
        icon: "repo",
        id: "gateway",
        label: "OrderGateway 구현",
        shortLabel: "저장 구현",
        sublabel: "Interface Adapters",
        kind: "outbound",
        col: 1,
        row: 3,
        detail:
          "출력 포트를 구현하고 도메인 ↔ 저장 모델을 변환합니다. Martin은 '이 원보다 안쪽의 어떤 코드도 데이터베이스를 알아서는 안 된다'고 했습니다.",
      },
      {
        icon: "output",
        id: "presenter",
        label: "Presenter",
        shortLabel: "표현 변환",
        sublabel: "Interface Adapters",
        kind: "outbound",
        col: 1,
        row: 1,
        detail:
          "유스케이스의 결과를 화면이나 응답에 맞는 View Model로 바꿉니다. 날짜 포맷, 통화 기호, 빈 값 표시 같은 '보여 주기'의 결정이 여기 있습니다. 유스케이스는 이런 것을 모릅니다.",
      },
      {
        icon: "db",
        id: "db",
        label: "PostgreSQL",
        shortLabel: "DB",
        sublabel: "Frameworks & Drivers",
        kind: "store",
        col: 0,
        row: 3,
        detail:
          "Martin의 표현 그대로 '데이터베이스는 세부사항'입니다. 가장 바깥 원에 있으며, 안쪽은 그 존재를 모릅니다.",
      },
    ],
    groups: [
      {
        shortLabel: "정책",
        label: "안쪽 원 (정책)",
        fromCol: 2,
        toCol: 2,
        fromRow: 0,
        toRow: 3,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "web", to: "controller", kind: "runtime", label: "HTTP" },
      { from: "controller", to: "inport", kind: "runtime", label: "Request Model" },
      { from: "inport", to: "usecase", kind: "runtime" },
      { from: "usecase", to: "entity", kind: "runtime", label: "규칙 적용" },
      { from: "usecase", to: "outport", kind: "runtime", label: "save 요청" },
      { from: "outport", to: "gateway", kind: "runtime" },
      { from: "gateway", to: "db", kind: "runtime", label: "SQL" },
      { from: "usecase", to: "presenter", kind: "runtime", label: "Response Model" },
    ],
    dependencyEdges: [
      { from: "web", to: "controller", kind: "dependency" },
      { from: "controller", to: "inport", kind: "dependency", label: "안쪽을 참조" },
      { from: "usecase", to: "inport", kind: "dependency", label: "구현" },
      { from: "usecase", to: "entity", kind: "dependency" },
      { from: "usecase", to: "outport", kind: "dependency", label: "소유" },
      { from: "gateway", to: "outport", kind: "dependency", label: "구현 (밖 → 안)" },
      { from: "presenter", to: "usecase", kind: "dependency", label: "출력 포트 구현" },
      { from: "gateway", to: "db", kind: "dependency" },
    ],
    runtimeNote:
      "요청은 바깥에서 들어와 Controller를 거쳐 유스케이스에 닿고, 유스케이스가 엔티티를 쓰고 게이트웨이로 저장한 뒤 Presenter를 통해 나갑니다. 제어 흐름 자체는 평범합니다.",
    dependencyNote:
      "Martin이 '의존성 규칙(The Dependency Rule)'이라 부른 것이 여기 보입니다. 모든 화살표가 안쪽을 향합니다. Gateway 구현과 Presenter가 바깥에 있으면서 안쪽의 포트를 구현하기 때문입니다. 그는 '제어 흐름은 컨트롤러에서 유스케이스를 거쳐 프레젠터로 가는데 소스 의존은 모두 안쪽을 향한다'는 점을 '겉보기 모순'이라 부르고, 의존성 역전 원칙으로 푼다고 설명했습니다. 같은 기법으로 모든 경계를 넘습니다.",
    altText:
      "네 겹의 원을 왼쪽에서 오른쪽으로 펼친 그림입니다. 가장 오른쪽 세로줄이 안쪽 원으로, 위에서부터 Input Boundary, 유스케이스, 엔티티, Output Boundary가 있습니다. 가운데 줄은 Interface Adapters로 Controller, Presenter, Gateway 구현이 있습니다. 가장 왼쪽은 Spring/Express와 PostgreSQL 같은 프레임워크와 드라이버입니다. 실행 흐름은 왼쪽에서 오른쪽으로 들어갔다 나오지만, 소스 코드 의존은 모두 왼쪽에서 오른쪽, 즉 바깥에서 안쪽을 향합니다.",
  },

  flow: [
    {
      action: "요청 모델 변환",
      trace: [["web", "controller"]],
      id: "c1",
      title: "요청 수신과 Request Model 변환",
      actor: "Controller (Interface Adapters)",
      what:
        "HTTP 본문을 읽어 유스케이스가 받을 Request Model로 바꿉니다. 프레임워크가 만든 객체를 그대로 안으로 넘기지 않습니다.",
      data:
        "HTTP JSON → CreateOrderRequestModel. Martin은 경계를 넘는 데이터가 '단순한 자료 구조'여야 하고 프레임워크가 만든 형식을 안쪽에서 쓰지 말라고 했습니다.",
      codeLocation: "adapter/controller/OrderController.java",
      failure:
        "형식 오류와 인코딩 문제. 여기서 끝나야 합니다. 프레임워크의 요청 객체가 유스케이스 시그니처에 등장하면 의존성 규칙이 깨집니다.",
      highlight: "controller",
    },
    {
      action: "입력 계약 호출",
      trace: [["controller", "inport"]],
      id: "c2",
      title: "입력 포트를 통해 유스케이스 진입",
      actor: "Controller → Input Boundary",
      what:
        "Controller가 입력 포트 인터페이스를 호출합니다. 구현 클래스의 이름은 Controller에 없습니다.",
      data: "CreateOrderRequestModel 하나.",
      codeLocation: "usecase/port/CreateOrderInputBoundary.java",
      failure:
        "Controller가 유스케이스 구현 클래스를 직접 참조하는 경우. 컴파일은 되지만 테스트에서 교체가 어려워지고 경계가 흐려집니다.",
      highlight: "inport",
    },
    {
      action: "주문 규칙 적용",
      trace: [["inport", "usecase"], ["usecase", "entity"]],
      id: "c3",
      title: "유스케이스가 엔티티로 규칙을 적용",
      actor: "Use Case → Entities",
      what:
        "상품 정보를 게이트웨이로 가져오고, 엔티티의 규칙으로 재고와 한도를 판정하고, Order를 만듭니다.",
      data:
        "Product, OrderLine, Order 모두 안쪽 원의 타입입니다. DB 행이나 JPA 엔티티는 여기까지 올라오지 않습니다.",
      codeLocation: "usecase/CreateOrderInteractor.java · entity/Order.java",
      failure:
        "유스케이스가 비대해지고 엔티티가 빈 껍데기가 되는 것. Martin의 구분으로 '전사적 규칙'은 엔티티에, '애플리케이션 고유 규칙'은 유스케이스에 있어야 합니다. 이 선을 못 그으면 레이어드의 거대 Service와 같아집니다.",
      highlight: "entity",
    },
    {
      action: "저장 계약 호출",
      trace: [["usecase", "outport"]],
      id: "c4",
      title: "출력 포트로 저장 요청",
      actor: "Use Case → Output Boundary",
      what:
        "유스케이스가 자신이 정의한 게이트웨이 인터페이스를 호출합니다. 어떤 DB인지는 모릅니다.",
      data: "Order 엔티티 → 게이트웨이. 게이트웨이 구현이 저장 모델로 변환합니다.",
      codeLocation: "usecase/port/SaveOrderGateway.java",
      failure:
        "게이트웨이 시그니처에 저장 기술의 타입이 들어오는 경우. Martin은 'RowStructure 같은 것이 안쪽으로 넘어가면 안 된다'고 명시했습니다.",
      highlight: "outport",
    },
    {
      action: "주문 저장",
      trace: [["outport", "gateway"], ["gateway", "db"]],
      id: "c5",
      title: "게이트웨이가 실제 저장",
      actor: "Interface Adapters → DB",
      what: "출력 포트 구현이 Order를 테이블 행으로 바꿔 저장합니다.",
      data: "Order → OrderRow → SQL.",
      codeLocation: "adapter/gateway/JdbcOrderGateway.java",
      failure:
        "커넥션 고갈, 제약 위반. 트랜잭션 경계를 어디에 둘지가 클린 아키텍처에서 가장 논쟁적인 지점입니다. 유스케이스에 두면 안쪽이 트랜잭션을 알게 되고, 바깥에 두면 유스케이스 단위 원자성을 바깥이 정하게 됩니다.",
      highlight: "gateway",
    },
    {
      action: "응답 모델 변환",
      trace: [["usecase", "presenter"]],
      id: "c6",
      title: "Presenter가 결과를 표현으로 변환",
      actor: "Use Case → Presenter",
      what:
        "유스케이스가 Response Model을 출력 포트로 넘기면, Presenter가 그것을 화면·응답에 맞는 View Model로 바꿉니다. 날짜 포맷과 통화 표기가 여기서 결정됩니다.",
      data: "OrderResponseModel → OrderViewModel → JSON.",
      codeLocation: "adapter/presenter/OrderJsonPresenter.java",
      failure:
        "Presenter 분리가 과하다고 느껴 유스케이스가 바로 반환값을 주도록 바꾸는 경우가 많습니다. 실용적인 타협이지만, 같은 유스케이스를 JSON과 CSV와 화면으로 다르게 표현해야 할 때 그 타협의 값을 치르게 됩니다.",
      highlight: "presenter",
    },
  ],

  directory: {
    tree: [
      { path: "src/main/java/com/example/oms", depth: 0, kind: "dir" },
      { path: "entity", depth: 1, kind: "dir", note: "가장 안쪽. 전사적 규칙" },
      { path: "Order.java", depth: 2, kind: "file" },
      { path: "OrderLine.java", depth: 2, kind: "file" },
      { path: "Product.java", depth: 2, kind: "file" },
      { path: "usecase", depth: 1, kind: "dir", note: "애플리케이션 고유 규칙" },
      { path: "CreateOrderInteractor.java", depth: 2, kind: "file" },
      { path: "port/CreateOrderInputBoundary.java", depth: 2, kind: "file" },
      { path: "port/CreateOrderOutputBoundary.java", depth: 2, kind: "file" },
      { path: "port/SaveOrderGateway.java", depth: 2, kind: "file" },
      { path: "model/CreateOrderRequestModel.java", depth: 2, kind: "file", note: "경계 데이터" },
      { path: "model/OrderResponseModel.java", depth: 2, kind: "file" },
      { path: "adapter", depth: 1, kind: "dir", note: "변환만 하는 원" },
      { path: "controller/OrderController.java", depth: 2, kind: "file" },
      { path: "presenter/OrderJsonPresenter.java", depth: 2, kind: "file" },
      { path: "gateway/JdbcOrderGateway.java", depth: 2, kind: "file" },
      { path: "gateway/OrderRow.java", depth: 2, kind: "file", note: "저장 모델" },
      { path: "framework", depth: 1, kind: "dir", note: "가장 바깥. 글루 코드" },
      { path: "SpringConfig.java", depth: 2, kind: "file" },
      { path: "DataSourceConfig.java", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "entity가 usecase보다 안쪽인 이유",
        detail:
          "Martin은 엔티티를 '전사적 업무 규칙'으로, 유스케이스를 '애플리케이션 고유의 업무 규칙'으로 구분했습니다. 같은 회사의 다른 애플리케이션에서도 참인 규칙은 엔티티에, 이 애플리케이션에서만 참인 절차는 유스케이스에 둡니다. 그는 유스케이스 변경이 엔티티에 영향을 주지 않기를 기대한다고 썼습니다.",
      },
      {
        title: "model 폴더가 usecase 안에 있는 이유",
        detail:
          "경계를 넘는 데이터 구조는 안쪽이 소유해야 합니다. Martin은 데이터가 '안쪽 원에 가장 편한 형태'여야 한다고 했고, 엔티티나 DB 행을 그대로 넘기지 말라고 명시했습니다. 이 모델들을 adapter 폴더에 두면 유스케이스가 바깥을 참조하게 됩니다.",
      },
      {
        title: "port 폴더가 usecase 안에 있는 이유",
        detail:
          "출력 포트의 소유자가 유스케이스라는 점이 의존 방향을 결정합니다. 헥사고날에서 포트를 application에 두는 것과 같은 이유이고, 두 구조가 공통점이 많다고 Martin이 직접 밝힌 부분이기도 합니다.",
      },
      {
        title: "네 개 폴더가 전부여야 하는가",
        detail:
          "아닙니다. Martin은 '원은 도식적이며 네 개만 있어야 한다는 규칙은 없다'고 썼습니다. 네 개보다 많을 수 있고, 바깥으로 갈수록 추상화 수준이 낮아진다는 점만 유지되면 됩니다. 중요한 건 개수가 아니라 '의존성 규칙은 언제나 적용된다'는 것입니다.",
      },
    ],
    alternatives:
      "도메인이 여러 개면 최상위를 order/, product/로 먼저 나누고 각각 안에 entity/usecase/adapter를 두는 편이 읽기 좋습니다. 또 Presenter와 출력 포트를 생략하고 유스케이스가 Response Model을 그냥 반환하게 하는 구성이 실무에서 훨씬 흔합니다. Martin의 원문 구조와는 다르지만, 출력이 JSON 한 가지뿐이라면 Presenter 분리가 비용만 늘립니다. 중요한 건 그게 타협임을 인식하는 것입니다.",
    caveat:
      "entity/usecase/adapter 폴더가 있다고 의존성 규칙이 지켜지는 게 아닙니다. 확인 방법은 하나입니다. entity와 usecase 폴더의 import 문을 전부 모아서 adapter·framework·기술 라이브러리가 하나라도 있는지 보세요. 하나라도 있으면 규칙은 깨진 것이고, 폴더 이름은 그 사실을 가립니다. Java는 ArchUnit의 layeredArchitecture() 규칙으로, JavaScript는 dependency-cruiser로 고정할 수 있습니다. 이 테스트 없이는 '우리는 클린 아키텍처입니다'라는 말에 근거가 없습니다.",
  },

  code: {
    intro:
      "헥사고날 예제와 같은 업무를 클린 아키텍처로 구현합니다. 두 구조는 매우 닮아 있고 — Martin 본인이 헥사고날을 통합 대상으로 명시했습니다 — 눈에 띄는 차이는 출력 측에 Presenter와 출력 포트가 명시적으로 등장한다는 점입니다. 그 차이가 실제로 무엇을 사게 해 주는지를 코드로 확인해 보세요.",

    howToRun:
      "Java는 framework/SpringConfig가 Controller → Interactor → Gateway/Presenter를 연결합니다. 핵심은 entity와 usecase 패키지를 별도 모듈로 분리하면 스프링 의존성 없이도 컴파일된다는 점이고, 그게 이 구조의 주장을 검증하는 가장 확실한 방법입니다. JavaScript는 main.js에서 같은 순서로 조립한 뒤 node main.js로 실행합니다. 두 예제 모두 메모리 게이트웨이를 기본으로 씁니다.",
    omitted: [
      "인증·인가 — Interface Adapters 원에서 처리합니다",
      "동시성 제어 — 재고 확인과 차감 사이의 경쟁 상태",
      "트랜잭션 경계 — 클린 아키텍처에서 가장 논쟁적인 부분이며 예제에서는 다루지 않았습니다",
      "출력 포트를 통한 에러 표현 (예제는 예외를 사용했습니다)",
      "엔티티 ↔ 저장 모델 매핑의 복잡한 경우",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상 (jakarta.* 네임스페이스 기준). 안쪽 두 원에는 스프링 의존이 없습니다.",
        files: [
      {
        path: "entity/Order.java",
        treePaths: ["entity/Order.java", "entity/Product.java"],
        lang: "java",
        does: "전사적 업무 규칙을 담습니다. 가장 안쪽 원입니다.",
        connects:
          "아무것도 의존하지 않습니다. 유스케이스가 이 타입을 사용합니다.",
        principle:
          "import 문을 보세요. java.time, java.util, java.util.UUID뿐입니다. 스프링도 JPA도 없습니다. 이 클래스는 빌드 도구만 있으면 컴파일되고, 테스트는 new Order(...)로 끝납니다. Martin이 말한 '프레임워크로부터 독립'과 '테스트 가능'이 코드 수준에서 어떤 모습인지가 여기 있습니다.",
        production:
          "실무에서는 이 클래스를 JPA 엔티티로도 쓰고 싶은 유혹이 큽니다. 그러면 매핑이 사라지는 대신 jakarta.persistence가 가장 안쪽 원으로 들어옵니다. 그 순간 이 문단에서 말한 보장이 전부 사라지므로, 적어도 '우리는 이걸 포기했다'는 사실은 팀이 알고 있어야 합니다.",
        highlightLines: [4, 5, 6],
        highlightNote:
          "가장 안쪽 원의 import 목록입니다. JDK 표준뿐이고 프레임워크가 없습니다.",
        code: `package com.example.oms.entity;

// 가장 안쪽 원. import가 JDK 표준뿐이다.
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record Order(
        String id,
        String mallId,
        String customerId,
        List<OrderLine> lines,
        long totalAmount,
        OrderStatus status,
        Instant createdAt
) {
    /** 어떤 애플리케이션에서 쓰든 참인 규칙 = 전사적 업무 규칙. */
    public Order {
        if (lines == null || lines.isEmpty()) {
            throw new IllegalArgumentException("주문 항목이 비어 있습니다.");
        }
        if (totalAmount < 0) {
            throw new IllegalArgumentException("주문 금액은 음수일 수 없습니다.");
        }
    }

    public static Order create(String mallId, String customerId,
                               List<OrderLine> lines, long totalAmount) {
        return new Order(UUID.randomUUID().toString(), mallId, customerId,
                List.copyOf(lines), totalAmount, OrderStatus.PENDING, Instant.now());
    }

    public Order confirm() {
        if (status != OrderStatus.PENDING) {
            throw new IllegalStateException("PENDING 상태에서만 확정할 수 있습니다.");
        }
        return new Order(id, mallId, customerId, lines, totalAmount,
                OrderStatus.CONFIRMED, createdAt);
    }
}

// ── entity/Product.java ────────────────────────────────
package com.example.oms.entity;

public record Product(String id, long price, int stock) {
    /** 재고 판정은 상품의 규칙이다. 유스케이스가 아니라 엔티티가 안다. */
    public boolean hasStockFor(int quantity) {
        return quantity > 0 && stock >= quantity;
    }
}`,
      },
      {
        path: "usecase/port/*.java (경계 인터페이스)",
        treePaths: [
          "usecase/port/CreateOrderInputBoundary.java",
          "usecase/port/CreateOrderOutputBoundary.java",
          "usecase/port/SaveOrderGateway.java",
          "usecase/model/CreateOrderRequestModel.java",
        ],
        lang: "java",
        does:
          "원을 가로지르는 통로를 선언합니다. 입력 경계, 출력 경계(Presenter용), 게이트웨이(저장용)입니다.",
        connects:
          "입력 경계는 Controller가 호출하고 Interactor가 구현합니다. 출력 경계와 게이트웨이는 Interactor가 호출하고 adapter의 클래스들이 구현합니다.",
        principle:
          "세 인터페이스 모두 usecase 패키지 소속입니다. 그래서 이것을 구현하는 adapter 쪽 클래스들이 안쪽을 참조하게 되고, 모든 화살표가 안으로 향합니다. Martin이 말한 '의존성 역전 원칙으로 겉보기 모순을 해결한다'가 이 세 파일입니다.",
        production:
          "OutputBoundary를 두는 비용이 실제로 얼마인지 보세요. 출력이 JSON 하나뿐이라면 Interactor가 OrderResponseModel을 그냥 return해도 됩니다. 이 분리가 값을 하는 때는 같은 유스케이스를 JSON·CSV·웹소켓 푸시로 각각 표현해야 할 때, 그리고 에러 표현을 표현 계층이 정해야 할 때입니다.",
        highlightLines: [7, 8, 20, 21],
        highlightNote:
          "결과를 반환값이 아니라 출력 경계로 내보내는 선언입니다. 유스케이스가 표현 방식을 모르게 됩니다.",
        code: `// ── usecase/port/CreateOrderInputBoundary.java ────────
package com.example.oms.usecase.port;

import com.example.oms.usecase.model.CreateOrderRequestModel;

public interface CreateOrderInputBoundary {
    // 반환값이 void인 이유: 결과는 OutputBoundary로 나간다.
    void execute(CreateOrderRequestModel request);
}

// ── usecase/port/CreateOrderOutputBoundary.java ───────
package com.example.oms.usecase.port;

import com.example.oms.usecase.model.OrderResponseModel;

/**
 * 유스케이스가 '결과를 이렇게 돌려주겠다'고 선언한다.
 * 구현은 바깥의 Presenter가 한다. 소유자가 안쪽이므로 화살표가 뒤집힌다.
 */
public interface CreateOrderOutputBoundary {
    void present(OrderResponseModel response);
    void presentOutOfStock(String productId, int requested, int available);
}

// ── usecase/port/SaveOrderGateway.java ────────────────
package com.example.oms.usecase.port;

import com.example.oms.entity.Order;
import com.example.oms.entity.Product;
import java.util.Optional;

public interface SaveOrderGateway {
    void save(Order order);
    Optional<Product> findProduct(String productId);
    void decreaseStock(String productId, int quantity);
}

// ── usecase/model/CreateOrderRequestModel.java ────────
package com.example.oms.usecase.model;

import java.util.List;

// Martin: 경계를 넘는 데이터는 '단순한 자료 구조'여야 한다.
public record CreateOrderRequestModel(
        String mallId, String customerId, List<Line> lines) {
    public record Line(String productId, int quantity) {}
}`,
      },
      {
        path: "usecase/CreateOrderInteractor.java",
        lang: "java",
        does:
          "애플리케이션 고유의 업무 규칙입니다. 유스케이스 절차를 조율하고 엔티티로 데이터를 넣고 뺍니다.",
        connects:
          "입력 경계를 구현하고, 게이트웨이와 출력 경계를 생성자로 받습니다. 구현 클래스의 이름은 하나도 등장하지 않습니다.",
        principle:
          "이 클래스에는 스프링 어노테이션이 없습니다. 조립은 framework/SpringConfig가 합니다. 그래서 entity와 usecase 패키지를 별도 Gradle 모듈로 떼어 내면 스프링 의존성 없이 컴파일됩니다. 그게 '프레임워크로부터 독립'의 검증 방법이고, 모듈을 나누지 않으면 말로만 남습니다.",
        production:
          "트랜잭션이 보이지 않는 게 이 구조의 미해결 지점입니다. @Transactional을 여기 붙이면 안쪽 원이 스프링을 알게 되고, Controller에 붙이면 표현 계층이 원자성 경계를 정하게 되며, 게이트웨이에 붙이면 유스케이스 전체를 감쌀 수 없습니다. 많은 팀이 '@Transactional 정도는 허용'으로 타협하는데, 어느 쪽이든 선택이고 공짜 답은 없습니다.",
        highlightLines: [4, 5, 6, 7, 8],
        highlightNote:
          "import가 entity와 usecase 안쪽뿐이라는 점입니다. 의존성 규칙이 지켜졌는지는 이 목록으로 확인합니다.",
        code: `package com.example.oms.usecase;

// import가 entity와 usecase 안쪽뿐이다. 스프링도 adapter도 없다.
import com.example.oms.entity.Order;
import com.example.oms.entity.OrderLine;
import com.example.oms.entity.Product;
import com.example.oms.usecase.model.*;
import com.example.oms.usecase.port.*;

import java.util.ArrayList;
import java.util.List;

public class CreateOrderInteractor implements CreateOrderInputBoundary {
    private static final long MAX_ORDER_AMOUNT = 10_000_000L;

    private final SaveOrderGateway gateway;
    private final CreateOrderOutputBoundary presenter;

    public CreateOrderInteractor(SaveOrderGateway gateway,
                                 CreateOrderOutputBoundary presenter) {
        this.gateway = gateway;
        this.presenter = presenter;
    }

    @Override
    public void execute(CreateOrderRequestModel request) {
        List<OrderLine> lines = new ArrayList<>();
        long total = 0;

        for (CreateOrderRequestModel.Line requested : request.lines()) {
            Product product = gateway.findProduct(requested.productId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "존재하지 않는 상품: " + requested.productId()));

            // 재고 판정 자체는 엔티티의 규칙이다. 유스케이스는 그 결과를 쓴다.
            if (!product.hasStockFor(requested.quantity())) {
                presenter.presentOutOfStock(product.id(), requested.quantity(),
                        product.stock());
                return;
            }

            lines.add(new OrderLine(product.id(), requested.quantity(), product.price()));
            total += product.price() * requested.quantity();
        }

        // 금액 한도는 '이 애플리케이션의' 규칙이므로 유스케이스에 둔다.
        if (total > MAX_ORDER_AMOUNT) {
            throw new IllegalStateException("주문 한도 초과: " + total);
        }

        Order order = Order.create(request.mallId(), request.customerId(), lines, total);
        gateway.save(order);
        for (OrderLine line : lines) {
            gateway.decreaseStock(line.productId(), line.quantity());
        }

        // 결과를 '반환'하지 않고 출력 경계로 '내보낸다'.
        presenter.present(new OrderResponseModel(
                order.id(), order.status().name(), order.totalAmount()));
    }
}`,
      },
      {
        path: "adapter/presenter/OrderJsonPresenter.java + adapter/controller/OrderController.java",
        treePaths: ["adapter/presenter/OrderJsonPresenter.java", "adapter/controller/OrderController.java"],
        lang: "java",
        does:
          "유스케이스의 결과를 HTTP 응답으로 바꾸고(Presenter), HTTP 요청을 Request Model로 바꿉니다(Controller).",
        connects:
          "Presenter가 CreateOrderOutputBoundary를 구현하고, Controller가 CreateOrderInputBoundary를 호출합니다. 둘 다 바깥에서 안쪽을 참조합니다.",
        principle:
          "Presenter가 '보여 주기'의 결정을 전부 가져갑니다. 재고 부족을 409로 할지 422로 할지, 금액에 콤마를 넣을지, 에러 코드를 뭐라 부를지. 유스케이스는 이 중 아무것도 모릅니다. 같은 Interactor에 CSV Presenter를 꽂으면 그대로 CSV가 나옵니다. 그게 이 분리가 사 주는 것입니다.",
        production:
          "요청 하나당 Presenter 인스턴스가 하나 필요합니다(상태를 담으므로). 스프링에서는 요청 스코프 빈이나 Interactor를 요청마다 만드는 방식으로 처리하는데, 둘 다 번거롭습니다. 이 번거로움 때문에 많은 팀이 Presenter를 버리고 Interactor가 값을 반환하게 바꿉니다. 출력이 한 가지뿐이라면 합리적인 선택입니다.",
        highlightLines: [15, 16, 17, 21, 22, 23],
        highlightNote:
          "HTTP 상태 코드와 필드 이름 같은 표현 결정이 전부 유스케이스 바깥에 모여 있는 부분입니다.",
        code: `// ── adapter/presenter/OrderJsonPresenter.java ─────────
package com.example.oms.adapter.presenter;

import com.example.oms.usecase.model.OrderResponseModel;
import com.example.oms.usecase.port.CreateOrderOutputBoundary;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

public class OrderJsonPresenter implements CreateOrderOutputBoundary {
    // '어떻게 보여 줄지'의 모든 결정이 이 클래스 안에 있다.
    // HTTP 상태 코드, 필드 이름, 에러 코드 전부 유스케이스 바깥의 일이다.
    private ResponseEntity<?> result;

    @Override
    public void present(OrderResponseModel response) {
        result = ResponseEntity.status(HttpStatus.CREATED).body(new OrderJson(
                response.orderId(), response.status(), response.totalAmount()));
    }

    @Override
    public void presentOutOfStock(String productId, int requested, int available) {
        result = ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorJson(
                "OUT_OF_STOCK",
                productId + " 재고 부족 (요청 " + requested + ", 보유 " + available + ")"));
    }

    public ResponseEntity<?> result() { return result; }

    record OrderJson(String orderId, String status, long totalAmount) {}
    record ErrorJson(String code, String message) {}
}

// ── adapter/controller/OrderController.java ───────────
package com.example.oms.adapter.controller;

import com.example.oms.adapter.presenter.OrderJsonPresenter;
import com.example.oms.usecase.CreateOrderInteractor;
import com.example.oms.usecase.model.CreateOrderRequestModel;
import com.example.oms.usecase.port.SaveOrderGateway;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
public class OrderController {
    private final SaveOrderGateway gateway;

    public OrderController(SaveOrderGateway gateway) {
        this.gateway = gateway;
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CreateOrderWebRequest body) {
        // Presenter는 요청마다 상태를 담으므로 요청 단위로 만든다.
        OrderJsonPresenter presenter = new OrderJsonPresenter();
        var interactor = new CreateOrderInteractor(gateway, presenter);

        // 프레임워크의 요청 객체는 여기서 끝난다. 안쪽으로 넘어가지 않는다.
        interactor.execute(new CreateOrderRequestModel(
                body.mallId(), body.customerId(),
                body.lines().stream()
                        .map(l -> new CreateOrderRequestModel.Line(
                                l.productId(), l.quantity()))
                        .toList()));

        return presenter.result();
    }

    public record CreateOrderWebRequest(String mallId, String customerId,
                                        List<LineBody> lines) {
        public record LineBody(String productId, int quantity) {}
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
        path: "entity/order.js",
        lang: "javascript",
        does: "가장 안쪽 원입니다. 주문의 불변 조건과 상품의 재고 판정 규칙을 담습니다.",
        connects: "아무것도 require하지 않습니다. 유스케이스가 이 함수들을 사용합니다.",
        principle:
          "require 문이 node:crypto 하나뿐이라는 점이 핵심입니다. express도 pg도 없습니다. 이 파일만 복사해 다른 프로젝트에 넣어도 돌아갑니다. Java 예제의 entity/Order.java와 정확히 같은 성질입니다.",
        production:
          "JavaScript에는 record의 불변성 보장이 없으므로 Object.freeze를 쓰거나 규율로 지켜야 합니다. 또 타입이 없으므로 '이 객체가 정말 Order인가'를 런타임에 확인할 방법이 약합니다. 여기가 TypeScript를 쓸 가장 큰 이유 중 하나입니다.",
        highlightLines: [4],
        highlightNote:
          "가장 안쪽 파일이 가져오는 것은 Node 표준 모듈 하나뿐입니다.",
        code: `'use strict';

// 가장 안쪽 원. 프레임워크도 저장 기술도 모른다.
const { randomUUID } = require('node:crypto');

const OrderStatus = Object.freeze({
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
});

/** 어떤 애플리케이션에서 쓰든 참인 규칙 = 전사적 업무 규칙. */
function createOrder({ mallId, customerId, lines, totalAmount }) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new TypeError('주문 항목이 비어 있습니다.');
  }
  if (totalAmount < 0) {
    throw new RangeError('주문 금액은 음수일 수 없습니다.');
  }

  return Object.freeze({
    id: randomUUID(),
    mallId,
    customerId,
    lines: Object.freeze(lines.map((l) => Object.freeze({ ...l }))),
    totalAmount,
    status: OrderStatus.PENDING,
    createdAt: new Date().toISOString(),
  });
}

function confirm(order) {
  if (order.status !== OrderStatus.PENDING) {
    throw new Error('PENDING 상태에서만 확정할 수 있습니다.');
  }
  return Object.freeze({ ...order, status: OrderStatus.CONFIRMED });
}

/** 재고 판정은 상품의 규칙이다. */
function hasStockFor(product, quantity) {
  return quantity > 0 && product.stock >= quantity;
}

module.exports = { OrderStatus, createOrder, confirm, hasStockFor };`,
      },
      {
        path: "usecase/createOrderInteractor.js",
        lang: "javascript",
        does: "Java의 CreateOrderInteractor와 같은 절차를 같은 순서로 수행합니다.",
        connects:
          "게이트웨이와 Presenter를 인자로 받습니다. 결과를 반환하지 않고 presenter로 내보냅니다.",
        principle:
          "require가 entity와 같은 안쪽의 것뿐입니다. 출력도 반환이 아니라 presenter 호출입니다. 이렇게 하면 '성공은 201, 재고 부족은 409'라는 결정이 유스케이스 바깥으로 완전히 빠집니다.",
        production:
          "JavaScript에서는 결과를 그냥 반환하는 게 훨씬 자연스럽고, async/await과도 잘 맞습니다. Presenter 패턴을 끝까지 고수하면 제어 흐름을 읽기 어려워집니다. 출력 형식이 하나뿐이라면 반환 방식으로 가고, '이건 클린 아키텍처 원문과 다른 타협'이라고 팀이 알고 있으면 충분합니다.",
        highlightLines: [3, 4],
        highlightNote:
          "안쪽만 가져옵니다. express도 pg도 이 파일에 없습니다.",
        code: `'use strict';

// 안쪽만 가져온다. express도 pg도 여기 없다.
const { createOrder: newOrder, hasStockFor } = require('../entity/order');

const MAX_ORDER_AMOUNT = 10000000;

/**
 * 애플리케이션 고유의 업무 규칙.
 * 결과를 return하지 않고 presenter(출력 경계)로 내보낸다.
 */
function createOrderInteractor({ gateway, presenter }) {
  async function execute(request) {
    const lines = [];
    let total = 0;

    for (const requested of request.lines) {
      const product = await gateway.findProduct(requested.productId);
      if (!product) {
        return presenter.presentNotFound(requested.productId);
      }

      if (!hasStockFor(product, requested.quantity)) {
        return presenter.presentOutOfStock(
          product.id, requested.quantity, product.stock
        );
      }

      lines.push({
        productId: product.id,
        quantity: requested.quantity,
        unitPrice: product.price,
      });
      total += product.price * requested.quantity;
    }

    if (total > MAX_ORDER_AMOUNT) {
      return presenter.presentLimitExceeded(total, MAX_ORDER_AMOUNT);
    }

    const order = newOrder({
      mallId: request.mallId,
      customerId: request.customerId,
      lines,
      totalAmount: total,
    });

    await gateway.save(order);
    for (const line of lines) {
      await gateway.decreaseStock(line.productId, line.quantity);
    }

    presenter.present({
      orderId: order.id,
      status: order.status,
      totalAmount: order.totalAmount,
    });
  }

  return { execute };
}

module.exports = { createOrderInteractor };`,
      },
      {
        path: "adapter/jsonPresenter.js + adapter/orderController.js",
        lang: "javascript",
        does:
          "결과를 HTTP 응답으로 바꾸고, 요청을 Request Model로 바꿉니다. 같은 Interactor에 다른 Presenter를 꽂으면 출력 형식이 바뀝니다.",
        connects:
          "Presenter가 출력 경계의 계약을 구현하고, Controller가 Interactor를 만들어 실행합니다.",
        principle:
          "파일 아래쪽의 createCsvPresenter를 보세요. 유스케이스 코드를 한 줄도 건드리지 않고 출력이 CSV가 됩니다. 이것이 Presenter 분리가 사 주는 것이고, 출력이 한 가지뿐이라면 사지 않아도 되는 것이기도 합니다.",
        production:
          "Express에서는 res 객체를 Presenter에 넘기는 게 가장 간단하지만, 그러면 Presenter가 Express에 묶입니다. 테스트에서 가짜 res를 만들어야 하죠. 대안은 Presenter가 { status, body } 객체를 만들고 Controller가 그것을 res에 적용하는 것입니다. 아래 예제는 후자입니다.",
        highlightLines: [9, 10, 45, 46, 47],
        highlightNote:
          "같은 Interactor에 다른 Presenter를 끼우면 유스케이스를 한 줄도 고치지 않고 출력이 바뀝니다.",
        code: `// ── adapter/jsonPresenter.js ──────────────────────────
'use strict';

/** 출력 경계의 구현. '어떻게 보여 줄지'의 모든 결정이 여기 있다. */
function createJsonPresenter() {
  let result = null;

  return {
    present(response) {
      result = { status: 201, body: {
        orderId: response.orderId,
        status: response.status,
        totalAmount: response.totalAmount,
      }};
    },
    presentOutOfStock(productId, requested, available) {
      result = { status: 409, body: {
        code: 'OUT_OF_STOCK',
        message: productId + ' 재고 부족 (요청 ' + requested +
                 ', 보유 ' + available + ')',
      }};
    },
    presentNotFound(productId) {
      result = { status: 404, body: {
        code: 'PRODUCT_NOT_FOUND', message: productId,
      }};
    },
    presentLimitExceeded(total, max) {
      result = { status: 409, body: {
        code: 'LIMIT_EXCEEDED',
        message: '한도 ' + max + ' 초과: ' + total,
      }};
    },
    result: () => result,
  };
}

/**
 * 같은 Interactor, 다른 Presenter.
 * 유스케이스 코드를 한 줄도 바꾸지 않고 출력이 CSV가 된다.
 */
function createCsvPresenter() {
  let result = null;
  return {
    present(r) {
      result = { status: 201, contentType: 'text/csv',
                 body: 'orderId,status,total\\n' +
                       [r.orderId, r.status, r.totalAmount].join(',') };
    },
    presentOutOfStock(id) {
      result = { status: 409, contentType: 'text/csv',
                 body: 'error,productId\\nOUT_OF_STOCK,' + id };
    },
    presentNotFound(id) {
      result = { status: 404, contentType: 'text/csv',
                 body: 'error,productId\\nNOT_FOUND,' + id };
    },
    presentLimitExceeded(total) {
      result = { status: 409, contentType: 'text/csv',
                 body: 'error,total\\nLIMIT_EXCEEDED,' + total };
    },
    result: () => result,
  };
}

// ── adapter/orderController.js ────────────────────────
'use strict';
const express = require('express');
const { createOrderInteractor } = require('../usecase/createOrderInteractor');

function createOrderController(gateway) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      // 요청마다 Presenter를 새로 만든다. 상태를 담기 때문이다.
      const presenter = createJsonPresenter();
      const interactor = createOrderInteractor({ gateway, presenter });

      // 프레임워크의 req는 여기서 끝난다. 안쪽으로 넘어가지 않는다.
      await interactor.execute({
        mallId: req.body?.mallId,
        customerId: req.body?.customerId,
        lines: (req.body?.lines ?? []).map((l) => ({
          productId: l.productId,
          quantity: Number(l.quantity),
        })),
      });

      const { status, body } = presenter.result();
      res.status(status).json(body);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createJsonPresenter, createCsvPresenter, createOrderController };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "framework-upgrade",
      label: "프레임워크 업그레이드",
      trigger:
        "웹 프레임워크를 메이저 버전으로 올려야 합니다. 어노테이션과 설정 방식이 바뀝니다.",
      before:
        "entity와 usecase 패키지에는 프레임워크 의존이 없고, adapter와 framework 패키지만 프레임워크를 씁니다.",
      impactPoint:
        "프레임워크의 설정과 HTTP 요청·응답에 직접 의존하는 두 바깥 계층부터 점검합니다.",
      touched: [
        {
          path: "framework/SpringConfig.java",
          why: "설정 API가 바뀌었다면 여기를 고칩니다.",
        },
        {
          path: "adapter/controller/OrderController.java",
          why: "어노테이션이나 요청 처리 방식이 바뀌면 여기를 고칩니다.",
        },
        {
          path: "adapter/presenter/OrderJsonPresenter.java",
          why: "ResponseEntity 같은 프레임워크 타입을 쓰고 있다면 영향을 받습니다.",
        },
      ],
      untouched: [
        {
          path: "entity/** 전체",
          why: "프레임워크 타입이 import되어 있지 않습니다. 컴파일러가 보장합니다.",
        },
        {
          path: "usecase/** 전체",
          why: "같은 이유입니다. 유스케이스를 별도 모듈로 분리해 두었다면 그 모듈은 빌드 대상에서 아예 영향이 없습니다.",
        },
      ],
      caveat:
        "실제 업그레이드가 이렇게 깔끔한 경우는 드뭅니다. ① 많은 팀이 유스케이스에 @Transactional을 붙이는 타협을 합니다. 그러면 트랜잭션 API가 바뀔 때 안쪽 원도 바뀝니다. ② 엔티티를 ORM 엔티티로 겸용하고 있다면 ORM 메이저 업그레이드는 가장 안쪽 원을 건드립니다. ③ 직렬화 라이브러리가 바뀌면 경계 데이터 모델의 어노테이션이 영향을 받는데, 그 모델은 usecase 패키지 소속입니다. 즉 '안쪽은 절대 안 바뀐다'가 아니라 '타협한 만큼만 바뀐다'가 정확한 표현입니다. 그리고 얼마나 타협했는지는 ArchUnit 테스트가 있어야 알 수 있습니다.",
      condition:
        "entity와 usecase를 별도 빌드 모듈로 분리하고, 그 모듈의 의존성 목록에 프레임워크가 없어야 합니다. 같은 모듈 안에서 패키지만 나눈 상태라면 '안 쓰고 있다'를 사람이 확인해야 하고, 그 확인은 시간이 지나면 틀립니다.",
      versus:
        "레이어드에서는 Service 계층에 프레임워크 어노테이션이 있는 것이 자연스럽게 받아들여지므로, 업그레이드 영향이 업무 코드까지 번집니다. 헥사고날과는 거의 차이가 없습니다. 두 구조 모두 '안쪽은 바깥을 모른다'를 핵심으로 삼기 때문이고, Martin 본인이 헥사고날을 통합 대상으로 명시한 이유이기도 합니다.",
    },
    {
      id: "output-format",
      label: "기기별 응답",
      trigger:
        "웹과 모바일이 서로 다른 응답 데이터를 원합니다. 모바일은 필드가 더 적고, 웹은 상품 썸네일까지 필요합니다.",
      before: "OrderJsonPresenter가 모든 기기에 같은 JSON을 보냅니다. 상품 식별자로 기존 이미지 주소를 만들 수 있다고 가정합니다.",
      impactPoint: "웹에서는 썸네일 주소를 만들고 모바일에서는 필요한 필드만 보냅니다. 두 표현에 필요한 원본 데이터는 같습니다.",
      touched: [
        {
          path: "adapter/presenter/OrderJsonPresenter.java",
          why: "웹 응답에 기존 상품 식별자로 만든 썸네일 주소를 포함합니다.",
        },
        {
          path: "adapter/presenter/MobileOrderPresenter.java (신규)",
          why: "모바일용 View Model을 만듭니다.",
        },
        {
          path: "adapter/controller/OrderController.java",
          why: "어느 Presenter를 꽂을지 결정합니다(헤더나 경로로 분기).",
        },
      ],
      untouched: [
        {
          path: "usecase/CreateOrderInteractor.java",
          why: "'주문을 만든다'는 절차는 클라이언트가 누구든 같기 때문입니다.",
        },
        { path: "entity/**", why: "주문 자체가 달라지지 않았습니다." },
      ],
      caveat:
        "모바일이 '필드를 덜 받는' 수준이면 Presenter 분리로 충분합니다. 하지만 요구가 '주문 목록을 상품 정보와 함께 한 번에 달라'처럼 데이터 수집 범위 자체가 달라지는 것이라면, Presenter로는 풀 수 없습니다. 유스케이스가 모으는 데이터가 달라져야 하므로 유스케이스가 바뀌거나 새 유스케이스가 생깁니다. 그 시점이 BFF를 검토할 시점이기도 합니다. 클라이언트별 차이가 '표현'인지 '필요한 데이터'인지 구분하는 것이 핵심입니다.",
      condition:
        "유스케이스가 모으는 데이터가 클라이언트별 요구의 상위 집합일 때만 Presenter 분리로 끝납니다. 즉 '덜 보여 주기'는 되고 '더 가져오기'는 안 됩니다.",
      versus:
        "Presenter 없이 Interactor가 값을 반환하는 타협을 했다면, 이 변경에서 그 타협의 값을 치릅니다. Controller 안에 if (isMobile) 분기가 생기고, 표현 로직이 Controller로 모입니다. 동작은 하지만 '같은 유스케이스, 다른 표현'이라는 구조는 사라집니다.",
    },
  ],

  pros: [
    {
      claim: "업무 규칙의 수명이 프레임워크 수명에서 분리됩니다",
      because:
        "entity와 usecase에 프레임워크 import가 없으면 프레임워크 교체가 바깥 두 원에서 끝납니다. 업무 규칙은 10년 가고 프레임워크는 3년마다 바뀌는데, 둘을 묶어 두면 긴 쪽이 짧은 쪽에 끌려다닙니다. Martin이 '프레임워크로부터 독립'을 첫 번째 특성으로 꼽은 이유입니다.",
      unless:
        "@Transactional 하나라도 유스케이스에 붙어 있으면 그만큼 묶입니다. 그리고 그 타협은 거의 모든 실무 코드에 있습니다. 중요한 건 얼마나 타협했는지를 아는 것입니다.",
    },
    {
      claim: "가장 중요한 규칙을 가장 빠르게 테스트할 수 있습니다",
      because:
        "엔티티는 new로 만들어 바로 검증하고, 유스케이스는 가짜 게이트웨이와 가짜 Presenter만 있으면 됩니다. 서버도 DB도 없습니다. Martin이 '업무 규칙은 UI, 데이터베이스, 웹 서버 없이 테스트될 수 있다'고 쓴 것이 이 뜻입니다.",
      unless:
        "엔티티를 ORM 엔티티로 겸용하면 이 이점의 절반이 사라집니다. new로 만든 객체와 영속 컨텍스트에 붙은 객체의 동작이 다르기 때문입니다.",
    },
    {
      claim: "출력 표현을 유스케이스에서 완전히 떼어낼 수 있습니다",
      because:
        "출력 포트를 유스케이스가 소유하고 Presenter가 구현하므로, 같은 유스케이스에 JSON·CSV·화면 Presenter를 바꿔 꽂을 수 있습니다. '재고 부족을 409로 할지 422로 할지'가 업무 규칙이 아니라 표현의 결정으로 올바른 자리에 놓입니다.",
      unless:
        "출력 형식이 하나뿐이라면 이 분리는 비용만 됩니다. 요청마다 Presenter 인스턴스를 만들어야 하고, 제어 흐름이 '반환'이 아니라 '콜백'이 되어 읽기 어려워집니다.",
    },
    {
      claim: "원의 개수를 상황에 맞게 조정할 수 있습니다",
      because:
        "Martin은 '원은 도식적이며 네 개만 있어야 한다는 규칙은 없다'고 명시했습니다. 지켜야 할 것은 의존성 규칙 하나이고, 그 아래에서 구조는 유연합니다. 이 점이 더 구체적인 레시피를 주는 구조들과 다릅니다.",
      unless:
        "유연하다는 건 팀이 결정할 게 많다는 뜻이기도 합니다. 합의 없이 시작하면 사람마다 다른 '클린 아키텍처'가 만들어집니다.",
    },
  ],

  cons: [
    {
      claim: "경계마다 데이터 변환이 필요해 코드가 길어집니다",
      because:
        "Martin은 엔티티나 DB 행을 그대로 경계 너머로 넘기지 말라고 했습니다. 그러면 HTTP 요청 → Request Model → 엔티티 → 저장 모델, 그리고 돌아올 때 엔티티 → Response Model → View Model이라는 변환 사슬이 생깁니다. 필드 하나 추가가 예닐곱 군데 수정이 됩니다.",
      unless:
        "단순 조회처럼 변환할 게 거의 없는 경로는 원을 가로질러 더 단순하게 가는 타협이 흔합니다. CQRS의 조회 측을 별도로 두는 방식이 그 타협의 체계화된 형태입니다.",
    },
    {
      claim: "Presenter와 출력 포트의 비용이 이득보다 큰 경우가 많습니다",
      because:
        "요청마다 Presenter 인스턴스가 필요하고, 유스케이스가 값을 반환하지 않으니 제어 흐름을 따라가기 어려워집니다. 출력이 JSON 하나뿐인 API 서버에서는 이 구조가 사 주는 것이 거의 없습니다.",
      unless:
        "같은 유스케이스를 여러 형식으로 표현해야 하거나, 표현 계층이 에러 표현 방식을 결정해야 한다면 값을 합니다. 실제로 그런 요구가 있는지 먼저 확인하세요.",
    },
    {
      claim: "트랜잭션 경계를 둘 곳이 깔끔하게 정해지지 않습니다",
      because:
        "트랜잭션은 '여러 저장 작업을 묶는다'는 점에서 바깥의 일이지만, '어디서부터 어디까지가 한 단위인가'는 유스케이스의 일입니다. 유스케이스에 두면 안쪽이 프레임워크를 알게 되고, 바깥에 두면 원자성 경계를 바깥이 정합니다. Martin의 원문에는 이에 대한 답이 없습니다.",
      unless:
        "'유스케이스 메서드 하나 = 트랜잭션 하나'로 정하고 조립 시점에 프록시로 감싸는 방식이 비교적 깔끔합니다. 그래도 설정이 복잡해지는 건 피할 수 없습니다.",
    },
    {
      claim: "용어가 겹치고 모호해 팀마다 다른 구조가 나옵니다",
      because:
        "Entity는 DDD의 엔티티·ORM 엔티티와 이름이 겹치고, '전사적 규칙'과 '애플리케이션 고유 규칙'의 경계는 판단에 달려 있습니다. Interactor, Boundary, Gateway 같은 용어도 팀마다 다르게 쓰입니다. 이 모호함 때문에 '클린 아키텍처로 했다'는 코드들이 서로 전혀 닮지 않은 경우가 흔합니다.",
      unless:
        "팀이 용어집을 만들고 '우리 프로젝트에서 Entity는 이것을 뜻한다'를 문서로 못 박으면 해결됩니다. 이건 코드가 아니라 합의의 문제입니다.",
    },
    {
      claim: "작은 서비스에서는 간접 계층이 이해를 방해합니다",
      because:
        "요청 하나를 따라가려고 Controller → InputBoundary → Interactor → Gateway 인터페이스 → Gateway 구현 → OutputBoundary → Presenter를 거칩니다. 각 점프가 이해를 돕는 게 아니라 '구현이 어디 있는지 찾는' 작업이 됩니다. 업무 규칙이 단순할수록 이 비용이 두드러집니다.",
      unless:
        "IDE의 구현 바로가기가 있으면 체감 비용이 줄지만, 코드 리뷰나 GitHub에서 읽을 때는 그대로 남습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "업무 규칙이 복잡하고 10년 단위로 유지될 시스템",
        why: "규칙의 수명이 프레임워크보다 길다는 전제가 성립할 때 이 구조의 투자가 회수됩니다. 금융, 보험, 정산처럼 규칙이 많고 오래가는 영역이 전형적입니다.",
      },
      {
        case: "같은 유스케이스를 여러 형식으로 표현해야 하는 경우",
        why: "REST, GraphQL, CSV 리포트, 배치 로그가 같은 업무를 다르게 보여 줘야 한다면 Presenter 분리가 실제 가치를 냅니다.",
      },
      {
        case: "프레임워크 교체나 대규모 업그레이드가 예정된 시스템",
        why: "entity와 usecase를 별도 모듈로 분리해 두면 교체 범위를 빌드 설정으로 증명할 수 있습니다. '아마 괜찮을 것'이 아니라 '컴파일되므로 괜찮다'가 됩니다.",
      },
      {
        case: "DDD와 함께 쓰는 경우",
        why: "가장 안쪽 원을 풍부한 도메인 모델로 채우는 조합이 자연스럽습니다. 두 접근이 다루는 층위가 달라 충돌하지 않습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "CRUD가 대부분이고 업무 규칙이 거의 없는 서비스",
        why: "보호할 정책이 없는데 정책을 보호하는 구조를 만드는 것입니다. 변환 코드만 남습니다.",
      },
      {
        case: "출력 형식이 JSON 하나뿐인 내부 API",
        why: "Presenter와 출력 포트가 사 주는 것이 없습니다. 유스케이스가 값을 반환하는 단순한 형태로 충분합니다.",
      },
      {
        case: "엔티티를 ORM 엔티티로 쓸 수밖에 없는 제약이 있는 경우",
        why: "가장 안쪽 원이 이미 저장 기술에 묶여 있으면 바깥 원들을 아무리 잘 나눠도 핵심 보장이 없습니다. 비용만 지불하게 됩니다.",
      },
      {
        case: "용어와 경계에 대한 합의를 만들 시간이 없는 팀",
        why: "이 구조는 '의존성 규칙' 외에는 대부분을 판단에 맡깁니다. 합의가 없으면 사람마다 다른 구조가 쌓이고, 그 상태가 아무 구조도 없는 것보다 읽기 어렵습니다.",
      },
    ],
    teamNeeds:
      "운영 역량은 추가로 필요 없습니다. 배포 단위가 하나이기 때문입니다. 필요한 건 설계 합의와 자동 검증입니다. 구체적으로 ① Entity와 Use Case의 경계를 어디로 볼지, ② Presenter를 쓸지 반환 방식으로 갈지, ③ 트랜잭션을 어디에 둘지, ④ 프레임워크 의존을 어디까지 허용할지를 먼저 정하세요. 그리고 entity·usecase를 별도 빌드 모듈로 분리하는 것이 가장 강력한 강제 수단입니다. ArchUnit 테스트보다 확실합니다.",
    smallProjectCost:
      "엔드포인트 세 개짜리 서비스에 적용하면 파일이 스물다섯 개를 넘고, 그중 절반 이상이 인터페이스와 데이터 변환입니다. 요청 하나를 따라가는 데 여섯 번 점프합니다. 작은 프로젝트에서는 의존성 규칙만 가져오고 — 안쪽은 바깥을 import하지 않는다 — Presenter와 입력 경계는 생략하는 절충이 현실적입니다. 그 절충이 사실상 헥사고날의 아웃바운드 포트만 쓰는 형태이고, 얻는 것의 대부분을 훨씬 싸게 가져갑니다.",
  },

  misconceptions: [
    {
      claim: "원을 반드시 네 개로 만들어야 클린 아키텍처다.",
      verdict: "아니요",
      explanation:
        "Martin은 'Only Four Circles?'라는 소제목을 직접 달고 '아니다, 원들은 도식적이다'라고 답했습니다. 네 개보다 많을 수 있고 '반드시 이 네 개여야 한다는 규칙은 없다'고 썼습니다. 지켜야 하는 것은 의존성 규칙 하나이고, 안쪽으로 갈수록 추상화 수준이 높아진다는 성질입니다. 원의 개수를 세는 것은 이 구조를 잘못 읽는 가장 흔한 방식입니다.",
    },
    {
      claim: "클린 아키텍처는 헥사고날·어니언을 대체하는 더 나은 구조다.",
      verdict: "아니요",
      explanation:
        "Martin은 글 첫머리에서 헥사고날(Cockburn), 어니언(Palermo), 스크리밍 아키텍처, DCI(Coplien·Reenskaug), BCE(Jacobson)를 나열하고 '세부사항은 조금씩 다르지만 매우 비슷하다'고 썼습니다. 그리고 자신의 다이어그램을 '이 모든 아키텍처를 하나의 실행 가능한 아이디어로 통합하려는 시도'라고 설명했습니다. 경쟁자가 아니라 공통점의 정리입니다. 셋 중 무엇을 고를지 고민하는 것보다, 셋이 공유하는 '의존성이 안쪽을 향한다'를 지킬지 말지가 실제 결정입니다.",
    },
    {
      claim: "Service를 여러 개로 쪼개거나 인터페이스를 많이 만들면 클린 아키텍처에 가까워진다.",
      verdict: "아니요",
      explanation:
        "기준은 클래스 개수가 아니라 의존성 규칙입니다. 인터페이스를 백 개 만들어도 그것들이 전부 바깥쪽 패키지에 선언되어 있고 안쪽이 그것을 참조한다면 방향은 그대로입니다. 반대로 인터페이스가 세 개뿐이어도 그 소유권이 안쪽에 있고 바깥이 구현한다면 규칙은 지켜집니다. 확인 방법은 import 문의 방향 하나뿐입니다.",
    },
    {
      claim: "엔티티를 경계 너머로 넘기면 안 되므로 어디서든 DTO를 써야 한다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "Martin은 '엔티티나 데이터베이스 행을 넘기는 편법을 쓰지 말라'고 했고, 특히 프레임워크가 만든 데이터 형식이 안쪽으로 들어오면 안 된다는 점을 강조했습니다. 다만 그의 기준은 '안쪽 원에 가장 편한 형태'여야 한다는 것이지 'DTO 클래스를 반드시 만들어라'가 아닙니다. 기본 구조체, 함수 인자, 해시맵도 괜찮다고 예로 들었습니다. 그리고 이 규칙이 보호하려는 것은 '바깥의 변경이 안쪽에 번지는 것'입니다. 같은 원 안에서 객체를 주고받는 데는 적용되지 않습니다.",
    },
    {
      claim: "클린 아키텍처를 쓰면 데이터베이스를 나중에 결정해도 된다.",
      verdict: "조건부",
      explanation:
        "Martin은 '데이터베이스는 세부사항'이라고 썼고, 구조적으로는 맞습니다. 게이트웨이 인터페이스 뒤에 메모리 구현을 두고 개발을 진행할 수 있습니다. 하지만 저장소 선택은 데이터 모델링, 트랜잭션 보장, 조회 성능, 운영 방식에 영향을 주고, 그중 일부는 유스케이스 설계로 역류합니다. '한 트랜잭션 안에서 주문과 재고가 함께 커밋된다'를 전제한 유스케이스는 그 보장이 없는 저장소에서 다시 설계해야 합니다. 구조가 미뤄 주는 것은 '코드에 이름이 등장하는 시점'이지 '설계에 영향을 주는 시점'이 아닙니다.",
    },
  ],

  related: [
    {
      slug: "hexagonal",
      relation:
        "Martin이 통합 대상으로 직접 명시한 구조입니다. 의존 방향과 포트 소유권이라는 핵심이 같고, 클린 쪽이 출력 측(Presenter) 분리를 더 명시적으로 다룹니다.",
    },
    {
      slug: "onion",
      relation:
        "역시 통합 대상으로 명시된 구조입니다. Palermo의 네 가지 핵심 원칙과 클린의 의존성 규칙은 사실상 같은 말이며, 어니언이 도메인 모델 중심을 더 강조합니다.",
    },
    {
      slug: "layered",
      relation:
        "의존 방향이 반대인 쪽입니다. 클린에서 안쪽으로 향하는 화살표가 레이어드에서는 아래로 향하며, 그 차이가 전부입니다.",
    },
    {
      slug: "ddd",
      relation:
        "가장 안쪽 원을 무엇으로 채울지에 대한 답입니다. 클린은 경계를, DDD는 모델링을 다룹니다.",
    },
    {
      slug: "cqrs",
      relation:
        "'모든 요청이 같은 원들을 통과해야 하는가'에 대한 대안입니다. 조회 경로를 분리하면 변환 사슬 비용을 크게 줄일 수 있습니다.",
    },
  ],

  takeaways: [
    "지켜야 할 것은 규칙 하나입니다. 소스 코드 의존은 오직 안쪽을 향한다. Martin의 표현으로 '바깥 원은 메커니즘, 안쪽 원은 정책'입니다.",
    "원의 개수는 중요하지 않습니다. Martin이 직접 '원들은 도식적이며 네 개여야 한다는 규칙은 없다'고 썼습니다.",
    "제어 흐름은 바깥에서 안으로 들어갔다 나오지만 소스 의존은 안쪽만 향합니다. 이 '겉보기 모순'을 의존성 역전 원칙으로 풀고, 같은 기법으로 모든 경계를 넘습니다.",
    "헥사고날·어니언의 경쟁자가 아니라 그것들의 공통점을 정리한 것입니다. 셋 중 고르는 게 아니라 '의존을 뒤집을지 말지'가 실제 결정입니다.",
    "가장 큰 비용은 경계마다 필요한 데이터 변환이고, 가장 자주 후회하는 선택은 출력이 하나뿐인데 Presenter를 도입하는 것입니다.",
  ],

  quiz: [
    {
      question:
        "팀에서 '우리는 원을 다섯 개로 나눴는데 클린 아키텍처가 맞나요?'라는 질문이 나왔습니다. 원문에 비춰 가장 정확한 답은?",
      options: [
        "아니다. 클린 아키텍처는 Entities, Use Cases, Interface Adapters, Frameworks & Drivers 네 개로 정해져 있다.",
        "맞다. Martin은 원이 도식적이며 네 개여야 한다는 규칙은 없다고 명시했고, 지켜야 할 것은 의존성 규칙뿐이다.",
        "원의 개수와 무관하게, 인터페이스를 충분히 많이 만들었는지가 기준이다.",
        "다섯 개 이상이면 어니언 아키텍처로 분류해야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "Martin은 'Only Four Circles?'라는 소제목으로 이 질문에 직접 답했습니다. 원들은 도식적이고, 네 개보다 많을 수 있으며, '반드시 이 네 개여야 한다는 규칙은 없다'고 썼습니다. 유지해야 할 것은 의존성 규칙이 언제나 적용된다는 점과, 안쪽으로 갈수록 추상화 수준이 높아진다는 성질입니다. 인터페이스 개수는 기준이 아니며, 어니언은 원의 개수가 아니라 다른 사람이 다른 강조점으로 제안한 별개의 구조입니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "CreateOrderInteractor가 결과를 return하지 않고 presenter.present(...)를 호출합니다. 이 설계가 실제로 사 주는 것은?",
      options: [
        "성능이 향상된다. 반환값 복사가 없기 때문이다.",
        "재고 부족을 409로 할지 422로 할지 같은 '표현의 결정'이 유스케이스 바깥으로 빠져, 같은 유스케이스에 다른 Presenter를 꽂아 출력 형식을 바꿀 수 있다.",
        "유스케이스가 비동기로 동작하게 된다.",
        "트랜잭션 경계가 자동으로 유스케이스 단위로 설정된다.",
      ],
      answerIndex: 1,
      explanation:
        "출력 포트를 유스케이스가 소유하고 Presenter가 구현하므로, '어떻게 보여 줄지'의 결정이 전부 바깥으로 빠집니다. 같은 Interactor에 JSON Presenter 대신 CSV Presenter를 꽂으면 유스케이스 코드를 한 줄도 바꾸지 않고 출력이 CSV가 됩니다. 다만 비용이 분명합니다. 요청마다 Presenter 인스턴스가 필요하고, 제어 흐름이 반환이 아니라 콜백이 되어 읽기 어려워집니다. 출력 형식이 JSON 하나뿐인 API 서버라면 이 분리는 사 주는 것 없이 비용만 남으므로, Interactor가 값을 반환하는 타협이 더 합리적입니다. 성능, 비동기, 트랜잭션과는 무관합니다.",
      sectionAnchor: "code",
      sectionLabel: "Java와 JavaScript 코드",
    },
    {
      question:
        "entity/Order.java에 @Entity와 @Column을 붙여 JPA 엔티티로 겸용하기로 했습니다. 매핑 코드가 사라져서 편해졌습니다. 이 결정의 실제 결과는?",
      options: [
        "의존성 규칙은 유지된다. Order는 여전히 가장 안쪽 원에 있기 때문이다.",
        "가장 안쪽 원이 저장 기술을 import하게 되어, 프레임워크·DB 독립이라는 이 구조의 핵심 보장이 사라진다. 비용만 남는 구조가 될 수 있다.",
        "문제없다. Martin도 실용적인 타협을 권장했다.",
        "Interface Adapters 원이 필요 없어져 구조가 단순해진다.",
      ],
      answerIndex: 1,
      explanation:
        "@Entity를 붙이는 순간 가장 안쪽 원이 jakarta.persistence를 import합니다. Martin이 말한 '프레임워크로부터 독립', '데이터베이스로부터 독립', 'UI·DB·웹서버 없이 테스트 가능'이 전부 그 지점에서 깨집니다. 테이블 구조를 바꾸면 도메인 모델이 바뀌고, ORM 메이저 업그레이드가 핵심 규칙을 건드립니다. 이 타협 자체가 항상 틀린 건 아닙니다. 매핑 비용이 교체 가능성의 가치보다 큰 프로젝트는 실제로 있습니다. 문제는 타협해 놓고도 '우리는 클린 아키텍처라 안전하다'고 믿는 것입니다. 참고로 Martin은 글에서 이런 타협을 권장하지 않았고, 오히려 'RowStructure가 안쪽으로 넘어가면 안 된다'고 명시했습니다. 그리고 Interface Adapters는 여전히 필요합니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
  ],

  sources: [
    {
      title: "The Clean Architecture",
      author: "Robert C. Martin (Uncle Bob) · 2012-08-13",
      url: "https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html",
      helpsWith: "소스 코드의 의존 방향과 실행 흐름을 구분하고, 경계를 넘는 데이터와 인터페이스를 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "Hexagonal architecture (the original 2005 article)",
      author: "Alistair Cockburn",
      url: "https://alistair.cockburn.us/hexagonal-architecture/",
      helpsWith: "포트와 어댑터로 사용자 인터페이스와 저장 기술을 분리하고 독립적으로 테스트하는 구조를 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "The Onion Architecture : part 3",
      author: "Jeffrey Palermo",
      url: "https://jeffreypalermo.com/2008/08/the-onion-architecture-part-3/",
      helpsWith: "도메인 모델을 중심에 두는 어니언 아키텍처의 원칙을 정리합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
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
