export interface PathStep {
  /** 이 단계에서 읽는 아키텍처 상세 페이지. */
  slug: string;
  /** 이 단계가 하는 일. 페이지 제목이 아니라 "왜 지금 이것인가"입니다. */
  heading: string;
  /** 선수 개념 — 용어 사전 id. 모르면 먼저 보고 오면 됩니다. */
  prereqTerms: string[];
  /** 선수 경험. 코드로 해 봤어야 하는 것들. */
  prereqSkills: string[];
  /** 왜 이 자리에 있는가. 앞 단계와의 연결. */
  why: string;
  /** 이 단계를 마치면 답할 수 있게 되는 질문들. */
  canAnswer: string[];
  /** 다음으로 이어지는 이유. */
  next: string;
  /** 함께 보면 좋은 비교. */
  compare?: { label: string; pick: string[] };
}

export interface LearningPath {
  id: string;
  /** 각 구간의 첫 단계 번호는 1부터 셉니다. */
  stages: { start: number; label: string; icon: DiagramIcon }[];
  /** 목록을 조립할 때 붙습니다. 개별 경로에는 적지 않습니다. */
  domain?: DomainId;
  title: string;
  subtitle: string;
  /** 누구를 위한 경로인가. */
  audience: string[];
  /** 이 경로가 끝나면 무엇을 할 수 있는가. */
  goal: string;
  /** 이 경로가 다루지 않는 것. 기대를 정확히 맞추기 위해 적습니다. */
  notCovered: string;
  steps: PathStep[];
  /** 경로를 마친 뒤. */
  afterward: string;
}

import type { DiagramIcon, DomainId } from "../types";
import { FRONTEND_PATHS } from "./frontend";

