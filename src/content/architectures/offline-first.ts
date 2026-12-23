import type { Architecture } from "../types";

export const offlineFirst: Architecture = {
  slug: "offline-first",
  title: "오프라인 우선",
  englishTitle: "Offline First",
  domain: "frontend",
  category: "frontend-boundary",
  difficulty: "advanced",
  concern: "approach",
  readingMinutes: 19,

  oneLiner:
    "네트워크를 '항상 있는 것'이 아니라 '가끔 되는 것'으로 보고, 브라우저와 서버 사이에 자기 코드를 두어 연결이 없을 때도 화면이 동작하게 만드는 방식입니다.",
  solves:
    "지하철이나 창고처럼 연결이 끊기는 곳에서 화면이 통째로 멈추고, 입력하던 내용까지 사라지는 상황을 해결합니다.",
  coreIdea:
    "요청을 가로채는 자리를 하나 만듭니다. 그 자리에서 캐시를 먼저 볼지 네트워크를 먼저 볼지 정하고, 실패했을 때 무엇을 돌려줄지도 정합니다.",
  classificationNote:
    "구조라기보다 네트워크를 대하는 태도의 전환입니다. MDN 은 서비스 워커를 출처와 경로에 대해 등록된 이벤트 기반 워커라고 정의하고, 본질적으로 웹 애플리케이션과 브라우저와 네트워크 사이에 앉는 프록시 서버 역할을 한다고 설명합니다. 그 자리에 무엇을 둘지가 이 방식의 전부입니다.",
  combinesWith: [
    {
      slug: "server-state",
      note: "조합. 서버 데이터의 캐시 정책과 짝이 맞아야 합니다.",
    },
    {
      slug: "csr-spa",
      note: "전제. 셸을 먼저 띄우는 구조와 잘 맞습니다.",
    },
    {
      slug: "progressive-enhancement",
      note: "같은 태도. 기준선을 먼저 보장하고 그 위에 더합니다.",
    },
  ],

  why: {
    scenario:
      "창고에서 주문을 처리하는 직원이 태블릿으로 주문 관리 화면을 씁니다. 창고 안쪽은 신호가 약하고, 엘리베이터에서는 아예 끊깁니다. 지금은 신호가 끊기는 순간 화면이 하얘지고, 방금 입력하던 송장 번호가 사라집니다. 다시 연결되면 처음부터 로그인하고 목록을 다시 찾아 들어가야 합니다. 직원은 결국 종이에 적었다가 사무실에 와서 한꺼번에 입력하기 시작했고, 그 과정에서 오타와 누락이 생깁니다.",
    badCode: {
      lang: "javascript",
      caption:
        "네트워크가 항상 있다고 가정한 코드. 끊기면 할 수 있는 일이 없습니다.",
      code: `// 모든 것이 네트워크에서 시작합니다.
function OrderList() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then(setOrders);
    // 실패하면? setOrders 가 불리지 않습니다.
    // 화면은 영원히 로딩 상태로 남습니다.
  }, []);

  if (!orders) return <Spinner />;   // ← 여기서 멈춤
  return <List items={orders} />;
}

// 저장도 마찬가지입니다.
async function saveTracking(orderId, code) {
  await fetch(\`/api/orders/\${orderId}/tracking\`, {
    method: 'PUT',
    body: JSON.stringify({ code }),
  });
  // 끊긴 상태에서 누르면 예외가 납니다.
  // 입력하던 값은 그대로 사라집니다.
}

// 더 근본적인 문제:
// 화면을 그리는 HTML·JS·CSS 자체도 네트워크에서 옵니다.
// 그래서 끊긴 상태에서 새로고침하면
// 애플리케이션이 아예 뜨지 않습니다 —
// 위 코드가 실행될 기회조차 없습니다.`,
    },
    painPoints: [
      {
        title: "새로고침하면 아무것도 뜨지 않습니다",
        detail:
          "애플리케이션 파일 자체를 네트워크에서 받으므로, 끊긴 상태에서는 브라우저의 오류 화면만 보입니다.",
      },
      {
        title: "읽기가 전부 막힙니다",
        detail:
          "방금 봤던 목록조차 다시 볼 수 없습니다. 이미 받았던 데이터를 어디에도 두지 않았기 때문입니다.",
      },
      {
        title: "입력하던 내용이 사라집니다",
        detail:
          "저장 요청이 실패하면 예외만 나고, 사용자가 친 값은 복구할 방법이 없습니다.",
      },
      {
        title: "느린 연결에서도 같은 일이 벌어집니다",
        detail:
          "끊김은 0과 1이 아닙니다. 느리고 간헐적인 연결에서는 요청이 걸려 있다가 실패하고, 그동안 화면은 아무것도 보여 주지 못합니다.",
      },
    ],
    resolution:
      "MDN 은 fetch 이벤트를 듣는 것으로 서비스 워커가 요청을 가로채 맞춤 Response 를 돌려줄 수 있다고 설명하고, Cache 인터페이스가 Request/Response 쌍에 대한 영속 저장소를 제공한다고 적습니다. 두 가지가 합쳐지면 네트워크 없이도 화면이 뜹니다 — 애플리케이션 파일을 캐시에서 꺼내고, 데이터도 지난번 응답을 꺼내 보여 줄 수 있기 때문입니다. 중요한 것은 이것이 자동으로 되지 않는다는 점입니다. 무엇을 캐시에 둘지, 캐시와 네트워크 중 무엇을 먼저 볼지를 요청 종류마다 직접 정해야 합니다.",
  },

  components: [
    {
      name: "서비스 워커",
      role:
        "요청을 가로채는 자리입니다. 애플리케이션과 네트워크 사이에 앉아 무엇을 돌려줄지 정합니다.",
      notResponsibleFor: [
        "화면을 직접 다루는 일 — DOM 에 접근할 수 없습니다",
      ],
      connects:
        "MDN 은 서비스 워커가 본질적으로 웹 애플리케이션과 브라우저와 네트워크 사이에 앉는 프록시 서버 역할을 한다고 설명하며, DOM 접근 권한이 없고 메인 JavaScript 와 다른 스레드에서 돈다고 적습니다.",
      inOms:
        "주문 목록 요청과 화면 파일 요청을 모두 이 자리에서 다룹니다.",
    },
    {
      name: "캐시 저장소 (Cache API)",
      role:
        "요청과 응답의 쌍을 저장해 둡니다. 브라우저를 닫아도 남습니다.",
      notResponsibleFor: [
        "무엇을 넣을지 판단하는 일 — 전부 직접 정해야 합니다",
      ],
      connects:
        "MDN 은 Cache 인터페이스가 Request/Response 쌍에 대한 영속 저장소를 제공한다고 적고, 보통 서비스 워커가 install 이나 fetch 이벤트 핸들러에서 자원을 캐시에 추가한다고 설명합니다.",
      inOms:
        "화면 파일은 설치할 때, 주문 목록 응답은 받을 때 넣습니다.",
    },
    {
      name: "캐시 전략",
      role:
        "요청 종류마다 캐시와 네트워크 중 무엇을 먼저 볼지 정한 규칙입니다.",
      notResponsibleFor: [],
      connects:
        "MDN 은 캐시 우선을 캐시에서 자원을 찾아 있으면 그것을 돌려주고 없으면 네트워크로 가는 방식이라고 설명하고, 네트워크 우선은 그 반대로 네트워크에서 자원을 가져오려 하는 방식이라고 적습니다.",
      inOms:
        "변하지 않는 파일은 캐시 우선, 주문 목록은 네트워크 우선으로 둡니다.",
    },
    {
      name: "생명주기 (설치와 활성화)",
      role:
        "새 버전이 언제부터 일하는지를 정합니다. 업데이트가 즉시 반영되지 않는 이유이기도 합니다.",
      notResponsibleFor: [],
      connects:
        "MDN 은 기존 서비스 워커가 있으면 새 버전이 백그라운드에서 설치되지만 아직 활성화되지 않는다고 적고, 옛 서비스 워커를 쓰는 페이지가 더 이상 남아 있지 않을 때에만 활성화된다고 설명합니다.",
      inOms:
        "코드를 고쳐 배포해도 사용자가 탭을 전부 닫기 전까지는 옛 버전이 돕니다.",
    },
    {
      name: "오프라인 쓰기 보관함",
      role:
        "끊긴 동안의 입력을 잃지 않게 따로 둡니다.",
      notResponsibleFor: [
        "서버와의 충돌을 알아서 푸는 일",
      ],
      connects:
        "web.dev 의 오프라인 쿡북은 서비스 워커가 이메일을 IndexedDB 아웃박스에 저장하는 쪽으로 물러설 수 있다고 적고, 전송은 실패했지만 데이터는 성공적으로 보관되었다고 페이지에 알리는 식으로 응답한다고 설명합니다.",
      inOms:
        "송장 번호를 보관하고, 연결되면 다시 보냅니다.",
    },
  ],

  diagram: {
    runtimeHeading: "서비스 워커가 요청을 가로채고 오프라인 쓰기는 보관했다가 보냅니다.",
    dependencyHeading: "요청을 가로채는 규칙은 서비스 워커 안에 있습니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "app",
        id: "page",
        label: "화면",
        sublabel: "평소처럼 fetch 호출",
        kind: "inbound",
        col: 0,
        row: 0,
        colSpan: 2,
        detail:
          "애플리케이션 코드는 거의 바뀌지 않습니다. 가로채는 자리가 아래에 생길 뿐입니다.",
      },
      {
        icon: "clock",
        id: "lifecycle",
        label: "생명주기",
        sublabel: "설치 → 대기 → 활성화",
        kind: "external",
        col: 2,
        row: 0,
        colSpan: 2,
        detail:
          "MDN 은 기존 서비스 워커가 있으면 새 버전이 백그라운드에서 설치되지만 아직 활성화되지 않으며, 옛 워커를 쓰는 페이지가 더 이상 없을 때에만 활성화된다고 적습니다.",
      },
      {
        icon: "worker",
        id: "sw",
        label: "서비스 워커",
        sublabel: "요청을 가로채는 자리",
        kind: "core",
        col: 0,
        row: 1,
        colSpan: 4,
        detail:
          "MDN 은 본질적으로 웹 애플리케이션과 브라우저와 네트워크 사이에 앉는 프록시 서버 역할을 한다고 설명하고, DOM 접근 권한이 없으며 메인 JavaScript 와 다른 스레드에서 돈다고 적습니다.",
      },
      {
        icon: "cache",
        id: "cache",
        label: "캐시 저장소",
        sublabel: "Request/Response 쌍",
        kind: "store",
        col: 0,
        row: 2,
        detail:
          "MDN 은 Cache 인터페이스가 Request/Response 쌍에 대한 영속 저장소를 제공한다고 적습니다.",
      },
      {
        icon: "queue",
        id: "outbox",
        label: "보관함",
        sublabel: "끊긴 동안의 입력",
        kind: "store",
        col: 1,
        row: 2,
        detail:
          "web.dev 는 서비스 워커가 이메일을 IndexedDB 아웃박스에 저장하는 쪽으로 물러설 수 있다고 적습니다.",
      },
      {
        icon: "wifi",
        id: "network",
        label: "네트워크",
        sublabel: "가끔 되는 것",
        kind: "external",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "있다고 가정하지 않는 것이 이 방식의 출발점입니다. 느리고 간헐적인 상태까지 포함합니다.",
      },
      {
        shortLabel: "오래된 캐시와 저장 공간",
        icon: "bad",
        id: "risk",
        label: "대가",
        sublabel: "오래된 내용 · 저장 공간 · 디버깅",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "MDN 은 주된 단점이 물론 최신성이라고 적으며 최신이어야 하는 자원에는 캐싱이 덜 적합하다고 설명하고, 캐시는 저장 공간이 제한되어 있어 한도를 넘으면 브라우저가 앱의 캐시 데이터를 쫓아낼 수 있다고 적습니다.",
      },
    ],
    runtimeEdges: [
      { from: "page", to: "lifecycle", kind: "runtime", label: "워커 등록" },
      { from: "page", to: "sw", kind: "runtime", label: "요청" },
      { from: "sw", to: "cache", kind: "data", label: "① 먼저 봄" },
      { from: "sw", to: "network", kind: "data", label: "② 또는 먼저 봄" },
      { from: "sw", to: "outbox", kind: "data", label: "실패 시 보관" },
      { from: "outbox", to: "network", kind: "async", label: "연결되면 재전송" },
      { from: "lifecycle", to: "sw", kind: "dependency" },
    ],
    dependencyEdges: [
      { from: "page", to: "sw", kind: "dependency", label: "모르고 씀" },
    ],
    runtimeNote:
      "화면은 평소처럼 fetch 를 부를 뿐이고, 가로채는 일은 아래에서 일어납니다. 서비스 워커가 캐시를 먼저 볼지 네트워크를 먼저 볼지는 요청 종류마다 다르며, 그 선택이 이 방식의 설계 대부분을 차지합니다. 쓰기는 다릅니다 — 캐시로 대신할 수 없으므로 보관해 두었다가 연결되면 다시 보내야 하고, 그 과정에서 서버의 상태와 어긋날 가능성이 생깁니다.",
    dependencyNote:
      "화면 코드는 서비스 워커의 존재를 모릅니다. 그래서 기존 코드를 거의 고치지 않고 얹을 수 있지만, 같은 이유로 문제가 생겼을 때 원인이 보이지 않습니다. '왜 옛 데이터가 보이지?'의 답이 화면 코드 어디에도 없고, 한 단계 아래의 가로채는 자리에 있기 때문입니다.",
    groups: [
      {
        shortLabel: "로컬 저장",
        label: "연결 없이도 남는 것",
        fromCol: 0,
        toCol: 1,
        fromRow: 2,
        toRow: 2,
        tone: "store",
      },
    ],
    altText:
      "4열 4행 그림입니다. 왼쪽 위는 평소처럼 fetch 를 부르는 화면, 오른쪽 위는 설치에서 대기를 거쳐 활성화에 이르는 생명주기입니다. 둘째 줄 전체가 요청을 가로채는 자리인 서비스 워커입니다. 셋째 줄 왼쪽에는 '연결 없이도 남는 것'으로 캐시 저장소와 보관함이 묶여 있고, 오른쪽에는 가끔 되는 것으로 표시된 네트워크가 있습니다. 서비스 워커는 캐시와 네트워크 중 하나를 먼저 보고, 실패하면 보관함에 넣었다가 연결되면 다시 보냅니다. 맨 아랫줄은 오래된 내용·저장 공간·디버깅이라는 대가이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "서비스 워커 등록",
      trace: [["page", "lifecycle"]],
      id: "register",
      title: "가로채는 자리를 등록합니다",
      actor: "화면",
      what: "서비스 워커 파일을 등록합니다. 이 한 번으로 이후 요청이 그곳을 거칩니다.",
      data: "스크립트 주소와 범위.",
      codeLocation: "애플리케이션 진입점",
      failure:
        "MDN 은 서비스 워커가 보안 컨텍스트에서만 사용 가능하다고 적고, 문서가 HTTPS 로 제공될 때이지만 브라우저가 http://localhost 도 보안 컨텍스트로 취급한다고 설명합니다. 그래서 HTTP 로 서비스되는 환경에서는 아예 동작하지 않습니다.",
      highlight: "page",
    },
    {
      action: "필수 파일 미리 저장",
      trace: [["sw", "cache"]],
      id: "install",
      title: "설치할 때 기본 파일을 미리 담습니다",
      actor: "서비스 워커",
      what: "화면을 띄우는 데 필요한 HTML·JS·CSS 를 캐시에 넣습니다.",
      data: "정적 파일 목록.",
      codeLocation: "install 이벤트 핸들러",
      failure:
        "목록에 빠진 파일이 하나라도 있으면 오프라인에서 화면이 반쪽만 뜹니다. 반대로 전부 담으면 첫 방문의 다운로드가 커집니다.",
      highlight: "cache",
    },
    {
      action: "활성화하며 이전 캐시 정리",
      trace: [["lifecycle", "sw"]],
      id: "activate",
      title: "활성화될 때 옛 캐시를 치웁니다",
      actor: "서비스 워커",
      what: "이전 버전이 쓰던 캐시를 지웁니다.",
      data: "캐시 이름 목록.",
      codeLocation: "activate 이벤트 핸들러",
      failure:
        "MDN 은 이 이벤트가 발생하는 지점이 일반적으로 옛 캐시와 이전 버전에 딸린 것들을 정리하기 좋은 때라고 적습니다. 치우지 않으면 저장 공간이 계속 쌓입니다. 또 web.dev 는 활성화 중에 fetch 같은 이벤트가 큐에 들어가므로 긴 활성화가 페이지 로드를 막을 수 있다고 경고합니다.",
      highlight: "lifecycle",
    },
    {
      action: "요청에 맞춰 캐시나 네트워크 선택",
      trace: [["page", "sw"], ["sw", "cache"], ["sw", "network"]],
      id: "intercept",
      title: "요청마다 전략을 고릅니다",
      actor: "서비스 워커",
      what: "요청의 종류를 보고 캐시 우선인지 네트워크 우선인지 정합니다.",
      data: "Request 와 Response.",
      codeLocation: "fetch 이벤트 핸들러",
      failure:
        "캐시를 먼저 조회하고 갱신하지 않으면 같은 주소에 저장한 응답을 계속 사용합니다. 자주 바뀌는 데이터에 이 전략을 쓰면 사용자가 옛 내용을 계속 보게 됩니다.",
      highlight: "sw",
    },
    {
      action: "연결이 돌아오면 보류한 쓰기 전송",
      trace: [["sw", "outbox"], ["outbox", "network"]],
      id: "write",
      title: "쓰기는 보관했다가 다시 보냅니다",
      actor: "서비스 워커 또는 화면",
      what: "실패한 저장을 버리지 않고 남겨 둡니다.",
      data: "보류 중인 작업.",
      codeLocation: "보관함",
      failure:
        "MDN 은 POST 같은 일부 요청 종류에는 캐싱이 결코 적절하지 않다고 적습니다. 쓰기는 캐시로 대신할 수 없고, 보관했다가 다시 보내는 동안 서버의 상태가 바뀌어 있을 수 있습니다.",
      highlight: "outbox",
    },
    {
      action: "저장된 내용과 동기화 상태 안내",
      trace: [],
      id: "tell",
      title: "지금 무엇을 보고 있는지 알립니다",
      actor: "화면",
      what: "오프라인 상태와 데이터의 시점을 사용자에게 보여 줍니다.",
      data: "연결 상태, 마지막 갱신 시각.",
      codeLocation: "화면 컴포넌트",
      failure:
        "web.dev 는 이 방식이 온라인 사용자에게는 가장 최신 내용을 주지만 오프라인 사용자는 더 오래된 캐시 버전을 받게 된다고 적습니다. 그 사실을 알리지 않으면 사용자는 옛 숫자를 보고 결정을 내립니다.",
      highlight: "risk",
    },
  ],

  directory: {
    tree: [
      { path: "public", depth: 0, kind: "dir" },
      {
        path: "sw.js",
        depth: 1,
        kind: "file",
        note: "루트에 두어야 전체를 가로챕니다.",
      },
      {
        path: "offline.html",
        depth: 1,
        kind: "file",
        note: "마지막 대비 화면.",
      },
      { path: "src", depth: 0, kind: "dir" },
      {
        path: "registerSW.ts",
        depth: 1,
        kind: "file",
        note: "등록과 업데이트 알림.",
      },
      {
        path: "offline/outbox.ts",
        depth: 1,
        kind: "file",
        note: "보류 중인 쓰기.",
      },
      {
        path: "offline/useOnline.ts",
        depth: 1,
        kind: "file",
        note: "연결 상태 표시.",
      },
      { path: "offline/OfflineBanner.tsx", depth: 1, kind: "file" },
    ],
    rationale: [
      {
        title: "sw.js 를 루트에 둔 이유",
        detail:
          "MDN 은 서비스 워커가 출처와 경로에 대해 등록된다고 적습니다. 파일이 놓인 경로가 가로챌 수 있는 범위를 정하므로, 하위 폴더에 두면 그 아래만 가로채게 됩니다. 애플리케이션 전체를 다루려면 루트에 있어야 합니다.",
        },
      {
        title: "오프라인 화면을 별도 파일로 둔 이유",
        detail:
          "캐시에도 없고 네트워크도 안 되는 요청이 반드시 생깁니다. 그때 브라우저의 기본 오류 화면을 보여 주면 사용자는 앱이 고장 난 것으로 받아들이지만, 우리가 만든 화면이 뜨면 '지금 연결이 없다'는 상황으로 이해합니다. 같은 실패를 전혀 다르게 경험하게 됩니다.",
      },
      {
        title: "보관함을 화면 쪽 코드로 둔 이유",
        detail:
          "서비스 워커는 DOM 에 접근할 수 없으므로 사용자에게 '보관됐다'고 알릴 수 없습니다. 보관 자체를 화면 쪽에서 하면 알림과 재시도 버튼을 바로 붙일 수 있고, 구조도 훨씬 단순해집니다.",
      },
    ],
    alternatives:
      "라이브러리(Workbox 등)가 전략과 캐시 정리를 대신해 주는 구성도 널리 쓰입니다. 직접 쓰면 동작이 투명하고 의존성이 없는 대신, 캐시 이름 관리와 전략 구현의 세부를 전부 맡게 됩니다. 어느 쪽이든 '무엇에 어떤 전략을 쓸지'는 직접 정해야 하며, 그 결정이 이 방식의 핵심입니다.",
    caveat:
      "파일 구조로는 가장 중요한 것이 보이지 않습니다 — 각 요청에 어떤 전략이 걸려 있는지입니다. 그것은 fetch 핸들러 안의 조건문에 흩어져 있고, 잘못 걸려 있어도 온라인에서는 멀쩡해 보입니다. 문제는 오프라인에서, 혹은 데이터가 바뀐 뒤에만 드러납니다. 그래서 전략 목록을 코드 상단에 표로 적어 두는 팀이 많습니다.",
  },

  code: {
    intro:
      "창고에서 쓰는 주문 관리 화면을 오프라인에서도 동작하게 만듭니다. 첫 번째 탭은 서비스 워커 자체 — 설치, 정리, 요청별 전략 — 이고, 두 번째 탭은 쓰기 보관과 사용자에게 상태를 알리는 부분입니다. 라이브러리 없이 표준 API 만 씁니다.",
    howToRun:
      "localhost에서 서비스 워커를 등록하고 정적 파일과 오프라인 페이지를 준비합니다. 쓰기 예제에는 요청 보관소 구현도 필요합니다. 브라우저 개발자 도구의 네트워크 탭에서 오프라인을 켠 뒤 새로고침하면 화면이 뜨는지 확인할 수 있고, 애플리케이션 탭에서 캐시 내용과 서비스 워커 상태를 볼 수 있습니다. 코드를 고쳤는데 반영되지 않는다면 옛 워커가 아직 활성 상태인 것이므로, 그 탭에서 강제 업데이트를 눌러야 합니다.",
    tracks: [
      {
        id: "sw",
        label: "서비스 워커",
        stack: "표준 Service Worker · Cache API",
        files: [
          {
            path: "public/sw.js — 설치와 정리",
            treePaths: ["public/sw.js"],
            lang: "javascript",
            highlightLines: [5, 18, 29, 30, 31, 32],
            highlightNote:
              "버전을 붙여 새 캐시를 만들고, 활성화할 때 이 앱의 이전 캐시만 삭제합니다.",
            code: `// 캐시 이름에 버전을 붙입니다.
// 이 이름이 바뀌면 새 캐시가 만들어지고,
// 아래 activate 에서 옛 것을 지웁니다.
// 버전을 올리는 것이 곧 "캐시를 비우는" 수단입니다.
const CACHE = 'oms-v3';

const SHELL = [
  '/',
  '/offline.html',
  '/assets/app.js',
  '/assets/app.css',
];

self.addEventListener('install', (event) => {
  // MDN 은 보통 서비스 워커가 install 이나 fetch
  // 이벤트 핸들러에서 자원을 캐시에 추가한다고 적습니다.
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // MDN 은 이 이벤트가 발생하는 지점이 일반적으로
      // 옛 캐시와 이전 버전에 딸린 것들을 정리하기 좋은 때라고
      // 적습니다. 치우지 않으면 버전마다 쌓이고,
      // 캐시는 저장 공간이 제한되어 있습니다.
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith('oms-') && n !== CACHE)
          .map((n) => caches.delete(n))
      );
      // 열려 있는 탭들을 이 워커가 맡습니다.
      await self.clients.claim();
    })()
  );
});`,
            does:
              "화면을 띄우는 데 필요한 파일을 설치 시점에 담고, 활성화될 때 옛 캐시를 지웁니다.",
            connects:
              "여기 담긴 파일들이 아래 fetch 핸들러에서 꺼내 쓰입니다.",
            principle:
              "오프라인에서 화면이 뜨려면 화면 자체가 먼저 캐시에 있어야 합니다. 데이터보다 이것이 먼저입니다.",
            production:
              "SHELL 목록을 손으로 적으면 파일 이름에 해시가 붙는 빌드에서 금세 어긋납니다. 빌드 도구가 목록을 생성하게 해야 합니다. 또 web.dev 는 활성화 중에 fetch 같은 이벤트가 큐에 들어가므로 긴 활성화가 페이지 로드를 막을 수 있다고 경고하므로, 여기서 무거운 작업을 하면 안 됩니다.",
          },
          {
            path: "public/sw.js — 요청별 전략",
            treePaths: ["public/sw.js"],
            lang: "javascript",
            highlightLines: [14, 19, 20, 21, 22],
            highlightNote:
              "이 표가 설계의 핵심입니다. 어떤 요청에 어떤 전략을 쓸지가 오프라인 동작의 거의 전부를 결정합니다.",
            code: `// ── 전략 표 ────────────────────────────────────────
//  정적 파일      캐시 우선      안 바뀜 (파일명에 해시)
//  주문 목록      네트워크 우선  최신이 중요, 끊기면 옛것
//  상품 이미지    캐시 우선      바뀌어도 큰일 아님
//  쓰기(POST/PUT) 네트워크 전용  캐시로 대신할 수 없음 —
//                                MDN 도 POST 같은 요청에는
//                                캐싱이 결코 적절하지 않다고 적음
// ───────────────────────────────────────────────────

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // 쓰기는 가로채지 않습니다. 실패는 화면 쪽에서 다룹니다.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(cacheFirst(request));
  }
});

// MDN 은 캐시 우선을 캐시에서 자원을 찾아 있으면 돌려주고,
// 없으면 네트워크로 가서 성공하면 다음을 위해
// 캐시에 담는 방식이라고 설명합니다.
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const res = await fetch(request);
    const cache = await caches.open(CACHE);
    if (res.ok) await cache.put(request, res.clone());
    return res;
  } catch {
    return caches.match('/offline.html');
  }
}

// 네트워크 우선은 그 반대입니다.
// web.dev 는 이 방식이 온라인 사용자에게는 가장 최신 내용을 주지만
// 오프라인 사용자는 더 오래된 캐시 버전을 받게 된다고 적습니다.
async function networkFirst(request) {
  try {
    const res = await fetch(request);
    const cache = await caches.open(CACHE);
    if (res.ok) await cache.put(request, res.clone());
    return res;
  } catch {
    const cached = await caches.match(request);
    if (cached) {
      // 캐시에서 왔다는 사실을 화면이 알 수 있게 표시합니다.
      // 이게 없으면 사용자는 옛 숫자를 최신으로 믿습니다.
      const copy = new Response(cached.body, cached);
      copy.headers.set('X-From-Cache', '1');
      return copy;
    }
    return new Response(JSON.stringify({ offline: true }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}`,
            does:
              "요청의 종류에 따라 캐시 우선과 네트워크 우선을 나눠 적용하고, 둘 다 실패했을 때의 대비까지 정합니다.",
            connects:
              "화면의 fetch 호출이 전부 이곳을 거칩니다. 화면 코드는 바뀌지 않습니다.",
            principle:
              "전략은 요청마다 다릅니다. 하나의 규칙을 전체에 적용하면 어느 쪽이든 문제가 생깁니다.",
            production:
              "캐시를 먼저 조회하고 갱신하지 않으면 같은 주소에 저장한 응답을 계속 사용합니다. 그래서 캐시 우선은 파일 이름에 해시가 붙어 내용이 바뀌면 주소도 바뀌는 자원에만 안전합니다. 또 응답에 로그인 상태 같은 사용자별 정보가 섞여 있으면 캐시에 넣어서는 안 됩니다 — web.dev 도 캐시에 들어가면 말이 되지 않는 상태 데이터가 포함될 수 있다고 경고합니다.",
          },
        ],
      },
      {
        id: "writes",
        label: "쓰기 보관과 상태 알림",
        stack: "IndexedDB · React",
        files: [
          {
            path: "src/offline/outbox.ts",
            lang: "typescript",
            highlightLines: [18, 19, 22, 38, 43],
            highlightNote:
              "실패를 버리지 않고 남기는 부분과, 그 사실을 사용자에게 알리는 부분입니다.",
            code: `// 쓰기는 캐시로 대신할 수 없습니다.
// 그래서 "실패했지만 잃지는 않았다"를 만들어야 합니다.
// web.dev 는 서비스 워커가 이메일을 IndexedDB 아웃박스에
// 저장하는 쪽으로 물러설 수 있다고 적고,
// 전송은 실패했지만 데이터는 성공적으로 보관되었다고
// 페이지에 알리는 식으로 응답한다고 설명합니다.
export async function saveTracking(orderId, code) {
  const body = { id: crypto.randomUUID(), orderId, code, at: Date.now() };

  try {
    const response = await fetch(\`/api/orders/\${orderId}/tracking\`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': body.id },
      body: JSON.stringify(body),
    });
    if (!response.ok) return { status: 'rejected', code: response.status };
    return { status: 'sent' };
  } catch {
    await putInOutbox(body);
    // "실패"가 아니라 "보관됨"으로 알립니다.
    // 사용자가 다시 입력하지 않아도 된다는 뜻이기 때문입니다.
    return { status: 'queued' };
  }
}

// 연결이 돌아오면 보관함을 비웁니다.
window.addEventListener('online', flushOutbox);

async function flushOutbox() {
  for (const item of await readOutbox()) {
    try {
      const response = await fetch(\`/api/orders/\${item.orderId}/tracking\`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          // 같은 작업이 두 번 전송될 수 있습니다.
          // 서버가 중복을 알아볼 수 있게 키를 함께 보냅니다.
          'Idempotency-Key': item.id,
        },
        body: JSON.stringify(item),
      });
      if (!response.ok) break; // 오류 응답은 보관하고 원인을 확인한다.
      await removeFromOutbox(item.id);
    } catch {
      break;   // 아직 안 됨. 다음 기회에.
    }
  }
}`,
            does:
              "저장이 실패하면 보관해 두고, 연결이 돌아오면 순서대로 다시 보냅니다.",
            connects:
              "화면은 '보관됨' 상태를 받아 사용자에게 표시합니다.",
            principle:
              "오프라인에서 지켜야 할 것은 화면이 뜨는 것만이 아니라 사용자가 한 일이 남는 것입니다.",
            production:
              "fetch는 HTTP 오류 응답에서도 완료됩니다. 여기서는 최초 HTTP 오류를 호출자에게 알리고 재전송 오류가 나면 큐를 멈춥니다. 실제로는 일시적 오류의 재시도와 충돌 항목의 분리 처리가 필요합니다. 보관하는 동안 서버의 상태가 바뀌어 있을 수 있고, 그러면 나중에 보낸 값이 다른 사람의 수정을 덮어씁니다. 중복 키만으로는 그것을 막지 못하므로 — 어떤 값이 이기는가 — 를 업무 규칙으로 정해야 합니다. 또 보관함에 든 내용이 오래되면 보낼지 버릴지도 정해야 하고, 사용자가 보관 중인 항목을 보고 취소할 수 있어야 합니다.",
          },
          {
            path: "src/offline/OfflineBanner.tsx",
            lang: "tsx",
            highlightLines: [12, 16, 17, 18, 20, 23, 26, 27],
            highlightNote:
              "지금 보고 있는 것이 언제 것인지 알리는 부분입니다. 오프라인 동작의 절반은 이 정직함입니다.",
            code: `// 오프라인에서 "잘 동작하는 것처럼 보이는" 화면이
// 가장 위험합니다. 사용자가 옛 숫자를 보고 결정하기 때문입니다 —
// web.dev 도 이 방식이 온라인 사용자에게는 가장 최신 내용을 주지만
// 오프라인 사용자는 더 오래된 캐시 버전을 받게 된다고 적습니다.
// 그래서 상태와 시점을 반드시 보여 줍니다.
export function OfflineBanner({ lastSyncedAt, queuedCount }) {
  const online = useOnline();
  if (online && queuedCount === 0) return null;

  return (
    // 색만으로 구분하지 않습니다. 아이콘과 글로 함께 알립니다.
    <div role="status" className="banner">
      {!online && (
        <p>
          <OfflineIcon aria-hidden="true" />
          오프라인입니다. 보고 계신 내용은{' '}
          <time dateTime={new Date(lastSyncedAt).toISOString()}>
            {formatRelative(lastSyncedAt)}
          </time>{' '}
          기준입니다.
        </p>
      )}
      {queuedCount > 0 && (
        <p>
          <QueueIcon aria-hidden="true" />
          저장 대기 중인 변경 {queuedCount}건이 있습니다.
          연결되면 자동으로 전송됩니다.
        </p>
      )}
    </div>
  );
}`,
            does:
              "연결 상태와 데이터의 시점, 보류 중인 변경 수를 사용자에게 알립니다.",
            connects:
              "보관함의 개수와 마지막 갱신 시각을 받아 보여 줍니다.",
            principle:
              "오프라인에서 보여 주는 것은 '최신'이 아니라 '마지막으로 본 것'입니다. 그 차이를 숨기지 않습니다.",
            production:
              "브라우저가 알려 주는 온라인 상태는 실제 연결 가능 여부와 다를 수 있습니다. 신호는 잡히지만 서버에 닿지 않는 상태가 흔하므로, 실제 요청의 성공 여부를 함께 보는 편이 정확합니다. 또 role=\"status\" 로 알리되 화면이 바뀔 때마다 반복해서 읽히지 않도록 내용 갱신 빈도를 조절해야 합니다.",
          },
        ],
      },
    ],
    omitted: [
      "백그라운드 동기화 API 를 이용한 재전송",
      "푸시 알림",
      "서버와의 충돌 해결 전략(최종 승자, 병합 등)",
      "저장 공간 할당량 관리와 사용자 안내",
      "서비스 워커 업데이트를 사용자에게 알리고 적용하는 흐름",
    ],
  },

  changes: [
    {
      id: "stale-data",
      label: "오래된 목록",
      trigger:
        "사용자가 '목록이 어제 것'이라고 말합니다. 온라인인데도 그렇습니다.",
      before:
        "주문 목록에 캐시 우선 전략을 걸어 두었습니다.",
      impactPoint:
        "그 경로만 네트워크 우선으로 바꿉니다. 전략은 요청마다 다릅니다.",
      touched: [
        { path: "public/sw.js", why: "해당 경로의 전략을 바꿉니다." },
        { path: "CACHE 버전", why: "옛 응답을 비웁니다." },
      ],
      untouched: [
        { path: "화면 코드", why: "그대로입니다." },
      ],
      caveat:
        "전략을 바꾸더라도 저장된 응답이 자동으로 사라지지는 않습니다. 오래된 항목을 삭제하거나 갱신하고 오프라인 화면에는 마지막 동기화 시각을 표시합니다.",
      condition:
        "새 서비스 워커가 활성화된 뒤에야 적용됩니다. 탭이 열려 있으면 미뤄집니다.",
      versus:
        "서비스 워커가 없었다면 이 문제도 없지만 오프라인 동작도 없었습니다.",
    },
    {
      id: "update-stuck",
      label: "업데이트 대기",
      trigger:
        "코드를 배포했는데 일부 사용자에게 옛 화면이 계속 보입니다.",
      before:
        "새 서비스 워커가 설치만 되고 활성화되지 않은 상태였습니다.",
      impactPoint:
        "업데이트가 있음을 알리고 사용자가 적용을 누르게 합니다.",
      touched: [
        { path: "src/registerSW.ts", why: "업데이트 감지와 알림을 넣습니다." },
        { path: "public/sw.js", why: "지시를 받으면 대기를 건너뜁니다." },
      ],
      untouched: [
        { path: "전략 코드", why: "그대로입니다." },
      ],
      caveat:
        "MDN 은 기존 서비스 워커가 있으면 새 버전이 백그라운드에서 설치되지만 아직 활성화되지 않으며, 옛 워커를 쓰는 페이지가 더 이상 남아 있지 않을 때에만 활성화된다고 적습니다. 대기를 건너뛰게 할 수도 있지만, 그러면 열려 있는 탭이 쓰던 코드와 새 워커가 섞이는 순간이 생깁니다. 사용자에게 알리고 다시 불러오게 하는 쪽이 대개 안전합니다.",
      condition:
        "사용자가 탭을 모두 닫거나 명시적으로 적용해야 바뀝니다.",
      versus:
        "일반 웹 페이지였다면 새로고침 한 번으로 끝났을 일입니다.",
    },
    {
      id: "conflict",
      label: "수정 충돌",
      trigger:
        "두 직원이 오프라인에서 같은 주문의 송장 번호를 각각 수정했습니다.",
      before:
        "연결되는 순서대로 전송되어 나중 것이 앞 것을 덮어썼습니다.",
      impactPoint:
        "수정 시각만으로 순서를 판단하기 어렵습니다. 편집을 시작한 버전과 서버 버전을 비교하고 충돌이 나면 사용자가 해결하도록 합니다.",
      touched: [
        { path: "src/offline/outbox.ts", why: "기준 버전과 요청 ID를 저장하고 충돌한 항목을 대기열에 남깁니다." },
        { path: "서버 API", why: "저장 시점에 기준 버전을 원자적으로 비교하고 불일치하면 충돌을 알립니다." },
        { path: "송장 편집 화면", why: "저장된 값과 새 입력을 보여 주고 어느 값을 사용할지 확인합니다." },
      ],
      untouched: [
        { path: "public/sw.js", why: "캐시 전략과 무관합니다." },
      ],
      caveat:
        "여기는 기술로 풀리는 문제가 아닙니다. 보관해 두었다가 보내는 순간 '마지막으로 본 상태'와 '지금 서버의 상태'가 다를 수 있고, 무엇이 옳은지는 업무가 정합니다. 오프라인 쓰기를 허용하기로 했다면 이 규칙을 먼저 정해야 하며, 정하지 않은 채로 열면 조용한 데이터 손실이 쌓입니다.",
      condition:
        "쓰기를 오프라인에서 허용할 때만 생기는 문제입니다. 읽기만 지원하면 없습니다.",
      versus:
        "온라인에서도 동시 편집은 발생합니다. 오프라인에서는 변경을 보관한 시간이 길어져 충돌을 발견하는 시점이 늦어질 수 있습니다.",
    },
  ],

  pros: [
    {
      claim: "연결이 없어도 화면이 뜹니다",
      because:
        "MDN 은 fetch 이벤트를 듣는 것으로 서비스 워커가 요청을 가로채 맞춤 Response 를 돌려줄 수 있다고 설명합니다. 화면 파일을 캐시에서 꺼내면 네트워크가 없어도 애플리케이션이 시작됩니다.",
      unless:
        "첫 방문에는 적용되지 않습니다. 한 번은 온라인이어야 합니다.",
    },
    {
      claim: "느린 연결에서도 즉시 보입니다",
      because:
        "캐시에서 먼저 꺼내면 네트워크 왕복을 기다리지 않습니다.",
      unless:
        "그만큼 옛 내용을 보여 주게 됩니다. 무엇을 그렇게 할지 골라야 합니다.",
    },
    {
      claim: "사용자가 한 일이 사라지지 않습니다",
      because:
        "실패한 쓰기를 보관해 두면 다시 입력할 필요가 없습니다.",
      unless:
        "보관과 재전송 사이에 충돌이 생길 수 있고, 그 규칙은 직접 정해야 합니다.",
    },
    {
      claim: "애플리케이션 코드를 거의 고치지 않습니다",
      because:
        "가로채는 자리가 화면 아래에 생기므로 기존 fetch 호출은 그대로입니다.",
      unless:
        "같은 이유로 문제가 생겼을 때 화면 코드에서는 원인이 보이지 않습니다.",
    },
  ],

  cons: [
    {
      claim: "오래된 내용을 보여 주게 됩니다",
      because:
        "MDN 은 주된 단점이 물론 최신성이라고 적으며 최신이어야 하는 자원에는 캐싱이 덜 적합하다고 설명합니다.",
      unless:
        "요청마다 전략을 나누고 시점을 표시하면 완화됩니다. 없앨 수는 없습니다.",
    },
    {
      claim: "업데이트가 즉시 반영되지 않습니다",
      because:
        "MDN 은 옛 서비스 워커를 쓰는 페이지가 더 이상 남아 있지 않을 때에만 새 버전이 활성화된다고 적습니다.",
      unless:
        "대기를 건너뛰게 할 수 있지만, 열려 있는 탭의 코드와 섞이는 위험이 생깁니다.",
    },
    {
      claim: "저장 공간이 보장되지 않습니다",
      because:
        "MDN 은 캐시의 저장 공간이 제한되어 있어 한도를 넘으면 브라우저가 앱의 캐시 데이터를 쫓아낼 수 있다고 적고, 사용자가 언제든 앱의 캐시를 지울 수 있다고도 설명합니다.",
      unless:
        "MDN 은 실제로 캐시 데이터가 쫓겨나는 일이 매우 드물다고 덧붙입니다. 그래도 없을 수 있다고 가정하고 만들어야 합니다.",
    },
    {
      claim: "디버깅이 어렵습니다",
      because:
        "가로채는 자리가 화면 코드 밖에 있고, 옛 워커가 계속 동작하는 상태가 흔합니다.",
      unless:
        "개발자 도구에서 상태와 캐시를 볼 수 있습니다. 보는 법을 알아야 합니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "연결이 불안정한 곳에서 쓰는 업무 화면일 때",
        why:
          "창고, 현장, 이동 중처럼 끊김이 일상인 환경에서는 이 방식이 있고 없고가 사용 가능 여부를 가릅니다.",
      },
      {
        case: "같은 화면을 반복해서 여는 도구일 때",
        why:
          "두 번째 방문부터 즉시 뜹니다. 하루에 수십 번 여는 화면이라면 체감 차이가 큽니다.",
      },
      {
        case: "설치형 앱처럼 쓰이기를 바랄 때",
        why:
          "연결이 없어도 열리는 것이 설치형과 웹을 가르는 가장 큰 차이 중 하나입니다.",
      },
    ],
    overkillWhen: [
      {
        case: "항상 최신이어야 하는 화면일 때",
        why:
          "재고 수량이나 잔액처럼 옛 값이 해로운 데이터는 캐시에서 보여 주면 안 됩니다.",
      },
      {
        case: "한 번 보고 떠나는 페이지일 때",
        why:
          "재방문이 없으면 캐시가 쓰일 일이 없습니다. 첫 방문 비용만 늘어납니다.",
      },
      {
        case: "업데이트 주기가 아주 잦을 때",
        why:
          "생명주기 때문에 반영이 늦어지는 문제가 계속 따라다닙니다.",
      },
    ],
    teamNeeds:
      "요청마다 전략을 정하고 그 목록을 유지할 사람이 필요합니다. 새 API 가 추가될 때 전략을 정하지 않으면 기본 동작이 적용되고, 그것이 잘못된 선택일 수 있는데 온라인에서는 드러나지 않습니다. 또 오프라인 쓰기를 허용한다면 충돌 규칙을 업무 쪽과 함께 정해야 합니다 — 이것은 개발 결정이 아니라 업무 결정이고, 정하지 않은 채로 열면 조용한 데이터 손실이 쌓입니다. 마지막으로 배포할 때마다 '사용자가 새 버전을 언제 받는가'를 신경 써야 합니다.",
    smallProjectCost:
      "모든 화면에 들일 것이 아닙니다. 끊김이 실제 문제인 화면 — 그런 환경에서 쓰이는 몇 개 — 에만 적용하고 나머지는 평소대로 두는 편이 현실적입니다. 전부에 적용하면 전략 관리와 업데이트 반영 문제가 모든 화면으로 번지는데, 대부분의 화면은 그 비용을 치를 이유가 없습니다.",
  },

  misconceptions: [
    {
      claim: "서비스 워커를 등록하면 자동으로 오프라인에서 동작한다.",
      verdict: "아니요",
      explanation:
        "등록은 가로챌 자리를 만들 뿐이고, 무엇을 캐시에 넣고 어떤 요청에 어떤 전략을 쓸지는 전부 직접 적어야 합니다. 아무것도 적지 않으면 오프라인 동작은 전혀 생기지 않습니다. MDN 도 보통 서비스 워커가 install 이나 fetch 이벤트 핸들러에서 자원을 캐시에 추가한다고 설명하는데, 그 핸들러를 쓰는 것이 곧 설계 작업입니다.",
    },
    {
      claim: "캐시에서 보여 주면 사용자는 알 필요가 없다.",
      verdict: "아니요",
      explanation:
        "오프라인에서 가장 위험한 것은 화면이 '잘 동작하는 것처럼 보이는' 상태입니다. web.dev 는 이 방식이 온라인 사용자에게는 가장 최신 내용을 주지만 오프라인 사용자는 더 오래된 캐시 버전을 받게 된다고 적습니다. 사용자가 그 사실을 모르면 옛 숫자를 보고 결정하고, 그 결정의 결과는 되돌리기 어렵습니다. 상태와 시점을 보여 주는 것이 기능의 일부입니다.",
    },
    {
      claim: "배포하면 사용자가 바로 새 버전을 쓴다.",
      verdict: "아니요",
      explanation:
        "MDN 은 기존 서비스 워커가 있으면 새 버전이 백그라운드에서 설치되지만 아직 활성화되지 않으며, 옛 워커를 쓰는 페이지가 더 이상 남아 있지 않을 때에만 활성화된다고 적습니다. 탭을 계속 열어 두는 사용자에게는 옛 버전이 며칠씩 돌 수 있습니다. 대기를 건너뛰는 방법도 있지만 열려 있는 탭의 코드와 새 워커가 섞이는 위험이 있어, 사용자에게 알리고 다시 불러오게 하는 쪽이 대개 안전합니다.",
    },
    {
      claim: "모든 요청을 캐시해 두면 가장 빠르다.",
      verdict: "아니요",
      explanation:
        "두 가지가 틀립니다. 첫째, MDN 은 POST 같은 일부 요청에는 캐싱이 결코 적절하지 않다고 적습니다. 둘째, 응답에 로그인 상태 같은 사용자별 정보가 섞여 있으면 다른 맥락에서 꺼내 쓸 때 말이 되지 않습니다 — web.dev 도 캐시에 들어가면 말이 되지 않는 상태 데이터가 포함될 수 있다고 경고합니다. 게다가 저장 공간은 무한하지 않아서, 같은 문서가 출처의 저장 공간을 부풀리지 않도록 주의해야 한다고 적습니다.",
    },
    {
      claim: "캐시에 넣어 두면 데이터가 안전하게 남는다.",
      verdict: "아니요",
      explanation:
        "MDN 은 캐시의 저장 공간이 제한되어 있어 한도를 넘으면 브라우저가 앱의 캐시 데이터를 쫓아낼 수 있다고 적고, 사용자가 언제든 앱의 캐시를 지울 수 있으며 브라우저나 사용자에 의해 캐시가 비워지는 일이 가능하다고 설명합니다. 실제로 쫓겨나는 일은 매우 드물다고 덧붙이지만, 드문 것과 없는 것은 다릅니다. 캐시는 성능과 가용성을 위한 사본이지 원본을 두는 곳이 아닙니다.",
    },
  ],

  related: [
    {
      slug: "server-state",
      relation: "조합. 서버 데이터의 캐시 정책과 짝이 맞아야 합니다.",
    },
    {
      slug: "progressive-enhancement",
      relation: "같은 태도. 기준선을 먼저 보장하고 그 위에 더합니다.",
    },
    {
      slug: "csr-spa",
      relation: "전제. 셸을 먼저 띄우는 구조와 잘 맞습니다.",
    },
    {
      slug: "static-rendering",
      relation:
        "비교. 미리 만들어 두는 발상이 같지만, 두는 곳이 서버와 브라우저로 다릅니다.",
    },
    {
      slug: "event-driven",
      relation:
        "연결. 보관했다가 나중에 보내는 구조가 메시지 큐와 닮아 있습니다.",
    },
  ],

  takeaways: [
    "서비스 워커는 애플리케이션과 네트워크 사이에 앉는 프록시입니다. 그 자리에서 무엇을 돌려줄지 전부 직접 정합니다.",
    "오프라인에서 화면이 뜨려면 데이터보다 화면 파일 자체가 먼저 캐시에 있어야 합니다.",
    "전략은 요청마다 다릅니다. 안 바뀌는 파일은 캐시 우선, 최신이 중요한 데이터는 네트워크 우선입니다.",
    "쓰기는 캐시로 대신할 수 없습니다. 보관했다가 다시 보내야 하고, 그러면 충돌 규칙을 업무가 정해야 합니다.",
    "지금 보고 있는 것이 언제 것인지 알리지 않으면, 잘 동작하는 것처럼 보이는 화면이 가장 위험합니다.",
  ],

  quiz: [
    {
      question:
        "주문 목록에 캐시 우선 전략을 걸었더니 온라인에서도 어제 데이터가 보입니다. 왜일까요?",
      options: [
        "브라우저 캐시가 꼬였기 때문입니다",
        "캐시에 응답이 있으면 서버에 최신 상태를 묻지 않고 저장된 응답을 반환하기 때문입니다",
        "네트워크가 느려서입니다",
        "서버가 잘못된 헤더를 보내서입니다",
      ],
      answerIndex: 1,
      explanation:
        "캐시 우선 전략에 갱신이나 만료 규칙이 없으면 같은 주소에서 오래된 응답을 계속 읽습니다. 주문 목록은 네트워크를 먼저 요청하고 연결이 끊겼을 때만 사본과 마지막 갱신 시각을 보여 줄 수 있습니다. 기존 항목을 직접 삭제하거나 교체할 수도 있습니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
    {
      question:
        "오프라인에서 송장 번호를 저장하려 했습니다. 어떻게 다루는 것이 좋을까요?",
      options: [
        "요청을 캐시해 두었다가 재생합니다",
        "보관함에 남기고 '보관됨'으로 알린 뒤, 연결되면 중복 방지 키와 함께 다시 보냅니다",
        "오류를 띄우고 다시 입력하게 합니다",
        "로컬 스토리지에 저장하고 끝냅니다",
      ],
      answerIndex: 1,
      explanation:
        "MDN 은 POST 같은 일부 요청 종류에는 캐싱이 결코 적절하지 않다고 적습니다. 쓰기는 캐시로 대신할 수 없고, web.dev 가 설명하듯 보관함에 저장한 뒤 전송은 실패했지만 데이터는 보관되었다고 알리는 쪽이 사용자에게 의미 있습니다. 다만 다시 보내는 사이에 서버 상태가 바뀌어 있을 수 있으므로, 중복 방지 키만으로는 부족하고 어떤 값이 이기는지를 업무 규칙으로 정해야 합니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "서비스 워커 코드를 고쳐 배포했는데 일부 사용자에게 옛 동작이 그대로입니다. 가장 가능성 높은 이유는 무엇일까요?",
      options: [
        "CDN 캐시가 남아 있어서입니다",
        "새 워커가 설치만 되고 대기 중이기 때문입니다 — 옛 워커를 쓰는 페이지가 남아 있으면 활성화되지 않습니다",
        "HTTPS 설정이 잘못되어서입니다",
        "브라우저가 서비스 워커를 지원하지 않아서입니다",
      ],
      answerIndex: 1,
      explanation:
        "MDN 은 기존 서비스 워커가 있으면 새 버전이 백그라운드에서 설치되지만 아직 활성화되지 않으며, 옛 서비스 워커를 쓰는 페이지가 더 이상 로드되어 있지 않을 때에만 활성화된다고 적습니다. 탭을 계속 열어 두는 사용자에게는 옛 버전이 오래 남을 수 있습니다. 대기를 건너뛰게 할 수도 있지만 열려 있는 탭의 코드와 섞이는 위험이 있어, 업데이트를 알리고 다시 불러오게 하는 쪽이 대개 안전합니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
  ],

  sources: [
    {
      title: "Using the Fetch API",
      author: "MDN Web Docs",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
      helpsWith: "네트워크 오류와 HTTP 오류를 구분하고 응답 상태를 검사하는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Service Worker API",
      author: "MDN Web Docs",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API",
      helpsWith: "서비스 워커의 설치, 활성화, 요청 가로채기와 제어 범위를 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Caching (Progressive web apps)",
      author: "MDN Web Docs",
      url: "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching",
      helpsWith: "캐시 우선과 네트워크 우선 등 응답을 선택하고 갱신하는 전략을 비교합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "The Offline Cookbook",
      author: "Jake Archibald (web.dev)",
      url: "https://web.dev/articles/offline-cookbook",
      helpsWith: "오프라인 환경에서 자원을 미리 저장하거나 요청할 때 저장하는 여러 전략을 다룹니다.",
      checkedOn: "2026-12-15",
      kind: "기술 문서",
    },
  ],
};
