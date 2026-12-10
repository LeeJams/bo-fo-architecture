import type { Architecture } from "../types";

export const requestResponse: Architecture = {
  slug: "request-response",
  title: "요청·응답 방식",
  englishTitle: "Request–Response",
  domain: "backend",
  category: "communication",
  difficulty: "intro",
  concern: "interaction",
  readingMinutes: 12,

  oneLiner:
    "호출하는 쪽이 요청을 보내고 응답이 올 때까지 기다리며, 그 응답으로 다음 판단을 이어 가는 가장 기본적인 상호작용 방식입니다.",
  solves:
    "'지금 이 처리가 성공했는지 알아야 다음을 할 수 있다'는 상황을 가장 단순하게 해결합니다.",
  coreIdea:
    "요청 하나에 응답 하나가 짝을 이루고, 호출한 쪽이 결과를 받아 흐름을 이어 갑니다. HTTP가 대표적입니다 — RFC 9110은 HTTP를 \"a stateless application-level request/response protocol that uses extensible semantics and self-descriptive messages\"라고 정의합니다. 여기서 두 단어가 중요합니다. 무상태(stateless)라는 것은 서버가 이전 요청을 기억한다고 가정하지 않는다는 뜻이고, 자기 서술적(self-descriptive) 메시지라는 것은 요청 하나에 그것을 처리하는 데 필요한 정보가 다 들어 있다는 뜻입니다.",
  classificationNote:
    "상호작용 방식에 관한 선택입니다. 애플리케이션 내부 구조(레이어드·헥사고날)나 시스템 구성(모놀리스·MSA)과는 다른 축이며, 어느 구조에서도 쓰입니다. 그리고 이벤트 기반과 대립하는 것이 아닙니다 — 한 시스템 안에서 '주문 조회는 요청·응답, 알림 발송은 이벤트'처럼 섞어 쓰는 것이 정상입니다.",
  combinesWith: [
    {
      slug: "layered",
      note: "컨트롤러가 요청을 받아 응답을 돌려주는 전형적인 조합입니다.",
    },
    {
      slug: "api-gateway",
      note: "여러 요청·응답 서비스 앞에 두어 진입을 한 곳으로 모읍니다.",
    },
    {
      slug: "event-driven",
      note: "대립 관계가 아닙니다. 같은 시스템에서 경로에 따라 나눠 씁니다.",
    },
    {
      slug: "message-queue",
      note: "응답을 기다릴 수 없을 만큼 오래 걸리는 처리는 큐로 넘기고 요청은 바로 응답합니다.",
    },
  ],

  why: {
    scenario:
      "고객이 주문서 작성을 마치고 '주문하기'를 눌렀습니다. 이 순간 시스템은 재고가 있는지, 결제가 되는지, 배송지가 유효한지를 확인하고 결과를 알려 줘야 합니다. 고객은 화면 앞에서 기다리고 있고, '접수되었습니다'만 보여 준 뒤 5분 후에 '재고가 없었습니다'라고 하면 곤란합니다.",
    painPoints: [
      {
        title: "결과를 모르면 다음 단계를 결정할 수 없습니다",
        detail:
          "재고가 있는지 모르면 결제를 진행할지 말지 정할 수 없습니다. 판단에 필요한 정보가 호출의 결과로만 얻어지는 경우가 있습니다.",
      },
      {
        title: "사용자가 기다리고 있습니다",
        detail:
          "화면 앞의 사람에게는 '됐다 / 안 됐다'를 지금 말해 줘야 합니다. 나중에 메일로 알려 주는 것은 다른 경험입니다.",
      },
      {
        title: "실패를 즉시 알아야 되돌릴 수 있습니다",
        detail:
          "결제는 됐는데 재고가 없다면 바로 취소해야 합니다. 결과를 알아야 보상 조치를 할 수 있습니다.",
      },
    ],
    resolution:
      "요청을 보내고 응답을 기다립니다. 응답에 결과가 담겨 오므로 호출한 쪽이 바로 다음을 판단할 수 있습니다. 구조가 단순해서 코드가 읽는 순서대로 실행되고, 디버깅할 때도 한 요청의 전체 경로를 따라갈 수 있습니다. 이 단순함이 요청·응답의 가장 큰 가치이고, 다른 방식을 고를 때 반드시 비교해야 할 기준점입니다.",
  },

  components: [
    {
      name: "클라이언트 (요청하는 쪽)",
      role:
        "요청을 만들어 보내고 응답을 기다립니다. 응답을 받아야 다음 일을 합니다.",
      notResponsibleFor: [
        "서버의 내부 처리 방식",
        "응답이 언제 올지 — 그래서 타임아웃이 필요합니다",
      ],
      connects: "서버의 공개된 계약(URL, 메서드, 형식)에만 의존합니다.",
      inOms: "주문 화면, 모바일 앱, 또는 다른 서비스를 호출하는 서비스.",
    },
    {
      name: "요청 (Request)",
      role:
        "무엇을 해 달라는 메시지입니다. HTTP에서는 메서드가 그 의도를 나타냅니다.",
      notResponsibleFor: ["이전 요청의 기억 — HTTP는 무상태입니다"],
      connects:
        "RFC 9110의 표현으로 \"self-descriptive messages\" — 처리에 필요한 정보가 요청 안에 들어 있어야 합니다.",
      inOms: "POST /orders에 주문 내용을 담아 보냅니다.",
    },
    {
      name: "서버 (응답하는 쪽)",
      role: "요청을 처리하고 결과를 응답으로 돌려줍니다.",
      notResponsibleFor: [
        "클라이언트가 응답을 어떻게 쓸지",
        "클라이언트의 세션 상태 — 무상태가 원칙입니다",
      ],
      connects: "요청을 받아 내부 구조(레이어드든 헥사고날이든)로 넘깁니다.",
      inOms: "주문 API 서버.",
    },
    {
      name: "응답 (Response)",
      role:
        "처리 결과입니다. 성공·실패와 그 이유를 담습니다. HTTP에서는 상태 코드가 그 역할을 합니다.",
      notResponsibleFor: [],
      connects:
        "클라이언트가 이것으로 다음을 판단합니다. 그래서 '무엇이 잘못됐는지'가 응답에 담겨야 합니다.",
      inOms: "201 Created + 주문 번호, 또는 409 Conflict + 부족한 재고 목록.",
    },
    {
      name: "타임아웃",
      role:
        "응답을 영원히 기다리지 않게 하는 장치입니다. 요청·응답에서 반드시 필요합니다.",
      notResponsibleFor: ["처리가 실제로 중단되었는지 보장 — 서버는 계속 처리 중일 수 있습니다"],
      connects:
        "타임아웃이 나면 '실패'가 아니라 '모름'입니다. 이 구분이 재시도 설계의 출발점입니다.",
      inOms: "결제 API 호출에 5초 타임아웃.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 3,
    nodes: [
      {
        id: "client",
        label: "주문 클라이언트",
        sublabel: "응답을 기다림",
        kind: "external",
        col: 0,
        row: 1,
        detail:
          "요청을 보내고 블로킹 상태로 기다립니다. 이 '기다림'이 요청·응답의 성격을 결정합니다 — 단순하지만, 상대가 느리면 나도 느려집니다.",
      },
      {
        id: "api",
        label: "주문 API",
        sublabel: "POST /orders",
        kind: "inbound",
        col: 1,
        row: 1,
        detail:
          "요청을 받아 처리하고 응답을 돌려줍니다. 응답을 돌려주기 전까지 이 요청을 처리하던 스레드나 연결이 묶여 있습니다.",
      },
      {
        id: "service",
        label: "주문 서비스",
        sublabel: "흐름 조립",
        kind: "core",
        col: 2,
        row: 1,
        detail:
          "여러 하위 호출의 결과를 모아 최종 판단을 내립니다. 순서대로 호출하면 각 호출의 시간이 더해지고, 서로 무관한 호출이라면 동시에 보내 시간을 줄일 수 있습니다.",
      },
      {
        id: "inventory",
        label: "재고 서비스",
        sublabel: "동기 호출",
        kind: "outbound",
        col: 3,
        row: 0,
        detail:
          "결과가 있어야 다음을 정할 수 있는 호출입니다. 이런 호출은 요청·응답이 맞습니다 — 재고가 없으면 결제로 넘어가면 안 되기 때문입니다.",
      },
      {
        id: "payment",
        label: "결제 서비스",
        sublabel: "동기 호출",
        kind: "outbound",
        col: 3,
        row: 1,
        detail:
          "가장 조심해야 할 호출입니다. 타임아웃이 나면 결제가 됐는지 안 됐는지 모르는 상태가 되고, 그냥 재시도하면 이중 결제가 됩니다.",
      },
      {
        id: "notify",
        label: "알림 발송",
        sublabel: "기다릴 필요 없음",
        kind: "outbound",
        col: 3,
        row: 2,
        detail:
          "결과가 주문 성공 여부를 바꾸지 않습니다. 이런 호출까지 동기로 기다리면, 알림 서버가 느려질 때 주문 자체가 느려집니다 — 요청·응답을 잘못 쓰는 대표적인 경우입니다.",
      },
      {
        id: "db",
        label: "주문 DB",
        sublabel: "",
        kind: "store",
        col: 2,
        row: 2,
        detail: "주문을 저장합니다. 응답을 돌려주기 전에 완료되어야 합니다.",
      },
    ],
    runtimeEdges: [
      { from: "client", to: "api", kind: "runtime", label: "① 요청" },
      { from: "api", to: "service", kind: "runtime" },
      { from: "service", to: "inventory", kind: "runtime", label: "② 재고 확인" },
      { from: "service", to: "payment", kind: "runtime", label: "③ 결제" },
      { from: "service", to: "db", kind: "runtime", label: "④ 저장" },
      { from: "service", to: "notify", kind: "async", label: "⑤ 알림 (비동기 권장)" },
      { from: "api", to: "client", kind: "runtime", label: "⑥ 응답" },
    ],
    dependencyEdges: [
      { from: "client", to: "api", kind: "dependency", label: "계약에 의존" },
      { from: "service", to: "inventory", kind: "dependency" },
      { from: "service", to: "payment", kind: "dependency" },
    ],
    runtimeNote:
      "요청이 들어와 응답이 나갈 때까지 하나의 흐름으로 이어집니다. 각 하위 호출의 시간이 그대로 전체 응답 시간에 더해지고, 하나라도 느려지면 전체가 느려집니다. 알림 발송을 점선(비동기)으로 그린 이유가 여기 있습니다 — 알림 결과가 주문의 성공 여부를 바꾸지 않는데도 동기로 기다리면, 알림 서버의 장애가 주문 실패로 이어집니다. '응답이 필요한가'와 '기다려야 하는가'를 구분하는 것이 이 방식을 잘 쓰는 핵심입니다.",
    dependencyNote:
      "의존 방향과 실행 방향이 같습니다 — 호출하는 쪽이 호출받는 쪽의 계약에 의존합니다. 이 점이 요청·응답을 이해하기 쉽게 만듭니다. 이벤트 기반에서는 발행자가 구독자를 모르기 때문에 의존 방향이 뒤집히는데, 그만큼 추적이 어려워집니다. 다만 대가가 있습니다 — 주문 서비스가 재고와 결제를 '안다'는 것은, 그 둘이 바뀌면 주문 서비스도 영향을 받는다는 뜻입니다.",
    altText:
      "왼쪽에 주문 클라이언트, 그 오른쪽에 주문 API, 다시 오른쪽에 주문 서비스가 있습니다. 주문 서비스 오른쪽에 재고 서비스와 결제 서비스가 동기 호출로, 알림 발송이 비동기 점선으로 연결되어 있습니다. 주문 서비스 아래에 주문 DB가 있습니다. 요청이 왼쪽에서 들어와 응답이 왼쪽으로 돌아갑니다.",
  },

  flow: [
    {
      id: "rr1",
      title: "클라이언트가 요청을 보냄",
      actor: "클라이언트",
      what: "주문 내용을 담아 POST /orders를 호출하고 기다립니다.",
      data: "주문 항목, 배송지, 결제 수단.",
      codeLocation: "web/orderApi.js",
      failure:
        "사용자가 버튼을 두 번 누르면 요청이 두 번 갑니다. 클라이언트에서 버튼을 막는 것만으로는 부족합니다 — 네트워크 재시도나 새로고침으로도 중복이 생기므로, 요청에 멱등성 키를 실어 서버가 걸러 내야 합니다.",
      highlight: "client",
    },
    {
      id: "rr2",
      title: "서버가 요청을 받아 처리 시작",
      actor: "주문 API",
      what: "요청 본문을 검증하고 주문 서비스를 호출합니다.",
      data: "요청 → 내부 모델.",
      codeLocation: "api/OrderController.java",
      failure:
        "처리하는 동안 연결이 묶여 있습니다. 동시 요청이 몰리면 연결 수나 스레드가 먼저 고갈되고, 그때는 빠른 요청까지 함께 느려집니다.",
      highlight: "api",
    },
    {
      id: "rr3",
      title: "재고를 동기로 확인",
      actor: "주문 서비스 → 재고 서비스",
      what: "재고가 충분한지 묻고 답을 기다립니다.",
      data: "상품 목록 → 가용 여부.",
      codeLocation: "service/OrderService.java",
      failure:
        "재고 서비스가 느리면 주문 전체가 느려집니다. 타임아웃을 짧게 잡으면 멀쩡한 요청까지 실패하고, 길게 잡으면 장애가 전파됩니다. 이 균형이 동기 호출의 본질적인 어려움입니다.",
      highlight: "inventory",
    },
    {
      id: "rr4",
      title: "결제를 요청하고 기다림",
      actor: "주문 서비스 → 결제 서비스",
      what: "결제를 요청하고 승인 결과를 받습니다.",
      data: "결제 요청 → 승인 번호 또는 거절 사유.",
      codeLocation: "service/PaymentClient.java",
      failure:
        "가장 위험한 지점입니다. 타임아웃이 나면 결제가 됐는지 안 됐는지 모릅니다. RFC 9110의 멱등성 개념이 필요한 자리인데, POST는 멱등하지 않으므로 멱등성 키를 직접 실어 보내고 결제사가 걸러 주도록 해야 합니다. 그리고 조회로 확인할 수 있는 경로도 필요합니다.",
      highlight: "payment",
    },
    {
      id: "rr5",
      title: "저장하고 응답을 돌려줌",
      actor: "주문 서비스 → 클라이언트",
      what: "주문을 저장하고 201과 주문 번호를 응답합니다.",
      data: "주문 → DB, 주문 번호 → 클라이언트.",
      codeLocation: "api/OrderController.java",
      failure:
        "저장은 됐는데 응답이 전달되지 않을 수 있습니다. 클라이언트는 실패로 보고 재시도하고, 서버에는 주문이 두 건 생깁니다. 멱등성 키가 이것도 막아 줍니다.",
      highlight: "db",
    },
    {
      id: "rr6",
      title: "알림은 기다리지 않음",
      actor: "주문 서비스",
      what: "알림 발송을 큐에 넘기고 응답을 먼저 돌려줍니다.",
      data: "주문 이벤트 → 큐.",
      codeLocation: "service/OrderService.java",
      failure:
        "여기까지 동기로 기다리면 알림 서버의 지연이 주문 응답 시간이 됩니다. 그리고 알림 발송이 실패했다고 주문을 실패시키는 것은 업무적으로도 틀립니다 — 주문은 이미 성사되었기 때문입니다.",
      highlight: "notify",
    },
  ],

  directory: {
    tree: [
      { path: "api/", depth: 0, kind: "dir", note: "들어오는 요청" },
      { path: "OrderController.java", depth: 1, kind: "file" },
      { path: "dto/", depth: 1, kind: "dir", note: "요청·응답 형식" },
      { path: "CreateOrderRequest.java", depth: 2, kind: "file" },
      { path: "OrderResponse.java", depth: 2, kind: "file" },
      { path: "service/", depth: 0, kind: "dir" },
      { path: "OrderService.java", depth: 1, kind: "file" },
      { path: "client/", depth: 0, kind: "dir", note: "나가는 요청" },
      { path: "InventoryClient.java", depth: 1, kind: "file" },
      { path: "PaymentClient.java", depth: 1, kind: "file" },
      { path: "RetryPolicy.java", depth: 1, kind: "file", note: "타임아웃·재시도" },
    ],
    rationale: [
      {
        title: "api/와 client/를 나누는 이유",
        detail:
          "들어오는 요청과 나가는 요청은 성격이 다릅니다. 들어오는 쪽은 우리가 계약을 정하고, 나가는 쪽은 상대의 계약을 따릅니다. 폴더가 나뉘면 '우리가 제공하는 것'과 '우리가 의존하는 것'이 한눈에 보입니다.",
      },
      {
        title: "dto/가 따로 있는 이유",
        detail:
          "요청·응답 형식을 도메인 모델과 섞으면 API 계약을 바꿀 때 도메인이 흔들리고, 반대로 도메인을 리팩터링할 때 API가 깨집니다. 분리하면 양쪽을 따로 바꿀 수 있습니다.",
      },
      {
        title: "RetryPolicy가 코드로 존재하는 이유",
        detail:
          "타임아웃과 재시도는 '설정'처럼 보이지만 사실 업무 결정입니다. 결제는 함부로 재시도하면 안 되고 조회는 재시도해도 됩니다. 이 구분을 코드로 드러내면 실수하기 어려워집니다.",
      },
    ],
    alternatives:
      "요청·응답을 실어 나르는 수단은 여럿입니다. HTTP가 가장 흔하고, gRPC도 요청·응답 방식입니다 — gRPC 문서는 네 가지 RPC 중 첫 번째를 \"Unary RPCs where the client sends a single request to the server and gets a single response back, just like a normal function call\"이라고 설명합니다. 같은 문서가 서버 스트리밍, 클라이언트 스트리밍, 양방향 스트리밍도 함께 정의하므로, gRPC가 요청·응답만 하는 것은 아닙니다. 선택 기준은 상대가 누구냐입니다 — 브라우저나 외부 파트너라면 HTTP, 내부 서비스 간이고 계약을 엄격히 관리하고 싶다면 gRPC가 자주 선택됩니다.",
    caveat:
      "폴더를 나눈다고 동기 호출의 비용이 사라지지 않습니다. 확인할 것은 '지금 기다리고 있는 호출 중에 기다릴 필요가 없는 것이 있는가'입니다. 응답에 담기지 않는 결과를 기다리고 있다면 — 알림, 로그 적재, 통계 집계 — 그것은 전부 응답 시간에 더해지는 순수한 비용입니다. 그리고 호출 사슬이 깊어질수록 이 비용이 곱해집니다. A가 B를 부르고 B가 C를 부르면, C의 지연이 A의 사용자에게 그대로 전달됩니다.",
  },

  code: {
    intro:
      "요청·응답 코드에서 중요한 것은 호출하는 법이 아니라 '실패를 어떻게 다루는가'입니다. 두 가지를 봅니다. ① 서버가 중복 요청을 걸러 내는 법 — 멱등성 키. ② 클라이언트가 타임아웃을 다루는 법 — 재시도해도 되는 것과 안 되는 것의 구분.",

    howToRun:
      "저장소는 메모리 구현을 쓰므로 DB 없이 바로 돌아갑니다. 중복 요청 처리를 확인하려면 같은 Idempotency-Key로 두 번 호출해 보세요 — 주문이 하나만 생기고 두 번째 응답이 첫 번째와 같아야 합니다.",
    omitted: [
      "인증·인가",
      "트랜잭션 경계 — 저장과 외부 호출이 한 트랜잭션에 묶이지 않는 문제",
      "서킷 브레이커",
      "입력 검증의 세부",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상 (jakarta.* 네임스페이스)",
        files: [
      {
        path: "api/OrderController.java",
        lang: "java",
        does:
          "주문 생성 요청을 받아 처리하고 응답을 돌려줍니다. 멱등성 키로 중복을 막습니다.",
        connects:
          "OrderService를 호출하고, 결과를 HTTP 상태 코드와 응답 본문으로 변환합니다.",
        principle:
          "두 가지가 요청·응답의 성격을 보여 줍니다. ① 멱등성 키 — RFC 9110은 \"A request method is considered 'idempotent' if the intended effect on the server of multiple identical requests with that method is the same as the effect for a single such request\"라고 정의하고, 멱등한 메서드로 \"PUT, DELETE, and the safe request methods\"를 듭니다. POST는 여기 없습니다. 그래서 POST로 주문을 만들면서 중복을 막으려면 멱등성을 직접 만들어야 하고, 그 수단이 키입니다. ② 상태 코드로 결과를 구분 — 재고 부족은 서버 오류가 아니라 요청과 현재 상태의 충돌이므로 409가 맞습니다. 500으로 뭉뚱그리면 클라이언트가 '재시도하면 될 일'과 '재시도해도 안 될 일'을 구분하지 못합니다.",
        production:
          "멱등성 키 저장소에 만료 정책이 필요합니다. 그리고 요청 본문이 같은지도 확인해야 합니다 — 같은 키로 다른 주문을 보내면 거절해야 하고, 그러지 않으면 키 충돌이 조용히 잘못된 결과를 만듭니다.",
        highlightLines: [18, 19, 20, 21, 22, 23],
        highlightNote:
          "POST가 멱등하지 않다는 사실과, 그래서 멱등성을 직접 만들어야 한다는 근거입니다.",
        code: `package com.example.oms.api;

import com.example.oms.service.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    /**
     * POST는 멱등하지 않다.
     * RFC 9110이 멱등하다고 정의한 것은
     * "PUT, DELETE, and the safe request methods" 뿐이다.
     * 그래서 중복을 막으려면 멱등성을 직접 만들어야 하고,
     * 그 수단이 클라이언트가 보내는 키다.
     */
    @PostMapping
    public ResponseEntity<OrderResponse> create(
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody CreateOrderRequest request) {
        OrderResult result = orderService.placeOrder(idempotencyKey, request.toCommand());

        return switch (result) {
            case OrderResult.Created c ->
                    ResponseEntity.status(HttpStatus.CREATED)
                            .body(OrderResponse.of(c.order()));

            // 이미 처리한 요청이면 첫 결과를 그대로 준다.
            case OrderResult.AlreadyProcessed a ->
                    ResponseEntity.ok(OrderResponse.of(a.order()));

            // 재고 부족은 서버 오류가 아니다.
            // 500으로 뭉뚱그리면 클라이언트가
            // "재시도하면 될 일"과 "안 될 일"을 구분하지 못한다.
            case OrderResult.OutOfStock o ->
                    ResponseEntity.status(HttpStatus.CONFLICT)
                            .body(OrderResponse.outOfStock(o.shortages()));

            case OrderResult.PaymentDeclined p ->
                    ResponseEntity.status(HttpStatus.PAYMENT_REQUIRED)
                            .body(OrderResponse.declined(p.reason()));
        };
    }
}`,
      },
      {
        path: "client/PaymentClient.java",
        lang: "java",
        does:
          "결제 서비스를 호출합니다. 타임아웃과 재시도 판단이 들어 있습니다.",
        connects:
          "OrderService가 호출합니다. 외부 결제사의 계약에 의존합니다.",
        principle:
          "핵심은 '타임아웃 = 실패'가 아니라는 점입니다. 응답을 못 받았을 뿐 서버는 처리했을 수 있습니다. RFC 9110은 멱등한 메서드를 \"distinguished because the request can be repeated automatically if a communication failure occurs before the client is able to read the server's response\"라고 설명하는데, 결제 요청(POST)은 멱등하지 않으므로 이 자동 재시도가 허용되지 않습니다. 그래서 코드가 두 갈래로 나뉩니다 — 멱등한 조회는 그냥 재시도하고, 결제는 먼저 조회해서 실제 상태를 확인한 뒤에만 재시도합니다. 이 구분을 코드로 드러내는 것이 이 클래스의 목적입니다.",
        production:
          "서킷 브레이커가 필요합니다. 결제사가 완전히 죽었을 때 모든 요청이 타임아웃까지 기다리면, 우리 서버의 스레드가 전부 묶여 다른 기능까지 멈춥니다. 그리고 재시도 간격에 지수 백오프와 지터를 넣어야 복구 중인 상대를 다시 쓰러뜨리지 않습니다.",
        highlightLines: [23, 24, 25, 26, 27, 28],
        highlightNote:
          "응답을 못 받았을 때 조회로 실제 상태를 확인하는 부분입니다. 결제 요청을 그냥 다시 보내면 안 되는 이유가 여기 있습니다.",
        code: `package com.example.oms.client;

import java.time.Duration;

public class PaymentClient {
    private static final Duration TIMEOUT = Duration.ofSeconds(5);

    private final HttpTransport http;

    public PaymentResult charge(String idempotencyKey, ChargeCommand cmd) {
        try {
            return http.post("/payments", cmd, TIMEOUT,
                    headers -> headers.put("Idempotency-Key", idempotencyKey));

        } catch (TimeoutException e) {
            // 타임아웃은 "실패"가 아니라 "모름"이다.
            // 결제가 승인되었을 수도 있다.
            return resolveUnknownState(idempotencyKey);
        }
    }

    /**
     * 응답을 못 받았을 때 실제 상태를 확인한다.
     * 조회(GET)는 멱등하므로 안전하게 재시도할 수 있다.
     * RFC 9110: 멱등한 메서드는 응답을 읽기 전 통신 실패가 나면
     * 자동 반복이 가능하다는 점에서 구별된다.
     * 반면 결제 요청(POST)은 그냥 다시 보내면 이중 결제가 된다.
     */
    private PaymentResult resolveUnknownState(String idempotencyKey) {
        for (int attempt = 0; attempt < 3; attempt++) {
            try {
                var status = http.get("/payments/" + idempotencyKey, TIMEOUT);
                if (status.exists()) {
                    return PaymentResult.from(status);
                }
                // 존재하지 않으면 실제로 접수되지 않은 것 — 재요청해도 안전하다.
                return PaymentResult.notAttempted();

            } catch (TimeoutException e) {
                sleepWithBackoff(attempt);
            }
        }
        // 끝내 확인하지 못했다. 사람이 개입해야 하는 상태로 남긴다.
        return PaymentResult.unknown();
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
        path: "api/orderRoutes.js",
        lang: "javascript",
        does:
          "Express 라우트. 같은 멱등성 키 처리와 상태 코드 구분을 JavaScript로 구현합니다.",
        connects:
          "orderService를 주입받아 호출하고, 결과를 HTTP 응답으로 바꿉니다.",
        principle:
          "라우트가 하는 일이 '변환'뿐이라는 점을 보세요 — 요청을 명령으로, 결과를 상태 코드로. 업무 판단은 서비스에 있습니다. 이 분리가 있으면 같은 서비스를 다른 입구(배치, 큐 소비자)에서도 쓸 수 있고, 없으면 HTTP를 거치지 않고는 주문을 만들 수 없게 됩니다.",
        production:
          "Express 5는 비동기 핸들러에서 던져진 예외를 에러 미들웨어로 전달하지만, 모든 경우에 의존하기보다 명시적으로 처리하는 편이 안전합니다. 그리고 요청 본문 크기 제한과 입력 검증이 필요합니다.",
        highlightLines: [7, 8, 9],
        highlightNote:
          "멱등성 키를 요구하는 입구입니다.",
        code: `'use strict';

const express = require('express');

function createOrderRoutes({ orderService }) {
  const router = express.Router();

  router.post('/orders', async (req, res, next) => {
    // 멱등성 키가 없으면 중복을 막을 방법이 없다.
    // 선택 사항으로 두면 결국 아무도 안 보낸다.
    const key = req.get('Idempotency-Key');
    if (!key) {
      return res.status(400).json({ error: 'IDEMPOTENCY_KEY_REQUIRED' });
    }

    try {
      const result = await orderService.placeOrder(key, req.body);

      switch (result.kind) {
        case 'created':
          return res.status(201).json({ orderId: result.order.id });
        case 'alreadyProcessed':
          // 같은 키로 다시 온 요청 — 첫 결과를 그대로 준다.
          return res.status(200).json({ orderId: result.order.id });
        case 'outOfStock':
          return res.status(409).json({
            error: 'OUT_OF_STOCK',
            shortages: result.shortages,
          });
        case 'paymentDeclined':
          return res.status(402).json({
            error: 'PAYMENT_DECLINED',
            reason: result.reason,
          });
        default:
          return next(new Error('UNEXPECTED_RESULT'));
      }
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createOrderRoutes };`,
      },
      {
        path: "service/orderService.js",
        lang: "javascript",
        does:
          "주문 흐름을 조립합니다. 어떤 호출을 기다리고 어떤 호출을 기다리지 않을지 결정합니다.",
        connects:
          "재고·결제 클라이언트와 저장소를 인자로 받습니다. HTTP를 모릅니다.",
        principle:
          "이 파일의 핵심은 마지막 두 줄입니다. 재고와 결제는 결과가 주문의 성패를 가르므로 await로 기다리지만, 알림은 기다리지 않고 큐에 넘깁니다. '응답이 필요한가'와 '지금 기다려야 하는가'는 다른 질문이고, 이 구분이 응답 시간을 결정합니다. 그리고 재고 확인과 배송지 검증처럼 서로 무관한 호출은 Promise.all로 동시에 보낼 수 있습니다 — 순서대로 부르면 두 호출의 시간이 더해지고, 동시에 부르면 느린 쪽의 시간만 듭니다.",
        production:
          "결제는 성공했는데 저장이 실패하는 경우의 보상 처리가 빠져 있습니다. 그리고 멱등성 검사와 주문 생성 사이에 다른 요청이 끼어들 수 있으므로, 실제로는 저장소의 조건부 쓰기로 막아야 합니다.",
        highlightLines: [12, 13, 14, 38, 39, 40],
        highlightNote:
          "서로 의존하지 않는 호출을 동시에 보내는 부분과, 응답 시간에 포함시키지 않을 일을 넘기는 부분입니다.",
        code: `'use strict';

function createOrderService({ orders, inventory, payment, eventBus, idempotency }) {
  async function placeOrder(idempotencyKey, input) {
    const previous = await idempotency.find(idempotencyKey);
    if (previous) {
      return { kind: 'alreadyProcessed', order: previous };
    }

    // 재고 확인과 배송지 검증은 서로 무관하다.
    // 순서대로 부르면 두 호출의 시간이 더해지고,
    // 동시에 부르면 느린 쪽의 시간만 든다.
    const [stock, address] = await Promise.all([
      inventory.check(input.lines),
      validateAddress(input.shippingAddress),
    ]);

    if (!stock.sufficient) {
      return { kind: 'outOfStock', shortages: stock.shortages };
    }
    if (!address.valid) {
      return { kind: 'invalidAddress', reason: address.reason };
    }

    // 결제는 결과를 알아야 다음을 정할 수 있다 — 기다린다.
    const charge = await payment.charge(idempotencyKey, {
      amount: totalOf(input.lines),
      method: input.paymentMethod,
    });
    if (!charge.approved) {
      return { kind: 'paymentDeclined', reason: charge.reason };
    }

    const order = await orders.save({ ...input, paymentId: charge.id });
    await idempotency.remember(idempotencyKey, order);

    // 알림은 결과가 주문의 성패를 바꾸지 않는다.
    // 기다리지 않고 넘긴다.
    // 여기서 await 하면 알림 서버의 지연이 주문 응답 시간이 된다.
    eventBus.publish('order.placed', { orderId: order.id });

    return { kind: 'created', order };
  }

  return { placeOrder };
}

module.exports = { createOrderService };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "slow-dependency",
      trigger:
        "재고 서비스의 응답이 느려져 주문 응답 시간이 3초를 넘기 시작했습니다.",
      before:
        "주문 서비스가 재고를 동기로 호출하고 결과를 기다립니다.",
      impactPoint: "호출 방식과 타임아웃 정책.",
      touched: [
        {
          path: "client/InventoryClient",
          why: "타임아웃을 조정하고, 실패 시의 대체 동작을 정합니다.",
        },
        {
          path: "service/OrderService",
          why: "재고 확인 실패를 어떻게 다룰지 결정합니다.",
        },
      ],
      untouched: [
        {
          path: "api/ 계약",
          why: "클라이언트에게 보이는 형식은 그대로입니다.",
        },
      ],
      caveat:
        "여기서 '비동기로 바꾸면 된다'는 답이 자주 나오는데, 그러면 문제의 성격이 바뀝니다. 재고 확인을 비동기로 돌리면 주문은 빨리 접수되지만 '재고가 없었습니다'를 나중에 알리게 되고, 이미 결제까지 했다면 환불해야 합니다. 즉 기술 문제를 업무 문제로 옮기는 선택이며, 그 결정은 개발팀 혼자 할 수 없습니다. 대안을 순서대로 보면 — ① 무관한 호출을 동시에 보내 시간을 줄인다(가장 싸고 부작용이 없습니다) ② 재고 데이터를 미리 받아 두어 호출 자체를 없앤다(정확도가 떨어지는 대신 빠릅니다) ③ 타임아웃 시 낙관적으로 통과시키고 나중에 보정한다(업무 합의 필요) ④ 전체를 비동기로 바꾼다(가장 큰 변경). 대부분은 ①에서 상당 부분 해결됩니다.",
      condition:
        "호출들이 서로 독립적일 것. 재고 확인 결과가 결제 금액에 영향을 준다면 동시에 보낼 수 없습니다.",
      versus:
        "이벤트 기반이었다면 애초에 이런 지연이 사용자에게 보이지 않습니다. 대신 '지금 됐는지'를 알 수 없고, 실패 시 보상 처리가 필요합니다. 둘 중 무엇이 나은지는 업무가 정합니다.",
    },
    {
      id: "cascading-failure",
      trigger:
        "결제사 장애로 모든 결제 호출이 타임아웃까지 기다리게 되었고, 주문뿐 아니라 주문 조회까지 응답하지 않습니다.",
      before:
        "결제 호출에 5초 타임아웃이 걸려 있습니다.",
      impactPoint: "자원 격리.",
      touched: [
        {
          path: "client/PaymentClient",
          why: "서킷 브레이커를 추가해 연속 실패 시 즉시 거절합니다.",
        },
        {
          path: "인프라 설정",
          why: "결제 호출용 스레드 풀이나 연결 풀을 따로 둡니다.",
        },
      ],
      untouched: [
        {
          path: "service/OrderService의 업무 로직",
          why: "흐름 자체는 그대로이고, 실패를 더 빨리 알게 될 뿐입니다.",
        },
      ],
      caveat:
        "이것이 동기 호출의 가장 중요한 함정입니다. 주문 조회는 결제와 아무 상관이 없는데도 함께 멈춥니다 — 결제를 기다리는 요청들이 서버의 스레드나 연결을 전부 차지했기 때문입니다. 느린 호출 하나가 자원을 점유하면 그 서버의 모든 기능이 영향을 받고, 이 현상은 호출 사슬을 따라 위로 번집니다. 그래서 타임아웃만으로는 부족하고, 실패가 반복되면 아예 시도하지 않는 장치(서킷 브레이커)와 자원을 분리하는 장치(격벽)가 함께 필요합니다. 참고로 타임아웃을 짧게 잡는 것은 해결이 아닙니다 — 멀쩡한 요청까지 실패하게 만들 뿐입니다.",
      condition:
        "느린 호출과 빠른 호출이 자원을 공유하지 않을 것.",
      versus:
        "메시지 큐 기반이라면 결제사 장애 시 메시지가 큐에 쌓일 뿐 호출자는 영향을 받지 않습니다. 대신 처리가 언제 끝날지 모르고, 밀린 메시지를 어떻게 소화할지가 새 문제가 됩니다.",
    },
  ],

  pros: [
    {
      claim: "흐름을 읽는 순서대로 이해할 수 있습니다",
      because:
        "코드가 호출하고 결과를 받아 다음을 하는 구조라 추적이 쉽습니다. 디버깅할 때 한 요청의 전체 경로를 따라갈 수 있고, 스택 트레이스가 의미를 갖습니다. 이 단순함은 과소평가되는 가치입니다.",
      unless:
        "호출 사슬이 깊어지면 '어디서 느려졌는지'를 아는 데 분산 추적이 필요해집니다.",
    },
    {
      claim: "결과를 바로 알 수 있습니다",
      because:
        "성공·실패와 그 이유가 응답에 담겨 옵니다. 사용자에게 즉시 알릴 수 있고, 실패하면 바로 되돌릴 수 있습니다. 업무적으로 '지금 확정되어야 하는' 처리에 필수적입니다.",
      unless:
        "타임아웃이 나면 결과를 모르는 상태가 됩니다. 이 경우를 다루는 것이 설계의 큰 부분입니다.",
    },
    {
      claim: "일관성을 유지하기 쉽습니다",
      because:
        "호출이 끝난 시점에 상태가 확정됩니다. 최종 일관성을 다룰 필요가 없고, 한 프로세스 안이라면 트랜잭션으로 묶을 수도 있습니다.",
      unless:
        "여러 서비스를 거치면 각 호출이 별개 트랜잭션이므로, 중간 실패 시 보상이 필요한 것은 마찬가지입니다.",
    },
    {
      claim: "운영 도구와 관행이 성숙합니다",
      because:
        "HTTP 기반이면 로그, 모니터링, 디버깅 도구가 이미 다 있습니다. 상태 코드만 봐도 무슨 일이 있었는지 짐작할 수 있고, 새로 온 사람도 익숙합니다.",
      unless: "",
    },
  ],

  cons: [
    {
      claim: "호출하는 쪽이 상대의 지연에 직접 묶입니다",
      because:
        "응답을 기다리는 동안 자원이 점유됩니다. 상대가 느려지면 나도 느려지고, 그 지연이 호출 사슬을 따라 위로 번집니다. 결국 아무 상관 없는 기능까지 영향을 받습니다.",
      unless:
        "서킷 브레이커와 자원 격벽으로 완화할 수 있습니다. 다만 그 장치들 자체가 복잡도입니다.",
    },
    {
      claim: "상대가 살아 있어야 처리할 수 있습니다",
      because:
        "동기 호출은 양쪽이 동시에 가용해야 성립합니다. 상대가 점검 중이면 우리 기능도 멈춥니다.",
      unless:
        "결과를 기다릴 필요가 없는 처리라면 큐로 넘겨 상대의 가용성과 분리할 수 있습니다.",
    },
    {
      claim: "타임아웃이 나면 결과를 알 수 없습니다",
      because:
        "응답을 못 받았을 뿐 상대는 처리했을 수 있습니다. 그냥 재시도하면 중복 처리가 되고, 포기하면 처리된 것을 놓칩니다. RFC 9110이 멱등성을 중요한 개념으로 다루는 이유가 여기 있는데, POST는 멱등하지 않으므로 멱등성 키를 직접 만들어야 합니다.",
      unless:
        "조회로 상태를 확인할 수 있는 경로가 계약에 있으면 안전하게 복구할 수 있습니다.",
    },
    {
      claim: "호출하는 쪽이 상대를 알아야 합니다",
      because:
        "누구를 부를지 코드에 적혀 있습니다. 새로운 쪽이 이 사건에 관심을 가지면 호출하는 코드를 고쳐야 하고, 관심을 갖는 쪽이 늘수록 호출 코드가 길어집니다.",
      unless:
        "그 결과가 실제로 필요하다면 이것은 단점이 아니라 정확한 표현입니다. 모르는 편이 나은 경우에만 비용입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "결과를 알아야 다음을 결정할 수 있을 때",
        why: "재고가 있어야 결제로 넘어가고, 결제가 되어야 주문이 확정됩니다. 판단에 필요한 정보가 호출 결과로만 얻어진다면 기다리는 것이 맞습니다.",
      },
      {
        case: "사용자가 화면 앞에서 기다리고 있을 때",
        why: "'됐습니다 / 안 됐습니다'를 지금 말해 줘야 하는 경우입니다. 조회는 거의 항상 여기 해당합니다.",
      },
      {
        case: "실패 시 즉시 되돌려야 할 때",
        why: "결과를 알아야 보상할 수 있습니다. 비동기로 처리하면 실패를 나중에 알게 되고, 그 사이에 다음 단계가 진행되어 되돌릴 것이 늘어납니다.",
      },
      {
        case: "시스템이 아직 단순할 때",
        why: "복잡한 메커니즘 없이 동작하고, 문제가 생겼을 때 원인을 찾기 쉽습니다. 이 단순함은 작은 팀에서 특히 큰 가치입니다.",
      },
    ],
    overkillWhen: [
      {
        case: "결과가 호출자의 판단을 바꾸지 않을 때",
        why: "알림 발송, 로그 적재, 통계 집계가 대표적입니다. 기다리는 시간이 순수한 비용이고, 상대의 장애가 우리 기능을 멈추게 합니다.",
      },
      {
        case: "처리가 오래 걸릴 때",
        why: "대량 데이터 처리나 외부 배치 연동은 응답을 기다릴 수 없습니다. 접수만 응답하고 결과는 따로 알리는 방식이 맞습니다.",
      },
      {
        case: "한 사건에 관심 갖는 쪽이 계속 늘어날 때",
        why: "주문이 생겼을 때 알림·통계·재고·추천이 모두 반응해야 한다면, 호출 코드가 계속 길어집니다. 이벤트를 발행하고 각자 구독하는 편이 낫습니다.",
      },
      {
        case: "상대의 가용성을 신뢰할 수 없을 때",
        why: "외부 시스템이 자주 점검하거나 불안정하면, 동기 호출은 그 불안정을 그대로 물려받습니다.",
      },
    ],
    teamNeeds:
      "특별한 전제가 거의 없습니다. 그래서 기본값으로 삼기 좋습니다. 다만 세 가지는 처음부터 지켜야 합니다 — ① 모든 외부 호출에 타임아웃을 건다(기본값에 맡기면 대개 너무 깁니다) ② 쓰기 요청에 멱등성 키를 둔다 ③ 상태 코드로 '재시도 가능한 실패'와 '재시도해도 안 되는 실패'를 구분한다. 셋 다 나중에 넣기보다 처음에 넣는 편이 훨씬 쌉니다.",
    smallProjectCost:
      "비용이 거의 없고, 대부분의 경우 올바른 출발점입니다. 요청·응답으로 시작해서 '여기는 기다릴 필요가 없다'는 지점이 드러나면 그때 그 부분만 비동기로 옮기는 순서가 자연스럽습니다. 반대로 처음부터 전부 이벤트 기반으로 만들면, 단순한 조회조차 추적하기 어려워집니다.",
  },

  misconceptions: [
    {
      claim: "요청·응답은 구식이고 이벤트 기반이 더 발전된 방식이다.",
      verdict: "아니요",
      explanation:
        "둘은 발전 단계가 아니라 서로 다른 용도의 도구입니다. '결과를 알아야 다음을 정할 수 있는' 처리에는 요청·응답이 맞고, '사건을 알리고 각자 반응하면 되는' 처리에는 이벤트가 맞습니다. 실제 시스템은 거의 항상 둘을 섞어 씁니다 — 주문 조회는 요청·응답, 주문 후 알림은 이벤트. 모든 것을 이벤트로 바꾸면 '지금 이게 성공했나'를 아는 비용이 급격히 올라가고, 단순한 조회조차 추적이 어려워집니다.",
    },
    {
      claim: "타임아웃이 나면 요청이 실패한 것이다.",
      verdict: "아니요",
      explanation:
        "타임아웃은 '실패'가 아니라 '모름'입니다. 상대가 요청을 받아 처리까지 마쳤는데 응답만 늦었을 수 있습니다. 그래서 그냥 재시도하면 이중 결제나 중복 주문이 생깁니다. RFC 9110이 멱등한 메서드를 따로 다루는 이유가 이것인데, 멱등한 것은 \"PUT, DELETE, and the safe request methods\"뿐이고 POST는 포함되지 않습니다. 쓰기 요청을 안전하게 재시도하려면 멱등성 키를 실어 보내거나, 조회로 실제 상태를 확인한 뒤 판단해야 합니다.",
    },
    {
      claim: "비동기로 만들면 응답이 빨라진다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "사용자가 받는 첫 응답은 빨라집니다. 하지만 전체 처리 시간이 줄어드는 것은 아니고, '언제 끝났는지 어떻게 알릴 것인가'라는 새 문제가 생깁니다. 그리고 실패했을 때 되돌릴 범위가 늘어납니다 — 이미 결제까지 진행된 뒤에 재고 부족을 발견하면 환불해야 합니다. 응답 시간이 문제라면 먼저 확인할 것은 '서로 무관한 호출을 순서대로 부르고 있지 않은가'입니다. 동시에 보내는 것만으로 해결되는 경우가 많고, 부작용도 없습니다.",
    },
    {
      claim: "REST가 곧 요청·응답이고, gRPC는 다른 방식이다.",
      verdict: "아니요",
      explanation:
        "gRPC도 요청·응답을 합니다. gRPC 문서는 네 가지 RPC 중 첫 번째를 \"Unary RPCs where the client sends a single request to the server and gets a single response back, just like a normal function call\"이라고 설명합니다. 다른 점은 전달 방식과 계약 정의 방식이지 상호작용 모델이 아닙니다. 다만 gRPC는 스트리밍도 지원하므로 요청·응답만 하는 것은 아닙니다 — 서버 스트리밍, 클라이언트 스트리밍, 양방향 스트리밍이 함께 정의되어 있습니다.",
    },
  ],

  related: [
    {
      slug: "event-driven",
      relation:
        "대립이 아니라 다른 용도입니다. 결과가 필요하면 요청·응답, 알리기만 하면 되면 이벤트.",
    },
    {
      slug: "message-queue",
      relation:
        "오래 걸리는 처리를 큐로 넘기고 요청은 바로 응답하는 조합이 흔합니다.",
    },
    {
      slug: "api-gateway",
      relation:
        "여러 요청·응답 서비스 앞에 두어 진입점을 하나로 모읍니다.",
    },
    {
      slug: "saga",
      relation:
        "여러 서비스에 걸친 요청·응답 사슬에서 중간 실패를 다루는 방법입니다.",
    },
    {
      slug: "layered",
      relation:
        "요청이 들어와 응답이 나가는 구조와 층 구조가 자연스럽게 맞물립니다.",
    },
  ],

  takeaways: [
    "요청 하나에 응답 하나가 짝을 이루고, 호출한 쪽이 그 결과로 다음을 판단합니다. 가장 단순하고 추적하기 쉬운 방식입니다.",
    "기준은 '결과가 내 다음 판단을 바꾸는가'입니다. 바꾸지 않는 호출까지 기다리면 응답 시간만 늘어납니다.",
    "타임아웃은 실패가 아니라 '모름'입니다. 멱등하지 않은 요청을 그냥 재시도하면 중복 처리가 생깁니다.",
    "동기 호출의 가장 큰 위험은 자원 점유입니다. 느린 호출 하나가 서버의 스레드를 묶으면 상관없는 기능까지 멈춥니다.",
    "이벤트 기반과 대립하지 않습니다. 한 시스템 안에서 경로마다 나눠 쓰는 것이 정상입니다.",
  ],

  quiz: [
    {
      question:
        "결제 API 호출이 타임아웃되었습니다. RFC 9110의 멱등성 정의에 비추어 가장 올바른 대응은?",
      options: [
        "POST도 재시도하면 되므로 같은 요청을 다시 보낸다.",
        "타임아웃은 '모름'이므로, 조회 API로 실제 결제 상태를 확인한 뒤 접수되지 않았을 때만 재요청한다.",
        "실패로 처리하고 사용자에게 오류를 보여 준다.",
        "타임아웃 값을 늘려서 다시 호출한다.",
      ],
      answerIndex: 1,
      explanation:
        "RFC 9110은 멱등한 메서드로 \"PUT, DELETE, and the safe request methods\"를 들고, POST는 여기 포함되지 않습니다. 멱등한 메서드가 특별한 이유는 응답을 읽기 전에 통신 실패가 나면 자동으로 반복할 수 있다는 점인데, POST에는 그 보장이 없습니다. 그래서 그냥 재시도하면(첫 번째) 이중 결제가 됩니다. 바로 실패 처리하는 것(세 번째)도 위험합니다 — 결제는 승인됐는데 주문이 없는 상태가 남습니다. 조회는 멱등하므로 안전하게 확인할 수 있고, 그래서 외부 결제 계약에 상태 조회 경로가 있는지 확인하는 것이 설계 단계의 중요한 일입니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "주문 생성 API가 재고 확인, 배송지 검증, 결제, 알림 발송을 모두 동기로 호출하고 있습니다. 응답 시간을 줄이기 위해 가장 먼저 할 일은?",
      options: [
        "전체를 이벤트 기반으로 바꾼다.",
        "알림 발송을 기다리지 않게 하고, 서로 무관한 재고 확인과 배송지 검증을 동시에 호출한다.",
        "모든 타임아웃을 1초로 줄인다.",
        "결제를 비동기로 바꾼다.",
      ],
      answerIndex: 1,
      explanation:
        "알림 결과는 주문의 성패를 바꾸지 않으므로 기다릴 이유가 없고, 기다리면 알림 서버의 지연이 그대로 주문 응답 시간이 됩니다. 재고 확인과 배송지 검증은 서로 독립적이므로 동시에 보내면 두 시간이 더해지지 않고 느린 쪽의 시간만 듭니다. 이 둘은 부작용 없이 효과가 크고, 업무 합의도 필요 없습니다. 타임아웃을 줄이는 것(세 번째)은 멀쩡한 요청까지 실패하게 만듭니다. 결제를 비동기로 바꾸면(네 번째) 실패를 나중에 알게 되어 환불 처리가 필요해지므로, 기술 문제를 업무 문제로 옮기는 선택입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
    {
      question:
        "결제사 장애로 결제 호출이 모두 타임아웃되자, 결제와 무관한 주문 조회 API까지 응답하지 않았습니다. 원인은?",
      options: [
        "결제 서비스와 조회 서비스가 같은 DB를 쓰기 때문이다.",
        "결제 응답을 기다리는 요청들이 서버의 스레드와 연결을 점유해, 다른 요청이 처리될 자원이 남지 않았기 때문이다.",
        "타임아웃 값이 너무 짧았기 때문이다.",
        "HTTP가 무상태 프로토콜이기 때문이다.",
      ],
      answerIndex: 1,
      explanation:
        "동기 호출은 응답을 기다리는 동안 자원을 점유합니다. 결제가 5초씩 걸리면 그 요청들이 스레드를 5초간 붙잡고, 요청이 계속 들어오면 가용 스레드가 바닥납니다. 그때는 1밀리초면 끝날 조회 요청도 차례를 기다리다 함께 실패합니다. 이것이 동기 호출에서 장애가 번지는 전형적인 경로이고, 타임아웃만으로는 막을 수 없습니다 — 연속 실패 시 아예 시도하지 않는 서킷 브레이커와, 호출별로 자원을 나누는 격벽이 함께 필요합니다. 타임아웃을 줄이는 것(세 번째)은 점유 시간을 줄일 뿐 근본 해결이 아니고, 멀쩡한 요청의 실패를 늘립니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
  ],

  sources: [
    {
      title: "RFC 9110: HTTP Semantics",
      author: "R. Fielding, M. Nottingham, J. Reschke (편집) · IETF · 2022-06",
      url: "https://www.rfc-editor.org/rfc/rfc9110.html",
      helpsWith:
        "HTTP의 요청·응답 모델과 멱등성 설명의 근거입니다. HTTP의 정의 \"a stateless application-level request/response protocol that uses extensible semantics and self-descriptive messages\", 멱등성의 정의 \"A request method is considered 'idempotent' if the intended effect on the server of multiple identical requests with that method is the same as the effect for a single such request\", 멱등한 메서드 목록 \"Of the request methods defined by this specification, PUT, DELETE, and the safe request methods are idempotent\", 그리고 멱등한 메서드가 구별되는 이유 — 응답을 읽기 전 통신 실패가 발생하면 요청을 자동으로 반복할 수 있다는 점 — 을 인용했습니다. POST가 멱등 목록에 없다는 사실이 이 페이지의 멱등성 키 설명 전체의 근거입니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "gRPC Core concepts, architecture and lifecycle",
      author: "gRPC 공식 문서 · CNCF",
      url: "https://grpc.io/docs/what-is-grpc/core-concepts/",
      helpsWith:
        "요청·응답이 HTTP만의 것이 아니라는 설명의 근거입니다. 단항 RPC의 정의 \"Unary RPCs where the client sends a single request to the server and gets a single response back, just like a normal function call\"을 인용했고, 같은 문서가 서버 스트리밍·클라이언트 스트리밍·양방향 스트리밍도 함께 정의한다는 점도 확인했습니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "Asynchronous Request-Reply pattern",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply",
      helpsWith:
        "오래 걸리는 처리를 요청·응답 안에서 다루는 방법을 확인하는 데 참고했습니다. 요청을 즉시 접수로 응답하고 진행 상태를 따로 조회하게 하는 구성이, 이 페이지의 '처리가 오래 걸릴 때는 요청·응답이 과하다'는 서술의 배경입니다.",
      checkedOn: "2026-12-08",
      kind: "기업 엔지니어링 문서",
    },
    {
      title: "Express 공식 홈페이지",
      author: "Express · OpenJS Foundation",
      url: "https://expressjs.com/",
      helpsWith:
        "JavaScript 예제가 기준으로 삼은 Express 버전(홈페이지 표기 5.3.0)을 확인했습니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
  ],
};
