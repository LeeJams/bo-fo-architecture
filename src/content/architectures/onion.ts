import type { Architecture } from "../types";

export const onion: Architecture = {
  slug: "onion",
  title: "어니언 아키텍처",
  englishTitle: "Onion Architecture",
  domain: "backend",
  category: "internal",
  difficulty: "core",
  concern: "code-structure",
  readingMinutes: 15,

  oneLiner:
    "도메인 모델을 한가운데 두고 양파처럼 계층을 감싸며, 안쪽 계층이 인터페이스를 정의하고 바깥 계층이 그것을 구현하도록 결합 방향을 중심으로 모으는 방식입니다.",
  solves:
    "레이어드에서 UI와 업무 로직이 데이터 접근 계층에 결합되어, 2년마다 바뀌는 저장 기술이 10년 가는 업무 규칙을 흔드는 상황을 해결합니다.",
  coreIdea:
    "Palermo가 제시한 네 가지 핵심 원칙으로 요약됩니다. ① 애플리케이션은 독립적인 객체 모델을 중심으로 만들어진다. ② 안쪽 계층이 인터페이스를 정의하고 바깥 계층이 구현한다. ③ 결합의 방향은 중심을 향한다. ④ 애플리케이션 코어 코드는 인프라와 분리해 컴파일하고 실행할 수 있다.",
  classificationNote:
    "어니언은 애플리케이션 내부의 코드 구성 방식이며, 헥사고날·클린과 같은 층위에 있습니다. Palermo 본인이 헥사고날과 '인프라를 외부화하고 어댑터 코드를 써서 인프라가 강하게 결합되지 않게 한다'는 전제를 공유한다고 밝혔고, Robert C. Martin은 클린 아키텍처 글에서 어니언을 통합 대상 중 하나로 명시했습니다. 셋은 경쟁 관계가 아니라 강조점이 다른 형제입니다.",
  combinesWith: [
    {
      slug: "ddd",
      note: "중심의 '독립적인 객체 모델'을 DDD의 도메인 모델로 채우는 조합이 사실상 기본입니다.",
    },
    {
      slug: "monolith",
      note: "하나의 배포 단위 안에서 결합 방향만 중심으로 모읍니다. 가장 흔한 조합입니다.",
    },
    {
      slug: "modular-monolith",
      note: "모듈마다 자신의 어니언을 가지게 구성합니다.",
    },
    {
      slug: "cqrs",
      note: "조회 경로는 중심을 거치지 않고 더 단순하게 가는 타협을 체계화한 것이 CQRS입니다.",
    },
  ],

  why: {
    scenario:
      "레이어드로 만든 주문 서비스가 3년째 운영 중입니다. 그동안 ORM을 한 번 바꿨고, 캐시를 붙였고, 검색을 별도 엔진으로 뺐습니다. 그때마다 '업무 규칙은 그대로인데' 업무 코드가 있는 파일들을 열어야 했습니다. Palermo는 이 상황을 두고 '데이터 접근은 2년쯤마다 바뀐다'고 썼고, 바뀌는 쪽에 안 바뀌는 쪽이 묶여 있는 게 문제라고 봤습니다.",
    badCode: {
      lang: "java",
      caption:
        "Palermo가 지적한 바로 그 구조입니다. 위 계층이 아래 계층에 결합되고, 가장 아래가 데이터 접근이라서 결국 모두가 데이터 접근에 묶입니다.",
      code: `// UI 계층
public class OrderController {
    private final OrderService service;          // ↓ 아래에 결합
}

// 업무 계층
public class OrderService {
    private final OrderRepository repository;    // ↓ 아래에 결합
    private final EntityManager em;              // ↓ 심지어 ORM에 직접
}

// 데이터 접근 계층 (가장 아래)
public class OrderRepository {
    // 모든 계층이 결국 이쪽을 향한다.
    // Palermo: "가장 큰 위반자는 UI와 업무 로직이 데이터 접근에 결합되는 것이다."
}`,
    },
    painPoints: [
      {
        title: "가장 자주 바뀌는 것이 구조의 맨 아래에 있습니다",
        detail:
          "Palermo의 표현으로 '데이터 접근은 2년쯤마다 바뀐다'인데, 레이어드에서는 그게 모든 계층이 의존하는 바닥에 있습니다. 가장 불안정한 것을 가장 많은 코드가 의존하는 배치입니다.",
      },
      {
        title: "UI조차 데이터 접근에 결합됩니다",
        detail:
          "Palermo는 '그렇다, 이 방식에서는 UI가 데이터 접근에 결합된다'고 명시적으로 썼습니다. 계층을 건너뛰지 않아도, 전이적으로 결합되기 때문입니다.",
      },
      {
        title: "핵심 코드를 인프라 없이 빌드할 수 없습니다",
        detail:
          "업무 규칙 프로젝트가 데이터 접근 프로젝트를 참조하면, 업무 규칙만 따로 컴파일할 수 없습니다. Palermo가 네 번째 원칙으로 '애플리케이션 코어 코드는 인프라와 분리해 컴파일·실행할 수 있다'를 넣은 이유입니다.",
      },
      {
        title: "경쟁 우위가 없는 코드가 구조를 지배합니다",
        detail:
          "Palermo는 인프라를 '흔한 것이고 애플리케이션에 경쟁 우위를 주지 않는 코드'로 정의했습니다. 그런 코드가 설계의 중심에 있으면, 정작 회사의 가치를 담은 규칙이 주변부로 밀려납니다.",
      },
    ],
    resolution:
      "어니언은 그림을 뒤집습니다. 데이터베이스는 중심이 아니라 바깥입니다. 중심에는 도메인 모델이 있고, 그것을 감싸는 첫 번째 계층에 저장·조회 행위를 선언하는 리포지토리 인터페이스가 놓입니다. 인터페이스를 안쪽이 정의하고 구현은 바깥에 두므로, 모든 결합이 중심을 향하게 됩니다. 그 결과 애플리케이션 코어를 인프라 없이 빌드하고 실행할 수 있습니다. Palermo는 또 하나를 덧붙였습니다. 전통적 계층에서는 한 계층이 바로 아래 계층만 호출할 수 있지만, 어니언에서는 '바깥 계층이 어떤 안쪽 계층이든 직접 호출할 수 있다'는 점입니다.",
  },

  components: [
    {
      name: "Domain Model (중심)",
      role:
        "Palermo의 표현으로 '조직에 대한 진실을 모델링하는 상태와 행위의 조합'입니다. 가장 안쪽이며 아무것도 의존하지 않습니다.",
      notResponsibleFor: [
        "저장 방법",
        "어떤 유스케이스에서 쓰이는지",
        "프레임워크나 인프라의 존재",
      ],
      connects:
        "모든 바깥 계층이 이것을 참조합니다. 이것은 바깥의 무엇도 참조하지 않습니다.",
      inOms:
        "Order, OrderLine, Product. '주문 항목이 비어 있으면 주문이 아니다', '재고가 모자라면 받을 수 없다' 같은 판정이 여기 있습니다.",
    },
    {
      name: "리포지토리 인터페이스 (첫 번째 바깥 계층)",
      role:
        "Palermo는 '도메인 모델을 감싸는 첫 계층에는 보통 객체 저장과 조회 행위를 제공하는 인터페이스, 즉 리포지토리 인터페이스가 있다'고 썼습니다.",
      notResponsibleFor: ["어떤 저장 기술인지", "쿼리 작성", "매핑 방법"],
      connects:
        "도메인 모델 타입만 사용합니다. 구현은 가장 바깥 인프라 계층에 있고, 그 구현이 안쪽을 참조합니다.",
      inOms:
        "OrderRepository.save(order) / findById(id), ProductRepository.findById(id).",
    },
    {
      name: "애플리케이션 서비스 계층",
      role:
        "유스케이스의 절차를 조율합니다. Palermo의 세 편에는 'Application Services'라는 이름이 등장하지 않지만, 그는 중심 바깥으로 갈수록 '더 많은 행위'가 있는 계층들이 있다고 설명했습니다. 실무에서는 이 자리에 유스케이스 조율 코드를 둡니다.",
      notResponsibleFor: ["HTTP, SQL 같은 기술 세부사항", "화면 표현"],
      connects:
        "도메인 모델과 리포지토리 인터페이스를 사용합니다. 인프라 구현체는 모릅니다.",
      inOms:
        "CreateOrderService가 상품 조회 → 재고 확인 → 주문 생성 → 저장 순서를 정합니다.",
    },
    {
      name: "UI · Infrastructure · Tests (바깥 가장자리)",
      role:
        "Palermo는 '가장자리에는 UI, 인프라, 테스트가 보인다'고 썼고, 테스트가 가장자리에 있는 이유를 '애플리케이션 코어가 테스트에 결합되지 않기 때문'이라고 설명했습니다.",
      notResponsibleFor: ["업무 규칙 판단"],
      connects:
        "안쪽 계층을 참조합니다. 특히 어니언의 특징으로, 바깥 계층은 '어떤 안쪽 계층이든' 직접 호출할 수 있습니다. 전통적 계층처럼 바로 아래만 호출해야 하는 제약이 없습니다.",
      inOms:
        "OrderController(UI), JdbcOrderRepository(Infrastructure), CreateOrderServiceTest(Tests).",
    },
  ],

  diagram: {
    runtimeHeading: "UI와 테스트 모두 같은 주문 서비스를 실행합니다.",
    dependencyHeading: "저장 계약은 안쪽에 있고 DB 구현이 그 계약에 맞춥니다.",
    cols: 4,
    rows: 3,
    nodes: [
      {
        icon: "web",
        id: "ui",
        label: "UI",
        sublabel: "가장자리",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "컨트롤러와 화면입니다. 어니언의 특징으로, UI는 애플리케이션 서비스를 거치지 않고 도메인 모델이나 리포지토리 인터페이스를 직접 호출할 수도 있습니다. Palermo는 '바깥 계층이 어떤 안쪽 계층이든 직접 호출할 수 있다'고 명시했습니다.",
      },
      {
        icon: "test",
        id: "tests",
        label: "Tests",
        shortLabel: "테스트",
        sublabel: "가장자리",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "Palermo는 테스트를 가장자리에 두고 '애플리케이션 코어가 테스트에 결합되지 않기 때문'이라고 설명했습니다. 테스트는 코어를 알지만 코어는 테스트를 모릅니다.",
      },
      {
        icon: "repo",
        id: "infra",
        label: "JdbcOrderRepository",
        shortLabel: "DB 구현",
        sublabel: "Infrastructure",
        kind: "outbound",
        col: 0,
        row: 2,
        detail:
          "리포지토리 인터페이스의 구현입니다. Palermo의 정의로 인프라는 '흔한 것이고 애플리케이션에 경쟁 우위를 주지 않는 코드'입니다. 그래서 중심이 아니라 가장자리에 둡니다.",
      },
      {
        icon: "core",
        id: "appsvc",
        label: "CreateOrderService",
        shortLabel: "주문 처리",
        sublabel: "애플리케이션 서비스",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "유스케이스의 절차를 조율합니다. 도메인 모델과 리포지토리 인터페이스만 사용하고, 어느 DB인지는 모릅니다.",
      },
      {
        icon: "contract",
        id: "repoif",
        label: "OrderRepository",
        shortLabel: "저장 계약",
        sublabel: "리포지토리 인터페이스",
        kind: "core",
        col: 2,
        row: 2,
        detail:
          "Palermo: '도메인 모델을 감싸는 첫 계층에는 보통 객체 저장과 조회 행위를 제공하는 인터페이스가 있다.' 이 인터페이스가 안쪽에 있고 구현이 바깥에 있다는 점이 결합 방향을 중심으로 모읍니다.",
      },
      {
        icon: "model",
        id: "domain",
        label: "Order · Product",
        shortLabel: "도메인",
        sublabel: "Domain Model (중심)",
        kind: "domain",
        col: 2,
        row: 1,
        detail:
          "Palermo: '가장 중심에 도메인 모델이 보이며, 이것은 조직에 대한 진실을 모델링하는 상태와 행위의 조합이다.' 아무것도 의존하지 않습니다.",
      },
      {
        icon: "db",
        id: "db",
        label: "PostgreSQL",
        shortLabel: "DB",
        sublabel: "외부",
        kind: "store",
        col: 3,
        row: 2,
        detail:
          "Palermo는 part 1에 '데이터베이스는 중심이 아니다. 외부다'라는 소제목을 직접 달았습니다. 어니언의 가장 상징적인 문장입니다.",
      },
    ],
    groups: [
      {
        shortLabel: "앱 코어",
        label: "애플리케이션 코어 (인프라 없이 빌드 가능)",
        fromCol: 1,
        toCol: 2,
        fromRow: 1,
        toRow: 2,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "ui", to: "appsvc", kind: "runtime", label: "요청" },
      { from: "appsvc", to: "domain", kind: "runtime", label: "규칙 적용" },
      { from: "appsvc", to: "repoif", kind: "runtime", label: "save(order)" },
      { from: "repoif", to: "infra", kind: "runtime" },
      { from: "infra", to: "db", kind: "runtime", label: "SQL" },
      { from: "tests", to: "appsvc", kind: "runtime", label: "직접 실행" },
    ],
    dependencyEdges: [
      { from: "ui", to: "appsvc", kind: "dependency" },
      { from: "ui", to: "domain", kind: "dependency", label: "건너뛴 호출 허용" },
      { from: "tests", to: "appsvc", kind: "dependency" },
      { from: "appsvc", to: "domain", kind: "dependency" },
      { from: "appsvc", to: "repoif", kind: "dependency" },
      { from: "repoif", to: "domain", kind: "dependency" },
      { from: "infra", to: "repoif", kind: "dependency", label: "구현 (밖 → 안)" },
    ],
    runtimeNote:
      "요청은 가장자리에서 들어와 애플리케이션 서비스를 거쳐 도메인 모델에 닿고, 리포지토리 인터페이스를 통해 다시 가장자리의 인프라로 나갑니다. 테스트도 똑같이 바깥에서 코어를 호출합니다.",
    dependencyNote:
      "Palermo의 세 번째 원칙 — '결합의 방향은 중심을 향한다' — 가 여기 보입니다. 모든 화살표가 안쪽을 가리킵니다. 특히 인프라의 화살표가 리포지토리 인터페이스를 향한다는 점이 레이어드와 반대입니다. 하나 더 주목할 것은 UI에서 도메인으로 바로 가는 화살표입니다. Palermo는 part 3에서 어니언이 전통적 계층과 다른 점으로 '바깥 계층이 어떤 안쪽 계층이든 직접 호출할 수 있다'를 들었습니다. 전통적 계층은 바로 아래 계층만 호출할 수 있습니다.",
    altText:
      "가운데 세로줄에 도메인 모델이 있고 그 아래 리포지토리 인터페이스가 있습니다. 왼쪽으로 한 칸 나오면 애플리케이션 서비스가 있고, 가장 왼쪽 가장자리에 UI, 테스트, 인프라 구현이 있습니다. 가장 오른쪽에 PostgreSQL이 있습니다. 실행 흐름은 가장자리에서 중심으로 들어갔다 인프라를 통해 나가며, 소스 코드 결합은 모두 중심을 향합니다. UI는 애플리케이션 서비스를 건너뛰고 도메인 모델을 직접 호출할 수도 있습니다.",
  },

  flow: [
    {
      action: "주문 입력 받기",
      trace: [],
      id: "o1",
      title: "가장자리에서 요청 수신",
      actor: "UI",
      what: "HTTP 요청을 받아 애플리케이션 서비스가 이해할 입력으로 바꿉니다.",
      data: "HTTP JSON → 입력 객체. 도메인 타입을 바로 쓸 수도 있는데, 어니언은 이 부분에 클린만큼 엄격한 규칙을 두지 않습니다.",
      codeLocation: "Web/OrderController.cs 혹은 web/OrderController.java",
      failure: "형식 오류. 가장자리에서 끝나야 합니다.",
      highlight: "ui",
    },
    {
      action: "주문 생성 명령",
      trace: [["ui", "appsvc"]],
      id: "o2",
      title: "애플리케이션 서비스 호출",
      actor: "UI → 애플리케이션 서비스",
      what: "유스케이스를 실행합니다. 단순 조회라면 UI가 리포지토리 인터페이스를 직접 호출하는 것도 어니언에서는 허용됩니다.",
      data: "입력 객체 하나.",
      codeLocation: "Core/Services/CreateOrderService.java",
      failure:
        "'건너뛰기 허용'을 무제한으로 쓰면 업무 규칙이 UI로 샙니다. 허용의 범위를 팀이 정해야 합니다.",
      highlight: "appsvc",
    },
    {
      action: "상품과 재고 판정",
      trace: [["appsvc", "domain"]],
      id: "o3",
      title: "도메인 모델이 규칙을 판정",
      actor: "애플리케이션 서비스 → 도메인 모델",
      what: "재고가 충분한지, 금액이 유효한지를 도메인 객체가 판정하고 Order를 만듭니다.",
      data: "Product, OrderLine, Order 모두 중심의 타입입니다.",
      codeLocation: "Core/Domain/Order.java",
      failure:
        "도메인이 빈 껍데기가 되고 규칙이 서비스로 몰리는 것. 어니언의 첫 번째 원칙이 '독립적인 객체 모델을 중심으로 만든다'인데, 모델이 getter 덩어리면 그 원칙이 무의미해집니다.",
      highlight: "domain",
    },
    {
      action: "저장 계약 호출",
      trace: [["appsvc", "repoif"]],
      id: "o4",
      title: "리포지토리 인터페이스로 저장 요청",
      actor: "애플리케이션 서비스 → 리포지토리 인터페이스",
      what: "OrderRepository.save(order)를 호출합니다. 구현이 무엇인지는 모릅니다.",
      data: "Order 도메인 객체.",
      codeLocation: "Core/Repositories/OrderRepository.java",
      failure:
        "인터페이스 시그니처에 ORM 타입이 들어오면 결합 방향이 사실상 되돌아갑니다.",
      highlight: "repoif",
    },
    {
      action: "주문을 SQL로 저장",
      trace: [["repoif", "infra"], ["infra", "db"]],
      id: "o5",
      title: "인프라가 실제 저장",
      actor: "Infrastructure → DB",
      what: "JdbcOrderRepository가 Order를 테이블 행으로 바꿔 저장합니다.",
      data: "Order → SQL.",
      codeLocation: "Infrastructure/JdbcOrderRepository.java",
      failure:
        "커넥션 고갈, 제약 위반. 트랜잭션 경계를 어디에 둘지는 어니언도 답을 주지 않습니다.",
      highlight: "infra",
    },
  ],

  directory: {
    tree: [
      { path: "oms", depth: 0, kind: "dir" },
      { path: "core", depth: 1, kind: "dir", note: "인프라 없이 빌드 가능해야 함" },
      { path: "domain/Order.java", depth: 2, kind: "file", note: "중심" },
      { path: "domain/OrderLine.java", depth: 2, kind: "file" },
      { path: "domain/Product.java", depth: 2, kind: "file" },
      { path: "repository/OrderRepository.java", depth: 2, kind: "file", note: "인터페이스" },
      { path: "repository/ProductRepository.java", depth: 2, kind: "file" },
      { path: "service/CreateOrderService.java", depth: 2, kind: "file" },
      { path: "infrastructure", depth: 1, kind: "dir", note: "가장자리. core를 참조" },
      { path: "jdbc/JdbcOrderRepository.java", depth: 2, kind: "file" },
      { path: "jdbc/OrderRow.java", depth: 2, kind: "file" },
      { path: "notification/SmsNotifier.java", depth: 2, kind: "file" },
      { path: "web", depth: 1, kind: "dir", note: "가장자리" },
      { path: "OrderController.java", depth: 2, kind: "file" },
      { path: "test", depth: 1, kind: "dir", note: "가장자리. 코어가 테스트를 모름" },
      { path: "CreateOrderServiceTest.java", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "core를 별도 빌드 모듈로 두는 이유",
        detail:
          "Palermo의 네 번째 원칙이 '모든 애플리케이션 코어 코드는 인프라와 분리해 컴파일하고 실행할 수 있다'입니다. 폴더만 나누면 이 원칙이 지켜지는지 확인할 방법이 없습니다. Gradle 서브프로젝트나 별도 패키지로 분리해 의존성 목록에 DB 드라이버가 없는 것을 빌드 설정으로 증명하는 게 가장 확실합니다.",
      },
      {
        title: "repository 인터페이스가 core 안에 있는 이유",
        detail:
          "두 번째 원칙 '안쪽 계층이 인터페이스를 정의하고 바깥 계층이 구현한다'를 그대로 옮긴 것입니다. 이 폴더를 infrastructure로 옮기면 결합 방향이 뒤집혀 평범한 레이어드가 됩니다. 헥사고날의 port/out, 클린의 Gateway와 정확히 같은 자리입니다.",
      },
      {
        title: "test가 가장자리에 있는 이유",
        detail:
          "Palermo는 part 3에서 '테스트는 애플리케이션 코어가 테스트에 결합되지 않기 때문에 가장자리에 있다'고 썼습니다. 테스트 전용 코드가 코어에 들어가기 시작하면 이 성질이 깨집니다.",
      },
      {
        title: "infrastructure 안에 OrderRow가 있는 이유",
        detail:
          "저장 모델은 테이블 사정에 따라 바뀌므로 가장자리에 둡니다. 도메인 Order와 분리하면 매핑 코드가 생기는데, 그게 어니언의 실질적 비용입니다. 다만 Palermo의 글은 이 매핑을 명시적으로 다루지 않습니다. 실무에서는 팀이 선을 그어야 합니다.",
      },
    ],
    alternatives:
      "도메인이 여럿이면 최상위를 order/, shipping/으로 먼저 나누고 각각 안에 core/infrastructure/web을 두는 구성이 읽기 좋습니다. 또 애플리케이션 서비스 계층을 생략하고 UI가 도메인과 리포지토리를 직접 쓰는 구성도 어니언에서는 허용됩니다. Palermo가 '바깥 계층이 어떤 안쪽 계층이든 직접 호출할 수 있다'고 했기 때문입니다. 단순 조회가 많은 서비스에서 유용한 자유도이지만, 어디까지 허용할지를 정하지 않으면 업무 규칙이 UI로 흩어집니다.",
    caveat:
      "core와 infrastructure 폴더를 만들었다고 원칙이 지켜지는 게 아닙니다. 확인 방법은 Palermo의 네 번째 원칙 그 자체입니다. core만 따로 컴파일해 보세요. DB 드라이버나 웹 프레임워크가 없으면 빌드가 깨진다면, 결합 방향은 이미 바깥을 향하고 있는 것입니다. 폴더 구조는 그 사실을 보여 주지 않지만 빌드는 보여 줍니다. 이것이 어니언이 제시하는 가장 명확한 자가 진단입니다.",
  },

  code: {
    intro:
      "같은 주문 생성 업무를 어니언으로 구현합니다. 헥사고날·클린 예제와 비교해 보면 구조가 거의 같다는 것을 알게 될 텐데, 그게 정상입니다. Robert C. Martin도 이 셋이 '세부사항은 조금씩 다르지만 매우 비슷하다'고 했습니다. 어니언의 차이는 포트/어댑터 같은 전용 어휘를 쓰지 않고 '중심을 향하는 결합'이라는 원칙 하나로 설명한다는 점, 그리고 바깥 계층이 어떤 안쪽 계층이든 직접 호출할 수 있다는 자유도입니다.",

    howToRun:
      "Java는 core를 별도 Gradle 서브프로젝트(:core)로 두고 :infrastructure와 :web이 :core에 의존하게 구성합니다. 그러면 ./gradlew :core:build 로 인프라 없이 코어가 빌드되는 것을 직접 확인할 수 있고, 그게 Palermo의 네 번째 원칙을 검증하는 방법입니다. JavaScript는 main.js에서 인프라 → 서비스 → 라우터 순으로 조립한 뒤 node main.js로 실행합니다.",
    omitted: [
      "인증·인가",
      "동시성 제어 — 재고 확인과 차감 사이의 경쟁 상태",
      "트랜잭션 경계 — 어니언도 이 문제에 답을 주지 않습니다",
      "도메인 ↔ 저장 모델 매핑의 복잡한 경우",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상. core 패키지에는 스프링 의존이 없습니다.",
        files: [
      {
        path: "core/domain/Order.java",
        treePaths: ["core/domain/Order.java", "core/domain/Product.java"],
        lang: "java",
        does:
          "Palermo가 말한 '조직에 대한 진실을 모델링하는 상태와 행위의 조합'입니다. 중심입니다.",
        connects:
          "아무것도 의존하지 않습니다. 모든 바깥 계층이 이 타입을 참조합니다.",
        principle:
          "import가 JDK 표준뿐입니다. 재고 판정이 Product 안에, 주문 불변 조건이 Order 안에 있다는 점이 첫 번째 원칙 — '애플리케이션은 독립적인 객체 모델을 중심으로 만들어진다' — 의 실제 모습입니다. 이 모델이 getter 덩어리라면 폴더 구조가 어니언이어도 중심에 아무것도 없는 셈입니다.",
        production:
          "상태 전이가 많아지면 record의 불변성이 불편해집니다. 상태 머신을 별도로 두거나 가변 엔티티로 가는 선택지가 있고, 어느 쪽이든 중심에 있어야 한다는 점은 같습니다.",
        highlightLines: [4, 5, 6],
        highlightNote:
          "중심에 있는 파일의 import입니다. JDK 표준 외에는 없습니다.",
        code: `package com.example.oms.core.domain;

// 중심. JDK 표준 외에는 아무것도 import하지 않는다.
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record Order(
        String id, String mallId, String customerId,
        List<OrderLine> lines, long totalAmount,
        OrderStatus status, Instant createdAt
) {
    private static final long MAX_AMOUNT = 10_000_000L;

    public Order {
        if (lines == null || lines.isEmpty()) {
            throw new IllegalArgumentException("주문 항목이 비어 있습니다.");
        }
        if (totalAmount > MAX_AMOUNT) {
            throw new IllegalArgumentException("주문 한도 초과: " + totalAmount);
        }
    }

    public static Order create(String mallId, String customerId, List<OrderLine> lines) {
        long total = lines.stream().mapToLong(OrderLine::subtotal).sum();
        return new Order(UUID.randomUUID().toString(), mallId, customerId,
                List.copyOf(lines), total, OrderStatus.PENDING, Instant.now());
    }

    public Order confirm() {
        if (status != OrderStatus.PENDING) {
            throw new IllegalStateException("PENDING 상태에서만 확정할 수 있습니다.");
        }
        return new Order(id, mallId, customerId, lines, totalAmount,
                OrderStatus.CONFIRMED, createdAt);
    }
}

// ── core/domain/Product.java ───────────────────────────
package com.example.oms.core.domain;

public record Product(String id, long price, int stock) {
    /** 재고 판정은 상품이 안다. 서비스가 아니라 모델에 둔다. */
    public boolean canFulfill(int quantity) {
        return quantity > 0 && stock >= quantity;
    }

    public OrderLine orderLineOf(int quantity) {
        if (!canFulfill(quantity)) {
            throw new IllegalStateException(
                    id + " 재고 부족 (요청 " + quantity + ", 보유 " + stock + ")");
        }
        return new OrderLine(id, quantity, price);
    }
}`,
      },
      {
        path: "core/repository/OrderRepository.java + core/service/CreateOrderService.java",
        treePaths: [
          "core/repository/OrderRepository.java",
          "core/repository/ProductRepository.java",
          "core/service/CreateOrderService.java",
        ],
        lang: "java",
        does:
          "안쪽이 정의하는 인터페이스와, 그것을 사용하는 애플리케이션 서비스입니다.",
        connects:
          "서비스가 리포지토리 인터페이스를 주입받습니다. 구현은 infrastructure 모듈에 있고, 그 모듈이 core를 참조합니다.",
        principle:
          "두 번째와 세 번째 원칙이 이 두 파일에 있습니다. 인터페이스가 core 안에 선언되어 있고(두 번째), 구현하는 쪽이 core를 향해 의존합니다(세 번째). 서비스에는 스프링 어노테이션도 없습니다. 그래서 core 모듈만 따로 빌드하면 DB 드라이버 없이 컴파일되고, 그게 네 번째 원칙의 검증입니다.",
        production:
          "@Transactional을 어디에 붙일지가 어니언에서도 미해결입니다. core에 붙이면 코어가 스프링을 알게 되어 네 번째 원칙이 깨지고, 바깥에 붙이면 트랜잭션 경계를 바깥이 정합니다. 많은 팀이 core 바깥에 얇은 트랜잭션 래퍼를 두는 방식으로 타협합니다.",
        highlightLines: [10, 11, 12, 21, 22, 23],
        highlightNote:
          "저장 인터페이스가 core 안에 있다는 사실이 결합 방향을 정합니다.",
        code: `// ── core/repository/OrderRepository.java ──────────────
package com.example.oms.core.repository;

import com.example.oms.core.domain.Order;
import java.util.Optional;

// Palermo: "도메인 모델을 감싸는 첫 계층에는 보통
//           객체 저장과 조회 행위를 제공하는 인터페이스가 있다."
// 이 파일이 core 안에 있다는 사실이 결합 방향을 결정한다.
public interface OrderRepository {
    void save(Order order);
    Optional<Order> findById(String orderId);
}

// ── core/repository/ProductRepository.java ────────────
package com.example.oms.core.repository;

import com.example.oms.core.domain.Product;
import java.util.Optional;

public interface ProductRepository {
    Optional<Product> findById(String productId);
    void decreaseStock(String productId, int quantity);
}

// ── core/service/CreateOrderService.java ──────────────
package com.example.oms.core.service;

import com.example.oms.core.domain.*;
import com.example.oms.core.repository.*;

import java.util.ArrayList;
import java.util.List;

// 스프링 어노테이션이 없다. core 모듈은 스프링 없이 빌드된다.
public class CreateOrderService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public CreateOrderService(OrderRepository orderRepository,
                              ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    public Order create(String mallId, String customerId,
                        List<RequestedLine> requested) {
        List<OrderLine> lines = new ArrayList<>();

        for (RequestedLine r : requested) {
            Product product = productRepository.findById(r.productId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "존재하지 않는 상품: " + r.productId()));

            // 판정도 생성도 도메인 모델이 한다. 서비스는 순서만 정한다.
            lines.add(product.orderLineOf(r.quantity()));
        }

        Order order = Order.create(mallId, customerId, lines);
        orderRepository.save(order);

        for (OrderLine line : lines) {
            // 교육용 단순화: 확인과 차감 사이가 원자적이지 않다.
            productRepository.decreaseStock(line.productId(), line.quantity());
        }

        return order;
    }

    public record RequestedLine(String productId, int quantity) {}
}`,
      },
      {
        path: "infrastructure/jdbc/JdbcOrderRepository.java",
        lang: "java",
        does:
          "core가 정의한 인터페이스를 실제 저장 기술로 구현하고, 도메인 ↔ 저장 모델을 변환합니다.",
        connects:
          "core.repository를 import합니다. core는 이 클래스를 모릅니다. 스프링이 인터페이스 타입으로 주입합니다.",
        principle:
          "import 방향을 보세요. infrastructure가 core를 참조합니다. 레이어드에서는 정확히 반대였습니다. Palermo가 '데이터베이스는 중심이 아니다. 외부다'라는 소제목으로 말한 것이 이 import 한 줄의 방향입니다.",
        production:
          "여기 매핑이 실제 비용입니다. ORM 엔티티를 도메인으로 겸용하면 매핑이 사라지지만, 그러면 core가 jakarta.persistence를 참조하게 되어 네 번째 원칙이 깨집니다. core 모듈만 빌드하면 바로 드러나므로, 적어도 타협했는지 여부는 분명하게 알 수 있습니다.",
        highlightLines: [4, 5],
        highlightNote:
          "바깥의 구현이 안쪽의 인터페이스를 가져옵니다. 화살표가 안으로 향합니다.",
        code: `package com.example.oms.infrastructure.jdbc;

// 바깥(infrastructure)이 안쪽(core)을 import한다. 결합이 중심을 향한다.
import com.example.oms.core.domain.Order;
import com.example.oms.core.repository.OrderRepository;
import org.springframework.stereotype.Repository;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class JdbcOrderRepository implements OrderRepository {
    // 실제 구현에서는 JdbcTemplate이 들어온다.
    private final Map<String, OrderRow> rows = new ConcurrentHashMap<>();

    @Override
    public void save(Order order) {
        rows.put(order.id(), OrderRow.from(order));   // 도메인 → 저장 모델
    }

    @Override
    public Optional<Order> findById(String orderId) {
        return Optional.ofNullable(rows.get(orderId)).map(OrderRow::toDomain);
    }

    /** 저장 모델. 테이블 사정에 따라 바뀌며 가장자리에 머문다. */
    record OrderRow(String id, String mallId, String customerId,
                    long totalAmount, String status, String linesJson) {
        static OrderRow from(Order order) { /* ... 매핑 ... */ return null; }
        Order toDomain() { /* ... 매핑 ... */ return null; }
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
        path: "core/domain/order.js",
        lang: "javascript",
        does: "중심의 도메인 모델입니다. Java 예제와 같은 규칙을 담습니다.",
        connects: "아무것도 require하지 않습니다(표준 모듈 제외).",
        principle:
          "canFulfill과 orderLineOf가 product에 붙어 있다는 점을 보세요. 판정과 생성이 모델 쪽에 있습니다. 이것이 Palermo의 첫 번째 원칙인 '독립적인 객체 모델을 중심으로 만든다'의 구체적인 모습입니다.",
        production:
          "JavaScript에는 모듈 경계를 강제할 수단이 약합니다. dependency-cruiser로 'core는 infrastructure를 require할 수 없다' 규칙을 CI에 걸어 두는 것이 사실상 필수입니다. Java의 별도 모듈 분리만큼 강하지는 않지만 없는 것보다 훨씬 낫습니다.",
        highlightLines: [4],
        highlightNote:
          "중심 파일이 쓰는 것은 Node 표준 모듈 하나뿐입니다.",
        code: `'use strict';

// 중심. 표준 모듈 외에는 아무것도 가져오지 않는다.
const { randomUUID } = require('node:crypto');

const MAX_AMOUNT = 10000000;

function createProduct({ id, price, stock }) {
  return Object.freeze({
    id, price, stock,

    /** 재고 판정은 상품이 안다. */
    canFulfill(quantity) {
      return quantity > 0 && stock >= quantity;
    },

    orderLineOf(quantity) {
      if (!this.canFulfill(quantity)) {
        throw new Error(
          id + ' 재고 부족 (요청 ' + quantity + ', 보유 ' + stock + ')'
        );
      }
      return Object.freeze({ productId: id, quantity, unitPrice: price });
    },
  });
}

function createOrder({ mallId, customerId, lines }) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new TypeError('주문 항목이 비어 있습니다.');
  }
  const totalAmount = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  if (totalAmount > MAX_AMOUNT) {
    throw new RangeError('주문 한도 초과: ' + totalAmount);
  }

  return Object.freeze({
    id: randomUUID(),
    mallId, customerId,
    lines: Object.freeze(lines),
    totalAmount,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  });
}

module.exports = { createProduct, createOrder };`,
      },
      {
        path: "core/service/createOrderService.js",
        lang: "javascript",
        does: "유스케이스 절차를 조율합니다. 리포지토리 계약만 알고 구현은 모릅니다.",
        connects:
          "orderRepository와 productRepository를 인자로 받습니다. main.js가 무엇을 넘길지 정합니다.",
        principle:
          "require가 core 안쪽뿐입니다. express도 pg도 없습니다. 테스트에서 Map 기반 가짜 리포지토리 두 개만 넘기면 전체 유스케이스가 밀리초 단위로 돕니다.",
        production:
          "Java 예제와 마찬가지로 트랜잭션이 보이지 않습니다. 실제 DB를 쓴다면 바깥에서 트랜잭션으로 감싸거나, 리포지토리에 트랜잭션 컨텍스트를 넘기는 방식을 선택해야 합니다.",
        highlightLines: [3],
        highlightNote:
          "core 안쪽만 가져옵니다.",
        code: `'use strict';

const { createOrder } = require('../domain/order');   // core 안쪽만

function createOrderService({ orderRepository, productRepository }) {
  async function create({ mallId, customerId, requestedLines }) {
    const lines = [];

    for (const r of requestedLines) {
      const product = await productRepository.findById(r.productId);
      if (!product) {
        throw new TypeError('존재하지 않는 상품: ' + r.productId);
      }
      // 판정과 생성을 도메인 모델에 맡긴다.
      lines.push(product.orderLineOf(r.quantity));
    }

    const order = createOrder({ mallId, customerId, lines });
    await orderRepository.save(order);

    for (const line of lines) {
      // 교육용 단순화: 확인과 차감 사이가 원자적이지 않다.
      await productRepository.decreaseStock(line.productId, line.quantity);
    }

    return order;
  }

  return { create };
}

module.exports = { createOrderService };`,
      },
      {
        path: "infrastructure/inMemoryRepositories.js + main.js",
        lang: "javascript",
        does:
          "core가 정의한 계약을 구현하고, 가장자리에서 전체를 조립합니다.",
        connects:
          "infrastructure가 core/domain을 require합니다. main.js가 모든 것을 알고 연결합니다.",
        principle:
          "infrastructure 파일이 core를 require하는 방향이 핵심입니다. 그리고 main.js의 주석을 보면 UI가 서비스를 건너뛰고 리포지토리를 직접 쓰는 경로도 어니언에서는 허용된다는 점을 확인할 수 있습니다. Palermo가 part 3에서 '바깥 계층은 어떤 안쪽 계층이든 직접 호출할 수 있다'고 한 부분입니다.",
        production:
          "건너뛰기 허용은 양날의 검입니다. 단순 조회에서는 불필요한 서비스 계층을 없애 주지만, 범위를 정하지 않으면 업무 규칙이 컨트롤러로 흩어집니다. 보통 '조회는 허용, 변경은 반드시 서비스를 거친다'로 선을 긋습니다.",
        highlightLines: [4, 42, 43, 48],
        highlightNote:
          "바깥 구현이 core의 모델을 쓰고, 조립은 가장 바깥에서 합니다.",
        code: `// ── infrastructure/inMemoryRepositories.js ────────────
'use strict';
// 바깥이 안쪽을 가져온다. 결합이 중심을 향한다.
const { createProduct } = require('../core/domain/order');

function createInMemoryOrderRepository() {
  const rows = new Map();
  return {
    async save(order) {
      // 도메인 → 저장 모델. 실제로는 여기서 컬럼으로 펼친다.
      rows.set(order.id, { ...order, lines: JSON.stringify(order.lines) });
    },
    async findById(id) {
      const row = rows.get(id);
      return row ? { ...row, lines: JSON.parse(row.lines) } : null;
    },
  };
}

function createInMemoryProductRepository(seed) {
  const rows = new Map(seed.map((p) => [p.id, { ...p }]));
  return {
    async findById(id) {
      const row = rows.get(id);
      return row ? createProduct(row) : null;   // 저장 모델 → 도메인
    },
    async decreaseStock(id, quantity) {
      const row = rows.get(id);
      if (row) row.stock -= quantity;
    },
  };
}
module.exports = { createInMemoryOrderRepository, createInMemoryProductRepository };

// ── main.js (가장자리에서 조립) ────────────────────────
'use strict';
const express = require('express');
const { createOrderService } = require('./core/service/createOrderService');
const { createInMemoryOrderRepository, createInMemoryProductRepository } =
  require('./infrastructure/inMemoryRepositories');

const orderRepository = createInMemoryOrderRepository();
const productRepository = createInMemoryProductRepository([
  { id: 'P-1', price: 12000, stock: 50 },
  { id: 'P-2', price: 38000, stock: 3 },
]);

const service = createOrderService({ orderRepository, productRepository });

const app = express();
app.use(express.json());

app.post('/orders', async (req, res, next) => {
  try {
    const order = await service.create({
      mallId: req.body.mallId,
      customerId: req.body.customerId,
      requestedLines: req.body.lines,
    });
    res.status(201).json({ orderId: order.id, total: order.totalAmount });
  } catch (err) { next(err); }
});

// 어니언의 특징: 바깥이 어떤 안쪽 계층이든 직접 호출할 수 있다.
// 단순 조회는 서비스를 거치지 않고 리포지토리를 바로 쓴다.
app.get('/orders/:id', async (req, res) => {
  const order = await orderRepository.findById(req.params.id);
  if (!order) return res.status(404).json({ code: 'NOT_FOUND' });
  res.json(order);
});

app.listen(3000, () => console.log('listening on :3000'));`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "swap-orm",
      label: "ORM 교체",
      trigger:
        "주문 저장에 쓰던 JDBC 구현을 ORM 기반으로 전환합니다.",
      before:
        "core에 OrderRepository가 있고, infrastructure의 JdbcOrderRepository가 SQL을 실행합니다.",
      impactPoint: "주문 저장 계약을 유지하면서 인프라 계층에 ORM 구현을 추가하고 연결 대상을 바꿉니다.",
      touched: [
        {
          path: "infrastructure/orm/OrmOrderRepository.java",
          why: "기존 JDBC 구현을 대신할 저장소를 만들고 같은 계약으로 테스트합니다.",
        },
        { path: "infrastructure/orm/OrderEntity.java", why: "도메인 객체와 저장 모델 사이의 변환을 처리합니다." },
        { path: "인프라 의존성과 조립 설정", why: "ORM 의존성을 추가하고 새 구현을 주입합니다." },
      ],
      untouched: [
        { path: "core/**", why: "저장 방식에 따라 정해지는 타입이 계약에 없으면 업무 코드는 그대로 쓸 수 있습니다." },
        { path: "web/OrderController.java", why: "core의 인터페이스만 보기 때문입니다." },
      ],
      caveat:
        "'core는 전혀 안 바뀐다'가 깨지는 경우가 있습니다. ① ORM마다 트랜잭션·지연 로딩 동작이 달라서, 'save 호출 후 바로 findById하면 보인다' 같은 암묵적 가정에 서비스가 기대고 있었다면 그 가정이 깨집니다. ② 인터페이스에 findAllByStatusOrderByCreatedAt 같은 메서드가 쌓여 있었다면 새 ORM에서 비효율적일 수 있고, 그러면 계약을 다시 설계하게 됩니다. ③ 도메인 모델을 ORM 엔티티로 겸용하고 있었다면 core가 이미 ORM에 묶여 있으므로 이 시나리오 자체가 성립하지 않습니다. 세 번째는 core 모듈만 빌드해 보면 즉시 드러납니다.",
      condition:
        "core를 실제 빌드 모듈로 분리하고 그 모듈 의존성에 저장 기술이 없을 것. Palermo의 네 번째 원칙을 폴더가 아니라 빌드 설정으로 지킬 때만 이 보장이 성립합니다.",
      versus:
        "레이어드에서는 업무 계층이 데이터 접근 계층을 참조하므로 교체 영향이 위로 번질 통로가 열려 있습니다. 헥사고날·클린과는 실질적인 차이가 거의 없습니다. 셋 다 같은 방향 전환을 하기 때문이고, 그래서 Robert C. Martin이 이들을 통합해 하나의 아이디어로 정리했습니다.",
    },
    {
      id: "read-path",
      label: "목록 조회 최적화",
      trigger:
        "주문 목록 조회가 느려졌습니다. 도메인 모델로 재구성하는 비용이 크고, 화면에는 몇 개 필드만 필요합니다.",
      before:
        "모든 조회가 리포지토리를 통해 도메인 Order를 만들고, 서비스가 그것을 화면용으로 변환합니다.",
      impactPoint:
        "목록에 필요한 필드만 읽는 전용 쿼리를 추가합니다. 상태를 변경하는 서비스의 검증은 기존 경로에 남깁니다.",
      touched: [
        {
          path: "infrastructure/query/OrderListQuery.java (신규)",
          why: "필요한 컬럼만 뽑아 화면용 DTO로 바로 반환합니다. 도메인 모델을 거치지 않습니다.",
        },
        {
          path: "web/OrderController.java",
          why: "목록 조회만 새 쿼리 객체를 직접 호출합니다.",
        },
      ],
      untouched: [
        {
          path: "core/domain/**",
          why: "쓰기 경로의 규칙은 그대로입니다.",
        },
        {
          path: "core/service/CreateOrderService.java",
          why: "주문 생성 절차는 달라지지 않았습니다.",
        },
      ],
      caveat:
        "이 타협은 어니언의 원칙과 충돌하지 않습니다. Palermo가 '바깥 계층은 어떤 안쪽 계층이든 직접 호출할 수 있다'고 했고, 조회 전용 쿼리가 중심을 건너뛰는 것은 그 자유도 안에 있습니다. 다만 선을 긋지 않으면 위험합니다. '조회는 건너뛰기 허용, 상태를 바꾸는 작업은 반드시 서비스와 도메인을 거친다'를 명문화하지 않으면, 어느 순간 컨트롤러에서 UPDATE를 날리는 코드가 생깁니다. 그리고 이 분리를 체계화한 것이 바로 CQRS입니다. 즉 이 변경은 CQRS로 가는 첫걸음이고, 그 방향으로 더 갈지는 읽기 요구가 얼마나 더 갈라지는지에 달려 있습니다.",
      condition:
        "건너뛰기 허용 범위가 팀 규칙으로 정해져 있을 것. 그리고 읽기 전용임을 코드 수준에서 분명히 할 것(쿼리 객체가 쓰기 메서드를 갖지 않게).",
      versus:
        "클린 아키텍처는 원을 가로지르는 것을 더 엄격하게 봅니다. 같은 최적화를 하려면 조회 전용 유스케이스와 게이트웨이를 추가하는 쪽이 원문에 가깝습니다. 어니언은 이 유연함을 처음부터 허용한다는 점이 실무에서 체감되는 차이입니다.",
    },
  ],

  pros: [
    {
      claim: "원칙을 빌드 설정으로 검증할 수 있습니다",
      because:
        "Palermo의 네 번째 원칙 — '애플리케이션 코어 코드는 인프라와 분리해 컴파일하고 실행할 수 있다' — 은 테스트가 아니라 빌드로 확인됩니다. core 모듈만 빌드해 보면 끝입니다. 다른 구조들이 ArchUnit 테스트를 요구하는 것과 달리, 어니언은 자가 진단 방법을 원칙 안에 내장하고 있습니다.",
      unless:
        "폴더만 나누고 하나의 모듈로 두면 이 검증법이 사라집니다. 그러면 다른 구조들과 똑같이 규칙 테스트가 필요합니다.",
    },
    {
      claim: "도메인 모델이 중심이라는 점이 구조에 명시됩니다",
      because:
        "첫 번째 원칙이 '독립적인 객체 모델을 중심으로 만든다'입니다. 구조가 DB 테이블이 아니라 업무 개념에서 시작하므로, 모델에 행위를 모으는 설계가 자연스럽게 따라옵니다. 레이어드에서 흔한 빈약한 도메인 모델을 구조 자체가 밀어냅니다.",
      unless:
        "중심에 getter만 있는 클래스를 두면 원칙은 이름만 남습니다. 어니언은 모델을 중심에 '두라'고 할 뿐 '풍부하게 만들어라'를 강제하지는 못합니다.",
    },
    {
      claim: "바깥이 안쪽을 건너뛰어 호출할 수 있어 불필요한 계층이 안 생깁니다",
      because:
        "Palermo는 전통적 계층이 '바로 아래 계층만 호출할 수 있는' 것과 달리 어니언은 어떤 안쪽 계층이든 직접 호출할 수 있다고 했습니다. 단순 조회에 빈 껍데기 서비스를 만들 필요가 없습니다. Microsoft의 N계층 문서가 지적한 '아무 일도 안 하는 중간 계층' 문제를 구조가 미리 피합니다.",
      unless:
        "허용 범위를 정하지 않으면 업무 규칙이 UI로 흩어집니다. 자유도는 규칙이 있을 때만 이점입니다.",
    },
    {
      claim: "전용 어휘를 새로 배우지 않아도 됩니다",
      because:
        "포트, 어댑터, 인바운드, 인터랙터 같은 용어 없이 '중심을 향하는 결합'과 '안쪽이 인터페이스를 정의한다'는 두 문장으로 설명됩니다. 팀에 전파할 때 설명 비용이 가장 낮습니다.",
      unless:
        "어휘가 적다는 건 합의할 것이 적다는 뜻이 아니라, 이름 없이 판단해야 할 것이 많다는 뜻이기도 합니다. 애플리케이션 서비스 계층의 경계는 Palermo의 글에 명확히 정의되어 있지 않습니다.",
    },
  ],

  cons: [
    {
      claim: "계층의 이름과 경계가 원문에 충분히 정의되어 있지 않습니다",
      because:
        "Palermo의 세 편에는 'Domain Services'나 'Application Services'라는 이름이 등장하지 않습니다. 그는 중심의 도메인 모델, 첫 번째 바깥 계층의 리포지토리 인터페이스, 그리고 가장자리의 UI·인프라·테스트만 구체적으로 지목했습니다. 그 사이를 어떻게 채울지는 팀이 정해야 하고, 그래서 '어니언으로 했다'는 코드들이 서로 꽤 다릅니다.",
      unless:
        "클린 아키텍처의 Entities/Use Cases 구분을 빌려 와 쓰면 이 공백이 채워집니다. 실제로 많은 팀이 그렇게 합니다.",
    },
    {
      claim: "도메인 ↔ 저장 모델 매핑 비용은 그대로 남습니다",
      because:
        "중심의 모델이 저장 기술과 분리되어 있으려면 변환 코드가 필요합니다. 필드가 많아지면 매핑이 길어지고, 이것이 헥사고날·클린과 공통된 비용입니다. Palermo의 글은 이 비용을 명시적으로 다루지 않습니다.",
      unless:
        "ORM 엔티티를 도메인으로 겸용하면 사라지지만, 그러면 네 번째 원칙이 깨집니다. core 모듈만 빌드해 보면 바로 드러나므로 적어도 자기기만은 피할 수 있습니다.",
    },
    {
      claim: "건너뛰기 허용이 규율 없이 쓰이면 레이어드보다 혼란스러워집니다",
      because:
        "바깥이 어떤 안쪽이든 호출할 수 있다는 자유도는 '어디를 봐야 전체 절차를 알 수 있는가'를 모호하게 만듭니다. 주문 생성은 서비스를 거치는데 주문 취소는 컨트롤러에서 바로 도메인을 호출하는 코드가 섞이면, 읽는 사람이 매번 확인해야 합니다.",
      unless:
        "'상태를 바꾸는 작업은 반드시 서비스를 거친다' 같은 규칙 한 줄을 정하고 지키면 해결됩니다.",
    },
    {
      claim: "트랜잭션과 프레임워크 통합에 대한 답이 없습니다",
      because:
        "core를 프레임워크로부터 떼어 놓으면 @Transactional을 쓸 자리가 애매해집니다. core에 붙이면 네 번째 원칙이 깨지고, 바깥에 두면 유스케이스 경계와 트랜잭션 경계가 어긋날 수 있습니다. 헥사고날·클린과 공유하는 미해결 지점입니다.",
      unless:
        "core 바깥에 얇은 트랜잭션 데코레이터를 두는 방식이 비교적 깔끔합니다. 설정이 늘어나는 건 피할 수 없습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "도메인 모델에 행위를 모으는 설계를 하려는 팀",
        why: "구조가 모델을 중심에 두므로 DDD와 결이 맞습니다. 모델을 먼저 설계하고 나머지를 둘러싸는 흐름이 자연스럽습니다.",
      },
      {
        case: "저장 기술이 바뀔 가능성이 실제로 있는 시스템",
        why: "Palermo의 문제 제기 자체가 '데이터 접근은 2년쯤마다 바뀐다'입니다. 이 전제가 맞는 환경에서 투자가 회수됩니다.",
      },
      {
        case: "'우리 코어가 정말 독립적인가'를 증명해야 하는 상황",
        why: "core 모듈만 빌드하면 되는 검증법이 있습니다. 설계 리뷰나 외부 감사에서 말이 아니라 빌드 로그로 보여 줄 수 있습니다.",
      },
      {
        case: "읽기와 쓰기의 복잡도 차이가 큰 서비스",
        why: "건너뛰기가 허용되므로 단순 조회에 불필요한 계층을 만들지 않아도 됩니다. 클린보다 유연합니다.",
      },
    ],
    overkillWhen: [
      {
        case: "CRUD 위주로 도메인 규칙이 거의 없는 서비스",
        why: "중심에 둘 모델이 사실상 데이터 구조뿐이라면, 중심을 비워 둔 양파를 만드는 것입니다.",
      },
      {
        case: "core를 별도 모듈로 분리할 생각이 없는 경우",
        why: "어니언의 가장 큰 차별점인 '빌드로 검증 가능'이 사라집니다. 그러면 헥사고날이나 클린 중 팀에 익숙한 쪽을 쓰는 편이 어휘가 더 명확합니다.",
      },
      {
        case: "ORM 엔티티를 도메인 모델로 쓸 수밖에 없는 제약이 있는 경우",
        why: "중심이 이미 인프라에 묶여 있으므로 네 번째 원칙이 성립하지 않습니다.",
      },
      {
        case: "계층 경계에 대한 합의를 만들 시간이 없는 팀",
        why: "원문이 중간 계층들을 구체적으로 정의하지 않으므로, 합의 없이 시작하면 사람마다 다른 어니언이 쌓입니다.",
      },
    ],
    teamNeeds:
      "추가 운영 역량은 필요 없습니다. 필요한 것은 두 가지입니다. ① core를 실제 빌드 모듈로 분리하는 작업 — 이게 어니언의 핵심 검증 수단이므로 생략하면 의미가 반감됩니다. ② 건너뛰기 허용 범위에 대한 합의 — 보통 '조회는 허용, 변경은 서비스 필수'로 정합니다. 이 두 가지를 하면 나머지는 레이어드와 비슷한 수준의 숙련도로 운영됩니다.",
    smallProjectCost:
      "모듈 분리와 매핑 코드가 비용입니다. 엔드포인트 세 개짜리 서비스에서 Gradle 서브프로젝트를 나누면 빌드 설정만 늘어나고 얻는 게 없습니다. 작은 프로젝트에서는 패키지만 나누고 dependency-cruiser나 ArchUnit으로 방향만 고정하는 절충이 현실적입니다. 다만 그 상태는 헥사고날과 사실상 구분되지 않습니다.",
  },

  misconceptions: [
    {
      claim: "어니언은 클린 아키텍처의 다른 이름이다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "핵심은 같습니다. Robert C. Martin이 클린 아키텍처 글에서 어니언을 통합 대상 중 하나로 명시했고, 둘 다 '안쪽이 인터페이스를 정의하고 결합이 중심을 향한다'를 핵심으로 삼습니다. 다른 점은 두 가지입니다. ① 어니언은 도메인 모델이 중심이라는 점을 원칙 ①로 명시하는 반면, 클린은 Entities와 Use Cases를 구분하고 경계 데이터·Presenter 같은 통로를 더 자세히 규정합니다. ② 어니언은 바깥이 어떤 안쪽이든 직접 호출할 수 있다고 명시하는데, 클린은 경계를 가로지르는 것에 더 엄격합니다. 어휘와 강조점이 다르고 지향은 같습니다.",
    },
    {
      claim: "어니언은 레이어드의 계층 순서만 뒤집은 것이다.",
      verdict: "아니요",
      explanation:
        "순서를 바꾼 게 아니라 '인터페이스를 누가 소유하는가'를 바꾼 것입니다. 데이터 접근 계층을 맨 위로 올려도 여전히 업무 코드가 그것을 참조한다면 아무것도 달라지지 않습니다. Palermo의 두 번째 원칙이 '안쪽 계층이 인터페이스를 정의하고 바깥 계층이 구현한다'인 이유입니다. 그리고 어니언에는 레이어드에 없는 자유도가 하나 더 있습니다. 바깥이 바로 아래가 아닌 더 안쪽 계층도 직접 호출할 수 있습니다.",
    },
    {
      claim: "폴더를 core와 infrastructure로 나누면 어니언이다.",
      verdict: "아니요",
      explanation:
        "어니언에는 다른 구조들보다 명확한 검증법이 있습니다. Palermo의 네 번째 원칙 그대로, core만 따로 컴파일하고 실행해 보는 것입니다. core 빌드에 DB 드라이버나 웹 프레임워크가 필요하다면 결합은 이미 바깥을 향하고 있는 것이고, 폴더 이름은 그 사실을 가립니다. 폴더만 나눈 상태와 모듈을 실제로 분리한 상태는 전혀 다릅니다.",
    },
    {
      claim: "어니언에서는 UI가 반드시 애플리케이션 서비스를 거쳐야 한다.",
      verdict: "아니요",
      explanation:
        "Palermo는 part 3에서 어니언이 전통적 계층과 다른 점으로 '어떤 바깥 계층이든 어떤 안쪽 계층이든 직접 호출할 수 있다'를 들었습니다. 전통적 계층에서는 한 계층이 바로 아래 계층만 호출할 수 있다는 제약과 대비한 설명입니다. 그래서 단순 조회에서 컨트롤러가 리포지토리를 직접 쓰는 것은 어니언 안에서 정당합니다. 다만 이 자유도를 어디까지 쓸지는 팀이 선을 그어야 하고, 보통 '조회는 허용, 상태 변경은 서비스 필수'로 정합니다.",
    },
    {
      claim: "도메인 모델을 중심에 두었으니 데이터베이스 설계는 나중에 해도 된다.",
      verdict: "조건부",
      explanation:
        "Palermo는 '데이터베이스는 중심이 아니다. 외부다'라고 했고 구조적으로는 맞습니다. 메모리 구현으로 코어를 먼저 만들 수 있습니다. 하지만 저장소 선택은 트랜잭션 보장, 조회 성능, 동시성 제어 방식을 결정하고 그중 일부는 도메인 설계로 역류합니다. '재고 차감이 원자적이다'를 전제한 모델은 그 보장이 없는 저장소에서 다시 설계해야 합니다. 구조가 미뤄 주는 것은 '코드에 이름이 등장하는 시점'이지 '설계에 영향을 주는 시점'이 아닙니다.",
    },
  ],

  related: [
    {
      slug: "clean",
      relation:
        "Robert C. Martin이 어니언을 통합 대상으로 명시했습니다. 어니언의 네 원칙과 클린의 의존성 규칙이 사실상 같은 말이며, 클린이 경계 통로를 더 자세히 규정합니다.",
    },
    {
      slug: "hexagonal",
      relation:
        "Palermo 본인이 part 1에서 헥사고날을 언급하며 '인프라를 외부화하고 어댑터 코드를 써서 강하게 결합되지 않게 한다'는 전제를 공유한다고 밝혔습니다.",
    },
    {
      slug: "layered",
      relation:
        "어니언이 비판 대상으로 삼은 구조입니다. Palermo의 '가장 큰 위반자는 UI와 업무 로직이 데이터 접근에 결합되는 것'이라는 문장이 출발점입니다.",
    },
    {
      slug: "ddd",
      relation:
        "중심의 '독립적인 객체 모델'을 무엇으로 채울지에 대한 답입니다. 어니언이 배치를, DDD가 모델링을 담당합니다.",
    },
    {
      slug: "cqrs",
      relation:
        "읽기 경로가 중심을 건너뛰는 타협을 체계화한 것입니다. 어니언의 건너뛰기 허용이 자연스럽게 이어지는 방향입니다.",
    },
  ],

  takeaways: [
    "네 가지 원칙으로 요약됩니다. 독립적인 객체 모델이 중심, 안쪽이 인터페이스를 정의하고 바깥이 구현, 결합은 중심을 향함, 코어는 인프라 없이 컴파일·실행 가능.",
    "Palermo가 part 1에 단 소제목 그대로 '데이터베이스는 중심이 아니라 외부'입니다. 가장 자주 바뀌는 것을 가장 많은 코드가 의존하는 배치를 뒤집은 것입니다.",
    "네 번째 원칙이 자가 진단 도구입니다. core만 따로 빌드해 보세요. 빌드가 깨지면 폴더 이름이 무엇이든 결합은 바깥을 향하고 있습니다.",
    "전통적 계층과 달리 바깥 계층이 어떤 안쪽 계층이든 직접 호출할 수 있습니다. 조회 경로를 단순하게 가져갈 수 있는 자유도이지만, 허용 범위를 정하지 않으면 규칙이 흩어집니다.",
    "헥사고날·클린과 핵심이 같고 강조점만 다릅니다. 셋 중 무엇을 고를지보다, 결합 방향을 뒤집을지 말지가 실제 결정입니다.",
  ],

  quiz: [
    {
      question:
        "팀이 core/와 infrastructure/ 폴더로 코드를 나눴습니다. 어니언이 제대로 적용되었는지 Palermo의 원칙에 따라 가장 확실하게 확인하는 방법은?",
      options: [
        "core 폴더의 파일 개수가 infrastructure보다 많은지 확인한다.",
        "core만 따로 컴파일하고 실행해 본다. DB 드라이버나 웹 프레임워크가 필요하면 결합은 이미 바깥을 향하고 있다.",
        "리포지토리 인터페이스가 존재하는지 확인한다.",
        "UI가 서비스를 거쳐서만 리포지토리에 접근하는지 확인한다.",
      ],
      answerIndex: 1,
      explanation:
        "Palermo의 네 번째 핵심 원칙이 '모든 애플리케이션 코어 코드는 인프라와 분리해 컴파일하고 실행할 수 있다'입니다. 이것은 다른 구조들과 달리 빌드만으로 검증되는 원칙이고, 어니언의 가장 실용적인 자산입니다. 파일 개수는 무관하고, 리포지토리 인터페이스는 존재만으로는 아무것도 보장하지 않습니다(persistence 쪽에 있으면 방향은 그대로입니다). 네 번째 선택지는 오히려 틀렸습니다. Palermo는 어니언에서 '바깥 계층이 어떤 안쪽 계층이든 직접 호출할 수 있다'고 명시했으므로, UI가 리포지토리를 직접 호출하는 것 자체는 위반이 아닙니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "레이어드에서 어니언으로 옮기려 합니다. 가장 본질적인 변경은 무엇입니까?",
      options: [
        "데이터 접근 계층을 구조의 맨 위로 올린다.",
        "Service를 더 잘게 쪼개고 인터페이스를 늘린다.",
        "리포지토리 인터페이스의 소유권을 코어로 옮겨, 구현하는 쪽이 코어를 향해 의존하게 만든다.",
        "모든 계층 사이에 DTO를 추가해 직접 참조를 없앤다.",
      ],
      answerIndex: 2,
      explanation:
        "Palermo의 두 번째와 세 번째 원칙이 '안쪽 계층이 인터페이스를 정의하고 바깥 계층이 구현한다'와 '결합의 방향은 중심을 향한다'입니다. 인터페이스 파일이 어느 모듈에 있느냐가 전부입니다. 계층 순서를 바꾸는 것(첫 번째)은 의미가 없습니다. 업무 코드가 여전히 데이터 접근을 참조하면 순서와 무관하게 결합은 그대로이기 때문입니다. Service를 쪼개는 것(두 번째)은 클래스 개수를 늘릴 뿐 방향을 바꾸지 않습니다. DTO 추가(네 번째)는 데이터 결합을 줄이지만 타입 의존의 방향 자체를 뒤집지는 못합니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
    {
      question:
        "주문 목록 조회가 느려서, 컨트롤러가 서비스를 거치지 않고 조회 전용 쿼리 객체를 직접 호출하도록 바꾸려 합니다. 어니언 관점에서 맞는 판단은?",
      options: [
        "원칙 위반이다. 어니언에서는 반드시 바로 안쪽 계층만 호출해야 한다.",
        "허용된다. Palermo는 바깥 계층이 어떤 안쪽 계층이든 직접 호출할 수 있다고 했다. 다만 허용 범위를 팀이 정해 두지 않으면 업무 규칙이 흩어진다.",
        "허용되지만 성능 이점은 없으므로 할 이유가 없다.",
        "어니언을 포기하고 CQRS로 전면 전환해야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "Palermo는 part 3에서 어니언이 전통적 계층과 다른 점으로 '어떤 바깥 계층이든 어떤 안쪽 계층이든 직접 호출할 수 있다'를 들었습니다. 전통적 계층에서는 바로 아래 계층만 호출할 수 있다는 제약과 대비한 설명입니다. 따라서 조회 경로가 서비스와 도메인 재구성을 건너뛰는 것은 어니언 안에서 정당하고, 필요한 컬럼만 읽으므로 성능 이점도 실제로 있습니다. 중요한 건 선을 긋는 것입니다. 보통 '조회는 건너뛰기 허용, 상태를 바꾸는 작업은 반드시 서비스와 도메인을 거친다'로 정합니다. 참고로 이 변경은 CQRS의 출발점에 해당하지만, 전면 전환은 읽기 요구가 더 갈라질 때 검토할 일이지 지금 필요한 것이 아닙니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
  ],

  sources: [
    {
      title: "The Onion Architecture : part 1",
      author: "Jeffrey Palermo · 2008-07-29",
      url: "https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/",
      helpsWith: "어니언 아키텍처에서 도메인을 중심에 두고 인프라를 외부로 분리하는 이유를 다룹니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "The Onion Architecture : part 3",
      author: "Jeffrey Palermo · 2008-08-04",
      url: "https://jeffreypalermo.com/2008/08/the-onion-architecture-part-3/",
      helpsWith: "도메인 모델을 중심에 두는 어니언 아키텍처의 원칙을 정리합니다.",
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
      title: "N-tier architecture style",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/n-tier",
      helpsWith: "논리적 레이어와 물리적 티어의 차이, 티어 간 통신과 독립 확장의 비용을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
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
