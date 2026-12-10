import type { Architecture } from "../types";

export const ddd: Architecture = {
  slug: "ddd",
  title: "DDD 기반 구조",
  englishTitle: "Domain-Driven Design",
  domain: "backend",
  category: "internal",
  difficulty: "advanced",
  concern: "approach",
  readingMinutes: 16,

  oneLiner:
    "업무 전문가와 개발자가 같은 언어로 도메인을 모델링하고, 하나의 거대한 모델 대신 경계가 분명한 여러 모델로 시스템을 나누는 설계 접근법입니다.",
  solves:
    "'주문'이라는 한 단어가 판매팀, 물류팀, 정산팀에서 서로 다른 것을 가리키는데 코드에는 Order 클래스가 하나뿐이라 필드가 계속 늘어나는 상황을 해결합니다.",
  coreIdea:
    "Fowler의 요약을 빌리면 \"DDD deals with large models by dividing them into different Bounded Contexts and being explicit about their interrelationships.\" 모델을 하나로 통일하려 하지 말고, 각각 내부적으로 일관된 여러 모델로 나눈 뒤 그 사이의 관계를 명시하라는 것입니다. 그가 Evans에게서 인용한 문장이 전제입니다. \"total unification of the domain model for a large system will not be feasible or cost-effective.\"",
  classificationNote:
    "DDD는 설계 접근법이지 폴더 구조가 아닙니다. 이 점이 이 사이트에서 가장 자주 오해되는 부분입니다. 레이어드·헥사고날·클린·어니언은 코드를 어디에 둘지에 대한 답이고, DDD는 그 안에 무엇을 넣을지, 그리고 시스템을 어떤 선으로 나눌지에 대한 답입니다. 그래서 '헥사고날이냐 DDD냐'는 질문 자체가 성립하지 않습니다. 보통은 함께 씁니다. domain/, application/, infrastructure/ 폴더를 만들었다고 DDD를 하는 것도 아닙니다.",
  combinesWith: [
    {
      slug: "hexagonal",
      note: "도메인 모델을 중심에 두고 기술을 어댑터로 밀어내는 배치입니다. DDD가 모델을, 헥사고날이 배치를 담당합니다.",
    },
    {
      slug: "onion",
      note: "Palermo의 첫 번째 원칙인 '독립적인 객체 모델이 중심'을 무엇으로 채울지에 대한 답이 DDD입니다.",
    },
    {
      slug: "modular-monolith",
      note: "바운디드 컨텍스트 하나를 모듈 하나로 두는 것이 가장 자연스러운 조합입니다.",
    },
    {
      slug: "microservices",
      note: "서비스 경계를 어디에 그을지의 후보선으로 바운디드 컨텍스트를 씁니다. 다만 컨텍스트가 곧 서비스여야 한다는 규칙은 없습니다.",
    },
    {
      slug: "event-driven",
      note: "컨텍스트 사이를 도메인 이벤트로 연결하면 모델을 공유하지 않고도 협력할 수 있습니다.",
    },
  ],

  why: {
    scenario:
      "OMS가 커지면서 Order 클래스의 필드가 마흔 개를 넘었습니다. 하나씩 보면 이유가 있습니다. 판매팀은 할인율과 쿠폰이 필요하고, 물류팀은 출고 창고와 송장 번호가 필요하고, 정산팀은 수수료율과 정산 예정일이 필요합니다. 그런데 어느 팀도 다른 팀의 필드를 쓰지 않습니다. 더 나쁜 것은 '주문 완료'의 뜻이 팀마다 다르다는 점입니다. 판매팀에게는 결제 승인, 물류팀에게는 출고 완료, 정산팀에게는 정산 확정입니다. 코드에는 status 필드 하나뿐이라 값이 계속 늘어납니다.",
    badCode: {
      lang: "java",
      caption:
        "세 팀의 서로 다른 '주문' 개념을 한 클래스에 밀어 넣은 결과입니다. 어느 팀의 요구가 바뀌어도 이 파일이 바뀌고, 모든 팀이 영향받습니다.",
      code: `public class Order {
    // 판매팀이 쓰는 것
    private String couponCode;
    private BigDecimal discountRate;
    private String promotionId;

    // 물류팀이 쓰는 것 (판매팀은 안 씀)
    private String warehouseId;
    private String trackingNumber;
    private LocalDate expectedDeliveryDate;

    // 정산팀이 쓰는 것 (앞의 두 팀 다 안 씀)
    private BigDecimal commissionRate;
    private LocalDate settlementDueDate;
    private String settlementBatchId;

    // 그리고 모두가 다르게 해석하는 하나의 상태 필드
    // PENDING, PAID, PREPARING, SHIPPED, DELIVERED,
    // SETTLEMENT_PENDING, SETTLED, ... 계속 늘어난다
    private OrderStatus status;
}`,
    },
    painPoints: [
      {
        title: "한 단어가 팀마다 다른 것을 가리킵니다",
        detail:
          "Fowler는 \"Different contexts may have completely different models of common concepts\"라고 썼습니다. 같은 '주문'이라도 판매 맥락의 주문과 물류 맥락의 주문은 다른 개념입니다. 코드가 그것을 하나로 합치면, 어느 쪽에도 정확하지 않은 모델이 남습니다.",
      },
      {
        title: "모델을 통일하려는 시도 자체가 비용을 만듭니다",
        detail:
          "Fowler가 Evans에게서 인용한 문장이 이것입니다. \"total unification of the domain model for a large system will not be feasible or cost-effective.\" 모든 팀을 만족시키는 하나의 Order를 설계하려는 회의가 몇 주씩 이어지고, 결론은 필드를 더 추가하는 것입니다.",
      },
      {
        title: "업무 용어와 코드 용어가 어긋납니다",
        detail:
          "회의에서는 '출고 지시'라고 부르는 것이 코드에는 OrderProcessStep2로 되어 있습니다. 그러면 요구사항을 코드로 옮길 때마다 번역이 필요하고, 번역에서 의미가 샙니다.",
      },
      {
        title: "모델에 행위가 없고 데이터만 남습니다",
        detail:
          "getter와 setter만 있는 Order와 1,000줄짜리 OrderService 조합이 흔합니다. 규칙이 여러 서비스에 흩어지면 '주문을 취소할 수 있는 조건'이 코드 네 곳에 각각 다르게 적혀 있게 됩니다.",
      },
    ],
    resolution:
      "DDD는 두 층위에서 답을 줍니다. 전략적 설계에서는 모델을 통일하려 하지 말고 나누라고 합니다. Fowler의 표현으로 DDD는 \"deals with large models by dividing them into different Bounded Contexts and being explicit about their interrelationships\"입니다. 판매 컨텍스트의 Order와 물류 컨텍스트의 Shipment는 다른 모델이고, 각각 내부적으로는 일관됩니다 — \"each of which can have a unified model\". 그리고 그 경계를 어디에 그을지에 대해 Fowler는 기술이 아니라 사람을 먼저 봅니다. \"Usually the dominant one is human culture, since models act as Ubiquitous Language.\" 전술적 설계에서는 각 컨텍스트 안의 모델에 행위를 모읍니다. 엔티티, 값 객체, 애그리거트, 도메인 서비스, 도메인 이벤트 같은 구성 요소가 그 수단입니다.",
  },

  components: [
    {
      name: "유비쿼터스 언어 (Ubiquitous Language)",
      role:
        "업무 전문가와 개발자가 같은 단어를 같은 뜻으로 쓰는 것입니다. 회의에서 쓰는 말이 클래스 이름과 메서드 이름에 그대로 나타납니다. Fowler는 모델이 유비쿼터스 언어로 작동하기 때문에 경계를 정하는 가장 큰 요인이 \"human culture\"라고 했습니다.",
      notResponsibleFor: [
        "전사 표준 용어집 — 컨텍스트마다 다른 언어를 가집니다",
        "기술 용어의 통일",
      ],
      connects:
        "바운디드 컨텍스트 하나에 유비쿼터스 언어 하나가 대응합니다. 경계를 넘으면 같은 단어가 다른 뜻이 될 수 있습니다.",
      inOms:
        "판매 컨텍스트에서 '주문 확정'은 결제 승인을 뜻하고, 물류 컨텍스트에서 '출고 확정'은 송장 발급을 뜻합니다. 두 단어를 억지로 합치지 않습니다.",
    },
    {
      name: "바운디드 컨텍스트 (Bounded Context)",
      role:
        "하나의 모델이 일관되게 적용되는 범위입니다. Fowler는 이것을 \"a central pattern in Domain-Driven Design\"이라고 했고, \"It is the focus of DDD's strategic design section\"이라고 설명했습니다.",
      notResponsibleFor: [
        "다른 컨텍스트의 모델 정의",
        "배포 단위 결정 — 컨텍스트가 곧 서비스는 아닙니다",
      ],
      connects:
        "컨텍스트 사이의 관계를 명시적으로 그립니다. Fowler: \"It's usually worthwhile to depict these using a context map.\"",
      inOms:
        "판매(Sales), 재고(Inventory), 배송(Shipping), 정산(Settlement)이 각각 하나의 컨텍스트입니다. 각각에 Order 또는 그에 대응하는 개념이 따로 있습니다.",
    },
    {
      name: "엔티티와 값 객체",
      role:
        "엔티티는 식별자로 구분되고 시간에 따라 상태가 바뀌는 것입니다. 값 객체는 식별자 없이 값으로만 구분되며 보통 불변입니다.",
      notResponsibleFor: ["저장 방법", "화면 표현"],
      connects:
        "애그리거트 안에 모여 하나의 일관성 단위를 이룹니다.",
      inOms:
        "Order와 Product는 엔티티입니다. Money, Address, OrderLine은 값 객체로 두는 것이 자연스럽습니다.",
    },
    {
      name: "애그리거트 (Aggregate)",
      role:
        "함께 일관성을 유지해야 하는 객체들의 묶음이고, 바깥에서는 루트 하나를 통해서만 접근합니다. 트랜잭션 경계와 저장 단위를 정하는 기준이 됩니다.",
      notResponsibleFor: [
        "여러 애그리거트에 걸친 즉시 일관성 — 그것은 보통 최종 일관성으로 다룹니다",
      ],
      connects:
        "다른 애그리거트는 객체 참조가 아니라 식별자로 가리키는 것이 일반적인 지침입니다.",
      inOms:
        "Order가 OrderLine들을 품은 애그리거트입니다. Product는 별도 애그리거트이므로 Order는 productId만 들고 있습니다.",
    },
    {
      name: "도메인 서비스",
      role:
        "어느 엔티티에도 자연스럽게 속하지 않는 업무 규칙을 담습니다. 여러 애그리거트에 걸친 계산 같은 것입니다.",
      notResponsibleFor: [
        "모든 로직의 수용 — 여기가 비대해지면 모델이 다시 빈 껍데기가 됩니다",
      ],
      connects: "엔티티와 값 객체를 사용합니다. 기술은 모릅니다.",
      inOms:
        "여러 창고의 재고를 합산해 배분을 결정하는 StockAllocationService.",
    },
    {
      name: "도메인 이벤트",
      role:
        "도메인에서 '일어난 일'을 과거형 이름으로 표현한 것입니다. 컨텍스트 사이를 모델 공유 없이 연결하는 수단이 됩니다.",
      notResponsibleFor: [
        "메시징 인프라 — 이벤트를 어떻게 전달할지는 별도 결정입니다",
        "이벤트 소싱 — 이벤트를 발행한다고 이벤트 소싱은 아닙니다",
      ],
      connects:
        "애그리거트가 이벤트를 만들고, 컨텍스트 경계 바깥에서 다른 컨텍스트가 구독합니다.",
      inOms: "OrderPlaced, StockReserved, ShipmentDispatched.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 4,
    nodes: [
      {
        id: "sales",
        label: "Sales Context",
        sublabel: "Order · Coupon",
        kind: "domain",
        col: 0,
        row: 1,
        detail:
          "판매 컨텍스트의 Order입니다. 쿠폰, 할인, 결제 승인을 압니다. 창고나 수수료율은 모릅니다. 이 안에서 '주문 확정'은 결제 승인을 뜻합니다.",
      },
      {
        id: "inventory",
        label: "Inventory Context",
        sublabel: "Stock · Reservation",
        kind: "domain",
        col: 1,
        row: 0,
        detail:
          "재고 컨텍스트입니다. 여기에는 Order가 아예 없고 Reservation(예약)이 있습니다. 같은 사건을 다른 개념으로 봅니다.",
      },
      {
        id: "shipping",
        label: "Shipping Context",
        sublabel: "Shipment · Warehouse",
        kind: "domain",
        col: 1,
        row: 2,
        detail:
          "배송 컨텍스트입니다. 여기의 중심 개념은 Shipment이고, 판매 쪽 Order의 쿠폰이나 할인은 알 필요가 없습니다. 필요한 것은 배송지와 품목뿐입니다.",
      },
      {
        id: "settlement",
        label: "Settlement Context",
        sublabel: "SettlementItem",
        kind: "domain",
        col: 2,
        row: 1,
        detail:
          "정산 컨텍스트입니다. 주문을 '정산 대상 항목'으로 봅니다. 여기서 '완료'는 정산 확정을 뜻하며, 판매 쪽 '완료'와 시점이 다릅니다.",
      },
      {
        id: "acl",
        label: "번역 계층 (ACL)",
        sublabel: "경계의 통역",
        kind: "outbound",
        col: 2,
        row: 2,
        detail:
          "한 컨텍스트의 개념을 다른 컨텍스트의 언어로 옮기는 자리입니다. 여기가 없으면 상류 모델이 하류로 그대로 새어 들어와 경계가 무너집니다. 이 자리가 있다는 것이 '컨텍스트 사이 관계를 명시한다'의 실제 모습입니다.",
      },
      {
        id: "events",
        label: "OrderPlaced 등",
        sublabel: "도메인 이벤트",
        kind: "core",
        col: 3,
        row: 1,
        detail:
          "컨텍스트가 서로의 모델을 참조하지 않고 협력하는 수단입니다. 주의: 이벤트를 발행한다고 이벤트 소싱이 되는 것이 아니고, 이벤트를 쓴다고 반드시 메시지 브로커가 필요한 것도 아닙니다.",
      },
    ],
    groups: [
      {
        label: "각 컨텍스트는 자기 모델과 자기 언어를 가짐",
        fromCol: 0,
        toCol: 2,
        fromRow: 0,
        toRow: 2,
        tone: "domain",
      },
    ],
    runtimeEdges: [
      { from: "sales", to: "events", kind: "async", label: "OrderPlaced 발행" },
      { from: "events", to: "inventory", kind: "async", label: "구독" },
      { from: "events", to: "shipping", kind: "async", label: "구독" },
      { from: "events", to: "settlement", kind: "async", label: "구독" },
      { from: "shipping", to: "acl", kind: "runtime", label: "개념 변환" },
      { from: "acl", to: "settlement", kind: "runtime" },
    ],
    dependencyEdges: [
      { from: "inventory", to: "events", kind: "dependency", label: "이벤트 계약만" },
      { from: "shipping", to: "events", kind: "dependency" },
      { from: "settlement", to: "acl", kind: "dependency" },
      { from: "acl", to: "shipping", kind: "dependency", label: "상류를 번역" },
    ],
    runtimeNote:
      "판매 컨텍스트에서 주문이 생기면 OrderPlaced 이벤트가 나가고, 재고·배송·정산이 각자 자기 방식으로 반응합니다. 재고는 Reservation을 만들고, 배송은 Shipment를 만들고, 정산은 SettlementItem을 만듭니다. 같은 사건에서 세 개의 다른 개념이 생기는 것이 정상입니다. 중요한 것은 이것이 반드시 비동기여야 한다는 뜻은 아니라는 점입니다 — 도메인 이벤트는 같은 프로세스 안에서 동기적으로 처리될 수도 있습니다.",
    dependencyNote:
      "컨텍스트가 서로의 모델 클래스를 import하지 않는다는 점이 핵심입니다. 의존하는 것은 이벤트의 계약(필드 몇 개짜리 단순 구조)이거나 번역 계층입니다. 만약 정산 컨텍스트가 판매 컨텍스트의 Order 클래스를 직접 쓰고 있다면, 폴더를 아무리 나눠도 바운디드 컨텍스트는 존재하지 않습니다. 모델이 경계를 넘는 순간 두 컨텍스트는 하나입니다.",
    altText:
      "네 개의 바운디드 컨텍스트가 있습니다. 왼쪽에 판매(Order, Coupon), 가운데 위에 재고(Stock, Reservation), 가운데 아래에 배송(Shipment, Warehouse), 오른쪽에 정산(SettlementItem)입니다. 판매가 도메인 이벤트를 발행하고 나머지 셋이 구독합니다. 배송과 정산 사이에는 번역 계층이 있어 한쪽의 개념을 다른 쪽 언어로 옮깁니다. 컨텍스트끼리 모델 클래스를 직접 참조하는 선은 없습니다.",
  },

  flow: [
    {
      id: "d1",
      title: "판매 컨텍스트가 주문을 받음",
      actor: "Sales Context",
      what: "쿠폰 적용과 결제 가능 여부를 판단해 Order 애그리거트를 만듭니다. 창고나 수수료는 생각하지 않습니다.",
      data: "요청 → Sales의 Order 애그리거트.",
      codeLocation: "contexts/sales/domain/Order.java",
      failure:
        "다른 컨텍스트의 필드가 여기 섞여 들어오는 것. '어차피 나중에 쓸 거니까'로 warehouseId를 넣는 순간 경계가 새기 시작합니다.",
      highlight: "sales",
    },
    {
      id: "d2",
      title: "도메인 이벤트 발행",
      actor: "Sales Context",
      what: "OrderPlaced 이벤트를 만듭니다. 이벤트에는 다른 컨텍스트가 필요로 하는 최소한만 담습니다.",
      data: "orderId, 품목 식별자와 수량, 배송지. 쿠폰 정보는 담지 않습니다.",
      codeLocation: "contexts/sales/domain/OrderPlaced.java",
      failure:
        "이벤트에 Sales의 Order 객체를 통째로 담는 것. 그러면 Sales 모델이 바뀔 때마다 모든 구독자가 깨집니다.",
      highlight: "events",
    },
    {
      id: "d3",
      title: "재고 컨텍스트가 자기 개념으로 해석",
      actor: "Inventory Context",
      what: "OrderPlaced를 받아 Reservation을 만듭니다. Order라는 단어를 쓰지 않습니다.",
      data: "이벤트 → Inventory의 Reservation 애그리거트.",
      codeLocation: "contexts/inventory/domain/Reservation.java",
      failure:
        "재고가 부족한 경우. 판매 쪽 주문은 이미 생성됐으므로 보상이 필요합니다. 여기가 사가가 등장하는 지점입니다.",
      highlight: "inventory",
    },
    {
      id: "d4",
      title: "배송 컨텍스트가 Shipment를 만듦",
      actor: "Shipping Context",
      what: "같은 이벤트에서 Shipment를 만듭니다. 한 주문이 여러 창고에서 나가면 Shipment가 여럿 생길 수 있습니다.",
      data: "이벤트 → Shipment 하나 이상.",
      codeLocation: "contexts/shipping/domain/Shipment.java",
      failure:
        "판매 쪽이 '주문 1건 = 배송 1건'을 가정하고 있었다면 여기서 깨집니다. 컨텍스트마다 수량 관계가 다를 수 있다는 것이 모델을 나누는 이유 중 하나입니다.",
      highlight: "shipping",
    },
    {
      id: "d5",
      title: "번역 계층을 거쳐 정산으로",
      actor: "ACL → Settlement Context",
      what: "배송 완료 정보를 정산이 이해하는 형태(SettlementItem)로 변환합니다.",
      data: "Shipment → SettlementItem. 필드 이름과 단위가 모두 바뀝니다.",
      codeLocation: "contexts/settlement/acl/ShipmentTranslator.java",
      failure:
        "번역 계층을 생략하고 Shipment를 그대로 쓰는 것. 편해 보이지만 배송 모델 변경이 정산을 깨뜨리게 됩니다.",
      highlight: "acl",
    },
  ],

  directory: {
    tree: [
      { path: "src/", depth: 0, kind: "dir" },
      { path: "contexts/", depth: 1, kind: "dir", note: "최상위를 컨텍스트로 나눔" },
      { path: "sales/", depth: 2, kind: "dir" },
      { path: "domain/Order.java", depth: 3, kind: "file", note: "판매의 Order" },
      { path: "domain/Coupon.java", depth: 3, kind: "file" },
      { path: "domain/OrderPlaced.java", depth: 3, kind: "file", note: "도메인 이벤트" },
      { path: "application/PlaceOrderService.java", depth: 3, kind: "file" },
      { path: "infrastructure/JpaOrderRepository.java", depth: 3, kind: "file" },
      { path: "inventory/", depth: 2, kind: "dir" },
      { path: "domain/Reservation.java", depth: 3, kind: "file", note: "Order가 없음" },
      { path: "domain/Stock.java", depth: 3, kind: "file" },
      { path: "application/ReserveStockHandler.java", depth: 3, kind: "file" },
      { path: "shipping/", depth: 2, kind: "dir" },
      { path: "domain/Shipment.java", depth: 3, kind: "file" },
      { path: "settlement/", depth: 2, kind: "dir" },
      { path: "domain/SettlementItem.java", depth: 3, kind: "file" },
      { path: "acl/ShipmentTranslator.java", depth: 3, kind: "file", note: "번역 계층" },
      { path: "shared/", depth: 1, kind: "dir", note: "컨텍스트 공통 — 최소한만" },
      { path: "events/EventBus.java", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "최상위가 계층이 아니라 컨텍스트인 이유",
        detail:
          "최상위를 domain/, application/, infrastructure/로 나누면 네 컨텍스트의 도메인 모델이 한 폴더에 섞입니다. 그러면 Sales의 Order와 Shipping의 Shipment가 서로를 import하는 것을 아무도 막지 못합니다. 컨텍스트를 먼저 나누면 경계가 폴더 구조에 드러나고, 린트 규칙으로 강제할 자리가 생깁니다.",
      },
      {
        title: "컨텍스트마다 내부 구조가 달라도 되는 이유",
        detail:
          "sales는 도메인 모델이 복잡해서 domain/application/infrastructure 세 층을 두었지만, settlement는 규칙이 단순하면 그렇게 하지 않아도 됩니다. DDD는 각 컨텍스트 안의 구조를 지정하지 않습니다. 컨텍스트마다 레이어드, 헥사고날, 수직 슬라이스 중 적합한 것을 고르면 됩니다.",
      },
      {
        title: "acl/ 폴더가 따로 있는 이유",
        detail:
          "다른 컨텍스트의 개념을 받아들이는 지점을 눈에 보이게 만듭니다. 이 폴더가 없고 settlement/domain에서 shipping의 클래스를 import하고 있다면, 두 컨텍스트는 이름만 다를 뿐 하나의 모델입니다.",
      },
      {
        title: "shared/를 거의 비워 두는 이유",
        detail:
          "컨텍스트 사이의 공유는 곧 결합입니다. 이벤트 전달 수단이나 공통 식별자 타입 정도만 두고, 도메인 개념은 절대 올리지 않습니다. '공통 Order를 shared에 두자'는 제안이 나오는 순간 이 구조는 원래의 거대 모델로 되돌아갑니다.",
      },
    ],
    alternatives:
      "컨텍스트를 폴더가 아니라 빌드 모듈로 분리하면 경계가 컴파일 수준에서 강제됩니다(모듈형 모놀리스). 더 나아가 컨텍스트마다 별도 배포 단위로 만들면 마이크로서비스가 됩니다. 반대로 컨텍스트가 두세 개뿐이고 팀이 하나라면 폴더 수준 분리만으로 충분합니다. 중요한 것은 이것이 세 가지 다른 결정이라는 점입니다. 바운디드 컨텍스트는 모델의 경계이고, 모듈은 코드의 경계이고, 서비스는 배포의 경계입니다. 셋을 일치시키는 것이 흔하지만 필수는 아닙니다.",
    caveat:
      "domain/, application/, infrastructure/ 폴더를 만들었다고 DDD가 되는 것이 아닙니다. 그것은 헥사고날이나 어니언의 배치이지 DDD가 아닙니다. 확인 방법은 세 가지입니다. ① 코드의 클래스 이름이 업무 전문가가 쓰는 단어와 같은가. OrderProcessStep2 같은 이름이 있다면 유비쿼터스 언어가 없는 것입니다. ② 도메인 클래스에 행위가 있는가, 아니면 getter만 있고 규칙은 서비스에 있는가. ③ 컨텍스트가 서로의 모델을 import하는가. 셋 중 하나라도 어긋나면 폴더 이름만 DDD입니다.",
  },

  code: {
    intro:
      "DDD는 코드 구조보다 모델링에 관한 것이라서, 코드 예제가 보여 줄 수 있는 것은 제한적입니다. 여기서는 두 가지에 집중합니다. ① 도메인 모델에 행위가 있다는 것이 실제로 어떤 모습인지. ② 두 컨텍스트가 같은 사건을 다르게 모델링하면서도 모델을 공유하지 않고 협력하는 모습. 나머지(컨텍스트를 어디에 그을지, 유비쿼터스 언어를 어떻게 만들지)는 코드로 보여 줄 수 없는 부분이고, 사실 그쪽이 DDD의 핵심입니다.",

    howToRun:
      "컨텍스트마다 애플리케이션 서비스를 두고, 인메모리 이벤트 버스로 연결합니다. 실제 서비스라면 이 자리에 메시지 브로커나 트랜잭셔널 아웃박스가 들어갑니다. 교육용으로는 같은 프로세스 안에서 동기적으로 처리하며, 그래도 '컨텍스트가 모델을 공유하지 않는다'는 점은 똑같이 확인할 수 있습니다.",
    omitted: [
      "트랜잭션 경계 — 실제로는 애그리거트 하나가 한 트랜잭션입니다",
      "이벤트 발행과 DB 저장의 원자성 — 아웃박스 패턴이 필요한 지점",
      "동시성 제어 — 애그리거트에는 보통 낙관적 락을 씁니다",
      "인증·인가, 입력 검증",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상. 도메인 패키지에는 프레임워크 의존이 없습니다.",
        files: [
      {
        path: "contexts/sales/domain/Order.java",
        lang: "java",
        does:
          "판매 컨텍스트의 Order 애그리거트입니다. 쿠폰과 결제만 알고, 창고와 수수료는 모릅니다.",
        connects:
          "같은 컨텍스트의 Coupon, OrderLine을 씁니다. 다른 컨텍스트의 어떤 클래스도 import하지 않습니다.",
        principle:
          "세 가지를 보세요. ① 필드가 '판매'에 필요한 것으로만 제한되어 있습니다 — warehouseId도 commissionRate도 없습니다. ② place()와 cancel() 안에 규칙이 있습니다. 서비스가 if로 검사하고 setter를 호출하는 대신, 객체가 스스로 판단합니다. ③ 다른 애그리거트(Product)를 객체가 아니라 productId로 참조합니다. 애그리거트 경계를 넘는 참조는 식별자로 하는 것이 일반적인 지침입니다.",
        production:
          "낙관적 락을 위한 version 필드가 필요합니다. 또 도메인 이벤트를 애그리거트가 모아 두었다가 저장 시점에 꺼내는 패턴을 쓰는 것이 보통인데, 여기서는 단순화했습니다. 저장 직후 이벤트 발행 사이에 장애가 나면 이벤트가 유실되므로 실제로는 아웃박스 패턴이 필요합니다.",
        highlightLines: [11, 12, 13, 30, 31],
        highlightNote:
          "같은 주문이라도 판매 컨텍스트에는 창고나 수수료 같은 개념이 없다는 점입니다.",
        code: `package com.example.oms.contexts.sales.domain;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * 판매 컨텍스트의 Order.
 * 이 안에서 "주문 확정"은 결제 승인을 뜻한다.
 */
public class Order {
    // 판매에 필요한 것만 있다.
    // warehouseId도 commissionRate도 여기 없다 — 다른 컨텍스트의 개념이다.
    private final String id;
    private final String customerId;
    private final List<OrderLine> lines;   // 애그리거트 안의 값 객체
    private final Money total;
    private OrderStatus status;
    private final Instant placedAt;

    private Order(String id, String customerId, List<OrderLine> lines,
                  Money total, OrderStatus status, Instant placedAt) {
        this.id = id; this.customerId = customerId;
        this.lines = List.copyOf(lines); this.total = total;
        this.status = status; this.placedAt = placedAt;
    }

    /** 생성 규칙이 객체 안에 있다. 서비스가 밖에서 검사하지 않는다. */
    public static Order place(String customerId, List<OrderLine> lines,
                              Coupon coupon) {
        if (lines.isEmpty()) {
            throw new IllegalArgumentException("주문 항목이 비어 있습니다.");
        }
        Money subtotal = lines.stream()
                .map(OrderLine::amount)
                .reduce(Money.ZERO, Money::plus);

        // 쿠폰 적용 가능 여부는 쿠폰이 스스로 판단한다.
        Money total = coupon == null ? subtotal : coupon.applyTo(subtotal);

        return new Order(UUID.randomUUID().toString(), customerId,
                lines, total, OrderStatus.PLACED, Instant.now());
    }

    /** 취소 가능 조건이 한 곳에만 있다. 서비스 네 곳에 흩어지지 않는다. */
    public void cancel(String reason) {
        if (status != OrderStatus.PLACED) {
            throw new IllegalStateException(
                    "결제 승인 전 상태에서만 취소할 수 있습니다. 현재: " + status);
        }
        this.status = OrderStatus.CANCELLED;
    }

    /** 다른 컨텍스트가 필요로 하는 최소한만 담은 이벤트. */
    public OrderPlaced toEvent(String shippingAddress) {
        return new OrderPlaced(
                id,
                lines.stream()
                        // 애그리거트 경계를 넘는 참조는 식별자로 한다.
                        .map(l -> new OrderPlaced.Item(l.productId(), l.quantity()))
                        .toList(),
                shippingAddress,
                placedAt);
    }

    public String id() { return id; }
    public Money total() { return total; }
    public OrderStatus status() { return status; }
}

// ── contexts/sales/domain/Money.java (값 객체) ─────────
package com.example.oms.contexts.sales.domain;

// 식별자가 없고 값으로만 구분된다. 불변이다.
public record Money(long amount, String currency) {
    public static final Money ZERO = new Money(0, "KRW");

    public Money {
        if (amount < 0) throw new IllegalArgumentException("음수 금액");
    }

    public Money plus(Money other) {
        if (!currency.equals(other.currency)) {
            throw new IllegalArgumentException("통화가 다릅니다.");
        }
        return new Money(amount + other.amount, currency);
    }
}`,
      },
      {
        path: "contexts/inventory/application/ReserveStockHandler.java + contexts/sales/domain/OrderPlaced.java",
        lang: "java",
        does:
          "같은 사건을 재고 컨텍스트가 자기 개념(Reservation)으로 해석하는 모습입니다.",
        connects:
          "OrderPlaced 이벤트만 알고, Sales의 Order 클래스는 모릅니다. 이벤트는 단순 데이터 구조입니다.",
        principle:
          "import 문을 보세요. inventory 패키지가 sales.domain.Order를 import하지 않습니다. 이벤트 타입 하나만 공유합니다. 그리고 여기에는 'Order'라는 단어가 쓰이지 않습니다 — 재고 컨텍스트의 언어에는 주문이 아니라 예약이 있습니다. 같은 사건에서 두 개의 다른 개념이 생기는 것이 바운디드 컨텍스트가 작동하는 모습입니다.",
        production:
          "재고 부족으로 예약에 실패하면 판매 쪽 주문은 이미 생성된 상태입니다. 보상 작업이 필요하고, 그것을 체계적으로 다루는 것이 사가 패턴입니다. 또 같은 이벤트가 중복 전달될 수 있으므로 orderId를 멱등성 키로 쓰는 처리가 필요합니다.",
        highlightLines: [7, 8, 9, 21, 22, 36],
        highlightNote:
          "컨텍스트를 건너는 것은 도메인 모델이 아니라 단순 데이터이고, 받는 쪽은 자기 언어인 예약으로 바꿔 다룹니다.",
        code: `// ── contexts/sales/domain/OrderPlaced.java ────────────
package com.example.oms.contexts.sales.domain;

import java.time.Instant;
import java.util.List;

// 컨텍스트 사이를 건너는 것은 모델이 아니라 단순 데이터 구조다.
// Order 객체를 통째로 담지 않는다.
public record OrderPlaced(
        String orderId,
        List<Item> items,
        String shippingAddress,
        Instant occurredAt
) {
    public record Item(String productId, int quantity) {}
}

// ── contexts/inventory/application/ReserveStockHandler.java ──
package com.example.oms.contexts.inventory.application;

// sales.domain.Order를 import하지 않는다. 이벤트 타입만 안다.
import com.example.oms.contexts.sales.domain.OrderPlaced;
import com.example.oms.contexts.inventory.domain.*;

public class ReserveStockHandler {
    private final StockRepository stocks;
    private final ReservationRepository reservations;

    public ReserveStockHandler(StockRepository stocks,
                               ReservationRepository reservations) {
        this.stocks = stocks;
        this.reservations = reservations;
    }

    public void handle(OrderPlaced event) {
        // 재고 컨텍스트의 언어에는 "주문"이 없다. "예약"이 있다.
        Reservation reservation = Reservation.openFor(event.orderId());

        for (OrderPlaced.Item item : event.items()) {
            Stock stock = stocks.findByProductId(item.productId());
            // 재고가 충분한지는 Stock이 스스로 판단한다.
            reservation.add(stock.reserve(item.quantity()));
        }

        reservations.save(reservation);
    }
}

// ── contexts/inventory/domain/Stock.java ──────────────
package com.example.oms.contexts.inventory.domain;

public class Stock {
    private final String productId;
    private int available;
    private int reserved;

    public ReservedLine reserve(int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("수량 오류");
        if (available < quantity) {
            throw new InsufficientStockException(productId, quantity, available);
        }
        available -= quantity;
        reserved += quantity;
        return new ReservedLine(productId, quantity);
    }
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript / Express",
        stack: "Node.js 20+ · Express 5 (expressjs.com 기준 5.3.0, 2026-12-08 확인)",
        files: [
      {
        path: "contexts/sales/domain/order.js",
        lang: "javascript",
        does: "판매 컨텍스트의 Order입니다. Java 예제와 같은 규칙을 담습니다.",
        connects:
          "같은 컨텍스트의 money.js를 require합니다. 다른 컨텍스트는 참조하지 않습니다.",
        principle:
          "place와 cancel이 규칙을 들고 있고, 반환 객체가 동작을 노출합니다. 그리고 toEvent가 '바깥에 내보낼 최소한의 모양'을 따로 만든다는 점을 보세요. 내부 모델을 그대로 던지지 않는 것이 경계를 지키는 방법입니다.",
        production:
          "JavaScript에서는 모듈 경계를 강제하기 어렵습니다. dependency-cruiser로 'contexts/inventory는 contexts/sales/domain을 require할 수 없다(단 events는 예외)' 규칙을 CI에 거는 것이 사실상 필수입니다.",
        highlightLines: [9, 10],
        highlightNote:
          "판매 컨텍스트가 다루는 개념만 남긴 부분입니다.",
        code: `'use strict';

const { randomUUID } = require('node:crypto');
const { money, ZERO } = require('./money');

function placeOrder({ customerId, lines, coupon }) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new TypeError('주문 항목이 비어 있습니다.');
  }
  // 판매에 필요한 개념만 다룬다.
  // 창고, 송장, 수수료는 여기 등장하지 않는다.
  const subtotal = lines.reduce((sum, l) => sum.plus(l.amount), ZERO);
  const total = coupon ? coupon.applyTo(subtotal) : subtotal;

  let status = 'PLACED';
  const id = randomUUID();
  const placedAt = new Date().toISOString();

  return {
    get id() { return id; },
    get total() { return total; },
    get status() { return status; },

    /** 취소 조건이 객체 안에 있다. */
    cancel() {
      if (status !== 'PLACED') {
        throw new Error('결제 승인 전 상태에서만 취소할 수 있습니다. 현재: ' + status);
      }
      status = 'CANCELLED';
    },

    /** 바깥에 내보낼 모양을 따로 만든다. 내부 모델을 그대로 던지지 않는다. */
    toEvent(shippingAddress) {
      return Object.freeze({
        type: 'OrderPlaced',
        orderId: id,
        items: lines.map((l) => ({
          productId: l.productId,   // 식별자로만 참조
          quantity: l.quantity,
        })),
        shippingAddress,
        occurredAt: placedAt,
      });
    },
  };
}

module.exports = { placeOrder };`,
      },
      {
        path: "contexts/settlement/acl/shipmentTranslator.js + wiring.js",
        lang: "javascript",
        does:
          "배송 컨텍스트의 개념을 정산 컨텍스트의 언어로 옮기는 번역 계층과, 컨텍스트들을 이벤트로 연결하는 배선입니다.",
        connects:
          "번역 계층만 배송 쪽 모양을 알고, settlement/domain은 모릅니다. wiring.js가 모든 컨텍스트를 아는 유일한 파일입니다.",
        principle:
          "번역 계층이 따로 있다는 것이 핵심입니다. 이 함수를 없애고 settlement에서 shipment 객체를 그대로 쓰면 코드는 짧아지지만, 배송 모델이 바뀔 때마다 정산이 깨집니다. 필드 이름이 바뀌는 것(trackingNumber → deliveryRef)을 보세요. 컨텍스트마다 같은 것을 다른 이름으로 부르는 것이 정상이고, 번역 계층이 그 차이를 흡수합니다.",
        production:
          "인메모리 이벤트 버스는 교육용입니다. 실제로는 발행과 DB 저장의 원자성이 보장되지 않아 이벤트가 유실되거나 중복될 수 있고, 그래서 아웃박스 패턴과 멱등 처리가 필요합니다. 또 이벤트가 비동기가 되는 순간 컨텍스트 사이에 최종 일관성이 생깁니다.",
        highlightLines: [8, 9, 10, 11],
        highlightNote:
          "컨텍스트마다 부르는 이름이 달라서, 넘어올 때 번역되는 자리입니다.",
        code: `// ── contexts/settlement/acl/shipmentTranslator.js ─────
'use strict';

// 배송 컨텍스트의 개념을 정산의 언어로 옮긴다.
// 이 함수가 없으면 배송 모델 변경이 정산으로 그대로 전파된다.
function toSettlementItem(shipmentDispatched) {
  return {
    // 이름이 바뀐다. 컨텍스트마다 부르는 말이 다르기 때문이다.
    settlementRef: shipmentDispatched.shipmentId,
    deliveryRef: shipmentDispatched.trackingNumber,
    sellerId: shipmentDispatched.warehouse.ownerId,
    // 정산은 '원 단위 합계'만 필요하다. 품목 단위는 버린다.
    amount: shipmentDispatched.items
      .reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    dispatchedOn: shipmentDispatched.occurredAt.slice(0, 10),
  };
}

module.exports = { toSettlementItem };

// ── wiring.js (컨텍스트를 아는 유일한 파일) ────────────
'use strict';
const { createEventBus } = require('./shared/events/eventBus');
const { reserveStock } = require('./contexts/inventory/application');
const { createShipments } = require('./contexts/shipping/application');
const { toSettlementItem } = require('./contexts/settlement/acl/shipmentTranslator');
const { recordSettlement } = require('./contexts/settlement/application');

function wire({ repositories }) {
  const bus = createEventBus();

  // 같은 사건에 세 컨텍스트가 각자의 개념으로 반응한다.
  bus.on('OrderPlaced', (e) => reserveStock(e, repositories.inventory));
  bus.on('OrderPlaced', (e) => createShipments(e, repositories.shipping));

  // 배송 → 정산 사이에는 번역이 들어간다.
  bus.on('ShipmentDispatched', (e) =>
    recordSettlement(toSettlementItem(e), repositories.settlement)
  );

  return bus;
}

module.exports = { wire };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "settlement-rule",
      trigger:
        "정산 수수료 규칙이 판매처별로 달라집니다. 정산팀만의 요구입니다.",
      before:
        "정산 컨텍스트가 SettlementItem과 자기 수수료 규칙을 들고 있습니다.",
      impactPoint: "정산 컨텍스트 내부.",
      touched: [
        {
          path: "contexts/settlement/domain/SettlementItem.java",
          why: "판매처별 수수료율 개념이 추가됩니다.",
        },
        {
          path: "contexts/settlement/domain/CommissionPolicy.java (신규)",
          why: "규칙이 복잡해지면 별도 개념으로 분리합니다.",
        },
      ],
      untouched: [
        {
          path: "contexts/sales/domain/Order.java",
          why: "판매 컨텍스트는 수수료라는 개념 자체를 모릅니다. 거대 Order 모델이었다면 이 파일이 바뀌었을 것입니다.",
        },
        {
          path: "contexts/shipping/**",
          why: "배송의 모델에 수수료가 없습니다.",
        },
      ],
      caveat:
        "'판매처'를 식별할 정보가 이벤트에 들어 있지 않았다면, 이벤트 계약이 바뀌고 그러면 발행하는 판매 컨텍스트도 바뀝니다. 그리고 그 이벤트의 다른 구독자들도 새 버전을 받게 됩니다. 컨텍스트 분리가 줄여 주는 것은 '모델 변경의 전파'이지 '계약 변경의 전파'가 아닙니다. 그래서 이벤트에 무엇을 담을지가 설계의 핵심이 되고, 너무 적게 담으면 매번 계약을 바꾸게 되고 너무 많이 담으면 내부 모델이 새어 나갑니다.",
      condition:
        "컨텍스트가 서로의 모델 클래스를 참조하지 않을 것. 그리고 이벤트 계약이 내부 모델과 분리되어 있을 것.",
      versus:
        "모든 팀이 하나의 Order 클래스를 공유했다면, 정산 수수료 필드 추가가 Order를 바꾸고, Order를 쓰는 모든 코드가 재컴파일·재테스트 대상이 됩니다. 변경 자체는 작아도 영향 범위 확인 비용이 큽니다.",
    },
    {
      id: "split-context",
      trigger:
        "주문량이 늘어 정산 처리가 다른 기능의 성능에 영향을 줍니다. 정산을 별도 서비스로 떼어내려 합니다.",
      before:
        "네 컨텍스트가 하나의 애플리케이션 안에서 인메모리 이벤트 버스로 연결되어 있습니다.",
      impactPoint:
        "정산 컨텍스트의 경계는 그대로 두고, 이벤트 전달 수단과 데이터 소유만 바꿉니다.",
      touched: [
        {
          path: "shared/events/EventBus",
          why: "인메모리에서 메시지 브로커로 바뀝니다.",
        },
        {
          path: "contexts/settlement/infrastructure/**",
          why: "자기 데이터베이스를 갖게 되고, 다른 컨텍스트 테이블을 직접 읽던 부분이 있었다면 모두 제거해야 합니다.",
        },
        {
          path: "배포 구성",
          why: "별도 프로세스로 뜨고 모니터링과 배포 파이프라인이 생깁니다.",
        },
      ],
      untouched: [
        {
          path: "contexts/settlement/domain/**",
          why: "도메인 모델은 그대로입니다. 경계가 이미 그어져 있었기 때문입니다.",
        },
        {
          path: "contexts/sales/domain/Order.java",
          why: "판매는 이벤트를 발행할 뿐 누가 받는지 모릅니다.",
        },
      ],
      caveat:
        "'도메인 모델이 그대로'라는 말이 '분리가 쉽다'는 뜻은 아닙니다. 인메모리 이벤트가 네트워크를 건너는 순간 전혀 다른 문제들이 생깁니다. 이벤트가 유실되거나 중복 전달될 수 있고, 순서가 뒤바뀔 수 있고, 정산 쪽 장애가 판매 쪽에서 보이지 않게 됩니다. 발행과 DB 저장의 원자성이 깨지므로 아웃박스 패턴이 필요하고, 중복 전달에 대비해 멱등 처리가 필요하고, 두 데이터베이스 사이에 최종 일관성이 생깁니다. Fowler가 마이크로서비스의 비용으로 꼽은 \"Distribution\", \"Eventual Consistency\", \"Operational Complexity\"가 전부 여기서 시작됩니다. 바운디드 컨텍스트가 해 주는 것은 '어디를 자를지'를 알려 주는 것까지이고, 자른 다음의 비용은 그대로 남습니다.",
      condition:
        "컨텍스트가 다른 컨텍스트의 테이블을 직접 읽고 있지 않을 것. 코드 경계만 있고 데이터는 공유하고 있었다면 이 분리는 훨씬 큰 작업이 됩니다.",
      versus:
        "거대한 단일 모델이었다면 '정산만 떼어낸다'는 말 자체가 성립하지 않습니다. 어디까지가 정산인지 아무도 모르기 때문입니다. 컨텍스트 경계가 있으면 적어도 자를 선이 보입니다.",
    },
  ],

  pros: [
    {
      claim: "모델을 통일하려는 비용에서 벗어납니다",
      because:
        "Fowler가 Evans에게서 인용한 전제가 \"total unification of the domain model for a large system will not be feasible or cost-effective\"입니다. 팀마다 다른 모델을 인정하면, 모두를 만족시키는 하나의 설계를 찾는 회의가 사라지고 각 팀이 자기 모델을 빠르게 바꿀 수 있습니다.",
      unless:
        "컨텍스트가 너무 잘게 나뉘면 번역 계층과 이벤트 계약 관리 비용이 그 이득을 넘습니다.",
    },
    {
      claim: "업무 규칙이 한 곳에 모이고 찾기 쉬워집니다",
      because:
        "'주문을 취소할 수 있는 조건'이 Order.cancel() 안에 있으면 답이 하나입니다. 빈약한 모델과 거대한 서비스 조합에서는 같은 조건이 네 곳에 조금씩 다르게 적혀 있다가, 어느 날 한 곳만 고쳐져서 버그가 됩니다.",
      unless:
        "도메인 서비스가 비대해지면 다시 같은 문제가 생깁니다. 모델에 둘 수 없는 규칙만 거기 두는 규율이 필요합니다.",
    },
    {
      claim: "코드와 대화의 용어가 일치해 번역 비용이 사라집니다",
      because:
        "유비쿼터스 언어가 자리 잡으면 업무 전문가의 설명을 거의 그대로 코드로 옮길 수 있고, 반대로 코드를 보며 업무 전문가와 이야기할 수 있습니다. 요구사항 전달 과정에서 의미가 새는 지점이 줄어듭니다.",
      unless:
        "업무 전문가와 정기적으로 대화할 수 없는 조직이라면 언어를 만들 재료 자체가 없습니다. 이것이 DDD의 가장 현실적인 전제 조건입니다.",
    },
    {
      claim: "나중에 시스템을 나눌 선을 미리 그어 줍니다",
      because:
        "모듈 분리든 서비스 분리든, 가장 어려운 것은 '어디를 자를지'입니다. 컨텍스트 경계가 그 후보선이 되고, 경계를 따라 자르면 양쪽이 서로의 모델을 모르는 상태에서 시작할 수 있습니다.",
      unless:
        "컨텍스트가 같은 테이블을 공유하고 있었다면 코드 경계만으로는 자를 수 없습니다. 데이터 소유를 함께 나눠야 합니다.",
    },
  ],

  cons: [
    {
      claim: "같은 데이터가 여러 컨텍스트에 중복되고, 그 차이를 감수해야 합니다",
      because:
        "판매의 Order와 배송의 Shipment가 겹치는 정보를 각자 들고 있게 됩니다. 중복 자체보다 문제는 두 쪽이 다른 시점에 갱신되어 잠시 서로 다른 값을 보여 주는 상황이고, 이것을 '버그'로 신고받는 일이 생깁니다.",
      unless:
        "컨텍스트 사이를 동기 호출로 묶으면 중복이 줄지만, 그러면 경계가 약해지고 한쪽 장애가 다른 쪽으로 번집니다.",
    },
    {
      claim: "경계를 잘못 그으면 되돌리기가 매우 비쌉니다",
      because:
        "컨텍스트를 나눈 뒤에 '사실 이 둘은 하나였다'는 것을 알게 되면, 번역 계층과 이벤트와 중복 데이터를 모두 되돌려야 합니다. 그리고 경계는 도메인을 충분히 이해한 뒤에야 제대로 그을 수 있는데, 프로젝트 초기에는 그 이해가 없습니다.",
      unless:
        "처음에는 하나의 컨텍스트로 시작해 이해가 쌓이면 나누는 접근이 안전합니다. Fowler가 마이크로서비스에 대해 \"Monolith First\"를 권한 것과 같은 논리입니다.",
    },
    {
      claim: "학습 비용이 크고, 용어만 흉내 내기 쉽습니다",
      because:
        "애그리거트, 값 객체, 리포지토리, 도메인 서비스 같은 용어를 팀 전체가 같은 뜻으로 이해하는 데 시간이 걸립니다. 그 전에는 '엔티티 폴더와 밸류 폴더를 만들고 기존 코드를 옮긴 것'에 그치기 쉽고, 그 상태는 원래 코드보다 복잡하기만 합니다.",
      unless:
        "전술적 패턴을 전부 쓰려 하지 말고, 유비쿼터스 언어와 바운디드 컨텍스트라는 전략적 부분부터 시작하면 비용 대비 효과가 큽니다.",
    },
    {
      claim: "업무 전문가의 시간을 꾸준히 써야 합니다",
      because:
        "유비쿼터스 언어는 한 번 만들고 끝나지 않습니다. 업무가 바뀌면 언어가 바뀌고, 그것을 확인하려면 계속 대화해야 합니다. 이 시간을 확보하지 못하면 개발자끼리 추측해서 만든 용어집이 남습니다.",
      unless:
        "도메인이 단순하고 개발자가 그 업무를 충분히 아는 경우에는 부담이 작습니다. 다만 그런 도메인이라면 DDD가 필요한 상황인지부터 생각해 볼 일입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "업무 규칙이 복잡하고 자주 바뀌는 도메인",
        why: "규칙이 모델에 모여 있으면 변경 지점이 하나입니다. 규칙이 단순한 CRUD라면 이 이점이 생기지 않습니다.",
      },
      {
        case: "같은 단어를 팀마다 다른 뜻으로 쓰는 조직",
        why: "바운디드 컨텍스트가 정확히 그 문제를 다룹니다. Fowler가 경계를 정하는 가장 큰 요인으로 \"human culture\"를 든 이유입니다.",
      },
      {
        case: "업무 전문가와 정기적으로 대화할 수 있는 환경",
        why: "유비쿼터스 언어를 만들 재료가 있습니다. 이것이 없으면 DDD의 절반이 작동하지 않습니다.",
      },
      {
        case: "모듈이나 서비스로 나눌 선을 찾고 있는 시스템",
        why: "컨텍스트 경계가 후보선이 됩니다. 기술적 기준(화면별, 테이블별)으로 자르는 것보다 안정적입니다.",
      },
    ],
    overkillWhen: [
      {
        case: "데이터를 입력하고 조회하는 것이 대부분인 시스템",
        why: "모델에 담을 규칙이 거의 없으면 애그리거트와 값 객체는 비용만 더합니다. 레이어드가 짧고 명확합니다.",
      },
      {
        case: "도메인을 아직 잘 모르는 프로젝트 초기",
        why: "경계를 잘못 긋고 되돌리는 비용이 큽니다. 하나의 컨텍스트로 시작해 이해가 쌓이면 나누는 편이 안전합니다.",
      },
      {
        case: "업무 전문가 접근이 불가능한 환경",
        why: "유비쿼터스 언어를 개발자끼리 만들면 그것은 그냥 개발자 용어집이고, DDD의 핵심 가치가 사라집니다.",
      },
      {
        case: "팀이 작고 한 사람이 전체를 파악하고 있는 경우",
        why: "모델을 나눠 얻는 이득보다 번역 계층과 이벤트 관리 비용이 큽니다.",
      },
    ],
    teamNeeds:
      "추가 운영 인프라는 필요 없습니다(컨텍스트를 서비스로 나누기 전까지는). 필요한 것은 사람 쪽입니다. ① 업무 전문가와 정기적으로 이야기할 수 있는 통로. ② 용어에 대한 합의를 기록하고 유지하는 습관 — 보통 컨텍스트 맵과 용어집을 문서로 둡니다. ③ 경계를 넘는 import를 막는 자동 검사 — ArchUnit이나 dependency-cruiser. 세 번째가 없으면 경계는 몇 달 안에 사라집니다.",
    smallProjectCost:
      "작은 프로젝트에서 전술적 패턴을 전부 쓰면 거의 확실히 손해입니다. 테이블 다섯 개짜리 서비스에 애그리거트와 리포지토리 추상화와 도메인 이벤트를 넣으면, 원래 50줄이면 될 기능이 여러 파일로 흩어집니다. 다만 전략적 부분 — 업무 용어를 코드 이름에 그대로 쓰기, 규칙을 모델에 두기 — 은 작은 프로젝트에서도 비용이 거의 없고 이득이 있습니다. DDD를 '전부 아니면 전무'로 볼 필요는 없습니다.",
  },

  misconceptions: [
    {
      claim: "DDD는 domain/, application/, infrastructure/ 폴더 구조를 뜻한다.",
      verdict: "아니요",
      explanation:
        "그 폴더 구조는 헥사고날이나 어니언의 배치이지 DDD가 아닙니다. DDD는 설계 접근법이고, Fowler의 요약대로 그 초점은 \"dividing them into different Bounded Contexts and being explicit about their interrelationships\"입니다. 즉 모델을 어떤 경계로 나누고 그 사이 관계를 어떻게 명시할지에 관한 것입니다. 폴더 이름과는 직접 관계가 없습니다. 실제로 DDD를 제대로 적용한 코드베이스는 최상위를 계층이 아니라 컨텍스트로 나누는 경우가 많습니다. 반대로 domain/ 폴더를 만들었어도 그 안에 getter만 있는 클래스가 있고 규칙이 서비스에 있다면, 그것은 레이어드입니다.",
    },
    {
      claim: "바운디드 컨텍스트 하나가 마이크로서비스 하나다.",
      verdict: "조건부",
      explanation:
        "컨텍스트 경계를 서비스 경계의 후보로 쓰는 것은 흔하고 합리적입니다. 하지만 둘은 다른 종류의 경계입니다. 바운디드 컨텍스트는 모델의 경계이고, 마이크로서비스는 배포와 운영의 경계입니다. 하나의 배포 단위 안에 여러 컨텍스트를 두는 것이 완전히 정상이고, 그것이 모듈형 모놀리스입니다. 그리고 컨텍스트를 서비스로 나누는 순간 Fowler가 꼽은 비용 — \"Distribution\", \"Eventual Consistency\", \"Operational Complexity\" — 이 모두 따라옵니다. 모델을 나눴다는 이유만으로 배포까지 나눌 이유는 없습니다.",
    },
    {
      claim: "DDD를 하려면 애그리거트, 값 객체, 리포지토리, 도메인 서비스를 모두 써야 한다.",
      verdict: "아니요",
      explanation:
        "그것들은 전술적 패턴이고, DDD의 무게 중심은 전략적 설계 쪽입니다. Fowler는 바운디드 컨텍스트를 \"a central pattern in Domain-Driven Design\"이라고 했고 \"It is the focus of DDD's strategic design section\"이라고 썼습니다. 전술적 패턴을 하나도 안 쓰면서도 유비쿼터스 언어와 컨텍스트 경계만으로 큰 효과를 보는 팀이 있고, 반대로 패턴만 전부 적용하고 업무 전문가와 한 번도 이야기하지 않는 팀은 복잡도만 늘린 것입니다. 작은 프로젝트라면 '업무 용어를 그대로 쓰기'와 '규칙을 모델에 두기'만으로 시작하는 것이 합리적입니다.",
    },
    {
      claim: "도메인 이벤트를 쓰면 이벤트 소싱을 하는 것이다.",
      verdict: "아니요",
      explanation:
        "둘은 전혀 다른 것입니다. 도메인 이벤트는 '일어난 일을 알리는 메시지'이고, 이벤트 소싱은 '상태를 이벤트의 연속으로 저장하는 방식'입니다. microservices.io의 이벤트 소싱 설명은 \"persists the state of a business entity\"를 \"as a sequence of state-changing events\"로 한다고 합니다 — 즉 현재 상태 테이블이 없고 이벤트가 유일한 진실의 원천이 됩니다. 반면 OrderPlaced 이벤트를 발행하면서도 orders 테이블에 현재 상태를 그대로 저장하는 것이 일반적인 DDD 코드이고, 그것은 이벤트 소싱이 아닙니다.",
    },
    {
      claim: "컨텍스트를 나누면 중복이 사라진다.",
      verdict: "아니요",
      explanation:
        "정반대입니다. 컨텍스트를 나누면 같은 정보가 여러 곳에 복제됩니다. 판매의 Order와 배송의 Shipment가 겹치는 정보를 각자 들고 있고, 번역 계층이 그 사이를 오갑니다. DDD가 주장하는 것은 '중복이 없다'가 아니라 '모델을 억지로 통일하는 비용보다 이 중복의 비용이 작다'입니다. Fowler가 인용한 Evans의 문장이 그 판단입니다 — 대규모 시스템에서 모델을 완전히 통일하는 것은 \"will not be feasible or cost-effective\". 중복을 감수할 가치가 없는 작은 시스템에서는 이 거래가 성립하지 않습니다.",
    },
  ],

  related: [
    {
      slug: "hexagonal",
      relation:
        "도메인 모델을 중심에 두고 기술을 바깥으로 미는 배치입니다. DDD가 '무엇을 모델링할지', 헥사고날이 '어디에 둘지'를 답합니다.",
    },
    {
      slug: "onion",
      relation:
        "Palermo의 첫 번째 원칙이 '독립적인 객체 모델을 중심으로 만든다'인데, 그 모델을 어떻게 만들지에 대한 답이 DDD입니다.",
    },
    {
      slug: "modular-monolith",
      relation:
        "바운디드 컨텍스트를 빌드 모듈로 만들면 경계가 컴파일 수준에서 강제됩니다. 배포를 나누지 않고 모델 경계만 지키는 선택입니다.",
    },
    {
      slug: "microservices",
      relation:
        "서비스 경계를 어디에 그을지의 후보를 제공합니다. 다만 컨텍스트가 곧 서비스여야 한다는 규칙은 없습니다.",
    },
    {
      slug: "event-driven",
      relation:
        "컨텍스트 사이를 모델 공유 없이 연결하는 수단입니다. 도메인 이벤트가 그 경계를 건너는 유일한 계약이 됩니다.",
    },
    {
      slug: "vertical-slice",
      relation:
        "Bogard가 말한 '도메인 패턴은 애플리케이션 전체의 선택일 필요가 없다'와 통합니다. 복잡한 슬라이스만 도메인 모델을 쓰면 됩니다.",
    },
  ],

  takeaways: [
    "DDD는 설계 접근법이지 폴더 구조가 아닙니다. domain/ 폴더를 만든 것과 DDD를 하는 것은 다른 일입니다.",
    "핵심은 전략적 설계입니다. 모델을 통일하려 하지 말고 바운디드 컨텍스트로 나눈 뒤, 그 사이의 관계를 명시적으로 그립니다.",
    "경계를 정하는 가장 큰 요인은 기술이 아니라 사람입니다. Fowler의 표현으로 \"Usually the dominant one is human culture.\"",
    "컨텍스트를 나누면 중복과 번역 비용이 생깁니다. DDD의 주장은 중복이 없다가 아니라, 모델을 억지로 통일하는 비용보다 이 비용이 작다는 것입니다.",
    "바운디드 컨텍스트는 모델의 경계이고 마이크로서비스는 배포의 경계입니다. 하나의 배포 단위 안에 여러 컨텍스트를 두는 것이 정상이며, 그것이 모듈형 모놀리스입니다.",
  ],

  quiz: [
    {
      question:
        "팀이 src/domain, src/application, src/infrastructure 폴더를 만들고 모든 엔티티를 domain에 옮겼습니다. 그런데 엔티티에는 getter/setter만 있고 모든 규칙은 application의 서비스 클래스에 있습니다. 이 상태를 가장 정확하게 설명한 것은?",
      options: [
        "DDD가 올바르게 적용되었다. 계층이 분리되어 있기 때문이다.",
        "DDD가 아니라 레이어드에 가깝다. DDD는 폴더 구조가 아니라 모델링 방식에 관한 것이고, 규칙이 모델 밖에 있으면 핵심이 빠진 것이다.",
        "헥사고날 아키텍처이므로 DDD와 무관하다.",
        "애그리거트 폴더를 추가로 만들면 DDD가 된다.",
      ],
      answerIndex: 1,
      explanation:
        "domain/application/infrastructure 배치는 헥사고날이나 어니언의 모습이지 DDD의 정의가 아닙니다. DDD의 초점은 Fowler의 표현대로 모델을 바운디드 컨텍스트로 나누고 그 관계를 명시하는 전략적 설계이며, 전술적으로는 모델에 행위를 모으는 것입니다. 규칙이 서비스에 있고 엔티티가 데이터 구조라면 변경이 여전히 흩어집니다. 폴더를 하나 더 만드는 것으로도 해결되지 않습니다. 참고로 이 배치가 헥사고날과 겹친다는 지적(세 번째 선택지)은 배치에 대해서는 맞지만, 그렇다고 DDD와 무관하지는 않습니다. 둘은 함께 쓰는 것이 일반적입니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "판매팀, 물류팀, 정산팀이 '주문'이라는 말을 서로 다른 뜻으로 씁니다. 설계 회의에서 '모두를 만족시키는 통합 Order 모델을 만들자'는 제안이 나왔습니다. DDD 관점에서 가장 적절한 답은?",
      options: [
        "통합 모델을 만들되 필드를 nullable로 두어 각 팀이 필요한 것만 쓰게 한다.",
        "모델을 통일하지 말고 컨텍스트별로 나눈 뒤, 그 사이의 관계를 명시적으로 그린다. 대규모 시스템에서 모델의 완전한 통일은 실현 가능하지도 비용 효율적이지도 않다.",
        "가장 큰 팀인 판매팀의 모델을 표준으로 정하고 나머지 팀이 맞춘다.",
        "주문 관련 코드를 모두 하나의 마이크로서비스로 분리한다.",
      ],
      answerIndex: 1,
      explanation:
        "Fowler가 Evans에게서 인용한 문장이 정확히 이 상황에 대한 답입니다. \"total unification of the domain model for a large system will not be feasible or cost-effective.\" DDD는 \"deals with large models by dividing them into different Bounded Contexts and being explicit about their interrelationships\"입니다. nullable 필드로 통합하는 것(첫 번째)은 질문의 상황을 그대로 만드는 길이고, 한 팀의 모델을 표준으로 삼는 것(세 번째)은 나머지 팀이 맞지 않는 언어로 일하게 만듭니다. 마이크로서비스 분리(네 번째)는 다른 축의 결정이고, 모델 경계를 먼저 정하지 않은 채 배포만 나누면 분산된 거대 모델이 됩니다.",
      sectionAnchor: "why",
      sectionLabel: "왜 필요한가",
    },
    {
      question:
        "주문 생성 후 OrderPlaced 이벤트를 발행하고, 동시에 orders 테이블에 현재 상태를 저장하고 있습니다. 팀원이 '우리는 이벤트 소싱을 하고 있다'고 말합니다. 맞습니까?",
      options: [
        "맞다. 이벤트를 발행하고 있으므로 이벤트 소싱이다.",
        "아니다. 이벤트 소싱은 상태를 이벤트의 연속으로 저장해 재생으로 복원하는 방식이고, 현재 상태 테이블을 유지하면서 이벤트를 발행하는 것은 도메인 이벤트일 뿐이다.",
        "맞다. 이벤트를 저장소에 남기기만 하면 이벤트 소싱이다.",
        "이벤트 소싱이 되려면 CQRS를 함께 써야 하므로, CQRS를 추가하면 된다.",
      ],
      answerIndex: 1,
      explanation:
        "microservices.io의 이벤트 소싱 설명은 엔티티의 상태를 \"as a sequence of state-changing events\"로 저장하고 \"The application reconstructs an entity's current state by replaying the events\"라고 합니다. 즉 이벤트가 유일한 진실의 원천이 되고, 현재 상태는 재생으로 만들어집니다. 반면 orders 테이블에 현재 상태를 두고 이벤트를 부가적으로 발행하는 것은 도메인 이벤트 활용이며, DDD 코드에서 가장 흔한 형태입니다. 네 번째 선택지도 틀렸습니다. 두 패턴은 자주 함께 쓰이지만(같은 페이지는 \"The CQRS must often be used with event sourcing\"이라고 합니다), CQRS를 붙인다고 저장 방식이 이벤트 소싱이 되지는 않습니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해",
    },
  ],

  sources: [
    {
      title: "Bounded Context",
      author: "Martin Fowler · 2014-01-15",
      url: "https://martinfowler.com/bliki/BoundedContext.html",
      helpsWith:
        "이 페이지의 전략적 설계 부분 전체의 근거입니다. \"Bounded Context is a central pattern in Domain-Driven Design\", \"It is the focus of DDD's strategic design section which is all about dealing with large models and teams\", \"DDD deals with large models by dividing them into different Bounded Contexts and being explicit about their interrelationships\", \"each of which can have a unified model\", \"Different contexts may have completely different models of common concepts\", 경계를 정하는 요인에 대한 \"Usually the dominant one is human culture, since models act as Ubiquitous Language\", 그리고 \"It's usually worthwhile to depict these using a context map\"이 이 글에 있습니다. Evans의 문장 \"total unification of the domain model for a large system will not be feasible or cost-effective\"도 이 글이 인용한 것입니다. 참고로 이 글은 바운디드 컨텍스트가 팀 경계와 일치한다고 말하지 않습니다 — 지배적 요인으로 든 것은 인간의 문화와 언어입니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservices",
      author: "James Lewis, Martin Fowler · 2014-03-25",
      url: "https://martinfowler.com/articles/microservices.html",
      helpsWith:
        "컨텍스트를 서비스로 나눌 때의 성격을 설명하는 데 썼습니다. \"Microservices prefer letting each service manage its own database\"와 \"consistency may only be eventual consistency and problems are dealt with by compensating operations\"가 근거입니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Trade-Offs",
      author: "Martin Fowler · 2015-07-01",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith:
        "컨텍스트를 별도 서비스로 분리할 때 생기는 비용의 근거입니다. 페이지가 비용으로 든 세 가지 — Distribution, Eventual Consistency, Operational Complexity — 와 \"But distribution is always a cost\"를 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Pattern: Event sourcing",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/event-sourcing.html",
      helpsWith:
        "도메인 이벤트와 이벤트 소싱이 다르다는 설명의 근거입니다. \"persists the state of a business entity ... as a sequence of state-changing events\"와 \"The application reconstructs an entity's current state by replaying the events\"를 인용했습니다. 이 페이지에는 발행일이 표시되어 있지 않습니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "Vertical Slice Architecture",
      author: "Jimmy Bogard · 2018-04-19",
      url: "https://www.jimmybogard.com/vertical-slice-architecture/",
      helpsWith:
        "도메인 패턴을 애플리케이션 전체에 일괄 적용할 필요가 없다는 관점의 근거입니다. \"no longer need to be an application-wide choice\"를 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
  ],
};
