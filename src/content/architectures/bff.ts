import type { Architecture } from "../types";

export const bff: Architecture = {
  slug: "bff",
  title: "BFF (Backends For Frontends)",
  englishTitle: "Backends For Frontends",
  domain: "backend",
  category: "boundary",
  difficulty: "core",
  concern: "deployment",
  readingMinutes: 13,

  oneLiner:
    "모든 클라이언트가 하나의 범용 API를 함께 쓰는 대신, 사용자 경험마다 전용 백엔드를 하나씩 두는 방식입니다.",
  solves:
    "웹과 모바일이 같은 주문 정보를 서로 다르게 필요로 하는데, 하나의 API가 양쪽을 모두 만족시키려다 점점 비대해지고 한쪽의 변경이 다른 쪽을 막는 상황을 다룹니다.",
  coreIdea:
    "Sam Newman의 설명이 그대로 핵심입니다 — 범용 API 백엔드를 두는 대신 사용자 경험마다 백엔드를 하나씩 둡니다(\"rather than have a general-purpose API backend, instead you have one backend per user experience\"). 그는 이것을 Phil Calçado가 붙인 이름을 따라 Backend For Frontend(BFF)라고 부릅니다. 그리고 Stewart Gleadow에게서 가져온 지침을 좋아한다고 적는데, 그 문구가 \"one experience, one BFF\"입니다. 중요한 것은 기준이 '기기'가 아니라 '경험'이라는 점입니다.",
  classificationNote:
    "시스템 경계에서의 배치 결정입니다. 애플리케이션 내부 구조를 정하지 않으므로, 각 BFF 안을 레이어드로 짜든 헥사고날로 짜든 상관없습니다. 그리고 BFF는 그 자체로 하나의 배포 단위이지, 기존 서버에 붙이는 모듈이 아닙니다.",
  combinesWith: [
    {
      slug: "api-gateway",
      note: "microservices.io는 BFF를 API 게이트웨이의 변형으로 소개합니다. 함께 쓰이기도 하고, 서로를 대체하기도 합니다.",
    },
    {
      slug: "microservices",
      note: "서비스가 여럿일 때 클라이언트가 직접 전부 호출하지 않도록 BFF가 모아 줍니다.",
    },
    {
      slug: "layered",
      note: "각 BFF 내부는 보통 얇은 레이어드 구조입니다.",
    },
    {
      slug: "request-response",
      note: "클라이언트와 BFF 사이, BFF와 서비스 사이 모두 요청·응답입니다.",
    },
  ],

  why: {
    scenario:
      "OMS에 주문 상세 API가 하나 있습니다. 처음에는 관리자 웹만 썼습니다. 그 뒤 판매자용 모바일 앱이 생겼고, 외부 파트너에게도 주문 조회를 열어 줬습니다. 지금 이 API의 응답에는 주문 기본 정보, 주문 상품 목록, 배송 추적 이력 전체, 결제 승인 내역, 정산 예정 금액, 내부 메모가 모두 들어 있습니다. 웹은 전부 씁니다. 모바일은 주문 번호·상태·금액·예상 도착일만 쓰는데도 전부 받습니다. 파트너에게는 내부 메모와 정산 금액이 보이면 안 되는데, 그걸 거르는 분기가 컨트롤러 안에 들어가 있습니다.",
    badCode: {
      lang: "java",
      caption: "하나의 API가 모든 클라이언트를 떠안으면 이렇게 됩니다.",
      code: `@GetMapping("/api/orders/{id}")
public OrderResponse get(@PathVariable String id,
                         @RequestHeader("X-Client") String client,
                         @RequestParam(required = false) String fields,
                         @RequestParam(defaultValue = "false") boolean includeHistory) {
    Order order = orderService.find(id);
    OrderResponse res = mapper.toFull(order);

    // 클라이언트 종류가 늘 때마다 여기에 분기가 하나씩 붙는다
    if ("mobile".equals(client)) {
        res.setHistory(null);          // 모바일은 안 씀
        res.setSettlement(null);
    } else if ("partner".equals(client)) {
        res.setInternalMemo(null);     // 파트너에게 보이면 안 됨
        res.setSettlement(null);
        res.setCustomerPhone(mask(res.getCustomerPhone()));
    }
    if (!includeHistory) res.setHistory(null);
    if (fields != null) res = filterFields(res, fields);   // 누가 언제 넣었는지 모름

    return res;
}`,
    },
    painPoints: [
      {
        title: "한쪽의 요구가 다른 쪽의 코드에 들어옵니다",
        detail:
          "모바일이 필드를 하나 더 원하면 모두가 쓰는 응답에 필드가 붙습니다. 웹은 쓰지도 않는 필드를 받게 되고, 반대로 웹의 변경이 모바일을 깨뜨릴 수 있습니다. Newman은 이런 단일 API가 새 기능을 내보낼 때 병목이 될 수 있다고 적습니다.",
      },
      {
        title: "클라이언트가 호출을 여러 번 해야 합니다",
        detail:
          "화면 하나를 그리려고 주문·상품·배송을 따로 부릅니다. Newman은 모바일 기기가 서버와 다른 호출을 하게 되고 호출 수도 더 적기를 원한다고 설명합니다 — 모바일에서 왕복이 늘면 체감 속도가 직접 나빠집니다.",
      },
      {
        title: "화면이 작다는 사실이 API에 반영되지 않습니다",
        detail:
          "Newman은 모바일에 대해 화면 공간이 적어서 보여 줄 수 있는 데이터가 적다고 적습니다. 그런데 범용 API는 모두에게 같은 양을 보냅니다.",
      },
      {
        title: "권한과 가공이 분기문으로 뒤섞입니다",
        detail:
          "파트너에게 숨길 필드, 모바일에 보낼 필드가 전부 한 메서드의 if 문이 됩니다. 어느 클라이언트에게 무엇이 나가는지 읽어서 알기 어려워지고, 실수하면 보여서는 안 될 데이터가 나갑니다.",
      },
    ],
    resolution:
      "API를 쪼개는 것이 아니라, 경험마다 백엔드를 하나씩 둡니다. 웹 BFF, 모바일 BFF, 파트너 BFF가 각각 따로 배포되고, 각자 자기 클라이언트가 필요한 모양으로만 응답을 만듭니다. 공통 서비스(주문·상품·배송)는 그대로 두고, BFF가 그것들을 불러 조립합니다. 그러면 모바일의 요구는 모바일 BFF에서 끝나고, 파트너에게 보일 필드는 파트너 BFF가 만드는 응답에만 존재합니다. 분기문이 사라지는 것이 아니라 분기할 필요 자체가 없어집니다.",
  },

  components: [
    {
      name: "클라이언트 (경험)",
      role:
        "웹, 모바일, 외부 파트너처럼 서로 다른 사용자 경험입니다. '기기'가 아니라 '경험' 단위로 센다는 점이 중요합니다.",
      notResponsibleFor: ["여러 서비스를 직접 모아 호출하는 일"],
      connects: "자기 BFF 하나만 호출합니다.",
      inOms: "관리자 웹, 판매자 모바일 앱, 파트너 연동.",
    },
    {
      name: "BFF",
      role:
        "한 경험만을 위한 백엔드입니다. 필요한 서비스들을 호출해 그 화면에 맞는 모양으로 조립하고, 그 경험에 보여도 되는 것만 내보냅니다.",
      notResponsibleFor: [
        "업무 규칙의 결정 — 그것은 뒤쪽 서비스의 일입니다",
        "데이터의 소유 — 자기 데이터베이스를 갖지 않는 것이 보통입니다",
        "다른 경험의 요구",
      ],
      connects: "여러 공통 서비스를 호출하고 결과를 합칩니다.",
      inOms: "WebBff, MobileBff, PartnerBff.",
    },
    {
      name: "공통 서비스",
      role:
        "주문, 상품, 배송 같은 업무 기능입니다. 어떤 클라이언트가 쓰는지 모르고, 알 필요도 없습니다.",
      notResponsibleFor: ["화면에 맞춘 응답 가공", "클라이언트별 분기"],
      connects: "여러 BFF가 같은 서비스를 호출합니다.",
      inOms: "OrderService, ProductService, ShippingService.",
    },
    {
      name: "상위 공통 계층 (선택)",
      role:
        "인증이나 로깅처럼 모든 BFF에 똑같이 필요한 처리를 앞단에 둡니다. Newman은 이런 용도로 더 앞에 또 하나의 계층을 두는 방법을 언급하며 Nginx나 Apache 서버 계층을 예로 듭니다.",
      notResponsibleFor: ["경험별 응답 가공 — 그것이 BFF의 일입니다"],
      connects: "클라이언트와 BFF 사이에 놓입니다.",
      inOms: "인증 토큰 검증, 접근 로그.",
    },
  ],

  diagram: {
    cols: 3,
    rows: 3,
    nodes: [
      {
        id: "web",
        label: "관리자 웹",
        sublabel: "정보 많이",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "큰 화면입니다. 주문 상세에 배송 이력 전체, 결제 내역, 내부 메모까지 한 번에 보여 줍니다.",
      },
      {
        id: "mobile",
        label: "판매자 모바일 앱",
        sublabel: "요약만",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "Newman의 표현대로 화면 공간이 적어 보여 줄 수 있는 데이터가 적습니다. 그리고 호출 수가 적을수록 좋습니다.",
      },
      {
        id: "partner",
        label: "외부 파트너",
        sublabel: "제한된 필드",
        kind: "inbound",
        col: 0,
        row: 2,
        detail:
          "내부 메모나 정산 금액이 나가면 안 됩니다. '안 보내도록 거른다'가 아니라 '애초에 그 필드를 만들지 않는다'가 안전합니다.",
      },
      {
        id: "webBff",
        label: "Web BFF",
        sublabel: "웹 팀이 소유",
        kind: "core",
        col: 1,
        row: 0,
        detail:
          "Newman은 BFF가 보통 그 사용자 인터페이스를 맡은 팀이 함께 유지한다고 적습니다. 화면과 API를 같은 팀이 가지면 다른 팀과 조율하지 않고 바꿀 수 있습니다.",
      },
      {
        id: "mobileBff",
        label: "Mobile BFF",
        sublabel: "모바일 팀이 소유",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "한 번의 호출로 화면 하나를 채울 수 있도록 서비스 여러 개를 대신 불러 조립합니다. 왕복이 줄어드는 것이 모바일에서 특히 큽니다.",
      },
      {
        id: "partnerBff",
        label: "Partner BFF",
        sublabel: "연동 팀이 소유",
        kind: "core",
        col: 1,
        row: 2,
        detail:
          "Newman은 외부 당사자를 위해 BFF를 쓰는 조직을 최소 한 곳 봤다고 적으며, 그렇게 하면 외부를 위해 옛 API 버전을 계속 살려 둘 필요가 줄어든다고 설명합니다.",
      },
      {
        id: "orderSvc",
        label: "주문 서비스",
        sublabel: "누가 쓰는지 모름",
        kind: "domain",
        col: 2,
        row: 0,
        detail:
          "업무 규칙이 여기 있습니다. 클라이언트 종류에 따른 분기가 전혀 없고, 그래서 클라이언트가 늘어도 이 코드는 그대로입니다.",
      },
      {
        id: "productSvc",
        label: "상품 서비스",
        kind: "domain",
        col: 2,
        row: 1,
        detail: "상품명과 이미지 정보를 가집니다. 여러 BFF가 같이 호출합니다.",
      },
      {
        id: "shippingSvc",
        label: "배송 서비스",
        kind: "domain",
        col: 2,
        row: 2,
        detail:
          "배송 이력을 가집니다. 웹 BFF는 전체를, 모바일 BFF는 마지막 상태만 가져갑니다 — 같은 서비스를 다르게 쓰는 것입니다.",
      },
    ],
    groups: [
      {
        label: "경험",
        fromCol: 0,
        toCol: 0,
        fromRow: 0,
        toRow: 2,
        tone: "inbound",
      },
      {
        label: "경험마다 하나씩 — one experience, one BFF",
        fromCol: 1,
        toCol: 1,
        fromRow: 0,
        toRow: 2,
        tone: "core",
      },
      {
        label: "공통 서비스 — 클라이언트를 모른다",
        fromCol: 2,
        toCol: 2,
        fromRow: 0,
        toRow: 2,
        tone: "domain",
      },
    ],
    runtimeEdges: [
      { from: "web", to: "webBff", kind: "runtime", label: "1회 호출" },
      { from: "mobile", to: "mobileBff", kind: "runtime", label: "1회 호출" },
      { from: "partner", to: "partnerBff", kind: "runtime" },
      { from: "webBff", to: "orderSvc", kind: "runtime" },
      { from: "webBff", to: "shippingSvc", kind: "runtime", label: "이력 전체" },
      { from: "mobileBff", to: "orderSvc", kind: "runtime" },
      { from: "mobileBff", to: "productSvc", kind: "runtime" },
      { from: "mobileBff", to: "shippingSvc", kind: "runtime", label: "마지막 상태만" },
      { from: "partnerBff", to: "orderSvc", kind: "runtime" },
    ],
    dependencyEdges: [
      { from: "webBff", to: "orderSvc", kind: "dependency", label: "서비스 계약" },
      { from: "webBff", to: "shippingSvc", kind: "dependency" },
      { from: "mobileBff", to: "orderSvc", kind: "dependency" },
      { from: "mobileBff", to: "productSvc", kind: "dependency" },
      { from: "mobileBff", to: "shippingSvc", kind: "dependency" },
      { from: "partnerBff", to: "orderSvc", kind: "dependency" },
    ],
    runtimeNote:
      "클라이언트는 자기 BFF 하나만 부릅니다. 화면을 채우는 데 필요한 서비스 호출은 BFF가 대신 하고, 그것들을 합쳐 한 번에 돌려줍니다. 같은 배송 서비스를 웹 BFF는 이력 전체로, 모바일 BFF는 마지막 상태만으로 쓰는 점을 보세요 — 서비스는 하나지만 쓰는 방식이 경험마다 다릅니다. 그리고 BFF가 중간에 하나 더 생겼으므로 네트워크 구간도 하나 늘었습니다. Newman도 이런 추가 계층이 지연을 더할 수밖에 없다고 적습니다. 왕복 횟수가 줄어드는 이득과 구간이 하나 늘어나는 비용을 같이 봐야 합니다.",
    dependencyNote:
      "의존은 한 방향입니다. BFF가 서비스의 계약을 알고, 서비스는 BFF를 모릅니다. 그래서 클라이언트가 하나 더 생겨도 서비스 코드에는 아무 변화가 없습니다 — 범용 API였다면 그 자리에 분기가 하나 더 붙었을 것입니다. 반대 방향도 중요합니다. BFF끼리는 서로를 모릅니다. 모바일 BFF를 고쳐도 웹 BFF는 영향을 받지 않고, 그래서 각 팀이 자기 속도로 배포할 수 있습니다. 이것이 BFF가 주는 가장 큰 실질적 이득이고, 동시에 같은 코드가 BFF마다 복사되는 원인이기도 합니다.",
    altText:
      "왼쪽 열에 관리자 웹, 판매자 모바일 앱, 외부 파트너가 있습니다. 가운데 열에 Web BFF, Mobile BFF, Partner BFF가 각각 하나씩 있고, 각 클라이언트가 자기 BFF만 호출합니다. 오른쪽 열에 주문·상품·배송 서비스가 있고, 여러 BFF가 이들을 호출합니다.",
  },

  flow: [
    {
      id: "bf1",
      title: "모바일 앱이 주문 상세를 요청",
      actor: "모바일 앱",
      what: "자기 BFF에 한 번 호출합니다.",
      data: "GET /mobile/orders/{id}",
      codeLocation: "mobile-bff/routes/orders.js",
      failure:
        "여기서 앱이 서비스 세 개를 직접 부르도록 두면, 느린 네트워크에서 왕복이 세 배가 됩니다. 그리고 서비스가 나중에 쪼개지면 앱을 새로 배포해야 합니다 — 앱은 사용자가 업데이트해야 바뀌므로 되돌리기 가장 어려운 쪽입니다.",
      highlight: "mobile",
    },
    {
      id: "bf2",
      title: "모바일 BFF가 필요한 서비스만 고름",
      actor: "Mobile BFF",
      what: "주문·상품·배송을 호출합니다. 배송은 마지막 상태만 요청합니다.",
      data: "서비스 3개 호출.",
      codeLocation: "mobile-bff/clients/",
      failure:
        "서로 의존하지 않는 호출을 순서대로 기다리면 응답 시간이 합산됩니다. 동시에 보내야 하고, 그러려면 어떤 호출이 다른 호출의 결과를 필요로 하는지 먼저 정리해야 합니다.",
      highlight: "mobileBff",
    },
    {
      id: "bf3",
      title: "한 서비스가 느리거나 실패",
      actor: "Mobile BFF",
      what: "상품 서비스가 응답하지 않습니다. 상품명 없이 나머지로 화면을 채웁니다.",
      data: "부분 응답.",
      codeLocation: "mobile-bff/routes/orders.js",
      failure:
        "하나가 실패했다고 전체를 500으로 돌려주면, 주문 번호와 상태만 보면 되는 사용자까지 아무것도 못 봅니다. 반대로 무엇이 비었는지 표시하지 않으면 사용자가 '상품이 없는 주문'으로 오해합니다. 무엇이 필수이고 무엇이 없어도 되는지는 화면을 아는 쪽만 판단할 수 있고, 그래서 BFF가 이 결정을 하기 좋은 자리입니다.",
      highlight: "productSvc",
    },
    {
      id: "bf4",
      title: "모바일 화면 모양으로 조립",
      actor: "Mobile BFF",
      what: "주문 번호, 상태, 금액, 대표 상품명, 예상 도착일만 담습니다.",
      data: "모바일 전용 응답.",
      codeLocation: "mobile-bff/assemblers/orderDetail.js",
      failure:
        "여기에 '모바일이면 이렇게, 웹이면 저렇게' 같은 분기가 다시 생기면 BFF를 둔 의미가 없습니다. 이 파일은 모바일만 압니다.",
      highlight: "mobileBff",
    },
    {
      id: "bf5",
      title: "웹은 같은 서비스를 다르게 씀",
      actor: "Web BFF",
      what: "같은 주문을 배송 이력 전체·결제 내역·내부 메모까지 포함해 돌려줍니다.",
      data: "웹 전용 응답.",
      codeLocation: "web-bff/assemblers/orderDetail.js",
      failure:
        "두 BFF가 주문 서비스를 호출하는 코드가 거의 같아 보입니다. 이것을 성급히 공통 라이브러리로 묶으면 다시 결합이 생겨, 웹의 요구 때문에 모바일이 배포를 기다리는 상황으로 돌아갑니다.",
      highlight: "webBff",
    },
    {
      id: "bf6",
      title: "파트너는 애초에 민감 필드가 없는 응답",
      actor: "Partner BFF",
      what: "주문 번호, 상태, 배송 송장 번호만 담은 응답을 만듭니다.",
      data: "파트너 전용 응답.",
      codeLocation: "partner-bff/assemblers/orderSummary.js",
      failure:
        "'전체를 만들고 민감 필드를 지운다'로 구현하면 새 필드가 추가될 때 지우는 것을 잊습니다. 필요한 필드만 담아 새로 만들면, 빠뜨려도 데이터가 새지 않고 안 보일 뿐입니다 — 실수의 방향이 안전한 쪽입니다.",
      highlight: "partnerBff",
    },
  ],

  directory: {
    tree: [
      { path: "web-bff/", depth: 0, kind: "dir", note: "독립 배포 단위" },
      { path: "routes/", depth: 1, kind: "dir" },
      { path: "assemblers/", depth: 1, kind: "dir", note: "웹 화면 모양" },
      { path: "clients/", depth: 1, kind: "dir", note: "서비스 호출" },
      { path: "mobile-bff/", depth: 0, kind: "dir", note: "독립 배포 단위" },
      { path: "routes/", depth: 1, kind: "dir" },
      { path: "assemblers/", depth: 1, kind: "dir", note: "모바일 화면 모양" },
      { path: "clients/", depth: 1, kind: "dir" },
      { path: "partner-bff/", depth: 0, kind: "dir" },
      { path: "services/", depth: 0, kind: "dir", note: "공통 — 클라이언트를 모름" },
      { path: "order-service/", depth: 1, kind: "dir" },
      { path: "product-service/", depth: 1, kind: "dir" },
      { path: "shipping-service/", depth: 1, kind: "dir" },
    ],
    rationale: [
      {
        title: "BFF마다 최상위 폴더인 이유",
        detail:
          "각 BFF는 따로 배포되는 독립 애플리케이션입니다. 한 애플리케이션 안의 폴더로 두면 결국 같이 배포되고, 그러면 '한쪽 변경이 다른 쪽을 막는' 문제가 그대로 남습니다.",
      },
      {
        title: "assemblers가 BFF 안에 있는 이유",
        detail:
          "화면 모양으로 조립하는 코드가 BFF의 존재 이유입니다. 이 폴더가 그 경험의 화면 구성을 그대로 비추고, 다른 경험의 사정은 전혀 들어오지 않습니다.",
      },
      {
        title: "clients가 BFF마다 따로인 이유",
        detail:
          "같은 주문 서비스를 부르는 코드가 BFF마다 비슷하게 생깁니다. 그래도 각자 두는 쪽을 먼저 택합니다 — Newman은 서비스 간 코드 중복에 대해 꽤 관대하다고 밝히고, 두 곳에서만 쓰이는 코드라면 서비스로 뽑아내지 않겠다고 적습니다. 공유하려면 공유 라이브러리나 새 서비스를 고려하되, 세 번째 구현을 앞둔 시점에 추상화를 만들라는 오래된 격언을 그는 인용합니다.",
      },
      {
        title: "services가 BFF를 모르는 이유",
        detail:
          "공통 서비스에 클라이언트별 분기가 없어야 BFF를 둔 이득이 생깁니다. 서비스 코드에서 'mobile'이라는 문자열이 검색되면 구조가 무너지고 있다는 신호입니다.",
      },
    ],
    alternatives:
      "BFF를 몇 개 둘지가 실제 결정입니다. Newman은 클라이언트 종류마다 엄격하게 BFF를 하나씩 두는 모델을 선호한다고 밝히면서, 동시에 같은 팀이 안드로이드와 iOS 애플리케이션을 모두 소유하고 BFF도 소유한다면 둘이 하나의 BFF를 쓰는 것에 대해 더 느슨한 입장이라고 적습니다. 그는 또 Pete Hodgson에게서 BFF가 팀 경계에 맞춰질 때 가장 잘 동작한다는 관점을 가져오며, 팀 구조가 BFF 개수를 이끌어야 한다고 말합니다 — 다만 팀이 시스템 설계보다 자주 바뀌기 때문에 이 점을 경계한다고도 덧붙입니다. 반대편 선택지는 BFF를 두지 않는 것입니다. 클라이언트가 하나뿐이거나 요구가 거의 같다면 범용 API 하나가 더 낫습니다. 또 다른 선택지는 클라이언트가 필요한 필드를 직접 고르게 하는 질의 방식인데, 그러면 BFF 없이도 과다 응답 문제가 줄지만 서버가 어떤 질의가 올지 예측할 수 없게 되고 권한 제어와 성능 관리가 어려워집니다. 어느 쪽이든 '경험마다 다른 요구가 실제로 존재하는가'를 먼저 확인해야 합니다.",
    caveat:
      "폴더를 나눠도 따로 배포하지 않으면 BFF가 아닙니다. 한 저장소에 두더라도 배포 단위가 분리되어야 '모바일만 고쳐서 모바일만 배포'가 가능해지고, 그것이 BFF의 핵심 이득입니다. 그리고 세 가지를 확인하세요. ① 공통 서비스에 클라이언트별 분기가 없는가. ② BFF가 업무 규칙을 결정하고 있지 않은가 — 할인 금액을 BFF가 계산하기 시작하면 같은 규칙이 BFF마다 따로 존재하게 되고, 그 셋이 언젠가 어긋납니다. ③ BFF가 자기 데이터베이스를 갖고 있지 않은가 — 가지는 순간 데이터 소유가 둘로 갈리고, 어느 쪽이 맞는지 알 수 없게 됩니다.",
  },

  code: {
    intro:
      "같은 주문 상세를 웹 BFF와 모바일 BFF가 어떻게 다르게 만드는지 봅니다. 핵심은 두 가지입니다 — ① 공통 서비스는 두 BFF를 전혀 모르고 ② 각 BFF는 자기 경험만 알고 다른 경험의 사정을 참조하지 않습니다. 세 번째로, 한 서비스가 실패했을 때 그 화면에 그것이 치명적인지 아닌지를 BFF가 판단합니다.",

    howToRun:
      "서비스 호출을 메모리 가짜 구현으로 두고 BFF 둘을 서로 다른 포트로 띄우면, 같은 주문 ID에 대해 응답 모양이 다른 것을 바로 확인할 수 있습니다. 상품 서비스만 실패하도록 만들어 보면 부분 실패 처리의 차이도 보입니다.",
    omitted: [
      "인증과 권한 — 실제로는 앞단 또는 각 BFF에서 처리합니다",
      "타임아웃과 서킷 브레이커 설정값",
      "응답 캐싱",
      "서비스 디스커버리 — 예제는 주소를 설정으로 받습니다",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상 (WebClient 사용)",
        files: [
      {
        path: "mobile-bff/MobileOrderController.java",
        lang: "java",
        does:
          "모바일 화면 하나를 채우는 데 필요한 서비스들을 동시에 호출하고, 모바일 전용 응답으로 조립합니다.",
        connects:
          "주문·상품·배송 서비스 클라이언트를 호출하고, 모바일 앱에 응답합니다.",
        principle:
          "세 가지를 보세요. ① 서로 의존하지 않는 호출을 동시에 보냅니다 — 순서대로 기다리면 응답 시간이 합산되고, 모바일에서 그 차이가 큽니다. ② 상품 조회가 실패해도 화면을 포기하지 않습니다. 주문 번호와 상태는 없으면 안 되지만 상품명은 없어도 화면이 성립한다는 판단을 BFF가 합니다 — 화면을 아는 쪽만 할 수 있는 판단이고, 공통 서비스는 이것을 알 수 없습니다. ③ 응답 클래스가 모바일 전용입니다. 웹이 쓰는 필드가 들어 있지 않고, 그래서 웹의 변경이 이 파일에 닿지 않습니다. 반대도 마찬가지입니다.",
        production:
          "타임아웃과 서킷 브레이커가 필요합니다. 한 서비스가 느려질 때 BFF의 스레드가 모두 묶이면 그 경험 전체가 멈춥니다. 그리고 부분 실패를 로그와 지표로 남겨야 합니다 — 화면은 멀쩡해 보이지만 상품명이 계속 비어 있는 상태를 아무도 모르게 되는 것이 이 구조의 전형적인 함정입니다.",
        highlightLines: [19, 20, 21, 22, 23, 31, 32, 33, 34, 35],
        highlightNote:
          "화면을 아는 쪽만 내릴 수 있는 판단입니다. 무엇을 동시에 부를지, 무엇이 없어도 화면이 성립하는지.",
        code: `package com.example.oms.mobilebff;

import org.springframework.web.bind.annotation.*;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/mobile/orders")
public class MobileOrderController {
    private final OrderClient orders;
    private final ProductClient products;
    private final ShippingClient shipping;

    public MobileOrderController(OrderClient orders,
                                 ProductClient products,
                                 ShippingClient shipping) {
        this.orders = orders;
        this.products = products;
        this.shipping = shipping;
    }

    @GetMapping("/{id}")
    public MobileOrderDetail get(@PathVariable String id) {
        // 서로 의존하지 않는 호출은 동시에 보낸다.
        // 순서대로 기다리면 응답 시간이 합산된다.
        CompletableFuture<OrderDto> orderF = orders.findAsync(id);
        // 배송은 "마지막 상태만" 요청한다 — 웹 BFF는 이력 전체를 받는다.
        CompletableFuture<ShippingStatusDto> shipF = shipping.latestStatusAsync(id);

        OrderDto order = orderF.join();

        // 상품명은 없어도 화면이 성립한다.
        // 이 판단은 화면을 아는 쪽만 할 수 있다 —
        // 공통 서비스는 어떤 화면이 자기를 쓰는지 모른다.
        String mainProductName = products
                .findNameSafely(order.firstProductId())
                .orElse(null);

        ShippingStatusDto ship = shipF.join();

        // 응답은 모바일 전용이다. 웹이 쓰는 필드가 아예 없다.
        return new MobileOrderDetail(
                order.orderNumber(),
                order.status(),
                order.totalAmount(),
                mainProductName,
                order.itemCount(),
                ship.expectedArrivalDate());
    }
}

// ── mobile-bff/MobileOrderDetail.java ─────────────────────

package com.example.oms.mobilebff;

import java.math.BigDecimal;
import java.time.LocalDate;

/** 모바일 주문 상세 화면이 쓰는 필드만 있다. */
public record MobileOrderDetail(
        String orderNumber,
        String status,
        BigDecimal totalAmount,
        String mainProductName,   // null일 수 있다 — 앱이 이를 다룬다
        int itemCount,
        LocalDate expectedArrivalDate) {}`,
      },
      {
        path: "web-bff/WebOrderController.java + services/order-service/OrderApiController.java",
        lang: "java",
        does:
          "같은 주문을 웹용으로 조립하는 BFF와, 두 BFF가 함께 쓰는 공통 서비스입니다.",
        connects:
          "웹 BFF가 주문·배송·결제 서비스를 호출합니다. 주문 서비스는 어느 BFF가 부르는지 모릅니다.",
        principle:
          "두 파일을 나란히 보는 것이 이 페이지의 핵심입니다. 위쪽 웹 BFF는 배송 이력 전체와 결제 내역, 내부 메모까지 담습니다 — 모바일 BFF와 완전히 다른 응답입니다. 아래쪽 주문 서비스를 보세요. 클라이언트 종류에 대한 조건문이 한 줄도 없고, `X-Client` 같은 헤더도 읽지 않습니다. 이것이 BFF를 두는 이유입니다. 클라이언트가 네 번째, 다섯 번째로 늘어도 이 파일은 그대로입니다. 범용 API였다면 그때마다 여기에 분기가 하나씩 붙었을 것입니다. 그리고 두 BFF의 주문 서비스 호출 코드가 비슷하게 생긴다는 점도 그대로 두었습니다 — 성급히 공통으로 묶으면 다시 함께 배포해야 하는 관계로 돌아갑니다.",
        production:
          "서비스 응답 DTO를 BFF들이 공유할지는 신중히 정해야 합니다. 공유하면 서비스의 필드 변경이 모든 BFF를 동시에 깨뜨릴 수 있습니다. 각 BFF가 자기 쪽 모델로 변환해 두면 서비스 변경의 충격이 한 파일에 갇힙니다.",
        highlightLines: [39, 40, 41, 42, 43],
        highlightNote:
          "공통 주문 서비스에 클라이언트 종류를 가르는 조건문이 한 줄도 없다는 점입니다.",
        code: `package com.example.oms.webbff;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/web/orders")
public class WebOrderController {
    private final OrderClient orders;
    private final ShippingClient shipping;
    private final PaymentClient payments;

    @GetMapping("/{id}")
    public WebOrderDetail get(@PathVariable String id) {
        OrderDto order = orders.find(id);

        // 웹은 큰 화면이다. 이력 전체를 보여 준다.
        List<ShippingEventDto> history = shipping.fullHistory(id);
        List<PaymentDto> payments_ = payments.findByOrder(id);

        return new WebOrderDetail(
                order.orderNumber(),
                order.status(),
                order.totalAmount(),
                order.lines(),
                history,            // 모바일 응답에는 없는 필드
                payments_,          // 모바일 응답에는 없는 필드
                order.internalMemo());   // 파트너에게는 절대 안 나간다
    }
}

// ── services/order-service/OrderApiController.java ────────

package com.example.oms.orderservice;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
public class OrderApiController {
    private final OrderService orderService;

    // 여기에 클라이언트 종류에 대한 조건문이 한 줄도 없다.
    // X-Client 헤더도 읽지 않는다.
    // 클라이언트가 네 번째, 다섯 번째로 늘어도 이 파일은 그대로다.
    // 범용 API였다면 그때마다 분기가 하나씩 붙었을 것이다.
    @GetMapping("/{id}")
    public OrderDto get(@PathVariable String id) {
        return OrderDto.from(orderService.find(id));
    }
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript / Express",
        stack: "Node.js 20+ · Express 5.x",
        files: [
      {
        path: "mobile-bff/routes/orders.js",
        lang: "javascript",
        does: "모바일 BFF의 주문 상세 엔드포인트입니다.",
        connects:
          "서비스 클라이언트들을 주입받고, 조립은 assembler에 맡깁니다.",
        principle:
          "`Promise.all`로 독립적인 호출을 동시에 보냅니다. 그리고 `allSettled`가 아니라 필수/선택을 나눠 처리하는 점을 보세요 — 주문 조회가 실패하면 화면이 성립하지 않으므로 오류를 그대로 내보내고, 상품과 배송은 실패해도 `null`로 두고 진행합니다. 이 구분이 BFF가 하는 가장 중요한 판단입니다. 공통 서비스는 '이 호출이 어떤 화면에서 얼마나 중요한지'를 알 수 없고, 알아서도 안 됩니다. 응답을 만드는 일은 assembler로 분리했는데, 그래야 '이 화면이 무엇을 보여 주는가'가 한 파일에 모입니다.",
        production:
          "타임아웃이 없으면 `Promise.all`이 영원히 끝나지 않을 수 있습니다. 각 클라이언트에 타임아웃을 두고, 반복 실패하는 서비스는 일정 시간 호출을 멈추는 장치가 필요합니다.",
        highlightLines: [12, 13, 14, 15, 16, 17, 18],
        highlightNote:
          "어떤 호출이 이 화면에 치명적이고 어떤 호출은 없어도 되는지를 가르는 곳입니다.",
        code: `'use strict';
const express = require('express');

function createOrderRoutes({ orderClient, productClient, shippingClient }) {
  const router = express.Router();

  router.get('/:id', async (req, res, next) => {
    const { id } = req.params;

    try {
      // 필수와 선택을 나눈다.
      // 주문 조회가 실패하면 이 화면은 성립하지 않는다.
      const orderPromise = orderClient.find(id);
      // 상품명과 배송 상태는 없어도 화면이 성립한다.
      // 어떤 호출이 그 화면에 치명적인지는 화면을 아는 쪽만 안다.
      const productPromise = productClient.findName(id).catch(() => null);
      const shippingPromise = shippingClient.latestStatus(id).catch(() => null);

      const [order, productName, shipping] = await Promise.all([
        orderPromise, productPromise, shippingPromise,
      ]);

      res.json(assembleMobileOrderDetail({ order, productName, shipping }));
    } catch (err) {
      next(err);   // 주문 조회 실패만 여기로 온다
    }
  });

  return router;
}

module.exports = { createOrderRoutes };`,
      },
      {
        path: "mobile-bff/assemblers/orderDetail.js + partner-bff/assemblers/orderSummary.js",
        lang: "javascript",
        does:
          "경험마다 다른 응답을 만듭니다. 둘 다 '필요한 것만 새로 담는' 방식입니다.",
        connects: "라우트가 호출하고, 결과가 그대로 클라이언트 응답이 됩니다.",
        principle:
          "두 조립 함수에 분기가 하나도 없는 점을 보세요. 모바일 조립 함수는 모바일만 알고, 파트너 조립 함수는 파트너만 압니다. 범용 API에서 `if (client === 'mobile')`로 갈라지던 것이 파일 분리로 바뀐 것입니다. 파트너 쪽이 특히 중요합니다 — '전체를 만들고 민감 필드를 지운다'가 아니라 '보여도 되는 필드만 새로 담는다'입니다. 주문 서비스에 새 필드가 추가돼도 이 함수는 그것을 모르므로 자동으로 새어 나가지 않습니다. 실수했을 때 데이터가 새는 쪽이 아니라 안 보이는 쪽으로 틀리게 만드는 설계입니다.",
        production:
          "응답 모양을 스키마로 고정하고 테스트로 지키면 좋습니다. BFF는 화면 변경에 따라 자주 바뀌므로, 어떤 필드가 나가는지가 명시적으로 검증되지 않으면 민감 필드가 조용히 추가될 수 있습니다.",
        highlightLines: [28, 29, 30, 31, 32],
        highlightNote:
          "필요한 필드만 쌓아 올리는 방식입니다. 주문 서비스에 필드가 늘어도 저절로 새어 나가지 않습니다.",
        code: `'use strict';

// ── mobile-bff/assemblers/orderDetail.js ──────────────────
// 모바일 화면만 안다. 다른 경험에 대한 분기가 없다.
function assembleMobileOrderDetail({ order, productName, shipping }) {
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    statusLabel: MOBILE_STATUS_LABELS[order.status],   // 짧은 라벨
    totalAmount: order.totalAmount,
    mainProductName: productName,          // null일 수 있다
    itemCount: order.lines.length,
    expectedArrivalDate: shipping ? shipping.expectedArrivalDate : null,
  };
}

// 모바일은 화면이 작다. 라벨도 짧아야 한다.
const MOBILE_STATUS_LABELS = {
  PLACED: '접수', PAID: '결제완료', SHIPPING: '배송중', DONE: '완료',
};

// ── partner-bff/assemblers/orderSummary.js ────────────────
// 파트너에게 보여도 되는 필드만 "새로 담는다".
function assemblePartnerOrderSummary({ order, shipping }) {
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    trackingNumber: shipping ? shipping.trackingNumber : null,
    // 전체를 만들고 지우는 방식이 아니다.
    // 주문 서비스에 새 필드가 추가돼도 이 함수는 그것을 모르므로
    // 자동으로 새어 나가지 않는다.
    // 실수하면 데이터가 새는 게 아니라 안 보일 뿐이다 —
    // 틀리는 방향이 안전한 쪽이다.
  };
}

module.exports = { assembleMobileOrderDetail, assemblePartnerOrderSummary };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "mobile-only-field",
      trigger:
        "모바일 주문 상세에 '예상 도착일'을 보여 달라고 합니다. 웹은 이미 이력에서 볼 수 있어 필요 없습니다.",
      before: "모바일 응답에 도착일이 없습니다.",
      impactPoint: "모바일 BFF만.",
      touched: [
        {
          path: "mobile-bff/assemblers/orderDetail.js",
          why: "필드를 하나 추가합니다.",
        },
        {
          path: "mobile-bff/routes/orders.js",
          why: "배송 서비스 호출을 추가합니다.",
        },
      ],
      untouched: [
        {
          path: "web-bff/, partner-bff/",
          why: "서로를 모릅니다. 같이 배포할 필요도 없습니다.",
        },
        {
          path: "services/",
          why: "이미 있는 데이터를 가져다 쓰는 것뿐입니다.",
        },
      ],
      caveat:
        "이것이 BFF의 가장 큰 이득입니다. 범용 API였다면 모두가 쓰는 응답에 필드가 붙고, 웹 쪽 회귀 테스트까지 돌려야 하고, 배포 일정을 맞춰야 했습니다. 지금은 모바일 팀이 자기 BFF만 고쳐 자기 속도로 배포합니다. 다만 공짜가 아닙니다 — 배포 단위가 셋이면 운영 대상도 셋이고, 모니터링·로그·배포 파이프라인이 각각 필요합니다. 클라이언트가 둘뿐이고 요구가 거의 같다면 이 비용이 이득보다 큽니다.",
      condition:
        "필요한 데이터가 이미 어떤 서비스에 있을 것. 없다면 서비스 변경이 먼저입니다.",
      versus:
        "범용 API라면 응답 스키마 변경 + 전 클라이언트 영향 확인 + 동시 배포입니다.",
    },
    {
      id: "new-client",
      trigger:
        "창고 직원용 태블릿 앱이 새로 생깁니다. BFF를 하나 더 만들어야 할까요?",
      before: "웹·모바일·파트너 BFF 세 개가 있습니다.",
      impactPoint: "BFF 개수에 대한 판단.",
      touched: [
        {
          path: "warehouse-bff/ (신규) 또는 mobile-bff/ 확장",
          why: "둘 중 하나를 골라야 합니다.",
        },
      ],
      untouched: [
        {
          path: "services/",
          why: "새 클라이언트가 생겨도 공통 서비스는 그대로입니다. 이것을 확인하는 것이 구조가 살아 있는지 보는 방법입니다.",
        },
      ],
      caveat:
        "Newman은 클라이언트 종류마다 엄격하게 BFF를 하나씩 두는 모델을 선호한다고 밝히지만, 같은 팀이 안드로이드와 iOS를 모두 소유하고 BFF도 소유한다면 하나를 공유하는 것에 더 느슨하다고 적습니다. 즉 기준이 기기가 아니라 '경험'이고, 실제로는 팀 소유권이 함께 작용합니다. 그는 Pete Hodgson에게서 BFF가 팀 경계에 맞춰질 때 가장 잘 동작한다는 관점을 가져오면서도, 팀이 시스템 설계보다 자주 바뀌기 때문에 이 점을 경계한다고 덧붙입니다. 창고 태블릿이 판매자 모바일과 다른 팀이 만들고 화면 구성도 전혀 다르다면 새 BFF가 맞습니다. 반대로 같은 팀이 만들고 화면이 거의 같다면 하나를 공유하는 것도 괜찮습니다. 다만 하나의 BFF가 여러 경험을 떠안기 시작하면 Newman이 경고한 상태로 갑니다 — 하나의 BFF를 쓰는 클라이언트 종류가 많아질수록 여러 관심사를 다루며 비대해질 유혹이 커진다고 그는 적습니다.",
      condition:
        "'경험이 실제로 다른가'와 '소유할 팀이 다른가'를 함께 볼 것.",
      versus:
        "범용 API라면 선택지가 없습니다 — 그 API에 분기가 하나 더 붙습니다.",
    },
    {
      id: "duplicated-logic",
      trigger:
        "세 BFF 모두에 같은 '표시용 금액 계산' 코드가 복사되어 있고, 한 곳만 고쳐져 값이 달라졌습니다.",
      before: "각 BFF가 자기 버전을 들고 있습니다.",
      impactPoint: "중복을 받아들일지, 묶을지.",
      touched: [
        {
          path: "세 BFF 중 어긋난 곳",
          why: "우선 값을 맞춥니다.",
        },
        {
          path: "services/order-service (후보)",
          why: "계산이 업무 규칙이라면 서비스로 옮기는 것이 맞습니다.",
        },
      ],
      untouched: [
        {
          path: "표시 형식(통화 기호, 자릿수)",
          why: "이것은 경험마다 달라도 되는 것이라 BFF에 남습니다.",
        },
      ],
      caveat:
        "먼저 구분해야 합니다. 어긋나면 업무가 틀리는 것(할인 금액, 세금)인지, 보기만 다른 것(통화 표기, 라벨 길이)인지. 전자는 애초에 BFF에 있으면 안 되는 업무 규칙이고, 서비스로 옮겨야 합니다 — 이것이 '값이 달라졌다'는 사고의 진짜 원인인 경우가 많습니다. 후자는 BFF에 중복으로 있어도 괜찮고, 오히려 그래야 각 경험이 독립적으로 바뀝니다. Newman은 서비스 간 코드 중복에 대해 꽤 관대하다고 밝히며, 공유 라이브러리나 새 서비스를 선호하되 두 곳에서만 쓰이는 코드라면 서비스로 뽑아내지 않겠다고 적습니다. 그리고 세 번째 구현을 앞둔 시점에 추상화를 만들라는 격언을 인용합니다. 주의할 점은 공유 라이브러리가 결합을 다시 만든다는 것입니다 — 라이브러리를 고치면 세 BFF를 모두 다시 배포해야 하고, 그러면 BFF를 나눈 이득이 줄어듭니다.",
      condition:
        "중복된 코드가 업무 규칙인지 표현 규칙인지 먼저 판단할 것.",
      versus:
        "범용 API라면 중복이 없는 대신 하나의 코드에 모든 경험의 요구가 뒤섞여 있습니다. 중복과 결합 중 무엇을 감당할지의 문제입니다.",
    },
  ],

  pros: [
    {
      claim: "경험마다 독립적으로 바뀌고 배포됩니다",
      because:
        "모바일의 요구가 모바일 BFF에서 끝나므로, 웹 팀의 일정과 무관하게 배포할 수 있습니다. Newman은 범용 API 하나가 새 기능을 내보낼 때 병목이 될 수 있다고 적는데, BFF는 그 병목을 경험 단위로 쪼갭니다.",
      unless:
        "BFF가 하나의 저장소에서 함께 배포된다면 이 이득이 없습니다. 배포 단위 분리가 핵심입니다.",
    },
    {
      claim: "클라이언트의 호출 횟수가 줄어듭니다",
      because:
        "화면 하나를 채우는 데 필요한 서비스 호출을 BFF가 대신 합니다. Newman은 모바일 기기가 더 적은 호출을 원한다고 설명하며, 느린 네트워크에서 왕복이 줄어드는 효과가 큽니다.",
      unless:
        "BFF 자체가 구간을 하나 늘립니다. 왕복이 원래 한 번이었다면 오히려 느려집니다.",
    },
    {
      claim: "보여서는 안 될 데이터가 구조적으로 막힙니다",
      because:
        "파트너 BFF가 만드는 응답에 민감 필드가 애초에 존재하지 않으면, 서비스에 새 필드가 추가돼도 새어 나가지 않습니다. 분기로 거르는 방식은 새 필드가 생길 때마다 잊어버릴 수 있습니다.",
      unless:
        "BFF가 '전체를 만들고 지우는' 방식으로 구현되면 이 이득이 사라집니다.",
    },
    {
      claim: "화면을 아는 쪽이 실패 처리를 결정합니다",
      because:
        "어떤 서비스 호출이 그 화면에 치명적이고 어떤 것은 없어도 되는지는 화면을 아는 쪽만 판단할 수 있습니다. 공통 서비스는 자기를 누가 쓰는지 모르므로 이 판단을 할 수 없습니다.",
      unless:
        "판단하지 않고 전부 실패로 처리하면 BFF를 둔 이득이 줄어듭니다.",
    },
    {
      claim: "팀 경계와 맞출 수 있습니다",
      because:
        "Newman은 BFF가 보통 그 사용자 인터페이스를 맡은 팀이 함께 유지한다고 적고, 팀 경계에 맞춰질 때 가장 잘 동작한다는 Pete Hodgson의 관점을 인용합니다. 화면과 그 API를 같은 팀이 가지면 조율 없이 바꿀 수 있습니다.",
      unless:
        "Newman 자신이 경계하듯 팀은 시스템 설계보다 자주 바뀝니다. 조직 개편 때마다 BFF를 재편할 수는 없습니다.",
    },
  ],

  cons: [
    {
      claim: "배포하고 운영할 대상이 늘어납니다",
      because:
        "BFF가 셋이면 빌드·배포 파이프라인, 로그, 지표, 경보가 각각 필요합니다. 장애가 나면 '어느 BFF인가'를 먼저 가려야 하고, 공통 서비스 장애는 세 곳에서 동시에 다르게 나타납니다.",
      unless:
        "배포 자동화가 이미 갖춰져 있다면 추가 비용이 크지 않습니다.",
    },
    {
      claim: "비슷한 코드가 BFF마다 생깁니다",
      because:
        "주문 서비스를 호출하고 변환하는 코드가 각 BFF에 비슷하게 존재합니다. Newman은 이 중복에 관대하다고 밝히지만, 중복이 있는 것은 사실이고 그중 하나만 고쳐지면 값이 어긋납니다.",
      unless:
        "업무 규칙이 서비스에 제대로 있고 BFF에는 표현만 남았다면, 어긋나도 보기만 다를 뿐 업무가 틀리지는 않습니다.",
    },
    {
      claim: "구간이 하나 늘어 지연이 더해집니다",
      because:
        "Newman은 이런 추가 계층이 지연을 더할 수밖에 없다고 적습니다. BFF가 서비스를 호출하는 시간이 전부 사용자 대기 시간에 들어갑니다.",
      unless:
        "여러 호출을 동시에 보내고 왕복을 줄이면 전체적으로는 더 빨라질 수 있습니다. 측정 없이 단정할 수 없습니다.",
    },
    {
      claim: "업무 로직이 BFF로 흘러들기 쉽습니다",
      because:
        "화면에 맞춰 조립하다 보면 '여기서 계산하면 간단한데' 하는 순간이 옵니다. 그렇게 들어간 규칙은 BFF마다 따로 존재하게 되고, 그 셋이 언젠가 어긋납니다. (이것은 Newman의 글에 명시된 경고가 아니라, 중복을 받아들이는 구조에서 따라오는 결과로 이 페이지가 정리한 것입니다.)",
      unless:
        "'이 계산이 틀리면 업무가 틀리는가'를 기준으로 걸러 내면 막을 수 있습니다.",
    },
    {
      claim: "BFF가 비대해질 수 있습니다",
      because:
        "Newman은 하나의 BFF를 쓰는 클라이언트 종류가 많아질수록 여러 관심사를 다루며 비대해질 유혹이 커진다고 적습니다. 그리고 BFF들을 하나의 범용 엣지 API로 합치는 모델에 대해, 그런 모델이 여러 관심사가 뒤섞인 매우 비대한 코드로 이어진다는 것이 몇 번이고 증명되었다고 말합니다.",
      unless:
        "경험 단위를 엄격히 지키면 각 BFF가 작게 유지됩니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "클라이언트마다 필요한 데이터와 호출 패턴이 실제로 다를 때",
        why: "웹은 많이, 모바일은 적게, 파트너는 제한된 필드만 — 이 차이가 실재해야 BFF가 의미 있습니다.",
      },
      {
        case: "클라이언트를 만드는 팀이 서로 다를 때",
        why: "Newman은 BFF가 보통 그 UI 팀이 함께 유지한다고 적습니다. 팀이 자기 API를 가지면 조율 비용이 사라집니다.",
      },
      {
        case: "모바일처럼 왕복 비용이 비싼 클라이언트가 있을 때",
        why: "여러 서비스 호출을 BFF가 대신 모아 주면 느린 네트워크에서 체감 차이가 큽니다.",
      },
      {
        case: "외부에 제한된 데이터만 열어 줘야 할 때",
        why: "필요한 필드만 담은 응답을 별도로 만들면, 서비스에 새 필드가 생겨도 자동으로 새지 않습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "클라이언트가 하나뿐일 때",
        why: "경험이 하나면 '경험별 백엔드'가 그냥 백엔드입니다. 배포 단위만 하나 늘어납니다.",
      },
      {
        case: "클라이언트들의 요구가 거의 같을 때",
        why: "응답이 거의 같다면 BFF 둘은 같은 코드를 두 번 유지하는 일입니다. 차이가 실재하는지 먼저 확인하세요.",
      },
      {
        case: "뒤쪽 서비스가 하나뿐일 때",
        why: "모아 줄 것이 없으면 BFF는 호출을 그대로 넘기는 구간이 됩니다. 지연만 늘어납니다.",
      },
      {
        case: "BFF를 유지할 사람이 없을 때",
        why: "UI 팀이 자기 BFF를 소유하지 않으면, BFF는 결국 아무도 손대고 싶지 않은 중간 계층이 됩니다.",
      },
    ],
    teamNeeds:
      "① 배포 자동화 — BFF 수만큼 배포 대상이 늘어납니다. ② 각 BFF의 소유 팀 — 주인이 없는 BFF는 방치됩니다. ③ '업무 규칙은 서비스, 표현은 BFF'라는 선에 대한 합의. ④ 부분 실패를 다루는 방법에 대한 합의 — 무엇이 필수이고 무엇이 없어도 되는지는 화면마다 다릅니다. ⑤ 호출 추적 — 한 요청이 BFF를 거쳐 여러 서비스로 퍼지므로, 느린 지점을 찾으려면 추적 수단이 필요합니다.",
    smallProjectCost:
      "클라이언트가 웹 하나뿐인 서비스에 BFF를 두는 것은 순손실입니다. 다만 모바일 앱이 생기는 시점이 판단 지점인데, 그때 바로 BFF를 둘 필요는 없습니다. 먼저 범용 API에 분기가 몇 개나 생기는지 보세요. 분기가 하나둘이면 그대로 두는 편이 낫고, 클라이언트 종류를 읽는 코드가 여러 곳에 퍼지기 시작하면 그때가 나눌 때입니다. 작게 시작하는 방법도 있습니다 — 서비스를 쪼개지 않은 모놀리스 앞에 모바일용 응답을 만드는 얇은 애플리케이션 하나만 먼저 두는 것입니다. BFF는 뒤쪽이 마이크로서비스일 것을 요구하지 않습니다.",
  },

  misconceptions: [
    {
      claim: "BFF는 API 게이트웨이의 다른 이름이다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "두 자료가 서로 다른 각도에서 설명합니다. microservices.io는 BFF를 API 게이트웨이 패턴의 변형으로 소개하며, 클라이언트 종류마다 별도의 API 게이트웨이를 정의하는 것이라고 설명합니다. 반면 Newman의 원문은 게이트웨이라는 틀을 쓰지 않고, 범용 API 백엔드의 대안으로 설명합니다. 실무에서 의미 있는 차이는 목적입니다 — 게이트웨이는 보통 라우팅·인증·단일 진입점처럼 모든 클라이언트에 공통인 관심사를 맡고, BFF는 한 경험에 맞춘 응답 조립을 맡습니다. 그래서 둘이 함께 쓰이기도 합니다. 다만 뒤쪽 서비스가 적고 경험이 하나라면 게이트웨이 하나로 충분하고, 경험별 응답 차이가 크다면 BFF가 필요합니다.",
    },
    {
      claim: "BFF마다 비슷한 코드가 복사되면 잘못 만든 것이다.",
      verdict: "아니요",
      explanation:
        "Newman은 서비스 간 코드 중복에 대해 꽤 관대하다고 밝히고, 두 곳에서만 쓰이는 코드라면 서비스로 뽑아내지 않겠다고 적습니다. 그리고 세 번째 구현을 앞둔 시점에 추상화를 만들라는 오래된 격언을 인용합니다. 이유는 공유가 결합을 되살리기 때문입니다 — 공유 라이브러리를 고치면 그것을 쓰는 BFF를 전부 다시 배포해야 하고, 그러면 독립 배포라는 BFF의 핵심 이득이 줄어듭니다. 다만 무엇이 중복됐는지는 구분해야 합니다. 어긋나면 업무가 틀리는 계산(할인, 세금)이 BFF에 있다면 그건 중복 문제가 아니라 애초에 자리를 잘못 잡은 것이고, 서비스로 옮겨야 합니다.",
    },
    {
      claim: "클라이언트 종류마다 무조건 BFF를 하나씩 둬야 한다.",
      verdict: "조건부",
      explanation:
        "Newman은 클라이언트 종류마다 엄격하게 BFF를 하나씩 두는 모델을 선호한다고 밝히지만, 바로 이어서 예외를 둡니다 — 같은 팀이 안드로이드와 iOS 애플리케이션을 모두 소유하고 BFF도 소유한다면 둘이 하나의 BFF를 쓰는 것에 더 느슨한 입장이라고 적습니다. 그가 좋아한다고 밝힌 지침도 '기기 하나에 BFF 하나'가 아니라 \"one experience, one BFF\"입니다. 기준은 경험이고, 실제로는 팀 소유권이 함께 작용합니다. 그는 Pete Hodgson에게서 BFF가 팀 경계에 맞춰질 때 가장 잘 동작한다는 관점을 가져오면서도, 팀이 시스템 설계보다 자주 바뀌므로 이 점을 경계한다고 덧붙입니다.",
    },
    {
      claim: "BFF를 두면 응답이 빨라진다.",
      verdict: "조건부",
      explanation:
        "두 효과가 반대 방향으로 작용합니다. 왕복이 줄어드는 쪽은 이득입니다 — 화면 하나에 서비스 세 번 호출이 필요했다면 클라이언트는 한 번만 하면 되고, 느린 모바일 네트워크에서 차이가 큽니다. 반대로 구간이 하나 늘어나는 쪽은 비용입니다. Newman도 이런 추가 계층이 지연을 더할 수밖에 없다고 적습니다. 원래 호출이 한 번뿐이었다면 BFF는 순수하게 느려지기만 합니다. 그리고 BFF가 뒤쪽 호출을 순서대로 기다리면 시간이 합산되어, 클라이언트가 직접 동시에 부르는 것보다 느려질 수도 있습니다. 결론은 측정해야 한다는 것입니다.",
    },
    {
      claim: "BFF는 마이크로서비스를 쓸 때만 필요하다.",
      verdict: "아니요",
      explanation:
        "Newman이 설명하는 문제는 서비스 분할이 아니라 클라이언트의 다양성에서 옵니다 — 같은 서버 기능을 데스크톱 웹 UI와 하나 이상의 모바일 UI로 모두 노출하고 싶었던 상황입니다. 뒤쪽이 모놀리스 하나여도 웹과 모바일의 요구가 다르면 같은 문제가 생기고, 모놀리스 앞에 모바일용 응답만 만드는 얇은 애플리케이션을 두는 것으로 해결할 수 있습니다. 반대도 성립합니다 — 마이크로서비스를 쓰더라도 클라이언트가 하나뿐이면 BFF를 나눌 이유가 없습니다. 판단 기준은 뒤쪽의 구성이 아니라 앞쪽 경험의 수입니다.",
    },
  ],

  related: [
    {
      slug: "api-gateway",
      relation:
        "microservices.io는 BFF를 게이트웨이의 변형으로 봅니다. 공통 관심사는 게이트웨이, 경험별 조립은 BFF로 나눠 함께 쓰기도 합니다.",
    },
    {
      slug: "microservices",
      relation:
        "서비스가 여럿일 때 클라이언트가 전부 직접 부르지 않도록 BFF가 모아 줍니다. 다만 BFF가 마이크로서비스를 요구하지는 않습니다.",
    },
    {
      slug: "request-response",
      relation:
        "클라이언트-BFF, BFF-서비스 모두 요청·응답입니다. 부분 실패와 타임아웃 처리가 그대로 적용됩니다.",
    },
    {
      slug: "layered",
      relation:
        "각 BFF 내부는 보통 얇은 레이어드입니다. BFF는 내부 구조를 정하지 않습니다.",
    },
    {
      slug: "monolith",
      relation:
        "뒤쪽이 모놀리스여도 BFF를 둘 수 있습니다. 문제는 서비스 분할이 아니라 클라이언트의 다양성에서 옵니다.",
    },
  ],

  takeaways: [
    "범용 API 하나가 모든 클라이언트를 떠안는 대신, 경험마다 백엔드를 하나씩 둡니다 — Newman의 \"one backend per user experience\"입니다.",
    "기준은 기기가 아니라 경험이고, 실제로는 소유할 팀이 함께 판단 기준이 됩니다.",
    "공통 서비스에 클라이언트별 분기가 남아 있다면 BFF를 둔 효과가 없습니다. 서비스 코드에서 'mobile'이 검색되면 신호입니다.",
    "BFF 사이의 코드 중복은 어느 정도 받아들이는 것이 설계입니다. 다만 업무 규칙이 중복되고 있다면 자리를 잘못 잡은 것입니다.",
    "왕복이 줄어드는 이득과 구간이 하나 늘어나는 지연이 함께 생깁니다. 빨라진다고 단정하지 말고 측정해야 합니다.",
  ],

  quiz: [
    {
      question:
        "BFF를 도입했는데도 모바일 요구가 생길 때마다 백엔드 팀과 일정을 조율하고 있습니다. 무엇을 확인해야 합니까?",
      options: [
        "BFF의 캐싱 설정",
        "공통 서비스에 클라이언트별 분기가 남아 있는지, 그리고 BFF가 실제로 독립 배포되는지",
        "BFF가 자체 데이터베이스를 갖고 있는지",
        "모바일 앱의 번들 크기",
      ],
      answerIndex: 1,
      explanation:
        "두 가지가 전형적인 원인입니다. ① 공통 서비스에 여전히 'mobile이면 이렇게' 같은 분기가 남아 있으면, 모바일 요구가 서비스 변경으로 이어져 BFF를 둔 의미가 사라집니다. 서비스 코드에서 클라이언트 종류를 가리키는 문자열이 검색된다면 그것이 신호입니다. ② BFF가 폴더로만 나뉘고 하나의 애플리케이션으로 함께 배포된다면, 모바일만 고쳐도 전체를 배포해야 하므로 조율이 그대로 필요합니다. BFF의 핵심 이득은 '경험마다 독립적으로 바뀌고 배포된다'인데, 그것은 배포 단위가 실제로 분리되어야 생깁니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "같은 팀이 만드는 안드로이드 앱과 iOS 앱이 있습니다. Newman의 글에 비추어 BFF는 몇 개가 적절합니까?",
      options: [
        "무조건 2개 — 클라이언트 종류마다 하나씩이어야 한다.",
        "그가 선호하는 모델은 클라이언트 종류마다 하나씩이지만, 같은 팀이 양쪽 앱과 BFF를 모두 소유한다면 하나를 공유하는 것에 더 느슨한 입장이라고 적는다.",
        "무조건 1개 — 모바일은 하나의 경험이다.",
        "앱 개수와 무관하게 서비스 개수만큼 둔다.",
      ],
      answerIndex: 1,
      explanation:
        "Newman은 클라이언트 종류마다 엄격하게 BFF를 하나씩 두는 모델을 선호한다고 밝히면서도, 같은 팀이 안드로이드와 iOS 애플리케이션을 모두 소유하고 BFF도 소유한다면 둘이 하나의 BFF를 쓰는 것에 더 느슨하다고 적습니다. 그가 좋아한다고 밝힌 지침도 \"one experience, one BFF\"이지 '기기마다 하나'가 아닙니다. 그는 또 BFF가 팀 경계에 맞춰질 때 가장 잘 동작한다는 Pete Hodgson의 관점을 인용하면서, 팀이 시스템 설계보다 자주 바뀌기 때문에 그 점을 경계한다고 덧붙입니다. 정답은 숫자가 아니라 '경험이 실제로 다른가'와 '누가 소유하는가'를 함께 보는 것입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
    {
      question:
        "파트너 BFF를 '전체 응답을 만든 뒤 민감 필드를 지우는' 방식으로 구현했습니다. 어떤 위험이 있습니까?",
      options: [
        "응답 크기가 커져 느려진다.",
        "주문 서비스에 새 필드가 추가되면 지우는 코드가 따라가지 못해 민감 데이터가 자동으로 새어 나간다.",
        "파트너가 필드를 선택할 수 없다.",
        "BFF가 상태를 갖게 된다.",
      ],
      answerIndex: 1,
      explanation:
        "실수의 방향이 문제입니다. '지우는' 방식은 새 필드가 생길 때마다 지우는 목록에 추가해야 하고, 잊으면 그 필드가 그대로 외부로 나갑니다 — 틀렸을 때 데이터가 새는 쪽으로 틀립니다. 반대로 '보여도 되는 필드만 새로 담는' 방식은 서비스에 새 필드가 생겨도 조립 함수가 그것을 모르므로 응답에 포함되지 않습니다. 빠뜨렸을 때 생기는 일은 '필요한 필드가 안 보인다'이고, 이것은 발견되기 쉽고 피해가 작습니다. BFF가 경계에서 하는 일 중 가장 실질적인 이득이 이것입니다 — 분기로 거르는 대신, 애초에 그 필드가 존재하지 않는 응답 타입을 만드는 것입니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
  ],

  sources: [
    {
      title: "Pattern: Backends For Frontends",
      author: "Sam Newman · samnewman.io (글 작성일 2015-11-18)",
      url: "https://samnewman.io/patterns/architectural/bff/",
      helpsWith:
        "이 페이지의 정의와 판단 기준 대부분의 근거입니다. 범용 API 백엔드 대신 사용자 경험마다 백엔드를 하나씩 둔다는 핵심 문장(\"rather than have a general-purpose API backend, instead you have one backend per user experience\"), 이름을 Phil Calçado가 붙였다는 설명, Stewart Gleadow에게서 가져온 지침 \"one experience, one BFF\"(Gleadow가 다시 Phil Calçado와 Mustafa Sezgin을 인용했다고 적혀 있습니다)를 참조했습니다. 문제 상황으로는 같은 서버 기능을 데스크톱 웹 UI와 하나 이상의 모바일 UI로 노출하려던 상황, 모바일은 화면 공간이 적어 보여 줄 수 있는 데이터가 적다는 설명, 모바일 기기가 다른 호출과 더 적은 호출을 원한다는 설명, 단일 API가 새 기능을 내보낼 때 병목이 될 수 있다는 설명을 썼습니다. 개수에 대해서는 클라이언트 종류마다 엄격히 하나씩 두는 모델을 선호한다는 서술과, 같은 팀이 안드로이드·iOS·BFF를 모두 소유한다면 공유에 더 느슨하다는 예외, Pete Hodgson에게서 가져온 팀 경계 정렬 관점과 그에 대한 경계를 참조했습니다. 중복에 대해서는 서비스 간 코드 중복에 관대하다는 서술과 세 번째 구현 시점의 추상화 격언을, 단점으로는 하나의 BFF가 여러 클라이언트를 떠안을 때 비대해질 유혹이 커진다는 경고와 BFF를 하나의 범용 엣지 API로 합치는 모델이 여러 관심사가 뒤섞인 비대한 코드로 이어진다는 서술, 추가 계층이 지연을 더할 수밖에 없다는 서술을 썼습니다. 소유권은 보통 그 UI를 맡은 팀이 유지한다는 서술을, 외부 당사자용 BFF는 최소 한 조직에서 그렇게 쓰는 것을 봤다는 서술을 근거로 했습니다. 확인 범위에 대한 단서: 이 글에는 'one size fits all'이나 'chattiness'라는 표현이 없고, BFF를 API 게이트웨이와 연결해 설명하는 대목도 없습니다(그는 'General-Purpose API Backend'라는 표현을 씁니다). 'BFF에 업무 로직이 새어 든다'는 경고도 이 글에 없어서, 이 페이지에서는 그것을 중복을 허용하는 구조에서 따라오는 결과로 따로 표시했습니다. 인증·로깅에 대해서는 더 앞에 또 하나의 계층을 두는 방법을 언급하며 Nginx나 Apache 서버 계층을 예로 들 뿐 API 게이트웨이를 지칭하지 않습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Pattern: API Gateway / Backends for Frontends",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/apigateway.html",
      helpsWith:
        "BFF와 API 게이트웨이의 관계를 설명하는 다른 관점의 근거입니다. 이 문서는 'Variation: Backends for frontends' 절에서 BFF를 이 패턴의 변형으로 소개하며, 클라이언트 종류마다 별도의 API 게이트웨이를 정의하는 것이라고 설명합니다. 웹 애플리케이션·모바일 애플리케이션·외부 서드파티 애플리케이션 세 종류에 각각 게이트웨이를 두는 예시도 같은 절에 있습니다. 이 페이지가 '두 자료가 서로 다른 각도에서 설명한다'고 적은 근거가 이 대비입니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "확인하지 못한 내용에 대한 메모",
      author: "이 페이지 작성자 주",
      url: "https://samnewman.io/patterns/architectural/bff/",
      helpsWith:
        "두 가지를 밝혀 둡니다. ① 이 페이지가 쓰는 OMS 예시(관리자 웹·판매자 모바일·파트너 연동)와 코드는 위 자료들을 바탕으로 교육용으로 구성한 것이며, 원문에 나오는 예제가 아닙니다. ② 코드 예제는 설명을 위해 단순화했습니다. 타임아웃, 서킷 브레이커, 인증, 캐싱, 서비스 디스커버리가 빠져 있고, 이 상태로 운영 환경에 두면 한 서비스가 느려질 때 BFF 전체가 멈출 수 있습니다. 운영에서 필요한 것은 각 코드 블록의 '실제 서비스라면' 항목에 따로 적었습니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
  ],
};
