import type { Architecture } from "../types";

export const serviceDi: Architecture = {
  slug: "service-di",
  title: "서비스 계층과 의존성 주입",
  englishTitle: "Service Layer · Dependency Injection",
  domain: "frontend",
  category: "code-organization",
  difficulty: "core",
  concern: "code-structure",
  readingMinutes: 17,

  oneLiner:
    "화면 코드가 필요한 것을 직접 만들지 않고 밖에서 받아 쓰게 해서, 무엇을 받을지는 바깥에서 정하도록 하는 방식입니다.",
  solves:
    "컴포넌트 안에서 fetch 주소와 저장소 접근과 업무 규칙을 직접 다루느라, 그 컴포넌트를 테스트하거나 다른 구현으로 바꾸려면 화면 전체를 띄워야 하는 상황을 해결합니다.",
  coreIdea:
    "쓰는 쪽과 만드는 쪽을 분리합니다. 컴포넌트는 '주문을 가져다 주는 무언가'를 요구하고, 그것이 실제로 HTTP 인지 가짜 데이터인지는 바깥에서 결정합니다.",
  classificationNote:
    "라이브러리가 아니라 코드를 잇는 방식입니다. Angular 처럼 프레임워크가 전용 장치를 제공하는 경우도 있고, React 처럼 Context 와 props 로 같은 일을 하는 경우도 있습니다. 장치가 달라도 '만들지 말고 받아라'라는 원칙은 같습니다.",
  combinesWith: [
    {
      slug: "presentational-container",
      note: "짝. 그리는 일과 가져오는 일을 나눈 뒤, 가져오는 쪽을 주입받게 합니다.",
    },
    {
      slug: "feature-sliced",
      note: "조합. 서비스가 어느 레이어에 속하는지는 그쪽 규칙이 정합니다.",
    },
    {
      slug: "hexagonal",
      note: "같은 생각의 서버 쪽 판본. 밖에서 끼워 넣는다는 발상이 같습니다.",
    },
  ],

  why: {
    scenario:
      "주문 목록 컴포넌트가 400줄입니다. 그 안에 fetch 주소가 하드코딩되어 있고, 응답을 화면용으로 바꾸는 변환이 있고, 할인 적용 규칙이 있고, 최근 필터를 localStorage 에 저장하는 코드가 있습니다. 이 컴포넌트의 할인 계산을 테스트하려면 화면을 띄우고 네트워크를 가짜로 바꾸고 저장소를 비워야 합니다. 그리고 같은 할인 규칙이 정산 화면에도 필요해졌는데, 복사하는 것 외에 방법이 없습니다 — 그 규칙이 컴포넌트 안에 있기 때문입니다.",
    badCode: {
      lang: "tsx",
      caption:
        "컴포넌트가 필요한 모든 것을 직접 만듭니다. 그래서 아무것도 떼어 낼 수 없습니다.",
      code: `export function OrderListPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // 주소를 직접 압니다.
    fetch("https://api.example.com/v2/orders")
      .then((r) => r.json())
      .then((raw) =>
        setOrders(
          raw.items.map((o) => ({
            id: o.order_no,
            // 업무 규칙이 여기 있습니다.
            total: o.amount - (o.amount >= 50000 ? o.amount * 0.05 : 0),
            status: STATUS_MAP[o.state] ?? "unknown",
          }))
        )
      );
  }, []);

  // 저장소도 직접 씁니다.
  const [filter, setFilter] = useState(
    () => localStorage.getItem("orders:filter") ?? "all"
  );

  // ... 350줄 더

  // 이 컴포넌트를 테스트하려면:
  //   화면을 띄우고 + 네트워크를 가로채고 + localStorage 를 비우고
  //
  // 할인 규칙 하나를 확인하려고 그 전부가 필요합니다.
  // 그리고 정산 화면에도 같은 규칙이 필요해졌지만
  // 그것은 이 컴포넌트 안에 있습니다.
}`,
    },
    painPoints: [
      {
        title: "업무 규칙이 화면 안에 갇힙니다",
        detail:
          "할인 계산이 컴포넌트 안에 있으면 다른 화면에서 쓸 방법이 복사뿐입니다. 복사한 순간 규칙이 둘이 되고, 하나만 고쳐지는 날이 옵니다.",
      },
      {
        title: "테스트가 환경 전체를 요구합니다",
        detail:
          "순수한 계산 하나를 확인하려고 렌더링·네트워크·저장소를 전부 준비해야 합니다. 그러면 테스트를 쓰지 않게 됩니다.",
      },
      {
        title: "구현을 바꾸려면 화면을 고쳐야 합니다",
        detail:
          "API 주소가 바뀌거나 localStorage 대신 서버 설정을 쓰게 되면 컴포넌트를 열어야 합니다. 화면과 무관한 변경인데도 그렇습니다.",
      },
      {
        title: "무엇에 의존하는지 보이지 않습니다",
        detail:
          "import 와 전역 접근이 함수 안에 흩어져 있어, 이 컴포넌트가 무엇을 필요로 하는지 알려면 400줄을 읽어야 합니다.",
      },
    ],
    resolution:
      "Angular 공식 문서는 의존성 주입을 클래스 안에서 의존성을 만드는 대신 그 클래스에 공급함으로써 애플리케이션 전반에 걸쳐 코드를 조직하고 공유하는 데 쓰는 디자인 패턴이라고 설명하며, 이것이 애플리케이션의 서로 다른 부분을 더 재사용 가능하고 관리하기 쉽게 만든다고 적습니다. 두 동작으로 이루어집니다 — 문서는 값을 제공하고, 그 값을 의존성으로 요청한다고 설명합니다. 화면은 요청만 하고, 무엇을 줄지는 바깥이 정합니다.",
  },

  components: [
    {
      name: "서비스 (Service)",
      role:
        "화면과 무관한 일을 담는 단위입니다. 데이터 조회, 업무 규칙, 외부 접근이 여기 모입니다.",
      notResponsibleFor: [
        "그리는 일 — 화면을 전혀 모릅니다",
      ],
      connects:
        "컴포넌트가 가져다 씁니다. 다른 서비스를 받아 쓸 수도 있습니다.",
      inOms:
        "OrderService 가 주문 조회와 확정을 맡습니다.",
    },
    {
      name: "계약 (Interface · Token)",
      role:
        "'무엇을 제공하는가'만 정의합니다. 어떻게 하는지는 담지 않습니다.",
      notResponsibleFor: [
        "구현을 고르는 일 — 그것은 바깥의 몫입니다",
      ],
      connects:
        "컴포넌트는 이것만 알고, 구현은 이것을 만족합니다.",
      inOms:
        "OrderPort 가 list 와 confirm 두 개만 약속합니다.",
    },
    {
      name: "제공 (Provide)",
      role:
        "어떤 계약에 어떤 구현을 연결할지 정합니다. 애플리케이션의 가장 바깥에서 일어납니다.",
      notResponsibleFor: [],
      connects:
        "Angular 문서는 값을 제공하는 것과 의존성으로 요청하는 것을 두 동작으로 설명합니다.",
      inOms:
        "운영에서는 HttpOrderService 를, 테스트에서는 FakeOrderService 를 연결합니다.",
    },
    {
      name: "주입 (Inject)",
      role:
        "쓰는 쪽이 필요한 것을 요청합니다. 만들지 않습니다.",
      notResponsibleFor: [
        "어떤 구현이 올지 아는 일",
      ],
      connects:
        "Angular 문서는 inject() 함수로 의존성을 주입할 수 있고, 그 호출이 생성자나 필드 초기화 자리에 올 수 있다고 적습니다.",
      inOms:
        "컴포넌트가 OrderPort 를 요청해 받습니다.",
    },
    {
      name: "구성 지점 (Composition root)",
      role:
        "모든 연결이 모이는 한 자리입니다. 여기만 보면 이 앱이 무엇으로 이루어졌는지 알 수 있습니다.",
      notResponsibleFor: [],
      connects:
        "앱 진입점이나 프로바이더 설정에 있습니다.",
      inOms:
        "app/providers.tsx 에서 모든 서비스가 연결됩니다.",
    },
  ],

  diagram: {
    runtimeHeading: "구성 지점이 실제 서비스와 테스트용 서비스 중 하나를 주입합니다.",
    dependencyHeading: "컴포넌트와 구현이 모두 같은 계약을 참조합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "config",
        id: "root",
        label: "구성 지점",
        sublabel: "여기서만 무엇을 쓸지 결정",
        kind: "external",
        col: 0,
        row: 0,
        colSpan: 4,
        detail:
          "연결이 한 자리에 모입니다. 이 파일만 바꾸면 전체 구현이 바뀌고, 이 파일만 읽으면 이 앱이 무엇에 의존하는지 알 수 있습니다.",
      },
      {
        icon: "app",
        id: "component",
        label: "컴포넌트",
        sublabel: "요청만 함",
        kind: "inbound",
        col: 0,
        row: 1,
        colSpan: 2,
        detail:
          "무엇이 올지 모릅니다. 계약만 알고 그것을 씁니다. 그래서 구현이 바뀌어도 열어 볼 일이 없습니다.",
      },
      {
        icon: "contract",
        id: "port",
        label: "계약",
        sublabel: "무엇을 제공하는가",
        kind: "core",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "이 작은 인터페이스가 이 방식의 전부입니다. 양쪽이 이것만 보기 때문에 서로를 모른 채 연결됩니다.",
      },
      {
        icon: "server",
        id: "real",
        label: "실제 구현",
        sublabel: "HTTP · 저장소",
        kind: "outbound",
        col: 0,
        row: 2,
        detail:
          "주소와 변환을 압니다. 화면은 모릅니다.",
      },
      {
        icon: "test",
        id: "fake",
        label: "가짜 구현",
        sublabel: "테스트 · 개발용",
        kind: "store",
        col: 1,
        row: 2,
        detail:
          "Angular 문서는 DI 가 필요할 때 단위 테스트에서 실제 구현 대신 테스트 대역을 쓸 수 있게 한다고 적습니다.",
      },
      {
        icon: "rules",
        id: "rules",
        label: "업무 규칙",
        sublabel: "할인 · 상태 판정",
        kind: "domain",
        col: 2,
        row: 2,
        detail:
          "화면에서 떼어 내면 다른 화면에서도 쓸 수 있고, 그 자체로 테스트됩니다.",
      },
      {
        icon: "sync",
        id: "swap",
        label: "바꿔 끼우기",
        shortLabel: "구현 교체",
        sublabel: "구성 지점 한 줄",
        kind: "inbound",
        col: 3,
        row: 2,
        detail:
          "쓰는 쪽을 고치지 않고 구현만 교체합니다. 이것이 가능해지는 것이 이 방식의 가장 직접적인 효과입니다.",
      },
      {
        shortLabel: "실제 구현을 찾는 비용",
        icon: "bad",
        id: "cost",
        label: "대가",
        sublabel: "간접 단계 증가 · 과한 추상화 위험 · 추적이 어려움",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "코드를 따라가려면 한 단계를 더 거쳐야 하고, 바꿔 끼울 일이 없는 것까지 계약으로 감싸면 파일만 늘어납니다.",
      },
    ],
    runtimeEdges: [
      { from: "port", to: "real", kind: "runtime", label: "주입된 구현 실행" },
      { from: "root", to: "fake", kind: "runtime", label: "테스트용 구현 선택" },
      { from: "root", to: "component", kind: "runtime", label: "주입" },
      { from: "component", to: "port", kind: "runtime", label: "요청" },
      { from: "root", to: "real", kind: "runtime", label: "연결" },
      { from: "real", to: "rules", kind: "dependency" },
      { from: "fake", to: "swap", kind: "async", label: "테스트에서" },
    ],
    dependencyEdges: [
      { from: "component", to: "port", kind: "dependency" },
      { from: "real", to: "port", kind: "dependency" },
      { from: "fake", to: "port", kind: "dependency" },
    ],
    runtimeNote:
      "실행 시점에는 구성 지점이 구현을 만들어 컴포넌트에 건네줍니다. 컴포넌트는 받은 것이 무엇인지 모른 채 계약대로 부릅니다. 그래서 같은 화면이 운영에서는 HTTP 로, 테스트에서는 메모리 데이터로 돌아가며, 그 차이는 구성 지점의 한 줄에만 나타납니다.",
    dependencyNote:
      "화살표가 양쪽에서 가운데 계약을 향합니다. 컴포넌트도 구현도 서로를 모르고 계약만 압니다 — 이 모양이 이 방식의 핵심입니다. 흔한 실수는 계약을 구현 쪽에 두는 것입니다. 그러면 컴포넌트가 계약을 통해 구현 모듈을 알게 되어 방향이 되돌아가고, 분리한 의미가 사라집니다. 계약은 쓰는 쪽이나 중립 지대에 둡니다.",
    groups: [
      {
        shortLabel: "계약과 구현",
        label: "서로를 모르는 양쪽",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 2,
        tone: "core",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄 전체가 구성 지점으로, 여기서만 무엇을 쓸지 결정합니다. 둘째 줄에는 요청만 하는 컴포넌트와 계약이 있습니다. 셋째 줄에는 실제 구현, 가짜 구현, 업무 규칙, 바꿔 끼우기가 있습니다. 컴포넌트와 두 구현 모두 가운데 계약을 향해 의존합니다. 맨 아랫줄은 간접 단계 증가·과한 추상화 위험·추적의 어려움이라는 대가이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "필요한 동작을 계약으로 정의",
      trace: [],
      id: "define",
      title: "계약을 먼저 정합니다",
      actor: "개발자",
      what: "컴포넌트가 무엇을 필요로 하는지를 작은 인터페이스로 적습니다.",
      data: "메서드 두세 개.",
      codeLocation: "src/ports/order.ts",
      failure:
        "구현을 먼저 만들고 그것을 그대로 인터페이스로 옮기면, 계약이 구현의 그림자가 됩니다. 그러면 바꿔 끼울 수 있는 구현이 사실상 하나뿐입니다.",
      highlight: "port",
    },
    {
      action: "실제 서비스에 업무 규칙 연결",
      trace: [["real", "rules"]],
      id: "implement",
      title: "구현을 만듭니다",
      actor: "서비스",
      what: "주소, 변환, 저장소 접근이 여기 들어갑니다. 화면은 전혀 모릅니다.",
      data: "HTTP 호출과 매핑.",
      codeLocation: "src/services/http-order.ts",
      failure:
        "화면용 포맷팅이 여기 섞이기 쉽습니다. 그러면 다른 화면에서 쓸 때 맞지 않아 결국 또 변환하게 됩니다.",
      highlight: "real",
    },
    {
      action: "구현을 선택해 화면에 주입",
      trace: [["root", "real"], ["root", "component"]],
      id: "provide",
      title: "구성 지점에서 연결합니다",
      actor: "애플리케이션 진입점",
      what: "어떤 계약에 어떤 구현을 쓸지 한 자리에서 정합니다.",
      data: "계약 → 구현 매핑.",
      codeLocation: "src/app/providers.tsx",
      failure:
        "연결이 여러 곳으로 흩어지면 '지금 무엇이 쓰이고 있는가'를 알 수 없게 됩니다. 그 순간 이 방식의 이점이 대부분 사라집니다.",
      highlight: "root",
    },
    {
      action: "계약을 통해 기능 요청",
      trace: [["component", "port"], ["port", "real"]],
      id: "inject",
      title: "쓰는 쪽이 요청합니다",
      actor: "컴포넌트",
      what: "만들지 않고 받습니다. 받은 것이 무엇인지는 모릅니다.",
      data: "계약 타입의 객체.",
      codeLocation: "컴포넌트 상단",
      failure:
        "요청해 놓고 그 안에서 또 다른 것을 직접 만들면 반쪽이 됩니다. 의존이 하나라도 숨어 있으면 테스트에서 드러납니다.",
      highlight: "component",
    },
    {
      action: "테스트에서 가짜 구현 사용",
      trace: [["root", "fake"], ["fake", "swap"]],
      id: "swap",
      title: "필요하면 바꿔 끼웁니다",
      actor: "구성 지점",
      what: "테스트에서는 메모리 구현을, 개발 중에는 고정 데이터 구현을 연결합니다.",
      data: "다른 구현.",
      codeLocation: "테스트 설정",
      failure:
        "가짜 구현이 실제와 너무 다르면 테스트는 통과하는데 운영에서 깨집니다. 가짜도 계약을 성실히 지켜야 합니다.",
      highlight: "swap",
    },
    {
      action: "구성 지점에서 실제 연결 확인",
      trace: [],
      id: "trace",
      title: "추적할 때는 한 단계를 더 거칩니다",
      actor: "개발자",
      what: "컴포넌트에서 구현으로 바로 이동할 수 없습니다. 구성 지점을 보고 알아내야 합니다.",
      data: "연결 정보.",
      codeLocation: "구성 지점",
      failure:
        "이것이 이 방식의 상시 비용입니다. 바꿔 끼울 일이 없는 것까지 계약으로 감싸면 비용만 치르게 됩니다.",
      highlight: "cost",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      {
        path: "ports",
        depth: 1,
        kind: "dir",
        note: "계약. 구현을 모릅니다.",
      },
      { path: "order.ts", depth: 2, kind: "file" },
      { path: "preferences.ts", depth: 2, kind: "file" },
      {
        path: "services",
        depth: 1,
        kind: "dir",
        note: "구현. 화면을 모릅니다.",
      },
      { path: "http-order.ts", depth: 2, kind: "file" },
      { path: "fake-order.ts", depth: 2, kind: "file" },
      {
        path: "domain",
        depth: 1,
        kind: "dir",
        note: "업무 규칙. 아무것도 모릅니다.",
      },
      { path: "discount.ts", depth: 2, kind: "file" },
      {
        path: "app/providers.tsx",
        depth: 1,
        kind: "file",
        note: "구성 지점. 유일한 연결 자리.",
      },
      { path: "pages", depth: 1, kind: "dir", note: "요청하는 쪽." },
      { path: "OrderListPage.tsx", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "계약을 구현과 다른 폴더에 둔 이유",
        detail:
          "같은 폴더에 두면 계약을 가져오면서 구현 모듈을 알게 되고, 의존 방향이 되돌아갑니다. 분리해 두면 '컴포넌트가 import 하는 것은 ports 뿐'이라는 규칙이 경로로 드러나고, 그 규칙을 린트로 검사할 수도 있습니다.",
      },
      {
        title: "업무 규칙을 별도 폴더로 뗀 이유",
        detail:
          "할인 계산은 HTTP 도 화면도 몰라도 됩니다. 아무것도 모르는 함수로 남겨 두면 어느 화면에서든 쓸 수 있고, 테스트에 준비할 것이 없습니다. 서비스 안에 섞어 두면 그 규칙을 쓰려고 네트워크를 가짜로 만들게 됩니다.",
      },
      {
        title: "연결을 한 파일에 모은 이유",
        detail:
          "이 파일이 '이 애플리케이션이 무엇으로 이루어졌는가'의 목록입니다. 연결이 흩어지면 현재 무엇이 쓰이는지 추적할 수 없고, 환경별로 다르게 구성하는 것도 어려워집니다.",
      },
    ],
    alternatives:
      "계약을 따로 두지 않고 서비스 모듈을 직접 import 하는 구성도 흔합니다. 간접 단계가 없어 읽기 쉽고 대부분의 경우 충분합니다. 다만 그 서비스가 네트워크나 저장소에 닿는 순간 테스트에서 모듈 자체를 가로채야 하고, 그것은 도구에 의존하는 데다 깨지기 쉽습니다. 바꿔 끼울 일이 실제로 있는 것만 계약으로 감싸는 중간 지점이 현실적입니다.",
    caveat:
      "폴더가 방향을 강제하지는 않습니다. services/ 안의 파일이 pages/ 를 import 하거나, ports/ 가 구현 타입을 참조하면 구조는 그대로인 채 성질만 사라집니다. 더 흔한 문제는 과한 적용입니다 — 바꿔 끼울 일이 전혀 없는 포맷 함수까지 계약으로 감싸면, 얻는 것 없이 파일 수와 추적 비용만 늘어납니다.",
  },

  code: {
    intro:
      "주문 목록의 조회와 할인 계산을 화면에서 떼어 냅니다. 첫 번째 탭은 프레임워크 장치 없이 React 의 Context 만으로 같은 일을 하고, 두 번째 탭은 Angular 처럼 프레임워크가 전용 장치를 제공할 때의 모습을 보여 줍니다. 장치는 다르지만 '만들지 말고 받아라'라는 원칙은 같습니다.",
    howToRun:
      "첫 번째 탭은 평범한 React 프로젝트에서 돌아갑니다. 구성 지점에서 HttpOrderService 를 FakeOrderService 로 바꾸면 화면 코드를 전혀 건드리지 않고 고정 데이터로 동작하는 것을 확인할 수 있습니다. 그 한 줄이 바뀌는 전부라는 점이 이 방식의 효과입니다.",
    tracks: [
      {
        id: "react",
        label: "프레임워크 장치 없이 (React)",
        stack: "React 19 · TypeScript · 외부 의존 없음",
        files: [
          {
            path: "src/ports/order.ts + src/domain/discount.ts",
            treePaths: ["src/ports/order.ts", "src/domain/discount.ts"],
            lang: "typescript",
            highlightLines: [13, 14, 15, 25, 26, 27],
            highlightNote:
              "계약이 작다는 점과, 업무 규칙이 아무것도 모르는 함수로 남아 있다는 점입니다. 둘 다 '덜 아는 것'이 목적입니다.",
            code: `// ── src/ports/order.ts ─────────────────────────────
// 화면이 필요로 하는 것만 적습니다.
// 구현을 먼저 만들고 그것을 그대로 옮기면
// 계약이 구현의 그림자가 되어,
// 바꿔 끼울 수 있는 구현이 사실상 하나뿐이 됩니다.
// 그래서 "화면이 무엇을 원하는가"에서 출발합니다.
export type Order = {
  id: string;
  total: number;
  status: "paid" | "shipped" | "done";
};

export interface OrderPort {
  list(filter: string): Promise<Order[]>;
  confirm(id: string): Promise<Order>;
}

// ── src/domain/discount.ts ─────────────────────────
// 업무 규칙은 아무것도 모릅니다 —
// HTTP 도, React 도, 저장소도.
// 그래서 어느 화면에서든 쓸 수 있고,
// 테스트할 때 준비할 것이 없습니다.
// 서비스 안에 섞어 두면 이 규칙 하나를 확인하려고
// 네트워크를 가짜로 만들어야 합니다.
export function applyDiscount(amount: number): number {
  if (amount >= 50_000) return amount - amount * 0.05;
  return amount;
}`,
            does:
              "화면이 요구하는 계약과, 아무것에도 의존하지 않는 업무 규칙을 정의합니다.",
            connects:
              "구현이 이 계약을 만족시키고, 컴포넌트는 이 계약만 압니다.",
            principle:
              "계약은 쓰는 쪽의 필요에서 나옵니다. 구현의 능력에서 나오면 분리가 이름뿐이 됩니다.",
            production:
              "실제로는 오류를 어떻게 알릴지도 계약에 들어가야 합니다. 예외를 던질지 결과 객체를 돌려줄지를 정하지 않으면, 구현마다 다르게 처리해 쓰는 쪽이 결국 구현을 알아야 하게 됩니다.",
          },
          {
            path: "src/app/providers.tsx + 쓰는 쪽",
            treePaths: ["src/app/providers.tsx", "src/pages/OrderListPage.tsx"],
            lang: "tsx",
            highlightLines: [5, 21, 26, 40, 44],
            highlightNote:
              "연결이 한 줄에 모인다는 점과, 쓰는 쪽은 무엇이 올지 모른다는 점입니다. 이 둘이 함께여야 바꿔 끼우기가 가능해집니다.",
            code: `// ── src/app/providers.tsx ──────────────────────────
import { createContext, useContext, type ReactNode } from "react";
import type { OrderPort } from "@/ports/order";

const OrderContext = createContext<OrderPort | null>(null);

export function OrderProvider({
  service,
  children,
}: {
  // 여기가 유일한 연결 자리입니다.
  // 이 한 줄을 바꾸면 전체 구현이 바뀌고,
  // 이 파일만 읽으면 이 앱이 무엇에 의존하는지 알 수 있습니다.
  // 연결이 여러 곳으로 흩어지면
  // "지금 무엇이 쓰이고 있는가"를 알 수 없게 되고,
  // 그 순간 이 방식의 이점이 대부분 사라집니다.
  service: OrderPort;
  children: ReactNode;
}) {
  return (
    <OrderContext.Provider value={service}>{children}</OrderContext.Provider>
  );
}

export function useOrderService(): OrderPort {
  const service = useContext(OrderContext);
  if (!service) throw new Error("OrderProvider 안에서만 쓸 수 있습니다.");
  return service;
}

// ── src/pages/OrderListPage.tsx ────────────────────
import { useEffect, useState } from "react";
import type { Order } from "@/ports/order";
import { useOrderService } from "@/app/providers";
import { OrderTable } from "@/components/OrderTable";
export function OrderListPage() {
  // 만들지 않고 받습니다.
  // 이것이 HTTP 인지 메모리 데이터인지 모르고,
  // 알 필요도 없습니다.
  const orders = useOrderService();
  const [items, setItems] = useState<Order[]>([]);

  useEffect(() => {
    orders.list("all").then(setItems);
  }, [orders]);

  return <OrderTable items={items} />;
}

// ── src/main.tsx ───────────────────────────────────
// 운영:   <OrderProvider service={new HttpOrderService()}>
// 테스트: <OrderProvider service={new FakeOrderService(seed)}>`,
            does:
              "계약을 담는 통로를 만들고, 컴포넌트가 그것을 받아 쓰게 합니다.",
            connects:
              "구성 지점이 구현을 넣고, 화면은 계약 타입으로만 받습니다.",
            principle:
              "쓰는 쪽과 만드는 쪽이 한 자리에서만 만납니다. 그 자리를 바꾸면 전체가 바뀝니다.",
            production:
              "Context 를 하나만 쓰면 서비스가 늘 때마다 중첩이 깊어집니다. 실제로는 여러 서비스를 한 객체로 묶어 넘기거나, 서비스마다 Context 를 두되 생성을 한 파일에 모으는 쪽을 택합니다. 또 Context 값이 매 렌더마다 새로 만들어지지 않게 해야 불필요한 재렌더를 막을 수 있습니다.",
          },
        ],
      },
      {
        id: "angular",
        label: "프레임워크 장치가 있을 때 (Angular)",
        stack: "Angular · TypeScript · 내장 DI",
        files: [
          {
            path: "src/app/order.service.ts",
            lang: "typescript",
            highlightLines: [7, 9, 30, 31, 32],
            highlightNote:
              "프레임워크가 제공과 생명주기를 맡아 준다는 점입니다. 직접 연결 코드를 쓰지 않아도 됩니다.",
            code: `// Angular 공식 문서는 @Injectable({providedIn: 'root'}) 가
// 이 서비스를 애플리케이션 전체에서 싱글톤으로
// 사용할 수 있게 만든다고 설명합니다.
// 직접 Context 를 만들고 통로를 잇는 코드가 없는 대신,
// 프레임워크가 그 역할을 맡습니다 —
// 원칙은 같고 장치만 다릅니다.
@Injectable({ providedIn: "root" })
export class HttpOrderService implements OrderPort {
  private http = inject(HttpClient);

  list(filter: string) {
    // 주소와 변환이 여기 있습니다. 화면은 모릅니다.
    return firstValueFrom(
      this.http
        .get<RawOrders>("/api/v2/orders", { params: { filter } })
        .pipe(map((raw) => raw.items.map(toOrder)))
    );
  }

  confirm(id: string) {
    return firstValueFrom(
      this.http.post<RawOrder>(\`/api/v2/orders/\${id}/confirm\`, {}).pipe(
        map(toOrder)
      )
    );
  }
}

// 추상 계약을 구현체에 연결합니다. 테스트에서는 이 토큰을 대체합니다.
export const ORDER_PORT = new InjectionToken<OrderPort>("OrderPort", {
  providedIn: "root",
  factory: () => inject(HttpOrderService),
});`,
            does:
              "주문 조회와 확정을 HTTP 로 구현하고, 애플리케이션 전체에서 쓸 수 있게 등록합니다.",
            connects:
              "HttpClient 를 주입받아 씁니다. 계약을 구현한다고 선언합니다.",
            principle:
              "서비스도 자기가 필요한 것을 만들지 않고 받습니다. 같은 원칙이 층층이 적용됩니다.",
            production:
              "응답을 화면용 타입으로 바꾸는 toOrder 가 중요합니다. 이것 없이 서버 응답을 그대로 흘려보내면 API 가 바뀔 때마다 화면이 깨집니다. 또 오류 처리와 재시도 정책을 여기서 정해 두어야 쓰는 쪽이 매번 신경 쓰지 않습니다.",
          },
          {
            path: "src/app/order-list.component.ts + 테스트",
            lang: "typescript",
            highlightLines: [9, 21, 22, 28],
            highlightNote:
              "요청하는 한 줄과, 테스트에서 다른 구현을 끼우는 부분입니다. 둘이 짝을 이룰 때만 이 방식이 값을 합니다.",
            code: `@Component({
  selector: "app-order-list",
  template: \`<app-order-table [items]="items()" />\`,
})
export class OrderListComponent {
  // Angular 문서는 inject() 함수로 의존성을 주입할 수 있고
  // 그 호출이 생성자나 필드 초기화 자리에 올 수 있다고 적습니다.
  // 컴포넌트는 무엇이 올지 모른 채 계약대로 부릅니다.
  private orders = inject(ORDER_PORT);

  items = signal<Order[]>([]);

  async ngOnInit() {
    this.items.set(await this.orders.list("all"));
  }
}

// ── order-list.component.spec.ts ───────────────────
describe("OrderListComponent", () => {
  it("주문을 받아 표에 넘긴다", async () => {
    TestBed.configureTestingModule({
      providers: [
        // 실제 구현 대신 가짜를 끼웁니다.
        // Angular 문서는 DI 가 필요할 때 단위 테스트에서
        // 실제 구현 대신 테스트 대역을 쓸 수 있게 한다고 적습니다.
        // 네트워크도, 서버도 필요 없습니다 —
        // 컴포넌트가 무엇을 받는지 모르기 때문입니다.
        { provide: ORDER_PORT, useValue: new FakeOrderService([sample]) },
      ],
    });

    const fixture = TestBed.createComponent(OrderListComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.items()).toEqual([sample]);
  });
});`,
            does:
              "컴포넌트가 주문 서비스를 요청해 쓰고, 테스트는 같은 자리에 가짜를 끼웁니다.",
            connects:
              "계약 토큰 하나로 운영과 테스트가 같은 자리를 공유합니다.",
            principle:
              "쓰는 쪽을 고치지 않고 구현만 교체합니다. 테스트가 쉬워지는 것은 결과이지 목적이 아닙니다.",
            production:
              "가짜 구현이 실제와 너무 다르면 테스트는 통과하는데 운영에서 깨집니다. 가짜도 계약을 성실히 지켜야 하고, 특히 지연·실패·빈 결과 같은 경우를 흉내 낼 수 있어야 의미가 있습니다. 통과하는 테스트가 늘어나는 것 자체는 아무것도 보장하지 않습니다.",
          },
        ],
      },
    ],
    omitted: [
      "서비스의 생명주기와 범위 (전역·화면별)",
      "서비스가 서비스를 받을 때의 순환 참조",
      "여러 서비스를 한 번에 구성하는 방법",
      "오류 처리 정책을 계약에 담는 방법",
      "서버 상태 도구와 서비스 계층의 역할 분담",
    ],
  },

  changes: [
    {
      id: "swap-impl",
      label: "서버 없이 개발",
      trigger:
        "개발 중에 백엔드가 아직 준비되지 않아 고정 데이터로 화면을 만들어야 합니다.",
      before:
        "주문 화면은 OrderPort를 통해 조회합니다. 현재는 구성 지점에서 HTTP 구현을 연결합니다.",
      impactPoint:
        "같은 계약으로 고정된 주문 목록을 주는 구현을 만들어 개발 환경에 연결합니다.",
      touched: [
        { path: "src/app/providers.tsx", why: "연결을 바꿉니다." },
        { path: "src/services/fake-order.ts", why: "고정 데이터 구현을 만듭니다." },
      ],
      untouched: [
        { path: "src/pages/OrderListPage.tsx", why: "무엇이 오는지 모릅니다." },
        { path: "src/ports/order.ts", why: "계약은 그대로입니다." },
      ],
      caveat:
        "가짜 구현이 너무 친절하면 문제가 숨습니다. 항상 즉시 성공하는 구현으로만 개발하면 로딩 상태와 실패 처리가 아예 만들어지지 않고, 운영에 올라간 뒤에 드러납니다. 지연과 실패를 흉내 낼 수 있게 만들어 두는 편이 낫습니다.",
      condition:
        "계약이 실제 구현의 성질 — 비동기, 실패 가능성 — 을 담고 있을 때 성립합니다.",
      versus:
        "컴포넌트가 직접 호출했다면 조건문으로 분기하게 되고, 그 분기가 운영 코드에 남습니다.",
    },
    {
      id: "reuse-rule",
      label: "할인 규칙 공유",
      trigger: "할인 규칙이 정산 화면에도 필요해졌습니다.",
      before:
        "할인 함수는 주문 화면의 상태나 API에 의존하지 않고 금액만 받아 결과를 반환합니다.",
      impactPoint:
        "정산 화면에서 같은 할인 함수를 호출합니다. 정산의 반올림 규칙도 주문과 같다고 가정합니다.",
      touched: [
        { path: "src/pages/SettlementPage.tsx", why: "규칙을 가져다 씁니다." },
      ],
      untouched: [
        { path: "src/domain/discount.ts", why: "그대로입니다." },
        { path: "src/services/", why: "무관합니다." },
      ],
      caveat:
        "같은 규칙처럼 보여도 실제로는 다른 경우가 많습니다. 주문의 할인과 정산의 할인이 조건이 미묘하게 다른데 하나로 합치면, 한쪽을 고칠 때 다른 쪽이 조용히 틀려집니다. 공유하기 전에 정말 같은 규칙인지 확인하는 편이 낫습니다.",
      condition:
        "두 화면이 같은 규칙을 쓸 때만 성립합니다. 비슷한 것과 같은 것은 다릅니다.",
      versus:
        "컴포넌트 안에 있었다면 복사하게 되고, 그 순간 규칙이 둘이 됩니다.",
    },
    {
      id: "over-abstraction",
      label: "추상화 판단",
      trigger:
        "날짜 포맷 함수까지 계약으로 감싸자는 제안이 나왔습니다.",
      before:
        "포맷 함수를 직접 import 해서 쓰고 있었습니다. 문제는 없었습니다.",
      impactPoint:
        "같은 입력에 항상 같은 결과를 주고 교체할 구현이 없다면 지금의 함수를 유지합니다.",
      touched: [],
      untouched: [
        { path: "src/shared/formatDate.ts", why: "그대로 둡니다." },
      ],
      caveat:
        "이 방식의 가장 흔한 오용입니다. 계약은 '바꿔 끼울 일이 있는가'에 대한 답이지 좋은 설계의 표시가 아닙니다. 날짜 포맷을 다른 구현으로 바꿀 일이 없다면 감쌀 이유도 없고, 감싸면 추적 비용만 영구히 늘어납니다. 판단 기준은 '테스트에서 다른 것을 넣고 싶은가' 또는 '환경마다 달라지는가'입니다.",
      condition:
        "바꿔 끼울 실제 이유가 있을 때만 감쌉니다. 없으면 직접 쓰는 편이 낫습니다.",
      versus:
        "전부 감싸는 규칙을 세우면 일관성은 생기지만, 모든 파일에 비용이 붙습니다.",
    },
  ],

  pros: [
    {
      claim: "구현을 바꿔도 쓰는 쪽을 고치지 않습니다",
      because:
        "컴포넌트가 계약만 알기 때문에, 무엇이 오는지와 무관하게 동작합니다.",
      unless:
        "계약이 구현을 그대로 베낀 것이면 바꿀 수 있는 구현이 사실상 하나뿐입니다.",
    },
    {
      claim: "업무 규칙을 화면 밖으로 꺼낼 수 있습니다",
      because:
        "아무것도 모르는 함수로 남기면 여러 화면에서 쓰이고 그 자체로 테스트됩니다.",
      unless:
        "비슷해 보이는 규칙을 성급히 합치면 한쪽을 고칠 때 다른 쪽이 조용히 틀려집니다.",
    },
    {
      claim: "테스트에서 환경을 준비하지 않아도 됩니다",
      because:
        "Angular 문서도 DI 가 단위 테스트에서 실제 구현 대신 테스트 대역을 쓸 수 있게 한다고 적습니다.",
      unless:
        "가짜가 실제와 다르면 통과하는 테스트가 아무것도 보장하지 않습니다.",
    },
    {
      claim: "무엇에 의존하는지가 보입니다",
      because:
        "요청하는 자리가 한곳에 모이고, 연결이 구성 지점에 적혀 있습니다.",
      unless:
        "컴포넌트 안에서 하나라도 직접 만들면 그 의존이 숨습니다.",
    },
  ],

  cons: [
    {
      claim: "코드를 따라가기 어려워집니다",
      because:
        "쓰는 자리에서 구현으로 바로 이동할 수 없고, 구성 지점을 봐야 합니다.",
      unless:
        "연결이 한 파일에 모여 있으면 비용이 작습니다. 흩어지면 추적이 거의 불가능해집니다.",
    },
    {
      claim: "과하게 적용하면 비용만 늘어납니다",
      because:
        "바꿔 끼울 일이 없는 것까지 감싸면 파일 수와 간접 단계만 증가합니다.",
      unless:
        "기준을 '테스트에서 바꾸고 싶은가'로 두면 대부분 걸러집니다.",
    },
    {
      claim: "계약 설계가 어렵습니다",
      because:
        "너무 크면 구현을 그대로 베끼게 되고, 너무 작으면 쓰는 쪽이 여러 개를 조합해야 합니다.",
      unless:
        "쓰는 쪽의 필요에서 출발하면 대체로 적절한 크기가 나옵니다.",
    },
    {
      claim: "장치가 프레임워크마다 다릅니다",
      because:
        "Angular 는 전용 장치가 있지만 React 는 Context 로 직접 만들어야 합니다.",
      unless:
        "원칙은 같으므로 옮기는 것은 어렵지 않습니다. 코드 모양은 상당히 달라집니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "같은 화면을 여러 데이터 원본으로 돌려야 할 때",
        why:
          "개발·테스트·운영에서 다른 구현을 쓸 수 있습니다. 이 방식이 가장 직접적으로 값하는 경우입니다.",
      },
      {
        case: "업무 규칙이 여러 화면에 걸쳐 있을 때",
        why:
          "화면 밖으로 꺼내면 공유되고, 그 자체로 테스트됩니다.",
      },
      {
        case: "외부 의존이 자주 바뀔 때",
        why:
          "결제사나 분석 도구처럼 교체 가능성이 실재하면 경계를 두는 값이 분명합니다.",
      },
    ],
    overkillWhen: [
      {
        case: "구현이 하나뿐이고 바뀔 일이 없을 때",
        why:
          "직접 import 하는 편이 읽기 쉽습니다. 간접 단계만 늘어납니다.",
      },
      {
        case: "화면이 데이터를 보여 주기만 할 때",
        why:
          "떼어 낼 업무 규칙이 없습니다. 계층만 생기고 담을 것이 없습니다.",
      },
      {
        case: "서버 상태 도구가 이미 그 역할을 할 때",
        why:
          "조회와 캐시를 전담하는 도구를 쓰고 있다면 그 위에 또 한 겹을 두는 것이 중복일 수 있습니다.",
      },
    ],
    teamNeeds:
      "'무엇을 감싸고 무엇을 감싸지 않을지'의 기준이 공유되어야 합니다. 기준이 없으면 두 방향으로 어긋나는데, 한쪽은 아무것도 감싸지 않아 테스트가 불가능해지고 다른 쪽은 전부 감싸 파일만 늘어납니다. 실용적인 기준은 '테스트에서 다른 것을 넣고 싶은가' 또는 '환경마다 달라지는가'입니다. 또 연결을 한 자리에 모으는 규율이 필요합니다 — 편의상 여기저기서 서비스를 만들기 시작하면 '지금 무엇이 쓰이고 있는가'를 알 수 없게 되고, 이 방식의 이점이 사라진 채 비용만 남습니다.",
    smallProjectCost:
      "화면이 몇 개이고 데이터 원본이 하나면 들일 이유가 적습니다. 다만 업무 규칙을 컴포넌트 밖의 함수로 빼 두는 것 — 이 방식의 가장 가벼운 절반 — 은 크기와 무관하게 거의 항상 이득입니다. 계약과 주입은 바꿔 끼울 실제 이유가 생겼을 때 더하면 됩니다.",
  },

  misconceptions: [
    {
      claim: "의존성 주입은 특별한 라이브러리가 필요하다.",
      verdict: "아니요",
      explanation:
        "핵심은 '만들지 말고 받아라'이고, 그것은 함수 인자나 props 만으로도 됩니다. Angular 처럼 프레임워크가 전용 장치를 제공하면 편해질 뿐입니다. 공식 문서도 이것을 디자인 패턴이라고 설명하며, 값을 제공하고 의존성으로 요청하는 두 동작으로 정리합니다. 장치는 그 두 동작을 편하게 만드는 수단입니다.",
    },
    {
      claim: "인터페이스로 감싸면 결합도가 낮아진다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "구현을 먼저 만들고 그 메서드를 그대로 인터페이스로 옮기면, 이름만 하나 더 생길 뿐 결합은 그대로입니다. 그 계약을 만족시킬 수 있는 구현이 사실상 원래 것 하나뿐이기 때문입니다. 계약은 '구현이 무엇을 할 수 있는가'가 아니라 '쓰는 쪽이 무엇을 필요로 하는가'에서 나와야 합니다.",
    },
    {
      claim: "모든 외부 접근은 서비스로 감싸야 한다.",
      verdict: "아니요",
      explanation:
        "기준은 '바꿔 끼울 일이 있는가'입니다. 날짜 포맷이나 문자열 처리처럼 다른 구현으로 바꿀 일이 없는 것을 감싸면 파일 수와 추적 비용만 영구히 늘어납니다. 실용적인 질문은 '테스트에서 다른 것을 넣고 싶은가' 또는 '환경마다 달라지는가'이고, 둘 다 아니면 직접 쓰는 편이 낫습니다.",
    },
    {
      claim: "서비스를 쓰면 테스트가 쉬워진다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "준비 비용은 분명히 줄어듭니다. 다만 가짜 구현이 실제와 다르면 통과하는 테스트가 아무것도 보장하지 않습니다. 항상 즉시 성공하는 가짜로만 테스트하면 로딩과 실패 처리가 검증되지 않고, 심지어 만들어지지도 않습니다. 가짜도 계약을 성실히 지켜야 하고, 지연과 실패를 흉내 낼 수 있어야 의미가 생깁니다.",
    },
    {
      claim: "계약은 구현과 같은 폴더에 두는 것이 자연스럽다.",
      verdict: "아니요",
      explanation:
        "같은 폴더에 두면 계약을 가져오면서 구현 모듈을 알게 되고, 의존 방향이 되돌아갑니다. 그러면 '화면이 구현을 모른다'는 전제가 깨지는데, 타입만 가져왔다고 생각하기 때문에 깨진 줄도 모릅니다. 계약은 쓰는 쪽 가까이나 중립 지대에 두고, 구현이 그것을 향하게 해야 합니다.",
    },
  ],

  related: [
    {
      slug: "presentational-container",
      relation: "짝. 가져오는 쪽을 분리한 다음, 그것을 주입받게 합니다.",
    },
    {
      slug: "hexagonal",
      relation:
        "같은 생각의 서버 쪽 판본. 포트와 어댑터라는 이름으로 같은 구조를 세웁니다.",
    },
    {
      slug: "layered",
      relation:
        "비교. 층으로 나누는 것과 계약으로 끊는 것의 차이입니다.",
    },
    {
      slug: "feature-sliced",
      relation:
        "조합. 서비스와 계약이 어느 레이어에 속하는지는 그쪽 규칙이 정합니다.",
    },
    {
      slug: "server-state",
      relation:
        "대비. 서버 데이터만 다루는 경우에는 전용 도구가 이 역할을 대신하기도 합니다.",
    },
  ],

  takeaways: [
    "쓰는 쪽이 만들지 않고 받습니다. 무엇을 줄지는 바깥의 구성 지점에서 한 번만 정합니다.",
    "계약은 쓰는 쪽의 필요에서 나와야 합니다. 구현을 그대로 옮기면 이름만 하나 늘고 결합은 그대로입니다.",
    "업무 규칙을 아무것도 모르는 함수로 빼 두는 것이 이 방식의 가장 가벼우면서 확실한 절반입니다.",
    "기준은 '바꿔 끼울 일이 있는가'입니다. 없는 것까지 감싸면 추적 비용만 영구히 늘어납니다.",
    "가짜 구현이 실제와 다르면 통과하는 테스트가 아무것도 보장하지 않습니다. 지연과 실패도 흉내 낼 수 있어야 합니다.",
  ],

  quiz: [
    {
      question:
        "HttpOrderService 를 먼저 만들고, 그 메서드를 그대로 옮겨 OrderPort 인터페이스를 정의했습니다. 무엇이 문제일까요?",
      options: [
        "문제없습니다 — 인터페이스가 있으면 결합도가 낮아집니다",
        "계약이 구현의 그림자라서, 그 계약을 만족시킬 수 있는 구현이 사실상 원래 것 하나뿐입니다. 이름만 하나 늘고 결합은 그대로입니다",
        "인터페이스는 구현보다 먼저 만들면 안 됩니다",
        "메서드 개수가 너무 많습니다",
      ],
      answerIndex: 1,
      explanation:
        "계약은 '구현이 무엇을 할 수 있는가'가 아니라 '쓰는 쪽이 무엇을 필요로 하는가'에서 나와야 합니다. 구현을 그대로 옮기면 HTTP 의 사정 — 페이지네이션 토큰, 원본 필드명 — 이 계약에 묻어 들어오고, 다른 구현은 그것을 흉내 내야 합니다. 그러면 바꿔 끼운다는 목적 자체가 성립하지 않습니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "날짜 포맷 함수도 일관성을 위해 계약으로 감싸자는 제안이 나왔습니다. 어떻게 판단해야 할까요?",
      options: [
        "모든 것을 같은 방식으로 다루는 편이 일관적이므로 감쌉니다",
        "'테스트에서 다른 것을 넣고 싶은가' 또는 '환경마다 달라지는가'를 묻고, 둘 다 아니면 직접 씁니다",
        "함수는 감쌀 수 없으므로 클래스로 바꿉니다",
        "공용 폴더로 옮기면 해결됩니다",
      ],
      answerIndex: 1,
      explanation:
        "계약은 좋은 설계의 표시가 아니라 '바꿔 끼울 일이 있는가'에 대한 답입니다. 바꿀 일이 없는 것을 감싸면 파일 수와 간접 단계가 영구히 늘어나고, 코드를 따라갈 때마다 비용을 치릅니다. 일관성을 위해 전부 감싸는 규칙은 그 비용을 모든 파일에 붙이는 선택입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
    {
      question:
        "서비스를 주입받도록 바꾸고 테스트를 작성했더니 전부 통과합니다. 그런데 운영에서 로딩 중 화면이 깨집니다. 가장 가능성 높은 원인은 무엇일까요?",
      options: [
        "주입 설정이 잘못되었습니다",
        "가짜 구현이 항상 즉시 성공해서, 로딩과 실패 상태가 테스트되지 않았고 애초에 만들어지지도 않았습니다",
        "계약의 메서드 개수가 부족합니다",
        "구성 지점이 여러 곳에 흩어져 있습니다",
      ],
      answerIndex: 1,
      explanation:
        "가짜가 실제와 다르면 통과하는 테스트가 아무것도 보장하지 않습니다. 즉시 값을 돌려주는 가짜만 쓰면 비동기가 사실상 사라져 로딩 상태를 만들 이유가 없어지고, 그 상태가 없다는 사실도 드러나지 않습니다. 가짜도 지연과 실패를 흉내 낼 수 있어야 의미가 있습니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
  ],

  sources: [
    {
      title: "Dependency injection",
      author: "Angular 공식 문서 (angular.dev)",
      url: "https://angular.dev/guide/di",
      helpsWith: "Angular에서 의존성을 등록하고 주입하는 방식과 인젝터의 역할을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Thinking in React",
      author: "React 공식 문서 (react.dev)",
      url: "https://react.dev/learn/thinking-in-react",
      helpsWith: "화면을 컴포넌트로 분해하고 최소 상태와 소유 위치를 정하는 과정입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