const BACKEND_PATHS: LearningPath[] = [
  // ───────────────────────────────────────────── 입문
  {
    id: "intro",
    title: "백엔드 입문 경로",
    subtitle: "주문 한 건을 따라가며 코드의 역할과 의존 방향을 읽습니다.",
    stages: [
      { start: 1, label: "계층 구분", icon: "cache" },
      { start: 3, label: "요청과 배포", icon: "server" },
      { start: 5, label: "코드 경계", icon: "port" },
    ],
    audience: [
      "프론트엔드를 하다가 백엔드 구조를 이해하고 싶은 사람",
      "컨트롤러·서비스·리포지터리로 코드를 짜 봤지만 왜 그렇게 나누는지는 설명하기 어려운 사람",
      "레이어드·헥사고날·클린이 뭐가 다른지 매번 찾아보는 사람",
    ],
    goal:
      "코드가 어떤 단위로 나뉘고 의존이 어느 방향으로 흐르는지 읽을 수 있게 되고, '이 상황에는 이 구조가 맞다'를 근거를 들어 말할 수 있게 됩니다.",
    notCovered:
      "분산 시스템의 문제(중복 요청, 최종 일관성, 보상 작업)는 다루지 않습니다. 하나의 애플리케이션 안쪽과, 그것이 배치되는 방식까지입니다. 그쪽이 필요해지면 실무 확장 경로로 가세요.",
    steps: [
      {
        slug: "layered",
        heading: "주문 접수, 검증, 저장 코드를 왜 나눌까?",
        prereqTerms: ["dependency", "interface"],
        prereqSkills: [
          "HTTP 요청을 받아 데이터베이스에 저장하는 코드를 한 번이라도 작성해 본 경험",
        ],
        why:
          "주문 요청을 받고, 검증하고, 저장하는 코드를 예로 들어 계층별 책임을 살펴봅니다. 중요한 것은 구조를 외우는 것이 아니라 '왜 나누는가'를 보는 것입니다 — 나누지 않은 코드가 어떻게 망가지는지부터 봅니다.",
        canAnswer: [
          "컨트롤러·서비스·리포지터리로 나누면 무엇이 좋아지는가",
          "폴더만 나누고 규칙을 지키지 않으면 왜 소용이 없는가",
          "이 구조에서 저장 기술을 바꾸면 어디까지 영향이 번지는가",
        ],
        next:
          "'왜 나누는가'를 보고 나면 다음 질문이 자연스럽게 따라옵니다 — 그 나뉜 코드는 어디에서 도는가.",
      },
      {
        slug: "three-tier",
        heading: "코드가 세 층이면 실행 환경도 세 개가 필요할까?",
        prereqTerms: ["module"],
        prereqSkills: ["서버에 애플리케이션을 띄워 본 경험(로컬이어도 괜찮습니다)"],
        why:
          "'3계층'이라는 말이 코드 구조를 뜻하는지 서버 구성을 뜻하는지 섞여 쓰입니다. 여기서 구분해 두지 않으면 이후 모든 논의가 어긋납니다 — '폴더를 나눴으니 확장된다'거나 '서버를 나눴으니 코드가 깔끔하다'는 잘못된 결론이 여기서 생깁니다.",
        canAnswer: [
          "레이어와 티어는 각각 무엇을 나누는 것인가",
          "컨트롤러·서비스·리포지터리로 나눈 코드를 한 서버에 올리면 몇 티어인가",
          "티어를 나누면 무엇을 얻고 무엇을 잃는가",
        ],
        next:
          "티어를 나누면 호출이 네트워크를 건넙니다. 그러면 '요청과 응답'이 그냥 함수 호출이 아니게 됩니다.",
        compare: { label: "레이어드 vs 3계층", pick: ["layered", "three-tier"] },
      },
      {
        slug: "request-response",
        heading: "주문 요청이 시간 초과되면 바로 다시 보내도 될까?",
        prereqTerms: ["idempotency", "sync-async"],
        prereqSkills: ["HTTP 메서드와 상태 코드를 써 본 경험"],
        why:
          "구조를 고르기 전에 '한 요청이 끝날 때까지 무슨 일이 일어나는가'를 정확히 알아야 합니다. 특히 타임아웃이 실패가 아니라 '모르는 상태'라는 것 — 이 하나를 이해하면 이후에 나오는 거의 모든 분산 문제가 덜 낯설어집니다.",
        canAnswer: [
          "타임아웃이 났을 때 재시도하면 왜 위험한가",
          "멱등성은 무엇이고 어떤 메서드가 멱등한가",
          "응답을 기다리는 것과 기다리지 않는 것의 차이는 무엇인가",
        ],
        next:
          "요청 하나를 이해했으면, 그 요청을 처리하는 것 전체를 어떻게 배포할지가 다음 질문입니다.",
      },
      {
        slug: "monolith",
        heading: "주문과 재고가 한 앱에 있으면 어떤 일이 간단해질까?",
        prereqTerms: ["transaction", "module"],
        prereqSkills: ["애플리케이션을 빌드하고 배포해 본 경험"],
        why:
          "모놀리스를 '낡은 것'으로 배우면 판단을 그르칩니다. 하나로 배포하면 트랜잭션·디버깅·운영이 전부 단순해지고, 그 단순함이 실제로 큰 이점입니다. 무엇을 공짜로 얻고 있는지 알아야, 나중에 나눌 때 무엇을 포기하는지 알 수 있습니다.",
        canAnswer: [
          "하나의 트랜잭션으로 묶을 수 있다는 것이 왜 큰 이점인가",
          "모놀리스에서 실제로 아픈 지점은 어디인가",
          "'일단 모놀리스로 시작하라'는 조언의 근거는 무엇인가",
        ],
        next:
          "모놀리스가 커지면 내부가 뒤엉킵니다. 그때 필요한 것은 배포를 나누는 것이 아니라 의존을 정리하는 것입니다.",
      },
      {
        slug: "hexagonal",
        heading: "저장 기술을 바꿔도 주문 규칙을 지키려면 누가 계약을 정할까?",
        prereqTerms: ["dip", "port", "adapter", "interface"],
        prereqSkills: [
          "인터페이스를 선언하고 구현을 주입해 본 경험(생성자 주입이면 충분합니다)",
        ],
        why:
          "이 경로에서 가장 중요한 단계입니다. 지금까지는 '위에서 아래로 흐른다'였는데, 여기서 '바깥에서 안으로만 향한다'로 바뀝니다. 이 전환을 이해하면 클린·어니언이 거의 같은 말이라는 것이 보이고, 그러면 세 이름 사이에서 헤매지 않게 됩니다.",
        canAnswer: [
          "포트와 어댑터가 각각 무엇이고 누가 누구를 아는가",
          "의존성 역전이 실제 코드에서 어떤 모양으로 나타나는가",
          "이 구조의 비용은 무엇이고, 언제 그 비용에 값하지 않는가",
        ],
        next:
          "같은 원칙을 다른 어휘로 설명한 글들이 있습니다. 그 차이가 생각보다 작다는 것을 확인할 차례입니다.",
        compare: { label: "레이어드 vs 헥사고날", pick: ["layered", "hexagonal"] },
      },
      {
        slug: "clean",
        heading: "주문 확정 절차와 주문 자체의 규칙은 어디에 둘까?",
        prereqTerms: ["usecase", "entity", "dip"],
        prereqSkills: ["헥사고날 단계를 마쳤을 것"],
        why:
          "클린 아키텍처를 따로 배우는 이유는 '새로운 구조'여서가 아니라, 의존 규칙을 가장 또렷한 한 문장으로 말하기 때문입니다. 그 문장이 리뷰에서 던질 질문이 됩니다 — '이 의존이 안쪽을 향하나?'",
        canAnswer: [
          "의존성 규칙 한 문장을 정확히 말할 수 있는가",
          "실행 흐름과 소스 코드 의존 방향이 왜 다를 수 있는가",
          "헥사고날·클린·어니언이 강조점만 다르다는 것을 설명할 수 있는가",
        ],
        next:
          "여기까지는 전부 '기술 역할로 나눈다'였습니다. 나누는 기준이 하나가 아니라는 것을 볼 차례입니다.",
        compare: {
          label: "헥사고날 vs 클린 vs 어니언",
          pick: ["hexagonal", "clean", "onion"],
        },
      },
      {
        slug: "vertical-slice",
        heading: "주문 취소 기능이 바뀔 때 한 폴더만 고칠 수 있을까?",
        prereqTerms: ["module"],
        prereqSkills: ["레이어드 구조에서 기능을 하나 추가해 본 경험"],
        why:
          "지금까지 배운 모든 구조가 '기술 역할'로 묶었습니다. 기능으로 묶으면 무엇이 달라지는지 보면, 구조를 고르는 일이 '정답 찾기'가 아니라 '무엇을 함께 바뀌게 할 것인가'를 정하는 일이라는 감각이 생깁니다. 이 경로의 목표가 여기 있습니다.",
        canAnswer: [
          "묶는 기준이 바뀌면 변경의 범위가 어떻게 달라지는가",
          "중복을 받아들이는 설계가 왜 가능한가, 그리고 어디까지 허용되는가",
          "같은 코드베이스에서 영역마다 다른 구조를 쓸 수 있는가",
        ],
        next:
          "마지막으로, 같은 요구사항을 여러 구조로 구현한 코드를 나란히 보면 지금까지의 내용이 한 장면으로 정리됩니다.",
        compare: {
          label: "레이어드 vs 수직 슬라이스",
          pick: ["layered", "vertical-slice"],
        },
      },
    ],
    afterward:
      "비교 페이지의 '같은 요구사항을 다른 구조로 보기'를 보세요. 같은 요구사항을 다섯 구조로 구현한 코드를 나란히 두고, 알림 방식이 바뀔 때 어디가 바뀌는지 비교합니다. 그다음은 둘 중 하나입니다 — 지금 맡은 코드에 적용해 보거나, 운영 규모가 커졌다면 백엔드 실무 확장 경로로 넘어가세요.",
  },

  // ───────────────────────────────────────────── 실무 확장
  {
    id: "practice",
    title: "백엔드 실무 확장 경로",
    subtitle: "서비스를 나눌 때 생기는 실패와 데이터 불일치에 대비합니다.",
    stages: [
      { start: 1, label: "서비스 분리", icon: "box" },
      { start: 3, label: "비동기 처리", icon: "event" },
      { start: 6, label: "조회와 API", icon: "api" },
    ],
    audience: [
      "모놀리스를 운영하면서 배포·조회 속도·팀 간 조율에서 한계를 느끼는 사람",
      "주문·재고·결제·배송처럼 여러 영역이 얽힌 업무를 다루는 사람",
      "마이크로서비스나 이벤트 기반으로 가자는 이야기가 나왔지만 판단 근거가 필요한 사람",
    ],
    goal:
      "시스템을 나눌지 말지, 나눈다면 어디를 어떻게 나눌지를 비용과 함께 판단할 수 있게 됩니다. 그리고 나눈 뒤에 대비해야 할 문제들 — 중복 전달, 순서, 일관성, 추적 — 을 미리 알고 설계할 수 있게 됩니다.",
    notCovered:
      "특정 제품(카프카, 쿠버네티스 등)의 사용법은 다루지 않습니다. 어떤 문제 때문에 그런 도구가 필요해지는지까지입니다. 그리고 여기 나오는 예제는 교육용으로 단순화되어 있어 그대로 운영에 쓸 수 없습니다.",
    steps: [
      {
        slug: "modular-monolith",
        heading: "따로 배포하지 않고도 주문과 결제의 경계를 지킬 수 있을까?",
        prereqTerms: ["module", "bounded-context", "transaction"],
        prereqSkills: ["운영 중인 모놀리스를 하나 이상 다뤄 본 경험"],
        why:
          "마이크로서비스를 검토할 때는 먼저 어떤 경계가 필요한지 따져 보세요. 그런데 경계는 배포를 나누지 않고도 얻을 수 있고, 그러면 트랜잭션과 단순한 운영을 그대로 유지합니다. 이 선택지를 먼저 보지 않으면, 필요 없는 분산 비용을 지불하게 됩니다.",
        canAnswer: [
          "경계가 필요한 것과 독립 배포가 필요한 것은 어떻게 다른가",
          "모듈 경계가 실제로 지켜지는지 어떻게 검사하는가",
          "모듈형 모놀리스가 '거쳐 가는 단계'가 아닐 수 있는 이유는 무엇인가",
        ],
        next:
          "경계를 그어 봤다면, 그 경계를 따라 실제로 나눌 때 무엇이 따라오는지 볼 차례입니다.",
      },
      {
        slug: "microservices",
        heading: "재고와 결제를 따로 배포하면 데이터 관리는 어떻게 달라질까?",
        prereqTerms: ["bounded-context", "eventual-consistency", "observability"],
        prereqSkills: [
          "두 개 이상의 서비스를 배포하고 그 사이 통신을 다뤄 본 경험이 있으면 좋습니다",
        ],
        why:
          "주문과 재고가 각자 데이터를 소유하면 한 DB의 트랜잭션으로 두 변경을 묶기 어렵습니다. 일부만 성공했을 때의 복구 비용을 따져 보고, 다음 단계에서 서비스 간에 작업을 전달하고 보상하는 방법을 살펴봅니다.",
        canAnswer: [
          "서비스마다 데이터베이스를 갖는다는 것이 왜 결정적인가",
          "분산으로 가기 전에 갖춰야 할 운영 역량은 무엇인가",
          "조직 규모와 서비스 개수는 어떤 관계인가",
        ],
        next:
          "나눈 서비스들이 서로 동기로만 호출하면 장애가 그대로 전파됩니다. 결합을 줄이는 방법이 다음 주제입니다.",
        compare: {
          label: "모놀리스 vs 모듈형 모놀리스 vs 마이크로서비스",
          pick: ["monolith", "modular-monolith", "microservices"],
        },
      },
      {
        slug: "event-driven",
        heading: "주문 서비스가 알림과 통계의 존재를 몰라도 되려면?",
        prereqTerms: ["event", "sync-async", "idempotency"],
        prereqSkills: ["서비스 간 동기 호출이 연쇄로 묶인 코드를 겪어 본 경험"],
        why:
          "'주문 후 할 일'이 계속 늘어나는 상황이 거의 모든 서비스에서 일어납니다. 이벤트를 쓰면 주문 코드를 건드리지 않고 할 일을 추가할 수 있는데, 그 대가로 전체 흐름이 코드 어디에도 없게 됩니다. 이 거래를 정확히 아는 것이 핵심입니다.",
        canAnswer: [
          "'이벤트를 발행한다'와 '일을 시킨다'는 어떻게 다른가",
          "이벤트 기반이 마이크로서비스를 전제로 하지 않는 이유는 무엇인가",
          "메시지 발행과 데이터베이스 저장이 어긋나는 문제는 왜 생기는가",
        ],
        next:
          "이벤트를 실제로 전달하려면 전달 수단이 필요하고, 거기서 밀린 일·재시도·순서 문제가 드러납니다.",
        compare: {
          label: "이벤트 기반 vs 마이크로서비스",
          pick: ["event-driven", "microservices"],
        },
      },
      {
        slug: "message-queue",
        heading: "발송 요청이 두 번 도착해도 알림은 한 번만 보내려면?",
        prereqTerms: ["message", "idempotency", "sync-async"],
        prereqSkills: ["비동기 처리를 한 번이라도 운영해 본 경험이 있으면 좋습니다"],
        why:
          "비동기로 바꾸면 문제가 사라지는 것이 아니라 모양이 바뀝니다. 밀린 양, 중복 전달, 순서 미보장, 반복 실패하는 메시지가 새로 생깁니다. 이것들을 미리 알고 설계하는 것과 장애가 난 뒤에 배우는 것은 비용이 완전히 다릅니다.",
        canAnswer: [
          "한 메시지가 두 번 전달될 수 있다는 전제에서 무엇을 해야 하는가",
          "작업자를 늘리면 왜 순서가 깨지는가",
          "반복 실패하는 메시지를 어떻게 처리해야 흐름이 막히지 않는가",
        ],
        next:
          "전달 문제를 다룰 줄 알게 되면, 이제 여러 서비스에 걸친 업무를 '완결'시키는 문제가 남습니다.",
        compare: {
          label: "이벤트 기반 vs 메시지 큐",
          pick: ["event-driven", "message-queue"],
        },
      },
      {
        slug: "saga",
        heading: "결제에 실패한 주문의 재고 예약은 어떻게 되돌릴까?",
        prereqTerms: ["transaction", "compensation", "orchestration", "choreography"],
        prereqSkills: ["데이터베이스 트랜잭션의 원자성과 격리성을 이해하고 있을 것"],
        why:
          "마이크로서비스로 간 순간 잃어버린 것이 여기서 돌아옵니다. 핵심은 '보상은 롤백이 아니다'입니다 — 이미 일어난 일을 반대 작업으로 상쇄하는 것이고, 그 보상 자체가 실패할 수 있습니다. 그리고 격리성이 없다는 사실이 실무에서 가장 자주 사고를 냅니다.",
        canAnswer: [
          "보상 트랜잭션과 데이터베이스 롤백은 어떻게 다른가",
          "사가에 격리성이 없다는 말이 구체적으로 어떤 장면인가",
          "오케스트레이션과 코레오그래피 중 무엇을 언제 고르는가",
        ],
        next:
          "데이터가 나뉘고 비동기가 섞이면, 이번에는 '조회'가 문제가 됩니다.",
      },
      {
        slug: "cqrs",
        heading: "주문 변경을 복잡하게 만들지 않고 조회를 빠르게 하려면?",
        prereqTerms: ["eventual-consistency", "domain-model"],
        prereqSkills: ["조회 성능 때문에 쿼리나 인덱스를 손봐 본 경험"],
        why:
          "목록 화면 하나 때문에 쓰기 모델이 복잡해지는 일이 흔합니다. CQRS는 그것을 푸는 패턴인데, 'DB를 두 개 둬야 한다'거나 '이벤트 소싱이 필요하다'는 오해 때문에 과하게 받아들여집니다. 가장 가벼운 형태부터 보는 것이 이 단계의 목적입니다.",
        canAnswer: [
          "CQRS가 데이터베이스가 아니라 모델에 대한 이야기인 이유는 무엇인가",
          "조회 모델을 비동기로 갱신하면 무엇이 달라지는가",
          "언제 CQRS를 쓰지 않는 것이 맞는가",
        ],
        next:
          "조회를 나눠 두면, '상태' 대신 '이벤트'를 저장하는 선택지가 비로소 가능해집니다.",
      },
      {
        slug: "event-sourcing",
        heading: "지난주 주문이 어떤 과정을 거쳐 취소됐는지 복원하려면?",
        prereqTerms: ["event", "eventual-consistency"],
        prereqSkills: ["CQRS 단계를 마쳤을 것"],
        why:
          "이 경로에서 가장 비용이 큰 선택입니다. '왜 이 상태가 되었는가'를 답해야 하는 요구가 실재할 때만 값합니다. 그리고 되돌리기가 가장 어렵습니다 — 저장 형식 자체가 바뀌기 때문입니다. 도입하지 않기로 결정하는 것도 이 단계의 정당한 결과입니다.",
        canAnswer: [
          "이벤트를 순서대로 읽는 대신 조회 전용 모델을 함께 두면 언제 유리한가",
          "감사 로그 테이블로 충분한 경우와 그렇지 않은 경우는 어떻게 다른가",
          "이벤트 형식을 바꿔야 할 때 무엇이 어려워지는가",
        ],
        next:
          "내부 구조를 다 봤으니, 마지막으로 바깥과 닿는 경계가 남았습니다.",
        compare: { label: "CQRS vs 이벤트 소싱", pick: ["cqrs", "event-sourcing"] },
      },
      {
        slug: "api-gateway",
        heading: "서비스 주소가 바뀔 때마다 앱을 업데이트해야 할까?",
        prereqTerms: ["interface", "idempotency"],
        prereqSkills: ["여러 서비스를 클라이언트에서 직접 호출해 본 경험"],
        why:
          "서비스를 나누면 클라이언트가 내부 구조를 알게 됩니다. 게이트웨이는 그것을 가리고 공통 처리를 모읍니다. 다만 모든 요청이 지나는 자리라 단일 장애점이 되고, 업무 로직이 흘러들면 가장 흔들리면 안 되는 곳이 가장 자주 바뀌는 곳이 됩니다.",
        canAnswer: [
          "게이트웨이가 가려 주는 것은 정확히 무엇인가",
          "뒤쪽 서비스를 게이트웨이로만 접근하게 막지 않으면 무엇이 무의미해지는가",
          "게이트웨이에 업무 로직을 두면 안 되는 이유는 무엇인가",
        ],
        next:
          "클라이언트마다 필요한 데이터가 다르다면, 진입점을 하나로 두는 것만으로는 부족합니다.",
      },
      {
        slug: "bff",
        heading: "웹과 모바일에 필요한 정보가 다르면 누가 응답을 조합할까?",
        prereqTerms: ["interface"],
        prereqSkills: ["웹과 모바일 등 둘 이상의 클라이언트를 가진 API를 다뤄 본 경험"],
        why:
          "하나의 API가 모든 클라이언트를 떠안으면 분기가 쌓이고, 한쪽의 변경이 다른 쪽을 막습니다. BFF는 그것을 경험 단위로 쪼갭니다. 마지막 단계로 둔 이유는, 여기서 '중복을 받아들이는 설계'가 다시 나오기 때문입니다 — 입문 경로의 수직 슬라이스와 같은 판단입니다.",
        canAnswer: [
          "BFF를 몇 개 둘지는 무엇으로 정하는가",
          "BFF 사이의 코드 중복을 어디까지 받아들일 수 있는가",
          "게이트웨이와 BFF를 함께 쓰는 구성은 어떤 모양인가",
        ],
        next:
          "여기까지 오면 선택지와 비용이 모두 손에 들어옵니다. 남은 것은 지금 맡은 시스템에 적용하는 일입니다.",
        compare: { label: "BFF vs API 게이트웨이", pick: ["bff", "api-gateway"] },
      },
    ],
    afterward:
      "지금 운영 중인 시스템에서 가장 아픈 지점 하나를 고르고, 이 경로에서 그 문제를 다룬 단계로 돌아가 '적합/과한 상황'과 '요구사항 변경 시뮬레이션'을 다시 읽어 보세요. 아키텍처 결정은 한 번에 전부 바꾸는 일이 아니라, 아픈 곳부터 하나씩 옮기는 일입니다. 그리고 비교 페이지에서 지금 고민 중인 두세 가지를 직접 골라 비교하면, 팀에 설명할 근거를 만들 수 있습니다.",
  },
];

