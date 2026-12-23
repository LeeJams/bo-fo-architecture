import type { Architecture } from "../types";

export const serverless: Architecture = {
  slug: "serverless",
  title: "서버리스 아키텍처",
  englishTitle: "Serverless Architecture",
  domain: "backend",
  category: "system",
  difficulty: "core",
  concern: "deployment",
  readingMinutes: 14,

  oneLiner:
    "서버 인프라 관리를 제공자에게 맡기고 관리형 서비스나 함수 실행 환경을 이용해 애플리케이션을 구성하는 방식입니다.",
  solves:
    "요청이 없을 때도 서버를 켜 두고, 트래픽이 몰리면 급히 늘리고, OS와 런타임을 계속 패치해야 하는 운영 부담을 줄이려 합니다.",
  coreIdea:
    "관리형 서비스로 인증과 저장 등을 맡기는 BaaS와, 이벤트에 반응하는 코드를 실행하는 FaaS가 있습니다. 여기서는 주문 이벤트로 알림 함수를 실행하는 FaaS를 살펴봅니다. 다음 호출이 같은 실행 환경을 쓴다는 보장이 없으므로 발송 기록은 외부 저장소에 둡니다.",
  classificationNote:
    "서버리스는 시스템 구성과 배포에 관한 선택입니다. 애플리케이션 내부를 어떻게 짜는지는 따로 결정합니다 — 함수 안에 레이어드를 둘 수도, 헥사고날의 포트와 어댑터를 둘 수도 있습니다. 그리고 이름과 달리 서버가 없는 것이 아닙니다. Roberts의 정의는 \"without managing your own server systems or your own long-lived server applications\"입니다 — 없어진 것은 서버가 아니라 우리가 서버를 관리하는 일입니다.",
  combinesWith: [
    {
      slug: "event-driven",
      note: "FaaS 함수는 \"typically triggered by event types defined by the provider\"이므로 이벤트 기반 처리와 자연스럽게 맞물립니다.",
    },
    {
      slug: "api-gateway",
      note: "Roberts: \"Most providers also allow functions to be triggered as a response to inbound HTTP requests; typically in some kind of API gateway.\"",
    },
    {
      slug: "message-queue",
      note: "큐에 쌓인 메시지를 트리거로 함수가 깨어나는 구성이 흔합니다.",
    },
    {
      slug: "microservices",
      note: "함께 쓸 수 있지만 같은 것은 아닙니다. 배포 단위의 크기와 수명이 다릅니다.",
    },
  ],

  why: {
    scenario:
      "OMS에 주문 알림 기능을 추가합니다. 주문이 생기면 고객에게 메일과 문자를 보냅니다. 그런데 이 일은 하루 중 대부분 할 게 없다가 저녁 시간대에 몰립니다. 그리고 쇼핑몰 프로모션이 있는 날에는 평소의 서른 배가 들어옵니다. 이 기능 하나를 위해 서버를 한 대 더 띄우면 하루 중 대부분은 놀고, 프로모션 날에는 터집니다.",
    painPoints: [
      {
        title: "쓰지 않는 시간에도 비용이 듭니다",
        detail:
          "서버는 요청이 없어도 켜져 있습니다. 하루에 몇 분만 일하는 기능도 24시간치 서버 비용을 냅니다.",
      },
      {
        title: "급격한 증가에 손으로 대응해야 합니다",
        detail:
          "프로모션 공지를 보고 미리 서버를 늘리고, 끝나면 줄입니다. 예측이 틀리면 장애가 나거나 비용이 샙니다.",
      },
      {
        title: "운영 작업이 기능 수만큼 늘어납니다",
        detail:
          "OS 패치, 런타임 업그레이드, 모니터링 설정, 배포 파이프라인 — 작은 기능 하나에도 같은 세트가 필요합니다.",
      },
      {
        title: "쓰지도 않을 기반을 직접 만듭니다",
        detail:
          "인증, 파일 저장, 알림 발송 같은 것은 이미 잘 만들어진 서비스가 있습니다. 그런데 서버를 직접 운영하면 그 위에 비슷한 것을 또 짓게 됩니다. Roberts가 서버리스의 첫 갈래로 BaaS를 든 이유가 이것입니다.",
      },
    ],
    resolution:
      "주문 알림을 함수로 배포하면 제공자가 이벤트에 맞춰 실행 환경을 준비하고 확장합니다. 개발자는 언제 함수를 호출할지, 실패하면 어떻게 재시도할지, 발송 상태를 어디에 기록할지 정합니다. 최대 동시 실행 수와 처리 기한도 확인해야 합니다.",
  },

  components: [
    {
      name: "FaaS 함수",
      role:
        "우리가 쓰는 코드입니다. \"stateless compute containers that are event-triggered, ephemeral (may only last for one invocation), and fully managed by a third party.\" 특정 프레임워크를 강요받지 않습니다 — \"FaaS offerings do not require coding to a specific framework or library.\"",
      notResponsibleFor: [
        "자기 수명 관리 — 언제 깨어나고 언제 사라질지는 제공자가 정합니다",
        "확장 — \"Horizontal scaling is completely automatic, elastic, and managed by the provider\"",
        "호출 간 상태 보존",
      ],
      connects:
        "이벤트 소스가 호출하고, 함수는 외부 저장소와 다른 서비스를 호출합니다.",
      inOms:
        "주문 생성 이벤트를 받아 알림을 발송하는 함수. 또는 업로드된 상품 이미지를 리사이즈하는 함수.",
    },
    {
      name: "이벤트 소스 (트리거)",
      role:
        "함수를 깨우는 것입니다. Roberts: \"Functions in FaaS are typically triggered by event types defined by the provider.\" 즉 트리거의 종류는 우리가 아니라 제공자가 정합니다.",
      notResponsibleFor: ["업무 판단"],
      connects:
        "메시지 큐, 저장소 변경, 스케줄, 그리고 API 게이트웨이를 통한 HTTP 요청이 대표적입니다.",
      inOms:
        "주문 테이블 변경, 주문 이벤트 큐, 매시간 실행되는 스케줄, 이미지 업로드.",
    },
    {
      name: "API 게이트웨이",
      role:
        "HTTP 요청을 함수 호출로 바꿉니다. Roberts: \"An API Gateway is an HTTP server where routes and endpoints are defined in configuration, and each route is associated with a resource to handle that route.\" 그리고 \"Most providers also allow functions to be triggered as a response to inbound HTTP requests; typically in some kind of API gateway.\"",
      notResponsibleFor: ["업무 로직 — 여기 두면 설정 안에 로직이 숨습니다"],
      connects: "클라이언트와 함수 사이에 있습니다.",
      inOms: "모바일 앱의 주문 조회 요청을 조회 함수로 보냅니다.",
    },
    {
      name: "외부 상태 저장소",
      role:
        "함수가 가질 수 없는 상태를 보관합니다. FaaS 함수는 로컬 상태에 큰 제약이 있어서, 호출을 넘어 유지해야 하는 상태는 함수 바깥으로 빼야 합니다.",
      notResponsibleFor: [],
      connects:
        "함수가 호출될 때마다 여기서 읽고 씁니다. 함수 인스턴스의 메모리나 디스크를 믿을 수 없기 때문입니다.",
      inOms: "관리형 데이터베이스, 객체 저장소, 캐시.",
    },
    {
      name: "BaaS — 관리형 백엔드 서비스",
      role:
        "서버 로직과 상태를 대신 관리하는 외부 서비스입니다. Roberts의 첫 갈래이고, 인증 서비스나 클라이언트에서 직접 접근 가능한 데이터베이스가 예로 들립니다.",
      notResponsibleFor: ["우리 고유의 업무 규칙"],
      connects:
        "리치 클라이언트가 직접 호출하기도 합니다 — \"typically 'rich client' applications—think single page web apps, or mobile apps.\"",
      inOms:
        "고객 로그인을 인증 서비스에 맡기고, 상품 이미지를 객체 저장소에 직접 올립니다.",
    },
  ],

  diagram: {
    runtimeHeading: "주문 이벤트가 도착하면 알림 함수가 실행됩니다.",
    dependencyHeading: "함수가 끝나도 필요한 정보는 외부 저장소에 둡니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "client",
        id: "client",
        label: "모바일 앱 · 웹",
        shortLabel: "앱 · 웹",
        sublabel: "리치 클라이언트",
        kind: "external",
        col: 0,
        row: 1,
        detail:
          "BaaS 모델에서는 클라이언트가 일부 서비스를 직접 호출합니다. Roberts가 든 예가 \"'rich client' applications—think single page web apps, or mobile apps\"입니다.",
      },
      {
        icon: "lock",
        id: "auth",
        label: "인증 서비스",
        sublabel: "BaaS",
        kind: "external",
        col: 1,
        row: 0,
        detail:
          "우리가 만들지 않고 쓰는 외부 서비스입니다. 서버리스의 첫 갈래 — 서버 로직과 상태를 제3자에게 맡기는 쪽입니다.",
      },
      {
        icon: "router",
        id: "gateway",
        label: "API 게이트웨이",
        shortLabel: "게이트웨이",
        sublabel: "HTTP → 함수 호출",
        kind: "inbound",
        col: 1,
        row: 1,
        detail:
          "\"An API Gateway is an HTTP server where routes and endpoints are defined in configuration, and each route is associated with a resource to handle that route.\" 라우팅이 코드가 아니라 설정에 있다는 점이 특징이고, 그래서 여기에 변환이나 분기를 많이 넣으면 설정 속에 로직이 숨습니다.",
      },
      {
        icon: "queue",
        id: "queue",
        label: "주문 이벤트 큐",
        sublabel: "트리거",
        kind: "inbound",
        col: 1,
        row: 2,
        detail:
          "\"Functions in FaaS are typically triggered by event types defined by the provider.\" 트리거의 종류를 제공자가 정한다는 점이 제약이자 편의입니다.",
      },
      {
        icon: "search",
        id: "fn-query",
        label: "주문 조회 함수",
        shortLabel: "주문 조회",
        sublabel: "ephemeral",
        kind: "core",
        col: 2,
        row: 1,
        detail:
          "요청이 올 때 깨어나 응답하고 사라질 수 있습니다. 한 번 호출로 끝날 수 있으므로 호출 사이에 무엇도 기억하지 못한다고 가정해야 합니다.",
      },
      {
        icon: "bell",
        id: "fn-notify",
        label: "알림 발송 함수",
        shortLabel: "알림 발송",
        sublabel: "ephemeral",
        kind: "core",
        col: 2,
        row: 2,
        detail:
          "큐에 메시지가 들어오면 깨어납니다. 같은 메시지가 두 번 전달될 수 있으므로 멱등성이 필요합니다 — 두 번 깨어나도 메일이 두 통 가지 않아야 합니다.",
      },
      {
        icon: "image",
        id: "fn-image",
        label: "이미지 처리 함수",
        shortLabel: "이미지 처리",
        sublabel: "ephemeral",
        kind: "core",
        col: 2,
        row: 3,
        detail:
          "객체 저장소에 파일이 올라오면 깨어납니다. 이런 간헐적이고 독립적인 작업이 FaaS에 가장 잘 맞는 형태입니다.",
      },
      {
        icon: "db",
        id: "db",
        label: "관리형 DB",
        sublabel: "외부 상태",
        kind: "store",
        col: 3,
        row: 1,
        detail:
          "함수는 로컬 상태에 큰 제약이 있으므로 호출을 넘어 유지할 상태는 전부 바깥에 있어야 합니다. 이 제약이 FaaS 설계의 출발점입니다.",
      },
      {
        icon: "repo",
        id: "objstore",
        label: "객체 저장소",
        shortLabel: "파일 저장",
        sublabel: "외부 상태 + 트리거",
        kind: "store",
        col: 3,
        row: 3,
        detail:
          "저장소이면서 동시에 이벤트 소스입니다. 파일이 올라오면 그 자체가 함수를 깨우는 사건이 됩니다.",
      },
    ],
    groups: [
      {
        shortLabel: "관리형 인프라",
        label: "제공자가 운영 — 우리가 관리하지 않음",
        fromCol: 2,
        toCol: 3,
        fromRow: 1,
        toRow: 3,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "client", to: "auth", kind: "runtime", label: "직접 호출" },
      { from: "client", to: "gateway", kind: "runtime", label: "HTTP" },
      { from: "gateway", to: "fn-query", kind: "runtime", label: "함수 호출" },
      { from: "queue", to: "fn-notify", kind: "async", label: "이벤트 트리거" },
      { from: "objstore", to: "fn-image", kind: "async", label: "업로드 트리거" },
      { from: "fn-query", to: "db", kind: "runtime" },
      { from: "fn-notify", to: "db", kind: "runtime" },
      { from: "fn-image", to: "objstore", kind: "runtime" },
    ],
    dependencyEdges: [
      { from: "fn-query", to: "db", kind: "dependency", label: "SDK 의존" },
      { from: "fn-notify", to: "db", kind: "dependency" },
      { from: "gateway", to: "fn-query", kind: "dependency", label: "설정으로 연결" },
    ],
    runtimeNote:
      "HTTP 요청, 큐 메시지, 파일 업로드 등이 함수 실행을 촉발합니다. 실행 환경은 다음 호출에서 재사용될 수 있습니다. 호출이 없어도 미리 확보한 실행 용량과 저장소 등에 비용이 발생할 수 있습니다.",
    dependencyNote:
      "주목할 점은 함수들 사이에 의존선이 없다는 것입니다. 각 함수는 독립적으로 배포되고, 서로를 직접 import하지 않습니다. 연결은 코드가 아니라 설정(게이트웨이 라우트, 큐 구독, 저장소 이벤트)에 있습니다. 이것이 서버리스의 큰 특징이자 큰 어려움입니다 — 코드를 아무리 읽어도 전체 그림이 보이지 않고, 인프라 설정 파일을 함께 봐야 합니다. 그래서 설정을 코드로 관리하고(IaC) 저장소에 함께 두는 것이 선택이 아니라 필수에 가깝습니다. 그리고 함수에서 제공자 SDK로 향하는 의존선은 끊기 어렵습니다 — 끊으려면 헥사고날처럼 포트를 두어야 하고, 그만큼 코드가 늘어납니다.",
    altText:
      "왼쪽에 모바일 앱·웹 클라이언트가 있고 인증 서비스(BaaS)를 직접 호출합니다. 가운데 왼쪽에 API 게이트웨이와 주문 이벤트 큐가 트리거로 있고, 가운데에 주문 조회 함수, 알림 발송 함수, 이미지 처리 함수가 세로로 있습니다. 오른쪽에 관리형 DB와 객체 저장소가 있습니다. 세 함수와 저장소는 제공자가 운영하는 영역으로 묶여 있고, 함수들 사이에는 의존선이 없습니다.",
  },

  flow: [
    {
      action: "주문 이벤트 대기",
      trace: [],
      id: "sl1",
      title: "주문이 저장되고 이벤트가 발행됨",
      actor: "주문 처리 함수",
      what: "주문을 DB에 저장하고 주문 이벤트를 큐에 넣습니다.",
      data: "주문 데이터 → DB, 주문 이벤트 → 큐.",
      codeLocation: "functions/placeOrder/handler.js",
      failure:
        "DB 저장과 큐 발행이 한 트랜잭션이 아닙니다. 저장 후 발행 전에 함수가 죽으면 이벤트가 사라집니다. 서버 애플리케이션이었다면 재시도 로직을 프로세스 안에서 관리했겠지만, 함수는 사라지므로 아웃박스 패턴 같은 별도 장치가 필요합니다.",
      highlight: "queue",
    },
    {
      action: "이벤트로 실행",
      trace: [["queue", "fn-notify"]],
      id: "sl2",
      title: "큐가 알림 함수를 깨움",
      actor: "제공자",
      what: "메시지가 들어오자 제공자가 함수 인스턴스를 띄우고 호출합니다.",
      data: "메시지 → 함수 입력.",
      codeLocation: "인프라 설정 (serverless.yml 등)",
      failure:
        "실행 중인 인스턴스가 없으면 새로 띄워야 하고, 그만큼 첫 응답이 늦어집니다. 비동기 알림에서는 문제가 아니지만, 사용자가 기다리는 HTTP 요청 경로에서는 체감됩니다.",
      highlight: "fn-notify",
    },
    {
      action: "발송 이력 조회",
      trace: [["fn-notify", "db"]],
      id: "sl3",
      title: "함수가 상태를 바깥에서 읽음",
      actor: "알림 함수",
      what: "고객 연락처와 알림 설정을 DB에서 읽습니다.",
      data: "DB 조회.",
      codeLocation: "functions/notify/handler.js",
      failure:
        "함수 안에 캐시를 두는 것은 믿을 수 없습니다. 인스턴스가 재사용될 수도 있고 매번 새로 뜰 수도 있어서, 캐시가 있을 때와 없을 때 동작이 달라지면 재현되지 않는 버그가 됩니다. 그리고 함수가 급격히 늘어나면 DB 연결 수가 그만큼 늘어 DB 쪽이 먼저 한계에 닿습니다 — 자동 확장이 항상 좋기만 한 것은 아닙니다.",
      highlight: "db",
    },
    {
      action: "발송 결과 기록",
      trace: [["fn-notify", "db"]],
      id: "sl4",
      title: "알림을 발송하고 기록",
      actor: "알림 함수",
      what: "메일·문자를 보내고 발송 기록을 남깁니다.",
      data: "외부 발송 API 호출 + DB 기록.",
      codeLocation: "functions/notify/handler.js",
      failure:
        "같은 메시지가 두 번 전달될 수 있습니다. 멱등성 처리가 없으면 고객에게 메일이 두 통 갑니다. 그리고 발송은 됐는데 기록 직전에 함수가 죽으면, 재시도 때 또 보냅니다 — 기록을 먼저 남기고 보내는 순서가 더 안전한 경우가 많습니다.",
      highlight: "fn-notify",
    },
    {
      action: "함수 실행 종료",
      trace: [],
      id: "sl5",
      title: "함수가 사라짐",
      actor: "제공자",
      what: "실행이 끝나면 인스턴스는 재사용되거나 폐기됩니다.",
      data: "로컬 상태는 보장되지 않습니다.",
      codeLocation: "—",
      failure:
        "끝나지 않은 백그라운드 작업이 있어도 함수는 멈춥니다. '응답만 먼저 주고 나머지는 뒤에서 처리'하는 패턴이 서버에서는 되지만 FaaS에서는 잘리고, 그 잘림이 로그에도 안 남아 원인을 찾기 어렵습니다. 그리고 실행 시간에는 제공자가 정한 한도가 있으므로 긴 작업은 쪼개야 합니다 — 구체적인 한도는 쓰는 제공자의 최신 문서로 확인해야 합니다.",
      highlight: "fn-notify",
    },
  ],

  directory: {
    tree: [
      { path: "functions", depth: 0, kind: "dir", note: "함수별 폴더" },
      { path: "placeOrder", depth: 1, kind: "dir" },
      { path: "handler.js", depth: 2, kind: "file", note: "진입점" },
      { path: "notify", depth: 1, kind: "dir" },
      { path: "handler.js", depth: 2, kind: "file" },
      { path: "resizeImage", depth: 1, kind: "dir" },
      { path: "handler.js", depth: 2, kind: "file" },
      { path: "shared", depth: 0, kind: "dir", note: "함수 간 공유 코드" },
      { path: "domain", depth: 1, kind: "dir", note: "업무 규칙 — 제공자 SDK 없음" },
      { path: "order.js", depth: 2, kind: "file" },
      { path: "notificationService.js", depth: 2, kind: "file" },
      { path: "adapters", depth: 1, kind: "dir", note: "SDK를 감싼 부분" },
      { path: "orderRepository.js", depth: 2, kind: "file" },
      { path: "infra", depth: 0, kind: "dir", note: "설정이 곧 구조" },
      { path: "serverless.yml", depth: 1, kind: "file", note: "함수·트리거·권한" },
    ],
    rationale: [
      {
        title: "함수마다 폴더를 두는 이유",
        detail:
          "각 함수가 독립적인 배포 단위입니다. 폴더가 나뉘어 있으면 무엇이 함께 배포되는지가 분명하고, 함수별로 필요한 의존성만 묶기도 쉽습니다.",
      },
      {
        title: "shared/domain이 따로 있는 이유",
        detail:
          "업무 규칙이 핸들러 안에 흩어지면 같은 규칙이 함수마다 조금씩 다르게 복사됩니다. 그리고 핸들러는 제공자가 주는 이벤트 형식에 묶여 있어서 테스트하기 번거롭습니다. 규칙을 평범한 함수로 빼 두면 제공자 없이 테스트할 수 있습니다.",
      },
      {
        title: "shared/adapters가 따로 있는 이유",
        detail:
          "제공자 SDK 호출을 한곳에 모으면 어디까지가 제공자 의존인지 보입니다. 다만 이것이 '다른 클라우드로 쉽게 옮길 수 있다'는 뜻은 아닙니다 — 트리거, 권한 모델, 이벤트 형식은 코드 밖에 있고 그쪽이 더 큰 비중을 차지합니다.",
      },
      {
        title: "infra/ 설정이 구조의 일부인 이유",
        detail:
          "서버리스에서는 '무엇이 무엇을 호출하는가'가 코드가 아니라 설정에 있습니다. 함수 코드만 읽으면 시스템을 이해할 수 없고, 트리거와 권한 설정을 함께 읽어야 합니다. 그래서 이 파일을 코드와 같은 저장소에 두고 같은 리뷰를 거치는 것이 중요합니다.",
      },
    ],
    alternatives:
      "함수를 얼마나 잘게 나눌지는 선택입니다. 엔드포인트마다 함수를 두는 방식과, 하나의 함수가 여러 경로를 처리하는 방식(기존 웹 프레임워크를 통째로 함수에 넣는 구성 포함)이 모두 쓰입니다. 전자는 함수별 권한과 확장을 따로 줄 수 있고, 후자는 콜드 스타트 영향을 줄이고 기존 코드를 재사용하기 쉽습니다. 그리고 BaaS를 어디까지 쓸지도 선택입니다 — 인증과 파일 저장을 외부에 맡기면 코드가 줄지만, 그 서비스의 제약이 우리 제품의 제약이 됩니다.",
    caveat:
      "폴더를 나눈다고 함수들이 실제로 독립적인 것은 아닙니다. 세 가지를 보세요. ① shared/를 통해 강하게 묶이면 한 함수를 고칠 때 다른 함수도 다시 배포해야 합니다 — 공유 코드가 많아질수록 '배포 단위는 여럿인데 변경 단위는 하나'가 됩니다. ② 같은 테이블을 여러 함수가 직접 쓰면 스키마 변경이 전부에 영향을 줍니다. ③ 함수가 다른 함수를 동기로 호출하기 시작하면, 분산 시스템의 비용은 다 치르면서 모놀리스의 결합은 그대로인 구성이 됩니다. 그리고 이 중 어느 것도 폴더 구조로는 드러나지 않습니다.",
  },

  code: {
    intro:
      "서버리스 코드에서 중요한 것은 두 가지입니다. ① 핸들러를 얇게 유지하고 업무 규칙을 제공자와 무관한 코드로 빼는 것. ② 함수가 사라진다는 전제에서 오는 제약 — 무상태, 멱등성, 짧은 실행 — 을 코드에 반영하는 것. 두 언어 모두 '같은 알림 발송'을 구현합니다. 참고로 FaaS는 \"do not require coding to a specific framework or library\"이지만, 핸들러의 진입점 형태는 제공자마다 다릅니다. 아래 예제는 특정 제공자의 SDK를 쓰지 않고 그 형태만 흉내 낸 것이며, 실제로는 쓰는 제공자의 문서를 따라야 합니다.",

    howToRun:
      "핸들러는 결국 입력을 받아 결과를 돌려주는 함수이므로, 제공자 없이도 테스트할 수 있습니다. 아래 JavaScript 예제는 `node -e \"require('./functions/notify/handler').handler({Records:[...]})\"` 식으로 직접 호출해 볼 수 있습니다. 로컬 실행은 실제 환경과 다르다는 점을 염두에 두세요 — 콜드 스타트, 실행 시간 한도, 동시 실행 수, 권한은 로컬에서 재현되지 않습니다.",
    omitted: [
      "실제 제공자 SDK — 어느 클라우드냐에 따라 전부 다릅니다",
      "권한 설정(함수가 어떤 자원에 접근할 수 있는지) — 실제로는 이것이 설계의 큰 부분입니다",
      "모니터링과 분산 추적 — 함수가 흩어져 있어 서버보다 더 중요합니다",
      "재시도 정책과 실패 메시지 처리",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21. 핸들러 인터페이스는 제공자가 제공하는 런타임 라이브러리를 따르므로, 여기서는 그 모양만 보여 주는 단순한 인터페이스를 직접 정의했습니다.",
        files: [
      {
        path: "functions/notify/NotifyHandler.java",
        lang: "java",
        does:
          "큐 이벤트를 받아 알림을 발송합니다. 핸들러는 입력을 풀고 업무 코드를 부르는 일만 합니다.",
        connects:
          "shared의 NotificationService를 호출하고, 그 서비스는 제공자를 모릅니다.",
        principle:
          "핸들러가 얇다는 점이 핵심입니다. 제공자가 주는 이벤트 형식은 이 파일에서 끝나고, 그 아래는 평범한 Java 코드입니다. 그래서 알림 규칙을 테스트할 때 제공자 런타임이 필요 없습니다. 또 하나 — 생성자가 아니라 정적 초기화 블록에서 의존성을 만드는 모양을 보세요. 인스턴스가 재사용될 때 이 부분을 건너뛸 수 있어 첫 호출 외에는 빨라지지만, 재사용을 '보장'으로 여기면 안 됩니다. 재사용되는 경우에도 이전 호출의 데이터가 남아 있을 수 있으므로, 여기에 요청별 상태를 두면 다른 주문의 정보가 섞입니다.",
        production:
          "실제로는 제공자가 정의한 이벤트 타입과 핸들러 인터페이스를 써야 합니다. 그리고 실행 시간 한도, 동시 실행 수 제한, 재시도 정책, 실패한 메시지를 따로 모으는 설정이 필요한데 그 대부분이 코드가 아니라 인프라 설정에 있습니다.",
        highlightLines: [16, 17, 18, 19, 21, 22, 23, 28],
        highlightNote:
          "인스턴스 재사용을 전제로 둘 수 있는 것과 두면 안 되는 것을 가르는 자리입니다.",
        code: `package com.example.oms.functions.notify;

import com.example.oms.shared.domain.NotificationService;
import com.example.oms.shared.adapters.*;
import java.util.List;

/**
 * 알림 발송 함수의 진입점.
 * 핸들러 인터페이스의 정확한 형태는 제공자마다 다르다.
 * 여기서는 "입력을 받아 처리한다"는 모양만 보여 준다.
 */
public class NotifyHandler {
    // 인스턴스가 재사용되면 이 초기화를 건너뛴다.
    // 다만 재사용은 최적화일 뿐 보장이 아니다.
    // 요청별 상태를 여기 두면 다른 주문의 정보가 섞인다.
    private static final NotificationService service = new NotificationService(
            new DynamoCustomerRepository(),
            new SesMailSender(),
            new DynamoSendLogRepository());

    public void handle(QueueEvent event) {
        for (QueueEvent.Record record : event.records()) {
            OrderPlaced e = JsonCodec.read(record.body(), OrderPlaced.class);

            // messageId를 멱등성 키로 쓴다.
            // 큐는 같은 메시지를 두 번 전달할 수 있고,
            // 그때 고객에게 메일이 두 통 가면 안 된다.
            service.notifyOrderPlaced(e, record.messageId());
        }
    }

    public record QueueEvent(List<Record> records) {
        public record Record(String messageId, String body) {}
    }
}`,
      },
      {
        path: "shared/domain/NotificationService.java",
        lang: "java",
        does:
          "알림 규칙을 담습니다. 어떤 제공자 위에서 도는지 모릅니다.",
        connects:
          "인터페이스로만 바깥을 봅니다. 핸들러가 구현체를 주입합니다.",
        principle:
          "함수가 사라진다는 전제가 코드에 그대로 나타납니다. ① 상태를 들고 있지 않습니다 — 필요한 것은 매번 저장소에서 읽습니다. ② 멱등성을 스스로 책임집니다 — 이미 보냈는지 기록으로 확인합니다. ③ 기록을 먼저 남기고 보냅니다 — 반대 순서라면 발송 후 기록 전에 함수가 죽었을 때 재시도가 또 보냅니다. 그런데 이 순서에도 틈이 있습니다. 기록은 남았는데 발송이 실패하면 알림이 영영 안 갑니다. 어느 쪽 실패가 덜 나쁜지는 업무가 정합니다 — 결제 알림은 중복이 낫고, 마케팅 알림은 누락이 낫습니다.",
        production:
          "발송 실패 시의 재시도와 포기 기준이 필요합니다. 그리고 기록과 발송이 한 트랜잭션이 아니라는 점은 어떤 순서로도 남으므로, 중요한 알림이라면 발송 상태를 따로 추적하고 미발송분을 주기적으로 확인하는 장치가 필요합니다.",
        highlightLines: [22, 23, 35, 36, 37],
        highlightNote:
          "발송 완료 기록을 확인해 이미 처리한 메시지를 건너뜁니다. 전송과 완료 기록 사이에는 중복 가능성이 남습니다.",
        code: `package com.example.oms.shared.domain;

/**
 * 알림 규칙. 제공자도, 함수라는 실행 환경도 모른다.
 * 그래서 평범한 단위 테스트로 검증할 수 있다.
 */
public class NotificationService {
    private final CustomerRepository customers;
    private final MailSender mail;
    private final SendLogRepository sendLog;

    public NotificationService(CustomerRepository customers,
                               MailSender mail,
                               SendLogRepository sendLog) {
        this.customers = customers;
        this.mail = mail;
        this.sendLog = sendLog;
    }

    public void notifyOrderPlaced(OrderPlaced event, String idempotencyKey) {
        // 발송 완료가 기록된 메시지는 건너뛴다. 동시 처리에는 별도 잠금이 필요하다.
        if (sendLog.alreadySent(idempotencyKey)) {
            return;
        }

        Customer customer = customers.findById(event.customerId());
        if (!customer.wantsOrderNotification()) {
            sendLog.markSkipped(idempotencyKey, "고객이 수신 거부");
            return;
        }

        // 진행 중과 완료를 구분한다.
        // 전송 직후 장애가 나면 완료 표시가 누락될 수 있어서
        // 메일 제공자에게도 같은 멱등성 키를 전달하는 편이 안전하다.
        sendLog.markSending(idempotencyKey);
        mail.send(customer.email(), OrderMailTemplate.of(event));
        sendLog.markSent(idempotencyKey);
    }
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript",
        stack: "Node.js 20+. 핸들러 시그니처는 제공자 관례를 따른 모양입니다.",
        files: [
      {
        path: "functions/notify/handler.js",
        lang: "javascript",
        does:
          "큐 이벤트를 받아 공유 서비스에 넘깁니다.",
        connects:
          "shared/domain/notificationService.js를 호출합니다. 제공자 형식은 이 파일에서 끝납니다.",
        principle:
          "모듈 최상단에서 의존성을 한 번 만들고, handler는 요청마다 호출됩니다. 인스턴스가 재사용되면 상단 코드는 다시 실행되지 않습니다. 이것이 성능에는 도움이 되지만 함정이기도 합니다 — 최상단에 `let lastOrderId` 같은 변수를 두면, 재사용될 때 이전 호출의 값이 남아 다음 주문 처리에 섞입니다. 매번 새로 시작하는 로컬 테스트에서는 놓치기 쉽습니다.",
        production:
          "제공자의 실제 이벤트 형식에 맞춰야 하고, 부분 실패 처리(한 배치에서 일부만 실패했을 때 어느 메시지를 재시도할지)를 제공자 규약대로 반환해야 합니다.",
        highlightLines: [9, 11, 12, 14, 16, 22],
        highlightNote:
          "모듈 최상단은 인스턴스가 재사용되면 다시 실행되지 않습니다. 요청별 상태를 두면 안 되는 자리입니다.",
        code: `'use strict';

const { createNotificationService } = require('../../shared/domain/notificationService');
const { createAdapters } = require('../../shared/adapters');

// 모듈 최상단 — 인스턴스가 재사용되면 다시 실행되지 않는다.
// 그래서 여기에 요청별 상태를 두면 안 된다.
// (예: let lastOrderId 를 두면 다음 호출에 이전 값이 남는다)
const service = createNotificationService(createAdapters());

async function handler(event) {
  const failures = [];

  for (const record of event.Records) {
    try {
      const payload = JSON.parse(record.body);
      // messageId가 멱등성 키. 큐는 같은 메시지를 두 번 줄 수 있다.
      await service.notifyOrderPlaced(payload, record.messageId);
    } catch (err) {
      // 실패한 메시지만 재시도되게 알린다.
      // 전부 실패로 처리하면 이미 보낸 알림이 또 나간다.
      failures.push({ itemIdentifier: record.messageId });
    }
  }

  return { batchItemFailures: failures };
}

module.exports = { handler };`,
      },
      {
        path: "shared/domain/notificationService.js",
        lang: "javascript",
        does:
          "알림 규칙. Java 쪽과 같은 내용을 JavaScript로 옮긴 것입니다.",
        connects:
          "저장소와 발송기를 인자로 받습니다. 제공자 SDK를 직접 부르지 않습니다.",
        principle:
          "의존성을 함수 인자로 받는 것이 JavaScript에서의 명시적 주입입니다. 덕분에 테스트에서 가짜 저장소와 가짜 발송기를 넣어 규칙만 검증할 수 있고, 제공자 환경 없이 돌아갑니다. 서버리스에서 이 분리의 가치가 특히 큰 이유는, 함수 환경에서의 테스트가 느리고 번거롭기 때문입니다.",
        production:
          "읽기와 쓰기가 여러 번 일어나는 동안 다른 호출이 끼어들 수 있습니다. 동시에 같은 메시지가 두 번 전달되면 alreadySent 검사를 둘 다 통과할 수 있으므로, 실제로는 저장소의 조건부 쓰기(없을 때만 생성)로 중복을 막아야 합니다.",
        highlightLines: [8, 9, 19, 20, 21],
        highlightNote:
          "발송 기록으로 중복을 거르는 부분입니다.",
        code: `'use strict';

function createNotificationService({ customers, mail, sendLog }) {
  async function notifyOrderPlaced(event, idempotencyKey) {
    // 중복 전달 방어.
    // 주의: 이 검사와 아래 기록 사이에 다른 호출이 끼어들 수 있다.
    // 실제로는 저장소의 조건부 쓰기로 막아야 한다.
    if (await sendLog.alreadySent(idempotencyKey)) {
      return;
    }

    const customer = await customers.findById(event.customerId);
    if (!customer.wantsOrderNotification) {
      await sendLog.markSkipped(idempotencyKey, '고객이 수신 거부');
      return;
    }

    // 기록 먼저, 발송 나중.
    await sendLog.markSending(idempotencyKey);
    await mail.send(customer.email, renderOrderMail(event));
    await sendLog.markSent(idempotencyKey);
  }

  return { notifyOrderPlaced };
}

function renderOrderMail(event) {
  return {
    subject: \`주문이 접수되었습니다 (\${event.orderId})\`,
    body: \`총 \${event.totalAmount}원\`,
  };
}

module.exports = { createNotificationService };`,
      },
      {
        path: "infra/serverless.yml",
        lang: "yaml",
        does:
          "함수와 트리거를 선언합니다. 이 파일이 시스템 구조의 절반입니다.",
        connects:
          "어떤 사건이 어떤 함수를 깨우는지, 함수가 무엇에 접근할 수 있는지를 정합니다.",
        principle:
          "코드를 아무리 읽어도 '주문이 생기면 알림이 간다'는 사실을 알 수 없습니다. 그 연결이 여기 있기 때문입니다. 서버 애플리케이션이었다면 라우팅과 리스너 등록이 코드에 있어 추적할 수 있지만, 서버리스에서는 설정이 그 역할을 합니다. 그래서 이 파일을 코드와 같은 저장소에 두고 같은 리뷰를 거치는 것이 중요합니다. 권한을 함수마다 따로 주는 부분도 보세요 — 알림 함수는 주문 테이블을 쓸 수 없습니다. 모놀리스에서는 모든 코드가 같은 DB 계정을 쓰므로 이런 구분이 어렵습니다.",
        production:
          "실제 문법은 쓰는 도구와 제공자에 따라 다릅니다. 그리고 여기 적힌 실행 시간 한도와 동시 실행 수는 예시 값이며, 실제 허용 범위는 제공자의 최신 문서로 확인해야 합니다.",
        highlightLines: [12, 13, 14, 27, 28, 29],
        highlightNote:
          "권한을 함수 단위로 좁히는 부분입니다. 모놀리스와 실제로 달라지는 지점입니다.",
        code: `# 함수와 트리거 선언 — 코드에는 없는 연결이 여기 있다.
# 실제 문법은 쓰는 도구/제공자마다 다르다.

functions:
  placeOrder:
    handler: functions/placeOrder/handler.handler
    events:
      - http:
          path: /orders
          method: post
    # 주문 함수는 주문 테이블에 쓰고, 큐에 발행할 수 있다.
    permissions:
      - { resource: table/orders, actions: [read, write] }
      - { resource: queue/order-events, actions: [publish] }

  notify:
    handler: functions/notify/handler.handler
    events:
      # 이 한 줄이 "주문이 생기면 알림이 간다"를 만든다.
      # 코드 어디에도 이 연결은 없다.
      - queue: order-events
    timeout: 30
    reservedConcurrency: 20
    # 알림 함수는 주문 테이블을 쓸 수 없다.
    # 권한을 함수 단위로 좁힐 수 있다는 것이
    # 모놀리스 대비 실질적인 이점이다.
    permissions:
      - { resource: table/customers, actions: [read] }
      - { resource: table/send-log, actions: [read, write] }

  resizeImage:
    handler: functions/resizeImage/handler.handler
    events:
      - objectCreated: product-images/raw/
    timeout: 60`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "add-notification-channel",
      label: "알림톡 추가",
      trigger:
        "알림에 카카오 알림톡을 추가합니다. 메일과 함께 보내야 합니다.",
      before:
        "알림 함수가 큐 이벤트를 받아 메일을 보냅니다.",
      impactPoint:
        "한 알림 함수에서 메일과 알림톡을 함께 발송합니다. 한쪽만 실패하면 해당 채널만 재시도합니다.",
      touched: [
        { path: "shared/domain/notificationService.js", why: "수신 동의와 발송 이력을 채널별로 확인합니다." },
        { path: "shared/adapters/kakaoSender.js", why: "알림톡 발송 어댑터를 추가합니다." },
        { path: "infra/serverless.yml", why: "기존 트리거를 유지하고 새 채널의 설정과 필요한 접근 권한을 추가합니다." },
        { path: "shared/adapters/", why: "알림톡 어댑터를 생성해 알림 서비스에 전달합니다." },
      ],
      untouched: [
        { path: "functions/placeOrder/", why: "주문 함수는 이벤트를 발행할 뿐 누가 받는지 모릅니다." },
      ],
      caveat:
        "한 채널만 실패해도 함수가 다시 실행될 수 있습니다. 메시지 ID와 채널을 조합해 완료 이력을 구분하세요. 채널별로 함수를 분리한다면 같은 작업 큐에서 경쟁하지 않도록 각 구독자에게 이벤트가 전달되는 구조가 필요합니다.",
      condition:
        "발송 로직이 핸들러가 아니라 shared/domain에 있을 것. 핸들러에 있었다면 이벤트 형식 파싱과 업무 규칙이 엉켜 수정 범위가 넓어집니다.",
      versus:
        "모놀리스였다면 알림 서비스에 분기를 추가하고 전체를 재배포합니다. 서버리스에서는 알림 함수만 배포하면 되지만, shared/를 바꿨으므로 그것을 쓰는 다른 함수도 함께 배포해야 합니다 — 이 점이 자주 간과됩니다.",
    },
    {
      id: "traffic-spike",
      label: "주문 급증",
      trigger:
        "프로모션으로 주문이 평소의 서른 배로 늘었습니다.",
      before:
        "함수들이 각자의 트리거로 돌고 있습니다.",
      impactPoint:
        "함수의 동시 실행 한도와 DB 연결 수를 함께 확인해 부하가 전달되는 속도를 조정합니다.",
      touched: [
        {
          path: "infra/serverless.yml",
          why: "동시 실행 수 제한을 조정할 수 있습니다.",
        },
      ],
      untouched: [
        { path: "주문 처리 함수", why: "인스턴스에 요청별 상태가 남지 않고 중복 호출을 안전하게 처리한다고 가정합니다." },
      ],
      caveat:
        "여기가 서버리스에서 가장 자주 오해되는 지점입니다. 함수는 자동으로 늘지만, 그 뒤에 있는 것들은 아닙니다. 함수가 300개 동시에 뜨면 DB 연결도 300개가 되고, 전통적인 관계형 DB는 그 지점에서 먼저 무너집니다. 외부 결제 API의 초당 호출 한도도 똑같이 걸립니다. 즉 자동 확장은 병목을 없애는 것이 아니라 병목을 더 아래로 밀어냅니다. 그래서 오히려 동시 실행 수에 상한을 두어 하류를 보호해야 하는 경우가 많습니다 — '무제한 확장'이 목표가 아니라 '하류가 버틸 만큼만 확장'이 목표입니다. 그리고 비용도 자동으로 따라 늘어납니다. 예상 트래픽과 동시 실행 한도를 기준으로 부하와 비용을 함께 시험하세요.",
      condition:
        "하류 시스템(DB, 외부 API)의 한도를 알고 있을 것. 모르면 자동 확장이 장애를 전파하는 경로가 됩니다.",
      versus:
        "서버 기반이었다면 인스턴스를 수동으로 늘리거나 오토스케일링 설정을 손봤을 것이고, 그 과정에서 하류 한계를 자연스럽게 마주합니다. 서버리스는 그 단계를 건너뛰게 해서, 한계를 운영 장애로 처음 알게 되는 경우가 생깁니다.",
    },
  ],

  pros: [
    {
      claim: "서버를 운영하지 않아도 됩니다",
      because:
        "Roberts의 정의가 \"without managing your own server systems or your own long-lived server applications\"입니다. OS 패치, 런타임 업그레이드, 프로세스 감시가 우리 일이 아니게 됩니다. 팀이 작을수록 이 절감이 큽니다.",
      unless:
        "운영이 사라지는 것이 아니라 성격이 바뀝니다. 권한 설정, 한도 관리, 분산된 함수의 관측성이 새 운영 업무가 됩니다.",
    },
    {
      claim: "확장이 자동입니다",
      because:
        "\"Horizontal scaling is completely automatic, elastic, and managed by the provider.\" 트래픽 예측과 사전 증설이 필요 없고, 간헐적으로 몰리는 작업에 특히 잘 맞습니다.",
      unless:
        "하류 시스템은 함께 확장되지 않습니다. DB 연결 수나 외부 API 한도가 먼저 걸리면, 자동 확장이 장애를 키우는 쪽으로 작동합니다.",
    },
    {
      claim: "호출이 드물면 유휴 비용을 줄일 수 있습니다",
      because:
        "온디맨드 함수는 주로 요청 수와 실행 시간, 할당한 자원에 따라 과금됩니다. 미리 확보한 동시 실행 용량이나 주변 서비스 요금은 별도로 계산해야 합니다.",
      unless:
        "꾸준히 높은 부하가 있으면 계산이 뒤집힐 수 있습니다. 그리고 비용이 트래픽에 비례하므로, 예상치 못한 폭증이 그대로 청구서가 됩니다.",
    },
    {
      claim: "작은 단위를 독립적으로 배포할 수 있습니다",
      because:
        "함수 하나를 고쳐 그것만 올릴 수 있습니다. 그리고 권한을 함수 단위로 좁힐 수 있어, 알림 함수가 주문 테이블에 접근하지 못하게 만드는 것이 자연스럽습니다.",
      unless:
        "공유 코드가 많아지면 한 함수를 고칠 때 여러 함수를 함께 배포해야 하고, 그러면 독립성이 이름뿐이 됩니다.",
    },
  ],

  cons: [
    {
      claim: "상태를 함수 안에 둘 수 없습니다",
      because:
        "FaaS 함수는 \"stateless\"이고 \"ephemeral (may only last for one invocation)\"입니다. 호출을 넘어 유지할 것은 전부 바깥 저장소로 빼야 하고, 그만큼 읽기·쓰기가 늘어납니다. 인스턴스가 재사용되기도 해서, 로컬 캐시를 두면 '있을 때와 없을 때'의 동작이 달라지는 재현 안 되는 버그가 생깁니다.",
      unless:
        "애초에 상태가 필요 없는 작업(변환, 알림, 집계 트리거)이라면 제약이 느껴지지 않습니다.",
    },
    {
      claim: "실행 시간에 한도가 있습니다",
      because:
        "제공자가 정한 한도를 넘으면 중간에 끊깁니다. 대용량 배치나 긴 외부 호출은 쪼개야 하고, 그러면 '어디까지 했는지'를 외부에 기록하는 코드가 따로 필요합니다. 구체적인 한도는 제공자와 시점에 따라 다르므로 최신 문서로 확인해야 합니다.",
      unless:
        "짧게 끝나는 작업이라면 상관없습니다. 그런 작업이 FaaS가 잘 맞는 영역입니다.",
    },
    {
      claim: "시스템 구조가 코드에 나타나지 않습니다",
      because:
        "무엇이 무엇을 깨우는지가 설정에 있습니다. 함수 코드를 전부 읽어도 전체 흐름을 알 수 없고, 추적도 어렵습니다 — 한 요청이 여러 함수를 거치면 로그가 흩어집니다. 신규 입사자가 시스템을 파악하는 비용이 특히 큽니다.",
      unless:
        "인프라 설정을 코드와 함께 관리하고 분산 추적을 갖추면 많이 완화됩니다. 다만 그 자체가 추가 작업입니다.",
    },
    {
      claim: "제공자에 깊이 묶입니다",
      because:
        "이벤트 형식, 트리거 종류, 권한 모델, 관리형 서비스의 동작이 모두 제공자의 것입니다. 함수 코드를 SDK에서 분리해도 그 바깥의 설정과 서비스는 옮길 수 없습니다. BaaS를 많이 쓸수록 이 결합이 깊어집니다.",
      unless:
        "옮길 일이 없다면 비용이 아닙니다. 그리고 옮기는 비용과 직접 운영하는 비용을 비교하는 것이 맞지, 결합 자체를 피해야 할 것으로 볼 필요는 없습니다.",
    },
    {
      claim: "첫 호출이 느릴 수 있습니다",
      because:
        "실행 중인 인스턴스가 없으면 새로 띄워야 합니다. 비동기 처리에서는 문제가 되지 않지만, 사용자가 기다리는 요청 경로에서는 체감됩니다.",
      unless:
        "꾸준히 호출되는 함수는 인스턴스가 살아 있어 대부분의 호출이 빠릅니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "호출이 간헐적이고 몰리는 작업",
        why: "간헐적인 작업은 온디맨드 실행으로 유휴 비용을 줄일 수 있습니다. 다만 동시 실행 한도와 하류 시스템의 처리 용량을 함께 확인해야 합니다.",
      },
      {
        case: "이벤트에 반응하는 짧은 처리",
        why: "FaaS 함수는 \"event-triggered\"이고 짧게 끝나는 것을 전제합니다. 파일 업로드 후 변환, 알림 발송, 데이터 적재 트리거가 대표적입니다.",
      },
      {
        case: "운영 인력이 적은 팀",
        why: "\"without managing your own server systems\"의 가치가 가장 큽니다. 다만 운영이 사라지는 것이 아니라 설정과 관측성으로 옮겨 간다는 점은 알고 시작해야 합니다.",
      },
      {
        case: "인증·파일 저장 같은 기반을 직접 만들 이유가 없을 때",
        why: "Roberts가 든 BaaS의 영역입니다. 잘 만들어진 서비스가 있는데 다시 만드는 것은 대부분 손해입니다.",
      },
    ],
    overkillWhen: [
      {
        case: "꾸준히 높은 부하가 유지되는 시스템",
        why: "쉬는 시간이 없으면 비용 이점이 사라지고, 호출당 과금이 상시 서버보다 비싸질 수 있습니다.",
      },
      {
        case: "긴 실행이 필요한 작업",
        why: "실행 시간 한도에 걸립니다. 쪼갤 수 있다면 가능하지만, 쪼개는 비용과 진행 상태 관리 코드가 추가됩니다.",
      },
      {
        case: "응답 지연에 매우 민감한 사용자 경로",
        why: "첫 호출의 지연이 체감됩니다. 완화 수단이 있지만 그 자체가 비용이고, 상시 서버가 더 단순한 답일 수 있습니다.",
      },
      {
        case: "복잡한 업무 흐름 전체를 함수로 쪼개려는 경우",
        why: "함수가 수십 개가 되면 '전체가 어떻게 동작하는가'를 아는 비용이 급격히 올라갑니다. 흐름이 복잡할수록 한 프로세스 안에 두는 편이 이해하기 쉽습니다.",
      },
    ],
    teamNeeds:
      "① 인프라 설정을 코드로 관리하는 습관 — 서버리스에서는 설정이 구조이므로 선택이 아닙니다. ② 분산 추적과 로그 집계 — 함수가 흩어져 있어 서버보다 더 필요합니다. ③ 멱등성에 대한 이해 — 트리거는 중복 전달될 수 있고, 함수는 재시도됩니다. ④ 제공자 문서를 읽는 습관 — 한도와 동작이 제공자 것이고 계속 바뀝니다. ⑤ 비용 모니터링 — 트래픽에 비례해 늘므로 상한 경보가 필요합니다.",
    smallProjectCost:
      "작은 프로젝트에서 서버리스는 꽤 합리적인 출발점일 수 있습니다. 서버 한 대를 운영할 사람이 없고 트래픽이 적다면, 비용과 운영 부담이 모두 낮습니다. 다만 세 가지를 처음부터 하세요 — 업무 규칙을 핸들러에서 분리하고, 인프라 설정을 저장소에 두고, 비용 경보를 걸어 두는 것. 비용이 거의 들지 않으면서 나중에 가장 아쉬운 부분입니다.",
  },

  misconceptions: [
    {
      claim: "서버리스는 서버가 없다는 뜻이다.",
      verdict: "아니요",
      explanation:
        "서버는 있습니다. 우리가 관리하지 않을 뿐입니다. Roberts의 정의가 \"Fundamentally, FaaS is about running back end code without managing your own server systems or your own long-lived server applications\"입니다 — 사라진 것은 서버가 아니라 '내 서버 시스템과 오래 떠 있는 서버 애플리케이션을 관리하는 일'입니다. 그래서 운영이 없어지지도 않습니다. OS 패치는 사라지지만 권한 설정, 한도 관리, 흩어진 함수의 관측성이라는 새 운영 업무가 생깁니다.",
    },
    {
      claim: "서버리스는 마이크로서비스의 한 종류다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "둘 다 작게 나누어 독립 배포한다는 점은 겹치지만 기준이 다릅니다. 마이크로서비스는 '비즈니스 능력 단위로 나눈 서비스'가 기준이고 항상 실행되는 프로세스와 필요할 때 실행되는 함수 모두 사용할 수 있습니다. FaaS 함수는 '이벤트에 반응해 깨어났다 사라지는 실행 단위'이고 수명과 상태 제약이 훨씬 강합니다. 그래서 하나의 마이크로서비스가 여러 함수로 구현될 수도 있고, 반대로 함수 하나가 기존 웹 애플리케이션 전체를 담기도 합니다. 서버리스는 '어디서 어떻게 실행되는가'의 선택이고, 마이크로서비스는 '무엇을 단위로 나누는가'의 선택입니다.",
    },
    {
      claim: "함수를 쓰면 확장 걱정이 없다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "함수 자체는 맞습니다 — \"Horizontal scaling is completely automatic, elastic, and managed by the provider.\" 하지만 함수 뒤에 있는 것들은 자동으로 늘지 않습니다. 함수가 300개 동시에 뜨면 DB 연결도 300개를 요구하고, 외부 결제 API의 초당 한도도 그대로 걸립니다. 자동 확장은 병목을 없애는 것이 아니라 더 아래로 밀어냅니다. 그래서 실무에서는 오히려 동시 실행 수에 상한을 두어 하류를 보호하는 일이 흔합니다.",
    },
    {
      claim: "함수 안에 캐시를 두면 빨라지니까 두는 게 좋다.",
      verdict: "조건부",
      explanation:
        "인스턴스가 재사용될 때는 효과가 있습니다. 하지만 재사용은 제공자의 최적화일 뿐 보장이 아니고, 언제 새로 뜰지 우리가 모릅니다. 그래서 캐시가 있을 때와 없을 때 결과가 달라지는 코드는 재현되지 않는 버그가 됩니다. 더 위험한 것은 요청별 데이터를 모듈 최상단에 두는 경우입니다 — 인스턴스가 재사용되면 이전 주문의 값이 다음 호출에 남아 섞입니다. 매번 새로 시작하는 로컬 테스트에서는 놓치기 쉽습니다. 변하지 않는 설정값을 담는 정도는 안전하지만, 그 외에는 '매 호출이 첫 호출'이라고 가정하는 편이 낫습니다.",
    },
    {
      claim: "서버리스로 만들면 나중에 다른 클라우드로 옮기기 어렵다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "코드 자체는 생각보다 옮길 만합니다. FaaS는 \"do not require coding to a specific framework or library\"이고, 업무 규칙을 핸들러에서 분리해 두면 그 부분은 그대로 갑니다. 옮기기 어려운 것은 코드 바깥입니다 — 트리거 종류, 이벤트 형식, 권한 모델, 그리고 쓰고 있는 관리형 서비스들. BaaS를 많이 쓸수록 이 비용이 커집니다. 다만 '묶이니까 쓰면 안 된다'는 결론은 성급합니다. 비교해야 할 것은 옮기는 비용과 직접 운영하는 비용이고, 옮길 일이 실제로 생기는지도 따져야 합니다.",
    },
  ],

  related: [
    {
      slug: "event-driven",
      relation:
        "FaaS 함수는 \"typically triggered by event types defined by the provider\"이므로 이벤트 기반과 짝을 이룹니다.",
    },
    {
      slug: "api-gateway",
      relation:
        "HTTP 요청으로 함수를 깨우는 통로입니다. Roberts도 \"typically in some kind of API gateway\"라고 적었습니다.",
    },
    {
      slug: "microservices",
      relation:
        "둘 다 작게 나누지만 나누는 기준과 수명이 다릅니다. 함께 쓸 수 있습니다.",
    },
    {
      slug: "message-queue",
      relation:
        "큐 메시지가 함수를 깨우는 구성이 흔합니다. 중복 전달과 멱등성 문제도 함께 따라옵니다.",
    },
    {
      slug: "monolith",
      relation:
        "반대쪽 선택입니다. 하나의 프로세스로 두면 흐름을 추적하기 쉽고, 쪼개면 확장과 비용이 유연해집니다.",
    },
  ],

  takeaways: [
    "이름과 달리 서버가 없는 것이 아니라, 서버 시스템과 오래 떠 있는 서버 애플리케이션을 '우리가 관리하지 않는' 것입니다.",
    "두 갈래가 있습니다 — 외부 관리형 서비스에 맡기는 BaaS와, 우리 코드를 이벤트로 깨우는 FaaS.",
    "FaaS 함수의 성격은 한 문장에 있습니다. 무상태이고, 이벤트로 깨어나고, 한 번 호출로 끝날 수 있고, 제3자가 운영합니다.",
    "확장은 자동이지만 하류 시스템은 함께 늘지 않습니다. 자동 확장은 병목을 없애는 것이 아니라 더 아래로 밀어냅니다.",
    "이벤트 연결, 권한, 동시 실행 한도도 시스템 동작을 정합니다. 함수 코드와 함께 설정을 검토하세요.",
  ],

  quiz: [
    {
      question:
        "Mike Roberts의 글에서 FaaS 함수의 성격을 설명한 구절은 \"stateless compute containers that are event-triggered, ephemeral (may only last for one invocation), and fully managed by a third party\"입니다. 이 중 'ephemeral'이 코드 작성에 주는 가장 직접적인 제약은?",
      options: [
        "함수 코드를 특정 프레임워크로 작성해야 한다.",
        "호출을 넘어 유지해야 할 상태는 함수 바깥 저장소에 두어야 하고, 인스턴스 메모리를 믿을 수 없다.",
        "함수가 다른 함수를 호출할 수 없다.",
        "함수는 HTTP 요청으로만 깨어날 수 있다.",
      ],
      answerIndex: 1,
      explanation:
        "한 번 호출로 끝날 수 있다는 것은 다음 호출이 같은 인스턴스에서 돈다는 보장이 없다는 뜻입니다. 그래서 상태를 바깥에 두어야 합니다. 함정은 인스턴스가 '재사용되기도 한다'는 점입니다 — 그래서 모듈 최상단 변수에 값을 남겨 두면 어떤 호출에서는 남아 있고 어떤 호출에서는 없어, 로컬에서 재현되지 않는 버그가 됩니다. 첫 번째는 틀립니다. Roberts는 \"FaaS offerings do not require coding to a specific framework or library\"라고 명시했습니다. 네 번째도 틀립니다 — HTTP는 여러 트리거 중 하나이고, \"Functions in FaaS are typically triggered by event types defined by the provider\"입니다.",
      sectionAnchor: "overview",
      sectionLabel: "한눈에 이해하기",
    },
    {
      question:
        "프로모션으로 주문이 서른 배가 되자 주문 함수가 자동으로 수백 개 동시 실행되었는데, 오히려 전체가 느려지고 오류가 늘었습니다. 가장 가능성이 높은 원인은?",
      options: [
        "함수의 수평 확장이 제대로 작동하지 않았다.",
        "함수는 늘었지만 그 뒤의 DB 연결 수나 외부 API 호출 한도 같은 하류 시스템이 먼저 한계에 닿았다.",
        "콜드 스타트 때문에 모든 호출이 느려졌다.",
        "함수 코드에 상태가 남아 있었다.",
      ],
      answerIndex: 1,
      explanation:
        "\"Horizontal scaling is completely automatic, elastic, and managed by the provider\"는 함수에 대한 이야기이고, 함수가 호출하는 것들에는 적용되지 않습니다. 함수가 300개 뜨면 DB 연결 요청도 300개가 되고, 전통적인 관계형 DB는 그 지점에서 무너집니다. 외부 결제 API의 초당 한도도 마찬가지입니다. 그래서 실무에서는 동시 실행 수에 상한을 두어 하류를 보호하는 일이 흔합니다 — 목표는 '무제한 확장'이 아니라 '하류가 버틸 만큼만 확장'입니다. 콜드 스타트(세 번째)도 영향은 있지만, 호출이 몰리면 인스턴스가 재사용되어 오히려 비중이 줄어듭니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
    {
      question:
        "서버리스 프로젝트에 새로 합류한 개발자가 코드를 다 읽었는데도 '주문이 생기면 알림이 왜 가는지' 알 수 없다고 합니다. 이 상황이 말해 주는 서버리스의 특징은?",
      options: [
        "함수 코드가 너무 짧게 작성되어 있다.",
        "구성 요소 사이의 연결이 코드가 아니라 인프라 설정에 있어서, 설정을 함께 읽지 않으면 전체 흐름을 알 수 없다.",
        "서버리스에서는 원래 전체 흐름을 알 필요가 없다.",
        "함수가 서로를 직접 호출하도록 바꿔야 한다.",
      ],
      answerIndex: 1,
      explanation:
        "'큐에 메시지가 들어오면 알림 함수가 깨어난다'는 사실은 serverless.yml 같은 설정 파일에만 있습니다. 서버 애플리케이션이었다면 라우팅 등록이나 리스너 등록이 코드에 있어 따라갈 수 있지만, 서버리스에서는 그 연결이 코드 밖으로 나갑니다. 그래서 인프라 설정을 코드와 같은 저장소에 두고 같은 리뷰를 거치는 것, 그리고 분산 추적을 갖추는 것이 선택이 아니라 필수에 가깝습니다. 네 번째는 더 나쁜 방향입니다 — 함수끼리 동기 호출을 시작하면 분산의 비용은 다 치르면서 결합은 되살아납니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
  ],

  sources: [
    {
      title: "Serverless Architectures",
      author: "Mike Roberts · martinfowler.com · 2018-05-22 개정",
      url: "https://martinfowler.com/articles/serverless.html",
      helpsWith: "관리형 백엔드와 함수 실행 환경을 구분하고 서버 운영 책임이 달라지는 지점을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "원문",
    },
    {
      title: "Microservice Trade-Offs",
      author: "Martin Fowler · 2015-07-01",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith: "서비스 경계의 이점과 원격 호출, 일관성, 운영 복잡성의 비용을 비교합니다.",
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
      title: "Lambda execution environment lifecycle",
      author: "AWS",
      url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html",
      helpsWith: "호출이 끝난 뒤 실행 환경이 재사용되는 경우와 초기화 과정을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "AWS Lambda Pricing",
      author: "AWS",
      url: "https://aws.amazon.com/lambda/pricing/",
      helpsWith: "요청 및 실행 시간에 따른 요금과 프로비저닝된 동시성 요금을 구분합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
