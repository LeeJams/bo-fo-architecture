import type { Architecture } from "../types";

export const modular: Architecture = {
  slug: "modular",
  title: "모듈형 아키텍처",
  englishTitle: "Modular Architecture",
  domain: "backend",
  category: "internal",
  difficulty: "core",
  concern: "code-structure",
  readingMinutes: 13,

  oneLiner:
    "애플리케이션을 공개 인터페이스를 가진 모듈들로 나누고, 모듈 안의 구현은 바깥에서 쓸 수 없게 막아 경계를 코드 수준에서 강제하는 구성 방식입니다.",
  solves:
    "'여기는 건드리면 안 된다'는 약속이 문서에만 있고, 급할 때마다 누군가 내부 클래스를 직접 가져다 써서 몇 달 뒤 아무것도 떼어낼 수 없게 되는 상황을 해결합니다.",
  coreIdea:
    "모듈마다 외부에 제공할 기능과 내부에 감출 구현을 구분합니다. 예를 들어 주문 모듈은 재고 모듈의 공개 함수로만 수량을 확인합니다. 접근 제한자나 의존성 검사 도구로 내부 구현을 직접 참조하는 코드를 찾아낼 수 있습니다.",
  classificationNote:
    "모듈형 아키텍처는 하나의 애플리케이션 안에서 코드를 어떻게 나눌지에 관한 것입니다. 배포 단위를 나누는 모듈형 모놀리스·마이크로서비스와는 다른 축이고, 레이어드·헥사고날과도 다른 축입니다. 모듈 안을 레이어드로 구성할 수도 있고 헥사고날로 구성할 수도 있습니다. 실무에서 '모듈형 아키텍처'와 '모듈형 모놀리스'는 자주 섞여 쓰이는데, 이 사이트에서는 전자를 코드 모듈화, 후자를 배포 단위와 데이터 소유까지 포함하는 시스템 구성으로 구분합니다.",
  combinesWith: [
    {
      slug: "modular-monolith",
      note: "같은 모듈 경계에 데이터 소유와 배포 전략까지 얹으면 모듈형 모놀리스가 됩니다. 사실상 다음 단계입니다.",
    },
    {
      slug: "ddd",
      note: "모듈 경계를 무엇을 기준으로 그을지에 대한 답을 줍니다. 바운디드 컨텍스트 하나를 모듈 하나로 두는 것이 가장 흔한 조합입니다.",
    },
    {
      slug: "hexagonal",
      note: "모듈 안의 구조로 씁니다. 모듈이 자기 포트를 정의하고 다른 모듈이 그것을 구현하는 형태도 가능합니다.",
    },
    {
      slug: "microkernel",
      note: "모듈을 런타임에 끼웠다 뺐다 할 수 있게 만들면 플러그인 구조가 됩니다. 모듈형은 그보다 느슨한 요구입니다.",
    },
  ],

  why: {
    scenario:
      "OMS 코드베이스에 order, inventory, shipping, settlement 패키지가 있습니다. 설계 문서에는 '다른 패키지의 내부 클래스를 직접 쓰지 않는다'고 적혀 있습니다. 그런데 어느 날 정산 쪽 급한 수정이 필요했고, 배송 쪽 ShipmentEntity를 직접 import하면 30분이면 끝나는 일이었습니다. 그렇게 했습니다. 리뷰어도 급한 걸 알아서 통과시켰습니다. 6개월 뒤, 배송 쪽 테이블 구조를 바꾸려고 보니 ShipmentEntity를 import하는 곳이 17군데입니다.",
    badCode: {
      lang: "java",
      caption:
        "패키지는 나뉘어 있지만 아무것도 막지 않습니다. 약속은 문서에만 있고, 컴파일러는 이것을 정상으로 받아들입니다.",
      code: `package com.example.oms.settlement;

// 문서에는 "다른 모듈의 내부를 쓰지 않는다"고 적혀 있다.
// 컴파일러는 아무 말도 하지 않는다.
import com.example.oms.shipping.internal.ShipmentEntity;
import com.example.oms.shipping.internal.ShipmentJpaRepository;

public class SettlementService {
    private final ShipmentJpaRepository shipments;   // 남의 리포지토리

    public void settle(String orderId) {
        ShipmentEntity shipment = shipments.findByOrderId(orderId);

        // 남의 테이블 컬럼에 직접 의존한다.
        // 배송팀이 컬럼 이름을 바꾸면 여기가 깨진다.
        // 그런데 배송팀은 이 코드가 있는 줄 모른다.
        long amount = shipment.getItemTotal() - shipment.getDiscountApplied();
        ...
    }
}`,
    },
    painPoints: [
      {
        title: "규율은 시간이 지나면 반드시 무너집니다",
        detail:
          "Fowler는 모놀리스에서도 단단한 모듈 경계가 가능하다고 하면서 조건을 달았습니다 — \"but it requires discipline\". 문제는 규율이 사람 수와 시간에 반비례한다는 점입니다. 마감이 급한 날, 신입이 들어온 달, 리뷰어가 바쁜 주에 경계가 한 번씩 뚫립니다.",
      },
      {
        title: "뚫린 경계는 눈에 띄지 않게 쌓입니다",
        detail:
          "import 한 줄은 리뷰에서 작아 보입니다. 그것이 17개가 되었을 때 비로소 문제가 되는데, 그때는 되돌리는 것이 새로 만드는 것만큼 비쌉니다.",
      },
      {
        title: "무엇이 공개 API인지 아무도 모릅니다",
        detail:
          "모든 public 클래스가 사실상 공개 API가 됩니다. 그러면 모듈 안의 어떤 것도 자유롭게 바꿀 수 없습니다. 내부 구현이라고 생각하고 고쳤는데 다른 모듈이 쓰고 있었던 경험은 대부분의 팀에 있습니다.",
      },
      {
        title: "나중에 나눌 수 없게 됩니다",
        detail:
          "'언젠가 정산을 서비스로 떼어내자'는 계획이 있어도, 경계가 뚫려 있으면 그 작업은 '떼어내기'가 아니라 '다시 쓰기'가 됩니다. Fowler가 \"Any refactoring of functionality between services is much harder than it is in a monolith\"라고 한 것과 반대 방향의 문제입니다 — 모놀리스 안에서조차 경계가 없으면 옮기기 어렵습니다.",
      },
    ],
    resolution:
      "모듈형 아키텍처는 경계를 '지키자'에서 '지켜진다'로 바꿉니다. 모듈마다 공개 패키지와 내부 패키지를 나누고, 내부 패키지를 참조하면 컴파일이 깨지거나 CI가 실패하게 만듭니다. 수단은 언어와 도구에 따라 다릅니다. Java라면 Gradle 서브프로젝트와 api/implementation 구분, 또는 모듈 시스템의 exports 선언, 또는 ArchUnit 규칙. JavaScript라면 package.json의 exports 필드와 dependency-cruiser 규칙. 핵심은 수단이 아니라 '사람의 약속이 아니라 빌드가 거절한다'는 상태를 만드는 것입니다. Fowler가 마이크로서비스의 이점으로 \"Microservices reinforce modular structure\"를 든 이유가, 프로세스 경계가 그 강제를 자동으로 해 주기 때문입니다. 모듈형 아키텍처는 프로세스를 나누지 않고 같은 강제를 얻으려는 시도입니다.",
  },

  components: [
    {
      name: "모듈 (module)",
      role:
        "독립적으로 이해하고 교체할 수 있는 코드 단위입니다. Fowler와 Lewis가 컴포넌트를 정의한 문장이 그대로 적용됩니다 — \"a component is a unit of software that is independently replaceable and upgradeable.\"",
      notResponsibleFor: [
        "다른 모듈의 내부 동작",
        "배포 단위 결정 — 모듈을 나눈다고 배포가 나뉘지는 않습니다",
      ],
      connects:
        "다른 모듈의 공개 API만 참조합니다. 내부는 참조할 수 없어야 합니다.",
      inOms: "order, inventory, shipping, settlement 각각이 모듈입니다.",
    },
    {
      name: "공개 API (api 패키지)",
      role:
        "모듈이 바깥에 약속하는 것입니다. 인터페이스, 그 인터페이스가 주고받는 단순 데이터 구조, 그리고 모듈이 발행하는 이벤트 타입 정도로 좁게 유지합니다.",
      notResponsibleFor: [
        "모듈 내부의 엔티티나 ORM 매핑 노출",
        "모든 기능의 노출 — 쓰이지 않는 것은 공개하지 않습니다",
      ],
      connects:
        "다른 모듈이 이것만 볼 수 있습니다. 여기 들어오는 타입은 바꿀 때 모든 사용처를 확인해야 하므로, 작을수록 좋습니다.",
      inOms:
        "inventory.api.StockService 인터페이스와 StockCheckResult 레코드.",
    },
    {
      name: "내부 구현 (internal 패키지)",
      role:
        "모듈이 자기 책임을 수행하는 방법입니다. 엔티티, 리포지토리, 쿼리, 매핑이 전부 여기 들어갑니다.",
      notResponsibleFor: ["다른 모듈과의 호환성 유지"],
      connects:
        "같은 모듈의 공개 API를 구현합니다. 바깥에서는 참조할 수 없어야 하며, 그 '없어야 한다'가 도구로 강제되어야 합니다.",
      inOms:
        "inventory.internal.StockEntity, StockJpaRepository, StockServiceImpl.",
    },
    {
      name: "경계 강제 수단",
      role:
        "내부 참조를 거절하는 장치입니다. 빌드 설정(Gradle api/implementation), 언어 기능(모듈 선언의 exports), 린트 규칙(ArchUnit, dependency-cruiser, eslint-plugin-boundaries) 중 하나 이상을 씁니다.",
      notResponsibleFor: [
        "데이터베이스 수준의 경계 — 두 모듈이 같은 테이블을 읽는 것은 이것으로 막히지 않습니다",
      ],
      connects:
        "CI 파이프라인에 붙어 있어야 의미가 있습니다. 로컬에서만 도는 규칙은 결국 꺼집니다.",
      inOms:
        "ArchUnit 테스트 한 개: '..settlement..는 ..shipping.internal..에 접근할 수 없다.'",
    },
    {
      name: "모듈 간 연결 지점",
      role:
        "모듈이 서로를 호출하는 방식입니다. 직접 인터페이스 호출, 또는 이벤트 발행. 둘 중 무엇을 쓸지가 결합도를 결정합니다.",
      notResponsibleFor: ["네트워크 통신 — 같은 프로세스 안입니다"],
      connects:
        "직접 호출은 동기적이고 추적이 쉽지만 호출하는 쪽이 상대를 압니다. 이벤트는 모르게 하지만 흐름이 코드에 드러나지 않습니다.",
      inOms:
        "order가 inventory.api.StockService를 직접 호출하고, 알림은 OrderPlaced 이벤트로 느슨하게 연결합니다.",
    },
  ],

  diagram: {
    runtimeHeading: "주문 모듈은 재고 모듈의 공개 API로 수량을 확인합니다.",
    dependencyHeading: "모듈의 내부 구현은 공개 계약을 따릅니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "web",
        id: "web",
        label: "Web / API 계층",
        shortLabel: "웹 API",
        sublabel: "진입점",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "HTTP 요청을 받아 모듈의 공개 API를 호출합니다. 모듈 내부에는 접근할 수 없습니다.",
      },
      {
        icon: "api",
        id: "order-api",
        label: "order.api",
        shortLabel: "주문 API",
        sublabel: "공개 API",
        kind: "core",
        col: 1,
        row: 0,
        detail:
          "주문 모듈이 바깥에 약속하는 것입니다. 인터페이스와 단순 데이터 구조만 있습니다. 여기 들어 있는 타입을 바꾸면 모든 사용처를 확인해야 하므로 작게 유지합니다.",
      },
      {
        icon: "order",
        id: "order-int",
        label: "order.internal",
        shortLabel: "주문 내부",
        sublabel: "내부 구현",
        kind: "domain",
        col: 2,
        row: 0,
        detail:
          "엔티티, 리포지토리, 서비스 구현이 있습니다. 다른 모듈에서 import하면 빌드가 실패해야 합니다. 이 강제가 없으면 모듈형이 아니라 '패키지가 나뉜 코드'입니다.",
      },
      {
        icon: "api",
        id: "inv-api",
        label: "inventory.api",
        shortLabel: "재고 API",
        sublabel: "공개 API",
        kind: "core",
        col: 1,
        row: 2,
        detail:
          "StockService 인터페이스와 StockCheckResult 같은 결과 타입이 있습니다. StockEntity는 여기 없습니다 — 저장 구조는 내부 사정입니다.",
      },
      {
        icon: "stock",
        id: "inv-int",
        label: "inventory.internal",
        shortLabel: "재고 내부",
        sublabel: "내부 구현",
        kind: "domain",
        col: 2,
        row: 2,
        detail:
          "재고 테이블 구조와 쿼리가 있습니다. 주문 모듈이 이것을 모르기 때문에 재고 저장 방식을 바꿔도 주문은 영향받지 않습니다.",
      },
      {
        icon: "code",
        id: "shared",
        label: "shared",
        shortLabel: "공통 코드",
        sublabel: "공통 최소",
        kind: "outbound",
        col: 3,
        row: 1,
        detail:
          "식별자 타입, 공통 에러, 이벤트 버스 정도만 둡니다. 여기에 도메인 개념이 올라오기 시작하면 모든 모듈이 결합되어 모듈화가 무의미해집니다.",
      },
      {
        icon: "db",
        id: "db",
        label: "PostgreSQL",
        shortLabel: "DB",
        sublabel: "외부",
        kind: "store",
        col: 3,
        row: 3,
        detail:
          "주의할 점이 여기 있습니다. 코드 모듈을 나눠도 데이터베이스는 보통 하나입니다. 두 모듈이 같은 테이블을 읽으면 코드 경계가 있어도 데이터 경계는 없습니다. 그 문제를 다루는 것이 모듈형 모놀리스입니다.",
      },
    ],
    groups: [
      {
        shortLabel: "주문 모듈",
        label: "order 모듈",
        fromCol: 1,
        toCol: 2,
        fromRow: 0,
        toRow: 0,
        tone: "core",
      },
      {
        shortLabel: "재고 모듈",
        label: "inventory 모듈",
        fromCol: 1,
        toCol: 2,
        fromRow: 2,
        toRow: 2,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "order-int", to: "shared", kind: "async", label: "OrderPlaced 발행" },
      { from: "web", to: "order-api", kind: "runtime", label: "POST /orders" },
      { from: "order-api", to: "order-int", kind: "runtime" },
      { from: "order-int", to: "inv-api", kind: "runtime", label: "재고 확인" },
      { from: "inv-api", to: "inv-int", kind: "runtime" },
      { from: "order-int", to: "db", kind: "runtime" },
      { from: "inv-int", to: "db", kind: "runtime" },
    ],
    dependencyEdges: [
      { from: "web", to: "order-api", kind: "dependency" },
      { from: "order-int", to: "order-api", kind: "dependency", label: "구현" },
      { from: "order-int", to: "inv-api", kind: "dependency", label: "API만" },
      { from: "inv-int", to: "inv-api", kind: "dependency" },
      { from: "order-int", to: "shared", kind: "dependency" },
      { from: "inv-int", to: "shared", kind: "dependency" },
    ],
    runtimeNote:
      "요청은 웹 계층에서 주문 모듈의 공개 API로 들어가고, 주문 모듈이 재고 모듈의 공개 API를 호출합니다. 같은 프로세스 안이므로 네트워크가 없고 호출은 동기적입니다. 이것이 마이크로서비스와의 결정적인 차이입니다 — 모듈 경계는 있지만 프로세스 경계는 없어서, 분산 시스템의 비용이 전혀 없습니다.",
    dependencyNote:
      "화살표가 .api로만 향하고 .internal로는 향하지 않는다는 점이 전부입니다. order.internal이 inventory.api를 참조하는 선은 있지만 inventory.internal을 참조하는 선은 없습니다. 이 그림이 지켜지는지는 그림이 아니라 빌드가 말해 줘야 합니다. ArchUnit 규칙 한 줄이나 Gradle의 implementation 선언이 그 역할을 하고, 그것이 없다면 이 화살표는 희망사항입니다.",
    altText:
      "왼쪽에 웹 계층이 있고, 가운데에 order 모듈과 inventory 모듈이 각각 공개 API와 내부 구현 두 칸으로 나뉘어 있습니다. 오른쪽에 공통 shared와 데이터베이스가 있습니다. 모듈 사이의 연결선은 공개 API로만 들어가고 내부 구현으로는 들어가지 않습니다. 두 모듈의 내부 구현은 모두 같은 데이터베이스를 씁니다.",
  },

  flow: [
    {
      action: "주문 API 진입",
      trace: [["web", "order-api"], ["order-api", "order-int"]],
      id: "m1",
      title: "웹 계층이 모듈 API 호출",
      actor: "Web → order.api",
      what: "HTTP 요청을 주문 모듈의 공개 인터페이스 호출로 바꿉니다.",
      data: "JSON → PlaceOrderCommand(공개 API의 단순 데이터 구조).",
      codeLocation: "web/OrderController.java",
      failure:
        "웹 계층이 order.internal의 엔티티를 응답에 그대로 쓰는 것. 그러면 내부 구조가 API 응답 스펙이 되어 버립니다.",
      highlight: "web",
    },
    {
      action: "수량 조회",
      trace: [["order-int", "inv-api"]],
      id: "m2",
      title: "주문 모듈이 재고 모듈의 API 호출",
      actor: "order.internal → inventory.api",
      what: "StockService.check()를 호출합니다. 재고가 어떤 테이블에 어떻게 저장되는지는 모릅니다.",
      data: "productId 목록 → StockCheckResult.",
      codeLocation: "inventory/api/StockService.java",
      failure:
        "급할 때 StockJpaRepository를 직접 쓰고 싶어지는 지점이 정확히 여기입니다. 빌드가 거절하지 않으면 언젠가 그렇게 됩니다.",
      highlight: "inv-api",
    },
    {
      action: "재고 규칙 적용",
      trace: [["inv-api", "inv-int"]],
      id: "m3",
      title: "재고 모듈이 자기 방식으로 처리",
      actor: "inventory.internal",
      what: "자기 테이블을 읽고 결과를 공개 API의 타입으로 변환해 돌려줍니다.",
      data: "StockEntity → StockCheckResult. 엔티티는 밖으로 나가지 않습니다.",
      codeLocation: "inventory/internal/StockServiceImpl.java",
      failure:
        "엔티티를 그대로 반환하는 것. 편하지만 그 순간 내부 구조가 공개 계약이 됩니다.",
      highlight: "inv-int",
    },
    {
      action: "주문 저장",
      trace: [["order-int", "db"]],
      id: "m4",
      title: "주문 모듈이 저장",
      actor: "order.internal → DB",
      what: "자기 테이블에 주문을 저장합니다. 같은 프로세스 안이므로 하나의 트랜잭션으로 묶을 수 있습니다.",
      data: "Order → orders 테이블.",
      codeLocation: "order/internal/OrderJpaRepository.java",
      failure:
        "모듈을 나눠도 트랜잭션은 하나로 묶을 수 있다는 점이 큰 이점인데, 반대로 모듈 간 결합을 눈치채기 어렵게 만들기도 합니다.",
      highlight: "order-int",
    },
    {
      action: "OrderPlaced 발행",
      trace: [["order-int", "shared"]],
      id: "m5",
      title: "이벤트로 느슨하게 알림",
      actor: "order.internal → shared 이벤트 버스",
      what: "OrderPlaced를 발행합니다. 누가 받는지 모릅니다.",
      data: "이벤트 타입은 shared 또는 order.api에 둡니다.",
      codeLocation: "shared/events/EventBus.java",
      failure:
        "이벤트가 늘어나면 '무엇이 무엇을 부르는지' 코드만 봐서는 알 수 없게 됩니다. Fowler가 이벤트 알림에 대해 \"it can be hard to see such a flow as it's not explicit\"라고 한 그 문제입니다.",
      highlight: "shared",
    },
  ],

  directory: {
    tree: [
      { path: "oms", depth: 0, kind: "dir" },
      { path: "modules", depth: 1, kind: "dir" },
      { path: "order", depth: 2, kind: "dir", note: "빌드 모듈 하나" },
      { path: "api/OrderService.java", depth: 3, kind: "file", note: "공개" },
      { path: "api/PlaceOrderCommand.java", depth: 3, kind: "file" },
      { path: "api/OrderPlaced.java", depth: 3, kind: "file", note: "이벤트 계약" },
      { path: "internal/Order.java", depth: 3, kind: "file", note: "비공개" },
      { path: "internal/OrderServiceImpl.java", depth: 3, kind: "file" },
      { path: "internal/OrderJpaRepository.java", depth: 3, kind: "file" },
      { path: "build.gradle.kts", depth: 3, kind: "file", note: "의존성 선언" },
      { path: "inventory", depth: 2, kind: "dir" },
      { path: "api/StockService.java", depth: 3, kind: "file" },
      { path: "internal/StockEntity.java", depth: 3, kind: "file" },
      { path: "internal/StockServiceImpl.java", depth: 3, kind: "file" },
      { path: "shared", depth: 1, kind: "dir", note: "최소한만" },
      { path: "events/EventBus.java", depth: 2, kind: "file" },
      { path: "app", depth: 1, kind: "dir", note: "모든 모듈을 아는 유일한 곳" },
      { path: "OmsApplication.java", depth: 2, kind: "file" },
      { path: "ModuleBoundaryTest.java", depth: 2, kind: "file", note: "경계 검증" },
    ],
    rationale: [
      {
        title: "api와 internal을 패키지 이름으로 나눈 이유",
        detail:
          "이름만으로는 아무것도 막지 못합니다. 그래도 이름을 나누는 이유는 두 가지입니다. ① 리뷰에서 'internal을 import하는 줄'이 눈에 띕니다. ② ArchUnit 규칙을 패턴 한 줄로 쓸 수 있습니다 — '..internal..은 자기 모듈 밖에서 접근 불가'. 즉 이름 규칙은 강제의 전제이지 강제 자체가 아닙니다.",
      },
      {
        title: "모듈마다 build.gradle.kts가 있는 이유",
        detail:
          "Gradle에서 api와 implementation을 구분하면 전이 의존이 막힙니다. order 모듈이 inventory를 implementation으로 선언하면, order를 쓰는 쪽에서는 inventory가 보이지 않습니다. 이것이 린트보다 강한 강제입니다 — 규칙을 끄는 것이 아니라 컴파일이 안 됩니다.",
      },
      {
        title: "app/이 따로 있는 이유",
        detail:
          "모든 모듈을 아는 코드가 한 곳에만 있어야 합니다. 여기서 모듈을 조립하고, 여기서만 전체를 볼 수 있습니다. 모듈끼리 서로 조립하기 시작하면 순환 의존이 생깁니다.",
      },
      {
        title: "경계 검증 테스트가 app/에 있는 이유",
        detail:
          "모든 모듈을 볼 수 있는 곳이라야 '모듈 A가 모듈 B의 내부를 참조하는가'를 검사할 수 있습니다. 이 테스트가 CI에서 돌지 않으면 모듈형 아키텍처는 그냥 패키지 이름 규칙입니다.",
      },
    ],
    alternatives:
      "Java 플랫폼 모듈 시스템의 module-info.java로 exports를 선언하면 런타임까지 강제됩니다. 더 강하지만 라이브러리 호환성 문제가 생길 수 있어 실무 채택률은 낮은 편입니다. 반대로 가장 가벼운 선택은 빌드 모듈 분리 없이 패키지만 나누고 ArchUnit 규칙 하나만 두는 것입니다. 강제력은 약하지만 도입 비용이 거의 없고, 작은 팀에서는 이것만으로도 충분히 효과가 있습니다. JavaScript에서는 package.json의 exports 필드로 내부 경로 접근을 막거나, dependency-cruiser 규칙을 CI에 거는 방식을 씁니다.",
    caveat:
      "api/internal 폴더를 만들었다고 모듈형이 되는 것이 아닙니다. 확인 방법은 간단합니다. 다른 모듈의 internal 클래스를 import하는 코드를 한 줄 써 보세요. 빌드가 성공한다면 경계는 없는 것입니다. 그리고 더 중요한 한계가 있습니다. 코드 경계를 아무리 강하게 만들어도 두 모듈이 같은 데이터베이스 테이블을 읽고 쓰면 데이터는 여전히 공유됩니다. 재고 모듈이 orders 테이블을 조인해서 읽고 있다면, import 규칙이 완벽해도 주문 모듈은 스키마를 자유롭게 바꿀 수 없습니다. 데이터 경계는 별도 작업이고, 그것을 다루는 것이 모듈형 모놀리스입니다.",
  },

  code: {
    intro:
      "같은 주문 생성을 모듈형으로 구현합니다. 코드 자체는 레이어드와 크게 다르지 않습니다 — 차이는 '무엇을 못 하게 만들었는가'에 있습니다. 그래서 이 예제에서 가장 중요한 파일은 애플리케이션 코드가 아니라 경계를 강제하는 설정과 테스트입니다. 그 부분을 먼저 보셔도 좋습니다.",

    howToRun:
      "Java는 settings.gradle.kts에 각 모듈을 서브프로젝트로 등록하고, app 모듈이 모든 모듈을 의존합니다. ./gradlew build 하나로 전체가 빌드되고, 경계를 어기면 컴파일 또는 ArchUnit 테스트에서 실패합니다. JavaScript는 npm run lint:boundaries로 dependency-cruiser 규칙을 검사합니다. 두 경우 모두 CI에 넣어야 의미가 있습니다.",
    omitted: [
      "인증·인가",
      "트랜잭션 경계 — 모듈을 넘는 트랜잭션은 같은 프로세스라서 가능하지만, 그것이 좋은지는 별개 문제입니다",
      "동시성 제어",
      "모듈별 설정 분리",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상 · Gradle 멀티 프로젝트 · ArchUnit(경계 테스트)",
        files: [
      {
        path: "modules/inventory/api/StockService.java + internal/StockServiceImpl.java",
        treePaths: [
          "modules/inventory/api/StockService.java",
          "modules/inventory/internal/StockServiceImpl.java",
        ],
        lang: "java",
        does:
          "재고 모듈의 공개 계약과 그 구현입니다. 바깥은 인터페이스만 보고, 구현과 엔티티는 보지 못합니다.",
        connects:
          "order 모듈이 StockService 인터페이스만 참조합니다. StockEntity와 StockJpaRepository는 inventory 밖에서 보이지 않습니다.",
        principle:
          "공개 API에 엔티티가 없다는 점이 핵심입니다. StockCheckResult는 이 호출을 위해 만든 단순 레코드이고, 재고가 어떤 컬럼으로 저장되는지 드러내지 않습니다. 그래서 재고 테이블 구조를 바꿔도 StockCheckResult의 모양이 그대로면 주문 모듈은 다시 컴파일할 필요조차 없습니다. 반대로 StockEntity를 반환했다면 ORM 매핑이 곧 모듈 간 계약이 됩니다.",
        production:
          "공개 API 타입이 늘어날수록 바꾸기 어려워집니다. 쓰이지 않는 메서드를 공개해 두지 않는 규율이 필요하고, 변경 시에는 기존 메서드를 남기고 새 메서드를 추가한 뒤 사용처를 옮기는 식으로 단계를 나눕니다.",
        highlightLines: [11, 17, 18],
        highlightNote:
          "모듈이 내보내는 반환 타입이 엔티티가 아니라는 점입니다. 엔티티를 내보내면 테이블 구조가 모듈 간 계약이 됩니다.",
        code: `// ── modules/inventory/api/StockService.java ───────────
package com.example.oms.inventory.api;

import java.util.List;

// 바깥에 약속하는 전부. 좁을수록 좋다.
public interface StockService {
    // 반환 타입이 엔티티가 아니라는 점이 핵심이다.
    // StockEntity를 반환하면 ORM 매핑이 모듈 간 계약이 되어
    // 테이블 컬럼 하나 바꾸는 것도 다른 모듈의 문제가 된다.
    StockCheckResult check(List<Requested> items);

    void decrease(List<Requested> items);

    record Requested(String productId, int quantity) {}

    record StockCheckResult(boolean sufficient, List<Shortage> shortages) {
        public record Shortage(String productId, int requested, int available) {}
    }
}

// ── modules/inventory/internal/StockServiceImpl.java ──
package com.example.oms.inventory.internal;

import com.example.oms.inventory.api.StockService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

// 이 클래스는 inventory 밖에서 참조할 수 없다 (빌드가 막는다).
@Service
class StockServiceImpl implements StockService {
    private final StockJpaRepository stocks;

    StockServiceImpl(StockJpaRepository stocks) {
        this.stocks = stocks;
    }

    @Override
    public StockCheckResult check(List<Requested> items) {
        List<StockCheckResult.Shortage> shortages = new ArrayList<>();

        for (Requested item : items) {
            StockEntity entity = stocks.findByProductId(item.productId());
            int available = entity == null ? 0 : entity.getAvailable();
            if (available < item.quantity()) {
                shortages.add(new StockCheckResult.Shortage(
                        item.productId(), item.quantity(), available));
            }
        }
        // 엔티티는 모듈 밖으로 나가지 않는다. 결과 타입으로 변환한다.
        return new StockCheckResult(shortages.isEmpty(), List.copyOf(shortages));
    }

    @Override
    public void decrease(List<Requested> items) {
        for (Requested item : items) {
            // 교육용 단순화: check와 decrease 사이가 원자적이지 않다.
            stocks.decreaseAvailable(item.productId(), item.quantity());
        }
    }
}`,
      },
      {
        path: "app/ModuleBoundaryTest.java + modules/order/build.gradle.kts",
        treePaths: ["app/ModuleBoundaryTest.java", "modules/order/build.gradle.kts"],
        lang: "java",
        does:
          "경계를 실제로 강제하는 두 가지 장치입니다. 빌드 설정과 아키텍처 테스트.",
        connects:
          "build.gradle.kts는 컴파일 수준에서, ArchUnit 테스트는 CI에서 작동합니다. 둘은 겹치지만 막는 범위가 조금 다릅니다.",
        principle:
          "이 파일이 이 페이지에서 가장 중요합니다. 모듈형 아키텍처와 '패키지를 나눈 코드'의 차이가 정확히 여기에 있습니다. Gradle의 implementation 선언은 전이 의존을 막고, ArchUnit 규칙은 같은 모듈 안에서도 internal 접근을 검사합니다. 둘 중 하나라도 CI에서 돌지 않으면 경계는 6개월 안에 뚫립니다. Fowler가 모놀리스의 모듈 경계에 대해 \"but it requires discipline\"이라고 한 것을, 규율에서 자동 검사로 옮기는 작업입니다.",
        production:
          "규칙이 실패했을 때 '일단 예외 추가'로 넘어가는 문화가 생기면 의미가 없어집니다. 예외를 추가할 때는 만료일과 담당자를 주석으로 남기고 정기적으로 정리하는 팀이 많습니다. 또 기존 코드베이스에 처음 도입하면 위반이 수백 개 나오므로, 현재 위반 목록을 기준선으로 고정하고 '늘어나지 않게' 하는 방식부터 시작합니다.",
        highlightLines: [15, 16, 17, 18, 19, 21],
        highlightNote:
          "다른 모듈의 internal 패키지에 닿으면 실패하는 테스트입니다.",
        code: `// ── app/src/test/java/ModuleBoundaryTest.java ─────────
package com.example.oms.app;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.lang.ArchRule;
import org.junit.jupiter.api.Test;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

class ModuleBoundaryTest {
    private final com.tngtech.archunit.core.domain.JavaClasses classes =
            new ClassFileImporter().importPackages("com.example.oms");

    @Test
    void 모듈_내부는_다른_모듈에서_접근할_수_없다() {
        ArchRule rule = noClasses()
                .that().resideOutsideOfPackage("..inventory..")
                .should().dependOnClassesThat()
                .resideInAPackage("..inventory.internal..");

        rule.check(classes);   // 실패하면 CI가 멈춘다
    }

    @Test
    void 모듈_사이에_순환_의존이_없다() {
        com.tngtech.archunit.library.dependencies.SlicesRuleDefinition
                .slices()
                .matching("com.example.oms.modules.(*)..")
                .should().beFreeOfCycles()
                .check(classes);
    }
}

// ── modules/order/build.gradle.kts ────────────────────
dependencies {
    // api: 이 모듈을 쓰는 쪽에서도 보인다
    api(project(":modules:shared"))

    // implementation: 전이되지 않는다.
    // order를 의존하는 모듈에서 inventory는 보이지 않는다.
    implementation(project(":modules:inventory"))
}

// ── settings.gradle.kts ───────────────────────────────
include(
    ":modules:shared",
    ":modules:order",
    ":modules:inventory",
    ":modules:shipping",
    ":app",
)`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript",
        stack: "Node.js 20+ · Express 5 · dependency-cruiser",
        files: [
      {
        path: "modules/inventory/index.js + internal/stockRepository.js",
        lang: "javascript",
        does:
          "재고 모듈의 공개 진입점과 내부 구현입니다. index.js만 바깥에 노출됩니다.",
        connects:
          "다른 모듈은 require('../inventory')만 할 수 있고 require('../inventory/internal/...')는 금지됩니다.",
        principle:
          "index.js가 공개 API 역할을 합니다. 반환하는 객체에 들어 있는 함수만 바깥에서 쓸 수 있고, 내부 모듈은 require 경로가 길어서 리뷰에서 눈에 띕니다. 다만 JavaScript에서는 이것이 관습일 뿐이라서, 아래의 dependency-cruiser 규칙이 반드시 함께 있어야 합니다.",
        production:
          "package.json의 exports 필드를 쓰면 Node가 내부 경로 접근을 런타임에 막아 줍니다. 모노레포에서 모듈을 워크스페이스 패키지로 두면 이 방식이 특히 잘 맞습니다.",
        highlightLines: [11, 12, 28, 37],
        highlightNote:
          "바깥에 나가는 것은 이 객체뿐이고 내부 구조는 나가지 않습니다.",
        code: `// ── modules/inventory/index.js (공개 API) ─────────────
'use strict';

const { createStockRepository } = require('./internal/stockRepository');

// 바깥에 내보내는 것은 이 함수가 반환하는 객체뿐이다.
// StockEntity 같은 내부 구조는 나가지 않는다.
function createStockModule({ db }) {
  const repository = createStockRepository({ db });

  return {
    async check(items) {
      const shortages = [];
      for (const item of items) {
        const available = await repository.availableOf(item.productId);
        if (available < item.quantity) {
          shortages.push({
            productId: item.productId,
            requested: item.quantity,
            available,
          });
        }
      }
      // 내부 row를 그대로 주지 않고 결과 타입으로 만든다.
      return { sufficient: shortages.length === 0, shortages };
    },

    async decrease(items) {
      for (const item of items) {
        // 교육용 단순화: check와 decrease 사이가 원자적이지 않다.
        await repository.decreaseAvailable(item.productId, item.quantity);
      }
    },
  };
}

module.exports = { createStockModule };

// ── modules/inventory/internal/stockRepository.js ─────
'use strict';

// 이 파일은 inventory 밖에서 require할 수 없다 (린트가 막는다).
function createStockRepository({ db }) {
  return {
    async availableOf(productId) {
      const rows = await db.query(
        'SELECT available FROM stocks WHERE product_id = $1', [productId]
      );
      return rows.length === 0 ? 0 : Number(rows[0].available);
    },
    async decreaseAvailable(productId, quantity) {
      await db.query(
        'UPDATE stocks SET available = available - $2 WHERE product_id = $1',
        [productId, quantity]
      );
    },
  };
}

module.exports = { createStockRepository };`,
      },
      {
        path: ".dependency-cruiser.js + app.js",
        lang: "javascript",
        does:
          "경계를 강제하는 린트 규칙과, 모듈을 조립하는 유일한 파일입니다.",
        connects:
          "린트는 CI에서 돌고, app.js는 모든 모듈을 아는 한 곳입니다.",
        principle:
          "regex 두 줄이 이 아키텍처의 실체입니다. 첫 번째 규칙은 '자기 모듈이 아닌 곳에서 internal을 require할 수 없다'를 막고, 두 번째는 모듈 간 순환을 막습니다. 이 파일이 없으면 위의 index.js 구조는 그저 관습이고, 관습은 Fowler의 표현처럼 규율에 기대는 것이라 결국 무너집니다.",
        production:
          "기존 코드베이스에 넣으면 위반이 쏟아집니다. 그때는 모든 위반을 고치려 하지 말고 현재 상태를 known-violations로 고정한 뒤 '새 위반만 실패'하게 설정하는 것이 현실적입니다. dependency-cruiser는 이 기준선 기능을 지원합니다.",
        highlightLines: [7, 8, 9, 10, 12],
        highlightNote:
          "다른 모듈의 internal 경로를 참조하면 오류로 떨어지는 규칙입니다.",
        code: `// ── .dependency-cruiser.js ────────────────────────────
module.exports = {
  forbidden: [
    {
      name: 'no-cross-module-internal',
      comment: '다른 모듈의 internal을 require할 수 없습니다.',
      severity: 'error',
      from: { path: '^modules/([^/]+)/' },
      to: {
        path: '^modules/([^/]+)/internal/',
        // 캡처 그룹이 다르면(= 다른 모듈이면) 위반
        pathNot: '^modules/$1/internal/',
      },
    },
    {
      name: 'no-module-cycles',
      comment: '모듈 사이에 순환 의존이 있습니다.',
      severity: 'error',
      from: { path: '^modules/' },
      to: { circular: true },
    },
  ],
  options: { doNotFollow: { path: 'node_modules' } },
};

// ── app.js (모든 모듈을 아는 유일한 파일) ──────────────
'use strict';
const express = require('express');
const { createDb } = require('./shared/db');
const { createEventBus } = require('./shared/events/eventBus');
const { createStockModule } = require('./modules/inventory');
const { createOrderModule } = require('./modules/order');
const { createShippingModule } = require('./modules/shipping');

const db = createDb();
const bus = createEventBus();

// 조립은 여기서만 한다. 모듈끼리 서로를 조립하면 순환이 생긴다.
const stock = createStockModule({ db });
const order = createOrderModule({ db, bus, stock });   // 공개 API만 주입
const shipping = createShippingModule({ db, bus });

const app = express();
app.use(express.json());
app.use('/orders', order.router);

app.listen(3000, () => console.log('listening on :3000'));`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "swap-internal",
      label: "재고 캐시 도입",
      trigger:
        "재고 조회가 느려서 재고 모듈 내부에 캐시를 넣고 테이블 구조도 바꾸려 합니다.",
      before:
        "inventory.api가 StockService 인터페이스와 StockCheckResult만 공개하고 있습니다.",
      impactPoint: "공개 계약은 유지하고 재고 모듈이 소유한 저장 방식과 캐시를 변경합니다.",
      touched: [
        { path: "modules/inventory/internal/**", why: "엔티티, 쿼리, 캐시가 모두 여기 있습니다." },
        { path: "재고 모듈의 DB 마이그레이션", why: "변경할 테이블과 기존 데이터의 이관 절차를 함께 관리합니다." },
      ],
      untouched: [
        { path: "modules/order/**", why: "주문 모듈은 StockService의 입력과 결과만 사용합니다." },
        { path: "modules/shipping/**", why: "배송 모듈은 재고 테이블에 직접 접근하지 않습니다." },
      ],
      caveat:
        "세 가지 경우에 이 보장이 깨집니다. ① 공개 API가 엔티티를 반환하고 있었다면 — 그러면 테이블 변경이 곧 계약 변경입니다. ② 다른 모듈이 stocks 테이블을 직접 조인해서 읽고 있었다면 — 코드 경계가 완벽해도 SQL은 그것을 모릅니다. ③ 캐시 때문에 '재고 확인 직후 차감하면 정확하다'는 암묵적 가정이 깨진다면 — 주문 모듈의 동작이 달라집니다. 세 번째는 코드 어디에도 적혀 있지 않은 가정이라 특히 찾기 어렵습니다.",
      condition:
        "공개 API에 내부 타입이 노출되어 있지 않을 것. 그리고 다른 모듈이 이 모듈의 테이블을 직접 읽지 않을 것 — 후자는 import 규칙으로 막히지 않으므로 별도로 확인해야 합니다.",
      versus:
        "모듈 구분이 없었다면 StockEntity를 import하는 곳을 전부 찾아야 하고, 찾았다는 확신도 갖기 어렵습니다. 마이크로서비스였다면 같은 격리를 얻지만 네트워크 호출과 운영 비용이 따라옵니다.",
    },
    {
      id: "extract-module",
      label: "배송 서비스 분리",
      trigger:
        "배송 모듈을 별도 서비스로 떼어내려 합니다. 모듈 경계는 이미 지켜지고 있습니다.",
      before:
        "shipping 모듈이 자기 api/internal을 갖고 있고, 다른 모듈은 shipping.api만 참조합니다.",
      impactPoint:
        "호출 방식과 데이터 소유가 바뀝니다. 모듈 내부 로직은 거의 그대로입니다.",
      touched: [
        {
          path: "shipping.api를 호출하던 코드",
          why: "인프로세스 호출이 네트워크 호출로 바뀝니다. 실패 처리와 타임아웃이 새로 필요합니다.",
        },
        {
          path: "shipping/internal/** 의 데이터 접근",
          why: "자기 데이터베이스를 갖게 되고, 다른 모듈 테이블을 조인하던 쿼리가 있었다면 전부 제거해야 합니다.",
        },
        {
          path: "배포·모니터링 구성",
          why: "별도 프로세스가 되므로 배포 파이프라인, 로그 수집, 헬스체크가 필요합니다.",
        },
      ],
      untouched: [
        {
          path: "shipping/internal의 업무 로직",
          why: "경계 안에서 완결되어 있었다면 그대로입니다.",
        },
        {
          path: "shipping.api의 인터페이스 모양",
          why: "그대로 두고 구현만 HTTP 클라이언트로 바꾸는 방식이 가능합니다.",
        },
      ],
      caveat:
        "'인터페이스가 그대로니까 쉽다'가 가장 위험한 오해입니다. 같은 시그니처라도 인프로세스 호출과 네트워크 호출은 전혀 다릅니다. 호출이 실패할 수 있고, 느려질 수 있고, 중복 실행될 수 있습니다. 하나의 트랜잭션으로 묶여 있던 작업이 둘로 나뉘면서 부분 실패 상태가 생기고, 그것을 다루려면 보상 작업이나 사가가 필요합니다. Fowler의 \"Distributed systems are harder to program, since remote calls are slow and always at risk of failure\"가 이 순간부터 적용됩니다. 모듈 경계가 해 주는 것은 '어디를 자를지 안다'까지이고, 자른 뒤의 비용은 그대로입니다.",
      condition:
        "모듈이 다른 모듈의 테이블을 읽지 않을 것. 코드 경계만 있고 데이터를 공유하고 있었다면 분리 작업의 대부분이 데이터 분리가 됩니다.",
      versus:
        "모듈 경계가 없었다면 '배송이 어디까지인가'부터 조사해야 하고, 그 조사만 몇 주가 걸립니다. Fowler가 \"Monolith First\"에서 \"you can figure out what the right boundaries are\"라고 한 것이 이 단계의 가치입니다.",
    },
  ],

  pros: [
    {
      claim: "경계가 사람의 규율이 아니라 빌드로 지켜집니다",
      because:
        "Fowler가 모놀리스의 모듈 경계에 붙인 조건이 \"but it requires discipline\"인데, 규율은 마감과 인원 변화에 약합니다. 빌드 설정과 CI 규칙으로 옮기면 급한 날에도 뚫리지 않습니다. 이것이 모듈형 아키텍처의 거의 유일하면서 가장 큰 가치입니다.",
      unless:
        "규칙이 실패할 때마다 예외를 추가하는 문화라면 아무것도 달라지지 않습니다. 예외에 만료일을 붙이는 정도의 운영이 필요합니다.",
    },
    {
      claim: "내부 구현을 자유롭게 바꿀 수 있습니다",
      because:
        "공개 API가 좁으면 그 뒤는 무엇이든 해도 됩니다. 테이블을 바꾸고, 캐시를 넣고, 라이브러리를 교체해도 호출하는 쪽이 보는 모양이 같으면 끝입니다. Fowler와 Lewis의 컴포넌트 정의 \"independently replaceable and upgradeable\"이 그 상태입니다.",
      unless:
        "공개 API가 엔티티를 노출하고 있으면 내부 구조가 곧 계약이라 아무것도 자유롭지 않습니다.",
    },
    {
      claim: "분산 시스템의 비용 없이 모듈 경계를 얻습니다",
      because:
        "Fowler가 마이크로서비스의 이점으로 \"Microservices reinforce modular structure\"를 들면서도 \"there is no reason, in theory, why a microservices should have stronger module boundaries than a monolith\"라고 덧붙였습니다. 모듈형 아키텍처는 프로세스를 나누지 않고 같은 강제를 얻으려는 시도이고, 그래서 네트워크 실패·최종 일관성·운영 복잡도가 전혀 없습니다. 호출은 여전히 함수 호출이고 트랜잭션은 하나로 묶입니다.",
      unless:
        "모듈별 독립 배포나 독립 확장이 목표라면 이 방식으로는 얻을 수 없습니다. 그때는 배포를 나눠야 하고 그 비용을 받아들여야 합니다.",
    },
    {
      claim: "나중에 나눌 수 있는 상태를 유지합니다",
      because:
        "경계가 지켜지고 있으면 '어디를 자를지'가 이미 정해져 있습니다. Fowler의 Monolith First 논지가 바로 이것입니다 — 먼저 모놀리스로 만들어 \"you can figure out what the right boundaries are\". 모듈형은 그 경계를 찾은 뒤 잃어버리지 않게 하는 방법입니다.",
      unless:
        "모듈들이 같은 테이블을 공유하고 있으면 코드만 떨어져 있을 뿐 자를 수 없습니다.",
    },
  ],

  cons: [
    {
      claim: "공개 API를 설계하고 유지하는 비용이 생깁니다",
      because:
        "모듈 사이에 주고받을 타입을 따로 만들어야 하고, 내부 모델과 그 타입 사이에 변환 코드가 붙습니다. 필드 하나 추가하는 일이 '공개 API를 바꿀 것인가'라는 결정이 되고, 그 결정에는 다른 모듈 담당자와의 협의가 따라옵니다.",
      unless:
        "모듈이 두세 개뿐이고 한 팀이 전부 소유한다면 이 협의 비용이 거의 없습니다. 그때는 이득도 작습니다.",
    },
    {
      claim: "데이터 경계는 만들어 주지 않습니다",
      because:
        "import 규칙이 완벽해도 두 모듈이 같은 테이블을 읽고 쓰면 스키마는 공유됩니다. SQL은 모듈 규칙을 모릅니다. 실제로 많은 '모듈형' 코드베이스가 코드는 깔끔하게 나뉘어 있는데 조회 쿼리가 네 모듈의 테이블을 조인하고 있습니다.",
      unless:
        "모듈별 스키마 소유를 함께 도입하면 해결되지만, 그러면 모듈 간 조인을 포기해야 하고 그 비용이 작지 않습니다. 그 지점이 모듈형 모놀리스로 넘어가는 선입니다.",
    },
    {
      claim: "경계를 잘못 그으면 모듈 간 호출이 폭증합니다",
      because:
        "함께 바뀌는 것을 서로 다른 모듈에 두면, 기능 하나를 고칠 때마다 두 모듈의 공개 API를 동시에 바꿔야 합니다. 그러면 경계가 도움이 아니라 장애물이 되고, 'API를 우회하자'는 압력이 생깁니다.",
      unless:
        "경계를 바운디드 컨텍스트 같은 업무 기준으로 그으면 이 문제가 줄어듭니다. 기술 기준(엔티티별, 화면별)으로 자르면 거의 확실히 이 문제가 생깁니다.",
    },
    {
      claim: "초기 코드베이스에서는 경계를 그을 근거가 없습니다",
      because:
        "무엇이 함께 바뀌는지는 몇 달 지나야 알 수 있습니다. 프로젝트 시작 시점에 모듈을 나누면 추측으로 선을 긋는 것이고, 틀린 선은 위의 호출 폭증 문제를 만듭니다.",
      unless:
        "하나의 모듈로 시작해 변경 이력이 쌓인 뒤 나누면 훨씬 정확합니다. Fowler의 Monolith First와 같은 논리입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "여러 팀이 하나의 코드베이스를 함께 쓰는 경우",
        why: "팀마다 소유하는 모듈이 분명해지고, 남의 내부를 건드리는 변경이 CI에서 걸립니다. 리뷰에서 매번 지적할 필요가 없어집니다.",
      },
      {
        case: "언젠가 일부를 서비스로 떼어낼 가능성이 있는 시스템",
        why: "경계를 지금 지켜 두면 나중의 분리가 '옮기기'가 되고, 지키지 않으면 '다시 쓰기'가 됩니다.",
      },
      {
        case: "코드베이스가 커져서 변경 영향 범위를 가늠하기 어려워진 경우",
        why: "모듈 경계가 영향 범위의 상한을 정해 줍니다. '이 변경은 이 모듈 안에서 끝난다'를 빌드가 보증합니다.",
      },
      {
        case: "마이크로서비스를 검토했지만 운영 비용이 부담스러운 팀",
        why: "모듈 경계라는 이득만 가져오고 분산의 비용은 지불하지 않습니다. 실무에서 가장 흔한 선택입니다.",
      },
    ],
    overkillWhen: [
      {
        case: "개발자가 한두 명이고 전체를 머릿속에 담고 있는 경우",
        why: "경계를 강제해서 얻는 것이 거의 없고, 공개 API 설계와 변환 코드만 늘어납니다.",
      },
      {
        case: "도메인을 아직 모르는 프로젝트 초기",
        why: "경계를 추측으로 긋게 되고, 틀린 경계는 모듈 간 호출을 폭증시킵니다.",
      },
      {
        case: "기능이 전부 서로 깊게 얽혀 있는 시스템",
        why: "자를 선이 없는데 억지로 나누면 모든 변경이 여러 모듈의 공개 API를 동시에 건드립니다.",
      },
      {
        case: "모듈 경계를 CI에서 검사할 생각이 없는 경우",
        why: "검사 없는 모듈화는 패키지 이름 규칙일 뿐이고, Fowler가 말한 '규율에 의존하는 상태' 그대로입니다.",
      },
    ],
    teamNeeds:
      "추가 운영 인프라는 필요 없습니다. 필요한 것은 ① 경계 검사를 CI에 넣고 유지하는 것, ② 공개 API 변경 절차에 대한 합의 — 보통 '기존 메서드를 남기고 새것을 추가한 뒤 옮긴다'로 정합니다, ③ 모듈 소유자를 정하는 것 — CODEOWNERS 파일 정도면 충분합니다. 세 가지 모두 하루 안에 세팅할 수 있는 일이고, 유지가 어려운 쪽입니다.",
    smallProjectCost:
      "가장 가벼운 형태라면 비용이 거의 없습니다. 패키지를 api/internal로 나누고 ArchUnit 규칙 한 줄 또는 dependency-cruiser 규칙 하나를 CI에 넣는 것으로 시작할 수 있습니다. 비싼 것은 Gradle 서브프로젝트 분리와 공개 API 타입을 따로 만드는 부분이고, 그것은 모듈이 셋 이상이고 팀이 둘 이상일 때 의미가 생깁니다. 작은 프로젝트라면 가벼운 형태만 쓰고 나머지는 필요해질 때 추가하면 됩니다.",
  },

  misconceptions: [
    {
      claim: "패키지를 기능별로 나누면 모듈형 아키텍처다.",
      verdict: "아니요",
      explanation:
        "확인 방법이 간단합니다. 다른 모듈의 internal 클래스를 import하는 코드를 한 줄 써 보세요. 빌드가 성공한다면 경계는 존재하지 않습니다. Fowler가 모놀리스의 모듈 경계에 \"but it requires discipline\"이라는 단서를 단 이유가 이것입니다 — 패키지 분리는 약속이고, 약속은 급한 날 깨집니다. 모듈형 아키텍처의 실체는 폴더 구조가 아니라 그 구조를 강제하는 빌드 설정과 CI 규칙입니다.",
    },
    {
      claim: "모듈을 나누면 나중에 마이크로서비스로 쉽게 전환할 수 있다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "'어디를 자를지 안다'는 점에서는 큰 도움이 됩니다. 그 조사만으로도 몇 주가 걸리는 일이기 때문입니다. 하지만 '쉽다'는 과장입니다. 인프로세스 호출이 네트워크 호출이 되는 순간 호출이 실패하고 느려지고 중복될 수 있게 되고, 하나였던 트랜잭션이 둘로 나뉘면서 부분 실패 상태가 생깁니다. Fowler가 비용으로 꼽은 Distribution, Eventual Consistency, Operational Complexity가 전부 그때 시작됩니다. 그리고 더 현실적인 걸림돌은 데이터입니다 — 모듈들이 같은 테이블을 쓰고 있다면 코드 경계가 완벽해도 분리 작업의 대부분은 데이터 분리입니다.",
    },
    {
      claim: "모듈형 아키텍처와 모듈형 모놀리스는 같은 말이다.",
      verdict: "조건부",
      explanation:
        "실무에서 자주 섞여 쓰이고, 겹치는 부분이 많습니다. 이 사이트에서는 구분합니다. 모듈형 아키텍처는 '코드를 모듈로 나누고 경계를 강제한다'까지이고, 모듈형 모놀리스는 거기에 '모듈이 자기 데이터를 소유한다'와 '하나의 단위로 배포한다'는 시스템 구성 차원의 결정을 더합니다. 그래서 분류도 다릅니다 — 전자는 애플리케이션 내부 구조, 후자는 시스템 구성 및 배포입니다. 코드 경계만 있고 네 모듈이 서로의 테이블을 조인한다면, 모듈형 아키텍처라고 부를 수는 있어도 모듈형 모놀리스는 아닙니다.",
    },
    {
      claim: "모듈 경계를 지키면 모듈끼리 영향을 주지 않는다.",
      verdict: "아니요",
      explanation:
        "코드 수준에서는 그렇지만 세 가지가 남습니다. ① 데이터 — 같은 테이블을 읽으면 스키마 변경이 전파됩니다. ② 공개 API — 그 계약을 바꾸면 당연히 사용처가 전부 영향받고, 이것은 설계상 의도된 것입니다. ③ 런타임 자원 — 같은 프로세스에 있으므로 한 모듈이 메모리를 다 쓰거나 커넥션 풀을 고갈시키면 모든 모듈이 멈춥니다. 세 번째는 모듈화로 전혀 해결되지 않고, 그것을 해결하려면 프로세스를 나눠야 합니다. Fowler가 마이크로서비스의 이점으로 Fault isolation을 따로 꼽는 이유입니다.",
    },
  ],

  related: [
    {
      slug: "modular-monolith",
      relation:
        "같은 모듈 경계에 데이터 소유와 배포 전략을 더한 것입니다. 코드 모듈화의 자연스러운 다음 단계입니다.",
    },
    {
      slug: "monolith",
      relation:
        "모듈형 아키텍처는 모놀리스를 버리는 것이 아니라 모놀리스 안을 정리하는 방법입니다. Fowler가 \"Do pay attention to good modularity within that monolith\"라고 한 그 작업입니다.",
    },
    {
      slug: "microservices",
      relation:
        "같은 '모듈 경계'라는 이득을 프로세스 분리로 얻는 쪽입니다. 강제는 더 강하지만 분산의 비용이 따라옵니다.",
    },
    {
      slug: "ddd",
      relation:
        "모듈 경계를 무엇을 기준으로 그을지의 답을 줍니다. 바운디드 컨텍스트 하나를 모듈 하나로 두는 것이 가장 흔합니다.",
    },
    {
      slug: "microkernel",
      relation:
        "모듈을 런타임에 등록하고 교체할 수 있게 만들면 플러그인 구조가 됩니다. 모듈형은 컴파일 시점 경계까지만 요구합니다.",
    },
  ],

  takeaways: [
    "모듈형 아키텍처의 실체는 폴더 구조가 아니라 경계를 강제하는 빌드 설정과 CI 규칙입니다. 다른 모듈의 internal을 import했을 때 빌드가 깨지는지로 확인합니다.",
    "Fowler는 모놀리스에서도 단단한 모듈 경계가 가능하지만 \"it requires discipline\"이라고 했습니다. 모듈형은 그 규율을 도구로 옮기는 일입니다.",
    "분산의 비용 없이 모듈 경계를 얻는 것이 핵심 이점입니다. 호출은 여전히 함수 호출이고 트랜잭션은 하나로 묶입니다.",
    "코드 경계는 데이터 경계를 만들어 주지 않습니다. 두 모듈이 같은 테이블을 읽으면 import 규칙이 완벽해도 스키마는 공유됩니다.",
    "경계는 변경 이력이 쌓인 뒤에 더 정확히 그을 수 있습니다. 처음부터 추측으로 나누면 모듈 간 호출만 늘어납니다.",
  ],

  quiz: [
    {
      question:
        "팀이 modules/order/api, modules/order/internal 구조로 코드를 나눴습니다. 모듈형 아키텍처가 실제로 작동하는지 확인하는 가장 확실한 방법은?",
      options: [
        "api 폴더의 클래스 수가 internal보다 적은지 확인한다.",
        "다른 모듈에서 order.internal의 클래스를 import하는 코드를 한 줄 써 보고, 빌드나 CI가 실패하는지 확인한다.",
        "설계 문서에 경계 규칙이 적혀 있는지 확인한다.",
        "모듈끼리 이벤트로만 통신하는지 확인한다.",
      ],
      answerIndex: 1,
      explanation:
        "폴더 이름은 아무것도 막지 못합니다. Fowler가 모놀리스의 모듈 경계에 \"but it requires discipline\"이라는 단서를 단 것이 정확히 이 지점이고, 모듈형 아키텍처는 그 규율을 Gradle의 implementation 선언이나 ArchUnit·dependency-cruiser 규칙으로 옮기는 일입니다. 문서에 적힌 규칙(세 번째)은 바로 그 '규율'이고, 급한 날에 깨집니다. 네 번째는 과한 조건입니다 — 모듈 간 직접 인터페이스 호출은 모듈형에서 정상이고, 이벤트는 더 느슨한 선택지일 뿐입니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "모듈 경계가 CI로 완벽하게 강제되고 있습니다. 그런데 재고 모듈이 테이블 구조를 바꾸려 하자 주문 모듈 담당자가 반대합니다. 가장 가능성이 높은 이유는?",
      options: [
        "주문 모듈이 재고 모듈의 공개 API를 쓰고 있기 때문이다.",
        "주문 모듈의 조회 쿼리가 stocks 테이블을 직접 조인해서 읽고 있기 때문이다. import 규칙은 SQL을 검사하지 않는다.",
        "ArchUnit 규칙이 잘못 작성되었기 때문이다.",
        "두 모듈이 같은 프로세스에 있기 때문이다.",
      ],
      answerIndex: 1,
      explanation:
        "코드 경계와 데이터 경계는 별개입니다. import 규칙이 완벽해도 SQL은 그것을 모르고, 조인 한 줄이면 다른 모듈의 테이블을 읽을 수 있습니다. 실제로 많은 '모듈형' 코드베이스가 코드는 깔끔하게 나뉘어 있는데 조회 쿼리가 여러 모듈의 테이블을 가로지릅니다. 공개 API를 쓰는 것(첫 번째)은 정상적인 사용이고 테이블 변경과 무관합니다. 같은 프로세스에 있는 것(네 번째)은 자원 공유 문제를 만들지만 스키마 변경과는 다른 얘기입니다. 이 문제를 다루려면 모듈별 스키마 소유가 필요하고, 그 지점이 모듈형 모놀리스로 넘어가는 선입니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
    {
      question:
        "모듈형으로 잘 나뉜 모놀리스에서 배송 모듈을 마이크로서비스로 떼어냈습니다. 인터페이스 시그니처는 그대로 두고 구현만 HTTP 클라이언트로 바꿨습니다. 새로 생기는 문제로 가장 중요한 것은?",
      options: [
        "인터페이스가 같으므로 새로운 문제는 없다.",
        "컴파일 시간이 길어진다.",
        "호출이 실패하거나 느려지거나 중복 실행될 수 있고, 하나였던 트랜잭션이 둘로 나뉘면서 부분 실패 상태를 다뤄야 한다.",
        "공개 API 타입을 JSON으로 직렬화할 수 없다.",
      ],
      answerIndex: 2,
      explanation:
        "같은 시그니처라도 인프로세스 호출과 네트워크 호출은 전혀 다른 것입니다. Fowler의 표현으로 \"Distributed systems are harder to program, since remote calls are slow and always at risk of failure\"이고, 그가 마이크로서비스의 비용으로 꼽은 Distribution, Eventual Consistency, Operational Complexity가 이 시점부터 적용됩니다. 특히 주문 생성과 배송 생성이 한 트랜잭션에 묶여 있었다면, 이제 주문은 저장됐는데 배송은 실패한 상태가 존재할 수 있고 보상 작업이나 사가가 필요해집니다. '인터페이스가 같으니 쉽다'는 생각이 이 전환에서 가장 흔하고 비싼 오해입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
  ],

  sources: [
    {
      title: "Microservice Trade-Offs",
      author: "Martin Fowler · 2015-07-01",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith: "서비스 경계의 이점과 원격 호출, 일관성, 운영 복잡성의 비용을 비교합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "Microservice Premium",
      author: "Martin Fowler · 2015-05-13",
      url: "https://martinfowler.com/bliki/MicroservicePremium.html",
      helpsWith: "서비스 분리에 따른 추가 비용과 이를 감당할 이유가 있는지 판단하는 기준입니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "Monolith First",
      author: "Martin Fowler · 2015-06-03",
      url: "https://martinfowler.com/bliki/MonolithFirst.html",
      helpsWith: "도메인 경계를 탐색할 때 모놀리스로 시작하는 전략과 한계를 다룬 저자의 견해입니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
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
      title: "What do you mean by \"Event-Driven\"?",
      author: "Martin Fowler · 2017-02-07",
      url: "https://martinfowler.com/articles/201701-event-driven.html",
      helpsWith: "이벤트 알림, 상태 전달, 이벤트 소싱, CQRS의 차이를 정리합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
  ],
};
