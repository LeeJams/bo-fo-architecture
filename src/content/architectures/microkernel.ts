import type { Architecture } from "../types";

export const microkernel: Architecture = {
  slug: "microkernel",
  title: "마이크로커널 (플러그인) 아키텍처",
  englishTitle: "Microkernel / Plug-in Architecture",
  domain: "backend",
  category: "system",
  difficulty: "core",
  concern: "deployment",
  readingMinutes: 13,

  oneLiner:
    "변하지 않는 최소한의 핵심 시스템과, 거기에 끼워 넣는 독립적인 플러그인 모듈로 나누어, 기능을 추가할 때 핵심을 건드리지 않게 하는 구조입니다.",
  solves:
    "고객사마다·지역마다·연동 대상마다 다른 규칙이 계속 늘어나는데, 그때마다 핵심 코드에 조건 분기를 추가하면서 전체가 점점 위험해지는 상황을 해결하려 합니다.",
  coreIdea:
    "Mark Richards는 이 패턴이 \"a core system and plug-in modules\" 두 종류의 구성 요소로 이루어진다고 설명합니다. 핵심 시스템은 시스템이 동작하는 데 필요한 최소 기능만 담고, 특화된 처리와 추가 기능은 독립적인 플러그인으로 뺍니다. 그러면 새 규칙을 추가할 때 핵심이 아니라 플러그인을 추가하게 됩니다.",
  classificationNote:
    "이름이 혼동을 일으킵니다. 운영체제 분야의 '마이크로커널'과 이름이 같지만 다른 이야기입니다. OS의 마이크로커널은 커널을 최소화하고 나머지를 사용자 공간으로 옮기는 커널 설계이고, 여기서 다루는 것은 애플리케이션을 핵심과 플러그인으로 나누는 구성 방식입니다. 발상은 닮았지만 적용 대상이 다릅니다. Richards도 이 패턴을 \"plug-in architecture pattern\"이라고도 부른다고 적었고, 실무에서는 그쪽 이름이 덜 헷갈립니다.",
  combinesWith: [
    {
      slug: "layered",
      note: "핵심 시스템 내부는 보통 레이어드로 구성합니다. 플러그인은 그 위에 얹힙니다.",
    },
    {
      slug: "modular",
      note: "플러그인 경계를 빌드로 강제하는 수단이 필요합니다. 모듈 아키텍처의 기법이 그대로 쓰입니다.",
    },
    {
      slug: "monolith",
      note: "플러그인을 같은 프로세스에 올리면 하나의 배포 단위입니다. 분산과는 별개의 축입니다.",
    },
    {
      slug: "hexagonal",
      note: "둘 다 '바깥을 갈아 끼운다'는 발상이지만 목적이 다릅니다. 헥사고날은 기술 세부를 바꾸기 위해, 마이크로커널은 업무 기능을 늘리기 위해.",
    },
  ],

  why: {
    scenario:
      "OMS가 여러 쇼핑몰과 연동합니다. 처음엔 두 곳이었는데 지금은 열두 곳이고, 매달 하나씩 늘어납니다. 몰마다 주문 데이터 형식이 다르고, 수수료 계산이 다르고, 어떤 몰은 부분 취소를 지원하고 어떤 몰은 안 합니다. 주문 처리 코드에 `if (mall == \"A\") ... else if (mall == \"B\")`가 쌓였고, 새 몰을 붙일 때마다 기존 몰이 깨지지 않는지 전부 확인해야 합니다.",
    painPoints: [
      {
        title: "핵심 코드가 특수 사례로 뒤덮입니다",
        detail:
          "주문을 처리하는 본질적인 흐름이 몰별 분기에 묻힙니다. 새로 온 사람은 '주문 처리가 원래 어떤 것인지'를 읽어 낼 수 없습니다.",
      },
      {
        title: "하나를 바꾸면 전부를 확인해야 합니다",
        detail:
          "같은 함수 안에 열두 몰의 규칙이 있으면, A몰 때문에 고친 코드가 B몰에 영향을 주지 않는다고 장담할 수 없습니다. 회귀 테스트 범위가 매번 전체입니다.",
      },
      {
        title: "새 연동의 비용이 줄지 않습니다",
        detail:
          "열두 번째 몰을 붙이는 일이 첫 번째보다 쉬워야 하는데, 오히려 어렵습니다. 건드려야 할 곳이 여기저기 흩어져 있기 때문입니다.",
      },
      {
        title: "특정 고객만을 위한 규칙을 전체에 배포합니다",
        detail:
          "한 몰의 특수 요구를 반영하려고 전체 시스템을 다시 배포합니다. 그 배포가 다른 몰의 주문 처리까지 멈춥니다.",
      },
    ],
    resolution:
      "핵심과 변동을 나눕니다. Richards의 표현으로 핵심 시스템은 시스템을 동작하게 만드는 데 필요한 최소 기능만 담고, 플러그인 모듈은 \"stand-alone, independent components\"로서 특화된 처리와 추가 기능을 담습니다. OMS로 옮기면 — 핵심에는 '주문을 받아 검증하고 저장하고 상태를 관리한다'만 남기고, 몰별 변환·수수료 계산·취소 규칙은 각각 플러그인이 됩니다. 새 몰이 생기면 플러그인을 하나 더 쓰고, 핵심은 손대지 않습니다. 중요한 점은 플러그인끼리도 서로를 모른다는 것입니다 — A몰 플러그인이 B몰 플러그인을 참조하기 시작하면 다시 얽힙니다.",
  },

  components: [
    {
      name: "핵심 시스템 (Core System)",
      role:
        "시스템이 동작하는 데 필요한 최소 기능을 담습니다. 특수 사례를 모르고, 공통 흐름만 압니다.",
      notResponsibleFor: [
        "특정 몰·고객·지역의 규칙",
        "어떤 플러그인이 설치되어 있는지에 따른 분기",
      ],
      connects:
        "레지스트리에서 플러그인을 찾고, 계약(인터페이스)을 통해 호출합니다. 구체적인 플러그인 클래스를 알지 못합니다.",
      inOms:
        "주문 접수 → 검증 → 저장 → 상태 전이. 어느 몰에서 왔든 같은 흐름입니다.",
    },
    {
      name: "플러그인 모듈 (Plug-in Module)",
      role:
        "\"stand-alone, independent components\"로서 특화된 처리와 추가 기능을 담습니다. 핵심을 확장하되 핵심에 영향을 주지 않습니다.",
      notResponsibleFor: [
        "다른 플러그인의 동작 — 플러그인끼리는 서로를 몰라야 합니다",
        "전체 흐름의 통제 — 흐름은 핵심이 정합니다",
      ],
      connects:
        "계약을 구현하고 레지스트리에 등록됩니다. 핵심이 호출합니다.",
      inOms:
        "A몰 주문 변환기, B몰 수수료 계산기, 특정 고객사 전용 할인 규칙.",
    },
    {
      name: "계약 (Contract)",
      role:
        "핵심과 플러그인이 주고받는 약속입니다. 보통 인터페이스와 데이터 구조로 표현됩니다. 이것이 구조 전체를 지탱합니다.",
      notResponsibleFor: ["구현"],
      connects:
        "핵심은 계약에만 의존하고, 플러그인은 계약을 구현합니다. 양쪽이 서로를 직접 알지 못하게 만드는 장치입니다.",
      inOms:
        "`MallAdapter` 인터페이스 — 외부 주문 데이터를 우리 주문으로 바꾸고, 지원 여부를 알려 줍니다.",
    },
    {
      name: "레지스트리 (Registry)",
      role:
        "어떤 플러그인이 있는지 핵심이 알 수 있게 하는 자리입니다. Richards는 레지스트리가 각 플러그인의 이름, 데이터 계약, 접근 방법 같은 정보를 담는다고 설명합니다.",
      notResponsibleFor: ["플러그인의 업무 로직"],
      connects:
        "핵심이 여기서 '이 몰을 처리할 수 있는 플러그인'을 찾습니다.",
      inOms:
        "몰 코드 → 어댑터 매핑. 설정 파일일 수도 있고, 런타임에 자동 발견하는 방식일 수도 있습니다.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 4,
    nodes: [
      {
        id: "api",
        label: "주문 수신 API",
        sublabel: "진입점",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "어느 몰에서 온 주문이든 같은 입구로 들어옵니다. 입구에서 몰별로 나뉘기 시작하면 분기가 핵심으로 새어 듭니다.",
      },
      {
        id: "core",
        label: "핵심 시스템",
        sublabel: "주문 접수 · 검증 · 저장 · 상태 전이",
        kind: "core",
        col: 1,
        row: 1,
        colSpan: 1,
        detail:
          "시스템을 동작하게 만드는 최소 기능만 담습니다. 몰이 열두 개로 늘어도 이 부분의 코드량은 늘지 않아야 합니다. 늘고 있다면 변동이 핵심으로 새고 있다는 신호입니다.",
      },
      {
        id: "registry",
        label: "레지스트리",
        sublabel: "몰 코드 → 플러그인",
        kind: "core",
        col: 1,
        row: 2,
        detail:
          "핵심이 플러그인을 찾는 자리입니다. 레지스트리가 없으면 핵심이 구체적인 플러그인을 직접 알아야 하고, 그러면 플러그인을 추가할 때마다 핵심이 바뀝니다.",
      },
      {
        id: "contract",
        label: "MallAdapter 계약",
        sublabel: "인터페이스",
        kind: "domain",
        col: 2,
        row: 1,
        detail:
          "구조 전체가 이 계약에 달려 있습니다. 계약이 좁으면 플러그인이 할 수 있는 일이 제한되고, 넓으면 계약이 자주 바뀌어 모든 플러그인이 함께 깨집니다. 이 균형을 맞추는 것이 이 패턴에서 가장 어려운 일입니다.",
      },
      {
        id: "plug-a",
        label: "A몰 플러그인",
        sublabel: "독립",
        kind: "outbound",
        col: 3,
        row: 0,
        detail:
          "\"stand-alone, independent components\". A몰의 데이터 형식, 수수료 규칙, 취소 정책을 담습니다. 다른 몰 플러그인을 참조하지 않습니다.",
      },
      {
        id: "plug-b",
        label: "B몰 플러그인",
        sublabel: "독립",
        kind: "outbound",
        col: 3,
        row: 1,
        detail:
          "B몰은 부분 취소를 지원하지 않습니다. 그 사실을 이 플러그인만 알고, 핵심은 계약을 통해 '지원하는가'를 물을 뿐입니다.",
      },
      {
        id: "plug-c",
        label: "C몰 플러그인",
        sublabel: "나중에 추가됨",
        kind: "outbound",
        col: 3,
        row: 2,
        detail:
          "새 몰을 붙일 때 추가되는 것은 이 하나입니다. 핵심과 다른 플러그인은 바뀌지 않습니다 — 이 패턴이 약속하는 것이 정확히 이것입니다.",
      },
      {
        id: "db",
        label: "주문 저장소",
        sublabel: "핵심 소유",
        kind: "store",
        col: 1,
        row: 3,
        detail:
          "저장은 핵심의 일입니다. 플러그인이 각자 DB에 직접 쓰기 시작하면 데이터 일관성을 아무도 책임지지 않게 됩니다.",
      },
    ],
    groups: [
      {
        label: "플러그인 — 서로를 모름",
        fromCol: 3,
        toCol: 3,
        fromRow: 0,
        toRow: 2,
        tone: "outbound",
      },
    ],
    runtimeEdges: [
      { from: "api", to: "core", kind: "runtime", label: "주문 수신" },
      { from: "core", to: "registry", kind: "runtime", label: "플러그인 조회" },
      { from: "core", to: "plug-a", kind: "runtime", label: "계약으로 호출" },
      { from: "core", to: "plug-b", kind: "runtime" },
      { from: "core", to: "plug-c", kind: "runtime" },
      { from: "core", to: "db", kind: "runtime", label: "저장" },
    ],
    dependencyEdges: [
      { from: "core", to: "contract", kind: "dependency", label: "계약에만 의존" },
      { from: "plug-a", to: "contract", kind: "dependency", label: "계약을 구현" },
      { from: "plug-b", to: "contract", kind: "dependency" },
      { from: "plug-c", to: "contract", kind: "dependency" },
    ],
    runtimeNote:
      "실행 시에는 핵심이 주도합니다. 주문이 들어오면 핵심이 레지스트리에서 해당 몰의 플러그인을 찾아 계약대로 호출하고, 받은 결과로 나머지 흐름(검증·저장·상태 전이)을 이어 갑니다. 플러그인은 자기 차례에만 일하고 전체 흐름을 통제하지 않습니다. 이 방향이 뒤집혀서 플러그인이 핵심의 흐름을 좌우하기 시작하면 — 예를 들어 플러그인이 '저장하지 말라'고 지시할 수 있게 되면 — 핵심의 동작을 더 이상 핵심만 보고 알 수 없게 됩니다.",
    dependencyNote:
      "의존선이 전부 가운데 계약으로 모입니다. 핵심은 A몰도 B몰도 모르고, 플러그인들도 서로를 모릅니다. 그래서 C몰 플러그인을 추가해도 컴파일 대상이 늘어날 뿐 기존 코드가 바뀌지 않습니다. 여기서 눈여겨볼 점은 실행 흐름과 의존 방향이 어긋난다는 것입니다 — 실행은 핵심에서 플러그인으로 흐르는데, 의존은 양쪽에서 계약으로 모입니다. 핵심이 플러그인 클래스를 직접 참조하면(`new AMallAdapter()`) 이 구조가 무너지고, 플러그인을 추가할 때마다 핵심을 고쳐야 하는 원래 상태로 돌아갑니다.",
    altText:
      "왼쪽에 주문 수신 API가 있고, 가운데에 핵심 시스템과 그 아래 레지스트리, 그 아래 주문 저장소가 있습니다. 가운데 오른쪽에 MallAdapter 계약(인터페이스)이 있고, 가장 오른쪽에 A몰·B몰·C몰 플러그인이 세로로 묶여 있습니다. 실행은 핵심에서 플러그인으로 흐르지만, 의존은 핵심과 플러그인 양쪽에서 계약으로 모입니다.",
  },

  flow: [
    {
      id: "mk1",
      title: "주문이 들어옴",
      actor: "주문 수신 API → 핵심",
      what: "몰 코드와 원본 데이터를 그대로 핵심에 넘깁니다.",
      data: "{ mallCode: \"MALL_B\", payload: {...} }",
      codeLocation: "core/OrderIntakeController.java",
      failure:
        "여기서 몰별 분기를 시작하는 실수가 흔합니다. 입구에서 나뉘면 플러그인 구조를 만들어 놓고도 핵심에 분기가 남습니다.",
      highlight: "api",
    },
    {
      id: "mk2",
      title: "레지스트리에서 플러그인을 찾음",
      actor: "핵심",
      what: "몰 코드로 해당 어댑터를 조회합니다.",
      data: "\"MALL_B\" → BMallAdapter 인스턴스.",
      codeLocation: "core/MallAdapterRegistry.java",
      failure:
        "등록되지 않은 몰 코드가 오면 어떻게 할지 정해야 합니다. 조용히 넘기면 주문이 사라지고, 예외를 던지면 그 몰의 주문이 전부 실패합니다. 보통은 거부하고 기록을 남겨 사람이 알 수 있게 하는 쪽이 안전합니다.",
      highlight: "registry",
    },
    {
      id: "mk3",
      title: "플러그인이 변환과 몰별 판단을 수행",
      actor: "플러그인",
      what: "외부 형식을 우리 주문으로 바꾸고, 수수료를 계산하고, 취소 가능 여부를 알려 줍니다.",
      data: "외부 payload → 우리 Order + 몰별 메타데이터.",
      codeLocation: "plugins/bmall/BMallAdapter.java",
      failure:
        "플러그인이 외부 API를 호출하면 그 지연과 장애가 핵심 흐름을 붙잡습니다. 플러그인은 독립적이지만 같은 프로세스에서 돌면 장애는 전파됩니다 — 타임아웃과 격리가 필요합니다.",
      highlight: "plug-b",
    },
    {
      id: "mk4",
      title: "핵심이 공통 검증과 저장을 수행",
      actor: "핵심",
      what: "몰과 무관한 검증을 하고 저장합니다.",
      data: "Order → DB.",
      codeLocation: "core/OrderService.java",
      failure:
        "플러그인이 돌려준 데이터를 검증 없이 믿으면, 한 플러그인의 버그가 핵심의 데이터를 오염시킵니다. 계약에 '무엇이 보장되는가'를 명시하고 핵심에서 한 번 더 확인하는 편이 안전합니다.",
      highlight: "core",
    },
    {
      id: "mk5",
      title: "상태 전이는 핵심이 관리",
      actor: "핵심",
      what: "주문 상태를 접수 → 확인 → 처리 중으로 옮깁니다.",
      data: "상태 변경 기록.",
      codeLocation: "core/OrderStateMachine.java",
      failure:
        "몰마다 상태 이름이 다르다고 상태 기계를 플러그인으로 빼면, 전체 시스템에서 주문이 어떤 상태를 거치는지 아무도 모르게 됩니다. 상태 모델은 핵심에 남기고, 몰별 이름은 밖으로 나갈 때 번역하는 편이 낫습니다.",
      highlight: "core",
    },
  ],

  directory: {
    tree: [
      { path: "core/", depth: 0, kind: "dir", note: "최소 기능" },
      { path: "order/", depth: 1, kind: "dir" },
      { path: "OrderService.java", depth: 2, kind: "file" },
      { path: "OrderStateMachine.java", depth: 2, kind: "file" },
      { path: "plugin/", depth: 1, kind: "dir" },
      { path: "MallAdapterRegistry.java", depth: 2, kind: "file" },
      { path: "contract/", depth: 0, kind: "dir", note: "핵심과 플러그인의 약속" },
      { path: "MallAdapter.java", depth: 1, kind: "file" },
      { path: "ExternalOrder.java", depth: 1, kind: "file" },
      { path: "plugins/", depth: 0, kind: "dir", note: "독립 모듈들" },
      { path: "amall/", depth: 1, kind: "dir" },
      { path: "AMallAdapter.java", depth: 2, kind: "file" },
      { path: "bmall/", depth: 1, kind: "dir" },
      { path: "BMallAdapter.java", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "contract/가 core/ 밖에 있는 이유",
        detail:
          "계약이 핵심 안에 있으면 플러그인이 핵심 전체에 의존하게 됩니다. 별도 모듈로 빼면 플러그인은 계약만 보면 되고, 핵심의 내부 변경이 플러그인을 깨뜨리지 않습니다. 실무적으로는 계약을 별도 artifact로 배포해 플러그인 개발자가 핵심 소스 없이 작업할 수 있게 만드는 경우도 있습니다.",
      },
      {
        title: "플러그인마다 폴더를 두는 이유",
        detail:
          "한 몰의 모든 것이 한곳에 모입니다. 그 몰의 담당자가 볼 곳이 분명하고, 그 몰을 제거할 때 지울 것도 분명합니다. 그리고 폴더를 보면 지금 몇 개의 몰을 지원하는지 한눈에 보입니다.",
      },
      {
        title: "core/plugin/에 레지스트리가 있는 이유",
        detail:
          "플러그인을 찾는 일 자체는 핵심의 책임입니다. 다만 레지스트리가 구체적인 플러그인 이름을 하드코딩하면 의미가 없으므로, 설정이나 자동 발견으로 채워야 합니다.",
      },
      {
        title: "플러그인이 core/를 참조하지 않는 이유",
        detail:
          "참조하는 순간 플러그인이 핵심에 묶입니다. 핵심을 리팩터링할 때 열두 개 플러그인이 함께 깨지고, 그러면 '핵심을 건드리지 않는다'는 약속의 반대편이 무너집니다.",
      },
    ],
    alternatives:
      "플러그인을 핵심에 연결하는 방법은 여러 가지입니다. Richards는 \"OSGi (open service gateway initiative), messaging, web services, or even direct point-to-point binding (i.e., object instantiation)\"을 들었습니다. 같은 프로세스에서 객체를 생성해 연결하는 가장 단순한 방식부터, 런타임에 모듈을 올렸다 내리는 OSGi, 플러그인을 별도 서비스로 두고 메시지나 웹 서비스로 호출하는 방식까지 폭이 넓습니다. 선택 기준은 '언제 플러그인이 바뀌는가'입니다. 배포 때 결정되면 단순 바인딩으로 충분하고, 시스템을 멈추지 않고 교체해야 하면 더 복잡한 방식이 필요합니다. Java에서는 표준 서비스 로더(`java.util.ServiceLoader`)로 구현체를 자동 발견하는 방법도 있습니다 — 플러그인 jar에 선언 파일을 두면 핵심이 런타임에 찾아냅니다.",
    caveat:
      "폴더를 나눈 것만으로는 아무것도 보장되지 않습니다. 실제로 확인할 것은 네 가지입니다. ① 핵심에 몰 이름이 등장하지 않는가 — `if (mallCode.equals(\"MALL_A\"))`가 핵심에 하나라도 있으면 구조가 이미 샜습니다. ② 플러그인끼리 참조하지 않는가 — 'A몰과 거의 같으니 가져다 쓰자'가 시작점입니다. ③ 플러그인이 핵심 내부를 참조하지 않는가 — 계약만 보아야 합니다. ④ 계약이 특정 플러그인의 사정을 담고 있지 않은가 — 계약에 `isAMall()` 같은 메서드가 생기면 분기가 계약 안으로 숨은 것입니다. 이 넷은 ArchUnit이나 빌드 설정으로 검사할 수 있고, 사람의 주의력에 맡기면 반드시 샙니다.",
  },

  code: {
    intro:
      "두 가지를 봅니다. ① 핵심이 플러그인을 어떻게 모르고도 호출하는가 — 계약과 레지스트리. ② 플러그인이 자기 몰의 특수성을 어떻게 담는가. 예제는 가장 단순한 연결 방식(같은 프로세스, 객체 생성)을 씁니다. Richards가 든 다른 방식들(OSGi, 메시징, 웹 서비스)은 연결 방법만 다를 뿐 계약과 레지스트리의 역할은 같습니다.",

    howToRun:
      "플러그인 구조가 제대로 되었는지는 '새 몰을 추가해 보는 것'으로 확인할 수 있습니다. 가짜 몰 플러그인을 하나 만들어 등록했을 때, 핵심 코드와 기존 플러그인을 한 줄도 고치지 않아도 된다면 구조가 살아 있는 것입니다. 한 줄이라도 고쳐야 한다면 그 지점이 샌 곳입니다.",
    omitted: [
      "플러그인 실패 격리 — 실제로는 타임아웃과 예외 격벽이 필요합니다",
      "플러그인 버전 관리 — 계약이 바뀔 때의 호환 처리",
      "런타임 로딩/언로딩 — OSGi 같은 방식이 필요합니다",
      "인증·트랜잭션 등 운영 관심사",
    ],
    tracks: [
      {
        id: "java",
        label: "Java / Spring",
        stack: "Java 21 · Spring Boot 3.x 이상. 자동 발견 부분은 Spring의 주입과 표준 ServiceLoader 두 방식을 모두 언급합니다.",
        files: [
      {
        path: "contract/MallAdapter.java",
        lang: "java",
        does:
          "핵심과 플러그인 사이의 약속입니다. 핵심이 아는 유일한 타입입니다.",
        connects:
          "핵심이 이 인터페이스에 의존하고, 모든 플러그인이 이것을 구현합니다.",
        principle:
          "계약 설계가 이 패턴의 전부라고 해도 과장이 아닙니다. 두 가지를 보세요. ① `supports(mallCode)`로 플러그인이 스스로 '내가 처리할 수 있다'고 말합니다 — 핵심이 몰 코드와 플러그인의 매핑을 알 필요가 없어집니다. ② `capabilities()`로 몰마다 다른 지원 범위를 표현합니다. 이것이 없으면 핵심에 `if (mall == \"B\") 부분취소 불가`가 생깁니다. 즉 계약은 '무엇을 하는가'뿐 아니라 '무엇을 할 수 있는가'도 표현해야 합니다. 다만 여기에 함정이 있습니다 — capabilities를 늘리다 보면 결국 플래그 모음이 되고, 핵심이 그 플래그로 분기하게 됩니다. 분기가 사라진 게 아니라 옮겨 간 것입니다. 그래서 가능하면 능력을 묻는 대신 플러그인이 직접 처리하게 넘기는 쪽이 낫습니다.",
        production:
          "계약이 바뀌면 모든 플러그인이 깨집니다. 메서드를 추가할 때는 기본 구현(default method)을 주어 기존 플러그인이 계속 동작하게 하고, 제거할 때는 유예 기간을 두어야 합니다. 플러그인이 많아질수록 계약 변경 비용이 커지므로, 처음에 좁게 시작하는 편이 안전합니다.",
        highlightLines: [11, 12, 24, 25, 26],
        highlightNote:
          "플러그인이 스스로 처리 가능 여부를 답하는 계약입니다. 핵심에 몰별 분기가 생기지 않게 합니다.",
        code: `package com.example.oms.contract;

import java.util.Set;

/**
 * 핵심과 플러그인의 약속.
 * 핵심은 이 타입만 알고, 구체적인 몰을 모른다.
 */
public interface MallAdapter {
    /**
     * 플러그인이 스스로 "내가 처리할 수 있다"고 답한다.
     * 핵심이 몰 코드 ↔ 플러그인 매핑을 들고 있지 않아도 된다.
     */
    boolean supports(String mallCode);

    /** 외부 형식 → 우리 주문. 몰별 변환의 전부가 여기 있다. */
    ParsedOrder parse(ExternalOrder raw);

    /** 수수료 계산 규칙도 몰마다 다르다. */
    Money calculateFee(ParsedOrder order);

    /**
     * 몰마다 지원 범위가 다르다는 사실을 계약으로 표현한다.
     * 이것이 없으면 핵심에 if (mall == "B") 가 생긴다.
     * 다만 능력 플래그를 늘릴수록 분기가 계약 안으로 옮겨 올 뿐이므로,
     * 가능하면 "할 수 있는지 묻기"보다 "플러그인이 직접 하기"로 설계한다.
     */
    Set<Capability> capabilities();

    enum Capability { PARTIAL_CANCEL, ORDER_MODIFY, SPLIT_SHIPMENT }
}`,
      },
      {
        path: "core/plugin/MallAdapterRegistry.java + core/order/OrderService.java",
        lang: "java",
        does:
          "레지스트리가 플러그인을 모으고, 핵심 서비스가 그것을 통해 주문을 처리합니다.",
        connects:
          "레지스트리는 contract의 MallAdapter 목록만 받습니다. 어떤 구현이 들어오는지 모릅니다.",
        principle:
          "생성자가 `List<MallAdapter>`를 받는 부분이 핵심입니다. 프레임워크가 구현체들을 모아 넣어 주므로, 핵심 코드 어디에도 `AMallAdapter`라는 이름이 없습니다. 그래서 C몰 플러그인을 추가해도 이 파일은 바뀌지 않습니다. OrderService를 보면 몰 이름이 한 번도 등장하지 않고, 주문 처리의 본질적인 흐름만 읽힙니다 — 이것이 '핵심에는 최소 기능만'의 실제 모습입니다. 반대로 말하면, 이 파일에 몰 이름이 하나라도 생기면 구조가 샌 것이고, 그 순간부터 새 몰마다 이 파일을 고치게 됩니다.",
        production:
          "플러그인의 예외가 핵심을 멈추지 않게 격리해야 합니다. 한 몰 플러그인의 버그로 전체 주문 처리가 중단되면 플러그인으로 나눈 의미가 줄어듭니다. 그리고 플러그인 호출에 타임아웃을 두어야 합니다 — 외부 API를 부르는 플러그인이 있으면 특히 그렇습니다.",
        highlightLines: [15, 16, 17, 38, 39, 40],
        highlightNote:
          "핵심이 플러그인 목록을 주입받을 뿐, 어떤 플러그인이 들어오는지 모르는 부분입니다.",
        code: `package com.example.oms.core.plugin;

import com.example.oms.contract.MallAdapter;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class MallAdapterRegistry {
    private final List<MallAdapter> adapters;

    /**
     * 프레임워크가 MallAdapter 구현체를 전부 모아 넣어 준다.
     * 이 클래스에 구체적인 플러그인 이름이 없다는 점이 핵심이다.
     * (Spring 대신 java.util.ServiceLoader 로도 같은 일을 할 수 있다)
     */
    public MallAdapterRegistry(List<MallAdapter> adapters) {
        this.adapters = adapters;
    }

    public MallAdapter resolve(String mallCode) {
        return adapters.stream()
                .filter(a -> a.supports(mallCode))
                .findFirst()
                .orElseThrow(() -> new UnsupportedMallException(mallCode));
    }
}

// ── core/order/OrderService.java ──────────────────────────

package com.example.oms.core.order;

import com.example.oms.contract.*;
import com.example.oms.core.plugin.MallAdapterRegistry;
import org.springframework.stereotype.Service;

@Service
public class OrderService {
    private final MallAdapterRegistry registry;
    private final OrderRepository orders;
    private final OrderStateMachine stateMachine;

    public OrderService(MallAdapterRegistry registry,
                        OrderRepository orders,
                        OrderStateMachine stateMachine) {
        this.registry = registry;
        this.orders = orders;
        this.stateMachine = stateMachine;
    }

    public OrderId receive(String mallCode, ExternalOrder raw) {
        // 몰별 처리는 플러그인에 맡긴다.
        MallAdapter adapter = registry.resolve(mallCode);
        ParsedOrder parsed = adapter.parse(raw);
        Money fee = adapter.calculateFee(parsed);

        // 여기부터는 어느 몰이든 똑같다.
        // 이 메서드 전체에 몰 이름이 한 번도 나오지 않는다는 점을 보라.
        validateCommonRules(parsed);
        Order order = Order.create(parsed, fee);
        orders.save(order);
        stateMachine.transition(order, OrderState.RECEIVED);

        return order.id();
    }

    private void validateCommonRules(ParsedOrder parsed) {
        if (parsed.lines().isEmpty()) {
            throw new InvalidOrderException("주문 항목이 비어 있습니다");
        }
        // 몰과 무관한 공통 검증만 여기 둔다.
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
        path: "plugins/bmall/index.js",
        lang: "javascript",
        does:
          "B몰 플러그인입니다. 그 몰의 모든 특수성이 이 파일에 모여 있습니다.",
        connects:
          "계약이 정한 모양(supports, parse, calculateFee, capabilities)을 그대로 돌려줍니다. 핵심이나 다른 플러그인을 import하지 않습니다.",
        principle:
          "import 구문을 보세요. 핵심 모듈도, 다른 플러그인도 없습니다. 이 파일은 B몰의 데이터 형식과 규칙만 압니다. 그래서 B몰 담당자가 다른 몰을 깨뜨릴 걱정 없이 작업할 수 있고, B몰과의 계약이 끝나면 이 폴더를 지우는 것으로 끝납니다. capabilities에서 PARTIAL_CANCEL을 빼 둔 부분도 중요합니다 — '이 몰은 부분 취소가 안 된다'는 사실을 핵심이 아니라 플러그인이 압니다.",
        production:
          "수수료율 같은 값이 코드에 박혀 있습니다. 실제로는 설정이나 DB에서 읽어야 하고, 변경 이력도 남겨야 합니다. 그리고 외부 API를 호출하는 플러그인이라면 타임아웃과 재시도가 필요합니다.",
        highlightLines: [3, 4, 5, 30, 31],
        highlightNote:
          "플러그인이 핵심도 다른 플러그인도 참조하지 않고 자기 몰의 규칙만 아는 부분입니다.",
        code: `'use strict';

// import가 없다는 점에 주목.
// 핵심도, 다른 플러그인도 참조하지 않는다.
// 이 파일은 B몰의 형식과 규칙만 안다.

function createBMallAdapter() {
  function supports(mallCode) {
    return mallCode === 'MALL_B';
  }

  function parse(raw) {
    // B몰은 주문 번호를 'ord_no', 상품을 'goods' 라고 부른다.
    return {
      externalOrderId: raw.ord_no,
      customerName: raw.buyer_nm,
      lines: raw.goods.map((g) => ({
        productCode: g.goods_cd,
        quantity: Number(g.qty),
        unitPrice: Number(g.price),
      })),
      // B몰은 주문 시각을 몰 서버 기준으로 준다.
      placedAt: new Date(raw.ord_dt + 'Z'),
    };
  }

  function calculateFee(order) {
    // B몰 수수료: 상품 금액의 8% + 건당 500원
    const goodsAmount = order.lines.reduce(
      (sum, l) => sum + l.quantity * l.unitPrice, 0);
    return Math.floor(goodsAmount * 0.08) + 500;
  }

  function capabilities() {
    // B몰은 부분 취소를 지원하지 않는다.
    // 이 사실을 핵심이 아니라 플러그인이 안다.
    return ['ORDER_MODIFY'];
  }

  return { supports, parse, calculateFee, capabilities };
}

module.exports = { createBMallAdapter };`,
      },
      {
        path: "core/registry.js + core/orderService.js",
        lang: "javascript",
        does:
          "레지스트리가 플러그인 목록을 받고, 핵심이 그것을 통해 주문을 처리합니다.",
        connects:
          "app.js에서 플러그인들을 모아 레지스트리에 넣습니다. 핵심은 목록이 어떻게 채워지는지 모릅니다.",
        principle:
          "핵심이 플러그인을 '배열로 받는다'는 것이 전부입니다. 배열을 누가 어떻게 채우는지는 핵심의 관심사가 아니고, 그래서 플러그인을 추가해도 이 파일들은 바뀌지 않습니다. receive 함수에 몰 이름이 하나도 없다는 점을 확인하세요 — 이것이 구조가 살아 있다는 가장 단순한 증거입니다. 그리고 미지원 몰 코드를 조용히 넘기지 않고 예외로 알린다는 점도 의도적입니다. 주문이 소리 없이 사라지는 것보다 실패가 보이는 편이 낫습니다.",
        production:
          "플러그인 호출을 try/catch로 감싸고 타임아웃을 두어야 합니다. 한 플러그인의 예외가 전체 주문 처리를 멈추면 나눈 의미가 줄어듭니다.",
        highlightLines: [6, 7, 8, 28, 29],
        highlightNote:
          "핵심 코드에 몰 이름이 하나도 등장하지 않는다는 점입니다.",
        code: `'use strict';

// ── core/registry.js ──────────────────────────────────────

function createRegistry(adapters) {
  // 어떤 플러그인이 들어오는지 모른다.
  // 배열을 누가 채우는지도 핵심의 관심사가 아니다.
  function resolve(mallCode) {
    const found = adapters.find((a) => a.supports(mallCode));
    if (!found) {
      // 조용히 넘기면 주문이 사라진다. 실패를 드러낸다.
      throw Object.assign(new Error('UNSUPPORTED_MALL'), { mallCode });
    }
    return found;
  }
  return { resolve };
}

// ── core/orderService.js ──────────────────────────────────

function createOrderService({ registry, orderRepository, stateMachine }) {
  async function receive(mallCode, raw) {
    const adapter = registry.resolve(mallCode);
    const parsed = adapter.parse(raw);
    const fee = adapter.calculateFee(parsed);

    // 여기부터 어느 몰이든 똑같다.
    // 이 함수에 몰 이름이 하나도 없다는 것이
    // 구조가 살아 있다는 가장 단순한 증거다.
    if (parsed.lines.length === 0) {
      throw new Error('EMPTY_ORDER');
    }

    const order = {
      externalOrderId: parsed.externalOrderId,
      mallCode,
      lines: parsed.lines,
      fee,
      state: 'RECEIVED',
    };
    const saved = await orderRepository.save(order);
    await stateMachine.transition(saved, 'RECEIVED');
    return saved.id;
  }

  return { receive };
}

// ── app.js ────────────────────────────────────────────────

const { createAMallAdapter } = require('./plugins/amall');
const { createBMallAdapter } = require('./plugins/bmall');

// 새 몰을 추가할 때 바뀌는 곳은 이 목록 하나뿐이다.
// 핵심 코드와 기존 플러그인은 한 줄도 바뀌지 않는다.
const registry = createRegistry([
  createAMallAdapter(),
  createBMallAdapter(),
]);

module.exports = { createRegistry, createOrderService };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "new-mall",
      trigger:
        "C몰과 계약했습니다. 데이터 형식이 다르고 수수료 체계도 다릅니다.",
      before:
        "핵심은 계약만 알고, A·B몰 플러그인이 등록되어 있습니다.",
      impactPoint: "플러그인 추가와 등록 한 줄.",
      touched: [
        {
          path: "plugins/cmall/index.js (신규)",
          why: "C몰의 변환·수수료·지원 범위를 구현합니다.",
        },
        {
          path: "app.js의 플러그인 목록",
          why: "새 어댑터를 등록합니다. Spring이나 ServiceLoader로 자동 발견한다면 이것도 불필요합니다.",
        },
      ],
      untouched: [
        {
          path: "core/ 전체",
          why: "핵심은 계약만 알고 C몰을 모릅니다.",
        },
        {
          path: "plugins/amall/, plugins/bmall/",
          why: "플러그인끼리는 서로를 모릅니다.",
        },
        {
          path: "contract/MallAdapter",
          why: "C몰이 기존 계약 안에서 표현 가능하다면 바뀌지 않습니다.",
        },
      ],
      caveat:
        "계약 안에서 표현되지 않는 요구가 오면 이야기가 달라집니다. 예를 들어 C몰이 '주문 접수 후 10분 내 몰 서버에 확인 응답을 보내야 한다'고 요구하면, 기존 계약에 그런 개념이 없습니다. 그러면 계약에 메서드를 추가해야 하고, 그 순간 모든 플러그인이 영향을 받습니다. 기본 구현을 주어 완화할 수 있지만 계약이 넓어진 것은 사실이고, 이런 일이 반복되면 계약이 모든 몰의 요구를 합친 거대한 인터페이스가 됩니다. 그리고 '핵심은 안 바뀐다'는 약속도 절대적이지 않습니다 — C몰 때문에 주문 상태에 새 단계가 필요하면 상태 기계는 핵심에 있으므로 핵심이 바뀝니다. 이 패턴이 줄여 주는 것은 '예상한 종류의 변동'이고, 예상 밖의 변동에는 똑같이 비용이 듭니다.",
      condition:
        "새 요구가 기존 계약 안에서 표현될 것. 계약을 얼마나 잘 설계했는지가 이 조건을 결정합니다.",
      versus:
        "분기가 흩어진 구조였다면 주문 처리, 수수료 계산, 취소 처리 등 여러 곳을 고쳐야 하고 기존 몰의 회귀를 전부 확인해야 합니다. 플러그인 구조에서는 추가된 코드가 기존 코드를 건드리지 않으므로 확인 범위가 새 플러그인으로 좁혀집니다.",
    },
    {
      id: "shared-logic",
      trigger:
        "A몰과 C몰의 수수료 계산이 거의 같습니다. 코드가 중복됩니다.",
      before:
        "두 플러그인이 각자 비슷한 계산 코드를 갖고 있습니다.",
      impactPoint: "중복을 어떻게 다룰지 결정해야 합니다.",
      touched: [
        {
          path: "contract/support/FeeCalculators.java (선택)",
          why: "공통 계산을 공유 유틸로 뺄 수 있습니다.",
        },
      ],
      untouched: [
        {
          path: "core/",
          why: "핵심과 무관한 문제입니다.",
        },
      ],
      caveat:
        "여기가 이 패턴에서 가장 판단이 어려운 지점입니다. 가장 나쁜 답은 C몰 플러그인이 A몰 플러그인을 import하는 것입니다 — 플러그인의 독립성이 깨지고, A몰 규칙이 바뀔 때 C몰이 조용히 함께 바뀝니다. 그다음으로 위험한 것은 공유 유틸을 만드는 것인데, 겉보기엔 깔끔하지만 두 몰의 규칙이 나중에 갈라질 때 유틸에 조건 분기가 생기고 결국 원래 문제로 돌아갑니다. 실무적으로는 '중복을 일단 허용한다'가 자주 더 나은 답입니다. 플러그인 구조의 목적은 코드 재사용이 아니라 변경의 격리이고, 그 둘은 자주 충돌합니다. 공유로 빼는 것이 정당한 경우는 그 로직이 특정 몰의 규칙이 아니라 '도메인 공통의 계산'일 때입니다 — 예를 들어 부가세 계산은 몰과 무관한 규칙이므로 공유해도 됩니다.",
      condition:
        "공유하려는 것이 몰별 정책이 아니라 도메인 공통 규칙일 것.",
      versus:
        "일반적인 코드베이스라면 중복 제거가 거의 항상 옳습니다. 플러그인 구조에서는 그 기본값이 흔들립니다 — 독립성이 더 비싼 가치이기 때문입니다.",
    },
  ],

  pros: [
    {
      claim: "기능을 추가할 때 기존 코드를 건드리지 않습니다",
      because:
        "핵심이 계약에만 의존하므로 새 플러그인은 추가될 뿐입니다. 기존 코드를 고치지 않으면 기존 동작이 깨질 가능성 자체가 줄고, 회귀 테스트 범위도 새 플러그인으로 좁혀집니다.",
      unless:
        "새 요구가 계약 밖이면 계약이 바뀌고, 그러면 모든 플러그인이 영향을 받습니다.",
    },
    {
      claim: "변동이 격리되어 책임 범위가 분명해집니다",
      because:
        "한 몰의 모든 특수성이 한 폴더에 모입니다. 그 몰 담당자가 볼 곳이 분명하고, 다른 몰을 깨뜨릴 걱정 없이 작업할 수 있습니다. 계약이 끝나면 폴더를 지우는 것으로 정리됩니다.",
      unless:
        "플러그인끼리 참조하기 시작하면 격리가 무너집니다. 그리고 이것은 코드 리뷰만으로는 잘 안 막힙니다.",
    },
    {
      claim: "핵심이 단순하게 유지됩니다",
      because:
        "핵심은 최소 기능만 담으므로, 몰이 열두 개가 되어도 주문 처리의 본질적인 흐름은 그대로입니다. 새로 온 사람이 '이 시스템이 하는 일'을 읽어 낼 수 있습니다.",
      unless:
        "특수 사례가 조금씩 핵심으로 새면 이 이점이 가장 먼저 사라집니다. 그래서 '핵심에 몰 이름이 없는가'를 자동으로 검사하는 것이 가치가 큽니다.",
    },
    {
      claim: "플러그인 단위로 테스트할 수 있습니다",
      because:
        "플러그인이 계약만 의존하므로 핵심 없이 테스트할 수 있습니다. 몰별 변환 로직처럼 경우의 수가 많은 코드를 빠르게 검증할 수 있습니다.",
      unless:
        "핵심과 플러그인이 함께 동작할 때의 문제는 여전히 통합 테스트로만 잡힙니다.",
    },
  ],

  cons: [
    {
      claim: "계약 설계가 어렵고, 틀리면 비용이 큽니다",
      because:
        "계약이 좁으면 플러그인이 필요한 일을 못 하고, 넓으면 자주 바뀌어 모든 플러그인이 함께 깨집니다. 그리고 어떤 변동이 올지 미리 알 수 없으므로 처음부터 맞히기 어렵습니다. 플러그인이 많아질수록 계약을 고치는 비용이 커져서, 잘못된 계약을 안고 가게 되는 일이 생깁니다.",
      unless:
        "변동의 종류가 이미 분명하다면(몰 연동처럼 패턴이 반복되는 경우) 계약을 맞히기 쉽습니다.",
    },
    {
      claim: "전체 동작을 파악하기 어려워집니다",
      because:
        "코드를 따라가다 인터페이스에서 끊깁니다. 실제로 어떤 구현이 호출되는지는 설정이나 런타임 상태를 봐야 알 수 있고, 플러그인이 열두 개면 '지금 이 주문에 무엇이 적용되었는가'를 추적하는 비용이 듭니다.",
      unless:
        "레지스트리를 한곳에 두고 어떤 플러그인이 등록되어 있는지 드러내면 완화됩니다. 로그에 사용된 플러그인을 남기는 것도 도움이 됩니다.",
    },
    {
      claim: "플러그인이 격리되었다고 장애까지 격리되지는 않습니다",
      because:
        "같은 프로세스에서 돌면 한 플러그인의 무한 루프나 메모리 누수가 전체를 멈춥니다. 플러그인이 외부 API를 호출한다면 그 지연이 핵심 흐름을 붙잡습니다.",
      unless:
        "타임아웃과 예외 격벽을 두면 완화됩니다. 더 강한 격리가 필요하면 플러그인을 별도 프로세스나 서비스로 두는 방법도 있지만, 그러면 분산 시스템의 비용이 따라옵니다.",
    },
    {
      claim: "작은 시스템에서는 구조 비용이 효용보다 큽니다",
      because:
        "몰이 둘뿐이라면 계약, 레지스트리, 플러그인 폴더를 만드는 비용이 그냥 분기를 쓰는 비용보다 큽니다. 그리고 변동의 패턴이 아직 안 보이는 단계에서 만든 계약은 대체로 틀립니다.",
      unless:
        "늘어날 것이 확실하다면 일찍 시작하는 편이 낫습니다. 셋째가 붙는 시점이 흔한 분기점입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "같은 종류의 변동이 계속 늘어나는 경우",
        why: "쇼핑몰 연동, 결제 수단, 배송사, 지역별 세금 규칙처럼 '종류는 같은데 내용이 다른 것'이 계속 추가될 때 가장 잘 맞습니다. 변동의 패턴이 분명해서 계약을 맞히기 쉽습니다.",
      },
      {
        case: "고객사마다 다른 규칙을 지원해야 하는 제품",
        why: "Richards는 이 패턴을 제품 기반 애플리케이션에 자연스러운 선택으로 설명합니다. 기본 제품은 그대로 두고 고객별 확장을 얹는 구조가 됩니다.",
      },
      {
        case: "외부 개발자나 다른 팀이 기능을 추가해야 하는 경우",
        why: "계약만 공개하면 핵심 소스 없이도 확장할 수 있습니다. IDE나 빌드 도구의 플러그인 생태계가 이 구조로 되어 있는 이유입니다.",
      },
      {
        case: "일부 기능만 선택적으로 켜고 싶은 경우",
        why: "플러그인을 넣고 빼는 것으로 기능 구성이 결정됩니다. 고객마다 다른 기능 조합을 제공하기 쉽습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "변동이 아직 한두 가지뿐인 경우",
        why: "패턴이 보이지 않는 상태에서 만든 계약은 대체로 틀립니다. 분기 두 개를 그냥 두고, 셋째가 왔을 때 공통점을 보고 추출하는 편이 낫습니다.",
      },
      {
        case: "변동의 종류가 서로 다른 경우",
        why: "하나의 계약으로 묶이지 않는 변동들을 억지로 플러그인으로 만들면, 계약이 거대해지고 결국 플래그 분기로 돌아갑니다.",
      },
      {
        case: "모든 확장이 핵심 데이터를 자유롭게 바꿔야 하는 경우",
        why: "플러그인이 핵심의 내부 상태를 마음대로 건드려야 한다면 격리가 성립하지 않습니다. 그런 경우 계약이 사실상 '전부 공개'가 되어 의미가 없습니다.",
      },
      {
        case: "성능이 매우 중요한 좁은 경로",
        why: "간접 호출과 동적 조회가 비용을 더합니다. 대부분의 업무 시스템에서는 무시할 만하지만, 그렇지 않은 영역도 있습니다.",
      },
    ],
    teamNeeds:
      "① 계약을 설계하고 변경을 관리할 사람 — 이 패턴의 성패가 여기 달려 있습니다. ② 경계를 자동으로 검사하는 장치 — 핵심에 몰 이름이 없는지, 플러그인끼리 참조하지 않는지를 ArchUnit이나 의존성 검사 도구로 막아야 합니다. ③ 플러그인 추가 절차에 대한 합의 — 새 플러그인이 어떤 테스트를 통과해야 하는지. ④ '중복을 언제 허용할 것인가'에 대한 팀의 공통 이해 — 이 패턴에서는 중복 제거가 항상 옳지 않습니다.",
    smallProjectCost:
      "작은 프로젝트에서는 대부분 이릅니다. 다만 비용이 거의 없는 준비는 해 둘 만합니다 — 몰별 분기를 한 클래스에 모아 두는 것. 나중에 그 클래스를 인터페이스로 바꾸면 플러그인 구조로 넘어가기 쉽고, 지금 당장은 파일 하나일 뿐입니다. 반대로 분기가 여러 파일에 흩어진 뒤에는 전환 비용이 훨씬 큽니다.",
  },

  misconceptions: [
    {
      claim: "운영체제의 마이크로커널과 같은 것이다.",
      verdict: "아니요",
      explanation:
        "이름이 같고 발상이 닮았지만 다른 이야기입니다. OS의 마이크로커널은 커널이 제공하는 기능을 최소한으로 줄이고 나머지(파일 시스템, 드라이버 등)를 커널 바깥으로 옮기는 커널 설계 방식입니다. 여기서 다루는 것은 애플리케이션을 핵심과 플러그인으로 나누는 구성 방식이고, 분리의 목적도 '기능 추가를 쉽게 하는 것'이지 '커널의 신뢰성과 격리'가 아닙니다. Richards가 이 패턴을 플러그인 아키텍처라고도 부른다고 적은 만큼, 애플리케이션을 이야기할 때는 그쪽 이름을 쓰는 편이 오해가 적습니다.",
    },
    {
      claim: "플러그인 구조로 만들면 핵심은 절대 안 바뀐다.",
      verdict: "아니요",
      explanation:
        "핵심이 바뀌지 않는 것은 '예상한 종류의 변동'에 대해서입니다. 새 몰을 붙이는 일은 계약 안에서 해결되지만, 주문 상태에 새 단계가 필요해지면 상태 기계는 핵심에 있으므로 핵심이 바뀝니다. 계약 자체가 바뀌어야 하는 요구가 오면 모든 플러그인이 함께 영향을 받습니다. 이 패턴이 주는 것은 '변동의 한 축을 핵심 밖으로 빼는 것'이지 모든 변동으로부터의 면역이 아닙니다.",
    },
    {
      claim: "인터페이스와 구현체로 나누면 플러그인 아키텍처다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "인터페이스 분리는 수단일 뿐입니다. 이 패턴이 성립하려면 네 가지가 함께 있어야 합니다. ① 핵심이 최소 기능만 담을 것 — 특수 사례가 핵심에 남아 있으면 인터페이스가 있어도 소용없습니다. ② 플러그인이 \"stand-alone, independent components\"일 것 — 서로 참조하면 독립이 아닙니다. ③ 핵심이 구체적인 구현을 알지 못할 것 — 레지스트리가 하드코딩된 목록이면 추가할 때마다 핵심이 바뀝니다. ④ 플러그인이 핵심 내부를 참조하지 않을 것. 실무에서 가장 자주 깨지는 것은 ①과 ②입니다.",
    },
    {
      claim: "플러그인끼리 코드를 공유하면 안 된다.",
      verdict: "조건부",
      explanation:
        "공유하는 것이 '무엇인가'에 달렸습니다. 한 플러그인이 다른 플러그인을 직접 참조하는 것은 거의 항상 문제입니다 — A몰 규칙이 바뀔 때 C몰이 조용히 함께 바뀝니다. 반면 몰과 무관한 도메인 공통 계산(부가세 계산, 날짜 변환)은 공유 모듈로 두어도 됩니다. 판단 기준은 '그 로직이 특정 몰의 정책인가, 도메인 전체의 규칙인가'입니다. 애매하면 중복을 허용하는 쪽이 낫습니다 — 이 패턴의 목적은 코드 재사용이 아니라 변경의 격리이고, 둘은 자주 충돌합니다.",
    },
  ],

  related: [
    {
      slug: "hexagonal",
      relation:
        "둘 다 인터페이스로 바깥을 갈아 끼우지만 목적이 다릅니다. 헥사고날은 기술 세부(DB, 외부 API)를 교체하기 위해, 마이크로커널은 업무 기능을 늘리기 위해 씁니다.",
    },
    {
      slug: "modular",
      relation:
        "플러그인 경계를 빌드로 강제하는 수단이 필요합니다. 모듈 아키텍처의 기법이 그대로 쓰입니다.",
    },
    {
      slug: "layered",
      relation:
        "핵심 시스템 내부는 대개 레이어드로 구성합니다. 두 구조는 서로 다른 층위의 결정입니다.",
    },
    {
      slug: "monolith",
      relation:
        "플러그인을 같은 프로세스에 두면 배포 단위는 하나입니다. 플러그인 구조는 분산과 무관한 선택입니다.",
    },
  ],

  takeaways: [
    "두 종류의 구성 요소로 나눕니다 — 최소 기능만 담은 핵심 시스템과, 특화된 처리를 담은 독립적인 플러그인 모듈.",
    "핵심은 계약에만 의존하고 구체적인 플러그인을 모릅니다. 그래서 플러그인을 추가해도 핵심이 바뀌지 않습니다.",
    "플러그인끼리도 서로를 몰라야 합니다. 'A몰과 비슷하니 가져다 쓰자'가 이 구조가 무너지는 가장 흔한 시작점입니다.",
    "계약 설계가 이 패턴의 전부입니다. 좁으면 플러그인이 일을 못 하고, 넓으면 계약 변경이 모든 플러그인을 깨뜨립니다.",
    "운영체제의 마이크로커널과는 이름만 같습니다. 애플리케이션 이야기를 할 때는 '플러그인 아키텍처'라고 부르는 편이 오해가 적습니다.",
  ],

  quiz: [
    {
      question:
        "플러그인 구조를 도입했는데도 새 쇼핑몰을 붙일 때마다 핵심 코드를 고치고 있습니다. 가장 먼저 확인할 것은?",
      options: [
        "플러그인 수가 너무 많은지",
        "핵심 코드에 몰 코드나 몰 이름이 등장하는지, 그리고 레지스트리가 구체적인 플러그인을 하드코딩하고 있는지",
        "플러그인을 별도 프로세스로 분리했는지",
        "계약 인터페이스의 메서드 수가 충분한지",
      ],
      answerIndex: 1,
      explanation:
        "핵심에 `if (mallCode.equals(\"MALL_A\"))`가 하나라도 있으면 구조가 이미 샌 것입니다. 그리고 레지스트리가 플러그인 클래스를 직접 생성하면, 추가할 때마다 그 파일을 고쳐야 하므로 '핵심을 건드리지 않는다'는 약속이 성립하지 않습니다. 가장 단순한 자가 진단은 '가짜 몰 플러그인을 하나 만들어 등록했을 때 핵심과 기존 플러그인을 한 줄도 고치지 않아도 되는가'입니다. 이런 규칙은 사람의 주의력에 맡기면 반드시 새므로 ArchUnit이나 의존성 검사로 자동화하는 것이 좋습니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "A몰 플러그인과 C몰 플러그인의 수수료 계산 코드가 거의 같습니다. 가장 피해야 할 선택은?",
      options: [
        "중복을 그대로 두고 각자 유지한다.",
        "C몰 플러그인에서 A몰 플러그인의 함수를 import해서 쓴다.",
        "몰과 무관한 부분만 공통 유틸로 빼고 나머지는 각자 둔다.",
        "두 몰의 규칙이 실제로 같은 정책인지 먼저 확인한다.",
      ],
      answerIndex: 1,
      explanation:
        "플러그인이 다른 플러그인을 참조하는 순간 \"stand-alone, independent components\"라는 전제가 깨집니다. A몰 수수료 정책이 바뀌어 그 함수를 고치면 C몰이 조용히 함께 바뀌고, 그 연결은 코드를 열어 보기 전에는 보이지 않습니다. 중복을 그대로 두는 것(첫 번째)은 일반적인 코드베이스라면 나쁜 선택이지만 플러그인 구조에서는 자주 더 나은 답입니다 — 이 패턴의 목적은 코드 재사용이 아니라 변경의 격리이고, 두 몰의 규칙은 언제든 갈라질 수 있기 때문입니다. 공유가 정당한 경우는 그것이 특정 몰의 정책이 아니라 도메인 공통 규칙(부가세 계산 등)일 때입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
    {
      question:
        "계약 인터페이스에 `boolean isAMall()`, `boolean isBMall()` 같은 메서드가 늘어나고 있습니다. 무엇이 일어나고 있는 것입니까?",
      options: [
        "계약이 풍부해지고 있으므로 좋은 신호다.",
        "몰별 분기가 사라진 것이 아니라 계약 안으로 숨어든 것이다. 핵심이 그 결과로 분기하게 되므로 원래 문제로 돌아간다.",
        "플러그인 수가 부족하다는 신호다.",
        "레지스트리를 제거해야 한다는 신호다.",
      ],
      answerIndex: 1,
      explanation:
        "계약이 특정 플러그인의 정체를 묻기 시작하면, 핵심이 그 답으로 분기하게 됩니다. 분기가 없어진 게 아니라 위치만 옮긴 것이고, 몰이 늘 때마다 계약과 핵심이 함께 바뀝니다. 능력(capability)을 표현하는 것 자체는 필요하지만 — 'B몰은 부분 취소를 지원하지 않는다' 같은 — 그것도 플래그가 늘어나면 같은 함정에 빠집니다. 가능하면 '할 수 있는지 묻고 핵심이 분기하기'보다 '플러그인이 직접 처리하게 넘기기'로 설계하는 편이 낫습니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
  ],

  sources: [
    {
      title: "Software Architecture Patterns — Microkernel Architecture",
      author: "Mark Richards · O'Reilly Media · 2015",
      url: "https://www.oreilly.com/content/software-architecture-patterns/",
      helpsWith:
        "이 페이지의 구조 설명이 근거로 삼은 자료입니다. 이 패턴이 플러그인 아키텍처라고도 불린다는 점, 구성 요소가 \"a core system and plug-in modules\" 두 종류라는 점, 핵심 시스템은 시스템을 동작하게 만드는 데 필요한 최소 기능을 담는다는 점, 플러그인 모듈은 \"stand-alone, independent components\"로서 특화된 처리와 추가 기능을 담는다는 점, 레지스트리가 각 플러그인의 정보를 담는다는 점, 그리고 연결 방식으로 \"OSGi (open service gateway initiative), messaging, web services, or even direct point-to-point binding (i.e., object instantiation)\"이 가능하다는 점을 참조했습니다. 제품 기반 애플리케이션에 자연스러운 패턴이라는 서술도 이 자료의 설명입니다.",
      checkedOn: "2026-12-08",
      kind: "서적 공개 자료",
    },
    {
      title: "Microkernel (위키백과)",
      author: "Wikipedia 기여자",
      url: "https://en.wikipedia.org/wiki/Microkernel",
      helpsWith:
        "운영체제 분야의 마이크로커널과 이 애플리케이션 패턴을 구분하는 데 썼습니다. OS의 마이크로커널은 운영체제를 구현하는 데 필요한 메커니즘을 제공하는 최소한의 소프트웨어를 가리키며, 이 페이지에서 다루는 애플리케이션 구성 방식과는 적용 대상이 다릅니다. 이 페이지는 두 개념이 이름을 공유한다는 사실과 적용 대상이 다르다는 점만 서술하고, 그 이상으로 OS 커널 설계를 설명하지 않습니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
    {
      title: "Creating Extensible Applications (Java Tutorials)",
      author: "Oracle",
      url: "https://docs.oracle.com/javase/tutorial/ext/basics/spi.html",
      helpsWith:
        "Java 표준의 서비스 제공자 메커니즘(`java.util.ServiceLoader`)을 플러그인 자동 발견의 예로 언급하는 데 썼습니다. 서비스를 인터페이스로 정의하고 구현을 별도 jar로 제공하면 런타임에 찾아내는 구조가, 이 패턴의 레지스트리를 표준 방식으로 구현한 예에 해당합니다.",
      checkedOn: "2026-12-08",
      kind: "공식 문서",
    },
    {
      title: "Eclipse 플러그인 구조에 대한 자료",
      author: "— (부분 확인 항목)",
      url: "https://www.oreilly.com/content/software-architecture-patterns/",
      helpsWith:
        "확인 범위에 대한 단서입니다. 이 패턴의 대표적인 사례로 IDE(특히 Eclipse)가 자주 인용되고, Richards의 자료도 그 예를 듭니다. 다만 이번 조사에서 Eclipse 플러그인 구조를 다룬 별도 기술 문서는 뒷부분(마이크로커널 패턴과의 비교, 구체적 구현 예)을 원문 그대로 확인하지 못했습니다. 그래서 이 페이지는 Eclipse의 구체적인 내부 구조나 OSGi 구현 세부를 서술하지 않았고, 'IDE가 이 패턴의 사례로 자주 언급된다'는 수준에서 멈췄습니다. 또한 '나중에 플러그인 구조로 바꾸기 어렵다' 같은 흔히 떠도는 주장은 이번에 확인한 어떤 자료에도 없었으므로 이 페이지에 쓰지 않았습니다.",
      checkedOn: "2026-12-08",
      kind: "기술 블로그",
    },
  ],
};
