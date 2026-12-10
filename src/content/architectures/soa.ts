import type { Architecture } from "../types";

export const soa: Architecture = {
  slug: "soa",
  title: "SOA (서비스 지향 아키텍처)",
  englishTitle: "Service-Oriented Architecture",
  domain: "backend",
  category: "system",
  difficulty: "advanced",
  concern: "deployment",
  readingMinutes: 13,

  oneLiner:
    "서로 다른 소유 주체가 관리하는 분산된 능력(capability)을 서비스라는 단위로 드러내고, 설명·가시성·상호작용 규칙을 통해 조직 경계를 넘어 재사용하게 하는 설계 패러다임입니다.",
  solves:
    "회사 안팎에 흩어진 시스템들이 서로를 모르고, 같은 기능을 부서마다 다시 만들고, 연동할 때마다 상대 시스템의 내부를 알아야 하는 상황을 해결하려 합니다.",
  coreIdea:
    "OASIS 표준의 정의가 기준입니다. \"Service Oriented Architecture (SOA) is a paradigm for organizing and utilizing distributed capabilities\" \"that may be under the control of different ownership domains.\" 마지막 구절이 핵심입니다 — 소유 주체가 다르다는 전제가 SOA를 다른 분산 구조와 구분합니다. 그리고 그 참조 모델은 세 개념을 중심에 둡니다. \"Visibility, interaction, and effect are key concepts for describing the SOA paradigm.\"",
  classificationNote:
    "SOA는 시스템 구성에 관한 패러다임이며, 특정 기술이나 제품이 아닙니다. OASIS 참조 모델은 \"It is not itself a solution to domain problems\"이고 \"A reference model is not directly tied to any standards, technologies or other concrete implementation details\"라고 명시했습니다. 웹 서비스나 ESB가 곧 SOA인 것도 아닙니다 — 같은 문서는 \"Web services are too solution specific to be part of a general reference model\"이라고 썼습니다. 마이크로서비스와의 관계에는 합의가 없습니다. Lewis와 Fowler는 \"others consider microservices to be one form of SOA\"라고만 적었습니다.",
  combinesWith: [
    {
      slug: "api-gateway",
      note: "조직 경계를 넘는 접근을 한 지점에서 통제하는 수단으로 쓰입니다.",
    },
    {
      slug: "message-queue",
      note: "OASIS 모델이 상호작용을 \"mediated by the exchange of messages\"로 본 만큼, 메시지 기반 연동이 자연스럽습니다.",
    },
    {
      slug: "request-response",
      note: "서비스 호출의 가장 흔한 형태입니다. SOAP이든 REST든 요청·응답 모델 위에 있습니다.",
    },
    {
      slug: "microservices",
      note: "관계에 합의가 없습니다. 마이크로서비스를 SOA의 한 형태로 보는 시각이 있고, 다른 것으로 보는 시각도 있습니다.",
    },
  ],

  why: {
    scenario:
      "회사에 OMS 외에도 ERP, 고객 관리 시스템, 물류 파트너 시스템, 그룹사 정산 시스템이 있습니다. 각각 다른 팀이, 어떤 것은 다른 회사가 운영합니다. 새 기능을 만들 때마다 '그 데이터 어디서 가져오죠?'로 시작해 상대 팀의 DB 계정을 받거나, 매번 다른 방식의 파일 연동을 만듭니다. 그 결과 시스템 사이의 연결선이 N×N으로 늘고, 어느 시스템을 바꾸면 무엇이 깨지는지 아무도 모릅니다.",
    painPoints: [
      {
        title: "소유 주체가 달라서 내부를 알 수 없습니다",
        detail:
          "다른 팀, 다른 회사가 운영하는 시스템의 테이블 구조에 의존하면 상대가 바꿀 때마다 깨집니다. 그런데 상대는 우리 연동의 존재를 모릅니다. SOA의 출발점이 이 상황입니다 — OASIS의 정의에 \"under the control of different ownership domains\"이 들어간 이유입니다.",
      },
      {
        title: "무엇이 있는지 알 방법이 없습니다",
        detail:
          "옆 팀이 이미 만들어 둔 기능을 모르고 다시 만듭니다. OASIS는 이것을 가시성 문제로 봅니다 — \"Visibility refers to the capacity for those with needs and those with capabilities\" \"to be able to see each other.\"",
      },
      {
        title: "연동 방식이 매번 다릅니다",
        detail:
          "어떤 것은 FTP 파일, 어떤 것은 DB 링크, 어떤 것은 HTTP, 어떤 것은 야간 배치입니다. 새 연동마다 처음부터 배워야 하고, 장애 때 어디를 봐야 할지도 매번 다릅니다.",
      },
      {
        title: "연동이 무엇을 바꾸는지 문서에 없습니다",
        detail:
          "'이 API를 부르면 실제로 무슨 일이 일어나는가'가 분명하지 않습니다. OASIS가 실제 효과(real world effect)를 핵심 개념으로 둔 이유입니다 — \"The purpose of using a capability is to realize one or more real world effects.\"",
      },
    ],
    resolution:
      "SOA는 시스템들이 서로의 내부를 몰라도 협력할 수 있게 하는 규칙을 정합니다. 각 시스템은 자기 능력을 서비스로 드러내는데, 그 서비스는 \"a mechanism to enable access to one or more capabilities\"이고 \"opaque in that its implementation is typically hidden from the service consumer\"입니다. 내부를 숨기는 대신 서비스 설명을 공개하는데, 그것은 \"the service description which contains the information necessary to interact with the service\"입니다. 그러면 세 가지가 갖춰집니다 — 서로를 볼 수 있고(visibility), 메시지 교환으로 상호작용하고(interaction, \"Typically mediated by the exchange of messages\"), 그 결과로 실제 효과가 생깁니다(real world effect). 그리고 그 상호작용이 일어나는 바탕을 실행 맥락이라고 부릅니다 — \"the set of technical and business elements that form a path between those with needs\" and those with capabilities.",
  },

  components: [
    {
      name: "서비스 (Service)",
      role:
        "능력에 접근할 수 있게 하는 수단입니다. OASIS: \"A service is a mechanism to enable access to one or more capabilities.\" 중요한 성질은 불투명성입니다 — \"A service is opaque in that its implementation is typically hidden from the service consumer.\"",
      notResponsibleFor: [
        "내부 구현의 공개",
        "소비자의 사정에 맞춘 구현 — 서비스는 여러 소비자를 상대합니다",
      ],
      connects:
        "서비스 설명을 통해 소비자와 연결됩니다. 소비자는 설명만 보고 호출할 수 있어야 합니다.",
      inOms:
        "재고 조회 서비스는 재고가 어느 DB에 어떤 형태로 있는지 드러내지 않고, '상품 코드로 가용 수량을 조회한다'는 능력만 제공합니다.",
    },
    {
      name: "서비스 설명 (Service Description)",
      role:
        "서비스를 쓰기 위해 필요한 정보입니다. OASIS: \"the service description which contains the information necessary to interact with the service.\" 내부를 숨기면서도 쓸 수 있게 만드는 장치입니다.",
      notResponsibleFor: ["구현 세부사항의 전달"],
      connects:
        "가시성의 전제입니다. 설명을 찾을 수 없으면 서비스가 있어도 쓸 수 없습니다.",
      inOms:
        "WSDL이나 OpenAPI 명세, 그리고 그것만으로 부족한 부분 — 호출 조건, 응답 지연, 장애 시 동작, 사용 제한.",
    },
    {
      name: "가시성 (Visibility)",
      role:
        "필요를 가진 쪽과 능력을 가진 쪽이 서로를 볼 수 있는 상태입니다. OASIS: \"Visibility refers to the capacity for those with needs and those with capabilities\" \"to be able to see each other.\"",
      notResponsibleFor: ["실제 호출 — 보이는 것과 쓸 수 있는 것은 다릅니다"],
      connects:
        "서비스 설명이 공개되고 찾을 수 있어야 가시성이 생깁니다. 레지스트리나 카탈로그가 그 수단입니다.",
      inOms:
        "사내 API 카탈로그에 '재고 조회'가 등재되어 있고, 담당자와 사용 조건이 함께 적혀 있는 상태.",
    },
    {
      name: "상호작용 (Interaction)",
      role:
        "서비스를 실제로 쓰는 행위입니다. OASIS: \"Typically mediated by the exchange of messages, an interaction proceeds through a series of information exchanges and invoked actions.\"",
      notResponsibleFor: ["특정 프로토콜 강제"],
      connects:
        "메시지 교환이 기본 형태이지만, 참조 모델은 특정 기술을 지정하지 않습니다.",
      inOms:
        "주문 시스템이 재고 서비스에 조회 메시지를 보내고 응답을 받는 일련의 교환.",
    },
    {
      name: "실제 효과 (Real World Effect)",
      role:
        "서비스를 쓰는 목적입니다. OASIS: \"The purpose of using a capability is to realize one or more real world effects.\" 기술적 응답이 아니라 세상에 생긴 변화가 기준입니다.",
      notResponsibleFor: [],
      connects:
        "효과가 무엇인지 명확하지 않으면 서비스 설명이 불완전한 것입니다.",
      inOms:
        "'재고 예약' 서비스의 실제 효과는 응답 JSON이 아니라 '그 상품의 가용 수량이 줄었다'는 상태 변화입니다.",
    },
    {
      name: "실행 맥락 (Execution Context)",
      role:
        "상호작용이 일어나는 바탕입니다. OASIS: \"the set of technical and business elements that form a path between those with needs\" and those with capabilities.",
      notResponsibleFor: [],
      connects:
        "기술적 요소(프로토콜, 네트워크)뿐 아니라 업무적 요소(계약, 정책, 권한)를 포함한다는 점이 특징입니다.",
      inOms:
        "그룹사 간 연동이라면 보안 정책, 사용량 한도, 장애 시 책임 범위가 모두 실행 맥락의 일부입니다.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 4,
    nodes: [
      {
        id: "consumer",
        label: "주문 시스템",
        sublabel: "서비스 소비자",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "능력이 필요한 쪽입니다. 제공자의 내부를 모르고, 서비스 설명만 보고 호출합니다.",
      },
      {
        id: "registry",
        label: "서비스 레지스트리",
        sublabel: "가시성의 수단",
        kind: "outbound",
        col: 1,
        row: 0,
        detail:
          "서비스 설명을 찾을 수 있게 하는 자리입니다. OASIS가 말하는 가시성 — 필요를 가진 쪽과 능력을 가진 쪽이 서로를 볼 수 있는 상태 — 을 만드는 장치입니다. 레지스트리 제품일 수도 있고 사내 API 카탈로그 문서일 수도 있습니다.",
      },
      {
        id: "desc",
        label: "서비스 설명",
        sublabel: "계약",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "\"the service description which contains the information necessary to interact with the service\". 내부를 숨기면서도 쓸 수 있게 하는 유일한 통로입니다. 설명이 부실하면 소비자가 결국 내부를 추측하게 됩니다.",
      },
      {
        id: "svc-inv",
        label: "재고 서비스",
        sublabel: "물류팀 소유",
        kind: "domain",
        col: 2,
        row: 0,
        detail:
          "\"A service is opaque in that its implementation is typically hidden from the service consumer.\" 안에 무엇이 있는지 소비자는 모르고, 알 필요도 없어야 합니다.",
      },
      {
        id: "svc-erp",
        label: "ERP 서비스",
        sublabel: "재무팀 소유",
        kind: "domain",
        col: 2,
        row: 1,
        detail:
          "다른 부서가 소유하고 다른 주기로 운영합니다. SOA의 정의에 \"different ownership domains\"이 들어간 것이 이런 상황을 가리킵니다.",
      },
      {
        id: "svc-ext",
        label: "물류 파트너 서비스",
        sublabel: "외부 회사 소유",
        kind: "external",
        col: 2,
        row: 2,
        detail:
          "회사 경계 밖입니다. 여기서는 실행 맥락에 계약, 보안 정책, 사용량 한도, 장애 시 책임 범위 같은 업무적 요소가 포함됩니다.",
      },
      {
        id: "legacy",
        label: "메인프레임 · 레거시",
        sublabel: "서비스 뒤에 숨음",
        kind: "store",
        col: 3,
        row: 1,
        detail:
          "SOA의 실무적 가치가 여기 있습니다. 바꿀 수 없는 레거시 시스템을 서비스로 감싸면, 소비자는 그 존재를 모른 채 현대적인 방식으로 호출할 수 있습니다.",
      },
    ],
    groups: [
      {
        label: "소유 주체가 서로 다름",
        fromCol: 2,
        toCol: 2,
        fromRow: 0,
        toRow: 2,
        tone: "domain",
      },
    ],
    runtimeEdges: [
      { from: "consumer", to: "registry", kind: "runtime", label: "서비스 찾기" },
      { from: "registry", to: "desc", kind: "runtime" },
      { from: "consumer", to: "svc-inv", kind: "runtime", label: "메시지 교환" },
      { from: "consumer", to: "svc-erp", kind: "runtime" },
      { from: "consumer", to: "svc-ext", kind: "runtime" },
      { from: "svc-erp", to: "legacy", kind: "runtime", label: "내부 — 숨겨짐" },
    ],
    dependencyEdges: [
      { from: "consumer", to: "desc", kind: "dependency", label: "설명에만 의존" },
      { from: "svc-inv", to: "desc", kind: "dependency", label: "설명을 제공" },
      { from: "svc-erp", to: "desc", kind: "dependency" },
      { from: "svc-ext", to: "desc", kind: "dependency" },
    ],
    runtimeNote:
      "소비자는 먼저 서비스를 찾고(가시성), 설명에 따라 메시지를 교환하고(상호작용), 그 결과로 실제 효과가 생깁니다. OASIS가 든 세 핵심 개념이 그대로 흐름이 됩니다. 주목할 점은 ERP 서비스 뒤에 메인프레임이 있다는 사실을 소비자가 모른다는 것입니다 — 서비스의 불투명성이 그 역할을 합니다.",
    dependencyNote:
      "모든 의존이 서비스 설명으로 모입니다. 소비자가 제공자의 내부 구조나 데이터베이스에 의존하는 선이 하나도 없다는 점이 핵심입니다. 소유 주체가 다르기 때문에 이것이 선택이 아니라 필수입니다 — 상대 팀은 우리 사정을 고려해 주지 않고, 우리는 상대의 변경 일정을 통제할 수 없습니다. 반대로 말하면, 설명이 부실해서 소비자가 내부 동작을 추측해 코딩하기 시작하면 SOA가 약속한 것이 전부 사라집니다.",
    altText:
      "왼쪽에 서비스 소비자인 주문 시스템이 있습니다. 가운데에 서비스 레지스트리와 서비스 설명이 있고, 그 오른쪽에 재고 서비스(물류팀 소유), ERP 서비스(재무팀 소유), 물류 파트너 서비스(외부 회사 소유)가 세로로 있습니다. 가장 오른쪽에 메인프레임 레거시가 있는데 ERP 서비스 뒤에 숨어 있습니다. 소비자의 모든 의존은 서비스 설명으로만 향합니다.",
  },

  flow: [
    {
      id: "soa1",
      title: "필요한 능력을 찾음",
      actor: "소비자 → 레지스트리",
      what: "'상품 가용 수량을 조회하는 능력'이 이미 있는지 찾습니다.",
      data: "검색 조건 → 서비스 목록과 설명 위치.",
      codeLocation: "사내 API 카탈로그 / 서비스 레지스트리",
      failure:
        "가장 흔한 실패 지점입니다. 레지스트리가 비어 있거나 낡으면 가시성이 없고, 그러면 팀마다 같은 기능을 다시 만듭니다. 이것은 기술 문제가 아니라 유지 관리의 문제입니다.",
      highlight: "registry",
    },
    {
      id: "soa2",
      title: "서비스 설명을 읽고 계약을 확인",
      actor: "소비자",
      what: "입력과 출력, 호출 조건, 실제 효과, 오류 응답을 확인합니다.",
      data: "WSDL 또는 OpenAPI 명세 + 운영 조건 문서.",
      codeLocation: "contracts/inventory-service.yaml",
      failure:
        "설명에 '정상 응답'만 있고 장애 시 동작, 지연 분포, 사용량 한도가 없는 경우가 많습니다. 그러면 소비자가 운영에서 처음 배우게 됩니다.",
      highlight: "desc",
    },
    {
      id: "soa3",
      title: "메시지를 교환",
      actor: "소비자 → 서비스",
      what: "설명에 정의된 형식으로 요청을 보내고 응답을 받습니다.",
      data: "메시지. OASIS: \"an interaction proceeds through a series of information exchanges and invoked actions.\"",
      codeLocation: "client/InventoryServiceClient.java",
      failure:
        "조직 경계를 넘는 호출이므로 네트워크 실패, 인증 만료, 상대 시스템 점검이 모두 일어납니다. 상대의 가동 시간을 통제할 수 없다는 점이 사내 모듈 호출과의 결정적 차이입니다.",
      highlight: "svc-inv",
    },
    {
      id: "soa4",
      title: "서비스가 내부에서 처리 — 소비자는 모름",
      actor: "서비스 → 레거시",
      what: "실제로는 메인프레임을 호출하거나 야간 배치 결과를 읽을 수도 있습니다.",
      data: "내부 처리. 소비자에게 드러나지 않습니다.",
      codeLocation: "서비스 제공자의 내부 — 소비자가 볼 수 없음",
      failure:
        "내부 구현의 성질이 응답 지연이나 데이터 신선도로 새어 나옵니다. '실시간 조회인 줄 알았는데 전날 마감 데이터'인 경우가 대표적이고, 그래서 서비스 설명에 데이터의 기준 시점을 적어야 합니다.",
      highlight: "legacy",
    },
    {
      id: "soa5",
      title: "실제 효과가 발생",
      actor: "서비스",
      what: "조회라면 상태 변화가 없고, 예약이라면 가용 수량이 실제로 줄어듭니다.",
      data: "응답 메시지 + 세상의 상태 변화.",
      codeLocation: "서비스 제공자 내부",
      failure:
        "응답은 못 받았는데 효과는 발생한 경우가 가장 어렵습니다. 타임아웃 후 재시도하면 두 번 예약될 수 있고, 조직 경계를 넘으면 그 상태를 직접 확인할 방법도 제한적입니다. 그래서 조회용 확인 API나 멱등성 키를 설명에 포함시켜야 합니다.",
      highlight: "svc-inv",
    },
  ],

  directory: {
    tree: [
      { path: "oms/", depth: 0, kind: "dir", note: "서비스 소비자" },
      { path: "src/main/java/.../oms/", depth: 1, kind: "dir" },
      { path: "order/", depth: 2, kind: "dir" },
      { path: "integration/", depth: 2, kind: "dir", note: "외부 서비스 연동" },
      { path: "inventory/InventoryServiceClient.java", depth: 3, kind: "file" },
      { path: "inventory/InventoryDto.java", depth: 3, kind: "file", note: "우리 쪽 모델" },
      { path: "inventory/InventoryTranslator.java", depth: 3, kind: "file", note: "번역" },
      { path: "erp/ErpServiceClient.java", depth: 3, kind: "file" },
      { path: "contracts/", depth: 1, kind: "dir", note: "받은 서비스 설명" },
      { path: "inventory-service-v2.yaml", depth: 2, kind: "file" },
      { path: "erp-service.wsdl", depth: 2, kind: "file" },
      { path: "docs/integration/", depth: 1, kind: "dir", note: "설명에 없는 운영 조건" },
      { path: "inventory-service.md", depth: 2, kind: "file", note: "한도·지연·장애 시 동작" },
    ],
    rationale: [
      {
        title: "integration/ 폴더가 따로 있는 이유",
        detail:
          "외부 서비스 호출 코드를 한곳에 모으면 '우리가 누구에게 의존하는가'가 폴더 목록으로 드러납니다. 그리고 상대가 계약을 바꿀 때 고칠 범위가 이 폴더 안으로 제한됩니다.",
      },
      {
        title: "Translator가 있는 이유",
        detail:
          "상대 서비스의 응답 모양을 우리 도메인 모델에 그대로 쓰면, 상대의 필드 이름이 우리 코드 전체에 퍼집니다. 번역 계층을 두면 상대의 변경이 이 파일 하나에서 멈춥니다. 소유 주체가 다를수록 이 분리의 가치가 커집니다.",
      },
      {
        title: "contracts/에 받은 명세를 보관하는 이유",
        detail:
          "상대가 명세를 바꾸면 우리가 가진 사본과 비교해 무엇이 달라졌는지 알 수 있습니다. 조직 경계를 넘으면 '언제 바뀌었는지' 알림을 못 받는 경우가 많기 때문에, 사본을 두고 주기적으로 비교하는 것이 현실적인 방어입니다.",
      },
      {
        title: "docs/integration/이 별도로 필요한 이유",
        detail:
          "서비스 설명은 보통 요청·응답 형식만 담습니다. 그런데 실제로 필요한 것은 사용량 한도, 평균·최악 지연, 점검 시간, 장애 시 어떤 응답이 오는지, 데이터의 기준 시점입니다. OASIS가 실행 맥락에 \"technical and business elements\"를 모두 포함시킨 이유가 이것이고, 그 업무적 요소가 명세 파일에는 들어가지 않습니다.",
      },
    ],
    alternatives:
      "서비스 설명의 형식은 시대에 따라 달라졌습니다. SOAP/WSDL 기반 구성이 전통적이고, 지금은 REST + OpenAPI나 gRPC + Protobuf가 더 흔합니다. OASIS 참조 모델은 특정 기술을 지정하지 않으므로 어느 쪽이든 SOA에 어긋나지 않습니다 — \"The reference model does not endorse any particular service-oriented architecture.\" 중개 계층도 선택입니다. ESB 같은 중앙 중개자를 두면 라우팅과 변환을 한곳에서 관리할 수 있지만, 그 중개자에 업무 로직이 쌓이면 새로운 단일 병목이 됩니다. Lewis와 Fowler가 마이크로서비스의 원칙으로 \"Smart endpoints and dumb pipes\"를 내세운 것이 이 경험에 대한 반응으로 읽힙니다 — 다만 그들이 ESB를 어떻게 평가했는지는 이 사이트에서 원문을 직접 확인하지 못했으므로 단정하지 않습니다.",
    caveat:
      "서비스를 만들었다고 SOA의 가치가 생기는 것이 아닙니다. 세 가지가 함께 있어야 합니다. ① 가시성 — 레지스트리나 카탈로그가 최신 상태로 유지되는가. 이것이 가장 먼저 무너지고, 무너지면 팀마다 같은 기능을 다시 만듭니다. ② 불투명성 — 소비자가 제공자의 DB나 내부 테이블을 직접 읽고 있지 않은가. 급할 때 'DB 계정 하나만 주세요'로 시작된 연결이 실제로는 가장 흔한 위반입니다. ③ 설명의 완전성 — 장애 시 동작, 지연, 한도, 데이터 기준 시점이 적혀 있는가. 셋 다 기술이 아니라 운영과 합의의 문제이고, 그래서 SOA의 성패는 도구 선택보다 조직의 규율에서 갈립니다.",
  },

  code: {
    intro:
      "SOA의 코드는 '남의 시스템을 쓰는 법'에 관한 것입니다. 두 가지를 봅니다. ① 서비스 설명만 보고 호출하는 클라이언트와, 상대 모델을 우리 모델로 옮기는 번역 계층. ② 조직 경계를 넘을 때 반드시 필요한 것들 — 타임아웃, 멱등성, 그리고 '응답은 못 받았는데 효과는 발생한' 경우의 확인 경로.",

    howToRun:
      "실제 외부 서비스 없이 확인하려면 명세를 기반으로 한 모의 서버를 띄워 연동 코드를 돌려 봅니다. 조직 경계를 넘는 연동에서는 상대 시스템의 테스트 환경 접근이 늦게 열리는 경우가 많아, 명세만으로 개발을 시작할 수 있게 만드는 것이 실무적으로 중요합니다.",
    omitted: [
      "인증 — 실제로는 조직 간 인증(상호 TLS, OAuth 클라이언트 자격 증명)이 필요합니다",
      "서킷 브레이커",
      "감사 로그 — 조직 경계를 넘는 호출은 보통 기록 의무가 있습니다",
      "사용량 제한 대응",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상. 외부 서비스는 HTTP + OpenAPI 명세를 가정합니다.",
        files: [
      {
        path: "integration/inventory/InventoryServiceClient.java",
        lang: "java",
        does:
          "외부 재고 서비스를 호출합니다. 내부 구현을 모른 채 설명에 정의된 계약만 사용합니다.",
        connects:
          "contracts/inventory-service-v2.yaml의 계약을 따릅니다. 응답은 Translator가 우리 모델로 옮깁니다.",
        principle:
          "두 가지가 SOA의 성격을 보여 줍니다. ① 이 클라이언트는 상대의 DB도 테이블도 모릅니다 — 서비스의 불투명성입니다. ② reservationId를 멱등성 키로 보내고, 응답을 못 받았을 때 확인할 수 있는 조회 경로를 따로 둡니다. 조직 경계를 넘으면 '효과는 발생했는데 응답만 못 받은' 상태를 상대의 DB를 열어 확인할 수 없기 때문에, 그 확인 수단 자체가 서비스 계약의 일부여야 합니다. OASIS가 실제 효과(real world effect)를 핵심 개념으로 둔 이유가 여기서 실감됩니다 — 중요한 것은 응답이 아니라 세상에 생긴 변화입니다.",
        production:
          "서킷 브레이커와 사용량 한도 대응이 필요합니다. 그리고 조직 경계를 넘는 호출은 보통 감사 기록 의무가 있어, 요청·응답을 (민감 정보를 가린 채) 남겨야 합니다. 인증 토큰의 만료와 갱신도 실제로는 큰 비중을 차지합니다.",
        highlightLines: [19, 20, 21, 22, 43, 44],
        highlightNote:
          "다른 조직의 서비스를 부를 때 두는 번역기와, 응답 코드마다 다른 업무 의미를 가르는 부분입니다.",
        code: `package com.example.oms.integration.inventory;

import org.springframework.stereotype.Component;
import java.net.http.*;
import java.net.URI;
import java.time.Duration;
import java.util.List;

/**
 * 외부 재고 서비스 클라이언트.
 * 상대의 DB도 테이블도 모른다 — 서비스는 불투명하다.
 * 아는 것은 contracts/inventory-service-v2.yaml 뿐이다.
 */
@Component
public class InventoryServiceClient {
    private static final Duration TIMEOUT = Duration.ofSeconds(3);

    private final HttpClient http;
    private final String baseUrl;
    private final InventoryTranslator translator;

    /**
     * 재고를 예약한다.
     * reservationId는 멱등성 키다. 조직 경계를 넘는 호출에서는
     * "응답은 못 받았는데 효과는 발생한" 경우를 상대 DB를 열어
     * 확인할 수 없으므로, 키와 확인 경로가 계약의 일부여야 한다.
     */
    public ReservationResult reserve(String reservationId, List<Line> lines) {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl + "/v2/reservations"))
                .timeout(TIMEOUT)
                .header("Content-Type", "application/json")
                .header("Idempotency-Key", reservationId)
                .POST(HttpRequest.BodyPublishers.ofString(
                        translator.toRequestJson(lines)))
                .build();

        try {
            HttpResponse<String> response =
                    http.send(request, HttpResponse.BodyHandlers.ofString());

            return switch (response.statusCode()) {
                case 201 -> translator.toResult(response.body());
                case 409 -> ReservationResult.insufficient(
                        translator.toShortages(response.body()));
                case 429 -> throw new RateLimited(
                        response.headers().firstValue("Retry-After").orElse("?"));
                default -> throw new ServiceUnavailable(
                        "재고 서비스 오류: " + response.statusCode());
            };
        } catch (java.io.IOException | InterruptedException e) {
            // 효과가 발생했는지 모르는 상태다. 재시도 전에 확인해야 한다.
            throw new ServiceUnavailable("재고 서비스 연결 실패", e);
        }
    }

    /**
     * 타임아웃 뒤에 쓰는 확인 경로.
     * 이 메서드가 계약에 없으면 소비자는 추측하거나 중복 호출하게 된다.
     */
    public ReservationStatus statusOf(String reservationId) {
        // GET /v2/reservations/{id}
        return null;
    }

    public record Line(String productId, int quantity) {}
    public static class ServiceUnavailable extends RuntimeException { /* ... */ }
    public static class RateLimited extends RuntimeException { /* ... */ }
}`,
      },
      {
        path: "integration/inventory/InventoryTranslator.java",
        lang: "java",
        does:
          "외부 서비스의 모델을 우리 도메인 모델로 옮깁니다.",
        connects:
          "클라이언트와 우리 도메인 사이에 있습니다. 상대의 필드 이름이 이 파일을 넘어가지 않습니다.",
        principle:
          "소유 주체가 다르다는 전제에서 이 계층이 왜 필요한지가 분명해집니다. 상대 팀은 우리 사정과 무관하게 필드 이름을 바꾸고 코드 값을 추가합니다. 번역 계층이 없으면 그 변경이 우리 코드 전체로 번지고, 있으면 이 파일 하나에서 멈춥니다. 그리고 알 수 없는 코드 값을 만났을 때 어떻게 할지(예외를 던질지, 기본값으로 둘지)를 명시적으로 결정하게 만드는 것도 이 계층의 역할입니다.",
        production:
          "계약 버전이 올라가면 번역 규칙이 둘이 됩니다. 보통은 버전별 Translator를 두고 설정으로 고릅니다. 그리고 상대의 명세 사본과 실제 응답이 어긋나는 일이 자주 있으므로, 알 수 없는 필드와 값을 로그로 남겨 두면 변경을 일찍 발견할 수 있습니다.",
        highlightLines: [12, 13, 14],
        highlightNote:
          "상대의 코드값을 우리 언어로 바꾸는 자리입니다. 상대의 어휘가 안으로 새지 않게 합니다.",
        code: `package com.example.oms.integration.inventory;

import com.example.oms.order.domain.StockStatus;
import org.springframework.stereotype.Component;

@Component
public class InventoryTranslator {
    /**
     * 상대의 코드 값을 우리 개념으로 옮긴다.
     * 이 매핑이 없으면 "AVAIL", "PART", "NONE" 같은
     * 남의 약어가 우리 도메인 코드 전체에 퍼진다.
     */
    public StockStatus toStatus(String externalCode) {
        return switch (externalCode) {
            case "AVAIL" -> StockStatus.SUFFICIENT;
            case "PART" -> StockStatus.PARTIAL;
            case "NONE" -> StockStatus.NONE;
            // 알 수 없는 값을 만나면 조용히 넘기지 않는다.
            // 상대가 코드 값을 추가했다는 신호이고,
            // 기본값으로 처리하면 잘못된 판단이 운영에 들어간다.
            default -> throw new UnknownContractValueException(
                    "inventory.status", externalCode);
        };
    }

    public String toRequestJson(java.util.List<InventoryServiceClient.Line> lines) {
        // 우리 모델 → 상대 형식. 필드 이름이 여기서 바뀐다.
        //   productId → "item_cd", quantity → "req_qty"
        return "...";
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
        path: "integration/inventoryService.js",
        lang: "javascript",
        does:
          "외부 재고 서비스 호출과 번역을 한곳에서 처리합니다.",
        connects:
          "주문 처리 코드는 이 모듈이 돌려주는 우리 모델만 봅니다. 상대의 형식은 여기서 끝납니다.",
        principle:
          "모듈 하나가 '하나의 외부 서비스와의 관계 전부'를 담습니다. 호출, 번역, 타임아웃, 멱등성 키, 확인 경로가 모두 여기 있어서, 상대가 계약을 바꿨을 때 고칠 파일이 하나입니다. 그리고 반환 값이 상대 응답의 변형이 아니라 우리 개념으로 만들어진다는 점을 보세요 — sufficient, shortages 같은 이름은 우리 도메인의 말입니다.",
        production:
          "인증 토큰 관리가 빠져 있습니다. 조직 간 연동에서는 토큰 만료와 갱신, 그리고 갱신 실패 시의 동작이 실제로 가장 자주 문제를 일으킵니다. 그리고 상대의 점검 시간을 알고 있다면 그 시간대의 실패를 다르게 처리하는 것이 운영에 도움이 됩니다.",
        highlightLines: [10, 11, 12],
        highlightNote:
          "조직 경계를 넘으면 상대 DB를 열어 확인할 수 없으므로, 계약에 반드시 있어야 하는 요소입니다.",
        code: `'use strict';

const TIMEOUT_MS = 3000;

function createInventoryService({ baseUrl, fetchImpl = fetch }) {
  async function reserve({ reservationId, lines }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    // 멱등성 키. 타임아웃 후 재시도가 이중 예약이 되지 않게 한다.
    // 조직 경계를 넘으면 상대 DB를 열어 확인할 수 없으므로
    // 이 키와 아래 statusOf가 계약의 필수 요소다.
    const headers = {
      'Content-Type': 'application/json',
      'Idempotency-Key': reservationId,
    };

    try {
      const res = await fetchImpl(baseUrl + '/v2/reservations', {
        method: 'POST',
        headers,
        signal: controller.signal,
        // 상대 형식으로 변환한다. 필드 이름이 여기서 바뀐다.
        body: JSON.stringify({
          items: lines.map((l) => ({ item_cd: l.productId, req_qty: l.quantity })),
        }),
      });

      if (res.status === 201) {
        const body = await res.json();
        // 우리 개념으로 돌려준다. 상대의 약어가 밖으로 나가지 않는다.
        return { sufficient: true, reservationId: body.rsv_no };
      }
      if (res.status === 409) {
        const body = await res.json();
        return {
          sufficient: false,
          shortages: body.shortage_list.map((s) => ({
            productId: s.item_cd,
            requested: s.req_qty,
            available: s.avail_qty,
          })),
        };
      }
      if (res.status === 429) {
        throw Object.assign(new Error('RATE_LIMITED'), {
          retryAfter: res.headers.get('Retry-After'),
        });
      }
      throw new Error('INVENTORY_SERVICE_ERROR:' + res.status);
    } catch (err) {
      if (err.name === 'AbortError') {
        // 효과가 발생했는지 모르는 상태. 재시도 전에 확인한다.
        throw new Error('INVENTORY_SERVICE_TIMEOUT');
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async function statusOf(reservationId) {
    // 타임아웃 뒤에 실제 효과가 발생했는지 확인하는 경로.
    const res = await fetchImpl(baseUrl + '/v2/reservations/' + reservationId);
    if (res.status === 404) return { exists: false };
    const body = await res.json();
    return { exists: true, sufficient: body.status === 'RESERVED' };
  }

  return { reserve, statusOf };
}

module.exports = { createInventoryService };`,
      },
      {
        path: "contracts/inventory-service-v2.yaml",
        lang: "text",
        does:
          "서비스 설명의 예입니다. 형식뿐 아니라 운영 조건을 함께 적습니다.",
        connects:
          "소비자가 이것만 보고 구현할 수 있어야 합니다.",
        principle:
          "OASIS의 서비스 설명은 \"the information necessary to interact with the service\"입니다. '필요한 정보'에는 요청·응답 형식만 들어가지 않습니다. 실행 맥락이 \"technical and business elements\"를 모두 포함하듯, 사용량 한도와 점검 시간과 데이터 기준 시점도 상호작용에 필요한 정보입니다. 이 부분이 빠진 명세가 매우 흔하고, 그러면 소비자가 운영 장애를 통해 배우게 됩니다.",
        production:
          "명세가 실제 동작과 어긋나는 일이 흔합니다. 계약 테스트를 양쪽에서 돌리거나, 최소한 소비자 쪽에서 명세 기반 검증을 해 두면 어긋남을 일찍 발견할 수 있습니다.",
        highlightLines: [22, 23, 24, 25, 26, 27],
        highlightNote:
          "명세에서 보통 빠지는 운영 조건입니다. 이게 없으면 소비자는 장애를 통해 배우게 됩니다.",
        code: `openapi: 3.0.3
info:
  title: 재고 서비스
  version: "2.0"
  description: |
    상품 가용 수량 조회와 예약.
    소유: 물류팀 (담당 채널 #logistics-platform)

paths:
  /v2/reservations:
    post:
      summary: 재고 예약
      parameters:
        - name: Idempotency-Key
          in: header
          required: true
          description: 동일 키의 재요청은 재처리하지 않고 첫 결과를 반환합니다.
      responses:
        "201": { description: 예약 성공 }
        "409": { description: 재고 부족 (shortage_list 포함) }
        "429": { description: 사용량 한도 초과. Retry-After 헤더 참조 }

# ── 여기부터가 보통 빠지는 부분 ─────────────────────────
# 명세에 형식만 있고 아래 내용이 없으면
# 소비자는 운영 장애를 통해 배우게 된다.
x-operational:
  rateLimit: "분당 600회 (클라이언트 단위)"
  latency:
    p50: "120ms"
    p99: "900ms"
  maintenance: "매주 일요일 02:00-03:00 KST (503 응답)"
  dataFreshness: "실시간. 단 창고별 수량은 최대 5초 지연될 수 있음"
  onFailure: |
    503이면 재시도 가능. 429면 Retry-After 만큼 대기.
    타임아웃 시 GET /v2/reservations/{id} 로 효과 발생 여부 확인.
  realWorldEffect: |
    201 응답 시 해당 상품의 가용 수량이 실제로 감소합니다.
    30분 내 확정(confirm)하지 않으면 자동 해제됩니다.`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "provider-change",
      trigger:
        "재고 서비스 담당 팀이 v3를 출시하며 응답 필드 이름과 일부 코드 값을 바꿨습니다. v2는 6개월 뒤 종료됩니다.",
      before:
        "우리 코드는 InventoryServiceClient와 InventoryTranslator를 통해서만 그 서비스를 씁니다.",
      impactPoint: "integration/inventory 폴더 안.",
      touched: [
        {
          path: "integration/inventory/InventoryTranslator.java",
          why: "새 필드 이름과 코드 값에 대한 매핑을 추가합니다.",
        },
        {
          path: "integration/inventory/InventoryServiceClient.java",
          why: "엔드포인트 경로와 요청 형식을 바꿉니다.",
        },
        {
          path: "contracts/inventory-service-v3.yaml",
          why: "새 명세 사본을 보관합니다.",
        },
      ],
      untouched: [
        {
          path: "order/ 도메인과 업무 로직",
          why: "상대의 필드 이름이 번역 계층을 넘지 않았기 때문입니다.",
        },
      ],
      caveat:
        "번역 계층이 막아 주지 못하는 변경이 있습니다. ① 의미가 바뀐 경우 — 같은 필드인데 '가용 수량'이 '총 수량'으로 바뀌면 번역으로 복구할 수 없고 업무 로직이 바뀝니다. ② 보장이 바뀐 경우 — v2는 실시간이었는데 v3는 5초 지연이라면, '조회 직후 예약하면 정확하다'고 가정한 코드가 틀리게 됩니다. ③ 호출 방식이 바뀐 경우 — 동기였던 것이 비동기 콜백으로 바뀌면 호출 구조 자체가 달라집니다. 그리고 조직 경계를 넘을 때 가장 현실적인 문제는 기술이 아니라 일정입니다. 상대의 v2 종료일은 우리가 통제할 수 없고, 우리 쪽에 다른 급한 일이 있어도 그 날짜를 맞춰야 합니다.",
      condition:
        "상대 모델이 번역 계층을 넘지 않았을 것. 그리고 의미와 보장이 바뀌지 않았을 것.",
      versus:
        "사내 모듈이었다면 호출하는 쪽과 함께 바꾸고 한 번에 배포하면 됩니다. 조직 경계를 넘으면 상대는 우리 일정을 고려하지 않고, 두 버전이 공존하는 기간을 우리가 감당해야 합니다. 이것이 \"different ownership domains\"이라는 전제가 만드는 실제 차이입니다.",
    },
    {
      id: "new-consumer",
      trigger:
        "다른 팀이 만드는 모바일 앱도 재고 조회가 필요합니다. 우리 OMS에 요청이 왔습니다.",
      before:
        "재고 서비스는 물류팀 것이고, 우리는 소비자일 뿐입니다.",
      impactPoint:
        "우리가 중개할 것인지, 그 팀이 직접 쓰게 할 것인지를 정해야 합니다.",
      touched: [
        {
          path: "사내 API 카탈로그",
          why: "재고 서비스의 존재와 사용 조건을 그 팀이 찾을 수 있게 합니다. 이것이 가시성입니다.",
        },
      ],
      untouched: [
        {
          path: "우리 integration 코드",
          why: "그 팀이 직접 쓰기로 했다면 우리 코드는 바뀌지 않습니다.",
        },
      ],
      caveat:
        "여기서 흔한 실수가 '우리를 거쳐 가게 하는 것'입니다. 우리 OMS에 재고 조회 API를 만들어 그 팀에게 주면 당장은 빠르지만, 우리가 재고 서비스의 중개자가 되어 버립니다. 그러면 재고 쪽 변경이 우리를 거쳐 전파되고, 그 팀의 사용 패턴이 우리 부하가 되고, 장애 문의가 우리에게 옵니다. SOA의 가시성이 하려는 일이 정확히 이것을 막는 것입니다 — 필요를 가진 쪽이 능력을 가진 쪽을 직접 볼 수 있게 하는 것. 다만 예외가 있습니다. 재고 데이터에 우리 OMS만 아는 업무 규칙(예: 특정 몰의 예약 수량 제외)을 적용해야 한다면, 그것은 중개가 아니라 우리의 고유한 능력이므로 우리 서비스로 제공하는 것이 맞습니다. 구분 기준은 '우리가 더하는 것이 있는가'입니다.",
      condition:
        "레지스트리나 카탈로그가 유지되고 있을 것. 그것이 없으면 모든 발견이 사람을 통하게 되고, 결국 중개 요청으로 이어집니다.",
      versus:
        "SOA가 아니었다면 그 팀은 물류팀 DB 계정을 요청했을 것이고, 그 순간 물류팀은 테이블 구조를 바꿀 수 없게 됩니다.",
    },
  ],

  pros: [
    {
      claim: "소유 주체가 다른 시스템들을 안정적으로 연결합니다",
      because:
        "OASIS의 정의에 \"that may be under the control of different ownership domains\"이 들어간 것이 이 목적입니다. 서비스가 불투명하므로 상대의 내부 변경이 우리에게 전파되지 않고, 상대도 우리를 고려하지 않고 내부를 바꿀 수 있습니다. 조직을 가로지르는 연동에서 이것은 큰 가치입니다.",
      unless:
        "서비스 설명이 부실하면 소비자가 내부 동작을 추측하게 되고, 그 순간 불투명성이 깨집니다.",
    },
    {
      claim: "레거시 시스템을 바꾸지 않고 감쌀 수 있습니다",
      because:
        "서비스는 구현을 숨기므로, 뒤에 메인프레임이 있든 야간 배치가 있든 소비자는 모릅니다. 바꿀 수 없는 시스템을 현대적인 방식으로 쓸 수 있게 하는 가장 현실적인 수단이고, 많은 조직에서 SOA를 도입한 실제 이유가 이것입니다.",
      unless:
        "내부 구현의 성질(지연, 데이터 신선도, 가용 시간)은 결국 밖으로 새어 나옵니다. 감싼다고 레거시의 한계가 사라지지는 않습니다.",
    },
    {
      claim: "같은 능력을 여러 번 만들지 않게 합니다",
      because:
        "가시성이 확보되면 '이미 있는가'를 먼저 확인할 수 있습니다. OASIS가 가시성을 핵심 개념으로 둔 이유이고, 부서가 많은 조직에서 중복 개발 비용은 생각보다 큽니다.",
      unless:
        "카탈로그 유지가 실패하면 이 효과가 통째로 사라집니다. 그리고 유지는 기술이 아니라 꾸준한 운영의 문제라서 대부분의 조직에서 먼저 무너지는 부분입니다.",
    },
    {
      claim: "연동 방식이 통일되어 학습과 운영 비용이 줄어듭니다",
      because:
        "모든 연동이 같은 형태의 설명과 같은 상호작용 규칙을 따르면, 새 연동을 추가할 때마다 처음부터 배울 필요가 없습니다. 장애 때 볼 곳도 비슷해집니다.",
      unless:
        "통일을 위해 중앙 중개 계층을 두고 거기에 업무 로직까지 넣으면, 그 중개자가 새로운 병목이자 단일 실패 지점이 됩니다.",
    },
  ],

  cons: [
    {
      claim: "용어가 모호해서 무엇을 하기로 했는지 합의가 어렵습니다",
      because:
        "OASIS 참조 모델 자체가 \"not directly tied to any standards, technologies or other concrete implementation details\"이고 \"does not endorse any particular service-oriented architecture\"입니다. 즉 '무엇을 해야 하는가'에 대한 구체적인 답을 주지 않습니다. 그래서 같은 조직 안에서도 'SOA를 한다'는 말이 사람마다 다른 것을 뜻하게 됩니다.",
      unless:
        "참조 모델을 개념 정리용으로만 쓰고 구체적인 기술 선택과 규칙은 조직이 따로 정하면 됩니다. 실제로 그것이 참조 모델의 의도입니다.",
    },
    {
      claim: "중앙 중개 계층이 새로운 모놀리스가 되기 쉽습니다",
      because:
        "라우팅과 변환을 한곳에 모으면 편하지만, 거기에 업무 로직이 쌓이기 시작하면 모든 연동이 그 계층의 변경 일정에 묶입니다. 그러면 서비스를 나눈 의미가 사라집니다.",
      unless:
        "중개 계층을 라우팅과 프로토콜 변환으로 제한하고 업무 로직을 넣지 않으면 됩니다. Lewis와 Fowler가 마이크로서비스의 원칙으로 \"Smart endpoints and dumb pipes\"를 내세운 것이 같은 방향의 주장입니다.",
    },
    {
      claim: "서비스 설명이 실제로 필요한 정보를 담지 않는 경우가 많습니다",
      because:
        "명세는 보통 요청·응답 형식만 담습니다. 그런데 실제 연동에 필요한 것은 사용량 한도, 지연 분포, 점검 시간, 장애 시 동작, 데이터 기준 시점입니다. OASIS가 실행 맥락에 \"technical and business elements\"를 모두 포함시킨 것과 달리, 현실의 명세 파일에는 업무적 요소가 빠집니다.",
      unless:
        "운영 조건을 명세의 일부로 다루고 변경 시 함께 알리는 규칙을 만들면 됩니다. 기술이 아니라 합의의 문제입니다.",
    },
    {
      claim: "조직 경계를 넘으면 기술보다 일정과 책임이 더 큰 문제가 됩니다",
      because:
        "상대의 버전 종료일, 점검 시간, 장애 대응 수준을 우리가 통제할 수 없습니다. 그리고 문제가 생겼을 때 '어느 쪽 문제인가'를 가리는 데 시간이 걸립니다. 소유 주체가 다르다는 전제가 만드는 비용입니다.",
      unless:
        "같은 조직 안이라면 이 비용이 작습니다. 그런 경우라면 SOA의 규율이 과할 수 있습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "서로 다른 팀이나 회사가 운영하는 시스템을 연결해야 하는 경우",
        why: "OASIS의 정의가 가리키는 바로 그 상황입니다 — \"different ownership domains\". 소유 주체가 같다면 더 가벼운 방법이 있습니다.",
      },
      {
        case: "바꿀 수 없는 레거시 시스템을 계속 써야 하는 경우",
        why: "서비스로 감싸면 소비자는 뒤에 무엇이 있는지 몰라도 됩니다. 레거시를 교체할 때도 서비스 계약만 유지하면 됩니다.",
      },
      {
        case: "같은 기능을 여러 부서가 중복으로 만들고 있는 조직",
        why: "가시성을 확보하는 것만으로도 중복이 줄어듭니다. 기술보다 카탈로그 운영의 문제입니다.",
      },
      {
        case: "외부 파트너와의 연동이 계속 늘어나는 업무",
        why: "연동 방식을 통일해 두면 새 파트너를 추가하는 비용이 일정해집니다.",
      },
    ],
    overkillWhen: [
      {
        case: "하나의 팀이 모든 시스템을 소유한 경우",
        why: "SOA의 전제인 '다른 소유 주체'가 없습니다. 모듈화나 모듈형 모놀리스가 훨씬 가볍고 효과적입니다.",
      },
      {
        case: "연동 대상이 두셋뿐인 경우",
        why: "레지스트리와 표준 설명 형식을 갖추는 비용이 그냥 연동하는 비용보다 큽니다.",
      },
      {
        case: "카탈로그를 유지할 사람이 없는 경우",
        why: "가시성이 없으면 SOA가 약속한 것의 절반이 사라집니다. 그리고 유지되지 않는 카탈로그는 없는 것보다 나쁩니다 — 틀린 정보를 믿게 만듭니다.",
      },
      {
        case: "실시간 성능이 중요한 내부 호출 경로",
        why: "서비스 경계를 넘는 호출은 직렬화와 네트워크 비용을 추가합니다. 그 비용이 정당한 것은 소유 주체가 다를 때입니다.",
      },
    ],
    teamNeeds:
      "기술보다 조직의 합의가 필요합니다. ① 서비스 설명의 표준 형식과 '무엇까지 적을지'에 대한 합의 — 운영 조건 포함 여부가 특히 중요합니다. ② 카탈로그를 유지할 책임자와 절차. ③ 계약 변경 시의 통지와 유예 규칙 — 조직 경계를 넘으면 이것이 없으면 일방적 변경이 장애가 됩니다. ④ 서비스별 소유 팀과 지원 창구. 기술적으로는 명세 작성 도구와 계약 테스트 정도면 충분합니다.",
    smallProjectCost:
      "작은 조직에서는 대부분 과합니다. 시스템이 둘셋이고 한 팀이 전부 소유한다면 '서비스'라는 개념 자체가 추가 비용만 만듭니다. 다만 비용이 거의 없는 부분은 규모와 무관하게 가치가 있습니다 — 외부 시스템 호출 코드를 한 폴더에 모으고, 번역 계층을 두고, 받은 명세의 사본을 보관하고, 운영 조건을 문서로 남기는 것. 이 네 가지는 연동이 하나뿐일 때도 손해가 아닙니다.",
  },

  misconceptions: [
    {
      claim: "SOA는 웹 서비스(SOAP/WSDL)나 ESB를 쓰는 것이다.",
      verdict: "아니요",
      explanation:
        "OASIS 참조 모델은 특정 기술과 무관하다고 명시했습니다 — \"A reference model is not directly tied to any standards, technologies or other concrete implementation details.\" 그리고 웹 서비스에 대해서는 \"Web services are too solution specific to be part of a general reference model\"이라고 썼습니다. 즉 웹 서비스는 SOA를 구현하는 한 가지 방법일 뿐입니다. REST든 gRPC든 메시지 큐든 같은 패러다임을 구현할 수 있습니다. ESB는 더 나아가 특정 제품군의 이야기이며 참조 모델에 등장하는 개념이 아닙니다.",
    },
    {
      claim: "마이크로서비스는 SOA가 실패해서 나온 대체재다.",
      verdict: "조건부",
      explanation:
        "이 관계에 대해 합의된 답이 없다는 것이 정확한 상태입니다. Lewis와 Fowler는 마이크로서비스 글에서 SOA와의 관계를 다루면서 \"others consider microservices to be one form of SOA\"라고 적었습니다 — 즉 하나의 형태로 보는 시각이 있다는 서술이지, 대체 관계라고 선언하지 않았습니다. 강조점은 분명히 다릅니다. SOA는 OASIS 정의대로 소유 주체가 다른 능력을 조직하는 패러다임이고, 마이크로서비스는 하나의 애플리케이션을 독립 배포 단위로 나누는 방식입니다. 하지만 '무엇이 실패했고 무엇이 그것을 대체했다'는 서술은 이 사이트에서 원문으로 확인한 범위를 넘습니다.",
    },
    {
      claim: "API를 만들어 공개하면 SOA다.",
      verdict: "아니요",
      explanation:
        "SOA가 작동하려면 세 가지가 함께 있어야 합니다. OASIS가 든 핵심 개념이 그것입니다 — \"Visibility, interaction, and effect are key concepts for describing the SOA paradigm.\" API가 있어도 찾을 수 없으면 가시성이 없고, 명세에 실제 효과와 운영 조건이 없으면 상호작용이 불완전합니다. 그리고 현실에서 가장 자주 깨지는 것은 불투명성입니다 — API가 있는데도 급하다는 이유로 상대 DB 계정을 받아 직접 조회하는 연결이 하나둘 생기면, API는 장식이 됩니다.",
    },
    {
      claim: "SOA는 성능이 나빠서 쓰면 안 된다.",
      verdict: "조건부",
      explanation:
        "서비스 경계를 넘는 호출이 직렬화와 네트워크 비용을 추가하는 것은 사실입니다. 하지만 그것은 SOA 고유의 문제가 아니라 분산 호출 일반의 비용이고, 마이크로서비스도 똑같이 지불합니다. 판단할 것은 '그 비용이 정당한가'입니다. 소유 주체가 다른 시스템을 연결할 때는 대안이 상대 DB 직접 접근인데, 그쪽이 성능은 좋아도 결합이 훨씬 비쌉니다. 반대로 같은 팀이 소유한 코드 사이에 서비스 경계를 두는 것은 비용만 지불하는 선택입니다. 성능 자체보다 '소유 주체가 다른가'가 기준입니다.",
    },
  ],

  related: [
    {
      slug: "microservices",
      relation:
        "관계에 합의가 없습니다. Lewis와 Fowler는 \"others consider microservices to be one form of SOA\"라고만 적었습니다.",
    },
    {
      slug: "api-gateway",
      relation:
        "조직 경계를 넘는 접근을 한 지점에서 통제하는 수단입니다. 다만 거기에 업무 로직이 쌓이면 중앙 병목이 됩니다.",
    },
    {
      slug: "request-response",
      relation:
        "서비스 호출의 가장 흔한 상호작용 형태입니다. OASIS는 특정 프로토콜을 지정하지 않습니다.",
    },
    {
      slug: "message-queue",
      relation:
        "OASIS가 상호작용을 \"mediated by the exchange of messages\"로 본 만큼, 메시지 기반 연동이 자연스러운 구현입니다.",
    },
    {
      slug: "modular-monolith",
      relation:
        "같은 팀이 소유한 코드를 나눌 때의 더 가벼운 대안입니다. 소유 주체가 같다면 SOA의 규율이 과합니다.",
    },
  ],

  takeaways: [
    "OASIS의 정의에서 핵심은 마지막 구절입니다. 분산된 능력을 조직하는 패러다임이되, 그 능력들이 \"different ownership domains\"에 속할 수 있다는 전제입니다.",
    "세 개념이 중심입니다 — 가시성, 상호작용, 실제 효과. API를 만든 것만으로는 셋 중 하나도 보장되지 않습니다.",
    "서비스는 불투명합니다. 소비자가 제공자의 내부나 DB를 알게 되는 순간 SOA가 약속한 것이 사라집니다.",
    "특정 기술이 아닙니다. 참조 모델 자체가 표준과 기술에 묶이지 않는다고 명시했고, 웹 서비스는 너무 구체적이라 모델에 포함되지 않는다고 했습니다.",
    "마이크로서비스와의 관계는 합의되어 있지 않습니다. 한 형태로 보는 시각이 있다는 것까지가 원문으로 확인되는 범위입니다.",
  ],

  quiz: [
    {
      question:
        "OASIS 참조 모델의 SOA 정의에서, 이 패러다임을 사내 모듈화와 구분 짓는 가장 핵심적인 전제는?",
      options: [
        "웹 서비스 기술을 사용한다는 점",
        "분산된 능력이 서로 다른 소유 주체(ownership domain)의 통제 아래 있을 수 있다는 점",
        "서비스가 반드시 네트워크를 통해 호출된다는 점",
        "중앙 ESB를 통해 통신한다는 점",
      ],
      answerIndex: 1,
      explanation:
        "정의 전체가 \"Service Oriented Architecture (SOA) is a paradigm for organizing and utilizing distributed capabilities that may be under the control of different ownership domains\"이고, 마지막 구절이 성격을 결정합니다. 소유 주체가 다르면 상대의 내부를 알 수 없고 변경 일정도 통제할 수 없어서, 불투명한 서비스와 명시적인 설명이 선택이 아니라 필수가 됩니다. 웹 서비스(첫 번째)에 대해 같은 문서는 \"Web services are too solution specific to be part of a general reference model\"이라고 했고, ESB(네 번째)는 참조 모델에 등장하지 않는 제품군의 개념입니다.",
      sectionAnchor: "overview",
      sectionLabel: "한눈에 이해하기",
    },
    {
      question:
        "사내에 재고 조회 서비스가 있는데도 세 팀이 각자 비슷한 기능을 다시 만들었습니다. OASIS의 핵심 개념 중 무엇이 무너진 것입니까?",
      options: [
        "상호작용(interaction) — 메시지 교환 방식이 통일되지 않았다.",
        "가시성(visibility) — 필요를 가진 쪽과 능력을 가진 쪽이 서로를 볼 수 없었다.",
        "실제 효과(real world effect) — 서비스가 아무 효과도 내지 못했다.",
        "불투명성 — 서비스의 내부가 너무 많이 공개되었다.",
      ],
      answerIndex: 1,
      explanation:
        "OASIS는 가시성을 \"the capacity for those with needs and those with capabilities to be able to see each other\"로 정의합니다. 서비스가 존재해도 찾을 수 없으면 없는 것과 같고, 그 결과가 중복 개발입니다. 그리고 이것은 기술 문제가 아니라 카탈로그를 유지하는 운영의 문제입니다 — SOA 도입이 실패하는 가장 흔한 지점이기도 합니다. 참고로 유지되지 않는 카탈로그는 없는 것보다 나쁩니다. 틀린 정보를 믿고 연동했다가 운영에서 발견하게 되기 때문입니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
    {
      question:
        "외부 물류 파트너의 예약 API를 호출했는데 타임아웃이 났습니다. 가장 안전한 처리는?",
      options: [
        "즉시 같은 요청을 다시 보낸다. 타임아웃이면 처리되지 않은 것이다.",
        "예약이 실제로 생성되었는지 확인하는 조회 API를 호출해 보고, 없을 때만 멱등성 키와 함께 재시도한다.",
        "실패로 간주하고 사용자에게 오류를 보여 준다.",
        "파트너사에 전화해서 확인한다.",
      ],
      answerIndex: 1,
      explanation:
        "타임아웃은 '처리되지 않았다'가 아니라 '처리됐는지 모른다'입니다. 상대가 요청을 받아 처리한 뒤 응답만 늦었을 수 있고, 그때 그냥 재시도하면(첫 번째) 이중 예약이 됩니다. 조직 경계를 넘으면 상대의 DB를 열어 확인할 수 없으므로, 효과가 발생했는지 조회하는 경로와 멱등성 키가 서비스 설명에 포함되어 있어야 합니다. OASIS가 실제 효과(real world effect)를 핵심 개념으로 둔 것이 이 지점에서 실감됩니다 — 중요한 것은 받은 응답이 아니라 세상에 생긴 변화입니다. 바로 실패 처리하는 것(세 번째)은 예약이 남아 재고가 묶인 채 방치될 수 있습니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
  ],

  sources: [
    {
      title: "Reference Model for Service Oriented Architecture 1.0",
      author:
        "OASIS Standard · 편집: C. Matthew MacKenzie, Ken Laskey, Francis McCabe, Peter F Brown, Rebekah Metz · 2006-10-12",
      url: "https://docs.oasis-open.org/soa-rm/v1.0/soa-rm.html",
      helpsWith:
        "이 페이지의 정의와 핵심 개념 전부의 출처입니다. SOA의 정의 \"a paradigm for organizing and utilizing distributed capabilities\" \"that may be under the control of different ownership domains\", 서비스의 정의 \"A service is a mechanism to enable access to one or more capabilities\", 불투명성 \"A service is opaque in that its implementation is typically hidden from the service consumer\", 핵심 개념 \"Visibility, interaction, and effect are key concepts for describing the SOA paradigm\", 가시성 \"Visibility refers to the capacity for those with needs and those with capabilities\" \"to be able to see each other\", 상호작용 \"Typically mediated by the exchange of messages, an interaction proceeds through a series of information exchanges and invoked actions\", 실제 효과 \"The purpose of using a capability is to realize one or more real world effects\", 서비스 설명 \"the service description which contains the information necessary to interact with the service\", 실행 맥락 \"the set of technical and business elements that form a path between those with needs\", 그리고 \"It is not itself a solution to domain problems\", \"A reference model is not directly tied to any standards, technologies or other concrete implementation details\", \"Web services are too solution specific to be part of a general reference model\", \"The reference model does not endorse any particular service-oriented architecture\"를 인용했습니다. 확인 범위에 대한 단서: 이번 조사에서 이 문서는 전체 약 78,000자 중 앞부분 약 40,000자(머리말, 1장~3.2.1절)만 원문 그대로 확인했습니다. 계약(contract)과 정책(policy)의 정식 정의, 3.3절 이후의 서술, 4장 적합성 조항은 원문으로 확인하지 못했으므로 이 페이지에서 인용하지 않았습니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "Microservices",
      author: "James Lewis, Martin Fowler · 2014-03-25",
      url: "https://martinfowler.com/articles/microservices.html",
      helpsWith:
        "마이크로서비스와 SOA의 관계에 대한 서술의 출처입니다. 이 글은 SOA와의 관계를 다루면서 \"others consider microservices to be one form of SOA\"라고 적었습니다. 이 사이트는 그 이상의 평가(어느 쪽이 다른 쪽을 대체했다는 식)를 하지 않습니다. 중앙 중개 계층에 로직을 두지 않는다는 방향에 대해서는 이 글의 원칙 \"Smart endpoints and dumb pipes\"를 참조했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Trade-Offs",
      author: "Martin Fowler · 2015-07-01",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith:
        "조직 경계를 넘는 호출의 비용을 설명하는 데 썼습니다. \"Distributed systems are harder to program, since remote calls are slow\"와 \"But distribution is always a cost\"를 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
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
