import type { Architecture } from "../types";

export const apiGateway: Architecture = {
  slug: "api-gateway",
  title: "API 게이트웨이",
  englishTitle: "API Gateway",
  domain: "backend",
  category: "boundary",
  difficulty: "core",
  concern: "deployment",
  readingMinutes: 14,

  oneLiner:
    "클라이언트가 내부 서비스들을 하나하나 직접 부르는 대신, 모든 요청이 지나가는 단일 진입점을 앞에 두고 거기서 라우팅·공통 처리·응답 합치기를 맡는 방식입니다.",
  solves:
    "서비스가 여럿으로 나뉘면서 클라이언트가 주소를 전부 알아야 하고, 인증·로깅 같은 공통 처리가 모든 서비스에 복사되고, 화면 하나를 그리려 호출을 여러 번 해야 하는 상황을 다룹니다.",
  coreIdea:
    "microservices.io의 해법은 한 문장입니다 — \"Implement an API gateway that is the single entry point for all clients.\" 게이트웨이는 요청을 두 가지 방식 중 하나로 처리합니다. 어떤 요청은 그냥 알맞은 서비스로 프록시하거나 라우팅하고, 다른 요청은 여러 서비스로 펼쳐 보내(fanning out) 처리합니다. 중요한 것은 이것이 '서버를 하나 더 두는 일'이 아니라 '클라이언트가 알아야 할 것을 하나로 줄이는 일'이라는 점입니다.",
  classificationNote:
    "시스템 경계에 놓이는 구성 요소이자 배포 단위입니다. 애플리케이션 내부 구조를 정하지 않고, 뒤쪽이 마이크로서비스여야 한다고 요구하지도 않습니다. 다만 뒤쪽 서비스가 하나뿐이면 할 일이 거의 없습니다.",
  combinesWith: [
    {
      slug: "bff",
      note: "microservices.io는 BFF를 이 패턴의 변형으로 소개합니다. 게이트웨이가 공통 관심사를, BFF가 경험별 조립을 맡도록 나누기도 합니다.",
    },
    {
      slug: "microservices",
      note: "서비스가 늘고 주소가 자주 바뀔 때 게이트웨이가 그 변화를 클라이언트에게서 가립니다.",
    },
    {
      slug: "request-response",
      note: "클라이언트-게이트웨이, 게이트웨이-서비스 모두 요청·응답입니다. 타임아웃과 부분 실패 처리가 그대로 적용됩니다.",
    },
    {
      slug: "monolith",
      note: "모놀리스를 조금씩 떼어 낼 때, 게이트웨이가 경로별로 옛 시스템과 새 서비스를 나눠 보내는 자리가 됩니다.",
    },
  ],

  why: {
    scenario:
      "OMS를 주문·상품·재고·배송 서비스로 나눴습니다. 그랬더니 프론트엔드 코드에 서비스 주소가 네 개 들어갔습니다. 재고 서비스를 두 대로 늘렸더니 어느 쪽을 부를지 클라이언트가 알아야 했고, 배송 서비스를 쪼개 '배송'과 '반품'으로 나눴더니 앱을 새로 배포해야 했습니다. 인증 토큰 검증 코드는 네 서비스에 복사되어 있고, 토큰 만료 정책을 바꿀 때 네 곳을 동시에 배포해야 했습니다. 그리고 레거시 재고 시스템은 아직 SOAP이라 프론트엔드가 그것만 다르게 다룹니다.",
    badCode: {
      lang: "javascript",
      caption: "클라이언트가 내부 구조를 전부 알게 되면 이렇게 됩니다.",
      code: `// 프론트엔드 코드
const ORDER_API    = 'https://order-svc-3.internal.oms:8081';
const PRODUCT_API  = 'https://product-svc.internal.oms:8082';
const INVENTORY_1  = 'https://inv-1.internal.oms:8083';   // 두 대로 늘렸다
const INVENTORY_2  = 'https://inv-2.internal.oms:8084';
const SHIPPING_API = 'https://shipping-svc.internal.oms:8085';
// 배송이 '배송'과 '반품'으로 쪼개지면 여기에 주소가 하나 더 생기고
// 앱을 새로 배포해야 한다

async function loadOrderPage(orderId) {
  const token = getToken();
  const h = { Authorization: \`Bearer \${token}\` };

  // 화면 하나에 왕복 네 번
  const order    = await fetch(\`\${ORDER_API}/orders/\${orderId}\`,   { headers: h });
  const product  = await fetch(\`\${PRODUCT_API}/products/...\`,      { headers: h });
  const stock    = await fetch(\`\${pickInventory()}/stock/...\`,     { headers: h });
  // 레거시 재고만 SOAP이라 여기만 다르게 처리한다
  const legacy   = await postSoapEnvelope(LEGACY_INVENTORY_WSDL, buildEnvelope(orderId));
  ...
}`,
    },
    painPoints: [
      {
        title: "클라이언트가 내부 구조를 알게 됩니다",
        detail:
          "microservices.io는 서비스 인스턴스의 수와 위치가 동적으로 바뀐다는 점, 그리고 서비스로의 분할이 시간이 지나며 달라질 수 있고 클라이언트에게는 가려져야 한다는 점을 이 패턴이 다루는 힘으로 듭니다. 지금은 그 변화가 그대로 클라이언트 코드에 드러납니다.",
      },
      {
        title: "클라이언트를 고쳐야 서비스를 바꿀 수 있습니다",
        detail:
          "Microsoft Learn의 게이트웨이 라우팅 문서는 서비스가 추가되거나 제거될 때 클라이언트를 갱신해야 하고, API가 바뀌면 클라이언트도 갱신해야 한다고 설명합니다. 모바일 앱은 사용자가 업데이트해야 바뀌므로, 이 결합의 비용이 특히 큽니다.",
      },
      {
        title: "화면 하나에 왕복이 여러 번입니다",
        detail:
          "Microsoft Learn의 게이트웨이 집계 문서는 클라이언트와 백엔드 사이의 이런 수다스러움(chattiness)이 애플리케이션의 성능과 확장성에 나쁜 영향을 줄 수 있다고 적고, 지연이 큰 셀룰러 네트워크에서 개별 요청을 이렇게 보내는 것은 비효율적이며 연결 손실이나 불완전한 응답을 일으킬 수 있다고 설명합니다.",
      },
      {
        title: "공통 처리가 모든 서비스에 복사됩니다",
        detail:
          "Microsoft Learn의 게이트웨이 오프로딩 문서는 여러 서비스에 공통으로 쓰이는 기능이 각각 설정·관리·유지보수를 필요로 하고, 공유 기능을 고치면 그것을 쓰는 모든 서비스에 배포해야 한다고 지적합니다. 인증이나 로깅, 스로틀링을 배포 수가 많은 환경에서 일관되게 구현하고 관리하기 어렵다는 설명도 같은 문서에 있습니다.",
      },
      {
        title: "내부 프로토콜이 밖으로 새어 나옵니다",
        detail:
          "microservices.io는 서비스들이 다양한 프로토콜을 쓸 수 있고 그중 일부는 웹 친화적이지 않을 수 있다고 적습니다. 레거시 SOAP 호출을 프론트엔드가 직접 다루는 지금이 그 상태입니다.",
      },
    ],
    resolution:
      "모든 클라이언트가 거치는 단일 진입점을 앞에 둡니다. 클라이언트는 그 주소 하나만 알고, 뒤에 서비스가 몇 개인지·어디 있는지·어떤 프로토콜을 쓰는지 모릅니다. 게이트웨이는 경로에 따라 요청을 알맞은 서비스로 보내고, 어떤 요청은 여러 서비스로 펼쳐 보낸 뒤 결과를 합쳐 돌려줍니다. 인증이나 TLS 종료, 스로틀링 같은 공통 관심사는 여기서 한 번만 처리합니다. 그 대신 새로운 비용이 생깁니다 — 운영할 구성 요소가 하나 늘고, 모든 요청이 이 한 곳을 지나며, 이 한 곳이 뚫리면 뒤쪽 전부가 노출됩니다.",
  },

  components: [
    {
      name: "단일 진입점 (게이트웨이)",
      role:
        "모든 클라이언트 요청을 받습니다. microservices.io의 표현대로 \"the single entry point for all clients\"입니다.",
      notResponsibleFor: [
        "업무 규칙의 결정 — Microsoft Learn은 \"Never offload business logic to the gateway.\"라고 명시합니다",
        "데이터의 소유",
      ],
      connects: "뒤쪽 서비스 여럿을 호출합니다.",
      inOms: "oms-gateway.",
    },
    {
      name: "라우팅",
      role:
        "요청을 알맞은 서비스로 보냅니다. Microsoft Learn은 이것이 레벨 7 라우팅이며 IP, 포트, 헤더, URL을 기준으로 할 수 있다고 설명합니다.",
      notResponsibleFor: ["응답 내용의 가공"],
      connects: "경로 설정이 곧 내부 구조에 대한 지식입니다.",
      inOms: "/orders → 주문 서비스, /products → 상품 서비스.",
    },
    {
      name: "공통 관심사 처리 (오프로딩)",
      role:
        "Microsoft Learn의 표현으로는 게이트웨이가 클라이언트 쪽 인증서 관리, 인증, TLS 종료, 모니터링, 프로토콜 변환, 스로틀링 같은 횡단 관심사를 백엔드 서비스 대신 처리합니다.",
      notResponsibleFor: [
        "서비스별 고유 로직 — 넣는 순간 게이트웨이와 서비스가 함께 배포되어야 합니다",
      ],
      connects: "모든 경로에 공통으로 적용됩니다.",
      inOms: "토큰 검증, 접근 로그, 호출량 제한.",
    },
    {
      name: "응답 합치기 (집계)",
      role:
        "microservices.io의 표현대로 어떤 요청은 여러 서비스로 펼쳐 보내 처리합니다. Microsoft Learn은 게이트웨이가 요청을 각 백엔드로 보내고 결과를 모아 클라이언트에 돌려준다고 설명합니다.",
      notResponsibleFor: ["오래 걸리는 오케스트레이션 — 별도 서비스로 빼라고 권합니다"],
      connects: "여러 서비스 호출의 결과를 하나의 응답으로 만듭니다.",
      inOms: "주문 상세 화면용 요약 응답.",
    },
    {
      name: "뒤쪽 서비스",
      role:
        "업무 기능을 가집니다. 게이트웨이를 거쳐서만 접근되도록 막는 것이 전제입니다.",
      notResponsibleFor: ["클라이언트 종류 판단"],
      connects: "게이트웨이가 호출합니다.",
      inOms: "주문·상품·배송 서비스, 레거시 재고 시스템.",
    },
  ],

  diagram: {
    cols: 3,
    rows: 4,
    nodes: [
      {
        id: "clients",
        label: "모든 클라이언트",
        sublabel: "주소 하나만 안다",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "웹·모바일·파트너가 모두 같은 진입점을 씁니다. 뒤에 서비스가 몇 개인지, 어디 있는지, 몇 대로 늘었는지 모릅니다.",
      },
      {
        id: "edge",
        label: "공통 관심사",
        sublabel: "인증 · TLS · 스로틀링 · 모니터링",
        kind: "core",
        col: 1,
        row: 0,
        detail:
          "Microsoft Learn이 오프로딩 대상으로 드는 것들입니다 — 클라이언트 쪽 인증서 관리, 인증, TLS 종료, 모니터링, 프로토콜 변환, 스로틀링. 각 서비스에 복사하지 않고 여기서 한 번만 합니다.",
      },
      {
        id: "route",
        label: "라우팅",
        sublabel: "경로 → 서비스",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "레벨 7 라우팅입니다. IP·포트·헤더·URL로 판단합니다. 서비스가 합쳐지거나 쪼개지거나 교체돼도 라우팅만 바뀌고 클라이언트는 그대로입니다.",
      },
      {
        id: "agg",
        label: "응답 합치기",
        sublabel: "여러 서비스 → 한 응답",
        kind: "core",
        col: 1,
        row: 2,
        detail:
          "요청 하나를 여러 서비스로 펼쳐 보내고 결과를 모읍니다. Microsoft Learn은 집계를 게이트웨이에 직접 넣는 대신 게이트웨이 뒤에 집계 서비스를 두는 것도 고려하라고 권합니다 — 집계는 자원 요구가 달라서 라우팅·오프로딩 기능에 영향을 줄 수 있기 때문입니다.",
      },
      {
        id: "order",
        label: "주문 서비스",
        kind: "domain",
        col: 2,
        row: 0,
        detail:
          "단순 라우팅 대상입니다. 요청이 그대로 전달됩니다.",
      },
      {
        id: "product",
        label: "상품 서비스",
        kind: "domain",
        col: 2,
        row: 1,
        detail: "집계 호출에 참여합니다. 느려지면 부분 응답의 대상이 됩니다.",
      },
      {
        id: "shipping",
        label: "배송 서비스",
        kind: "domain",
        col: 2,
        row: 2,
        detail:
          "'배송'과 '반품'으로 쪼개져도 클라이언트는 모릅니다. 게이트웨이의 경로 설정만 바뀝니다.",
      },
      {
        id: "legacy",
        label: "레거시 재고 시스템",
        sublabel: "SOAP",
        kind: "external",
        col: 2,
        row: 3,
        detail:
          "웹 친화적이지 않은 프로토콜입니다. 게이트웨이가 변환해 주면 클라이언트는 REST만 다루면 됩니다.",
      },
      {
        id: "bypass",
        label: "우회 호출",
        sublabel: "막아야 한다",
        kind: "external",
        col: 0,
        row: 3,
        detail:
          "내부망에서 서비스를 직접 부르는 배치 스크립트 같은 것입니다. Microsoft Learn은 백엔드 서비스가 의도된 게이트웨이 경로로 온 요청만 받도록 설정하라고 경고합니다 — 그러지 않으면 클라이언트가 백엔드에 직접 붙어 게이트웨이의 인증·스로틀링·요청 검사·로깅을 모두 건너뛸 수 있습니다.",
      },
    ],
    groups: [
      {
        label: "게이트웨이가 맡는 일",
        fromCol: 1,
        toCol: 1,
        fromRow: 0,
        toRow: 2,
        tone: "core",
      },
      {
        label: "내부 — 밖에서 직접 보이면 안 됨",
        fromCol: 2,
        toCol: 2,
        fromRow: 0,
        toRow: 3,
        tone: "domain",
      },
    ],
    runtimeEdges: [
      { from: "clients", to: "edge", kind: "runtime", label: "① 인증·검증" },
      { from: "edge", to: "route", kind: "runtime", label: "② 통과" },
      { from: "route", to: "order", kind: "runtime", label: "단순 전달" },
      { from: "route", to: "agg", kind: "runtime", label: "③ 합치기 필요" },
      { from: "agg", to: "product", kind: "runtime" },
      { from: "agg", to: "shipping", kind: "runtime" },
      { from: "agg", to: "legacy", kind: "runtime", label: "프로토콜 변환" },
      { from: "bypass", to: "legacy", kind: "runtime", label: "우회 — 차단 대상" },
    ],
    dependencyEdges: [
      { from: "clients", to: "route", kind: "dependency", label: "진입점 하나" },
      { from: "route", to: "order", kind: "dependency", label: "경로 설정" },
      { from: "route", to: "shipping", kind: "dependency" },
      { from: "agg", to: "product", kind: "dependency" },
      { from: "agg", to: "shipping", kind: "dependency" },
      { from: "agg", to: "legacy", kind: "dependency" },
    ],
    runtimeNote:
      "요청은 먼저 공통 처리를 지납니다. 여기서 막히면 뒤쪽 서비스는 그 요청을 아예 보지 못하고, 그래서 각 서비스가 같은 검증을 반복할 필요가 없습니다. 그다음 라우팅이 경로를 보고 어디로 보낼지 정합니다. 단순 전달인 경우가 대부분이고, 화면 하나에 여러 서비스가 필요한 경우만 합치기로 갑니다. 아래쪽의 우회 호출을 보세요 — 게이트웨이를 거치지 않으면 인증도 스로틀링도 로그도 전부 건너뜁니다. 게이트웨이를 둔 효과는 '모든 요청이 반드시 여기를 지난다'가 사실일 때만 생기고, 그것은 코드가 아니라 네트워크 설정으로 보장해야 합니다.",
    dependencyNote:
      "의존 방향이 핵심입니다. 클라이언트는 게이트웨이 하나만 알고, 게이트웨이가 뒤쪽 서비스들을 압니다. 그래서 서비스가 합쳐지거나 쪼개지거나 교체돼도 라우팅 설정만 바뀌고 클라이언트는 그대로입니다. 반대로 이 말은 게이트웨이의 경로 설정이 곧 '내부 구조에 대한 지식'이라는 뜻이기도 합니다. 그 지식이 한 곳에 모여 있는 것이 이 패턴의 이득이자 위험입니다 — 설정이 복잡해질수록 그곳을 고치지 않고는 아무 서비스도 바꿀 수 없게 되고, Microsoft Learn은 게이트웨이 계층을 내부 서비스와 묶으면 백엔드 갱신이 게이트웨이 재배포를 강제해 배포 독립성이 줄어든다고 경고합니다.",
    altText:
      "왼쪽에 모든 클라이언트가 있고 가운데 게이트웨이가 공통 관심사 처리, 라우팅, 응답 합치기 세 역할로 나뉘어 있습니다. 오른쪽에 주문·상품·배송 서비스와 레거시 SOAP 재고 시스템이 있습니다. 왼쪽 아래에는 게이트웨이를 거치지 않는 우회 호출이 있고, 이것은 차단 대상으로 표시되어 있습니다.",
  },

  flow: [
    {
      id: "ag1",
      title: "클라이언트가 게이트웨이에 요청",
      actor: "웹/모바일",
      what: "주문 상세 화면에 필요한 데이터를 한 번에 요청합니다.",
      data: "GET https://api.oms.example/order-page/1001",
      codeLocation: "gateway/routes",
      failure:
        "클라이언트가 내부 주소를 알고 있으면 게이트웨이를 둔 의미가 없습니다. 프론트엔드 코드에서 내부 호스트명이 검색된다면 그 경로는 아직 게이트웨이를 거치지 않는 것입니다.",
      highlight: "clients",
    },
    {
      id: "ag2",
      title: "공통 처리에서 토큰을 검증",
      actor: "게이트웨이",
      what: "TLS를 종료하고 토큰을 확인한 뒤, 사용자 정보를 뒤쪽에 전달합니다.",
      data: "Authorization 헤더 → 검증된 사용자 정보.",
      codeLocation: "gateway/filters/auth",
      failure:
        "여기가 뚫리면 뒤쪽 전부가 노출됩니다. Microsoft Learn은 게이트웨이가 인증·TLS 종료·요청 검사 같은 보안 기능을 한곳에 모으기 때문에 가치가 높은 표적이며, 게이트웨이가 침해되면 하위 서비스 전체가 노출될 수 있다고 경고합니다. 그리고 뒤쪽 서비스는 전달된 헤더를 그대로 믿으면 안 됩니다 — 같은 문서는 검증되지 않은 전달 헤더를 신원의 증거로 취급하지 말라고 적습니다.",
      highlight: "edge",
    },
    {
      id: "ag3",
      title: "경로를 보고 어디로 보낼지 결정",
      actor: "게이트웨이",
      what: "/order-page는 합치기가 필요한 경로입니다.",
      data: "라우팅 규칙 조회.",
      codeLocation: "gateway/application.yml",
      failure:
        "라우팅 규칙에 서비스별 고유 로직이 섞이기 시작하면, Microsoft Learn이 경고한 상태가 됩니다 — 게이트웨이가 서비스별 로직이나 라우팅 규칙을 담아 백엔드 변경이 게이트웨이 설정 변경과 강하게 묶이면, 백엔드를 고칠 때마다 게이트웨이를 다시 배포해야 합니다.",
      highlight: "route",
    },
    {
      id: "ag4",
      title: "여러 서비스를 동시에 호출",
      actor: "게이트웨이",
      what: "주문·상품·배송을 한꺼번에 부릅니다.",
      data: "3개 호출 병렬 실행.",
      codeLocation: "gateway/aggregate/orderPage",
      failure:
        "순서대로 기다리면 응답 시간이 합산됩니다. Microsoft Learn은 백엔드의 지연이 애플리케이션 성능 문제로 번지지 않도록 비동기 입출력을 쓰라고 권합니다. 그리고 호출마다 상관관계 ID로 분산 추적을 구현하라고도 적는데, 이것이 없으면 '어느 서비스가 느린지'를 알 방법이 없습니다.",
      highlight: "agg",
    },
    {
      id: "ag5",
      title: "한 서비스가 늦으면 부분 응답",
      actor: "게이트웨이",
      what: "상품 서비스가 타임아웃되어 상품명 없이 돌려줍니다.",
      data: "부분 응답.",
      codeLocation: "gateway/aggregate/orderPage",
      failure:
        "Microsoft Learn은 하나 이상의 서비스 호출이 너무 오래 걸리면 타임아웃하고 부분 데이터 집합을 돌려주는 것이 허용될 수 있으며, 애플리케이션이 이 상황을 어떻게 다룰지 고려하라고 적습니다. 같은 문서는 벌크헤드·서킷 브레이킹·재시도·타임아웃 같은 기법으로 탄력적인 설계를 구현하라고 권합니다. 주의할 점은 '무엇이 빠져도 되는가'는 업무 판단이라는 것입니다 — 주문 금액이 빠진 응답을 성공으로 돌려주면 안 됩니다.",
      highlight: "product",
    },
    {
      id: "ag6",
      title: "레거시 시스템은 변환해서 호출",
      actor: "게이트웨이",
      what: "SOAP 요청을 만들어 보내고 응답을 JSON으로 바꿉니다.",
      data: "프로토콜 변환.",
      codeLocation: "gateway/adapters/legacyInventory",
      failure:
        "변환 코드가 복잡해지면 게이트웨이가 또 하나의 애플리케이션이 됩니다. Microsoft Learn은 집계가 복잡해질 경우 게이트웨이 안에 넣는 대신 게이트웨이 뒤에 별도 서비스를 두라고 권합니다 — 사용자 정의 도메인 로직이나 복잡한 변환, 더 긴 오케스트레이션이 필요하면 게이트웨이 뒤의 전용 서비스에 두라는 것입니다.",
      highlight: "legacy",
    },
    {
      id: "ag7",
      title: "한 응답으로 돌려줌",
      actor: "게이트웨이",
      what: "합쳐진 결과를 클라이언트에 보냅니다.",
      data: "단일 응답.",
      codeLocation: "gateway/aggregate/orderPage",
      failure:
        "클라이언트 입장에서는 왕복이 한 번으로 줄었지만, 구간이 하나 늘었습니다. Microsoft Learn은 게이트웨이가 모든 요청에 네트워크 홉을 하나 더하고, TLS 종료·인증·요청 검사처럼 게이트웨이가 수행하는 기능마다 요청 경로에 처리 시간이 붙는다고 적습니다. microservices.io도 추가 홉으로 인한 응답 시간 증가를 단점으로 들면서, 다만 대부분의 애플리케이션에서 추가 왕복의 비용은 미미하다고 덧붙입니다.",
      highlight: "clients",
    },
  ],

  directory: {
    tree: [
      { path: "gateway/", depth: 0, kind: "dir", note: "독립 배포 단위" },
      { path: "application.yml", depth: 1, kind: "file", note: "라우팅 규칙" },
      { path: "filters/", depth: 1, kind: "dir", note: "모든 경로 공통" },
      { path: "AuthFilter.java", depth: 2, kind: "file" },
      { path: "RateLimitFilter.java", depth: 2, kind: "file" },
      { path: "aggregate/", depth: 1, kind: "dir", note: "여러 서비스 합치기" },
      { path: "OrderPageHandler.java", depth: 2, kind: "file" },
      { path: "adapters/", depth: 1, kind: "dir", note: "프로토콜 변환" },
      { path: "LegacyInventoryAdapter.java", depth: 2, kind: "file" },
      { path: "services/", depth: 0, kind: "dir", note: "게이트웨이를 통해서만 접근" },
      { path: "order-service/", depth: 1, kind: "dir" },
      { path: "product-service/", depth: 1, kind: "dir" },
      { path: "shipping-service/", depth: 1, kind: "dir" },
    ],
    rationale: [
      {
        title: "라우팅이 설정 파일인 이유",
        detail:
          "경로가 바뀔 때 코드를 고치지 않고 설정만 바꾸기 위해서입니다. Microsoft Learn은 새 버전을 기존 버전과 나란히 배포하고 게이트웨이에서 어느 버전을 보여 줄지 제어할 수 있으며, 문제가 발견되면 클라이언트에 영향을 주지 않고 게이트웨이 설정 변경만으로 빠르게 되돌릴 수 있다고 설명합니다.",
      },
      {
        title: "filters가 모든 경로에 적용되는 이유",
        detail:
          "오프로딩의 핵심은 '한 번만 구현한다'입니다. 경로별로 따로 붙이기 시작하면 결국 서비스마다 복사하던 상태로 되돌아갑니다. Microsoft Learn은 여러 서비스나 경로가 공유하는 기능을, 중앙화가 중복 구현과 관리를 줄여 줄 때 오프로드하라고 적습니다.",
      },
      {
        title: "aggregate가 별도 폴더인 이유",
        detail:
          "집계는 라우팅과 성격이 다릅니다. Microsoft Learn은 집계를 게이트웨이에 직접 만드는 대신 게이트웨이 뒤에 집계 서비스를 두는 것을 고려하라고 권하면서, 요청 집계가 게이트웨이의 다른 서비스들과 자원 요구가 다를 가능성이 높고 게이트웨이의 라우팅·오프로딩 기능에 영향을 줄 수 있다고 설명합니다. 폴더를 따로 두는 것은 나중에 떼어 내기 쉽게 하는 준비이기도 합니다.",
      },
      {
        title: "services가 밖에서 안 보이는 이유",
        detail:
          "Microsoft Learn은 게이트웨이가 그 앞에 서 있는 서비스들의 공개 엔드포인트가 되므로, 백엔드 서비스로의 공개 네트워크 접근을 제한해 게이트웨이나 사설 가상 네트워크를 통해서만 접근 가능하게 하는 것을 고려하라고 적습니다. 이것이 보장되지 않으면 게이트웨이의 모든 처리를 건너뛸 수 있습니다.",
      },
    ],
    alternatives:
      "세 가지 갈림길이 있습니다. ① 게이트웨이 하나 대 BFF 여럿. microservices.io는 BFF를 이 패턴의 변형으로 소개하며, 클라이언트 종류마다 별도의 API 게이트웨이를 정의하는 것이라고 설명합니다. 클라이언트별 응답 차이가 크면 BFF로 나누고, 차이가 작고 공통 관심사가 주 목적이면 게이트웨이 하나가 단순합니다. 둘을 함께 쓰기도 합니다. ② 집계를 게이트웨이 안에 둘지 뒤에 둘지. 위에 적은 대로 Microsoft Learn은 뒤에 두는 쪽을 고려하라고 권합니다. ③ 직접 만들지, 기성품을 쓸지. microservices.io는 구현 방법을 이 패턴의 과제로 들며, 높은 부하를 감당하도록 확장해야 한다면 이벤트 기반·리액티브 접근이 최선이고 JVM에서는 Netty나 Spring Reactor 같은 NIO 기반 라이브러리가, 또 다른 선택지로 NodeJS가 말이 된다고 적습니다. 같은 문서는 FTGO 예제의 API 게이트웨이가 Spring Cloud Gateway로 구현되어 있다고 밝힙니다. 직접 만들면 통제가 쉽지만 가용성과 확장을 스스로 책임져야 합니다.",
    caveat:
      "폴더 구조로는 확인되지 않는 네 가지를 보세요. ① 뒤쪽 서비스가 게이트웨이를 거치지 않고도 접근되는가 — 된다면 게이트웨이의 모든 처리가 선택사항이 됩니다. ② 게이트웨이가 업무 규칙을 담고 있지 않은가 — Microsoft Learn은 \"Never offload business logic to the gateway.\"라고 명시합니다. ③ 게이트웨이가 죽었을 때 전체가 멈추는가 — Microsoft Learn은 게이트웨이가 단일 장애점을 만들 수 있으니 가용성 요구를 충족하도록 설계하라고 적고, 게이트웨이에 부하 테스트를 수행해 서비스로 연쇄 장애가 번지지 않게 하라고 권합니다. ④ 게이트웨이 설정을 바꾸는 속도가 서비스 팀의 속도를 따라가는가 — 같은 문서는 공유 게이트웨이로 관심사를 중앙화하면 변경 관리 병목이 생기고, 게이트웨이 팀의 릴리스 주기가 서비스 팀보다 느리면 인증서·인증 정책·네트워크 규칙의 갱신이 지연될 수 있다고 적습니다.",
  },

  code: {
    intro:
      "세 가지를 봅니다. ① 라우팅은 설정이고 코드가 아니라는 점. ② 공통 관심사는 모든 경로에 한 번만 적용된다는 점. ③ 집계에서 무엇이 필수이고 무엇이 빠져도 되는지를 명시적으로 나눈다는 점. 그리고 게이트웨이를 우회할 수 없게 막는 쪽 코드도 함께 봅니다 — 그것이 없으면 나머지가 전부 선택사항이 되기 때문입니다.",

    howToRun:
      "뒤쪽 서비스를 메모리 가짜 구현으로 두고 게이트웨이만 띄우면, 경로별 라우팅과 집계 응답을 바로 확인할 수 있습니다. 상품 서비스만 일부러 느리게 만들어 보면 부분 응답이 어떻게 나가는지 볼 수 있습니다.",
    omitted: [
      "TLS 설정과 인증서 관리 — 실제로는 게이트웨이의 큰 운영 부담입니다",
      "서비스 디스커버리 — 예제는 주소를 설정으로 받습니다",
      "서킷 브레이커 설정값과 벌크헤드",
      "게이트웨이 자체의 다중화와 무중단 배포",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상 (Spring Cloud Gateway 계열 설정 예시)",
        files: [
      {
        path: "gateway/application.yml + gateway/AuthFilter.java",
        lang: "text",
        does:
          "경로별 라우팅 규칙과, 모든 경로에 공통으로 적용되는 인증 필터입니다.",
        connects:
          "설정이 요청을 뒤쪽 서비스로 보내고, 필터가 그 앞에서 모든 요청을 거릅니다.",
        principle:
          "라우팅이 코드가 아니라 설정인 점을 보세요. 배송 서비스를 '배송'과 '반품'으로 쪼개면 이 파일에 경로를 하나 추가하는 것으로 끝나고, 클라이언트는 아무것도 모릅니다. 버전 전환도 같은 방식입니다 — 새 버전을 나란히 띄우고 경로 비중을 설정으로 조절하다, 문제가 생기면 설정만 되돌립니다. 필터 쪽에서는 두 가지가 중요합니다. ① 검증한 사용자 정보를 헤더로 넘기되, 클라이언트가 보낸 같은 이름의 헤더를 먼저 지웁니다 — 지우지 않으면 누구나 그 헤더를 위조해 보낼 수 있습니다. ② 그래도 뒤쪽 서비스는 이 헤더를 무조건 믿으면 안 됩니다. Microsoft Learn은 검증되지 않은 전달 헤더를 신원의 증거로 취급하지 말고, 게이트웨이는 백엔드에 별도로 인증하라고 적습니다.",
        production:
          "토큰 검증 결과를 캐시하지 않으면 모든 요청이 인증 서버를 때립니다. 반대로 캐시하면 토큰 폐기가 즉시 반영되지 않습니다 — 캐시 수명이 곧 '폐기된 토큰이 살아 있는 시간'입니다. 그리고 이 필터가 느려지면 모든 경로가 느려집니다. 게이트웨이의 공통 처리는 장애 반경이 전체라는 점을 염두에 두어야 합니다.",
        highlightLines: [5, 6, 7, 8, 9, 10, 11, 12, 13],
        highlightNote:
          "경로 표입니다. 배송이 배송과 반품으로 쪼개져도 여기에 줄이 하나 늘 뿐, 클라이언트가 부르는 주소는 그대로입니다.",
        code: `# gateway/application.yml — 라우팅은 코드가 아니라 설정이다
spring:
  cloud:
    gateway:
      routes:
        # 단순 전달 — 요청을 그대로 넘긴다
        - id: orders
          uri: http://order-service:8081
          predicates:
            - Path=/orders/**

        # 배송이 '배송'과 '반품'으로 쪼개져도
        # 여기에 경로가 하나 늘 뿐, 클라이언트는 모른다
        - id: shipping
          uri: http://shipping-service:8085
          predicates:
            - Path=/shipping/**
        - id: returns
          uri: http://returns-service:8086
          predicates:
            - Path=/returns/**

        # 합치기가 필요한 경로는 게이트웨이 내부 핸들러로 보낸다
        - id: order-page
          uri: forward:/internal/aggregate/order-page
          predicates:
            - Path=/order-page/**

// ── gateway/AuthFilter.java ───────────────────────────────

package com.example.oms.gateway.filters;

@Component
public class AuthFilter implements GlobalFilter, Ordered {
    private final TokenVerifier verifier;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String token = bearerToken(exchange.getRequest());

        return verifier.verify(token)
            .flatMap(user -> {
                ServerHttpRequest forwarded = exchange.getRequest().mutate()
                        // 클라이언트가 보낸 같은 이름의 헤더를 먼저 지운다.
                        // 지우지 않으면 누구나 이 헤더를 위조해 보낼 수 있다.
                        .headers(h -> h.remove("X-Verified-User"))
                        .header("X-Verified-User", user.id())
                        .build();
                return chain.filter(exchange.mutate().request(forwarded).build());
            })
            .switchIfEmpty(Mono.defer(() -> {
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                return exchange.getResponse().setComplete();
            }));
        // 뒤쪽 서비스는 이 헤더를 무조건 믿으면 안 된다.
        // 게이트웨이는 백엔드에 별도로 자신을 인증해야 한다.
    }

    @Override public int getOrder() { return -100; }   // 라우팅보다 먼저
}`,
      },
      {
        path: "gateway/aggregate/OrderPageHandler.java + services/order-service/GatewayOnlyFilter.java",
        lang: "java",
        does:
          "여러 서비스를 동시에 호출해 한 응답으로 합치고, 뒤쪽 서비스는 게이트웨이를 거친 요청만 받습니다.",
        connects:
          "핸들러가 주문·상품·배송을 호출합니다. 서비스 쪽 필터가 직접 호출을 거부합니다.",
        principle:
          "핸들러에서 가장 중요한 것은 필수와 선택을 나눈 부분입니다. 주문 정보가 없으면 이 화면은 성립하지 않으므로 실패를 그대로 올리고, 상품명과 배송 상태는 타임아웃되면 비운 채 진행합니다. Microsoft Learn은 하나 이상의 호출이 너무 오래 걸리면 타임아웃하고 부분 데이터를 돌려주는 것이 허용될 수 있다고 적지만, 무엇이 빠져도 되는지는 업무 판단입니다 — 금액이 빠진 응답을 성공으로 돌려주면 안 됩니다. 응답에 어떤 부분이 비었는지 표시하는 것도 그래서 중요합니다. 아래 서비스 쪽 필터는 이 페이지 전체를 떠받치는 전제입니다. 이것이 없으면 내부망의 누구든 게이트웨이를 건너뛰고 서비스를 직접 부를 수 있고, 그러면 인증·스로틀링·로깅이 전부 선택사항이 됩니다.",
        production:
          "서비스 쪽 검증을 공유 비밀 헤더로 하는 것은 교육용 단순화입니다. 실제로는 네트워크 수준에서 막고(사설망, 보안 그룹), 서비스 간 인증은 상호 TLS나 워크로드 신원으로 하는 것이 일반적입니다. 헤더 하나로 막는 방식은 그 값이 유출되는 순간 무력해집니다. 그리고 집계 호출에는 상관관계 ID를 실어 보내야 합니다 — 없으면 느린 서비스를 찾을 수 없습니다.",
        highlightLines: [16, 17, 18, 19, 20, 21, 22, 23, 52, 53, 54, 55],
        highlightNote:
          "합치기에서 선택 정보는 실패해도 비우고 넘어가는 부분, 그리고 서비스가 게이트웨이를 거치지 않은 호출을 막는 부분입니다.",
        code: `package com.example.oms.gateway.aggregate;

@Component
public class OrderPageHandler {
    private final OrderClient orders;
    private final ProductClient products;
    private final ShippingClient shipping;

    public Mono<OrderPageResponse> handle(String orderId, String correlationId) {
        // 필수: 이게 없으면 화면이 성립하지 않는다
        Mono<OrderDto> order = orders.find(orderId, correlationId)
                .timeout(Duration.ofSeconds(2));

        // 선택: 늦으면 비운 채 진행한다.
        // "무엇이 빠져도 되는가"는 업무 판단이지 기술 판단이 아니다.
        Mono<String> productName = products.findName(orderId, correlationId)
                .timeout(Duration.ofMillis(500))
                .onErrorReturn("")        // 비움
                .defaultIfEmpty("");

        Mono<ShippingDto> ship = shipping.latest(orderId, correlationId)
                .timeout(Duration.ofMillis(500))
                .onErrorResume(e -> Mono.empty());

        // 동시에 보낸다. 순서대로 기다리면 시간이 합산된다.
        return Mono.zip(order, productName, ship.defaultIfEmpty(ShippingDto.unknown()))
                .map(t -> new OrderPageResponse(
                        t.getT1(),
                        t.getT2().isEmpty() ? null : t.getT2(),
                        t.getT3().isKnown() ? t.getT3() : null,
                        // 어느 부분이 비었는지 응답에 표시한다.
                        // 표시하지 않으면 클라이언트는 "데이터가 없다"로 오해한다.
                        partialFields(t)));
    }
}

// ── services/order-service/GatewayOnlyFilter.java ─────────

package com.example.oms.orderservice;

/**
 * 게이트웨이를 거치지 않은 요청을 거부한다.
 * 이것이 없으면 내부망의 누구든 게이트웨이를 건너뛸 수 있고,
 * 그러면 인증·스로틀링·로깅이 전부 선택사항이 된다.
 */
@Component
public class GatewayOnlyFilter extends OncePerRequestFilter {
    @Value("\${gateway.shared-secret}")
    private String expected;

    @Override
    protected void doFilterInternal(HttpServletRequest req,
                                    HttpServletResponse res,
                                    FilterChain chain) throws IOException, ServletException {
        // 교육용 단순화다. 실제로는 네트워크 수준에서 막고
        // 서비스 간 인증은 상호 TLS나 워크로드 신원으로 한다.
        if (!expected.equals(req.getHeader("X-Gateway-Secret"))) {
            res.setStatus(HttpServletResponse.SC_FORBIDDEN);
            return;
        }
        chain.doFilter(req, res);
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
        path: "gateway/index.js",
        lang: "javascript",
        does:
          "경로 표에 따라 요청을 뒤쪽 서비스로 넘기고, 그 앞에 공통 처리를 둡니다.",
        connects: "경로 표가 라우팅을, 미들웨어가 공통 관심사를 담당합니다.",
        principle:
          "순서가 설계입니다. 인증·스로틀링 미들웨어가 라우팅보다 먼저 등록되어 있고, 그래서 모든 경로가 예외 없이 거칩니다. 경로마다 따로 붙이는 방식이었다면 새 경로를 추가할 때 빠뜨릴 수 있고, 그 순간 그 경로만 인증 없이 열립니다. 경로 표가 데이터인 점도 중요합니다 — 서비스가 쪼개지면 이 배열에 항목이 하나 늘 뿐 핸들러 코드는 그대로입니다. 그리고 프록시할 때 클라이언트가 보낸 `x-verified-user`를 지우고 새로 넣는 점을 보세요. 이것을 빠뜨리면 인증 전체가 무의미해집니다.",
        production:
          "스트리밍 응답, 큰 파일 업로드, 웹소켓은 이 단순한 프록시로 다루기 어렵습니다. 실무에서는 검증된 프록시 라이브러리나 기성 게이트웨이를 쓰는 편이 안전합니다. 그리고 이 게이트웨이가 한 대면 그것이 단일 장애점입니다 — Microsoft Learn은 여러 인스턴스를 띄워 단일 장애점을 피하라고 적고, 인스턴스를 제거하거나 재시작할 때 활성 세션이 끊기지 않도록 연결 드레이닝이나 우아한 종료를 쓰라고 권합니다.",
        highlightLines: [11, 12, 13, 14, 15, 16, 30, 31, 32],
        highlightNote:
          "라우팅보다 먼저 공통 처리를 꽂는 순서입니다. 이 줄들이 아래로 내려가면 인증을 지나친 요청이 서비스에 닿습니다.",
        code: `'use strict';
const express = require('express');

const app = express();

// ── 순서가 설계다 ─────────────────────────────────────────
// 공통 처리가 라우팅보다 먼저 등록된다.
// 그래서 모든 경로가 예외 없이 거친다.
// 경로마다 따로 붙이는 방식이면 새 경로에서 빠뜨릴 수 있고,
// 그 순간 그 경로만 인증 없이 열린다.
app.use(requestId());        // 상관관계 ID — 없으면 추적이 불가능하다
app.use(accessLog());
app.use(rateLimit());        // 스로틀링
app.use(authenticate());     // 토큰 검증

// ── 경로 표는 데이터다 ────────────────────────────────────
// 서비스가 쪼개지면 여기에 항목이 하나 늘 뿐,
// 핸들러 코드는 그대로다.
const ROUTES = [
  { prefix: '/orders',   target: 'http://order-service:8081' },
  { prefix: '/products', target: 'http://product-service:8082' },
  { prefix: '/shipping', target: 'http://shipping-service:8085' },
  { prefix: '/returns',  target: 'http://returns-service:8086' },
];

for (const route of ROUTES) {
  app.use(route.prefix, async (req, res, next) => {
    try {
      const upstream = await fetch(route.target + req.originalUrl, {
        method: req.method,
        headers: {
          ...stripHopHeaders(req.headers),
          // 클라이언트가 보낸 값을 지우고 검증된 값을 새로 넣는다.
          // 빠뜨리면 인증 전체가 무의미해진다.
          'x-verified-user': req.auth.userId,
          'x-gateway-secret': process.env.GATEWAY_SECRET,
          'x-correlation-id': req.id,
        },
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : req,
        signal: AbortSignal.timeout(3000),
      });
      res.status(upstream.status);
      upstream.body.pipe(res);
    } catch (err) {
      next(err);
    }
  });
}

// 합치기가 필요한 경로만 내부 핸들러로 간다
app.use('/order-page', require('./aggregate/orderPage'));

module.exports = app;`,
      },
      {
        path: "gateway/aggregate/orderPage.js",
        lang: "javascript",
        does: "세 서비스를 동시에 호출해 한 응답으로 합칩니다.",
        connects: "서비스 클라이언트를 호출하고 결과를 조립합니다.",
        principle:
          "`Promise.allSettled`를 쓰되 결과를 똑같이 다루지 않는 점을 보세요. 주문 조회가 실패하면 전체를 실패로 돌려주고, 상품과 배송이 실패하면 `null`로 두고 진행합니다. 그리고 `partial` 배열로 무엇이 비었는지 응답에 담습니다 — 이것이 없으면 클라이언트는 '상품이 없는 주문'으로 오해하고, 운영 쪽에서는 상품 서비스가 계속 실패하고 있다는 사실을 아무도 모릅니다. 화면은 멀쩡해 보이는데 데이터가 조용히 비어 있는 상태가 이 패턴의 가장 흔한 함정입니다. 타임아웃을 호출마다 따로 둔 것도 의도적입니다 — 선택 항목에 긴 타임아웃을 주면 필수 데이터가 준비됐는데도 기다리게 됩니다.",
        production:
          "실패가 반복되는 서비스는 일정 시간 호출을 멈춰야 합니다. Microsoft Learn은 벌크헤드·서킷 브레이킹·재시도·타임아웃으로 탄력적인 설계를 구현하라고 권하고, 실패 대비 전략으로 캐시된 데이터를 돌려주는 것을 고려하라고도 적습니다. 그리고 `partial`이 발생할 때마다 지표를 남겨 경보를 걸어야, 조용히 비어 있는 상태를 발견할 수 있습니다.",
        highlightLines: [22, 23, 24, 25, 26, 27, 28, 29],
        highlightNote:
          "일부 실패를 조용히 삼키지 않고 응답과 지표에 남기는 부분입니다.",
        code: `'use strict';
const express = require('express');
const router = express.Router();

router.get('/:orderId', async (req, res, next) => {
  const { orderId } = req.params;
  const cid = req.id;

  // 타임아웃을 호출마다 따로 둔다.
  // 선택 항목에 긴 타임아웃을 주면
  // 필수 데이터가 준비됐는데도 기다리게 된다.
  const [orderR, productR, shippingR] = await Promise.allSettled([
    orderClient.find(orderId, { cid, timeoutMs: 2000 }),
    productClient.findName(orderId, { cid, timeoutMs: 500 }),
    shippingClient.latest(orderId, { cid, timeoutMs: 500 }),
  ]);

  // 결과를 똑같이 다루지 않는다.
  if (orderR.status === 'rejected') {
    return next(orderR.reason);     // 필수 — 화면이 성립하지 않는다
  }

  const partial = [];
  if (productR.status === 'rejected') partial.push('productName');
  if (shippingR.status === 'rejected') partial.push('shipping');
  // 무엇이 비었는지 응답에 담는다.
  // 없으면 클라이언트는 "상품이 없는 주문"으로 오해하고,
  // 운영 쪽은 상품 서비스가 계속 실패하는 걸 아무도 모른다.
  // partial이 발생할 때마다 지표를 남겨 경보를 걸어야 한다.
  if (partial.length > 0) metrics.increment('order_page.partial', { partial });

  res.json({
    order: orderR.value,
    productName: productR.status === 'fulfilled' ? productR.value : null,
    shipping: shippingR.status === 'fulfilled' ? shippingR.value : null,
    partial,
  });
});

module.exports = router;`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "split-service",
      trigger:
        "배송 서비스를 '배송'과 '반품'으로 쪼갭니다. 반품은 별도 팀이 맡습니다.",
      before: "/shipping 아래에 두 기능이 함께 있습니다.",
      impactPoint: "게이트웨이의 라우팅 설정만.",
      touched: [
        {
          path: "gateway/application.yml",
          why: "/returns 경로를 추가합니다.",
        },
      ],
      untouched: [
        {
          path: "웹·모바일·파트너 클라이언트",
          why: "진입점 주소가 그대로입니다. Microsoft Learn의 표현대로, 서비스가 통합되거나 분해되거나 교체돼도 클라이언트를 반드시 갱신할 필요는 없고 라우팅만 바뀝니다.",
        },
      ],
      caveat:
        "이것이 게이트웨이를 두는 가장 실질적인 이유입니다. 게이트웨이가 없었다면 모바일 앱을 새로 배포해야 했고, 사용자가 업데이트할 때까지 옛 주소를 계속 살려 둬야 했습니다. 다만 공짜가 아닙니다 — 그 대신 '내부 구조에 대한 지식'이 게이트웨이 설정에 쌓입니다. 서비스가 스무 개가 되면 이 파일이 시스템 구조도가 되고, 그것을 고치지 않고는 아무것도 바꿀 수 없게 됩니다. Microsoft Learn은 게이트웨이가 서비스별 로직이나 라우팅 규칙을 담아 백엔드 변경이 게이트웨이 설정 변경과 강하게 묶이는 상황을 이 패턴이 맞지 않는 경우로 들며, 그렇게 되면 백엔드 갱신이 게이트웨이 재배포를 강제해 배포 독립성이 줄어든다고 적습니다.",
      condition:
        "게이트웨이 설정을 서비스 팀이 스스로 바꿀 수 있을 것.",
      versus:
        "게이트웨이가 없었다면 모든 클라이언트를 고치고 동시에 배포해야 했습니다.",
    },
    {
      id: "auth-policy",
      trigger:
        "토큰 만료 정책을 바꿔야 합니다. 그리고 특정 파트너의 호출량을 제한해야 합니다.",
      before: "검증 코드가 네 서비스에 복사되어 있었습니다.",
      impactPoint: "게이트웨이의 공통 처리 한 곳.",
      touched: [
        {
          path: "gateway/filters/AuthFilter",
          why: "검증 정책을 바꿉니다.",
        },
        {
          path: "gateway/filters/RateLimitFilter",
          why: "파트너별 제한을 추가합니다.",
        },
      ],
      untouched: [
        {
          path: "services/",
          why: "서비스는 검증된 요청만 받습니다. 다만 '전달된 헤더를 그대로 믿지 않는다'는 원칙은 그대로 지켜야 합니다.",
        },
      ],
      caveat:
        "오프로딩의 이득이 가장 잘 드러나는 변경입니다. Microsoft Learn은 인증·스로틀링·요청 로깅 같은 공유 설정을 각 백엔드 서비스에 구현하는 대신 중앙화해 서비스 개발을 단순화한다고 설명합니다. 그런데 같은 문서가 반대편 위험도 적습니다 — 공유 게이트웨이로 관심사를 중앙화하면 변경 관리 병목이 생기고, 게이트웨이 팀의 릴리스 주기가 서비스 팀보다 느리면 인증서·인증 정책·네트워크 규칙의 갱신이 지연될 수 있습니다. 즉 '한곳에서 바꾼다'는 '그 한곳을 바꿀 수 있는 사람만 바꾼다'와 같은 말입니다. 게이트웨이가 다른 팀 소유이고 배포 주기가 2주라면, 이 변경은 2주 걸립니다. 그리고 보안 측면도 양날입니다 — 같은 문서는 게이트웨이가 횡단 보안 기능을 한곳에 모으므로 가치가 높은 표적이며, 침해되면 하위 서비스 전체가 노출될 수 있다고 경고합니다.",
      condition:
        "모든 요청이 실제로 게이트웨이를 지날 것. 우회 경로가 하나라도 있으면 정책이 보장되지 않습니다.",
      versus:
        "게이트웨이가 없었다면 네 서비스를 각각 고치고 동시에 배포해야 했고, 한 곳이라도 빠지면 정책이 일관되지 않았습니다.",
    },
    {
      id: "gateway-grows",
      trigger:
        "집계 로직이 늘어나 게이트웨이에 '주문 가능 여부 판단'과 '할인 적용' 코드가 들어갔고, 게이트웨이 배포가 잦아졌습니다.",
      before: "게이트웨이가 라우팅과 공통 처리만 했습니다.",
      impactPoint: "게이트웨이의 책임 범위.",
      touched: [
        {
          path: "services/order-service",
          why: "업무 규칙을 서비스로 되돌립니다.",
        },
        {
          path: "aggregation-service (신규 후보)",
          why: "복잡한 집계를 게이트웨이 뒤로 뺍니다.",
        },
      ],
      untouched: [
        {
          path: "gateway/application.yml",
          why: "라우팅은 게이트웨이의 본래 일이라 그대로 둡니다.",
        },
      ],
      caveat:
        "Microsoft Learn은 이 점을 가장 분명하게 적습니다 — \"Never offload business logic to the gateway.\" 업무 규칙이 게이트웨이에 들어가면 세 가지가 동시에 일어납니다. ① 게이트웨이 배포가 잦아져 모든 서비스의 진입점이 자주 흔들립니다. ② 같은 규칙이 게이트웨이와 서비스 양쪽에 존재하게 되어 언젠가 어긋납니다. ③ 게이트웨이가 죽으면 그 규칙도 함께 사라지는데, 그것이 업무상 중요한 판단이라면 치명적입니다. 집계도 마찬가지입니다. 같은 자료는 집계를 게이트웨이에 직접 만드는 대신 게이트웨이 뒤에 집계 서비스를 두는 것을 고려하라고 권하며, 요청 집계가 자원 요구가 달라 게이트웨이의 라우팅·오프로딩 기능에 영향을 줄 수 있다고 설명합니다. 사용자 정의 도메인 로직이나 복잡한 변환, 더 긴 오케스트레이션이 필요하면 게이트웨이 뒤의 전용 서비스에 두라는 서술도 있습니다. 판단 기준은 단순합니다 — '이 코드가 틀리면 업무가 틀리는가'. 그렇다면 게이트웨이에 있으면 안 됩니다.",
      condition:
        "업무 규칙과 전달·조립을 구분할 수 있을 것.",
      versus:
        "게이트웨이가 얇게 유지되면 배포가 드물고 장애 반경도 예측 가능합니다. 두꺼워질수록 '모든 요청이 지나는 곳'이 '자주 바뀌는 곳'이 됩니다.",
    },
  ],

  pros: [
    {
      claim: "클라이언트가 내부 구조를 몰라도 됩니다",
      because:
        "microservices.io는 이 패턴이 클라이언트를 애플리케이션이 마이크로서비스로 어떻게 나뉘어 있는지로부터, 그리고 서비스 인스턴스의 위치를 알아내는 문제로부터 차단한다고 적습니다. 서비스를 쪼개거나 합쳐도 클라이언트 배포가 필요 없고, 모바일 앱처럼 되돌리기 어려운 쪽에서 이 이득이 큽니다.",
      unless:
        "그 지식이 게이트웨이 설정으로 옮겨 갈 뿐 사라지지는 않습니다. 설정이 복잡해지면 그곳이 새로운 병목이 됩니다.",
    },
    {
      claim: "공통 처리를 한 번만 구현합니다",
      because:
        "Microsoft Learn은 게이트웨이가 클라이언트 쪽 인증서 관리, 인증, TLS 종료, 모니터링, 프로토콜 변환, 스로틀링을 백엔드 대신 처리한다고 설명하며, 각 서비스에 구현하는 대신 중앙화해 개발을 단순화한다고 적습니다. 정책을 바꿀 때 한 곳만 배포하면 됩니다.",
      unless:
        "게이트웨이 팀의 릴리스 주기가 느리면 그 '한 곳'이 변경 관리 병목이 됩니다.",
    },
    {
      claim: "클라이언트의 왕복 횟수가 줄어듭니다",
      because:
        "microservices.io는 요청·왕복 수를 줄인다는 점을 이점으로 들며, 게이트웨이가 클라이언트로 하여금 한 번의 왕복으로 여러 서비스에서 데이터를 가져오게 해 준다고 설명합니다. 같은 문서는 API 게이트웨이가 모바일 애플리케이션에 필수적이라고 적습니다.",
      unless:
        "게이트웨이 자체가 홉을 하나 더합니다. 원래 호출이 한 번이었다면 느려지기만 합니다.",
    },
    {
      claim: "내부 프로토콜을 밖에서 숨깁니다",
      because:
        "microservices.io는 표준적인 공개 웹 친화적 API 프로토콜을 내부에서 쓰는 프로토콜로 변환한다는 점을 이점으로 듭니다. 레거시 SOAP 시스템을 REST처럼 보이게 하면 클라이언트는 그 존재를 모릅니다.",
      unless:
        "변환이 복잡해지면 게이트웨이가 또 하나의 애플리케이션이 됩니다. 그때는 뒤로 빼야 합니다.",
    },
    {
      claim: "배포와 롤백을 설정으로 제어합니다",
      because:
        "Microsoft Learn은 새 버전을 기존 버전과 나란히 배포하고 게이트웨이에서 어느 버전을 클라이언트에 보여 줄지 제어할 수 있으며, 문제가 발견되면 클라이언트에 영향을 주지 않고 게이트웨이 설정 변경만으로 빠르게 되돌릴 수 있다고 설명합니다.",
      unless:
        "되돌림이 게이트웨이 설정 배포에 달려 있으므로, 그 배포가 느리면 롤백도 느립니다.",
    },
  ],

  cons: [
    {
      claim: "운영할 구성 요소가 하나 늘어납니다",
      because:
        "microservices.io는 복잡성 증가를 단점으로 들며, API 게이트웨이가 개발·배포·관리해야 하는 또 하나의 움직이는 부품이라고 적습니다. 설정, 인증서 수명 주기, 정책 갱신, 버전 업그레이드를 공유 관심사로 관리해야 합니다.",
      unless:
        "기성 게이트웨이나 관리형 서비스를 쓰면 직접 만드는 부담은 줄어듭니다. 운영 책임이 사라지지는 않습니다.",
    },
    {
      claim: "단일 장애점이 되고 병목이 될 수 있습니다",
      because:
        "Microsoft Learn은 게이트웨이가 단일 장애점을 만들 수 있고 병목이 될 수 있다며, 부하를 감당할 성능을 갖추고 성장 기대에 맞춰 확장될 수 있게 하라고 적습니다. 같은 문서는 게이트웨이에 부하 테스트를 수행해 서비스로 연쇄 장애가 번지지 않게 하라고 권하고, 비용을 줄이려 게이트웨이를 과소 프로비저닝하면 그 뒤의 모든 서비스 성능이 그대로 떨어진다고 경고합니다.",
      unless:
        "여러 인스턴스로 띄우면 완화됩니다. 다만 그만큼 운영이 복잡해집니다.",
    },
    {
      claim: "모든 요청에 홉이 하나 더해집니다",
      because:
        "microservices.io는 추가 네트워크 홉으로 인한 응답 시간 증가를 단점으로 듭니다. Microsoft Learn은 더 구체적으로, 게이트웨이가 수행하는 TLS 종료·인증·요청 검사 같은 기능마다 요청 경로에 처리 시간이 붙는다고 적습니다.",
      unless:
        "microservices.io는 대부분의 애플리케이션에서 추가 왕복의 비용이 미미하다고 덧붙입니다. 그리고 왕복을 줄이는 효과가 더 클 수 있습니다 — 측정해야 합니다.",
    },
    {
      claim: "보안 사고의 영향 범위가 전체입니다",
      because:
        "Microsoft Learn은 게이트웨이가 인증·TLS 종료·요청 검사 같은 횡단 보안 기능을 한곳에 모으기 때문에 가치가 높은 표적이며, 게이트웨이가 침해되면 하위 서비스 전체가 노출될 수 있다고 경고합니다. 그래서 게이트웨이를 강화하고 관리 표면을 제한하며, 뒤쪽 서비스와 별개로 이상 행위를 감시하라고 권합니다.",
      unless:
        "보안을 각 서비스에 흩어 두는 것도 위험합니다. 중앙화가 더 나은 경우가 많고, 대신 그 한 곳을 더 두텁게 지켜야 합니다.",
    },
    {
      claim: "원래 요청 정보가 사라질 수 있습니다",
      because:
        "Microsoft Learn은 게이트웨이가 클라이언트 연결을 종료하고 백엔드로 새 연결을 맺으면, 게이트웨이가 명시적으로 전달하지 않는 한 클라이언트 IP 주소·원래 프로토콜·호스트명 같은 정보가 손실된다고 적습니다. 로그에 모든 요청이 게이트웨이 IP에서 온 것으로 찍히면 추적이 어려워집니다.",
      unless:
        "전달 헤더로 보완할 수 있습니다. 다만 같은 문서는 검증되지 않은 전달 헤더를 신원의 증거로 취급하지 말라고 경고합니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "서비스가 여럿이고 구성이 바뀔 예정일 때",
        why: "서비스가 쪼개지거나 합쳐져도 라우팅만 바뀌고 클라이언트는 그대로입니다. 변화가 예상될수록 이득이 큽니다.",
      },
      {
        case: "인증·로깅 같은 공통 처리가 모든 서비스에 복사되어 있을 때",
        why: "한곳으로 모으면 정책 변경이 한 번의 배포로 끝나고, 서비스마다 다르게 구현되는 일이 없어집니다.",
      },
      {
        case: "화면 하나에 여러 서비스 호출이 필요하고 클라이언트 네트워크가 느릴 때",
        why: "Microsoft Learn은 지연이 큰 셀룰러 같은 네트워크를 쓰는 클라이언트를 이 패턴을 쓸 상황으로 듭니다.",
      },
      {
        case: "내부에 웹 친화적이지 않은 프로토콜이 있을 때",
        why: "변환을 한곳에서 하면 클라이언트는 그 존재를 모릅니다.",
      },
      {
        case: "모놀리스를 조금씩 떼어 낼 때",
        why: "경로별로 옛 시스템과 새 서비스를 나눠 보낼 수 있고, 문제가 생기면 설정만 되돌립니다.",
      },
    ],
    overkillWhen: [
      {
        case: "서비스가 하나나 둘뿐일 때",
        why: "Microsoft Learn은 서비스를 하나나 둘만 쓰는 단순한 애플리케이션에는 이 패턴이 적합하지 않을 수 있다고 적습니다. 모아 줄 것도, 가릴 것도 거의 없습니다.",
      },
      {
        case: "클라이언트가 백엔드 가까이 있고 지연이 중요하지 않을 때",
        why: "Microsoft Learn은 이 경우를 집계 패턴이 적합하지 않은 상황으로 듭니다. 왕복을 줄이는 이득이 없으면 홉만 늘어납니다.",
      },
      {
        case: "한 서비스에 대한 호출 횟수만 줄이고 싶을 때",
        why: "Microsoft Learn은 그런 경우 서비스에 일괄 처리 연산을 추가하는 편이 더 적합할 수 있다고 적습니다.",
      },
      {
        case: "게이트웨이를 맡을 팀의 배포 주기가 서비스 팀보다 훨씬 느릴 때",
        why: "중앙화가 변경 관리 병목이 되어, 인증 정책이나 네트워크 규칙 갱신이 늦어집니다.",
      },
    ],
    teamNeeds:
      "① 게이트웨이를 다중화하고 무중단으로 배포할 수 있는 운영 역량 — 한 대면 그것이 전체의 단일 장애점입니다. ② 네트워크 수준에서 뒤쪽 서비스를 가리는 설정 — 코드로는 보장할 수 없습니다. ③ 분산 추적 — 상관관계 ID 없이는 느린 서비스를 찾을 수 없습니다. ④ '업무 규칙은 게이트웨이에 두지 않는다'는 선에 대한 합의와 그것을 지키는 리뷰. ⑤ 게이트웨이 설정을 서비스 팀이 직접 바꿀 수 있는 절차 — 그러지 못하면 모든 변경이 한 팀을 통과해야 합니다.",
    smallProjectCost:
      "서비스가 하나뿐인 단계에서는 게이트웨이가 순손실입니다. 홉이 하나 늘고 운영 대상이 하나 늘 뿐 가리거나 모아 줄 것이 없습니다. 다만 아주 가벼운 형태는 일찍 도입해도 괜찮습니다 — 리버스 프록시 한 대를 두고 TLS 종료와 접근 로그만 맡기는 것입니다. 그러면 나중에 서비스가 늘 때 클라이언트 주소를 바꾸지 않고 경로만 추가하면 되고, 이것이 꽤 큰 차이를 만듭니다. 중요한 것은 처음부터 집계나 인증 로직까지 넣지 않는 것입니다. 얇게 시작해서 필요해질 때 하나씩 옮기는 편이, 처음부터 두껍게 만들었다가 떼어 내는 것보다 훨씬 쉽습니다.",
  },

  misconceptions: [
    {
      claim: "API 게이트웨이와 BFF는 같은 것이다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "microservices.io는 BFF를 이 패턴의 변형으로 소개하며, 클라이언트 종류마다 별도의 API 게이트웨이를 정의하는 것이라고 설명합니다. 그 의미에서는 같은 계열입니다. 하지만 목적이 다릅니다. 게이트웨이는 모든 클라이언트에 공통인 관심사를 맡습니다 — 단일 진입점, 라우팅, 인증, 스로틀링, 프로토콜 변환. BFF는 한 경험에 맞춘 응답 조립을 맡습니다. 그래서 둘을 함께 쓰기도 합니다. 경험 사이의 응답 차이가 작다면 게이트웨이 하나로 충분하고, 웹과 모바일이 완전히 다른 데이터를 원한다면 BFF로 나누는 편이 낫습니다. 참고로 Sam Newman의 BFF 원문은 게이트웨이라는 틀을 쓰지 않고 '범용 API 백엔드'의 대안으로 설명합니다 — 두 자료가 같은 것을 다른 각도에서 보고 있습니다.",
    },
    {
      claim: "게이트웨이를 두면 뒤쪽 서비스는 보안을 신경 쓰지 않아도 된다.",
      verdict: "아니요",
      explanation:
        "두 가지 이유로 위험합니다. ① 게이트웨이를 우회할 수 있다면 그 모든 처리가 선택사항이 됩니다. Microsoft Learn은 백엔드 서비스가 의도된 게이트웨이 경로로 온 요청만 받도록 설정하라고 경고하며, 그러지 않으면 클라이언트가 백엔드에 직접 연결해 게이트웨이의 인증·스로틀링·요청 검사·로깅을 건너뛸 수 있다고 적습니다. 내부망이라 안전하다는 가정이 특히 위험합니다. ② 전달된 헤더를 그대로 믿으면 안 됩니다. 같은 문서는 각 백엔드가 원래 호출자를 인가하는지, 게이트웨이의 워크로드 신원을 인가하는지, 둘 다인지를 정의하라고 하고, 게이트웨이는 백엔드에 항상 별도로 자신을 인증해야 하며 검증되지 않은 전달 헤더를 신원의 증거로 취급하지 말라고 적습니다. 그리고 게이트웨이가 TLS를 종료한다면 백엔드까지 TLS를 다시 맺어야 하고, 암호화되지 않은 HTTP로 전달해서는 안 된다고도 적습니다.",
    },
    {
      claim: "게이트웨이가 있으니 여기서 할인 계산이나 주문 가능 여부를 판단해도 된다.",
      verdict: "아니요",
      explanation:
        "Microsoft Learn은 이것을 한 문장으로 못 박습니다 — \"Never offload business logic to the gateway.\" 이유는 세 가지입니다. ① 게이트웨이 배포가 잦아지는데, 그곳은 모든 요청이 지나는 곳이라 흔들리면 안 되는 자리입니다. ② 같은 규칙이 게이트웨이와 서비스 양쪽에 존재하게 되어 언젠가 어긋나고, 그러면 어느 쪽이 맞는지 알 수 없습니다. ③ 게이트웨이를 교체하거나 기성품으로 바꾸려 할 때 그 로직이 발목을 잡습니다. 집계도 비슷한 선이 있습니다 — 같은 자료는 사용자 정의 도메인 로직이나 복잡한 변환, 더 긴 오케스트레이션이 필요하면 게이트웨이 뒤의 전용 서비스에 두라고 권합니다. 판단 기준은 '이 코드가 틀리면 업무가 틀리는가'입니다.",
    },
    {
      claim: "게이트웨이를 두면 전체 성능이 좋아진다.",
      verdict: "조건부",
      explanation:
        "두 효과가 반대로 작용합니다. 왕복이 줄어드는 쪽은 이득입니다 — microservices.io는 클라이언트가 한 번의 왕복으로 여러 서비스에서 데이터를 가져올 수 있게 한다는 점을 이점으로 듭니다. 반대로 홉이 하나 늘어나는 쪽은 비용입니다. Microsoft Learn은 게이트웨이가 모든 요청에 네트워크 홉을 더하고 TLS 종료·인증·요청 검사 같은 기능마다 처리 시간이 붙는다고 적으며, 게이트웨이의 연결 풀링과 연결 유지가 그 비용을 일부 상쇄할 수 있다고 설명합니다. microservices.io는 대부분의 애플리케이션에서 추가 왕복의 비용이 미미하다고 적지만 '대부분'입니다. 그리고 게이트웨이가 과소 프로비저닝되면 그 뒤의 모든 서비스 성능이 그대로 떨어집니다 — 좋아지기는커녕 전체가 느려집니다.",
    },
    {
      claim: "게이트웨이는 마이크로서비스를 쓸 때만 필요하다.",
      verdict: "아니요",
      explanation:
        "microservices.io의 문제 정의는 마이크로서비스 기반 애플리케이션의 클라이언트가 개별 서비스에 어떻게 접근하는지를 묻는 것이고, 그래서 그 맥락이 강조됩니다. 하지만 Microsoft Learn이 설명하는 라우팅과 오프로딩의 이유는 더 넓습니다 — 클라이언트가 여러 서비스나 여러 인스턴스, 또는 그 조합을 소비해야 할 때 서비스가 추가·제거될 때마다 클라이언트를 갱신해야 한다는 문제, 그리고 공유 기능을 고치면 그것을 쓰는 모든 배포에 적용해야 한다는 문제입니다. 모놀리스를 여러 대로 띄우는 경우에도 TLS 종료와 접근 로그를 앞단에 두는 것은 의미가 있고, 모놀리스를 조금씩 떼어 낼 때는 경로별로 옛 시스템과 새 서비스를 나눠 보내는 자리로 쓰입니다. 반대로 마이크로서비스를 쓰더라도 서비스가 둘뿐이면 Microsoft Learn이 적은 대로 이 패턴이 적합하지 않을 수 있습니다.",
    },
  ],

  related: [
    {
      slug: "bff",
      relation:
        "microservices.io는 BFF를 이 패턴의 변형으로 봅니다. 공통 관심사는 게이트웨이, 경험별 조립은 BFF로 나눠 함께 쓰기도 합니다.",
    },
    {
      slug: "microservices",
      relation:
        "서비스 수와 위치가 바뀌는 것을 클라이언트에게서 가립니다. 다만 게이트웨이가 마이크로서비스를 요구하지는 않습니다.",
    },
    {
      slug: "request-response",
      relation:
        "모든 구간이 요청·응답입니다. 타임아웃, 재시도, 부분 실패 처리가 그대로 적용됩니다.",
    },
    {
      slug: "monolith",
      relation:
        "모놀리스를 떼어 낼 때 경로별로 옛 시스템과 새 서비스를 나눠 보내는 자리로 쓰입니다.",
    },
    {
      slug: "three-tier",
      relation:
        "게이트웨이는 그 자체가 하나의 티어입니다. 물리적으로 분리된 계층이 늘면 지연도 함께 늘어납니다.",
    },
  ],

  takeaways: [
    "모든 클라이언트의 단일 진입점을 두어, 뒤쪽 서비스의 수·위치·프로토콜이 바뀌어도 클라이언트가 그대로이게 합니다.",
    "요청 처리는 두 가지입니다 — 알맞은 서비스로 그냥 보내거나, 여러 서비스로 펼쳐 보내 결과를 합치거나.",
    "인증·TLS 종료·스로틀링 같은 공통 관심사는 여기서 한 번만 처리합니다. 대신 그 한 곳이 변경 관리 병목이 될 수 있습니다.",
    "업무 규칙은 게이트웨이에 두지 않습니다 — Microsoft Learn의 표현으로 \"Never offload business logic to the gateway.\"",
    "뒤쪽 서비스를 게이트웨이로만 접근하게 막지 않으면, 게이트웨이의 모든 처리가 선택사항이 됩니다.",
  ],

  quiz: [
    {
      question:
        "게이트웨이에 인증과 호출량 제한을 구현했습니다. 그런데도 특정 서비스가 제한 없이 호출되고 있습니다. 가장 먼저 확인할 것은?",
      options: [
        "게이트웨이의 스로틀링 설정값",
        "뒤쪽 서비스가 게이트웨이를 거치지 않고 직접 접근될 수 있는지",
        "클라이언트의 재시도 설정",
        "게이트웨이의 인스턴스 수",
      ],
      answerIndex: 1,
      explanation:
        "게이트웨이의 처리는 '모든 요청이 반드시 게이트웨이를 지난다'가 사실일 때만 효과가 있습니다. Microsoft Learn은 백엔드 서비스가 의도된 게이트웨이 경로로 온 요청만 받도록 설정하라고 경고하며, 그러지 않으면 클라이언트가 백엔드에 직접 연결해 게이트웨이의 인증·스로틀링·요청 검사·로깅을 모두 건너뛸 수 있다고 적습니다. 내부망의 배치 스크립트나 다른 팀의 연동이 서비스를 직접 부르고 있는 경우가 흔합니다. 이것은 코드로 보장할 수 없고 네트워크 설정으로 막아야 합니다 — 같은 자료는 백엔드로의 공개 네트워크 접근을 제한해 게이트웨이나 사설 가상 네트워크를 통해서만 접근하게 하라고 권합니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "주문 화면 집계 응답에서 상품 서비스가 타임아웃되면 상품명을 null로 두고 200을 돌려줍니다. 무엇이 더 필요합니까?",
      options: [
        "타임아웃 값을 늘린다.",
        "어느 부분이 비었는지 응답에 표시하고, 그 발생을 지표로 남겨 경보를 건다.",
        "실패하면 전체를 500으로 바꾼다.",
        "상품 서비스를 게이트웨이 안으로 옮긴다.",
      ],
      answerIndex: 1,
      explanation:
        "부분 응답 자체는 타당한 선택입니다. Microsoft Learn도 하나 이상의 호출이 너무 오래 걸리면 타임아웃하고 부분 데이터를 돌려주는 것이 허용될 수 있다고 적으며, 애플리케이션이 그 상황을 어떻게 다룰지 고려하라고 덧붙입니다. 문제는 그 '다루는 방법'이 빠졌을 때입니다. 비었다는 사실을 응답에 표시하지 않으면 클라이언트는 '상품이 없는 주문'으로 오해하고, 지표와 경보가 없으면 상품 서비스가 계속 실패하고 있다는 사실을 아무도 모릅니다. 화면은 멀쩡해 보이는데 데이터가 조용히 비어 있는 상태가 이 패턴의 가장 흔한 함정입니다. 덧붙여, 같은 자료는 벌크헤드·서킷 브레이킹·재시도·타임아웃으로 탄력적 설계를 구현하라고 권합니다 — 반복 실패하는 서비스는 일정 시간 호출을 멈추는 편이 낫습니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "게이트웨이에 '주문 가능 여부 판단'을 넣자는 제안이 나왔습니다. 거기서 하면 서비스 호출이 한 번 줄어듭니다. 어떻게 답해야 합니까?",
      options: [
        "호출이 줄어드니 넣는 것이 맞다.",
        "Microsoft Learn은 \"Never offload business logic to the gateway.\"라고 명시한다. 게이트웨이 배포가 잦아지고, 같은 규칙이 두 곳에 생겨 어긋나며, 게이트웨이 교체가 어려워진다.",
        "게이트웨이가 아니라 클라이언트에서 판단해야 한다.",
        "판단 결과를 캐시하면 된다.",
      ],
      answerIndex: 1,
      explanation:
        "성능 이득 한 번과 구조적 비용을 맞바꾸는 제안입니다. Microsoft Learn은 업무 로직을 게이트웨이에 오프로드하지 말라고 명시합니다. 구체적인 결과는 세 가지입니다. ① 게이트웨이는 모든 요청이 지나는 곳인데, 업무 규칙이 들어가면 규칙이 바뀔 때마다 그곳을 배포하게 되어 장애 반경이 전체인 구성 요소가 자주 흔들립니다. ② 같은 규칙이 게이트웨이와 주문 서비스 양쪽에 존재하게 되고, 한쪽만 고쳐지면 어느 쪽이 맞는지 알 수 없습니다. ③ 나중에 기성 게이트웨이로 바꾸거나 집계를 뒤로 뺄 때 그 로직이 발목을 잡습니다. 같은 자료는 복잡한 집계나 도메인 로직이 필요하면 게이트웨이 뒤에 전용 서비스를 두라고 권합니다 — 호출을 줄이고 싶다면 그쪽이 답입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
  ],

  sources: [
    {
      title: "Pattern: API Gateway / Backends for Frontends",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/apigateway.html",
      helpsWith:
        "정의와 기본 구조의 근거입니다. 문제 정의(\"How do the clients of a Microservices-based application access the individual services?\"), 해법(\"Implement an API gateway that is the single entry point for all clients.\"), 처리 방식이 두 가지라는 설명(어떤 요청은 알맞은 서비스로 프록시·라우팅되고, 다른 요청은 여러 서비스로 펼쳐 보내 처리된다), 그리고 모두에게 똑같은 API 대신 클라이언트마다 다른 API를 노출할 수 있다는 설명을 참조했습니다. 이 패턴이 다루는 힘으로는 클라이언트마다 필요한 데이터가 다르다는 점, 네트워크 성능이 클라이언트 종류마다 다르다는 점, 서비스 인스턴스의 수와 위치가 동적으로 바뀐다는 점, 서비스 분할이 시간에 따라 변하며 클라이언트에게 가려져야 한다는 점, API 세분도가 클라이언트가 필요로 하는 것과 다를 때가 많다는 점, 서비스들이 웹 친화적이지 않을 수 있는 다양한 프로토콜을 쓴다는 점을 인용했습니다. 이점 여섯 가지와 단점 두 가지(복잡성 증가, 추가 홉으로 인한 응답 시간 증가, 다만 대부분의 애플리케이션에서 추가 왕복 비용은 미미하다는 단서)도 이 문서를 따랐습니다. 구현 방법에 대한 서술(높은 부하에는 이벤트 기반·리액티브 접근이 최선이며 JVM에서는 Netty·Spring Reactor 같은 NIO 기반 라이브러리, 또는 NodeJS)과 BFF를 이 패턴의 변형으로 소개하는 절도 참조했습니다. 확인 범위에 대한 단서: 이 문서에는 'bottleneck'이라는 단어가 전혀 등장하지 않고, 속도 제한(rate limiting)이나 캐싱에 대한 언급도 없으며, 게이트웨이를 누가 개발하고 소유하는지에 대한 서술도 없습니다. 이 페이지에서 병목·스로틀링·소유권을 다룬 부분은 모두 아래 Microsoft Learn 문서들을 근거로 했습니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "Gateway Offloading pattern",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-offloading",
      helpsWith:
        "공통 관심사 처리와 그 위험의 근거입니다. 게이트웨이가 클라이언트 쪽 인증서 관리, 인증, TLS 종료, 모니터링, 프로토콜 변환, 스로틀링을 백엔드 대신 처리한다는 해법 문장을 인용했습니다. 문제 상황으로는 여러 서비스에 공통인 기능이 각각 설정·관리·유지보수를 요구한다는 점, 공유 기능의 갱신을 그것을 쓰는 모든 서비스에 배포해야 한다는 점, 인증·인가·로깅·모니터링·스로틀링을 배포가 많은 환경에서 구현·관리하기 어렵다는 점을 참조했습니다. 고려사항에서는 업무 로직을 절대 게이트웨이에 오프로드하지 말라는 항목(\"Never offload business logic to the gateway.\"), 게이트웨이 우회 방지 항목(백엔드가 의도된 게이트웨이 경로로 온 요청만 받도록 설정하지 않으면 클라이언트가 직접 연결해 인증·스로틀링·요청 검사·로깅을 건너뛸 수 있다), 신원 전파 항목(검증되지 않은 전달 헤더를 신원의 증거로 취급하지 말 것, 게이트웨이는 백엔드에 별도로 인증할 것), TLS 유지 항목(게이트웨이가 TLS를 종료하면 백엔드까지 TLS를 다시 맺고 암호화되지 않은 HTTP로 전달하지 말 것), 지연 오버헤드 항목(모든 요청에 네트워크 홉이 더해지고 오프로드된 기능마다 처리 시간이 붙으며, 연결 풀링과 연결 유지가 일부 상쇄한다), 용량·확장 항목(게이트웨이가 병목이 되지 않게 하고 과소 프로비저닝하면 뒤의 모든 서비스 성능이 떨어진다), 가용성 항목(여러 인스턴스로 단일 장애점을 피하고 연결 드레이닝이나 우아한 종료를 쓸 것), 보안 함의 항목(게이트웨이가 가치 높은 표적이며 침해되면 하위 서비스 전체가 노출될 수 있다), 전달 헤더와 클라이언트 맥락 항목(클라이언트 IP·원래 프로토콜·호스트명이 명시적으로 전달되지 않으면 손실된다)을 인용했습니다. 적합하지 않은 경우로는 게이트웨이가 서비스별 로직이나 라우팅 규칙을 담아 백엔드 변경과 강하게 묶이는 경우, 오프로드할 관심사가 가볍고 워크로드가 지연에 민감한 경우, 공유 게이트웨이로의 중앙화가 변경 관리 병목을 만들고 게이트웨이 팀의 릴리스 주기가 서비스 팀보다 느린 경우를 참조했습니다. 확인 범위에 대한 단서: 이 문서의 오프로드 대상 열거에는 IP 허용·차단 목록, 응답 캐싱, GZIP 압축이 포함되어 있지 않습니다. 흔히 함께 언급되는 기능이지만 이 자료로 확인되지 않았으므로 이 페이지에서는 그것들을 게이트웨이의 역할로 적지 않았습니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "Gateway Routing pattern",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-routing",
      helpsWith:
        "라우팅과 버전 전환, 그리고 단일 장애점·병목 경고의 근거입니다. 문제 상황으로는 클라이언트가 여러 서비스나 여러 인스턴스를 소비해야 할 때 서비스가 추가·제거되면 클라이언트를 갱신해야 한다는 점, API가 바뀌면 클라이언트도 갱신해야 한다는 점을 참조했습니다. 해법으로는 애플리케이션·서비스·배포 집합 앞에 게이트웨이를 두고 레벨 7 라우팅으로 알맞은 인스턴스로 보낸다는 설명, 클라이언트가 단일 엔드포인트만 알면 된다는 설명, 서비스가 통합·분해·교체돼도 클라이언트를 반드시 갱신할 필요 없이 라우팅만 바뀐다는 설명, 인스턴스 등록·해제의 복잡성이 게이트웨이에 캡슐화된다는 설명을 인용했습니다. 버전 전환에 대해서는 새 버전을 기존 버전과 나란히 배포하고 게이트웨이에서 노출 버전을 제어하며, 문제 발견 시 클라이언트에 영향 없이 게이트웨이 설정 변경만으로 빠르게 되돌릴 수 있다는 서술을 참조했습니다. 고려사항에서는 단일 장애점을 만들 수 있다는 항목, 병목이 될 수 있으니 부하를 감당하고 확장 가능해야 한다는 항목, 게이트웨이에 부하 테스트를 수행해 연쇄 장애를 막으라는 항목, 레벨 7 라우팅이 IP·포트·헤더·URL을 기준으로 한다는 항목, 게이트웨이가 공개 엔드포인트가 되므로 백엔드로의 공개 네트워크 접근을 제한하라는 항목을 인용했습니다. 적합하지 않은 경우로 서비스가 하나나 둘뿐인 단순한 애플리케이션을 든 서술도 참조했습니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "Gateway Aggregation pattern",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation",
      helpsWith:
        "응답 합치기와 부분 실패 처리의 근거입니다. 정의(게이트웨이로 여러 개별 요청을 하나의 요청으로 모은다), 문제 상황(하나의 작업을 하려고 여러 백엔드 서비스를 호출해야 하며, 클라이언트와 백엔드 사이의 이런 수다스러움이 성능과 확장성에 나쁜 영향을 줄 수 있고, 지연이 큰 셀룰러 네트워크에서 개별 요청을 보내는 것은 비효율적이며 연결 손실이나 불완전한 응답을 일으킬 수 있다), 해법(게이트웨이가 클라이언트 요청을 받아 각 백엔드로 보내고 결과를 모아 돌려주며, 애플리케이션은 한 번 요청하고 한 번 응답받는다)을 인용했습니다. 고려사항에서는 게이트웨이가 백엔드 서비스 간 결합을 만들어서는 안 된다는 항목, 지연을 줄이도록 백엔드 가까이 두라는 항목, 단일 장애점과 병목에 대한 항목, 부하 테스트 항목, 벌크헤드·서킷 브레이킹·재시도·타임아웃으로 탄력적 설계를 구현하라는 항목, 하나 이상의 호출이 너무 오래 걸리면 타임아웃하고 부분 데이터를 돌려주는 것이 허용될 수 있으니 그 상황을 어떻게 다룰지 고려하라는 항목, 백엔드 지연이 성능 문제로 번지지 않도록 비동기 입출력을 쓰라는 항목, 상관관계 ID로 분산 추적을 구현하라는 항목, 실패 대비로 캐시된 데이터 반환을 고려하라는 항목, 그리고 집계를 게이트웨이에 직접 만드는 대신 게이트웨이 뒤에 집계 서비스를 두는 것을 고려하라는 항목(집계는 자원 요구가 달라 라우팅·오프로딩 기능에 영향을 줄 수 있다)을 인용했습니다. 적합하지 않은 경우로는 한 서비스에 대한 호출 수를 줄이려는 경우 일괄 처리 연산 추가가 더 적합할 수 있다는 서술과, 클라이언트가 백엔드 가까이 있어 지연이 중요하지 않은 경우를 참조했습니다. 또한 예제 절의 서술 — 사용자 정의 도메인 로직이나 복잡한 변환, 더 긴 오케스트레이션이 필요하면 게이트웨이 뒤의 전용 서비스에 두라는 내용 — 도 썼습니다. 확인 범위에 대한 단서: 이 문서에는 '게이트웨이에 업무 로직을 두지 말라'는 경고가 그 표현으로는 없습니다. 이 페이지가 그 문장을 인용할 때는 위의 Gateway Offloading 문서를 근거로 했습니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "확인하지 못한 내용에 대한 메모",
      author: "이 페이지 작성자 주",
      url: "https://microservices.io/patterns/apigateway.html",
      helpsWith:
        "세 가지를 밝혀 둡니다. ① 이 페이지의 OMS 예시와 코드는 위 자료들을 바탕으로 교육용으로 구성한 것이며, 어느 원문에도 나오는 예제가 아닙니다. ② 코드 예제는 설명을 위해 단순화했습니다. 특히 뒤쪽 서비스를 공유 비밀 헤더로 보호하는 부분은 교육용 단순화이며, 실제로는 네트워크 수준 차단과 상호 TLS나 워크로드 신원을 쓰는 것이 일반적입니다. 이 상태로 운영 환경에 두면 그 값이 유출되는 순간 보호가 무력해집니다. ③ 게이트웨이와 함께 흔히 언급되는 응답 캐싱, IP 허용·차단 목록, 압축은 이 페이지가 확인한 자료들의 오프로드 대상 열거에 포함되어 있지 않아, 게이트웨이의 역할로 적지 않았습니다. 실무에서 그런 기능을 제공하는 제품이 있더라도, 이 페이지는 확인한 범위를 넘어 단정하지 않습니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
  ],
};
