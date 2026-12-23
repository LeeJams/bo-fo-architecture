import type { Architecture } from "../types";

export const layered: Architecture = {
  slug: "layered",
  title: "레이어드 아키텍처",
  englishTitle: "Layered Architecture",
  domain: "backend",
  category: "internal",
  difficulty: "intro",
  concern: "code-structure",
  readingMinutes: 18,

  oneLiner:
    "표현, 업무 규칙, 데이터 접근처럼 책임에 따라 코드를 나누고 계층 사이의 호출 규칙을 정하는 구조입니다.",
  solves:
    "요청 처리, 업무 규칙, 데이터 접근이 한 덩어리로 섞여 있어서 어디를 고쳐야 할지 알 수 없고, 한 곳을 고치면 다른 곳이 깨지는 상황을 해결합니다.",
  coreIdea:
    "코드를 '무엇을 하는가'가 아니라 '어떤 종류의 일인가'로 묶습니다. HTTP를 다루는 코드, 업무 절차를 다루는 코드, 저장소를 다루는 코드를 각각 다른 계층에 두고, 의존은 항상 위에서 아래로만 흐르게 합니다.",
  classificationNote:
    "레이어드는 하나의 애플리케이션 '안에서' 코드를 나누는 방식입니다. 모놀리스냐 MSA냐 하는 배포 단위 선택과는 다른 층위이며, 모놀리스 내부도 MSA의 개별 서비스 내부도 레이어드로 구성할 수 있습니다.",
  combinesWith: [
    {
      slug: "monolith",
      note: "가장 흔한 조합입니다. 하나의 배포 단위 안을 계층으로 나눕니다.",
    },
    {
      slug: "modular-monolith",
      note: "모듈을 먼저 나누고, 각 모듈 내부를 레이어드로 구성합니다. Fowler는 계층이 커지면 상위를 도메인 모듈로 쪼개고 그 안을 계층화하라고 권합니다.",
    },
    {
      slug: "microservices",
      note: "개별 서비스 내부 구조로 레이어드를 쓰는 경우가 많습니다.",
    },
    {
      slug: "event-driven",
      note: "서비스 계층에서 이벤트를 발행하고, 별도의 리스너 계층을 두는 식으로 함께 씁니다.",
    },
  ],

  why: {
    scenario:
      "주문 생성 API를 처음 만들 때는 핸들러 하나에 전부 쓰는 게 가장 빠릅니다. HTTP 요청에서 값을 꺼내고, 재고를 조회하고, SQL을 날리고, 응답 JSON을 만듭니다. 기능이 하나일 때는 이게 문제가 되지 않습니다. 문제는 세 번째 요구사항이 들어올 때 시작됩니다.",
    badCode: {
      lang: "javascript",
      caption:
        "HTTP 처리, 업무 규칙, SQL, 외부 호출이 한 함수에 모여 있는 상태입니다. 동작은 합니다.",
      code: `app.post('/orders', async (req, res) => {
  // HTTP 관심사
  const { mallId, items, customerId } = req.body;
  if (!mallId || !items?.length) {
    return res.status(400).json({ message: 'invalid' });
  }

  // 업무 규칙
  let total = 0;
  for (const item of items) {
    const { rows } = await pool.query(
      'SELECT stock, price FROM products WHERE id = $1',
      [item.productId]
    );
    if (!rows[0] || rows[0].stock < item.qty) {
      return res.status(409).json({ message: 'out of stock' });
    }
    total += rows[0].price * item.qty;
  }
  if (total > 10000000) {
    return res.status(409).json({ message: 'limit exceeded' });
  }

  // 저장 + 외부 연동 + 응답 조립이 전부 여기에
  const { rows: saved } = await pool.query(
    'INSERT INTO orders (mall_id, customer_id, total) VALUES ($1,$2,$3) RETURNING id',
    [mallId, customerId, total]
  );
  await fetch('https://notify.example.com/send', {
    method: 'POST',
    body: JSON.stringify({ orderId: saved[0].id }),
  });
  res.status(201).json({ orderId: saved[0].id, total });
});`,
    },
    painPoints: [
      {
        title: "업무 규칙을 테스트하려면 HTTP와 DB가 함께 있어야 합니다",
        detail:
          "'1천만 원이 넘으면 거부한다'는 한 줄짜리 규칙을 확인하려고 서버를 띄우고 DB를 준비하고 HTTP 요청을 보냅니다. 테스트가 느려지면 사람들은 테스트를 덜 짜게 되고, 규칙은 검증 없이 쌓입니다.",
      },
      {
        title: "같은 업무를 다른 경로로 실행할 수 없습니다",
        detail:
          "엑셀 일괄 업로드로 주문을 생성해 달라는 요청이 들어옵니다. 업무 규칙이 HTTP 핸들러 안에 있으므로 복사해서 붙여넣게 되고, 두 벌이 된 규칙은 시간이 지나면 서로 달라집니다.",
      },
      {
        title: "저장소를 바꾸면 업무 규칙이 있는 파일을 건드려야 합니다",
        detail:
          "쿼리 한 줄만 바꾸는 작업인데 수정 대상 파일에 금액 한도 판단이 같이 들어 있습니다. 리뷰어는 이 PR이 업무 규칙을 바꾼 것인지 아닌지 코드를 전부 읽어야 알 수 있습니다.",
      },
      {
        title: "어디에 코드를 써야 할지 팀마다 답이 다릅니다",
        detail:
          "새로 합류한 사람이 '알림 발송은 어디에 넣어야 하나요'라고 물었을 때, 규칙이 없으면 대답이 사람마다 다릅니다. 구조가 없으면 결정이 매번 협의 대상이 됩니다.",
      },
    ],
    resolution:
      "레이어드는 이 질문들에 '종류가 다른 일은 다른 계층에 둔다'는 하나의 답을 줍니다. HTTP를 아는 코드는 Controller에, 업무 절차는 Service에, 저장소 접근은 Repository에 둡니다. 그러면 업무 규칙은 HTTP 없이 테스트할 수 있고, 일괄 업로드는 같은 Service를 호출하면 되고, 쿼리 수정은 Repository 파일 안에서 끝납니다. 대신 '한 번의 요청이 세 파일을 거친다'는 비용을 받아들여야 합니다.",
  },

  components: [
    {
      name: "Controller (Presentation)",
      role: "HTTP 요청을 받아 입력을 파싱·검증하고, Service가 이해하는 형태로 바꿔 전달합니다. 돌아온 결과와 예외를 HTTP 상태 코드와 응답 본문으로 변환합니다.",
      notResponsibleFor: [
        "주문 금액 한도, 재고 차감 가능 여부 같은 업무 규칙 판단",
        "SQL 작성이나 트랜잭션 경계 설정",
        "외부 시스템 호출",
      ],
      connects:
        "Service 인터페이스에만 의존합니다. Repository를 직접 호출하면 계층을 건너뛴 것이고, 이 순간 '업무 규칙은 Service에 있다'는 약속이 깨집니다.",
      inOms:
        "POST /orders 요청에서 mallId·items·customerId를 꺼내 CreateOrderCommand로 만들고, 결과 Order를 OrderResponse JSON으로 바꿉니다. 재고 부족 예외를 409로 번역하는 것도 여기입니다.",
    },
    {
      name: "Service (Business / Application)",
      role: "하나의 업무가 어떤 순서로 진행되는지를 기술합니다. 검증 → 재고 확인 → 저장 → 후속 처리의 순서와 트랜잭션 경계를 정하는 곳입니다.",
      notResponsibleFor: [
        "HTTP 상태 코드나 요청 헤더 같은 전달 수단의 세부사항",
        "어떤 SQL로 저장되는지",
        "JSON 응답 모양",
      ],
      connects:
        "Repository 인터페이스와 다른 Service를 호출합니다. HttpServletRequest나 Express의 req를 인자로 받는 순간 이 계층은 HTTP에 묶이고, 일괄 업로드에서 재사용할 수 없게 됩니다.",
      inOms:
        "createOrder()가 상품 존재 여부와 재고를 확인하고, Order를 만들고, 저장하고, 재고를 차감합니다. 이 전체가 하나의 트랜잭션인지 아닌지를 결정하는 것도 이 계층의 책임입니다.",
    },
    {
      name: "Repository (Persistence / Data Access)",
      role: "저장소에 무엇을 묻고 무엇을 쓸지를 담당합니다. 테이블 구조, 쿼리, 영속 객체와 도메인 객체 사이의 변환이 여기서 끝나야 합니다.",
      notResponsibleFor: [
        "'재고가 부족하면 거절한다' 같은 업무 판단",
        "여러 저장 작업을 묶는 업무 단위 트랜잭션의 범위 결정",
      ],
      connects:
        "Service가 호출합니다. 실무에서는 인터페이스로 선언하고 구현을 분리하는 경우가 많은데, 이렇게 하면 의존 방향이 뒤집혀 헥사고날에 한 발 가까워집니다. 레이어드만으로는 이게 필수는 아닙니다.",
      inOms:
        "save(order)로 주문을 저장하고 findById(orderId)로 조회합니다. 재고 차감 쿼리도 여기 있습니다.",
    },
    {
      name: "Domain Model / DTO",
      role: "계층 사이를 오가는 데이터의 모양입니다. Order, OrderLine 같은 업무 개념과, 계층 경계에서 쓰는 Command·Response 객체를 포함합니다.",
      notResponsibleFor: [
        "자기 자신을 저장하는 방법 (ORM을 쓰면 이 경계가 흐려집니다)",
      ],
      connects:
        "모든 계층이 참조합니다. 그래서 변경 영향이 가장 넓고, 가장 신중하게 다뤄야 하는 부분입니다.",
      inOms:
        "Order는 id·mallId·상태·금액과 OrderLine 목록을 가집니다. CreateOrderCommand는 Controller가 Service에 넘기는 입력입니다.",
    },
  ],

  diagram: {
    runtimeHeading: "요청을 해석하고, 규칙을 검사한 뒤 DB에 저장합니다.",
    dependencyHeading: "컨트롤러부터 저장 계층까지, 코드는 아래 계층을 참조합니다.",
    cols: 3,
    rows: 5,
    nodes: [
      {
        colSpan: 2,
        icon: "web",
        id: "client",
        label: "쇼핑몰 / 사용자",
        shortLabel: "요청자",
        sublabel: "HTTP 요청",
        kind: "external",
        col: 0,
        row: 0,
        detail:
          "외부 쇼핑몰이 주문 생성 API를 호출하거나, 운영자가 관리 화면에서 주문을 만듭니다. 이 바깥쪽은 우리가 통제할 수 없는 영역입니다.",
      },
      {
        colSpan: 2,
        icon: "api",
        id: "controller",
        label: "Controller",
        shortLabel: "컨트롤러",
        sublabel: "Presentation Layer",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "HTTP를 아는 유일한 계층입니다. 요청 본문을 CreateOrderCommand로 바꾸고, 예외를 상태 코드로 번역합니다. 여기서 재고를 판단하기 시작하면 레이어드는 무너집니다.",
      },
      {
        colSpan: 2,
        icon: "rules",
        id: "service",
        label: "Service",
        shortLabel: "서비스",
        sublabel: "Business Layer",
        kind: "core",
        col: 0,
        row: 2,
        detail:
          "주문 생성이라는 업무가 어떤 순서로 진행되는지를 담습니다. 트랜잭션 경계가 보통 이 계층의 메서드 하나와 일치합니다. HTTP도 SQL도 모릅니다.",
      },
      {
        colSpan: 2,
        icon: "repo",
        id: "repository",
        label: "Repository",
        shortLabel: "저장 계층",
        sublabel: "Persistence Layer",
        kind: "outbound",
        col: 0,
        row: 3,
        detail:
          "저장소와 대화하는 유일한 계층입니다. 테이블 이름과 쿼리가 이 파일 밖으로 새어 나가지 않는 것이 이 계층이 제값을 하는 조건입니다.",
      },
      {
        colSpan: 2,
        icon: "db",
        id: "db",
        label: "PostgreSQL",
        shortLabel: "DB",
        sublabel: "데이터 저장 위치",
        kind: "store",
        col: 0,
        row: 4,
        detail:
          "주문과 재고가 실제로 저장되는 곳입니다. 레이어드에서 DB는 구조의 '맨 아래'에 있고, 위 계층들이 이쪽 방향으로 의존합니다. 이 점이 어니언·헥사고날과 갈리는 지점입니다.",
      },
      {
        icon: "bell",
        id: "notify",
        label: "알림 서비스",
        sublabel: "외부 시스템",
        kind: "external",
        col: 2,
        row: 3,
        detail:
          "SMS·이메일 발송 같은 외부 시스템입니다. 레이어드에서는 보통 Persistence와 같은 높이의 '인프라 계층'에 두거나, Service가 직접 호출합니다. 어디에 둘지 팀이 정해야 하는 대표적인 회색지대입니다.",
      },
    ],
    groups: [
      {
        shortLabel: "앱 내부",
        label: "애플리케이션",
        fromCol: 0,
        toCol: 1,
        fromRow: 1,
        toRow: 3,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "controller", to: "client", kind: "data", label: "201 응답" },
      { from: "client", to: "controller", kind: "runtime", label: "POST /orders" },
      { from: "controller", to: "service", kind: "runtime", label: "createOrder(cmd)" },
      { from: "service", to: "repository", kind: "runtime", label: "재고 조회 · 주문 저장" },
      { from: "repository", to: "db", kind: "runtime", label: "INSERT" },
      { from: "service", to: "notify", kind: "async", label: "주문 확정 알림" },
    ],
    dependencyEdges: [
      {
        from: "controller",
        to: "service",
        kind: "dependency",
        label: "OrderService 타입 참조",
      },
      {
        from: "service",
        to: "repository",
        kind: "dependency",
        label: "OrderRepository 타입 참조",
      },
      { from: "repository", to: "db", kind: "dependency", label: "JDBC 드라이버 참조" },
    ],
    runtimeNote:
      "요청은 위에서 아래로 내려갔다가 결과를 들고 되돌아옵니다. 응답은 같은 경로를 역순으로 거슬러 올라옵니다.",
    dependencyNote:
      "레이어드에서는 실행 흐름과 소스 코드 의존 방향이 '같습니다'. 둘 다 위에서 아래로 향합니다. 이것이 레이어드의 가장 큰 특징이자 약점으로, Service가 Repository 타입을 직접 알고 있기 때문에 저장 기술의 변화가 업무 코드 쪽으로 번질 통로가 열려 있습니다. 헥사고날·클린·어니언은 바로 이 아래쪽 화살표를 뒤집습니다.",
    altText:
      "위에서 아래로 쌓인 4단 구조입니다. 외부 쇼핑몰이 Controller를 호출하고, Controller가 Service를, Service가 Repository를, Repository가 PostgreSQL을 호출합니다. Service는 옆에 있는 외부 알림 서비스도 호출합니다. 실행 흐름과 소스 코드 의존 방향이 모두 위에서 아래로 같은 방향입니다.",
  },

  flow: [
    {
      action: "POST /orders",
      trace: [["client", "controller"]],
      id: "s1",
      title: "주문 요청 수신",
      actor: "Controller",
      what: "쇼핑몰이 보낸 POST /orders의 본문을 읽고, 필수 필드가 있는지·타입이 맞는지 확인합니다. 형식 검증까지가 여기 몫입니다.",
      data: "JSON 문자열 → CreateOrderCommand 객체. 이 시점부터 아래 계층은 HTTP를 전혀 모릅니다.",
      codeLocation: "presentation/OrderController.java · presentation/orderRoutes.js",
      failure:
        "필수 필드 누락, 숫자 자리에 문자열, 본문 크기 초과. 전부 400으로 끝나야 하고 Service까지 내려가면 안 됩니다.",
      highlight: "controller",
    },
    {
      action: "주문 생성 명령",
      trace: [["controller", "service"]],
      id: "s2",
      title: "업무 검증",
      actor: "Service",
      what: "상품이 실제로 존재하는지, 수량이 1 이상인지, 주문 금액이 한도를 넘지 않는지 같은 '업무가 정한' 규칙을 확인합니다.",
      data: "CreateOrderCommand를 받아 Repository에서 가져온 상품 정보와 대조합니다. 아직 아무것도 저장하지 않습니다.",
      codeLocation: "business/OrderService.java · business/orderService.js",
      failure:
        "존재하지 않는 상품 ID, 한도 초과. 형식은 맞지만 업무적으로 거절해야 하는 경우로, 보통 409 또는 422로 번역됩니다.",
      highlight: "service",
    },
    {
      action: "상품별 재고 조회",
      trace: [["service", "repository"]],
      id: "s3",
      title: "재고 확인",
      actor: "Service → Repository",
      what: "주문 각 줄에 대해 현재 재고가 충분한지 묻습니다. 교육용 예제에서는 '읽고 나서 쓰는' 단순한 형태로 보여줍니다.",
      data: "productId 목록 → 재고 수량. Repository가 SELECT를 실행하고 결과를 도메인이 이해하는 형태로 돌려줍니다.",
      codeLocation:
        "persistence/InMemoryProductRepository.java · persistence/inMemoryOrderRepository.js",
      failure:
        "여기가 실제 운영에서 가장 자주 깨지는 지점입니다. 두 요청이 동시에 '재고 1개 남음'을 읽으면 둘 다 통과합니다. 비관적 잠금(SELECT ... FOR UPDATE)이나 조건부 UPDATE가 필요하며, 아래 코드 예제는 이 부분을 의도적으로 단순화했습니다.",
      highlight: "repository",
    },
    {
      action: "주문 저장과 재고 차감",
      trace: [["repository", "db"]],
      id: "s4",
      title: "주문 저장",
      actor: "Repository → DB",
      what: "Order와 OrderLine을 저장하고 재고를 차감합니다. Service가 연 트랜잭션 안에서 실행됩니다.",
      data: "Order 객체 → INSERT 문 → 생성된 주문 ID.",
      codeLocation: "persistence/InMemoryOrderRepository.java",
      failure:
        "유니크 제약 위반, 커넥션 고갈, 타임아웃. 트랜잭션이 Service 메서드 단위로 걸려 있어야 주문만 저장되고 재고가 안 깎이는 상태를 막을 수 있습니다.",
      highlight: "db",
    },
    {
      action: "주문 확정 알림",
      trace: [["service", "notify"]],
      id: "s5",
      title: "후속 처리",
      actor: "Service → 외부",
      what: "주문 확정 알림을 보내거나 배송 준비를 요청합니다.",
      data: "주문 ID와 고객 정보를 외부 시스템 형식으로 변환해 전송합니다.",
      codeLocation: "business/OrderService.java 하단",
      failure:
        "여기가 레이어드에서 가장 조심해야 할 곳입니다. DB 트랜잭션 안에서 외부 HTTP를 호출하면 외부가 느릴 때 DB 커넥션을 붙잡고 있게 됩니다. 커밋 후 발송으로 바꾸면 이번엔 '주문은 저장됐는데 알림은 안 간' 경우가 생깁니다. 이 불일치를 제대로 풀려면 아웃박스 패턴이 필요합니다.",
      highlight: "notify",
    },
    {
      action: "201 응답과 주문 번호",
      trace: [["controller", "client"]],
      id: "s6",
      title: "응답 반환",
      actor: "Controller",
      what: "Service가 돌려준 Order를 응답 JSON으로 바꾸고 201을 반환합니다.",
      data: "Order 도메인 객체 → OrderResponse DTO → JSON. 도메인 객체를 그대로 직렬화하면 내부 필드가 API 계약이 되어 버립니다.",
      codeLocation: "presentation/OrderResponse.java",
      failure:
        "도메인 객체를 그대로 응답에 노출해 두면, 나중에 내부 필드명을 바꾸는 순간 쇼핑몰 연동이 깨집니다.",
      highlight: "controller",
    },
  ],

  directory: {
    tree: [
      { path: "src/main/java/com/example/oms", depth: 0, kind: "dir" },
      { path: "presentation", depth: 1, kind: "dir", note: "HTTP를 아는 코드만" },
      { path: "OrderController.java", depth: 2, kind: "file" },
      { path: "dto/CreateOrderRequest.java", depth: 2, kind: "file" },
      { path: "dto/OrderResponse.java", depth: 2, kind: "file" },
      {
        path: "GlobalExceptionHandler.java",
        depth: 2,
        kind: "file",
        note: "예외 → 상태 코드",
      },
      { path: "business", depth: 1, kind: "dir", note: "업무 절차와 트랜잭션 경계" },
      { path: "OrderService.java", depth: 2, kind: "file" },
      { path: "command/CreateOrderCommand.java", depth: 2, kind: "file" },
      { path: "exception/OutOfStockException.java", depth: 2, kind: "file" },
      { path: "domain", depth: 1, kind: "dir", note: "업무 개념" },
      { path: "Order.java", depth: 2, kind: "file" },
      { path: "OrderLine.java", depth: 2, kind: "file" },
      { path: "OrderStatus.java", depth: 2, kind: "file" },
      { path: "persistence", depth: 1, kind: "dir", note: "저장소 접근만" },
      { path: "OrderRepository.java", depth: 2, kind: "file", note: "인터페이스" },
      { path: "InMemoryOrderRepository.java", depth: 2, kind: "file", note: "구현" },
      { path: "ProductRepository.java", depth: 2, kind: "file" },
      { path: "config", depth: 1, kind: "dir", note: "의존성 연결" },
      { path: "BeanConfig.java", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "presentation이 가장 위에 있는 이유",
        detail:
          "HTTP는 '우리 업무가 아닌 것' 중 가장 자주 바뀌는 축입니다. REST에서 gRPC로 가거나, 같은 업무에 배치 진입점이 추가되는 일이 실제로 일어납니다. 이 변화가 presentation 폴더 안에서 끝나도록 격리합니다.",
      },
      {
        title: "domain이 persistence와 분리된 이유",
        detail:
          "Order는 업무 개념이지 테이블의 투영이 아닙니다. 둘을 같은 폴더에 두면 자연스럽게 테이블 컬럼이 Order의 필드를 결정하게 됩니다. 다만 JPA 엔티티를 그대로 Order로 쓰는 순간 이 분리는 이름만 남습니다.",
      },
      {
        title: "persistence 안에 인터페이스와 구현이 같이 있는 이유",
        detail:
          "레이어드의 교과서적 형태에서는 Repository 인터페이스가 persistence 계층 소속입니다. Service는 아래 계층인 persistence를 향해 의존합니다. 이 인터페이스를 business나 domain 쪽으로 옮기면 의존 방향이 뒤집히면서 어니언·헥사고날의 성질을 띠게 됩니다. 폴더 하나의 위치가 아키텍처의 이름을 바꿉니다.",
      },
      {
        title: "config가 따로 있는 이유",
        detail:
          "'어떤 구현을 쓸지'는 업무 코드의 관심사가 아닙니다. Spring에서는 컴포넌트 스캔이 많은 부분을 대신하지만, 구현이 둘 이상일 때는 결국 한 곳에서 선택해야 합니다.",
      },
    ],
    alternatives:
      "기능이 늘어나면 presentation/business/persistence를 최상위에 두는 대신 order/, product/, shipping/ 처럼 업무별로 먼저 나누고 각 폴더 안을 계층화하는 구성이 흔합니다. Martin Fowler도 각 계층이 커지면 상위를 도메인 지향 모듈로 나누고 그 내부를 계층화하라고 권합니다. 어느 쪽이 맞는지는 '새 기능을 추가할 때 몇 개 폴더를 열게 되는가'로 판단하면 됩니다.",
    caveat:
      "폴더를 presentation/business/persistence로 나눴다고 레이어드가 지켜지는 것은 아닙니다. Controller가 Repository를 직접 주입받는 코드 한 줄이면 계층은 이미 뚫린 것이고, 폴더 이름은 그 사실을 숨깁니다. 경계를 실제로 지키려면 ArchUnit(Java)이나 eslint-plugin-boundaries(JS) 같은 도구로 '어떤 패키지가 어떤 패키지를 import할 수 있는지'를 테스트로 고정해야 합니다.",
  },

  code: {
    intro:
      "같은 업무 — 주문 생성 — 를 Java/Spring Boot와 JavaScript/Express로 구현합니다. 두 예제는 계층 구성과 호출 순서가 같고, 의존성을 연결하는 방식만 다릅니다. Spring은 컨테이너가 주입해 주고, Express 예제는 생성자 인자로 직접 넘깁니다.",

    howToRun:
      "Java 예제는 OrderController → OrderService → OrderRepository 순으로 주입되며, 스프링 부트 애플리케이션을 띄우면 POST /orders가 열립니다. JavaScript 예제는 app.js에서 Repository → Service → Router 순으로 조립한 뒤 node app.js로 실행합니다. 실행하려면 생략한 요청 DTO, 상품 저장소, 도메인 모델과 예외 클래스를 함께 준비하세요. 메모리 저장소로는 실제 DB의 트랜잭션과 잠금 동작을 확인할 수 없습니다.",
    omitted: [
      "인증·인가 (어떤 쇼핑몰이 이 주문을 만들 권한이 있는지)",
      "동시성 제어 — 재고 확인과 차감 사이의 경쟁 상태를 막는 잠금",
      "재시도와 타임아웃이 걸린 외부 호출",
      "주문 ID 생성 전략 (예제는 UUID, 운영에서는 정렬 가능한 식별자를 쓰는 경우가 많음)",
      "DB 트랜잭션의 실제 경계 — 메모리 구현체에는 롤백이 없습니다",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상 (jakarta.* 네임스페이스 기준)",
        files: [
      {
        path: "presentation/OrderController.java",
        lang: "java",
        does: "HTTP 요청을 받아 Command로 바꾸고, Service를 호출하고, 결과와 예외를 HTTP로 번역합니다.",
        connects:
          "OrderService 타입에만 의존합니다. OrderRepository라는 타입은 이 파일에 등장하지 않습니다. CreateOrderRequest와 OrderResponse는 이 계층 소유의 DTO입니다.",
        principle:
          "@RestController와 @ResponseStatus 같은 HTTP 어휘가 이 파일에만 있습니다. 아래 계층으로 내려가는 것은 순수한 CreateOrderCommand뿐입니다. 이 경계 덕분에 같은 Service를 배치 작업에서 재사용할 수 있습니다.",
        production:
          "@Valid로 형식 검증을 붙이고, 예외 → 상태 코드 변환은 @RestControllerAdvice로 모으는 것이 일반적입니다. 멱등성 키(Idempotency-Key) 헤더를 받아 중복 주문을 막는 것도 보통 이 계층에서 시작합니다.",
        highlightLines: [22, 23, 24],
        highlightNote:
          "HTTP 요청을 업무 세계의 Command로 옮기는 자리입니다. 프레젠테이션 계층이 하는 일이 이것입니다.",
        code: `package com.example.oms.presentation;

import com.example.oms.business.OrderService;
import com.example.oms.business.command.CreateOrderCommand;
import com.example.oms.business.exception.OutOfStockException;
import com.example.oms.domain.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
public class OrderController {
    private final OrderService orderService;

    // 생성자 주입: 스프링이 OrderService 구현체를 찾아 넣어 준다.
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> create(@RequestBody CreateOrderRequest request) {
        // HTTP 세계의 요청을 업무 세계의 Command로 번역한다.
        CreateOrderCommand command = request.toCommand();

        Order order = orderService.createOrder(command);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(OrderResponse.from(order));
    }

    @GetMapping("/{orderId}")
    public OrderResponse get(@PathVariable String orderId) {
        return OrderResponse.from(orderService.getOrder(orderId));
    }

    // 업무 예외를 HTTP 상태 코드로 번역하는 책임도 이 계층에 있다.
    @ExceptionHandler(OutOfStockException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErrorResponse handleOutOfStock(OutOfStockException e) {
        return new ErrorResponse("OUT_OF_STOCK", e.getMessage());
    }

    public record ErrorResponse(String code, String message) {}
}`,
      },
      {
        path: "business/OrderService.java",
        lang: "java",
        does: "주문 생성 업무의 순서를 정의합니다. 상품 조회 → 재고 확인 → 주문 생성 → 저장 → 재고 차감 순으로 진행하고, 전체를 하나의 트랜잭션으로 묶습니다.",
        connects:
          "OrderRepository와 ProductRepository 인터페이스를 주입받습니다. 어떤 DB인지는 모릅니다. OrderController가 이 클래스를 호출하고, 이 클래스는 Controller의 존재를 모릅니다.",
        principle:
          "이 파일에는 HTTP 타입도 SQL 문자열도 없습니다. 그래서 가짜 Repository만 끼워 넣으면 '한도 초과 시 거절'을 단위 테스트로 검증할 수 있습니다. 레이어드가 주는 가장 실질적인 이득이 이 지점입니다.",
        production:
          "재고 확인과 차감 사이에 동시성 제어가 없습니다. 운영에서는 조건부 UPDATE(UPDATE ... SET stock = stock - ? WHERE id = ? AND stock >= ?)로 차감하고 영향 행 수가 0이면 실패로 처리하거나, 비관적 잠금을 씁니다. 또한 알림 발송을 @Transactional 안에서 호출하면 외부 지연이 DB 커넥션을 붙잡으므로, 커밋 이후 발송하거나 아웃박스 테이블을 거쳐야 합니다.",
        highlightLines: [29, 30, 40, 41, 51, 52],
        highlightNote:
          "트랜잭션 경계와 업무 규칙이 놓이는 계층입니다.",
        code: `package com.example.oms.business;

import com.example.oms.business.command.CreateOrderCommand;
import com.example.oms.business.exception.OutOfStockException;
import com.example.oms.domain.Order;
import com.example.oms.domain.OrderLine;
import com.example.oms.domain.Product;
import com.example.oms.persistence.OrderRepository;
import com.example.oms.persistence.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {
    private static final long MAX_ORDER_AMOUNT = 10_000_000L;

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository,
                        ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public Order createOrder(CreateOrderCommand command) {
        List<OrderLine> lines = new ArrayList<>();
        long total = 0;

        for (CreateOrderCommand.Line requested : command.lines()) {
            Product product = productRepository.findById(requested.productId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "존재하지 않는 상품: " + requested.productId()));

            // 업무 규칙 1: 재고가 모자라면 주문을 받지 않는다.
            if (product.stock() < requested.quantity()) {
                throw new OutOfStockException(
                        product.id() + " 재고 부족 (요청 " + requested.quantity()
                                + ", 보유 " + product.stock() + ")");
            }

            lines.add(new OrderLine(product.id(), requested.quantity(), product.price()));
            total += product.price() * requested.quantity();
        }

        // 업무 규칙 2: 한 건당 금액 한도.
        if (total > MAX_ORDER_AMOUNT) {
            throw new IllegalArgumentException("주문 한도 초과: " + total);
        }

        Order order = Order.create(command.mallId(), command.customerId(), lines, total);
        orderRepository.save(order);

        // 재고 차감. 교육용 단순화: 위의 확인과 이 차감 사이가 원자적이지 않다.
        for (OrderLine line : lines) {
            productRepository.decreaseStock(line.productId(), line.quantity());
        }

        return order;
    }

    @Transactional(readOnly = true)
    public Order getOrder(String orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("주문 없음: " + orderId));
    }
}`,
      },
      {
        path: "persistence/OrderRepository.java + InMemoryOrderRepository.java",
        treePaths: ["persistence/OrderRepository.java", "persistence/InMemoryOrderRepository.java"],
        lang: "java",
        does: "주문을 저장하고 조회하는 계약과, DB 없이 돌릴 수 있는 메모리 구현체입니다.",
        connects:
          "OrderService가 인터페이스 타입으로 주입받습니다. 스프링이 유일한 구현체인 InMemoryOrderRepository를 찾아 연결합니다. 실제 JDBC 구현을 추가하면 이 파일만 바뀝니다.",
        principle:
          "저장 기술이 인터페이스 뒤에 있습니다. 다만 레이어드에서는 이 인터페이스가 persistence 계층 '소속'이라, Service → persistence 방향의 의존은 그대로 남습니다. 인터페이스를 business나 domain 쪽으로 옮기면 그때부터 의존이 뒤집히고 헥사고날에 가까워집니다.",
        production:
          "ConcurrentHashMap에는 트랜잭션도 롤백도 없습니다. 실제 DB에서는 save 이후 예외가 나면 롤백되지만 이 구현체에서는 데이터가 남습니다. 즉 이 예제로는 트랜잭션 동작을 검증할 수 없습니다. 또한 조회가 늘어나면 메모리 구현체와 실제 쿼리의 성능 특성이 완전히 달라집니다.",
        highlightLines: [7, 8, 9, 23, 28, 33],
        highlightNote: "서비스는 OrderRepository의 두 메서드를 호출합니다. 메모리 구현체는 같은 계약을 Map으로 구현합니다.",
        code: `// ── OrderRepository.java : 계약 ────────────────────────
package com.example.oms.persistence;

import com.example.oms.domain.Order;
import java.util.Optional;

public interface OrderRepository {
    void save(Order order);
    Optional<Order> findById(String orderId);
}

// ── InMemoryOrderRepository.java : 구현 ────────────────
package com.example.oms.persistence;

import com.example.oms.domain.Order;
import org.springframework.stereotype.Repository;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class InMemoryOrderRepository implements OrderRepository {
    private final Map<String, Order> store = new ConcurrentHashMap<>();

    @Override
    public void save(Order order) {
        store.put(order.id(), order);
    }

    @Override
    public Optional<Order> findById(String orderId) {
        return Optional.ofNullable(store.get(orderId));
    }
}`,
      },
      {
        path: "domain/Order.java",
        treePaths: ["domain/Order.java", "domain/OrderLine.java", "domain/OrderStatus.java"],
        lang: "java",
        does: "주문이라는 업무 개념과 그 불변 조건을 담습니다.",
        connects:
          "모든 계층이 이 타입을 참조합니다. Controller는 응답으로 바꿀 때, Service는 만들 때, Repository는 저장할 때 씁니다.",
        principle:
          "create()가 상태를 PENDING으로 고정하고 금액을 받습니다. '생성 시점의 주문은 항상 PENDING'이라는 규칙이 도메인 쪽에 적혀 있다는 점이 중요합니다. 레이어드에서는 이 모델이 얇아지고 로직이 Service로 몰리는 경향이 있습니다.",
        production:
          "record는 불변이라 상태 전이를 표현하려면 새 인스턴스를 만들어야 합니다. 상태 전이가 복잡해지면 가변 엔티티나 상태 머신을 따로 두는 쪽이 읽기 쉽습니다. 금액을 long으로 다루고 있는데, 통화가 둘 이상이면 Money 타입이 필요합니다.",
        highlightLines: [18, 19, 27, 33, 34, 37],
        highlightNote: "주문 항목이 있어야 생성할 수 있고, 대기 중인 주문만 확정할 수 있습니다.",
        code: `package com.example.oms.domain;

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
    public static Order create(String mallId, String customerId,
                               List<OrderLine> lines, long totalAmount) {
        if (lines.isEmpty()) {
            throw new IllegalArgumentException("주문 항목이 비어 있습니다.");
        }
        return new Order(
                UUID.randomUUID().toString(),
                mallId,
                customerId,
                List.copyOf(lines),
                totalAmount,
                OrderStatus.PENDING,   // 생성 직후의 주문은 항상 PENDING이다.
                Instant.now()
        );
    }

    public Order confirm() {
        if (status != OrderStatus.PENDING) {
            throw new IllegalStateException("PENDING 상태에서만 확정할 수 있습니다.");
        }
        return new Order(id, mallId, customerId, lines, totalAmount,
                OrderStatus.CONFIRMED, createdAt);
    }
}

// ── OrderLine.java ─────────────────────────────────────
package com.example.oms.domain;

public record OrderLine(String productId, int quantity, long unitPrice) {
    public long subtotal() {
        return unitPrice * quantity;
    }
}

// ── OrderStatus.java ───────────────────────────────────
package com.example.oms.domain;

public enum OrderStatus { PENDING, CONFIRMED, CANCELLED }`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript",
        stack: "Node.js 20+ · Express 5",
        files: [
      {
        path: "presentation/orderRoutes.js",
        lang: "javascript",
        does: "Express 라우터입니다. 요청 본문을 Command로 바꾸고 Service를 호출한 뒤, 결과와 예외를 HTTP로 번역합니다.",
        connects:
          "createOrderRouter(orderService) 형태의 팩토리입니다. Service를 인자로 받으므로 Repository를 모릅니다. app.js가 이 함수를 호출해 라우터를 만듭니다.",
        principle:
          "Java의 생성자 주입과 같은 일을 함수 인자로 합니다. 프레임워크가 대신 해 주지 않으므로 '누가 무엇에 의존하는지'가 코드에 그대로 드러납니다. 테스트에서는 가짜 orderService를 넘기면 끝입니다.",
        production:
          "Express 5는 async 핸들러에서 던진 에러를 자동으로 next()에 전달합니다. Express 4에서는 try/catch로 감싸거나 래퍼가 필요합니다. 입력 검증은 zod 같은 스키마 검증기로 옮기는 편이 낫고, Idempotency-Key 처리도 이 계층에서 시작합니다.",
        highlightLines: [7, 8],
        highlightNote:
          "라우터가 서비스를 인자로 받습니다. 아래 계층을 직접 만들지 않습니다.",
        code: `'use strict';

const express = require('express');
const { OutOfStockError } = require('../business/errors');

// Service를 인자로 받는다. 이 파일은 Repository의 존재를 모른다.
function createOrderRouter(orderService) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      const { mallId, customerId, lines } = req.body ?? {};

      // HTTP 세계 → 업무 세계. 형식 검증까지가 이 계층의 몫이다.
      if (!mallId || !Array.isArray(lines) || lines.length === 0) {
        return res.status(400).json({
          code: 'INVALID_REQUEST',
          message: 'mallId와 lines는 필수입니다.',
        });
      }

      const order = await orderService.createOrder({ mallId, customerId, lines });

      res.status(201).json(toResponse(order));
    } catch (err) {
      next(err);
    }
  });

  router.get('/:orderId', async (req, res, next) => {
    try {
      const order = await orderService.getOrder(req.params.orderId);
      res.json(toResponse(order));
    } catch (err) {
      next(err);
    }
  });

  return router;
}

// 도메인 객체를 그대로 내보내지 않는다. 응답 모양은 이 계층이 정한다.
function toResponse(order) {
  return {
    orderId: order.id,
    status: order.status,
    totalAmount: order.totalAmount,
    lines: order.lines.map((l) => ({
      productId: l.productId,
      quantity: l.quantity,
      subtotal: l.unitPrice * l.quantity,
    })),
  };
}

// 업무 예외 → HTTP 상태 코드 번역을 한곳에 모은다.
function errorHandler(err, _req, res, _next) {
  if (err instanceof OutOfStockError) {
    return res.status(409).json({ code: 'OUT_OF_STOCK', message: err.message });
  }
  if (err instanceof TypeError) {
    return res.status(400).json({ code: 'INVALID_REQUEST', message: err.message });
  }
  console.error(err);
  res.status(500).json({ code: 'INTERNAL_ERROR', message: '처리 중 오류' });
}

module.exports = { createOrderRouter, errorHandler };`,
      },
      {
        path: "business/orderService.js",
        lang: "javascript",
        does: "Java의 OrderService와 같은 순서로 같은 일을 합니다. 검증 → 재고 확인 → 생성 → 저장 → 차감.",
        connects:
          "createOrderService({ orderRepository, productRepository })로 두 Repository를 주입받습니다. HTTP도 SQL도 등장하지 않습니다.",
        principle:
          "함수 인자로 의존성을 받기 때문에, 테스트에서 메모리 구현체든 가짜 객체든 그대로 넣을 수 있습니다. Java 예제와 비교하면 어노테이션이 사라지고 조립이 눈에 보이는 것 말고는 구조가 같습니다.",
        production:
          "@Transactional에 해당하는 것이 없습니다. 실제 DB를 쓴다면 커넥션/트랜잭션 객체를 Repository에 넘기거나(unit of work), ORM의 트랜잭션 API로 이 함수 전체를 감싸야 합니다. 트랜잭션 경계를 Service에 두는 것은 같지만, 그 경계를 '직접' 만들어야 한다는 점이 Java 예제와 다릅니다.",
        highlightLines: [9, 10],
        highlightNote:
          "서비스가 리포지토리를 주입받는 자리입니다.",
        code: `'use strict';

const { OutOfStockError } = require('./errors');
const { createOrder: newOrder } = require('../domain/order');

const MAX_ORDER_AMOUNT = 10000000;

// 의존성을 인자로 받는다. 이 함수 밖에서 무엇을 넘기느냐로 구현이 결정된다.
function createOrderService({ orderRepository, productRepository }) {
  async function createOrder(command) {
    const lines = [];
    let total = 0;

    for (const requested of command.lines) {
      const product = await productRepository.findById(requested.productId);
      if (!product) {
        throw new TypeError('존재하지 않는 상품: ' + requested.productId);
      }

      // 업무 규칙 1: 재고가 모자라면 받지 않는다.
      if (product.stock < requested.quantity) {
        throw new OutOfStockError(
          product.id + ' 재고 부족 (요청 ' + requested.quantity +
          ', 보유 ' + product.stock + ')'
        );
      }

      lines.push({
        productId: product.id,
        quantity: requested.quantity,
        unitPrice: product.price,
      });
      total += product.price * requested.quantity;
    }

    // 업무 규칙 2: 한 건당 금액 한도.
    if (total > MAX_ORDER_AMOUNT) {
      throw new TypeError('주문 한도 초과: ' + total);
    }

    const order = newOrder({
      mallId: command.mallId,
      customerId: command.customerId,
      lines,
      totalAmount: total,
    });

    await orderRepository.save(order);

    // 교육용 단순화: 위의 재고 확인과 이 차감 사이가 원자적이지 않다.
    for (const line of lines) {
      await productRepository.decreaseStock(line.productId, line.quantity);
    }

    return order;
  }

  async function getOrder(orderId) {
    const order = await orderRepository.findById(orderId);
    if (!order) throw new TypeError('주문 없음: ' + orderId);
    return order;
  }

  return { createOrder, getOrder };
}

module.exports = { createOrderService };`,
      },
      {
        path: "persistence/inMemoryOrderRepository.js",
        lang: "javascript",
        does: "Map 기반 저장소입니다. Java의 InMemoryOrderRepository와 같은 계약을 구현합니다.",
        connects:
          "app.js가 만들어서 orderService에 넘깁니다. Service는 이게 Map인지 PostgreSQL인지 모릅니다.",
        principle:
          "같은 함수 이름(save, findById)을 유지하면 Service 코드를 한 줄도 건드리지 않고 구현을 바꿀 수 있습니다. 단, 이는 '인터페이스가 저장 기술의 세부사항을 흘리지 않을 때'만 성립합니다. findByQuery(sql) 같은 메서드를 추가하는 순간 이 효과는 사라집니다.",
        production:
          "JS에는 컴파일 타임에 계약을 강제할 장치가 없습니다. 구현체가 메서드 하나를 빠뜨려도 런타임에야 발견됩니다. JSDoc의 @typedef나 계약 테스트(두 구현체에 같은 테스트를 돌리는 것)로 보완합니다.",
        highlightLines: [4, 7, 8, 10, 11],
        highlightNote: "저장과 조회가 같은 Map을 사용합니다. 서비스는 저장 방식에 관여하지 않습니다.",
        code: `'use strict';

function createInMemoryOrderRepository() {
  const store = new Map();

  return {
    async save(order) {
      store.set(order.id, order);
    },
    async findById(orderId) {
      return store.get(orderId) ?? null;
    },
  };
}

function createInMemoryProductRepository(seed = []) {
  const store = new Map(seed.map((p) => [p.id, { ...p }]));

  return {
    async findById(productId) {
      const p = store.get(productId);
      return p ? { ...p } : null;
    },
    async decreaseStock(productId, quantity) {
      const p = store.get(productId);
      if (!p) return;
      // 실제 DB라면:
      //   UPDATE products SET stock = stock - $1
      //   WHERE id = $2 AND stock >= $1
      // 위 조건부 UPDATE가 경쟁 상태를 막는다. Map에는 그런 보호가 없다.
      p.stock -= quantity;
    },
  };
}

module.exports = {
  createInMemoryOrderRepository,
  createInMemoryProductRepository,
};`,
      },
      {
        path: "app.js",
        lang: "javascript",
        does: "의존성을 조립하고 서버를 띄웁니다. Spring의 컴포넌트 스캔이 하는 일을 손으로 합니다.",
        connects:
          "Repository → Service → Router 순으로 아래에서 위로 조립합니다. 이 파일이 '어떤 구현을 쓸지'를 아는 유일한 곳입니다.",
        principle:
          "조립 지점이 하나뿐이면 구현을 바꾸는 작업이 이 파일 수정으로 끝납니다. Java 예제에서는 스프링이 이 일을 대신하지만, 구현이 둘 이상이면 결국 @Primary나 설정 클래스로 같은 결정을 명시해야 합니다.",
        production:
          "환경별 설정(개발=메모리, 운영=PostgreSQL)을 여기서 분기합니다. 애플리케이션이 커지면 awilix 같은 DI 컨테이너를 도입하기도 하지만, 조립 지점이 하나로 유지된다면 손으로 쓰는 편이 흐름을 읽기엔 더 낫습니다.",
        highlightLines: [12, 13, 19, 24],
        highlightNote:
          "아래 계층부터 만들어 위 계층에 주입하는 조립 순서입니다.",
        code: `'use strict';

const express = require('express');
const { createOrderRouter, errorHandler } = require('./presentation/orderRoutes');
const { createOrderService } = require('./business/orderService');
const {
  createInMemoryOrderRepository,
  createInMemoryProductRepository,
} = require('./persistence/inMemoryOrderRepository');

// ① 가장 아래 계층부터 만든다.
const orderRepository = createInMemoryOrderRepository();
const productRepository = createInMemoryProductRepository([
  { id: 'P-1', price: 12000, stock: 50 },
  { id: 'P-2', price: 38000, stock: 3 },
]);

// ② 그 위 계층에 주입한다.
const orderService = createOrderService({ orderRepository, productRepository });

// ③ 마지막으로 HTTP 계층을 붙인다.
const app = express();
app.use(express.json());
app.use('/orders', createOrderRouter(orderService));
app.use(errorHandler);

app.listen(3000, () => console.log('listening on :3000'));

// 실행:
//   node app.js
// 확인:
//   curl -X POST localhost:3000/orders -H 'content-type: application/json' \\
//     -d '{"mallId":"M1","customerId":"C1","lines":[{"productId":"P-1","quantity":2}]}'`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "swap-db",
      label: "DB 이전",
      trigger: "PostgreSQL을 쓰고 있는데 MongoDB로 옮겨야 합니다.",
      before:
        "운영 환경에서는 OrderService에 JDBC 저장소를 주입합니다. 코드 예제의 메모리 저장소도 같은 OrderRepository 계약을 따릅니다.",
      impactPoint: "저장소 구현과 드라이버를 교체하고, 새 구현을 서비스에 연결합니다.",
      touched: [
        {
          path: "persistence/MongoOrderRepository.java (신규)",
          why: "같은 인터페이스를 Mongo 드라이버로 구현합니다.",
        },
        {
          path: "config/BeanConfig.java",
          why: "구현이 둘이 되었으므로 어느 쪽을 쓸지 명시해야 합니다.",
        },
        { path: "build.gradle / package.json", why: "드라이버 의존성 교체." },
      ],
      untouched: [
        {
          path: "business/OrderService.java",
          why: "인터페이스 타입에만 의존하고, 그 계약이 바뀌지 않았기 때문입니다.",
        },
        {
          path: "presentation/OrderController.java",
          why: "Service 너머의 일을 모릅니다.",
        },
      ],
      caveat:
        "'Service는 전혀 안 바뀐다'는 말은 조건부로만 참입니다. 실제로는 함께 바뀌는 일이 흔합니다. ① 레이어드의 교과서 형태에서는 Repository 인터페이스가 persistence 소속이라 Service → persistence 방향 의존이 남아 있습니다. ② 트랜잭션 모델이 다릅니다. PostgreSQL에서 당연했던 '주문 저장과 재고 차감이 한 트랜잭션'이 Mongo에서는 설정과 설계에 따라 달라지므로, Service의 트랜잭션 경계를 다시 봐야 합니다. ③ 인터페이스가 findAllByStatusOrderByCreatedAt처럼 관계형 쿼리를 전제로 만들어져 있었다면 계약 자체를 고쳐야 하고, 그러면 Service도 바뀝니다.",
      condition:
        "변경 비용이 실제로 줄어드는 조건은 '인터페이스가 저장 기술의 어휘를 담고 있지 않을 것' 하나입니다. save(order) / findById(id)처럼 업무 어휘로만 쓰인 계약은 구현 교체를 흡수하고, Criteria나 QueryDSL 타입이 시그니처에 드러난 계약은 흡수하지 못합니다.",
      versus:
        "헥사고날이었다면 인터페이스(포트)가 애플리케이션 코어 소속이고 구현(어댑터)이 바깥에 있어서, 의존 방향상 코어가 저장 기술 쪽을 아예 바라보지 않습니다. 레이어드에서는 방향이 여전히 아래를 향하므로 '규율로 지켜지는 분리'이고, 헥사고날에서는 '컴파일러가 거드는 분리'에 가깝습니다.",
    },
    {
      id: "new-mall",
      label: "쇼핑몰 연동",
      trigger: "새로운 쇼핑몰을 연동해야 합니다. 요청 필드 이름과 날짜 형식이 다릅니다.",
      before: "하나의 OrderController가 하나의 요청 포맷을 받아 CreateOrderCommand로 바꿉니다.",
      impactPoint: "쇼핑몰의 필드와 날짜 형식을 요청을 받는 계층에서 기존 주문 명령으로 변환합니다.",
      touched: [
        {
          path: "presentation/MallBOrderController.java (또는 요청 DTO 추가)",
          why: "새 포맷을 받아 같은 CreateOrderCommand로 번역합니다.",
        },
      ],
      untouched: [
        {
          path: "business/OrderService.java",
          why: "들어오는 Command의 모양이 같기 때문입니다. 쇼핑몰이 10개가 되어도 업무 절차는 하나입니다.",
        },
        { path: "persistence/*", why: "저장 대상이 달라지지 않았습니다." },
      ],
      caveat:
        "쇼핑몰마다 '업무 규칙'이 다르면 얘기가 달라집니다. 예를 들어 B몰은 부분 취소를 허용하고 A몰은 아니라면, 이건 번역 문제가 아니라 업무 분기이고 Service가 바뀌어야 합니다. 이 분기가 늘어나면 Service 안에 if (mallId.equals(...)) 가 쌓이는데, 그때가 수직 슬라이스나 전략 패턴을 검토할 시점입니다.",
      condition:
        "'새 쇼핑몰 = presentation만 수정'이 성립하려면 CreateOrderCommand가 특정 쇼핑몰의 어휘에 오염되지 않아야 합니다. Command에 naverProductNo 같은 필드가 생기는 순간 이 경계는 무너집니다.",
      versus:
        "헥사고날에서는 이 작업이 '인바운드 어댑터 하나 추가'로 명확히 이름 붙습니다. 레이어드에서도 같은 일을 하지만, 그게 포트/어댑터라는 개념으로 불리지 않아서 신규 입사자에게 설명할 어휘가 부족합니다.",
    },
    {
      id: "add-notification",
      label: "확정 알림",
      trigger: "주문 확정 시 고객에게 알림톡을 보내야 합니다.",
      before: "주문은 생성 직후 대기 상태입니다. 기존 확정 절차는 Order.confirm()으로 상태를 바꾸고 저장합니다.",
      impactPoint:
        "주문 확정이 커밋된 뒤 발송하도록 서비스에 알림 요청을 추가합니다. 생성 시점에 보내면 아직 확정되지 않은 고객에게도 알림이 갑니다.",
      touched: [
        {
          path: "business/OrderService.java",
          why: "확정이 성공하면 알림 발송을 요청합니다. 같은 주문을 다시 확정해도 중복 발송되지 않게 합니다.",
        },
        {
          path: "infrastructure/NotificationClient.java (신규)",
          why: "외부 HTTP 호출을 감싸는 구현체. 레이어드에는 이걸 둘 자리가 교과서적으로 정해져 있지 않아 팀이 정해야 합니다.",
        },
      ],
      untouched: [
        { path: "presentation/*", why: "API 계약이 바뀌지 않았습니다." },
        { path: "domain/Order.java", why: "주문의 구조가 바뀌지 않았습니다." },
      ],
      caveat:
        "순진하게 @Transactional 안에서 HTTP를 호출하면, 알림 서버가 느릴 때 DB 커넥션을 그만큼 오래 붙잡습니다. 트래픽이 조금만 올라가도 커넥션 풀이 마릅니다. 커밋 이후로 옮기면 이번엔 '주문은 저장됐는데 알림은 안 간' 경우가 생깁니다. 이 둘 중 하나를 고르는 게 아니라, 제대로 풀려면 주문 저장과 같은 트랜잭션에 발송 요청을 기록해 두고 별도 프로세스가 보내는 아웃박스 패턴이 필요합니다. 알림 하나 추가하는 일이 분산 시스템 문제로 번지는 전형적인 예입니다.",
      condition:
        "발송 인터페이스를 두면 서비스에서는 알림을 요청하는 시점만 결정하고, 통신과 재시도는 별도로 관리할 수 있습니다.",
      versus:
        "이벤트 기반으로 가면 Service는 OrderConfirmed 이벤트만 발행하고 알림은 별도 리스너가 처리합니다. 주문 코드와 알림 코드의 결합은 사라지지만, 대신 '주문하면 알림이 간다'는 흐름이 어느 코드에도 명시되지 않게 됩니다. Martin Fowler가 이벤트 알림의 가장 큰 단점으로 지적한 지점이 정확히 이것입니다.",
    },
  ],

  pros: [
    {
      claim: "새 코드를 어디에 쓸지에 대한 답이 하나로 정해집니다",
      because:
        "'HTTP를 아는 코드인가, 업무 절차인가, 저장소 접근인가'라는 질문 하나로 위치가 결정됩니다. 결정 비용이 사라지면 리뷰에서 다툴 일이 줄고, 신규 입사자가 하루 만에 구조를 파악합니다. 레이어드가 널리 쓰이는 가장 큰 이유는 우아해서가 아니라 설명이 짧아서입니다.",
      unless:
        "'알림 발송', '외부 API 호출', '캐시' 같은 것들은 세 계층 어디에도 딱 맞지 않습니다. 이런 회색지대가 늘어나면 팀마다 답이 갈리고 이점이 희석됩니다.",
    },
    {
      claim: "업무 규칙을 HTTP와 DB 없이 테스트할 수 있습니다",
      because:
        "Service가 Repository 인터페이스에만 의존하므로 가짜 구현을 끼우면 서버도 DB도 없이 '한도 초과 시 거절'을 검증할 수 있습니다. 테스트가 빨라지면 실제로 테스트를 더 쓰게 되고, 규칙이 검증된 상태로 쌓입니다.",
      unless:
        "Service가 HttpServletRequest를 인자로 받거나 JPA 엔티티의 지연 로딩에 의존하면 이 효과는 사라집니다. 이 경우 '단위 테스트'라고 부르면서 실제로는 스프링 컨텍스트를 띄우게 됩니다.",
    },
    {
      claim: "저장소 변경의 영향 범위를 예측할 수 있습니다",
      because:
        "쿼리와 테이블 이름이 persistence 폴더 밖으로 나가지 않으면, 저장소 작업의 리뷰 범위가 그 폴더로 한정됩니다. 변경 범위를 미리 알 수 있다는 것 자체가 운영에서는 큰 가치입니다.",
      unless:
        "인터페이스 시그니처에 저장 기술의 타입(Criteria, 네이티브 쿼리 문자열)이 드러나 있으면 범위는 persistence 바깥으로 번집니다.",
    },
    {
      claim: "같은 업무를 여러 진입점에서 재사용할 수 있습니다",
      because:
        "업무 절차가 HTTP 핸들러가 아니라 Service에 있으므로, 배치·관리자 화면·메시지 컨슈머가 같은 메서드를 호출하면 됩니다. 규칙이 한 벌로 유지됩니다.",
      unless: "Service 메서드가 HTTP 응답 모양을 반환하거나 세션에 의존하면 재사용이 막힙니다.",
    },
  ],

  cons: [
    {
      claim: "한 기능을 바꾸려면 여러 파일을 동시에 열어야 합니다",
      because:
        "주문에 '선물 포장' 필드 하나를 추가하는 작업이 Request DTO, Command, 도메인, Repository, Response DTO를 전부 건드립니다. 기능은 세로로 변하는데 코드는 가로로 묶여 있기 때문입니다. 기능 추가가 잦은 제품에서는 이 마찰이 매일 쌓입니다.",
      unless:
        "변경이 주로 '한 계층 안'에서 일어나는 시스템(예: 업무 규칙은 안정적이고 저장 기술만 바뀌는 경우)이라면 이 비용은 거의 느껴지지 않습니다.",
    },
    {
      claim: "Service가 커지고 도메인 모델이 얇아집니다",
      because:
        "업무 절차를 Service에 둔다는 규칙이 '모든 업무 로직을 Service에 둔다'로 미끄러지기 쉽습니다. 그러면 Order는 getter/setter 덩어리가 되고 OrderService는 1,500줄짜리 파일이 됩니다. 이 상태를 흔히 빈약한 도메인 모델이라고 부르며, 레이어드 자체가 막아 주지 않습니다.",
      unless:
        "'주문의 불변 조건은 Order 안에, 여러 객체를 조율하는 절차는 Service에'라는 추가 규율을 팀이 따로 지킬 때는 피할 수 있습니다.",
    },
    {
      claim: "의존 방향이 아래를 향해, 저장 기술이 위로 번질 통로가 열려 있습니다",
      because:
        "Service가 persistence 계층 타입을 직접 참조합니다. JPA 엔티티를 도메인 모델로 쓰면 @Entity와 지연 로딩 같은 저장 기술의 사정이 업무 코드의 작성 방식을 결정하게 됩니다. Jeffrey Palermo가 어니언을 제안하며 지적한 것이 정확히 이 결합입니다.",
      unless:
        "Repository 인터페이스를 업무 어휘로만 유지하고 영속 모델과 도메인 모델을 분리하면 완화됩니다. 다만 그만큼 매핑 코드가 늘어납니다.",
    },
    {
      claim: "계층을 건너뛰는 코드를 자동으로 막지 못합니다",
      because:
        "Controller가 Repository를 직접 주입받는 코드는 컴파일도 되고 테스트도 통과합니다. 폴더 구조는 그 위반을 보여 주지 않습니다. Cockburn은 '계층을 새로 만들어도 위반을 감지할 장치가 없어 로직이 다시 스며든다'는 점을 헥사고날의 동기로 들었습니다.",
      unless:
        "ArchUnit(Java)이나 eslint-plugin-boundaries(JS)로 의존 규칙을 테스트로 고정하면 실제로 막을 수 있습니다. 이건 레이어드를 쓰기로 했다면 거의 필수에 가깝습니다.",
    },
    {
      claim: "중간 계층이 아무 일도 안 하는 경우가 생깁니다",
      because:
        "단순 조회 API에서 Service가 Repository를 그대로 호출만 하는 코드가 생깁니다. Microsoft의 N계층 문서도 'CRUD만 하는 중간 계층은 가치 없이 지연과 복잡도만 더한다'고 지적합니다. 이런 파일이 쌓이면 구조가 형식으로만 남습니다.",
      unless:
        "조회 경로만 Service를 건너뛰도록 허용하는 팀도 있습니다. 실용적이지만, 예외를 어디까지 허용할지 문서로 못 박지 않으면 결국 규칙이 사라집니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "업무 절차가 비교적 단순하고 CRUD 비중이 높은 서비스",
        why: "계층 분리의 설명 비용이 낮고, 모든 요청이 같은 모양으로 흐르므로 구조가 예측 가능합니다.",
      },
      {
        case: "팀이 새로 꾸려졌거나 구성원 교체가 잦은 경우",
        why: "가장 널리 알려진 구조라서 설명 없이도 통합니다. 학습 비용이 사실상 0에 가깝다는 건 실무에서 큰 장점입니다.",
      },
      {
        case: "저장 기술은 바뀔 수 있지만 업무 규칙은 안정적인 시스템",
        why: "변경이 주로 한 계층 안에서 일어나므로 수평 분할과 변경 축이 맞습니다.",
      },
      {
        case: "모듈형 모놀리스의 각 모듈 내부",
        why: "모듈이 업무 단위로 먼저 나뉘어 있으면, 그 안쪽은 계층으로 나눠도 '여러 파일을 연다'는 비용이 모듈 하나 안으로 제한됩니다.",
      },
    ],
    overkillWhen: [
      {
        case: "요청마다 처리 방식이 크게 다른 시스템",
        why: "주문 생성은 복잡한 검증이 필요하고 주문 목록 조회는 쿼리 하나면 끝인데, 같은 3계층을 통과시키면 조회 경로에는 빈 껍데기 Service만 남습니다. 수직 슬라이스를 검토할 시점입니다.",
      },
      {
        case: "도메인 규칙이 복잡하고 자주 바뀌는 핵심 영역",
        why: "규칙이 Service로 몰리면서 거대한 절차 코드가 됩니다. 도메인 모델에 행위를 모으는 DDD 기반 구조나 클린/헥사고날이 더 맞습니다.",
      },
      {
        case: "코드 몇백 줄짜리 내부 도구나 프로토타입",
        why: "파일 열 개를 만들고 유지하는 비용이 얻는 것보다 큽니다. 한 파일에 쓰고, 커지면 그때 나누는 편이 낫습니다.",
      },
      {
        case: "의존 규칙을 강제할 도구나 리뷰 문화가 없는 팀",
        why: "계층을 건너뛰는 코드가 한 번 들어오면 그 뒤로는 막을 근거가 사라집니다. 그 상태의 레이어드는 폴더 세 개짜리 단일 덩어리와 다르지 않으면서, 파일 수만 늘어난 상태입니다.",
      },
    ],
    teamNeeds:
      "특별한 운영 역량은 필요 없습니다. 배포 단위가 하나이므로 분산 추적이나 서비스 디스커버리 같은 것도 필요 없습니다. 다만 '어디에 쓸지'를 팀이 합의하고 ArchUnit 같은 테스트로 고정하는 작업은 필요합니다. 이 합의가 없으면 레이어드는 이름만 남습니다.",
    smallProjectCost:
      "엔드포인트 세 개짜리 서비스에 레이어드를 적용하면 파일이 열 개 이상 생기고, 필드 하나를 추가할 때마다 다섯 군데를 고치게 됩니다. 이 비용은 기능 수가 적을 때 가장 크게 느껴집니다. 다만 '나중에 나누기'는 생각보다 어렵기 때문에, 서비스가 1년 이상 운영될 것이 확실하다면 처음부터 나누는 쪽이 보통 이득입니다.",
  },

  misconceptions: [
    {
      claim: "Controller, Service, Repository로 폴더를 나누면 레이어드 아키텍처다.",
      verdict: "아니요",
      explanation:
        "레이어드의 핵심은 폴더 이름이 아니라 '의존이 한 방향으로만 흐른다'는 제약입니다. Controller가 Repository를 직접 주입받거나, Repository가 Service를 호출하거나, 도메인 객체가 응답 JSON으로 그대로 나간다면 폴더 이름과 무관하게 제약은 없는 상태입니다. 제약이 없으면 레이어드가 주기로 한 것 — 변경 범위의 예측 가능성 — 도 없습니다. 실제로 지켜지는지 확인하는 유일한 방법은 의존 규칙을 테스트로 고정하는 것입니다.",
    },
    {
      claim: "레이어드로 만들면 DB를 바꿔도 코드 수정이 거의 없다.",
      verdict: "조건부",
      explanation:
        "Repository 인터페이스가 업무 어휘로만 쓰여 있고, 영속 모델과 도메인 모델이 분리되어 있고, 트랜잭션 모델이 비슷할 때만 그렇습니다. 실무에서는 세 조건이 모두 만족되는 경우가 드뭅니다. 특히 JPA 엔티티를 도메인 모델로 쓰고 있다면 저장소 변경은 도메인 전체를 건드리는 작업이 됩니다. 또한 레이어드는 의존 방향이 여전히 저장소를 향하므로, 이 분리는 컴파일러가 아니라 규율이 지키는 것입니다.",
    },
    {
      claim: "Service를 여러 개로 쪼개면 클린 아키텍처에 가까워진다.",
      verdict: "아니요",
      explanation:
        "클린 아키텍처를 가르는 기준은 클래스 개수가 아니라 의존성 규칙 — 소스 코드 의존이 바깥에서 안쪽으로만 향하는가 — 입니다. Service를 10개로 나눠도 그 모두가 persistence 계층을 아래 방향으로 참조하고 있으면 의존 방향은 그대로입니다. 방향을 바꾸려면 인터페이스의 '소유권'을 안쪽으로 옮겨야 합니다. 폴더를 쪼개는 일과 방향을 뒤집는 일은 전혀 다른 작업입니다.",
    },
    {
      claim: "레이어드는 낡은 방식이라 요즘은 헥사고날이나 클린을 써야 한다.",
      verdict: "아니요",
      explanation:
        "구조의 가치는 변경 축과 얼마나 맞는지로 결정되지 발표 연도로 결정되지 않습니다. 저장 기술이 바뀔 일이 거의 없고 업무 규칙도 단순한 시스템에서 포트와 어댑터를 도입하면, 얻는 것 없이 간접 계층과 매핑 코드만 늘어납니다. Cockburn 본인도 포트 수를 '보통 두 개, 많아야 네 개'로 이야기했을 만큼 이 구조를 무겁게 쓰라고 하지 않았습니다. 바꿔야 할 신호는 '낡음'이 아니라 '한 기능을 고칠 때마다 여러 계층을 동시에 건드리고 있다'거나 '저장 기술의 사정이 업무 코드 작성법을 결정하고 있다'는 구체적 증상입니다.",
    },
    {
      claim: "계층이 많을수록 잘 분리된 구조다.",
      verdict: "아니요",
      explanation:
        "계층 하나하나가 호출 경로와 매핑 코드를 추가합니다. Microsoft의 N계층 문서는 데이터를 그대로 통과시키기만 하는 중간 계층이 '가치 없이 지연과 복잡도만 더한다'고 지적합니다. 계층을 추가할 근거는 '그 계층이 흡수하는 변경이 실제로 존재하는가'여야 합니다.",
    },
  ],

  related: [
    {
      slug: "hexagonal",
      relation:
        "레이어드의 아래쪽 의존 화살표를 뒤집은 구조입니다. 인터페이스의 소유권이 애플리케이션 코어로 옮겨 가면서 저장 기술이 업무 코드로 번질 통로가 막힙니다. 가장 먼저 비교해 볼 대상입니다.",
    },
    {
      slug: "onion",
      relation:
        "Palermo가 레이어드의 '업무 로직이 인프라에 결합된다'는 문제를 지적하며 제안한 구조입니다. 레이어드를 쓰다가 불편함을 느낀 지점이 그대로 출발점이라 읽기 수월합니다.",
    },
    {
      slug: "vertical-slice",
      relation:
        "'한 기능 바꾸려면 여러 계층을 연다'는 레이어드의 핵심 단점을 정면으로 공격한 구조입니다. 계층이 아니라 요청 단위로 코드를 묶습니다.",
    },
    {
      slug: "three-tier",
      relation:
        "이름이 비슷해 가장 많이 혼동됩니다. 3계층은 물리적 배치(tier), 레이어드는 논리적 코드 구성(layer)에 대한 이야기입니다.",
    },
    {
      slug: "modular-monolith",
      relation:
        "레이어드를 최상위에 둘지, 업무 모듈을 최상위에 두고 그 안을 계층화할지의 선택입니다. 코드가 커졌을 때 실제로 마주치는 갈림길입니다.",
    },
  ],

  takeaways: [
    "레이어드의 본질은 폴더 세 개가 아니라 '의존이 한 방향으로만 흐른다'는 제약이며, 그 제약을 테스트로 고정하지 않으면 구조는 이름만 남습니다.",
    "실행 흐름과 소스 코드 의존 방향이 '같은 방향'이라는 점이 레이어드의 정체성입니다. 헥사고날·클린·어니언은 전부 이 아래쪽 화살표를 뒤집는 데서 출발합니다.",
    "가장 큰 이득은 '새 코드를 어디에 쓸지'의 답이 하나로 정해져 설명 비용이 거의 0이라는 점입니다. 널리 쓰이는 이유가 우아함이 아니라 이것입니다.",
    "가장 큰 비용은 기능 변경이 세로로 일어나는데 코드는 가로로 묶여 있어서, 필드 하나 추가에 파일 다섯 개를 여는 일입니다.",
    "'DB를 바꿔도 코드 수정이 없다'는 조건부 주장입니다. 인터페이스가 업무 어휘로만 쓰여 있고, 도메인과 영속 모델이 분리되어 있고, 트랜잭션 모델이 비슷할 때만 성립합니다.",
  ],

  quiz: [
    {
      question:
        "OrderController가 성능 개선을 이유로 OrderRepository를 직접 주입받아 조회 쿼리를 호출하도록 바꿨습니다. 코드는 동작하고 테스트도 통과합니다. 이때 실제로 잃는 것은 무엇입니까?",
      options: [
        "성능이 느려진다. 계층을 거치지 않으면 캐시가 동작하지 않기 때문이다.",
        "'업무 규칙은 Service에 있다'는 보장이 깨져, 앞으로 어떤 변경의 영향 범위도 계층 구조로 예측할 수 없게 된다.",
        "Spring이 의존성을 주입하지 못해 애플리케이션이 뜨지 않는다.",
        "아무것도 잃지 않는다. 조회는 업무 규칙이 없으므로 예외를 허용해도 된다.",
      ],
      answerIndex: 1,
      explanation:
        "레이어드가 제공하는 유일한 실질적 보증은 '의존이 한 방향'이라는 제약에서 나오는 변경 범위의 예측 가능성입니다. 예외를 하나 허용하면 그 다음부터는 'Service를 거쳐야 한다'고 말할 근거가 사라지고, 결국 Controller에서 쿼리를 날리는 코드가 늘어납니다. 조회 경로에 한해 Service를 건너뛰는 것을 명시적 규칙으로 정하고 문서화하는 팀도 있는데, 핵심은 그것이 '합의된 예외'인지 '그냥 뚫린 것'인지입니다. 참고로 이 변경은 성능에 영향을 주지 않고, 스프링도 정상적으로 주입합니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "레이어드 아키텍처에서 '실행 흐름'과 '소스 코드 의존 방향'의 관계를 가장 정확하게 설명한 것은?",
      options: [
        "실행 흐름은 위에서 아래로, 의존 방향은 아래에서 위로 향해 서로 반대다.",
        "둘 다 위에서 아래로 향해 같은 방향이다. 이 점이 헥사고날·클린과 갈리는 지점이다.",
        "실행 흐름만 존재하고 소스 코드 의존 방향이라는 개념은 레이어드에 적용되지 않는다.",
        "둘 다 아래에서 위로 향한다.",
      ],
      answerIndex: 1,
      explanation:
        "레이어드에서는 Controller가 Service 타입을, Service가 Repository 타입을 직접 참조하므로 의존 방향이 실행 흐름과 같이 아래를 향합니다. 그래서 저장 기술의 변화가 위쪽 업무 코드로 번질 통로가 열려 있습니다. 헥사고날·클린·어니언은 인터페이스의 소유권을 안쪽으로 옮겨 이 아래쪽 화살표만 뒤집습니다. 실행 흐름은 여전히 바깥에서 안으로 들어오지만, 소스 코드 의존은 안쪽을 향하게 되어 두 방향이 달라집니다. Robert C. Martin은 이것을 '겉보기 모순'이라 부르고 의존성 역전 원칙으로 푼다고 설명했습니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "운영 중인 주문 서비스에서 '선물 포장 여부' 필드를 추가하는 작업에 매번 다섯 개 파일을 수정하고 있습니다. 이 상황에서 가장 타당한 판단은?",
      options: [
        "레이어드가 잘못 구현된 것이므로 계층을 더 세분화해야 한다.",
        "레이어드가 원래 그런 구조다. 기능 추가가 잦다면 수직 슬라이스처럼 요청 단위로 묶는 구성을 검토할 신호다.",
        "DTO를 없애고 도메인 객체를 모든 계층에서 그대로 쓰면 해결된다.",
        "즉시 마이크로서비스로 분리해야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "기능은 세로로 변하는데 레이어드는 코드를 가로로 묶기 때문에, 필드 하나 추가가 여러 계층을 건드리는 것은 구현 실수가 아니라 이 구조의 정상적인 비용입니다. 계층을 더 쪼개면 수정할 파일이 오히려 늘어납니다. DTO를 없애면 내부 필드가 API 계약이 되어 다른 문제가 생깁니다. 마이크로서비스는 배포 단위에 대한 선택이라 코드 구성 문제를 풀어 주지 않고, 같은 수정을 분산 환경에서 하게 될 뿐입니다. 이 마찰이 반복된다면 Jimmy Bogard의 수직 슬라이스처럼 '요청 하나에 필요한 코드를 한곳에 모으는' 구성이 변경 축과 더 잘 맞습니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "Presentation Domain Data Layering",
      author: "Martin Fowler",
      url: "https://martinfowler.com/bliki/PresentationDomainDataLayering.html",
      helpsWith: "표현, 도메인, 데이터 접근의 책임을 나누고 도메인 모듈 안에서 계층을 활용하는 방식을 다룹니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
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
      title: "Hexagonal architecture (the original 2005 article)",
      author: "Alistair Cockburn",
      url: "https://alistair.cockburn.us/hexagonal-architecture/",
      helpsWith: "포트와 어댑터로 사용자 인터페이스와 저장 기술을 분리하고 독립적으로 테스트하는 구조를 설명합니다.",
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
      title: "Vertical Slice Architecture",
      author: "Jimmy Bogard",
      url: "https://www.jimmybogard.com/vertical-slice-architecture/",
      helpsWith: "요청별로 변경이 모이도록 코드를 구성하고 슬라이스 사이의 결합을 줄이는 방법입니다.",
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