/**
 * 경로는 용어와 달리 양쪽에 걸치는 것이 없습니다 — 한 경로의 모든 단계가
 * 같은 영역의 페이지를 가리킵니다. 그래서 파일 단위로 영역을 붙입니다.
 */
function scoped(paths: LearningPath[], domain: DomainId) {
  return paths.map((p) => ({ ...p, domain }));
}

export const LEARNING_PATHS: LearningPath[] = [
  ...scoped(FRONTEND_PATHS, "frontend"),
  ...scoped(BACKEND_PATHS, "backend"),
];

export const PATH_BY_ID = new Map(LEARNING_PATHS.map((p) => [p.id, p]));

/* ─────────────────────────────────────────────────────────────────
 * 경로 안에서의 위치
 *
 * 상세 페이지에서 "다음 단계로" 이어 가려면, 지금 보는 글이 어느 경로의
 * 몇 번째인지 알아야 합니다. 한 아키텍처가 여러 경로에 들어 있을 수 있어
 * (예: 입문과 실무 확장 양쪽) 위치는 하나가 아니라 목록입니다. 어느 경로를
 * 따라 읽는 중인지는 주소의 `?path=` 가 정합니다.
 * ──────────────────────────────────────────────────────────────── */

export interface PathPosition {
  pathId: string;
  pathTitle: string;
  domain: DomainId;
  /** 0부터 셉니다. 화면에는 +1 해서 보여 줍니다. */
  index: number;
  total: number;
  /** 이 단계의 '다음으로' 설명 — 왜 그것이 다음인지. */
  nextReason: string;
  prevSlug?: string;
  prevHeading?: string;
  nextSlug?: string;
  nextHeading?: string;
}

export function pathPositionsFor(slug: string): PathPosition[] {
  const out: PathPosition[] = [];

  for (const path of LEARNING_PATHS) {
    const i = path.steps.findIndex((s) => s.slug === slug);
    if (i < 0) continue;

    const prev = i > 0 ? path.steps[i - 1] : undefined;
    const next = i < path.steps.length - 1 ? path.steps[i + 1] : undefined;

    out.push({
      pathId: path.id,
      pathTitle: path.title,
      domain: path.domain ?? "backend",
      index: i,
      total: path.steps.length,
      nextReason: path.steps[i].next,
      prevSlug: prev?.slug,
      prevHeading: prev?.heading,
      nextSlug: next?.slug,
      nextHeading: next?.heading,
    });
  }

  return out;
}
