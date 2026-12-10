import type { Architecture } from "../types";

export const monolith: Architecture = {
  slug: "monolith",
  title: "모놀리식 아키텍처",
  englishTitle: "Monolithic Architecture",
  domain: "backend",
  category: "system",
  difficulty: "intro",
  concern: "deployment",
  readingMinutes: 12,

  oneLiner:
    "애플리케이션 전체를 하나의 배포 단위로 만들어, 한 번에 빌드하고 한 번에 배포하며 하나의 프로세스로 실행하는 구성 방식입니다.",
  solves:
    "서비스를 나눠서 생기는 네트워크 호출, 분산 트랜잭션, 여러 개의 배포 파이프라인과 모니터링을 아예 만들지 않음으로써, 복잡도를 시스템이 감당할 수 있는 수준으로 유지합니다.",
  coreIdea:
    "Fowler와 Lewis의 정의가 그대로입니다. \"This server-side application is a monolith - a single logical executable\". 하나의 실행 단위 안에 모든 기능이 있으므로 호출은 함수 호출이고, 데이터는 하나의 트랜잭션으로 묶이고, 배포는 한 번입니다. Fowler의 판단은 분명합니다. \"The majority of software systems should be built as a single monolithic application.\"",
  classificationNote:
    "모놀리식은 배포와 실행 단위에 관한 선택입니다. 코드를 어떻게 구성하는지와는 다른 축이어서, 모놀리스 안을 레이어드로 구성할 수도 있고 헥사고날이나 수직 슬라이스로 구성할 수도 있습니다. '모놀리스 = 스파게티 코드'는 흔한 오해인데, Fowler는 \"there's no reason why you can't make a single monolith with well defined module boundaries\"라고 했습니다. 구조가 없는 것과 배포 단위가 하나인 것은 다른 얘기입니다.",
  combinesWith: [
    {
      slug: "layered",
      note: "가장 흔한 조합입니다. 하나의 배포 단위 안을 계층으로 나눕니다.",
    },
    {
      slug: "modular",
      note: "Fowler가 \"Do pay attention to good modularity within that monolith\"라고 권한 바로 그 조합입니다.",
    },
    {
      slug: "hexagonal",
      note: "모놀리스 안을 포트와 어댑터로 구성해 기술 교체 가능성을 확보합니다.",
    },
    {
      slug: "vertical-slice",
      note: "하나의 배포 단위 안을 기능별로 자릅니다. 나중에 떼어낼 선을 미리 그어 두는 효과도 있습니다.",
    },
    {
      slug: "three-tier",
      note: "웹 서버·애플리케이션 서버·DB 서버로 물리적으로 나눠 배포하더라도, 애플리케이션 자체는 여전히 하나의 모놀리스일 수 있습니다.",
    },
  ],

  why: {
    scenario:
      "OMS를 새로 만듭니다. 주문, 재고, 배송, 정산 네 영역이 있고, 개발자는 다섯 명입니다. 회의에서 '처음부터 마이크로서비스로 가자'는 제안이 나왔습니다. 나중에 나누기 어려우니 미리 나누자는 논리입니다. 그런데 네 서비스로 나누면 당장 필요한 것이 생깁니다. 서비스 간 호출 방식, 네 개의 배포 파이프라인, 네 개의 로그 수집, 서비스 디스커버리, 주문 생성과 재고 차감이 하나의 트랜잭션이 아니게 되므로 보상 처리까지. 아직 첫 번째 주문도 받지 못했는데 말입니다.",
    painPoints: [
      {
        title: "나누면 호출이 실패할 수 있게 됩니다",
        detail:
          "Fowler의 표현으로 \"Distributed systems are harder to program, since remote calls are slow and always at risk of failure\"입니다. 함수 호출이었다면 성공 아니면 예외였던 것이, 네트워크 호출이 되면 '성공', '실패', '모름(타임아웃)' 세 가지가 됩니다. 세 번째가 가장 다루기 어렵습니다.",
      },
      {
        title: "트랜잭션이 하나로 묶이지 않습니다",
        detail:
          "Fowler: \"Maintaining strong consistency is extremely difficult for a distributed system\". 주문 저장과 재고 차감이 다른 서비스에 있으면 둘을 한 트랜잭션에 넣을 수 없고, 보상 작업과 최종 일관성을 설계해야 합니다. 모놀리스에서는 @Transactional 한 줄입니다.",
      },
      {
        title: "운영 부담이 서비스 수만큼 늘어납니다",
        detail:
          "Fowler: \"You need a mature operations team to manage lots of services, which are being redeployed regularly.\" 그리고 그가 든 최소 전제가 \"Rapid provisioning\", \"Basic Monitoring\", \"Rapid application deployment\" 세 가지입니다. 이것이 없는 상태에서 서비스를 나누면 개발이 아니라 운영이 병목이 됩니다.",
      },
      {
        title: "경계를 잘못 그으면 되돌리기가 매우 비쌉니다",
        detail:
          "Fowler: \"Any refactoring of functionality between services is much harder than it is in a monolith.\" 그리고 좋은 경계는 도메인을 충분히 겪어 봐야 알 수 있습니다. 시작 시점에는 그 경험이 없습니다.",
      },
    ],
    resolution:
      "모놀리스는 이 문제들을 '해결'하는 것이 아니라 '만들지 않습니다'. 호출은 함수 호출이라 실패하지 않고, 트랜잭션은 하나로 묶이고, 배포는 하나이고, 모니터링할 대상도 하나입니다. 그래서 Fowler는 새 프로젝트에 대해 분명하게 말합니다. \"you shouldn't start a new project with microservices\", 그리고 \"you should build a new application as a monolith initially\". 이유는 두 가지인데, 하나는 비용이고(\"using them incurs a significant MicroservicePremium\") 다른 하나는 경계입니다 — 모놀리스로 먼저 만들면 \"you can figure out what the right boundaries are\". 다만 이것은 '아무렇게나 만들어도 된다'는 뜻이 아닙니다. 같은 글에서 그는 \"Do pay attention to good modularity within that monolith\"라고 덧붙였습니다.",
  },

  components: [
    {
      name: "단일 배포 단위 (deployable)",
      role:
        "모든 기능이 들어 있는 하나의 실행 가능한 산출물입니다. Fowler와 Lewis의 표현으로 \"a single logical executable\"이며, 각주에서는 모놀리스를 \"an application built as a single unit\"으로 정의했습니다.",
      notResponsibleFor: [
        "기능별 독립 배포",
        "기능별 독립 확장 — 전체를 함께 늘려야 합니다",
      ],
      connects:
        "하나의 프로세스로 뜹니다. 여러 인스턴스를 띄우더라도 각 인스턴스는 똑같은 전체 애플리케이션입니다.",
      inOms:
        "oms.jar 하나에 주문·재고·배송·정산이 전부 들어 있습니다.",
    },
    {
      name: "내부 모듈 또는 계층",
      role:
        "하나의 배포 단위 안에서 코드를 정리하는 단위입니다. 모놀리스라는 선택은 이 안쪽을 어떻게 할지에 대해 아무것도 지정하지 않습니다.",
      notResponsibleFor: ["배포 경계 — 아무리 잘 나눠도 배포는 하나입니다"],
      connects:
        "같은 프로세스 안이므로 호출은 함수 호출입니다. 네트워크가 없습니다.",
      inOms:
        "order, inventory, shipping, settlement 패키지 또는 모듈.",
    },
    {
      name: "단일 데이터베이스",
      role:
        "모든 기능이 같은 데이터베이스를 씁니다. 조인이 자유롭고 트랜잭션이 하나로 묶입니다.",
      notResponsibleFor: [
        "기능별 저장 기술 선택 — 하나를 모두가 씁니다",
      ],
      connects:
        "애플리케이션의 모든 부분이 이 데이터베이스에 접근합니다. 이것이 가장 큰 편의이자 가장 큰 결합입니다.",
      inOms:
        "orders, stocks, shipments, settlements 테이블이 한 데이터베이스에 있고 자유롭게 조인됩니다.",
    },
    {
      name: "단일 배포 파이프라인",
      role:
        "빌드 한 번, 테스트 한 번, 배포 한 번입니다. 버전이 하나이므로 '어떤 버전끼리 호환되는가'라는 문제가 없습니다.",
      notResponsibleFor: [
        "부분 롤백 — 한 기능의 문제로 전체를 되돌려야 합니다",
      ],
      connects:
        "모든 변경이 같은 파이프라인을 지나므로, 빌드와 테스트 시간이 전체 변경 속도의 상한이 됩니다.",
      inOms:
        "정산 쪽 한 줄 수정도 전체 테스트를 통과하고 전체를 재배포해야 합니다.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 3,
    nodes: [
      {
        id: "client",
        label: "클라이언트",
        sublabel: "웹 · 모바일 · 쇼핑몰",
        kind: "external",
        col: 0,
        row: 1,
        detail:
          "여러 종류의 클라이언트가 하나의 애플리케이션에 요청합니다. 요청을 받는 주소가 하나이므로 게이트웨이나 서비스 디스커버리가 필요 없습니다.",
      },
      {
        id: "app",
        label: "oms.jar (단일 프로세스)",
        sublabel: "주문 · 재고 · 배송 · 정산",
        kind: "core",
        col: 1,
        row: 1,
        colSpan: 2,
        detail:
          "Fowler와 Lewis의 표현으로 \"a single logical executable\"입니다. 네 영역이 같은 프로세스 안에 있으므로 서로를 함수 호출로 부릅니다. 호출이 실패하지 않고, 지연이 없고, 직렬화가 없습니다.",
      },
      {
        id: "order",
        label: "order",
        sublabel: "내부 모듈",
        kind: "domain",
        col: 1,
        row: 0,
        detail:
          "코드 수준의 구분입니다. 배포 단위는 아닙니다. 이 모듈만 따로 배포하거나 따로 확장할 수는 없습니다.",
      },
      {
        id: "inventory",
        label: "inventory",
        sublabel: "내부 모듈",
        kind: "domain",
        col: 2,
        row: 0,
        detail:
          "주문 모듈이 이것을 호출하는 것은 함수 호출입니다. 같은 트랜잭션 안에서 주문 저장과 재고 차감이 함께 커밋되거나 함께 롤백됩니다.",
      },
      {
        id: "db",
        label: "PostgreSQL",
        sublabel: "단일 데이터베이스",
        kind: "store",
        col: 3,
        row: 1,
        detail:
          "모든 모듈이 같은 데이터베이스를 씁니다. 네 영역을 가로지르는 조회가 조인 한 번으로 끝나고, 이것이 모놀리스의 가장 큰 실용적 이점입니다. 동시에 가장 끊기 어려운 결합이기도 합니다.",
      },
      {
        id: "lb",
        label: "로드 밸런서",
        sublabel: "같은 앱을 여러 벌",
        kind: "inbound",
        col: 1,
        row: 2,
        detail:
          "모놀리스도 수평 확장이 됩니다. 다만 늘리는 단위가 '전체'입니다. 주문만 10배 늘리고 싶어도 정산까지 함께 복제됩니다.",
      },
    ],
    groups: [
      {
        label: "하나의 배포 단위 · 하나의 프로세스",
        fromCol: 1,
        toCol: 2,
        fromRow: 0,
        toRow: 1,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "client", to: "lb", kind: "runtime", label: "HTTPS" },
      { from: "lb", to: "app", kind: "runtime" },
      { from: "order", to: "inventory", kind: "runtime", label: "함수 호출" },
      { from: "app", to: "db", kind: "runtime", label: "하나의 트랜잭션" },
    ],
    dependencyEdges: [
      { from: "order", to: "inventory", kind: "dependency", label: "컴파일 의존" },
      { from: "app", to: "db", kind: "dependency" },
    ],
    runtimeNote:
      "요청이 들어와 응답이 나갈 때까지 네트워크를 건너는 지점이 두 곳뿐입니다 — 클라이언트에서 앱으로, 앱에서 데이터베이스로. 주문 모듈이 재고 모듈을 부르는 것은 네트워크가 아니라 함수 호출이라서 실패하지 않고, 지연이 없고, 직렬화 비용이 없습니다. 마이크로서비스에서는 이 지점마다 실패와 지연과 재시도를 설계해야 합니다.",
    dependencyNote:
      "모듈 사이의 의존은 컴파일 시점에 결정됩니다. 그래서 잘못된 참조가 빌드에서 걸릴 수 있고, IDE가 전체 호출 관계를 추적할 수 있고, 리팩터링 도구가 모든 사용처를 한 번에 바꿀 수 있습니다. Fowler가 \"Any refactoring of functionality between services is much harder than it is in a monolith\"라고 한 이유가 이것입니다 — 분산 환경에는 이 도구들이 없습니다.",
    altText:
      "왼쪽에 클라이언트, 그 다음 로드 밸런서가 있습니다. 가운데에 하나의 배포 단위가 있고 그 안에 order와 inventory 모듈이 들어 있습니다. 오른쪽에 단일 PostgreSQL이 있습니다. 모듈 사이의 호출은 네트워크가 아닌 함수 호출이고, 앱과 데이터베이스 사이가 하나의 트랜잭션으로 묶입니다.",
  },

  flow: [
    {
      id: "mo1",
      title: "요청이 하나의 주소로 들어옴",
      actor: "클라이언트 → 로드 밸런서",
      what: "서비스 디스커버리나 게이트웨이 없이, 하나의 주소로 보냅니다.",
      data: "HTTP 요청.",
      codeLocation: "배포 구성 (nginx.conf 또는 로드 밸런서 설정)",
      failure:
        "인스턴스 전체가 죽으면 모든 기능이 함께 멈춥니다. 기능별 장애 격리가 없는 것이 모놀리스의 구조적 한계입니다.",
      highlight: "lb",
    },
    {
      id: "mo2",
      title: "주문 모듈이 요청을 받음",
      actor: "order 모듈",
      what: "입력을 검증하고 주문 생성 절차를 시작합니다.",
      data: "JSON → 내부 객체.",
      codeLocation: "modules/order/OrderController.java",
      failure: "일반적인 입력 오류 처리.",
      highlight: "order",
    },
    {
      id: "mo3",
      title: "재고 모듈을 함수로 호출",
      actor: "order → inventory",
      what: "재고를 확인하고 차감합니다. 같은 프로세스이므로 직렬화도 네트워크도 없습니다.",
      data: "객체 참조가 그대로 전달됩니다.",
      codeLocation: "modules/inventory/StockService.java",
      failure:
        "재고 부족 같은 업무 예외만 있습니다. 타임아웃도, 커넥션 실패도, 재시도도 없습니다. 이 단순함이 모놀리스의 핵심 가치입니다.",
      highlight: "inventory",
    },
    {
      id: "mo4",
      title: "하나의 트랜잭션으로 커밋",
      actor: "app → DB",
      what: "주문 저장과 재고 차감이 같은 트랜잭션에서 함께 커밋되거나 함께 롤백됩니다.",
      data: "두 테이블에 대한 INSERT와 UPDATE가 원자적으로 처리됩니다.",
      codeLocation: "@Transactional이 붙은 서비스 메서드",
      failure:
        "DB 제약 위반이나 데드락. 적어도 '주문은 저장됐는데 재고는 안 줄었다'는 상태는 생기지 않습니다.",
      highlight: "db",
    },
    {
      id: "mo5",
      title: "조회는 조인 한 번으로",
      actor: "app → DB",
      what: "주문 목록에 배송 상태와 정산 여부를 함께 보여 주는 화면도 조인 한 번이면 됩니다.",
      data: "네 테이블을 가로지르는 SELECT.",
      codeLocation: "조회 전용 쿼리",
      failure:
        "이 편리함이 나중에 가장 큰 족쇄가 됩니다. 이런 조인이 코드베이스에 수백 개 쌓이면 서비스 분리가 사실상 불가능해집니다.",
      highlight: "db",
    },
  ],

  directory: {
    tree: [
      { path: "oms/", depth: 0, kind: "dir", note: "하나의 빌드 산출물" },
      { path: "src/main/java/com/example/oms/", depth: 1, kind: "dir" },
      { path: "OmsApplication.java", depth: 2, kind: "file", note: "단일 진입점" },
      { path: "order/", depth: 2, kind: "dir", note: "내부 모듈" },
      { path: "inventory/", depth: 2, kind: "dir" },
      { path: "shipping/", depth: 2, kind: "dir" },
      { path: "settlement/", depth: 2, kind: "dir" },
      { path: "shared/", depth: 2, kind: "dir" },
      { path: "src/main/resources/", depth: 1, kind: "dir" },
      { path: "application.yml", depth: 2, kind: "file", note: "설정도 하나" },
      { path: "db/migration/", depth: 2, kind: "dir", note: "모든 테이블의 마이그레이션" },
      { path: "build.gradle.kts", depth: 1, kind: "file", note: "빌드 하나" },
      { path: "Dockerfile", depth: 1, kind: "file", note: "이미지 하나" },
      { path: ".github/workflows/deploy.yml", depth: 1, kind: "file", note: "파이프라인 하나" },
    ],
    rationale: [
      {
        title: "최상위에 빌드 파일이 하나인 이유",
        detail:
          "그것이 모놀리스의 정의 자체입니다. 빌드 산출물이 하나이므로 버전도 하나이고, '어떤 버전끼리 호환되는가'라는 문제가 존재하지 않습니다. 마이크로서비스에서 Microsoft Learn이 Versioning을 과제로 꼽은 것 — \"Updates to a service must not break services that depend on it\" — 이 여기서는 발생하지 않습니다.",
      },
      {
        title: "도메인별 폴더가 있는 이유",
        detail:
          "Fowler의 \"Do pay attention to good modularity within that monolith\"입니다. 배포가 하나라는 것이 코드가 하나의 덩어리여야 한다는 뜻은 아닙니다. 오히려 나중에 나눌 가능성을 생각하면 이 구분을 처음부터 유지하는 것이 중요합니다.",
      },
      {
        title: "마이그레이션이 한곳에 모여 있는 이유",
        detail:
          "데이터베이스가 하나이므로 스키마 변경 순서를 한 줄로 관리할 수 있습니다. 이것은 큰 편의입니다. 동시에 모든 모듈이 같은 스키마에 묶여 있다는 뜻이기도 해서, 나중에 나눌 때 가장 먼저 부딪치는 벽이 됩니다.",
      },
      {
        title: "설정 파일이 하나인 이유",
        detail:
          "환경 변수, DB 접속 정보, 외부 API 키가 한곳에 있습니다. 운영 관점에서 관리할 대상이 하나라는 뜻이고, 이것이 마이크로서비스 대비 운영 부담 차이의 상당 부분을 설명합니다.",
      },
    ],
    alternatives:
      "같은 모놀리스라도 내부 구성은 자유롭습니다. 계층으로 나누면 레이어드, 기능으로 나누면 수직 슬라이스, 모듈 경계를 빌드로 강제하면 모듈형 모놀리스입니다. 배포 측면에서도 선택지가 있습니다. 하나의 jar를 여러 인스턴스로 띄우는 수평 확장, 웹·앱·DB를 다른 서버에 두는 3계층 배포 모두 모놀리스와 양립합니다. Microsoft의 Web-Queue-Worker 스타일처럼 긴 작업만 워커로 떼어 큐로 연결하는 것도 흔한 중간 단계입니다 — 그 문서의 표현으로 \"The web front end communicates with the worker through a message queue\"이며, 이때도 코드베이스는 하나일 수 있습니다.",
    caveat:
      "폴더를 도메인별로 나눴다고 모듈 경계가 생기는 것이 아닙니다. 모놀리스에서는 아무것도 그 경계를 강제하지 않기 때문에, settlement 코드가 shipping의 엔티티를 import하고 조인 쿼리로 남의 테이블을 읽는 일이 자연스럽게 일어납니다. Fowler의 표현대로 \"it requires discipline\"이고, 규율은 시간이 지나면 무너집니다. 모놀리스를 선택했다면 경계를 지킬 장치(ArchUnit, dependency-cruiser)를 함께 넣는 것이 거의 필수입니다. 그렇지 않으면 2년 뒤에 '나눌 수 없는 모놀리스'가 되고, 그때는 선택지가 사라집니다.",
  },

  code: {
    intro:
      "모놀리스에서 보여 줄 코드는 애플리케이션 로직보다 '하나의 단위라는 것이 무엇을 가능하게 하는가'입니다. 두 가지를 봅니다. ① 모듈 간 호출이 함수 호출이고 트랜잭션이 하나로 묶인다는 것. ② 그 단순함과 맞바꾸는 것이 무엇인지. 같은 코드를 마이크로서비스로 옮기면 어떤 줄이 어떻게 바뀌는지를 주석으로 표시했습니다.",

    howToRun:
      "./gradlew bootRun 또는 node app.js 하나로 전체가 뜹니다. 로컬 개발 환경에 필요한 것은 데이터베이스 하나뿐입니다. 이것이 모놀리스의 가장 저평가된 이점입니다 — 새 팀원이 첫날 전체 시스템을 로컬에서 돌려 볼 수 있습니다.",
    omitted: [
      "인증·인가",
      "입력 검증 라이브러리",
      "동시성 제어 — 재고 차감에는 비관적 락이나 조건부 UPDATE가 필요합니다",
      "캐시, 메트릭, 로깅 설정",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상. 하나의 Gradle 프로젝트, 하나의 jar.",
        files: [
      {
        path: "order/OrderService.java",
        lang: "java",
        does:
          "주문 생성 전체를 하나의 트랜잭션으로 처리합니다. 재고 차감과 배송 준비가 같은 커밋에 들어갑니다.",
        connects:
          "inventory와 shipping 모듈의 클래스를 직접 참조합니다. 같은 jar 안에 있으므로 컴파일 시점에 연결됩니다.",
        principle:
          "@Transactional 한 줄이 이 페이지의 핵심입니다. 세 모듈의 작업이 전부 성공하거나 전부 취소됩니다. 마이크로서비스로 나누면 이 한 줄이 사라지고, 대신 사가와 보상 작업과 멱등 처리가 들어옵니다. Fowler의 \"Maintaining strong consistency is extremely difficult for a distributed system\"이 그 뜻입니다. 또 stockService.decrease() 호출에 try-catch나 타임아웃이 없다는 점도 보세요. 네트워크가 없으니 필요가 없습니다.",
        production:
          "트랜잭션이 길어지면 DB 커넥션을 오래 점유합니다. 외부 API 호출을 트랜잭션 안에 넣으면 특히 위험합니다 — 상대가 느리면 커넥션 풀이 고갈됩니다. 실무에서는 외부 호출을 트랜잭션 밖으로 빼거나, 커밋 후 이벤트로 처리합니다.",
        highlightLines: [15, 16, 17, 18, 19],
        highlightNote:
          "다른 영역을 메서드 호출로 바로 씁니다. 네트워크도 직렬화도 없습니다.",
        code: `package com.example.oms.order;

import com.example.oms.inventory.StockService;   // 같은 jar 안의 클래스
import com.example.oms.shipping.ShippingService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private final OrderRepository orders;
    private final StockService stockService;       // 네트워크 클라이언트가 아니다
    private final ShippingService shippingService;

    public OrderService(OrderRepository orders, StockService stockService,
                        ShippingService shippingService) {
        this.orders = orders;
        this.stockService = stockService;
        this.shippingService = shippingService;
    }

    /**
     * 이 한 줄이 모놀리스가 주는 가장 큰 것이다.
     * 세 모듈의 작업이 전부 커밋되거나 전부 롤백된다.
     * 마이크로서비스에서는 이 보장이 사라지고
     * 사가 · 보상 작업 · 멱등 처리가 그 자리를 대신한다.
     */
    @Transactional
    public Order place(PlaceOrderCommand command) {
        // 1) 재고 확인 — 함수 호출. 타임아웃도 재시도도 필요 없다.
        StockService.CheckResult check = stockService.check(command.items());
        if (!check.sufficient()) {
            throw new InsufficientStockException(check.shortages());
        }

        // 2) 주문 저장
        Order order = Order.place(command.mallId(), command.customerId(),
                command.items());
        orders.save(order);

        // 3) 재고 차감 — 여기서 예외가 나면 2)의 저장도 함께 롤백된다
        stockService.decrease(command.items());

        // 4) 배송 준비 — 역시 같은 트랜잭션
        shippingService.prepare(order.id(), command.shippingAddress());

        return order;
    }
}`,
      },
      {
        path: "조회 쿼리 · Dockerfile · 배포 파이프라인",
        lang: "sql",
        does:
          "모놀리스에서만 가능한 조인 조회와, 하나뿐인 배포 산출물입니다.",
        connects:
          "하나의 데이터베이스이므로 네 영역을 가로지르는 조인이 가능합니다. 산출물이 하나이므로 Dockerfile도 파이프라인도 하나입니다.",
        principle:
          "이 SQL이 모놀리스의 가장 실용적인 이점이자 가장 끊기 어려운 결합입니다. 네 영역의 정보를 한 화면에 보여 주는 요구가 조인 한 번으로 끝납니다. 마이크로서비스였다면 네 번의 네트워크 호출을 하고 애플리케이션에서 합치거나, 조회 전용 뷰를 따로 만들어 이벤트로 채워야 합니다. 그런데 바로 이런 쿼리가 코드베이스에 쌓일수록 나중에 나누기가 어려워집니다. 한 번 쓸 때는 편하고, 300개가 쌓이면 벽이 됩니다.",
        production:
          "이런 조인은 데이터가 커지면 느려지고, 인덱스 설계가 네 테이블에 걸쳐 복잡해집니다. 모놀리스에서도 조회 부하가 커지면 읽기 전용 복제본을 쓰거나 조회 전용 테이블을 따로 두게 되는데, 그것이 CQRS의 출발점입니다.",
        highlightLines: [5, 6, 7, 8],
        highlightNote:
          "한 DB 안이라 영역을 넘는 조인이 한 번에 됩니다. 쪼개는 순간 사라지는 이점입니다.",
        code: `-- 네 영역을 가로지르는 조회. 모놀리스에서는 조인 한 번이다.
SELECT o.id, o.total_amount, o.status,
       s.tracking_number, s.dispatched_at,
       st.settled_at
  FROM orders o
  LEFT JOIN shipments s    ON s.order_id = o.id      -- shipping 영역
  LEFT JOIN settlements st ON st.order_id = o.id     -- settlement 영역
 WHERE o.mall_id = ?
 ORDER BY o.created_at DESC
 LIMIT 50;

-- 마이크로서비스였다면:
--   1) 주문 서비스에 목록 요청
--   2) 배송 서비스에 50건의 배송 정보 요청
--   3) 정산 서비스에 50건의 정산 정보 요청
--   4) 애플리케이션에서 합치기
--   + 각 호출의 실패/타임아웃 처리
--   + 세 서비스의 데이터가 서로 다른 시점의 것일 수 있음

-- ── Dockerfile (하나) ────────────────────────────────
-- FROM eclipse-temurin:21-jre
-- COPY build/libs/oms.jar /app/oms.jar
-- ENTRYPOINT ["java", "-jar", "/app/oms.jar"]

-- ── .github/workflows/deploy.yml (하나) ──────────────
-- - run: ./gradlew build          # 전체 빌드
-- - run: ./gradlew test           # 전체 테스트
-- - run: docker build -t oms .    # 이미지 하나
-- - run: ./deploy.sh oms          # 배포 한 번
--
-- 정산 한 줄을 고쳐도 전체 테스트를 통과해야 하고
-- 전체를 재배포해야 한다. 이것이 모놀리스의 대가다.`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript / Express",
        stack: "Node.js 20+ · Express 5 (expressjs.com 기준 5.3.0, 2026-12-08 확인). 하나의 프로세스.",
        files: [
      {
        path: "app.js",
        lang: "javascript",
        does:
          "전체 애플리케이션을 하나의 프로세스로 조립하고 실행합니다.",
        connects:
          "모든 모듈을 require해서 연결합니다. 모듈 간 호출은 전부 함수 호출입니다.",
        principle:
          "이 파일 하나를 보면 시스템 전체가 보입니다. 어떤 기능이 있는지, 어떤 모듈이 어떤 모듈을 쓰는지가 한 화면에 들어옵니다. 마이크로서비스에는 이런 파일이 없습니다 — 전체 구성을 보려면 여러 저장소와 배포 설정을 봐야 하고, Fowler가 이벤트 기반에 대해 \"Often the only way to figure out this flow is from monitoring a live system\"이라고 한 상황이 됩니다.",
        production:
          "모듈이 수십 개가 되면 이 파일이 길어지지만, 그래도 '한 곳에서 전체를 본다'는 가치는 유지됩니다. 자동 등록으로 바꾸면 파일은 짧아지지만 그 가치를 잃습니다.",
        highlightLines: [13, 14, 15],
        highlightNote:
          "모듈 사이의 관계가 조립 지점에 한눈에 보입니다.",
        code: `'use strict';

const express = require('express');
const { createDb } = require('./shared/db');
const { createStockModule } = require('./inventory');
const { createShippingModule } = require('./shipping');
const { createSettlementModule } = require('./settlement');
const { createOrderModule } = require('./order');

const db = createDb({ connectionString: process.env.DATABASE_URL });

// 전체 시스템이 이 몇 줄에 다 있다.
// 어떤 모듈이 어떤 모듈을 쓰는지 한눈에 보인다.
const stock = createStockModule({ db });
const shipping = createShippingModule({ db });
const settlement = createSettlementModule({ db });
const order = createOrderModule({ db, stock, shipping });   // 함수 호출로 연결

const app = express();
app.use(express.json());

app.use('/orders', order.router);
app.use('/stocks', stock.router);
app.use('/shipments', shipping.router);
app.use('/settlements', settlement.router);

app.get('/health', (req, res) => res.json({ ok: true }));

// 프로세스 하나. 포트 하나. 모니터링 대상 하나.
app.listen(3000, () => console.log('OMS listening on :3000'));`,
      },
      {
        path: "order/index.js",
        lang: "javascript",
        does:
          "주문 생성을 하나의 트랜잭션으로 처리합니다. Java 예제와 같은 구조입니다.",
        connects:
          "stock과 shipping 모듈을 인자로 받습니다. app.js가 넘겨 준 실제 객체이고, HTTP 클라이언트가 아닙니다.",
        principle:
          "db.transaction 블록 안에서 세 모듈의 작업이 전부 이뤄진다는 점을 보세요. 하나라도 예외를 던지면 전부 롤백됩니다. 그리고 stock.decrease 호출에 재시도 로직이 없습니다 — 필요가 없기 때문입니다. 이 코드를 마이크로서비스로 옮기면 각 호출마다 타임아웃, 재시도, 멱등성 키, 실패 시 보상이 붙고 트랜잭션 블록은 사라집니다. 코드 길이가 서너 배가 됩니다.",
        production:
          "트랜잭션 안에서 외부 API를 부르지 않도록 주의해야 합니다. 그리고 재고 차감에는 조건부 UPDATE(WHERE available >= ?)가 필요합니다 — 지금 코드는 동시 요청에서 음수 재고를 만들 수 있습니다.",
        highlightLines: [10, 11],
        highlightNote:
          "세 모듈의 작업이 하나의 트랜잭션으로 묶입니다.",
        code: `'use strict';

const express = require('express');
const { placeOrder } = require('./domain/order');

function createOrderModule({ db, stock, shipping }) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      // 하나의 트랜잭션. 세 모듈의 작업이 전부 커밋되거나 전부 롤백된다.
      const order = await db.transaction(async (tx) => {
        const check = await stock.check(req.body.items, tx);
        if (!check.sufficient) {
          const err = new Error('INSUFFICIENT_STOCK');
          err.shortages = check.shortages;
          throw err;   // 아직 아무것도 저장되지 않았다
        }

        const created = placeOrder({
          mallId: req.body.mallId,
          customerId: req.body.customerId,
          items: req.body.items,
        });
        await tx.insertOrder(created);

        // 여기서 실패하면 위의 insertOrder도 함께 취소된다
        await stock.decrease(req.body.items, tx);
        await shipping.prepare(created.id, req.body.shippingAddress, tx);

        return created;
      });

      res.status(201).json({ orderId: order.id, total: order.totalAmount });
    } catch (err) {
      if (err.message === 'INSUFFICIENT_STOCK') {
        return res.status(409).json({
          code: 'INSUFFICIENT_STOCK', shortages: err.shortages,
        });
      }
      next(err);
    }
  });

  return { router };
}

module.exports = { createOrderModule };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "cross-domain-feature",
      trigger:
        "주문 목록 화면에 배송 상태와 정산 완료 여부를 함께 보여 달라는 요구가 들어왔습니다.",
      before:
        "주문·배송·정산 데이터가 같은 데이터베이스의 다른 테이블에 있습니다.",
      impactPoint: "조회 쿼리 하나와 응답 모델.",
      touched: [
        {
          path: "order/OrderQueryRepository.java",
          why: "조인을 추가합니다.",
        },
        { path: "order/OrderListResponse.java", why: "필드를 추가합니다." },
      ],
      untouched: [
        {
          path: "shipping/**, settlement/**",
          why: "그쪽 코드를 전혀 건드리지 않고 데이터만 읽습니다.",
        },
        {
          path: "배포 구성",
          why: "배포 단위가 하나이므로 바뀔 것이 없습니다.",
        },
      ],
      caveat:
        "편하지만 대가가 있습니다. 이 조인이 생기는 순간 주문 모듈이 배송·정산의 테이블 구조에 의존하게 됩니다. 배송팀이 컬럼 이름을 바꾸면 이 쿼리가 깨지는데, 배송팀은 이 쿼리의 존재를 모릅니다. 그리고 이런 쿼리가 수백 개 쌓이면 나중에 배송을 서비스로 떼어내는 것이 거의 불가능해집니다. Fowler가 \"Any refactoring of functionality between services is much harder than it is in a monolith\"라고 했지만, 모놀리스 안에서도 이런 결합이 쌓이면 옮기기 어려워집니다. 실무적인 절충은 '다른 모듈의 테이블은 조인하지 않고 그 모듈의 공개 메서드로 받는다'는 규칙을 두고, 성능이 꼭 필요한 곳에서만 예외를 기록하며 허용하는 것입니다.",
      condition:
        "별다른 조건이 없습니다. 모놀리스에서 가장 쉬운 종류의 변경입니다.",
      versus:
        "마이크로서비스였다면 세 서비스를 호출해 애플리케이션에서 합치거나, 조회 전용 뷰를 이벤트로 채워야 합니다. 둘 다 작업량이 훨씬 많고, 후자는 데이터가 잠시 어긋나는 최종 일관성을 받아들여야 합니다. 이것이 모놀리스를 선택하는 가장 현실적인 이유 중 하나입니다.",
    },
    {
      id: "traffic-spike",
      trigger:
        "프로모션으로 주문 요청이 평소의 20배가 됩니다. 정산과 배송 조회는 평소와 같습니다.",
      before:
        "하나의 jar를 두 인스턴스로 띄워 로드 밸런서 뒤에 두고 있습니다.",
      impactPoint: "인스턴스 수와 데이터베이스.",
      touched: [
        {
          path: "배포 구성",
          why: "인스턴스를 20대로 늘립니다. 설정 한 줄이면 됩니다.",
        },
        {
          path: "데이터베이스",
          why: "커넥션 풀과 인스턴스 사양을 올려야 할 수 있습니다. 여기가 진짜 병목입니다.",
        },
      ],
      untouched: [
        {
          path: "애플리케이션 코드",
          why: "상태를 인스턴스에 두지 않았다면 코드 변경 없이 복제됩니다.",
        },
      ],
      caveat:
        "'확장이 쉽다'는 말에는 두 가지 단서가 붙습니다. ① 늘리는 단위가 전체입니다. 주문만 20배가 필요한데 정산과 배송 코드까지 20벌이 뜹니다. 메모리와 인스턴스 비용이 그만큼 낭비되고, 각 인스턴스가 모든 기능의 커넥션을 열기 때문에 DB 커넥션 수가 인스턴스 수에 비례해 폭증합니다. ② 데이터베이스가 하나라서 거기가 병목이 되면 인스턴스를 늘려도 소용이 없습니다. 그래서 모놀리스의 확장 한계는 보통 애플리케이션이 아니라 데이터베이스에서 먼저 옵니다. Microsoft Learn이 마이크로서비스의 이점으로 Scalability를 따로 꼽는 이유가 이것입니다 — 필요한 부분만 늘릴 수 있다는 점입니다.",
      condition:
        "애플리케이션이 상태를 갖지 않을 것(세션을 메모리에 두지 않는 등). 그리고 데이터베이스가 그 부하를 감당할 수 있을 것.",
      versus:
        "마이크로서비스였다면 주문 서비스만 20배로 늘리고 나머지는 그대로 둘 수 있습니다. 비용 효율은 확실히 좋지만, 그 이점을 누리려면 평소에 여러 서비스를 운영하는 비용을 계속 지불해야 합니다. 1년에 두세 번의 프로모션 때문에 그 비용을 지불할지가 판단 지점입니다.",
    },
  ],

  pros: [
    {
      claim: "분산 시스템의 문제가 아예 생기지 않습니다",
      because:
        "모듈 간 호출이 함수 호출이므로 타임아웃도, 부분 실패도, 재시도도, 멱등성도 설계할 필요가 없습니다. Fowler가 비용으로 꼽은 Distribution, Eventual Consistency, Operational Complexity 세 가지가 전부 해당 없음이 됩니다. 이것은 작은 이점이 아니라 시스템 복잡도의 한 차원이 통째로 없는 것입니다.",
      unless:
        "외부 결제사나 쇼핑몰 API를 부르는 순간 그쪽에는 분산의 문제가 그대로 있습니다. 모놀리스가 없애는 것은 '내부' 분산입니다.",
    },
    {
      claim: "트랜잭션으로 데이터 정합성을 보장할 수 있습니다",
      because:
        "@Transactional 한 줄이면 여러 영역의 작업이 원자적으로 처리됩니다. Fowler는 모놀리스도 불일치에서 완전히 자유롭지는 않다고 하면서도 \"they do suffer from them much less\"라고 했습니다. 사가와 보상 작업을 설계하는 대신 DB에 맡기는 것은 압도적으로 저렴합니다.",
      unless:
        "트랜잭션 안에 외부 API 호출이 들어가면 커넥션을 오래 잡아 오히려 장애 원인이 됩니다. 긴 작업은 트랜잭션 밖으로 빼야 합니다.",
    },
    {
      claim: "전체를 로컬에서 띄우고 디버깅할 수 있습니다",
      because:
        "새 팀원이 첫날 전체 시스템을 돌려 볼 수 있고, 스택 트레이스가 요청의 처음부터 끝까지 이어집니다. 마이크로서비스에서는 분산 추적을 붙여야 겨우 비슷한 것을 봅니다. Microsoft Learn이 과제로 꼽은 \"Development and testing: Existing tools aren't always designed to work with service dependencies\"가 여기서는 없습니다.",
      unless:
        "코드베이스가 아주 커지면 빌드와 기동에 시간이 오래 걸려 이 이점이 줄어듭니다.",
    },
    {
      claim: "운영할 대상이 하나입니다",
      because:
        "배포 파이프라인 하나, 모니터링 대상 하나, 설정 하나, 버전 하나입니다. Fowler가 마이크로서비스의 전제로 든 \"Rapid provisioning\", \"Basic Monitoring\", \"Rapid application deployment\"가 없어도 운영할 수 있고, 그래서 작은 팀이 선택할 수 있는 거의 유일한 구성입니다.",
      unless:
        "트래픽이 커져 인스턴스가 수십 대가 되면 모놀리스도 운영이 간단하지 않습니다. 다만 그때도 '종류'는 하나입니다.",
    },
  ],

  cons: [
    {
      claim: "한 기능의 문제가 전체를 멈춥니다",
      because:
        "같은 프로세스에 있으므로 한 모듈의 메모리 누수나 무한 루프가 모든 기능을 함께 죽입니다. 정산 배치가 커넥션 풀을 고갈시키면 주문도 받지 못합니다. Microsoft Learn이 마이크로서비스의 이점으로 Fault isolation을 따로 꼽는 것이 이 때문입니다.",
      unless:
        "느린 작업을 워커 프로세스로 분리하면(Web-Queue-Worker) 상당 부분 완화됩니다. 코드베이스는 하나로 둔 채 실행만 나누는 절충입니다.",
    },
    {
      claim: "작은 변경에도 전체를 테스트하고 배포해야 합니다",
      because:
        "빌드 산출물이 하나이므로 정산 한 줄을 고쳐도 전체 테스트가 돌고 전체가 재배포됩니다. 코드베이스가 커질수록 이 시간이 길어지고, 배포 빈도가 떨어지고, 한 번에 나가는 변경이 커지고, 문제가 생겼을 때 원인을 찾기 어려워지는 악순환이 생깁니다.",
      unless:
        "테스트를 잘 나누고 빌드 캐시를 쓰면 상당히 줄일 수 있습니다. 다만 '전체 재배포'라는 성질 자체는 남습니다.",
    },
    {
      claim: "필요한 부분만 확장할 수 없습니다",
      because:
        "늘리는 단위가 전체입니다. 주문만 20배가 필요해도 모든 기능이 20벌 뜨고, 그만큼의 메모리와 DB 커넥션을 씁니다. 그리고 데이터베이스가 하나라서 거기가 병목이 되면 인스턴스를 늘려도 효과가 없습니다.",
      unless:
        "읽기 복제본, 캐시, 워커 분리로 상당히 밀어낼 수 있습니다. 실제로 많은 시스템이 이 방법으로 모놀리스를 오래 유지합니다.",
    },
    {
      claim: "기술 선택이 하나로 묶입니다",
      because:
        "모든 기능이 같은 언어, 같은 프레임워크, 같은 라이브러리 버전을 씁니다. 특정 기능에 더 맞는 기술이 있어도 쓸 수 없고, 라이브러리 업그레이드가 전체에 영향을 줍니다. Fowler가 마이크로서비스의 이점으로 꼽은 Technology Diversity의 반대편입니다.",
      unless:
        "대부분의 시스템에서 기술 다양성은 실제로 필요하지 않습니다. 필요하다고 느껴질 때 그것이 진짜 요구인지 선호인지 구분하는 것이 중요합니다.",
    },
    {
      claim: "경계가 지켜지지 않으면 나중에 나눌 수 없게 됩니다",
      because:
        "아무것도 모듈 경계를 강제하지 않으므로 import와 조인이 자유롭게 생깁니다. Fowler의 \"it requires discipline\"이 그 뜻이고, 2년이 지나면 '어디까지가 정산인가'를 아무도 답할 수 없게 됩니다.",
      unless:
        "경계 검사를 CI에 넣으면 해결됩니다. 모듈형 아키텍처가 그 작업이고, 비용은 하루면 세팅할 수 있는 수준입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "새로 시작하는 프로젝트",
        why: "Fowler의 권고가 명확합니다. \"you shouldn't start a new project with microservices\", \"you should build a new application as a monolith initially\". 좋은 경계는 도메인을 겪어 봐야 알 수 있기 때문입니다.",
      },
      {
        case: "팀이 작고 운영 인력이 따로 없는 경우",
        why: "Fowler가 든 전제 — 빠른 프로비저닝, 기본 모니터링, 빠른 배포 — 를 갖추지 못한 팀이 서비스를 나누면 개발이 아니라 운영이 병목이 됩니다.",
      },
      {
        case: "여러 영역을 가로지르는 트랜잭션과 조회가 많은 업무",
        why: "주문·재고·배송·정산처럼 서로 엮인 업무에서는 하나의 트랜잭션과 조인이 압도적으로 저렴합니다.",
      },
      {
        case: "요구사항이 자주 바뀌어 경계가 계속 움직이는 시기",
        why: "Fowler: \"Any refactoring of functionality between services is much harder than it is in a monolith.\" 경계가 아직 움직인다면 모놀리스 안에서 옮기는 것이 훨씬 쌉니다.",
      },
      {
        case: "대부분의 시스템",
        why: "Fowler의 문장을 그대로 옮기면 \"The majority of software systems should be built as a single monolithic application.\"",
      },
    ],
    overkillWhen: [
      {
        case: "모놀리스로 관리할 수 없을 만큼 시스템이 복잡해진 경우",
        why: "Fowler의 기준이 이것입니다. \"don't even consider microservices unless you have a system that's too complex to manage as a monolith\". 반대로 말하면 그 지점을 넘으면 모놀리스가 한계입니다.",
      },
      {
        case: "팀이 여럿이고 서로의 배포를 기다리느라 멈추는 경우",
        why: "하나의 파이프라인이 여러 팀의 속도를 묶습니다. Fowler는 복잡도의 원천으로 \"dealing with large teams\"를 들었습니다.",
      },
      {
        case: "기능별 부하 차이가 극단적이고 비용이 문제가 되는 경우",
        why: "전체를 함께 늘려야 하므로 자원이 낭비됩니다. 다만 이 이유만으로 나누기 전에 캐시와 워커 분리를 먼저 검토할 가치가 있습니다.",
      },
      {
        case: "한 기능의 장애가 전체를 멈추는 것을 받아들일 수 없는 경우",
        why: "같은 프로세스에 있는 한 장애 격리는 구조적으로 불가능합니다.",
      },
    ],
    teamNeeds:
      "특별한 운영 역량이 필요 없다는 것이 모놀리스의 핵심입니다. 서버 한 종류를 띄우고 배포하고 로그를 보면 됩니다. 다만 하나는 꼭 필요합니다 — 내부 모듈 경계를 지키는 장치입니다. ArchUnit이나 dependency-cruiser 규칙을 CI에 넣는 것은 하루 작업이고, 이것을 하지 않으면 2년 뒤에 선택지가 사라집니다.",
    smallProjectCost:
      "비용이 거의 없습니다. 오히려 작은 프로젝트에서 다른 선택지가 사실상 없습니다. 굳이 비용을 꼽자면 '나중에 나누기 어려워질 수 있다'는 위험인데, 그것은 모듈 경계를 지키는 것으로 대부분 관리됩니다. 그리고 Fowler의 지적대로 대부분의 시스템은 나눌 필요가 생기지 않습니다.",
  },

  misconceptions: [
    {
      claim: "모놀리스는 구조가 없는 코드, 즉 빅 볼 오브 머드다.",
      verdict: "아니요",
      explanation:
        "모놀리스는 배포 단위가 하나라는 뜻이지 코드가 뒤섞였다는 뜻이 아닙니다. Fowler는 \"Yet there's no reason why you can't make a single monolith with well defined module boundaries\"라고 했고, \"it's perfectly possible to have firm module boundaries with a monolith, but it requires discipline\"이라고도 했습니다. 같은 모놀리스 안에서 레이어드, 헥사고날, 수직 슬라이스, 모듈형 중 무엇이든 쓸 수 있습니다. 두 개의 다른 축을 하나로 보는 것이 이 오해의 원인입니다 — 배포 단위와 코드 구조는 따로 정하는 것입니다.",
    },
    {
      claim: "모놀리스는 확장할 수 없다.",
      verdict: "아니요",
      explanation:
        "상태를 갖지 않는 모놀리스는 인스턴스를 복제해 수평 확장할 수 있고, 이 방식으로 대규모 트래픽을 처리하는 시스템이 많습니다. 정확한 한계는 두 가지입니다. ① 늘리는 단위가 전체라서 필요 없는 부분까지 복제되고 자원이 낭비됩니다. ② 데이터베이스가 하나라서 거기가 병목이면 인스턴스를 늘려도 소용없습니다. 그래서 모놀리스의 확장 한계는 보통 애플리케이션이 아니라 데이터 계층에서 먼저 나타나고, 읽기 복제본이나 캐시로 상당히 밀어낼 수 있습니다.",
    },
    {
      claim: "지금은 작지만 나중을 위해 처음부터 마이크로서비스로 시작해야 한다.",
      verdict: "아니요",
      explanation:
        "Fowler가 가장 직접적으로 반박한 주장입니다. \"Almost all the successful microservice stories have started with a monolith that got too big and was broken up\"이고, 반대로 처음부터 마이크로서비스로 간 사례는 \"run into serious trouble\"이 많았다고 합니다. 이유는 두 가지입니다. 비용 — \"using them incurs a significant MicroservicePremium\" — 과 경계입니다. 서비스는 \"only work well if you come up with good, stable boundaries\"인데, 도메인을 겪기 전에는 그 경계를 알 수 없습니다. 그리고 잘못 그은 선을 고치는 것은 \"much harder than it is in a monolith\"입니다. 다만 Fowler 본인이 단서를 달았습니다 — 이 조언은 \"tentative\"이고, 마이크로서비스 경험이 충분한 팀이라면 다를 수 있다고 했습니다.",
    },
    {
      claim: "모놀리스에서 마이크로서비스로 가는 것은 일방통행이고 미리 정해야 한다.",
      verdict: "아니요",
      explanation:
        "Fowler는 \"A more common approach is to start with a monolith and gradually peel off microservices at the edges\"라고 했습니다. 전부를 한 번에 나누는 것이 아니라 가장자리부터 하나씩 떼어내는 것이 흔한 방식이고, 그러면 나머지는 계속 모놀리스로 둡니다. 실제로 많은 시스템이 '핵심은 모놀리스, 주변 일부는 서비스'인 상태로 오래 운영됩니다. 그는 \"Monoliths and microservices are not a simple binary choice\"라고도 했습니다. 모놀리스를 고른다고 미래를 잠그는 것이 아니고, 모듈 경계를 지켜 두면 선택지가 열린 채로 남습니다.",
    },
  ],

  related: [
    {
      slug: "modular-monolith",
      relation:
        "같은 단일 배포 단위에 모듈 경계와 데이터 소유를 더한 것입니다. 모놀리스의 단점 중 '나눌 수 없게 된다'를 직접 겨냥합니다.",
    },
    {
      slug: "microservices",
      relation:
        "반대편 선택입니다. Fowler의 기준으로는 모놀리스로 관리할 수 없을 만큼 복잡해졌을 때 검토할 대상입니다.",
    },
    {
      slug: "modular",
      relation:
        "모놀리스 안을 정리하는 방법입니다. Fowler가 \"Do pay attention to good modularity within that monolith\"라고 권한 작업입니다.",
    },
    {
      slug: "layered",
      relation:
        "모놀리스 내부 구조로 가장 흔한 선택입니다. 배포 단위와 코드 구조가 서로 다른 축이라는 것을 보여 주는 조합입니다.",
    },
    {
      slug: "three-tier",
      relation:
        "웹·앱·DB를 다른 서버에 나눠 배포해도 애플리케이션은 여전히 하나의 모놀리스일 수 있습니다. 물리 배치와 배포 단위의 차이를 보여 줍니다.",
    },
  ],

  takeaways: [
    "모놀리스는 배포 단위가 하나라는 뜻입니다. Fowler와 Lewis의 표현으로 \"a single logical executable\"이고, 코드가 뒤섞였다는 뜻이 아닙니다.",
    "가장 큰 가치는 '없는 것'입니다. 네트워크 실패도, 분산 트랜잭션도, 여러 개의 파이프라인도 없습니다.",
    "Fowler의 권고는 분명합니다. 새 프로젝트는 모놀리스로 시작하고, 모놀리스로 관리할 수 없을 만큼 복잡해지기 전에는 마이크로서비스를 고려하지 않습니다.",
    "단점은 장애 격리 불가, 전체 재배포, 부분 확장 불가, 기술 선택 고정입니다. 앞의 두 가지는 워커 분리로, 세 번째는 캐시와 복제본으로 상당히 밀어낼 수 있습니다.",
    "모놀리스를 고르더라도 모듈 경계를 CI로 지키세요. 그렇지 않으면 2년 뒤에 나눌 수 있는 선택지 자체가 사라집니다.",
  ],

  quiz: [
    {
      question:
        "다섯 명이 새 OMS를 만듭니다. '나중에 나누기 어려우니 처음부터 마이크로서비스로 가자'는 제안이 나왔습니다. Fowler의 글을 근거로 가장 적절한 답은?",
      options: [
        "맞다. 나중에 나누는 것이 더 비싸므로 처음부터 나눠야 한다.",
        "모놀리스로 시작해야 한다. 마이크로서비스는 상당한 비용을 더하고, 좋은 경계는 도메인을 겪어 본 뒤에야 알 수 있기 때문이다.",
        "서비스를 두 개로만 나누면 비용 없이 장점을 얻을 수 있다.",
        "팀 규모가 작으므로 아키텍처는 중요하지 않다.",
      ],
      answerIndex: 1,
      explanation:
        "Fowler는 \"you shouldn't start a new project with microservices\"라고 명시했고 근거를 두 가지 들었습니다. 비용 — \"using them incurs a significant MicroservicePremium\" — 과 경계입니다. 서비스는 \"only work well if you come up with good, stable boundaries between the services\"인데 시작 시점에는 그 경계를 알 수 없고, 잘못 그으면 고치는 비용이 \"much harder than it is in a monolith\"입니다. 서비스를 두 개로 줄여도(세 번째) 네트워크 호출, 분산 트랜잭션, 두 개의 파이프라인이 그대로 생깁니다. 참고로 Fowler 본인은 이 조언을 \"tentative\"라고 했고, 마이크로서비스 경험이 충분한 팀은 예외일 수 있다고 덧붙였습니다.",
      sectionAnchor: "why",
      sectionLabel: "왜 필요한가",
    },
    {
      question:
        "모놀리스로 운영 중인 OMS에서 주문 요청이 20배가 되었습니다. 인스턴스를 2대에서 20대로 늘렸는데 응답 시간이 거의 개선되지 않았습니다. 가장 가능성이 높은 원인은?",
      options: [
        "모놀리스는 수평 확장이 불가능하기 때문이다.",
        "데이터베이스가 하나이고 거기가 병목이기 때문이다. 애플리케이션 인스턴스를 늘려도 DB 처리량이 한계면 효과가 없고, 오히려 커넥션 수만 20배가 된다.",
        "로드 밸런서 설정이 잘못되었기 때문이다.",
        "jar 파일이 너무 크기 때문이다.",
      ],
      answerIndex: 1,
      explanation:
        "모놀리스도 상태를 갖지 않으면 수평 확장이 잘 됩니다(첫 번째 선택지가 틀린 이유). 한계는 보통 애플리케이션이 아니라 데이터 계층에서 먼저 옵니다. 모든 인스턴스가 같은 데이터베이스를 쓰고, 각 인스턴스가 모든 기능의 커넥션 풀을 열기 때문에 인스턴스를 늘리면 커넥션 수가 비례해서 늘고 DB가 먼저 포화됩니다. 실무적인 대응은 읽기 복제본, 캐시, 커넥션 풀 조정, 무거운 작업의 워커 분리이고, 이것들로 상당히 밀어낼 수 있습니다. 서비스를 나누는 것은 그다음에 검토할 일입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
    {
      question:
        "모놀리스를 선택하면서, 2년 뒤에도 일부를 서비스로 떼어낼 선택지를 남기고 싶습니다. 가장 효과적인 조치는?",
      options: [
        "도메인별로 패키지를 나누고 설계 문서에 경계 규칙을 적어 둔다.",
        "모듈 경계를 검사하는 규칙(ArchUnit, dependency-cruiser)을 CI에 넣고, 다른 모듈의 테이블을 조인하는 쿼리도 함께 관리한다.",
        "미리 서비스 간 통신에 쓸 메시지 브로커를 도입해 둔다.",
        "모든 모듈 간 호출을 이벤트로만 하도록 바꾼다.",
      ],
      answerIndex: 1,
      explanation:
        "Fowler는 모놀리스에서도 단단한 모듈 경계가 가능하다면서 \"but it requires discipline\"이라는 단서를 달았습니다. 문서에 적힌 규칙(첫 번째)이 바로 그 '규율'이고, 급한 날에 한 줄씩 뚫립니다. CI 검사로 옮겨야 유지됩니다. 그리고 코드 import만 막는 것으로는 부족합니다 — 다른 모듈의 테이블을 조인하는 쿼리가 쌓이면 코드 경계가 완벽해도 데이터가 묶여 있어서 떼어낼 수 없습니다. 브로커를 미리 도입하는 것(세 번째)은 지금 필요 없는 운영 부담을 지는 것이고, 모든 호출을 이벤트로 바꾸는 것(네 번째)은 모놀리스의 가장 큰 이점인 트랜잭션과 추적 가능성을 미리 버리는 것입니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
  ],

  sources: [
    {
      title: "Monolith First",
      author: "Martin Fowler · 2015-06-03",
      url: "https://martinfowler.com/bliki/MonolithFirst.html",
      helpsWith:
        "새 프로젝트를 모놀리스로 시작하라는 주장의 출처입니다. \"Almost all the successful microservice stories have started with a monolith that got too big and was broken up\", \"you shouldn't start a new project with microservices\", \"you should build a new application as a monolith initially\", \"they only work well if you come up with good, stable boundaries between the services\", \"Any refactoring of functionality between services is much harder than it is in a monolith\", \"By building a monolith first, you can figure out what the right boundaries are\", \"A more common approach is to start with a monolith and gradually peel off microservices at the edges\"가 모두 이 글에 있습니다. Fowler 본인이 \"anybody's advice on these topics must be seen as tentative\"라고 단서를 단 점도 함께 전했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Premium",
      author: "Martin Fowler · 2015-05-13",
      url: "https://martinfowler.com/bliki/MicroservicePremium.html",
      helpsWith:
        "모놀리스를 기본값으로 보는 근거입니다. \"The majority of software systems should be built as a single monolithic application\", \"don't even consider microservices unless you have a system that's too complex to manage as a monolith\", \"Do pay attention to good modularity within that monolith\", \"Yet there's no reason why you can't make a single monolith with well defined module boundaries\", \"So if you can keep your system simple enough to avoid the need for microservices: do\"가 이 글에 있습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Trade-Offs",
      author: "Martin Fowler · 2015-07-01",
      url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      helpsWith:
        "모놀리스를 떠날 때 치르는 비용의 출처입니다. 비용 세 가지(Distribution, Eventual Consistency, Operational Complexity), \"Distributed systems are harder to program, since remote calls are slow\", \"Maintaining strong consistency is extremely difficult for a distributed system\", \"monoliths don't entirely avoid inconsistency problems, but they do suffer from them much less\", \"You need a mature operations team to manage lots of services\", \"it's perfectly possible to have firm module boundaries with a monolith, but it requires discipline\", \"Monoliths and microservices are not a simple binary choice\", 그리고 각주의 모놀리스 정의 \"an application built as a single unit\"을 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservices",
      author: "James Lewis, Martin Fowler · 2014-03-25",
      url: "https://martinfowler.com/articles/microservices.html",
      helpsWith:
        "모놀리스의 정의 \"This server-side application is a monolith - a single logical executable\"과 \"a monolithic application built as a single unit\"의 출처입니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservice Prerequisites",
      author: "Martin Fowler · 2014-08-28",
      url: "https://martinfowler.com/bliki/MicroservicePrerequisites.html",
      helpsWith:
        "서비스를 나누기 전에 갖춰야 할 역량의 출처입니다. \"if you don't have certain baseline competencies, you shouldn't consider using the microservice style\"과 세 가지 — \"Rapid provisioning\", \"Basic Monitoring\", \"Rapid application deployment\" — 를 인용했습니다.",
      checkedOn: "2026-12-08",
      kind: "원문",
    },
    {
      title: "Microservices Architecture Style",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices",
      helpsWith:
        "모놀리스에 없는 이점(Fault isolation, Scalability)과 마이크로서비스의 과제(Complexity, Development and testing, Versioning)를 대비하는 데 썼습니다. 이 문서에는 본문에 표시된 발행일이 없으며, 메타데이터상 갱신일은 2026-08-06입니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "Web-Queue-Worker Architecture Style",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/web-queue-worker",
      helpsWith:
        "모놀리스에서 긴 작업만 워커로 분리하는 절충안의 근거입니다. \"The web front end communicates with the worker through a message queue\"와 \"The worker is optional if the application has no long-running operations\"를 인용했습니다. 본문에 발행일 표시가 없고 메타데이터 갱신일은 2026-11-02입니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
  ],
};
