import type { Architecture } from "../types";

export const verticalSlice: Architecture = {
  slug: "vertical-slice",
  title: "수직 슬라이스 아키텍처",
  englishTitle: "Vertical Slice Architecture",
  domain: "backend",
  category: "internal",
  difficulty: "core",
  concern: "code-structure",
  readingMinutes: 13,

  oneLiner:
    "주문 생성이나 주문 조회처럼 함께 변경되는 코드를 기능별로 묶고, 기능 사이의 결합을 줄이는 방식입니다.",
  solves:
    "기능 하나를 고치려고 Controller, Service, Repository, DTO 폴더를 번갈아 열어야 하고, 쓰지도 않는 추상화를 계층마다 통과해야 하는 상황을 해결합니다.",
  coreIdea:
    "Jimmy Bogard의 한 문장이 전부입니다. \"Minimize coupling between slices, and maximize coupling in a slice.\" 함께 바뀌는 코드를 한곳에 모으고, 따로 바뀌는 코드는 서로 모르게 둡니다. 그가 말한 \"couple along the axis of change\" — 변화의 축을 따라 묶는다는 뜻입니다.",
  classificationNote:
    "수직 슬라이스는 애플리케이션 내부의 코드 구성 방식입니다. 레이어드·헥사고날·클린과 같은 층위의 선택이며, 배포 단위를 나누는 MSA와는 다른 축입니다. 모놀리스 안에서도 수직 슬라이스를 쓸 수 있고, 마이크로서비스 하나의 내부를 수직 슬라이스로 구성할 수도 있습니다.",
  combinesWith: [
    {
      slug: "modular-monolith",
      note: "모듈 안을 수직 슬라이스로 구성하면 모듈 경계와 기능 경계가 자연스럽게 맞물립니다.",
    },
    {
      slug: "cqrs",
      note: "읽기 슬라이스와 쓰기 슬라이스를 따로 만드는 것이 수직 슬라이스에서는 자연스러운 귀결입니다.",
    },
    {
      slug: "ddd",
      note: "Bogard가 \"도메인 패턴이 애플리케이션 전체의 선택일 필요가 없다\"고 한 부분입니다. 복잡한 슬라이스만 도메인 모델을 쓰면 됩니다.",
    },
    {
      slug: "microservices",
      note: "서비스 하나의 내부 구조로 쓸 수 있습니다. 슬라이스가 커지면 그 선을 따라 서비스로 떼어내기도 쉽습니다.",
    },
  ],

  why: {
    scenario:
      "OMS에 '주문 취소' 기능을 추가하는 작업을 맡았습니다. 변경해야 할 파일을 세어 보니 OrderController, OrderService, OrderRepository, CancelOrderRequest, CancelOrderResponse, OrderMapper — 여섯 개 폴더를 오가야 합니다. 그런데 정작 취소 로직은 열 줄 남짓입니다. 반대로 OrderService 파일을 열면 생성, 조회, 취소, 반품이 뒤섞여 1,200줄입니다. 취소 하나를 고치려고 열었는데 생성 로직이 같은 파일에 있습니다.",
    badCode: {
      lang: "java",
      caption:
        "계층으로 나누면 하나의 기능이 여러 폴더에 흩어지고, 하나의 파일에는 서로 관계없는 기능이 쌓입니다. Bogard가 \"Controller MUST talk to a Service that MUST use a Repository\"라고 비꼰 구조입니다.",
      code: `// 기능 하나가 6개 폴더에 흩어진다
controller/OrderController.java   // 생성 + 조회 + 취소 + 반품
service/OrderService.java         // 생성 + 조회 + 취소 + 반품 (1,200줄)
repository/OrderRepository.java   // 모든 쿼리
dto/CancelOrderRequest.java
dto/CancelOrderResponse.java
mapper/OrderMapper.java

// 그리고 '주문 목록 조회'처럼 단순한 기능도
// 같은 길을 강제로 통과한다.
public class OrderService {
    public List<OrderDto> list(String mallId) {
        // 하는 일: repository 호출하고 DTO로 변환. 그게 전부.
        // 그런데 인터페이스와 구현체, 매퍼를 거쳐야 한다.
        return repository.findByMallId(mallId).stream()
                .map(mapper::toDto).toList();
    }
}`,
    },
    painPoints: [
      {
        title: "하나의 기능이 여러 폴더로 흩어집니다",
        detail:
          "리뷰어는 변경된 파일 목록만 보고는 무슨 기능이 바뀌었는지 알기 어렵습니다. 새로 온 사람이 '주문 취소가 어디 있어요?'라고 물으면 답이 여섯 개입니다.",
      },
      {
        title: "관계없는 기능이 같은 파일에 쌓입니다",
        detail:
          "계층별로 파일을 만들면 그 계층의 모든 기능이 한 파일로 모입니다. 주문 취소를 고치다가 주문 생성을 깨뜨릴 수 있고, 그래서 리뷰 범위가 불필요하게 넓어집니다.",
      },
      {
        title: "모든 기능이 같은 복잡도를 강요받습니다",
        detail:
          "Bogard는 이것을 \"Controller MUST talk to a Service that MUST use a Repository\"라고 표현했습니다. 단순 조회도, 복잡한 주문 생성도 똑같이 세 계층을 통과합니다. 단순한 쪽에는 낭비이고, 복잡한 쪽에는 부족합니다.",
      },
      {
        title: "추상화가 기능이 아니라 계층에 묶입니다",
        detail:
          "리포지토리 인터페이스를 바꾸면 그것을 쓰는 모든 기능이 영향을 받습니다. 사실은 기능 하나만 다른 쿼리가 필요한 상황인데도 그렇습니다.",
      },
    ],
    resolution:
      "자르는 방향을 90도 돌립니다. 계층이 아니라 기능으로 자르면, 주문 취소에 필요한 모든 것 — 요청 모델, 처리 로직, 응답 모델, 쿼리 — 이 features/cancelOrder/ 한 폴더에 들어갑니다. Bogard의 표현대로 \"most abstractions melt away\": 그 슬라이스에서만 쓰는 인터페이스는 만들 이유가 없어집니다. 그리고 각 슬라이스가 독립적이므로 \"each of our vertical slices can decide for itself how to best fulfill the request\" — 슬라이스마다 요청을 처리하는 방법을 스스로 고를 수 있습니다. 단순한 조회는 단순하게, 복잡한 생성은 도메인 모델을 써서. Bogard는 도메인 패턴이 \"no longer need to be an application-wide choice\"라고 썼습니다.",
  },

  components: [
    {
      name: "슬라이스 (feature 폴더)",
      role:
        "기능 하나에 필요한 모든 코드를 담는 단위입니다. 입력 모델, 처리, 출력 모델, 데이터 접근이 모두 여기 들어갑니다.",
      notResponsibleFor: [
        "다른 슬라이스의 동작",
        "애플리케이션 전체에 공통인 기술 설정",
      ],
      connects:
        "진입점(라우터)이 슬라이스의 핸들러를 호출합니다. 슬라이스끼리는 직접 참조하지 않는 것이 원칙입니다.",
      inOms:
        "features/createOrder/, features/cancelOrder/, features/listOrders/ 각각이 하나의 슬라이스입니다.",
    },
    {
      name: "핸들러 (슬라이스의 처리 코드)",
      role:
        "그 기능이 실제로 하는 일 전부입니다. 검증, 규칙 적용, 저장, 응답 구성이 한 함수 또는 한 클래스 안에서 끝날 수 있습니다.",
      notResponsibleFor: [
        "HTTP 프로토콜 세부사항(가능하면 얇은 어댑터가 처리)",
        "다른 기능의 로직",
      ],
      connects:
        "같은 슬라이스의 요청·응답 모델을 쓰고, 필요하면 공유 도메인 모델이나 인프라 접근 코드를 씁니다.",
      inOms:
        "CreateOrderHandler가 재고 확인부터 저장까지 다 합니다. CancelOrderHandler는 열 줄짜리입니다.",
    },
    {
      name: "요청·응답 모델",
      role:
        "그 기능만의 입력과 출력 모양입니다. 다른 기능과 공유하지 않기 때문에 한 기능의 응답 필드가 늘어도 다른 기능이 영향받지 않습니다.",
      notResponsibleFor: ["재사용", "전체 API의 일관성 보장"],
      connects: "핸들러와 진입점 사이에서만 쓰입니다.",
      inOms:
        "CreateOrderRequest / CreateOrderResponse는 createOrder 폴더 안에만 있습니다.",
    },
    {
      name: "공유 커널 (shared / common)",
      role:
        "여러 슬라이스가 정말로 같이 쓰는 것만 둡니다. 도메인 모델, 인증, 에러 처리, DB 연결 같은 것들입니다.",
      notResponsibleFor: [
        "모든 공통 코드의 수용 — 여기가 커지면 다시 레이어드가 됩니다",
      ],
      connects:
        "슬라이스가 공유 커널을 참조합니다. 반대 방향은 없습니다.",
      inOms:
        "Order 도메인 모델, DB 커넥션 풀, 공통 에러 응답 포맷.",
    },
  ],

  diagram: {
    runtimeHeading: "생성·취소·조회는 각자 필요한 코드만 거칩니다.",
    dependencyHeading: "세 기능은 서로를 참조하지 않고 필요한 공통 코드만 사용합니다.",
    cols: 3,
    rows: 3,
    nodes: [
      {
        colSpan: 3,
        icon: "router",
        id: "router",
        label: "라우터 / 진입점",
        shortLabel: "진입점",
        sublabel: "얇은 연결",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "URL과 슬라이스를 연결하기만 합니다. 로직을 담지 않습니다. Bogard는 컨트롤러를 \"required by our tools\"로 남는 것 중 하나로 들었습니다.",
      },
      {
        icon: "order",
        id: "create",
        label: "createOrder",
        shortLabel: "주문 생성",
        sublabel: "슬라이스 · 복잡",
        kind: "core",
        col: 0,
        row: 1,
        detail:
          "주문 생성 슬라이스입니다. 규칙이 많으므로 공유 도메인 모델을 쓰고, 재고 확인과 저장을 조율합니다. 슬라이스 안에서 가장 복잡한 축입니다.",
      },
      {
        icon: "undo",
        id: "cancel",
        label: "cancelOrder",
        shortLabel: "주문 취소",
        sublabel: "슬라이스 · 중간",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "취소 슬라이스입니다. 상태 전이 규칙만 확인하면 되므로 createOrder만큼 복잡하지 않습니다. 같은 수준의 구조를 강요받지 않습니다.",
      },
      {
        icon: "search",
        id: "list",
        label: "listOrders",
        shortLabel: "주문 목록",
        sublabel: "슬라이스 · 단순",
        kind: "core",
        col: 2,
        row: 1,
        detail:
          "조회 슬라이스입니다. 도메인 모델을 거치지 않고 필요한 컬럼만 바로 읽어 응답합니다. Bogard의 \"each of our vertical slices can decide for itself how to best fulfill the request\"가 여기서 보입니다.",
      },
      {
        icon: "model",
        id: "domain",
        label: "Order · Product",
        shortLabel: "도메인",
        sublabel: "공유 도메인",
        kind: "domain",
        col: 0,
        row: 2,
        detail:
          "여러 슬라이스가 실제로 공유하는 업무 규칙입니다. 모든 슬라이스가 쓰는 것은 아닙니다 — listOrders는 이것을 거치지 않습니다.",
      },
      {
        icon: "code",
        id: "shared",
        label: "db · errors · auth",
        shortLabel: "공통 코드",
        sublabel: "공유 커널",
        kind: "outbound",
        col: 1,
        row: 2,
        detail:
          "DB 커넥션, 공통 에러 포맷, 인증. 여기가 비대해지면 슬라이스 구조가 무너지고 사실상 레이어드로 돌아갑니다. 공유 커널의 크기가 이 구조의 건강 지표입니다.",
      },
      {
        icon: "db",
        id: "db",
        label: "PostgreSQL",
        shortLabel: "DB",
        sublabel: "외부",
        kind: "store",
        col: 2,
        row: 2,
        detail:
          "슬라이스마다 접근 방식이 다를 수 있습니다. createOrder는 트랜잭션과 도메인 매핑을 쓰고, listOrders는 조회 전용 쿼리를 바로 날릴 수 있습니다.",
      },
    ],
    groups: [
      {
        shortLabel: "기능별 처리",
        label: "슬라이스 — 서로 참조하지 않음",
        fromCol: 0,
        toCol: 2,
        fromRow: 1,
        toRow: 1,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "router", to: "create", kind: "runtime", label: "POST /orders" },
      { from: "router", to: "cancel", kind: "runtime", label: "POST /cancel" },
      { from: "router", to: "list", kind: "runtime", label: "GET /orders" },
      { from: "create", to: "domain", kind: "runtime", label: "규칙" },
      { from: "create", to: "shared", kind: "runtime" },
      { from: "cancel", to: "domain", kind: "runtime" },
      { from: "list", to: "shared", kind: "runtime", label: "조회 전용" },
      { from: "shared", to: "db", kind: "runtime" },
    ],
    dependencyEdges: [
      { from: "router", to: "create", kind: "dependency" },
      { from: "router", to: "cancel", kind: "dependency" },
      { from: "router", to: "list", kind: "dependency" },
      { from: "create", to: "domain", kind: "dependency" },
      { from: "create", to: "shared", kind: "dependency" },
      { from: "cancel", to: "domain", kind: "dependency" },
      { from: "list", to: "shared", kind: "dependency" },
    ],
    runtimeNote:
      "요청은 라우터에서 해당 슬라이스로 바로 들어가고, 그 슬라이스 안에서 끝납니다. 주목할 것은 세 슬라이스가 서로 다른 경로를 간다는 점입니다. listOrders는 도메인 모델을 거치지 않고, createOrder는 거칩니다. 레이어드라면 셋 다 같은 길을 지나야 합니다.",
    dependencyNote:
      "슬라이스 사이에 화살표가 없습니다. 이것이 \"Minimize coupling between slices\"의 모습입니다. 슬라이스 안에서는 반대로 결합이 강해도 괜찮습니다 — 같이 바뀌는 코드이기 때문입니다(\"maximize coupling in a slice\"). 공유 커널로 향하는 화살표만 있고 반대 방향은 없다는 점도 확인하세요. 공유 커널이 슬라이스를 알게 되는 순간 이 구조는 무너집니다.",
    altText:
      "상단 라우터 아래에 생성·취소·조회 슬라이스가 나란히 있습니다. 슬라이스끼리는 연결되지 않습니다. 생성과 취소는 도메인 모델을 사용하고 조회는 공유 커널로 바로 갑니다. 맨 아래에는 도메인 모델과 공유 커널, 데이터베이스가 있습니다.",
  },

  flow: [
    {
      action: "생성 경로 선택",
      trace: [["router", "create"]],
      id: "v1",
      title: "라우터가 슬라이스로 보냄",
      actor: "라우터",
      what: "URL과 메서드를 보고 해당 슬라이스의 핸들러를 호출합니다. 그 외에는 아무것도 하지 않습니다.",
      data: "HTTP 요청 그대로.",
      codeLocation: "src/routes.js 혹은 각 슬라이스의 @RestController",
      failure:
        "라우터에 공통 검증이나 변환 로직이 쌓이기 시작하면 그것이 새로운 계층이 됩니다.",
      highlight: "router",
    },
    {
      action: "생성 입력 검증",
      trace: [],
      id: "v2",
      title: "슬라이스가 입력을 자기 모델로 받음",
      actor: "createOrder 슬라이스",
      what: "CreateOrderRequest로 파싱하고 검증합니다. 이 모델은 이 슬라이스 밖에서 쓰이지 않습니다.",
      data: "JSON → CreateOrderRequest.",
      codeLocation: "features/createOrder/CreateOrderRequest.java",
      failure:
        "요청 모델을 여러 슬라이스가 공유하기 시작하면 한 기능의 필드 추가가 다른 기능을 흔듭니다.",
      highlight: "create",
    },
    {
      action: "규칙 적용과 저장",
      trace: [["create", "domain"], ["create", "shared"]],
      id: "v3",
      title: "핸들러가 기능 전체를 처리",
      actor: "CreateOrderHandler",
      what: "상품 조회, 재고 확인, 주문 생성, 저장을 한 자리에서 수행합니다. 복잡한 규칙은 공유 도메인 모델에 맡깁니다.",
      data: "Request → 도메인 객체 → 저장.",
      codeLocation: "features/createOrder/CreateOrderHandler.java",
      failure:
        "핸들러가 수백 줄로 커지는 것. 그때는 그 슬라이스 안에서 쪼개면 됩니다. 다른 슬라이스는 영향받지 않습니다.",
      highlight: "create",
    },
    {
      action: "목록 조회는 별도 경로",
      trace: [["router", "list"], ["list", "shared"]],
      id: "v4",
      title: "조회 슬라이스는 다른 길로",
      actor: "listOrders 슬라이스",
      what: "도메인 모델을 거치지 않고 필요한 컬럼만 읽어 바로 응답 모델로 만듭니다.",
      data: "SQL 결과 → OrderSummary 리스트.",
      codeLocation: "features/listOrders/ListOrdersHandler.java",
      failure:
        "읽기와 쓰기가 같은 테이블을 다르게 해석하면 불일치가 생깁니다. 규칙 판단이 조회 쪽에 복사되지 않도록 선을 그어야 합니다.",
      highlight: "list",
    },
    {
      action: "공통 DB 연결",
      trace: [["shared", "db"]],
      id: "v5",
      title: "공유 커널을 통해 DB 접근",
      actor: "공유 커널 → DB",
      what: "커넥션과 트랜잭션처럼 정말 공통인 것만 공유합니다.",
      data: "SQL.",
      codeLocation: "shared/db/connection.js",
      failure:
        "공유 커널에 '공통 서비스'가 쌓이는 것. 그 순간 슬라이스 독립성이 사라집니다.",
      highlight: "shared",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      { path: "features", depth: 1, kind: "dir", note: "기능별 슬라이스" },
      { path: "createOrder", depth: 2, kind: "dir" },
      { path: "CreateOrderRequest.java", depth: 3, kind: "file" },
      { path: "CreateOrderHandler.java", depth: 3, kind: "file" },
      { path: "CreateOrderResponse.java", depth: 3, kind: "file" },
      { path: "OrderWriteStore.java", depth: 3, kind: "file", note: "이 슬라이스 전용 저장" },
      { path: "cancelOrder", depth: 2, kind: "dir" },
      { path: "CancelOrderHandler.java", depth: 3, kind: "file", note: "짧아도 괜찮음" },
      { path: "listOrders", depth: 2, kind: "dir" },
      { path: "ListOrdersHandler.java", depth: 3, kind: "file", note: "쿼리를 직접 가짐" },
      { path: "OrderSummary.java", depth: 3, kind: "file" },
      { path: "shared", depth: 1, kind: "dir", note: "작게 유지해야 함" },
      { path: "domain/Order.java", depth: 2, kind: "file" },
      { path: "domain/Product.java", depth: 2, kind: "file" },
      { path: "db/Database.java", depth: 2, kind: "file" },
      { path: "web/ErrorResponse.java", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "폴더 이름이 기술이 아니라 기능인 이유",
        detail:
          "새로 온 사람이 '주문 취소가 어디 있어요?'라고 물으면 답이 하나입니다. 변경 PR의 파일 목록만 봐도 어떤 기능이 바뀌었는지 보입니다. 이것이 계층 분리로는 얻을 수 없는 가독성입니다.",
      },
      {
        title: "슬라이스마다 구조가 달라도 되는 이유",
        detail:
          "Bogard는 \"each of our vertical slices can decide for itself how to best fulfill the request\"라고 썼습니다. cancelOrder에 핸들러 하나만 있고 createOrder에 네 파일이 있는 것은 불일치가 아니라 의도입니다. 복잡도에 맞춘 것입니다.",
      },
      {
        title: "shared/를 작게 유지해야 하는 이유",
        detail:
          "여기가 커지면 모든 슬라이스가 그것을 참조하게 되고, 결국 '기능별 폴더를 가진 레이어드'가 됩니다. 실무적인 기준 하나: 두 슬라이스가 같은 코드를 쓴다고 해서 바로 shared로 올리지 말고, 세 번째 슬라이스가 같은 것을 요구할 때 올립니다.",
      },
      {
        title: "슬라이스가 저장 코드를 직접 가질 수 있는 이유",
        detail:
          "listOrders가 자기 쿼리를 갖고 있으면 그 화면의 요구가 바뀔 때 그 파일만 바뀝니다. 공용 리포지토리에 메서드를 하나 더 붙이면 그 리포지토리를 쓰는 모든 기능이 잠재적 영향권에 들어갑니다. 대신 쿼리 중복은 늘어납니다.",
      },
    ],
    alternatives:
      "슬라이스 폴더를 더 큰 단위로 묶는 구성도 흔합니다. features/order/create, features/order/cancel처럼 도메인으로 한 번 묶으면 기능 수가 많아져도 탐색이 쉽습니다. 또 슬라이스 안에서 다시 계층을 쓰는 것도 금지되지 않습니다 — 복잡한 슬라이스 하나만 안에서 핸들러/도메인/저장을 나누면 됩니다. 중요한 것은 그 결정이 슬라이스 단위로 내려진다는 점입니다.",
    caveat:
      "기능 이름으로 폴더를 만들었다고 수직 슬라이스가 되는 것은 아닙니다. 확인 방법은 두 가지입니다. ① 슬라이스가 서로를 import하는가 — createOrder가 cancelOrder의 코드를 부르고 있다면 경계가 이미 무너진 것입니다. ② shared/ 폴더가 얼마나 큰가 — 전체 코드의 대부분이 shared에 있고 슬라이스에는 얇은 호출만 있다면, 그것은 폴더 이름만 바꾼 레이어드입니다. 두 가지 모두 dependency-cruiser나 ArchUnit으로 CI에서 검사할 수 있습니다.",
  },

  code: {
    intro:
      "같은 주문 생성을 수직 슬라이스로 구현합니다. 레이어드 예제와 비교할 때 눈여겨볼 것은 파일 개수가 아니라 '한 기능을 고치려면 몇 개 폴더를 열어야 하는가'입니다. 또 조회 슬라이스가 생성 슬라이스와 전혀 다른 방식으로 구현된 것을 확인하세요. 그것이 이 구조가 허용하는 자유입니다.",

    howToRun:
      "features 아래 각 폴더가 자기 라우트를 등록하고, 앱 시작 시 그것들을 모읍니다. Java는 슬라이스마다 @RestController를 두고 컴포넌트 스캔에 맡깁니다. JavaScript는 각 슬라이스가 라우터를 export하고 app.js가 mount합니다.",
    omitted: [
      "인증·인가",
      "동시성 제어",
      "트랜잭션 경계 — 슬라이스 안에서 명시적으로 열어야 합니다",
      "입력 검증 라이브러리",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상. 패키지 구조만 바꾼 것이며 추가 라이브러리는 없습니다.",
        files: [
      {
        path: "features/createOrder/CreateOrderHandler.java",
        lang: "java",
        does:
          "주문 생성 기능 전체입니다. 요청 모델, 처리, 응답 모델이 같은 폴더에 있습니다.",
        connects:
          "같은 폴더의 CreateOrderRequest/Response, shared의 Order·Product 도메인 모델, shared의 Database.",
        principle:
          "이 기능을 고치려면 이 폴더만 열면 됩니다. 또 리포지토리 인터페이스가 없다는 점을 보세요. 이 슬라이스에서만 쓰는 저장 코드이므로 추상화할 이유가 없습니다. Bogard의 \"most abstractions melt away\"가 이 부분입니다. 테스트에서 대역이 필요하면 그때 가서 이 슬라이스 안에서만 인터페이스를 뽑으면 됩니다.",
        production:
          "트랜잭션이 없습니다. 실제로는 핸들러 메서드에 @Transactional을 붙이거나, 슬라이스 안에서 명시적으로 트랜잭션을 여는 코드를 써야 합니다. 재고 확인과 차감 사이의 경쟁 상태도 그대로 남아 있습니다.",
        highlightLines: [14, 25, 35, 39],
        highlightNote:
          "이 슬라이스가 리포지토리 인터페이스를 두지 않는 이유입니다.",
        code: `package com.example.oms.features.createOrder;

import com.example.oms.shared.domain.*;
import com.example.oms.shared.db.Database;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
public class CreateOrderHandler {
    // 이 슬라이스는 리포지토리 인터페이스를 두지 않는다.
    // 여기서만 쓰는 저장 코드라서 추상화할 이유가 없다.
    private final Database db;

    public CreateOrderHandler(Database db) {
        this.db = db;
    }

    @PostMapping("/orders")
    public CreateOrderResponse handle(@RequestBody CreateOrderRequest request) {
        List<OrderLine> lines = new ArrayList<>();

        for (CreateOrderRequest.Line requested : request.lines()) {
            Product product = db.findProduct(requested.productId());
            if (product == null) {
                throw new IllegalArgumentException(
                        "존재하지 않는 상품: " + requested.productId());
            }
            // 복잡한 규칙은 공유 도메인 모델에 맡긴다.
            lines.add(product.orderLineOf(requested.quantity()));
        }

        Order order = Order.create(request.mallId(), request.customerId(), lines);
        db.insertOrder(order);

        for (OrderLine line : lines) {
            // 교육용 단순화: 확인과 차감 사이가 원자적이지 않다.
            db.decreaseStock(line.productId(), line.quantity());
        }

        return new CreateOrderResponse(order.id(), order.totalAmount(),
                order.status().name());
    }
}

// ── features/createOrder/CreateOrderRequest.java ──────
package com.example.oms.features.createOrder;

import java.util.List;

// 이 슬라이스 밖에서는 쓰이지 않는다. 그래서 자유롭게 바꿀 수 있다.
public record CreateOrderRequest(
        String mallId, String customerId, List<Line> lines
) {
    public record Line(String productId, int quantity) {}
}

// ── features/createOrder/CreateOrderResponse.java ─────
package com.example.oms.features.createOrder;

public record CreateOrderResponse(String orderId, long totalAmount, String status) {}`,
      },
      {
        path: "features/listOrders/ListOrdersHandler.java",
        treePaths: ["features/listOrders/ListOrdersHandler.java", "features/listOrders/OrderSummary.java"],
        lang: "java",
        does:
          "주문 목록 조회 슬라이스입니다. 도메인 모델을 거치지 않고 필요한 컬럼만 읽습니다.",
        connects:
          "shared의 Database만 씁니다. createOrder 슬라이스와는 아무 연결이 없습니다.",
        principle:
          "같은 애플리케이션 안에서 createOrder와 완전히 다른 방식으로 구현되어 있다는 점이 핵심입니다. 레이어드라면 둘 다 Controller → Service → Repository를 지나야 했습니다. Bogard가 \"each of our vertical slices can decide for itself\"라고 한 자유가 이것입니다. 대신 이 슬라이스는 Order 도메인의 규칙을 전혀 적용하지 않으므로, 상태를 바꾸는 작업을 여기 넣으면 안 됩니다.",
        production:
          "페이징과 정렬이 없습니다. 또 조회 전용 모델이 쓰기 모델과 어긋날 수 있다는 점을 팀이 알고 있어야 합니다. 이 분리가 더 커지면 CQRS로 가는 길목입니다.",
        highlightLines: [20, 21, 22, 24, 36, 37],
        highlightNote:
          "도메인 모델도 리포지토리도 거치지 않고, 화면이 필요로 하는 모양으로 바로 읽는 부분입니다.",
        code: `package com.example.oms.features.listOrders;

import com.example.oms.shared.db.Database;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ListOrdersHandler {
    // 도메인 모델도, 리포지토리 인터페이스도 거치지 않는다.
    // 이 화면에 필요한 컬럼만 바로 읽는다.
    private final Database db;

    public ListOrdersHandler(Database db) {
        this.db = db;
    }

    @GetMapping("/orders")
    public List<OrderSummary> handle(@RequestParam String mallId) {
        return db.query(
                "SELECT id, total_amount, status, created_at "
                        + "FROM orders WHERE mall_id = ? ORDER BY created_at DESC",
                mallId,
                row -> new OrderSummary(
                        row.getString("id"),
                        row.getLong("total_amount"),
                        row.getString("status"),
                        row.getString("created_at")));
    }
}

// ── features/listOrders/OrderSummary.java ─────────────
package com.example.oms.features.listOrders;

// 화면이 필요로 하는 모양 그대로. Order 도메인 모델과 같을 필요가 없다.
public record OrderSummary(String orderId, long totalAmount,
                           String status, String createdAt) {}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript",
        stack: "Node.js 20+ · Express 5",
        files: [
      {
        path: "features/createOrder/index.js",
        lang: "javascript",
        does:
          "주문 생성 슬라이스 전체입니다. 라우터, 검증, 처리가 한 파일에 있습니다.",
        connects:
          "shared/domain/order를 쓰고, db를 인자로 받습니다. app.js가 이 라우터를 mount합니다.",
        principle:
          "파일 하나가 기능 하나입니다. 이 기능에 관한 질문의 답이 전부 여기 있습니다. 그리고 createRouter가 db를 인자로 받는 형태라서, 테스트에서는 가짜 db를 넘기면 됩니다 — 인터페이스 선언 없이도 의존성 주입이 됩니다.",
        production:
          "트랜잭션이 없고, 검증이 수동입니다. 실제로는 zod 같은 스키마 검증을 슬라이스 안에서 쓰고, db.transaction으로 감싸야 합니다.",
        highlightLines: [6, 7, 26, 27],
        highlightNote:
          "주입은 받되 인터페이스는 선언하지 않고, 복잡한 규칙만 공유 도메인에 맡기는 부분입니다.",
        code: `'use strict';

const express = require('express');
const { createOrder } = require('../../shared/domain/order');

// db를 인자로 받는다. 인터페이스를 선언하지 않아도 주입은 된다.
function createOrderRouter({ db }) {
  const router = express.Router();

  router.post('/orders', async (req, res, next) => {
    try {
      const { mallId, customerId, lines: requested } = req.body;

      if (!mallId || !Array.isArray(requested) || requested.length === 0) {
        return res.status(400).json({ code: 'INVALID_REQUEST' });
      }

      const lines = [];
      for (const r of requested) {
        const product = await db.findProduct(r.productId);
        if (!product) {
          return res.status(400).json({
            code: 'PRODUCT_NOT_FOUND', productId: r.productId,
          });
        }
        // 복잡한 규칙만 공유 도메인 모델에 맡긴다.
        lines.push(product.orderLineOf(r.quantity));
      }

      const order = createOrder({ mallId, customerId, lines });
      await db.insertOrder(order);

      for (const line of lines) {
        // 교육용 단순화: 확인과 차감 사이가 원자적이지 않다.
        await db.decreaseStock(line.productId, line.quantity);
      }

      res.status(201).json({
        orderId: order.id,
        totalAmount: order.totalAmount,
        status: order.status,
      });
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createOrderRouter };`,
      },
      {
        path: "features/listOrders/index.js + app.js",
        lang: "javascript",
        does:
          "조회 슬라이스와, 슬라이스들을 모으는 앱 진입점입니다.",
        connects:
          "listOrders는 db만 씁니다. app.js가 모든 슬라이스의 라우터를 모읍니다.",
        principle:
          "app.js를 보면 슬라이스 목록이 그대로 드러납니다. 기능이 하나 늘면 여기 한 줄이 늘고 폴더가 하나 생깁니다. 그 외 기존 파일은 건드리지 않습니다. 그리고 listOrders는 shared/domain을 require하지 않습니다 — 슬라이스마다 필요한 것만 가져옵니다.",
        production:
          "슬라이스가 수십 개가 되면 app.js의 등록이 길어집니다. 폴더를 읽어 자동 등록하는 방식도 있지만, 명시적인 목록이 주는 가시성을 잃습니다. 보통은 명시적인 쪽을 유지합니다.",
        highlightLines: [5, 6, 43, 44, 45, 46],
        highlightNote:
          "조회 슬라이스가 공유 도메인을 쓰지 않는다는 점과, 기능이 늘면 조립 지점에 한 줄이 느는 구조입니다.",
        code: `// ── features/listOrders/index.js ──────────────────────
'use strict';
const express = require('express');

// shared/domain을 require하지 않는다. 이 슬라이스에는 필요 없다.
function listOrdersRouter({ db }) {
  const router = express.Router();

  router.get('/orders', async (req, res, next) => {
    try {
      const rows = await db.query(
        'SELECT id, total_amount, status, created_at FROM orders ' +
          'WHERE mall_id = $1 ORDER BY created_at DESC LIMIT 50',
        [req.query.mallId]
      );
      // 화면이 원하는 모양으로 바로 만든다.
      res.json(rows.map((r) => ({
        orderId: r.id,
        totalAmount: Number(r.total_amount),
        status: r.status,
        createdAt: r.created_at,
      })));
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { listOrdersRouter };

// ── app.js ────────────────────────────────────────────
'use strict';
const express = require('express');
const { createDb } = require('./shared/db');
const { createOrderRouter } = require('./features/createOrder');
const { cancelOrderRouter } = require('./features/cancelOrder');
const { listOrdersRouter } = require('./features/listOrders');

const db = createDb();
const app = express();
app.use(express.json());

// 슬라이스 목록이 그대로 보인다. 기능이 늘면 여기 한 줄이 는다.
app.use(createOrderRouter({ db }));
app.use(cancelOrderRouter({ db }));
app.use(listOrdersRouter({ db }));

app.listen(3000, () => console.log('listening on :3000'));`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "new-feature",
      label: "반품 기능 추가",
      trigger: "'주문 반품' 기능을 새로 추가합니다.",
      before:
        "features/ 아래에 createOrder, cancelOrder, listOrders 세 슬라이스가 있습니다.",
      impactPoint: "반품 요청과 처리를 한 슬라이스에 모으고 애플리케이션에 등록합니다.",
      touched: [
        { path: "features/returnOrder/ (신규 폴더)", why: "요청 모델, 핸들러, 응답 모델이 여기 다 들어갑니다." },
        { path: "애플리케이션 진입점", why: "라우터를 직접 조립하는 JavaScript 예제는 app.js에 등록합니다." },
      ],
      untouched: [
        { path: "기존 주문 생성·취소·조회 슬라이스", why: "반품을 독립된 경로로 처리합니다." },
        { path: "shared/domain/Order.java", why: "기존 상태 전이만으로 반품을 표현할 수 있다고 가정합니다." },
      ],
      caveat:
        "반품에 새로운 주문 상태(RETURNED)가 필요하다면 shared/domain/Order는 반드시 바뀝니다. 그리고 그 변경은 Order를 쓰는 createOrder와 cancelOrder에도 전해집니다. 수직 슬라이스가 없애 주는 것은 '기술 계층을 가로지르는 변경'이지 '공유 도메인 개념의 변경'이 아닙니다. 또 조회 화면에 반품 상태를 표시해야 한다면 listOrders도 바뀝니다. 기능 추가가 정말 한 폴더로 끝나는 경우는 생각보다 적고, 그래도 레이어드보다는 범위가 좁습니다.",
      condition:
        "shared/가 작을 것. 공유 커널이 비대하면 거의 모든 기능 추가가 공유 코드를 건드리게 되어 이점이 사라집니다.",
      versus:
        "레이어드라면 Controller, Service, Repository, DTO 네 곳을 열어야 하고, 그중 Service와 Repository는 다른 기능도 쓰는 파일이라 리뷰 범위가 넓어집니다. 헥사고날·클린이라면 포트와 어댑터까지 더 생깁니다.",
    },
    {
      id: "one-slice-query",
      label: "목록 조회 개선",
      trigger:
        "주문 목록 화면만 성능 문제가 생겨서 전용 인덱스와 다른 쿼리가 필요합니다. 다른 기능에는 영향이 없어야 합니다.",
      before:
        "listOrders 슬라이스가 자기 SQL을 직접 들고 있습니다.",
      impactPoint: "조회 슬라이스에서 SQL을 바꾸고 데이터베이스 마이그레이션으로 인덱스를 추가합니다.",
      touched: [
        {
          path: "features/listOrders/ListOrdersHandler.java",
          why: "조회 조건과 정렬 순서에 맞게 SQL을 바꿉니다. JavaScript 구현에서는 같은 슬라이스의 index.js에 해당합니다.",
        },
        { path: "DB 인덱스 마이그레이션", why: "실행 계획을 확인하고 인덱스를 추가합니다. 쓰기 성능도 함께 측정합니다." },
      ],
      untouched: [
        {
          path: "features/createOrder/**",
          why: "쓰기 경로는 다른 코드를 씁니다. 공용 리포지토리를 공유하지 않기 때문입니다.",
        },
        {
          path: "shared/db",
          why: "커넥션 수준만 공유하고 쿼리는 슬라이스가 갖고 있습니다.",
        },
      ],
      caveat:
        "DB 인덱스를 추가하면 그 테이블에 쓰는 모든 경로의 쓰기 비용이 올라갑니다. 코드 수준의 격리가 데이터 수준의 격리를 뜻하지는 않습니다. 또 쿼리를 슬라이스마다 들고 있으면 비슷한 쿼리가 중복되고, 컬럼 이름이 바뀔 때 흩어진 여러 곳을 고쳐야 합니다. Bogard 본인도 \"it does assume that your team understands code smells and refactoring\"이라고 단서를 달았습니다.",
      condition:
        "슬라이스가 자기 데이터 접근 코드를 갖고 있을 것. 모든 쿼리를 공용 리포지토리에 모아 두었다면 이 격리는 성립하지 않습니다.",
      versus:
        "레이어드에서 공용 OrderRepository에 메서드를 추가하면, 그 리포지토리를 쓰는 모든 기능이 잠재적 영향권에 들어갑니다. 실제로 깨지지 않더라도 리뷰어는 확인해야 합니다. 헥사고날·클린에서는 포트에 메서드를 추가하게 되어 같은 문제가 생깁니다.",
    },
  ],

  pros: [
    {
      claim: "기능 하나의 변경이 폴더 하나로 끝나는 경우가 많아집니다",
      because:
        "함께 바뀌는 코드가 함께 있기 때문입니다. Bogard가 \"couple along the axis of change\"라고 한 것이 그 뜻입니다. PR의 파일 목록이 곧 '무엇이 바뀌었는가'의 설명이 됩니다.",
      unless:
        "공유 커널이 비대하면 거의 모든 변경이 공유 코드를 건드리게 되어 이 효과가 사라집니다.",
    },
    {
      claim: "기능마다 복잡도에 맞는 구조를 고를 수 있습니다",
      because:
        "슬라이스가 서로 독립적이므로, 단순 조회를 세 계층에 통과시킬 필요가 없고 복잡한 생성에만 도메인 모델을 쓸 수 있습니다. Bogard는 도메인 패턴이 \"no longer need to be an application-wide choice\"라고 썼습니다.",
      unless:
        "팀이 '일관성'을 이유로 모든 슬라이스에 같은 템플릿을 강제하면, 폴더만 기능 이름인 레이어드가 됩니다.",
    },
    {
      claim: "불필요한 추상화가 줄어듭니다",
      because:
        "구현체가 하나뿐인 인터페이스는 슬라이스 안에서 만들 이유가 없습니다. Bogard의 \"most abstractions melt away\"입니다. 필요해지는 순간 그 슬라이스 안에서만 뽑으면 되고, 다른 슬라이스는 모릅니다.",
      unless:
        "저장소 교체나 외부 연동 대역이 전역적으로 필요한 상황이라면 추상화가 다시 필요해집니다. 그때는 헥사고날 쪽 접근이 맞습니다.",
    },
    {
      claim: "나중에 서비스로 떼어내기 쉬운 선이 생깁니다",
      because:
        "슬라이스가 서로 참조하지 않으면 그 경계가 곧 추출 가능한 선입니다. 모듈형 모놀리스나 마이크로서비스로 가는 길이 이미 그려져 있는 셈입니다.",
      unless:
        "슬라이스들이 같은 테이블을 직접 읽고 쓰고 있다면 코드는 분리돼 있어도 데이터가 묶여 있어서 떼어낼 수 없습니다.",
    },
  ],

  cons: [
    {
      claim: "중복이 늘어나고, 어디까지 허용할지 판단이 필요합니다",
      because:
        "슬라이스마다 자기 쿼리와 자기 모델을 가지면 비슷한 코드가 여러 번 나타납니다. 컬럼 이름이 바뀔 때 흩어진 여러 곳을 고쳐야 하고, 어떤 중복이 '같이 바뀔 것'이고 어떤 중복이 '우연히 같은 것'인지 매번 판단해야 합니다.",
      unless:
        "세 번째 슬라이스가 같은 것을 요구할 때만 공유로 올린다는 식의 팀 규칙을 정하면 판단 비용이 줄어듭니다.",
    },
    {
      claim: "팀의 리팩터링 숙련도에 많이 기댑니다",
      because:
        "Bogard 본인이 단서를 달았습니다. \"it does assume that your team understands code smells and refactoring.\" 처음에는 단순하게 쓰다가 복잡해지면 슬라이스 안에서 쪼개는 것이 전제인데, 쪼개야 할 시점을 놓치면 500줄짜리 핸들러가 쌓입니다.",
      unless:
        "슬라이스 하나의 크기에 상한을 두거나, 리뷰에서 핸들러 길이를 보는 습관을 만들면 완화됩니다.",
    },
    {
      claim: "전역적인 규칙 변경이 흩어진 곳을 건드립니다",
      because:
        "'모든 응답에 요청 ID를 넣는다' 같은 횡단 요구가 생기면, 레이어드에서는 한 계층만 고치면 되는 일이 수직 슬라이스에서는 모든 슬라이스에 닿을 수 있습니다.",
      unless:
        "미들웨어나 필터처럼 진입점에서 가로채는 자리를 확보해 두면 대부분의 횡단 관심사는 거기서 처리됩니다.",
    },
    {
      claim: "경계가 코드 수준에만 있고 데이터는 여전히 공유됩니다",
      because:
        "슬라이스들이 결국 같은 테이블을 읽고 씁니다. 코드가 분리되어 있다고 해서 스키마 변경의 영향이 분리되지는 않습니다.",
      unless:
        "모듈형 모놀리스처럼 모듈별 스키마 소유를 함께 도입하면 데이터 경계도 생깁니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "기능 단위로 작업이 배정되고 기능별 배포 주기가 다른 팀",
        why: "작업 단위와 코드 단위가 일치해서 충돌과 리뷰 범위가 줄어듭니다.",
      },
      {
        case: "기능마다 복잡도 차이가 큰 서비스",
        why: "단순한 조회와 복잡한 주문 생성을 같은 틀에 넣지 않아도 됩니다.",
      },
      {
        case: "레이어드에서 Service 파일이 수천 줄로 자란 코드베이스",
        why: "기존 코드를 한 번에 바꾸지 않고, 새 기능부터 슬라이스로 추가하며 점진적으로 옮길 수 있습니다.",
      },
      {
        case: "나중에 일부 기능을 서비스로 떼어낼 가능성이 있는 시스템",
        why: "슬라이스 경계가 추출 후보선이 됩니다.",
      },
    ],
    overkillWhen: [
      {
        case: "기능이 열 개 미만이고 전부 비슷한 CRUD인 경우",
        why: "슬라이스마다 같은 코드를 복사하는 결과만 남습니다. 레이어드가 더 짧습니다.",
      },
      {
        case: "저장 기술 교체나 외부 연동 대역이 핵심 요구인 경우",
        why: "슬라이스 단위 추상화는 전역 교체에 도움이 되지 않습니다. 헥사고날 쪽이 맞습니다.",
      },
      {
        case: "모든 코드에 같은 템플릿을 요구하는 조직",
        why: "슬라이스마다 다르게 해도 된다는 자유가 이 구조의 핵심인데, 그것을 쓸 수 없다면 얻는 게 거의 없습니다.",
      },
      {
        case: "리팩터링 문화가 자리잡지 않은 팀",
        why: "Bogard가 전제로 든 조건이 충족되지 않으면 슬라이스가 거대한 절차 코드로 굳습니다.",
      },
    ],
    teamNeeds:
      "운영 역량은 추가로 필요하지 않습니다. 필요한 것은 판단 기준에 대한 합의입니다. ① 무엇을 shared로 올릴지 — 보통 '세 번째 사용처가 나타나면'으로 정합니다. ② 슬라이스가 커졌을 때 언제 쪼갤지 — 핸들러 길이나 분기 수에 느슨한 상한을 둡니다. ③ 슬라이스 간 직접 참조 금지 — 이것은 린트 규칙으로 강제할 수 있습니다.",
    smallProjectCost:
      "비용이 거의 없습니다. 오히려 작은 프로젝트에서 가장 저렴한 구조일 수 있습니다. 계층도 인터페이스도 만들지 않고 기능 폴더만 만들면 되기 때문입니다. 다만 기능이 전부 똑같은 CRUD라면 슬라이스마다 같은 코드가 반복되므로 레이어드가 더 짧습니다.",
  },

  misconceptions: [
    {
      claim: "수직 슬라이스는 계층을 완전히 없애는 것이다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "Bogard는 \"we started building our architectures around vertical slices instead of layers\"라고 했고 \"most abstractions melt away\"라고도 했지만, 모든 추상화가 사라진다고 하지는 않았습니다. 그는 \"Sometimes these are still required by our tools (like controllers or ORM units-of-work)\"라고 명시했습니다. 그리고 복잡한 슬라이스 안에서는 여전히 계층을 쓸 수 있습니다. 차이는 그 결정이 애플리케이션 전체가 아니라 슬라이스 단위로 내려진다는 점입니다.",
    },
    {
      claim: "슬라이스 안에서는 결합이 높아도 되니까 코드 품질을 신경 쓰지 않아도 된다.",
      verdict: "아니요",
      explanation:
        "\"maximize coupling in a slice\"는 '슬라이스 안의 코드끼리는 서로 알아도 된다'는 뜻이지 '아무렇게나 써도 된다'는 뜻이 아닙니다. Bogard의 전제가 바로 품질 관리입니다 — \"it does assume that your team understands code smells and refactoring.\" 단순하게 시작해서 냄새가 나면 그 슬라이스 안에서 리팩터링하는 것이 이 방식의 작동 조건입니다. 그 단계를 빼면 거대한 절차 코드가 기능 수만큼 생깁니다.",
    },
    {
      claim: "기능별로 폴더를 만들었으면 수직 슬라이스다.",
      verdict: "아니요",
      explanation:
        "두 가지를 확인해야 합니다. ① 슬라이스끼리 서로를 참조하는가. createOrder가 cancelOrder의 코드를 호출한다면 경계가 이미 없습니다. ② shared/ 폴더가 얼마나 큰가. 핵심 로직이 전부 shared의 공통 서비스에 있고 슬라이스에는 호출 한 줄만 있다면, 폴더 이름만 바꾼 레이어드입니다. 두 가지 모두 dependency-cruiser나 ArchUnit으로 CI에서 자동 검사할 수 있고, 검사 없이 '그렇게 하기로 했다'만으로는 유지되지 않습니다.",
    },
    {
      claim: "수직 슬라이스는 마이크로서비스의 모놀리스 버전이다.",
      verdict: "조건부",
      explanation:
        "슬라이스 경계가 나중에 서비스로 떼어낼 선이 될 수 있다는 점에서는 관련이 있습니다. 하지만 둘은 다른 축의 결정입니다. 수직 슬라이스는 하나의 배포 단위 안에서 코드를 어떻게 자를지의 문제이고, 마이크로서비스는 배포와 운영 단위를 나눌지의 문제입니다. 그리고 결정적인 차이가 있습니다. 수직 슬라이스의 슬라이스들은 보통 같은 데이터베이스를 공유합니다. 마이크로서비스는 Fowler의 표현대로 \"letting each service manage its own database\"를 선호합니다. 데이터를 나누지 않으면 코드만 나눈 것입니다.",
    },
  ],

  related: [
    {
      slug: "layered",
      relation:
        "수직 슬라이스가 대안으로 제시된 구조입니다. 자르는 방향이 90도 다릅니다.",
    },
    {
      slug: "hexagonal",
      relation:
        "추상화를 보는 관점이 반대입니다. 헥사고날은 경계마다 포트를 두고, 수직 슬라이스는 필요할 때까지 두지 않습니다. 슬라이스 안에서 헥사고날을 쓰는 혼합도 가능합니다.",
    },
    {
      slug: "modular-monolith",
      relation:
        "모듈 안을 수직 슬라이스로 구성하면 기능 경계와 모듈 경계가 맞물립니다. 수직 슬라이스가 코드 배치, 모듈형 모놀리스가 데이터와 배포 경계를 담당합니다.",
    },
    {
      slug: "cqrs",
      relation:
        "읽기와 쓰기를 다른 슬라이스로 나누는 것이 자연스러운 귀결입니다. listOrders가 도메인을 거치지 않는 예제가 그 출발점입니다.",
    },
    {
      slug: "ddd",
      relation:
        "Bogard가 말한 '도메인 패턴은 애플리케이션 전체의 선택일 필요가 없다'는 부분이 접점입니다. 복잡한 슬라이스만 도메인 모델을 쓰면 됩니다.",
    },
  ],

  takeaways: [
    "한 문장으로 요약됩니다. \"Minimize coupling between slices, and maximize coupling in a slice.\" 함께 바뀌는 코드를 한곳에 모읍니다.",
    "기능마다 구조가 달라도 됩니다. 단순 조회는 쿼리 하나로, 복잡한 생성은 도메인 모델로. 이것이 레이어드가 줄 수 없는 자유입니다.",
    "불필요한 추상화가 줄지만, 중복은 늘어납니다. 어떤 중복을 공유로 올릴지에 대한 팀 규칙이 필요합니다.",
    "공유 커널(shared/)의 크기가 이 구조의 건강 지표입니다. 커지면 폴더 이름만 바뀐 레이어드가 됩니다.",
    "Bogard 본인이 전제를 달았습니다. 팀이 코드 냄새와 리팩터링을 이해해야 작동합니다. 단순하게 시작해서 때가 되면 쪼개는 것이 이 방식의 작동 방식입니다.",
  ],

  quiz: [
    {
      question:
        "수직 슬라이스로 전환한 팀의 코드를 보니, features/ 아래 기능별 폴더가 있지만 각 핸들러는 shared/services/OrderService의 메서드를 한 줄 호출하는 것이 전부입니다. 이 상태를 가장 정확하게 설명한 것은?",
      options: [
        "올바른 수직 슬라이스다. 폴더가 기능별로 나뉘어 있기 때문이다.",
        "공유 커널에 로직이 모여 있으므로 사실상 레이어드이며, 기능별 폴더는 이름만 바꾼 것이다.",
        "슬라이스가 서로 참조하지 않으므로 문제없다.",
        "shared를 쓰는 것은 금지이므로 모든 코드를 슬라이스로 복사해야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "수직 슬라이스의 핵심은 폴더 이름이 아니라 '함께 바뀌는 코드가 함께 있는가'입니다. 로직이 전부 공유 서비스에 있다면, 기능 하나를 고칠 때 여전히 공유 파일을 열어야 하고 그 파일은 다른 기능도 씁니다. 바뀐 것이 없습니다. 다만 네 번째 선택지도 틀렸습니다 — shared 자체가 금지인 것이 아니라, 정말 공통인 것(도메인 모델, DB 연결, 에러 포맷)만 두고 작게 유지하는 것이 요령입니다. 실무 기준으로는 '세 번째 사용처가 나타나면 공유로 올린다' 정도를 씁니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "같은 애플리케이션 안에서 listOrders 슬라이스는 SQL을 직접 쓰고, createOrder 슬라이스는 도메인 모델을 거칩니다. 리뷰에서 '일관성이 없다'는 지적이 나왔습니다. 가장 적절한 답은?",
      options: [
        "맞는 지적이다. 두 슬라이스 모두 도메인 모델을 거치도록 통일해야 한다.",
        "Bogard가 말한 '각 슬라이스가 요청을 처리할 최선의 방법을 스스로 정한다'에 해당하므로 의도된 차이다. 다만 조회 슬라이스가 상태를 바꾸지 않는다는 선은 지켜야 한다.",
        "맞는 지적이다. 두 슬라이스 모두 SQL을 직접 쓰도록 통일해야 한다.",
        "일관성 문제이므로 두 슬라이스를 하나로 합쳐야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "Bogard는 \"each of our vertical slices can decide for itself how to best fulfill the request\"라고 했고, 도메인 패턴이 \"no longer need to be an application-wide choice\"라고 썼습니다. 복잡도가 다른 기능에 같은 구조를 강요하지 않는 것이 이 아키텍처가 주는 이점 자체입니다. 통일하자는 선택지들은 그 이점을 버리는 것입니다. 다만 자유에는 선이 있습니다. 조회 슬라이스가 도메인 규칙을 건너뛰는 것은 괜찮지만, 거기서 상태를 바꾸는 쿼리를 날리기 시작하면 업무 규칙이 흩어집니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "수직 슬라이스로 구성한 모놀리스에서 listOrders 슬라이스를 별도 서비스로 떼어내려 합니다. 코드는 이미 독립적입니다. 실제로 가장 먼저 막히는 지점은?",
      options: [
        "슬라이스 코드가 너무 짧아서 서비스로 만들 가치가 없다.",
        "라우터 등록을 고쳐야 한다.",
        "모든 슬라이스가 같은 데이터베이스와 테이블을 공유하고 있어서, 코드를 떼어내도 데이터가 묶여 있다.",
        "응답 모델을 다시 설계해야 한다.",
      ],
      answerIndex: 2,
      explanation:
        "수직 슬라이스가 주는 경계는 코드 수준입니다. 슬라이스들이 보통 같은 DB와 테이블을 쓰기 때문에, 코드를 떼어내도 두 서비스가 같은 테이블을 읽고 쓰는 상태가 됩니다. Fowler는 마이크로서비스의 특징 중 하나로 \"letting each service manage its own database\"를 들었는데, 그 조건이 충족되지 않는 것입니다. 데이터 소유를 나누는 작업이 실제 비용의 대부분이고, 그래서 모듈형 모놀리스가 모듈별 스키마 소유를 함께 다루는 것입니다. 라우터 등록과 응답 모델은 사소하고, 슬라이스의 길이는 분리 가능성과 관계없습니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "Vertical Slice Architecture",
      author: "Jimmy Bogard · 2018-04-19",
      url: "https://www.jimmybogard.com/vertical-slice-architecture/",
      helpsWith: "요청별로 변경이 모이도록 코드를 구성하고 슬라이스 사이의 결합을 줄이는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
    },
    {
      title: "Microservices",
      author: "James Lewis, Martin Fowler · 2014-03-25",
      url: "https://martinfowler.com/articles/microservices.html",
      helpsWith: "독립 배포, 업무 역량에 따른 서비스 분리, 데이터 소유권과 자동화의 관계를 다룹니다.",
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
