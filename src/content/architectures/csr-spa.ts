import type { Architecture } from "../types";

export const csrSpa: Architecture = {
  slug: "csr-spa",
  title: "클라이언트 렌더링과 단일 페이지 앱",
  englishTitle: "CSR · Single-Page Application",
  domain: "frontend",
  category: "rendering",
  difficulty: "intro",
  concern: "deployment",
  readingMinutes: 18,

  oneLiner:
    "CSR은 브라우저에서 화면을 만드는 방식이고, SPA는 문서를 새로 받지 않고 화면을 전환하는 앱 구조입니다. 여기서는 두 방식을 함께 사용합니다.",
  solves:
    "화면을 옮길 때마다 서버에서 문서를 새로 받아 전체를 다시 그리느라, 공통 영역까지 깜빡이고 입력 중이던 상태가 사라지는 상황을 해결합니다.",
  coreIdea:
    "서버에서 첫 화면을 그린 앱도 이후 전환을 브라우저가 맡으면 SPA로 동작할 수 있습니다. 이 예제는 첫 화면부터 자바스크립트로 그리고 주소와 방문 기록에 맞춰 주문 목록과 상세를 전환합니다.",
  classificationNote:
    "이것은 '어디서 HTML 을 만드는가'에 대한 선택이지 프레임워크의 종류가 아닙니다. 같은 React 앱도 서버에서 그려 보낼 수 있고, 같은 단일 페이지 앱도 첫 화면만 서버에서 그릴 수 있습니다.",
  combinesWith: [
    {
      slug: "server-state",
      note: "거의 필수. 화면 전환마다 서버를 다시 부르게 되므로 캐시가 있어야 합니다.",
    },
    {
      slug: "ssr",
      note: "조합. 첫 화면만 서버에서 그리고 그 뒤는 클라이언트가 맡는 구성이 흔합니다.",
    },
    {
      slug: "progressive-enhancement",
      note: "보완. JavaScript 가 전제인 구조라, 그렇지 않은 경우를 어디까지 받칠지 정해야 합니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 화면에서 목록 → 상세 → 목록으로 오가는 일이 하루에 수백 번입니다. 서버가 문서를 새로 보내는 방식이라 그때마다 상단 바와 좌측 메뉴까지 전부 다시 그려지고, 화면이 한 번 하얘집니다. 목록에서 걸어 둔 필터와 스크롤 위치는 상세에 갔다 오면 사라져 있고, 검색어를 입력하다 다른 탭을 눌렀다 돌아오면 입력창이 비어 있습니다.",
    badCode: {
      lang: "html",
      caption:
        "링크마다 문서가 통째로 바뀌는 구조. 바뀌지 않는 영역까지 매번 다시 받고 다시 그립니다.",
      code: `<!-- /orders -->
<!DOCTYPE html>
<html lang="ko">
  <head>
    <link rel="stylesheet" href="/app.css" />
  </head>
  <body>
    <header>상단 바 · 로고 · 알림</header>
    <nav>좌측 메뉴 — 20개 항목</nav>

    <main>
      <h1>주문 목록</h1>
      <!-- 필터와 스크롤 위치는 이 문서가 사라지면 함께 사라집니다 -->
      <a href="/orders/A-1024">A-1024 상세 보기</a>
    </main>
  </body>
</html>

<!-- /orders/A-1024 로 이동하면
     상단 바도, 좌측 메뉴 20개도, 스타일시트 적용도
     전부 처음부터 다시 일어납니다.
     바뀐 것은 main 안쪽뿐인데 말입니다. -->`,
    },
    painPoints: [
      {
        title: "바뀌지 않는 영역까지 매번 다시 그립니다",
        detail:
          "상단 바와 좌측 메뉴는 화면이 바뀌어도 그대로인데, 문서가 교체되므로 다시 만들어집니다. 화면이 한 번 비는 순간이 생기고, 자주 오가는 작업일수록 누적됩니다.",
      },
      {
        title: "화면에 쌓아 둔 상태가 사라집니다",
        detail:
          "걸어 둔 필터, 스크롤 위치, 입력 중이던 글자, 열어 둔 패널 — 전부 문서에 매여 있습니다. 문서가 바뀌면 함께 없어지고, 유지하려면 주소나 저장소에 일일이 옮겨 두어야 합니다.",
      },
      {
        title: "같은 데이터를 반복해서 받습니다",
        detail:
          "상세에 갔다 목록으로 돌아오면 같은 주문 목록을 서버가 다시 만들어 보냅니다. 방금 본 것인데도 브라우저에는 남아 있지 않습니다.",
      },
      {
        title: "전환 중에 할 수 있는 일이 없습니다",
        detail:
          "서버가 다음 문서를 만드는 동안 사용자는 기다리기만 합니다. '불러오는 중'을 보여 주거나, 일부만 먼저 바꾸거나, 전환을 취소하는 것이 모두 불가능합니다.",
      },
    ],
    resolution:
      "MDN 은 단일 페이지 앱을 웹 문서 하나만 불러온 뒤 Fetch 같은 JavaScript API 로 그 문서의 본문 내용을 갱신하는 구현 방식이라고 설명합니다. 문서를 바꾸지 않으므로 상단 바와 메뉴는 그대로 남고, 화면에 쌓아 둔 상태도 유지됩니다. 대신 주소를 바꾸는 일, 뒤로 가기를 처리하는 일, 전환 중 표시를 보여 주는 일이 전부 내 몫이 됩니다 — 원래 브라우저가 공짜로 해 주던 것들입니다.",
  },

  components: [
    {
      name: "껍데기 문서 (App shell)",
      role:
        "딱 한 번 받는 HTML 입니다. 보통 비어 있는 div 하나와 스크립트 태그가 전부입니다.",
      notResponsibleFor: [
        "화면의 내용 — 전부 JavaScript 가 만듭니다",
        "검색 엔진이 읽을 본문",
      ],
      connects:
        "스크립트를 불러오고, 그 스크립트가 빈 자리를 채웁니다.",
      inOms:
        "index.html 하나. 주문 목록이든 상세든 같은 문서를 받습니다.",
    },
    {
      name: "라우터 (Router)",
      role:
        "주소를 보고 어떤 화면을 그릴지 정합니다. 서버가 아니라 브라우저 안에서 동작합니다.",
      notResponsibleFor: [
        "서버에 요청을 보내는 일 — 주소만 바꿉니다",
      ],
      connects:
        "History API 로 주소를 바꾸고, 뒤로 가기 이벤트를 듣습니다. 화면 컴포넌트를 고릅니다.",
      inOms:
        "/orders 면 목록을, /orders/A-1024 면 상세를 그립니다. 문서는 바뀌지 않습니다.",
    },
    {
      name: "데이터 가져오기",
      role:
        "화면이 뜬 뒤에 서버에서 데이터를 받아옵니다. HTML 이 아니라 데이터만 오갑니다.",
      notResponsibleFor: [
        "화면을 그리는 일",
      ],
      connects:
        "서버의 데이터 엔드포인트를 부르고, 결과를 화면에 넘깁니다.",
      inOms:
        "GET /api/orders 가 JSON 을 돌려주고, 브라우저가 그것으로 표를 그립니다.",
    },
    {
      name: "자바스크립트 묶음 (Bundle)",
      role:
        "화면을 그리는 코드 전부입니다. 첫 화면이 보이기 전에 받아서 실행해야 합니다.",
      notResponsibleFor: [],
      connects:
        "껍데기 문서가 불러옵니다. 커질수록 첫 화면까지의 시간이 길어집니다.",
      inOms:
        "주문 목록만 보려는 사람도 상세·설정·통계 화면의 코드까지 함께 받게 되기 쉽습니다.",
    },
    {
      name: "서버가 내주지 않게 된 것들",
      role:
        "원래 서버와 브라우저가 해 주던 일 — 주소 처리, 뒤로 가기, 전환 표시, 접근성 알림 — 이 전부 앱의 책임이 됩니다.",
      notResponsibleFor: [],
      connects:
        "라우터와 화면 코드가 직접 다뤄야 합니다. 빠뜨리면 조용히 망가집니다.",
      inOms:
        "화면이 바뀌었는데 제목이 그대로이거나, 스크린리더가 전환을 알려 주지 않는 문제가 여기서 나옵니다.",
    },
  ],

  diagram: {
    runtimeHeading: "첫 문서를 받은 뒤에는 브라우저가 화면을 교체합니다.",
    dependencyHeading: "초기 문서가 불러온 JS 안에 라우터와 화면 코드가 있습니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "client",
        id: "browser",
        label: "브라우저",
        sublabel: "첫 요청",
        kind: "external",
        col: 0,
        row: 0,
        detail:
          "문서를 한 번만 요청합니다. 그 뒤로는 이 문서가 끝까지 유지됩니다.",
      },
      {
        icon: "file",
        id: "shell",
        label: "껍데기 문서",
        shortLabel: "첫 문서",
        sublabel: "빈 div + script",
        kind: "inbound",
        col: 1,
        row: 0,
        detail:
          "내용이 거의 없습니다. 받은 직후의 화면은 비어 있고, 스크립트가 실행되어야 무언가 보입니다.",
      },
      {
        icon: "package",
        id: "bundle",
        label: "자바스크립트 묶음",
        shortLabel: "JS 묶음",
        sublabel: "받고 · 해석하고 · 실행",
        kind: "inbound",
        col: 2,
        row: 0,
        colSpan: 2,
        detail:
          "첫 화면까지의 시간이 여기에 달려 있습니다. web.dev 는 클라이언트 측 JavaScript 가 늘어나면 페이지의 INP 에 영향을 줄 수 있다고 지적합니다.",
      },
      {
        icon: "router",
        id: "router",
        label: "라우터",
        sublabel: "주소 → 화면",
        kind: "core",
        col: 0,
        row: 1,
        colSpan: 2,
        detail:
          "서버가 아니라 브라우저 안에서 주소를 해석합니다. 뒤로 가기와 앞으로 가기도 여기서 처리합니다.",
      },
      {
        icon: "app",
        id: "screen",
        label: "화면 컴포넌트",
        shortLabel: "화면 구성",
        sublabel: "목록 · 상세",
        kind: "domain",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "교체되는 것은 이 부분뿐입니다. 상단 바와 메뉴는 그대로 남습니다.",
      },
      {
        icon: "cache",
        id: "kept",
        label: "유지되는 것",
        shortLabel: "유지 상태",
        sublabel: "필터 · 스크롤 · 캐시",
        kind: "store",
        col: 0,
        row: 2,
        colSpan: 2,
        detail:
          "문서가 바뀌지 않으므로 메모리에 쌓아 둔 것이 살아남습니다. 이것이 이 방식의 가장 큰 이점입니다.",
      },
      {
        icon: "cloud",
        id: "api",
        label: "데이터 요청",
        sublabel: "JSON",
        kind: "outbound",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "HTML 이 아니라 데이터만 오갑니다. 같은 서버가 여러 종류의 클라이언트를 받칠 수 있게 됩니다.",
      },
      {
        icon: "code",
        id: "own",
        label: "직접 만들게 되는 것",
        shortLabel: "직접 구현하는 기능",
        sublabel: "제목 갱신 · 포커스 이동 · 전환 알림 · 오류 화면",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "브라우저가 문서를 바꿀 때 공짜로 해 주던 일들입니다. MDN 도 상태 유지와 내비게이션 구현에 더 많은 노력이 든다는 점을 단점으로 듭니다.",
      },
    ],
    runtimeEdges: [
      { from: "browser", to: "shell", kind: "runtime", label: "첫 요청 (1회)" },
      { from: "shell", to: "bundle", kind: "runtime", label: "스크립트 로드" },
      { from: "bundle", to: "router", kind: "runtime", label: "실행" },
      { from: "router", to: "screen", kind: "data", label: "주소에 맞는 화면" },
      { from: "screen", to: "api", kind: "async", label: "데이터 요청" },
      { from: "api", to: "screen", kind: "data", label: "JSON" },
      { from: "screen", to: "kept", kind: "data", label: "메모리에 유지" },
      { from: "router", to: "own", kind: "runtime", label: "직접 처리" },
    ],
    dependencyEdges: [
      { from: "shell", to: "bundle", kind: "dependency" },
      { from: "router", to: "screen", kind: "dependency" },
      { from: "screen", to: "api", kind: "dependency" },
    ],
    runtimeNote:
      "서버로 가는 화살표가 맨 위의 첫 요청과 오른쪽의 데이터 요청 둘뿐입니다. 화면을 옮겨도 문서를 다시 받지 않으므로 상단 바와 메뉴는 그대로이고, 메모리에 쌓아 둔 필터와 캐시도 살아남습니다. 대신 맨 아래 줄 — 제목 갱신, 포커스 이동, 전환 알림 — 은 브라우저가 해 주지 않게 되어 직접 만들어야 합니다.",
    dependencyNote:
      "껍데기 문서는 묶음 하나만 가리키고, 그 묶음 안에 라우터와 모든 화면이 들어 있습니다. 이 한 덩어리 구조가 첫 화면까지의 시간을 결정하므로, 실제로는 화면별로 나눠 필요할 때 받아오는 설계가 거의 필수가 됩니다. 데이터 요청은 화면에서만 나가고 라우터는 서버를 모릅니다.",
    groups: [
      {
        shortLabel: "첫 접속",
        label: "한 번만 일어나는 일",
        fromCol: 0,
        toCol: 3,
        fromRow: 0,
        toRow: 0,
        tone: "inbound",
      },
      {
        shortLabel: "브라우저 안",
        label: "그 뒤로 계속 브라우저 안에서",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 2,
        tone: "core",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄은 '한 번만 일어나는 일'로 브라우저의 첫 요청, 껍데기 문서, 자바스크립트 묶음이 이어집니다. 가운데 두 줄은 '그 뒤로 계속 브라우저 안에서'로 라우터와 화면 컴포넌트, 그리고 유지되는 상태와 데이터 요청이 있습니다. 맨 아랫줄은 제목 갱신·포커스 이동·전환 알림처럼 브라우저가 더 이상 해 주지 않아 직접 만들게 되는 일들이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "빈 화면 틀 받기",
      trace: [["browser", "shell"]],
      id: "first",
      title: "껍데기 문서를 받습니다",
      actor: "브라우저",
      what: "거의 비어 있는 HTML 을 받습니다. 이 시점의 화면에는 아무것도 없습니다.",
      data: "빈 div + script 태그.",
      codeLocation: "index.html",
      failure:
        "이 순간의 화면이 완전히 비어 있으면 느린 네트워크에서 한참 하얀 화면을 보게 됩니다. 최소한의 뼈대라도 HTML 에 넣어 두는 편이 낫습니다.",
      highlight: "shell",
    },
    {
      action: "JS 묶음 내려받기",
      trace: [["shell", "bundle"]],
      id: "load-js",
      title: "자바스크립트를 받아 실행합니다",
      actor: "브라우저",
      what: "묶음을 내려받고, 해석하고, 실행합니다. 세 단계 모두 시간이 듭니다.",
      data: "번들 파일. 크기가 곧 대기 시간입니다.",
      codeLocation: "빌드 결과물",
      failure:
        "모든 화면의 코드를 한 덩어리로 묶으면 주문 목록만 보려는 사람도 전부 받습니다. 화면별로 나눠 필요할 때 받는 설계가 사실상 필수입니다.",
      highlight: "bundle",
    },
    {
      action: "주소에 맞는 화면 선택",
      trace: [["bundle", "router"], ["router", "screen"]],
      id: "mount",
      title: "라우터가 주소를 보고 화면을 고릅니다",
      actor: "라우터",
      what: "현재 주소에 맞는 컴포넌트를 골라 빈 자리에 그립니다.",
      data: "location.pathname → 화면 컴포넌트.",
      codeLocation: "app/router.jsx",
      failure:
        "서버가 모든 경로에서 같은 문서를 내주도록 설정하지 않으면, 사용자가 /orders/A-1024 를 직접 열었을 때 404 가 납니다. 서버 설정이 반드시 따라와야 합니다.",
      highlight: "router",
    },
    {
      action: "데이터 요청 후 JSON 반영",
      trace: [["screen", "api"], ["api", "screen"]],
      id: "fetch",
      title: "화면이 데이터를 요청합니다",
      actor: "화면 컴포넌트",
      what: "뜨고 나서 서버를 부릅니다. 이 시점까지는 빈 표나 뼈대가 보입니다.",
      data: "GET /api/orders → JSON.",
      codeLocation: "features/orders/useOrders.js",
      failure:
        "요청이 화면이 뜬 다음에 시작되므로 '묶음 로드 → 실행 → 요청 → 응답'이 직렬로 쌓입니다. 서버에서 그려 보내는 방식보다 첫 내용이 늦게 보이는 주된 이유입니다.",
      highlight: "api",
    },
    {
      action: "문서를 유지하며 화면 전환",
      trace: [["router", "screen"], ["screen", "kept"]],
      id: "navigate",
      title: "화면을 옮깁니다 — 문서는 그대로",
      actor: "라우터",
      what: "링크를 눌러도 문서를 새로 받지 않고, 주소만 바꾸고 화면 영역만 교체합니다.",
      data: "history.pushState + 컴포넌트 교체.",
      codeLocation: "app/router.jsx",
      failure:
        "주소를 바꾸지 않으면 뒤로 가기와 북마크가 망가집니다. 반대로 주소만 바꾸고 뒤로 가기 이벤트를 듣지 않으면 뒤로 가도 화면이 그대로입니다.",
      highlight: "screen",
    },
    {
      action: "스크롤과 초점 직접 관리",
      trace: [["router", "own"]],
      id: "announce",
      title: "브라우저가 해 주던 일을 대신합니다",
      actor: "앱 코드",
      what: "문서 제목을 바꾸고, 포커스를 새 화면 머리말로 옮기고, 전환을 알립니다.",
      data: "document.title · focus() · 라이브 영역.",
      codeLocation: "app/useRouteAnnounce.js",
      failure:
        "가장 자주 빠뜨리는 단계입니다. 문서가 바뀌지 않으므로 스크린리더는 화면이 바뀐 것을 모르고, 키보드 포커스도 이전 화면 자리에 남아 있습니다.",
      highlight: "own",
    },
  ],

  directory: {
    tree: [
      { path: "public", depth: 0, kind: "dir" },
      {
        path: "index.html",
        depth: 1,
        kind: "file",
        note: "모든 경로가 이 하나로 옵니다.",
      },
      { path: "src", depth: 0, kind: "dir" },
      { path: "app", depth: 1, kind: "dir" },
      { path: "router.jsx", depth: 2, kind: "file", note: "주소 → 화면." },
      {
        path: "useRouteAnnounce.js",
        depth: 2,
        kind: "file",
        note: "제목·포커스·알림. 빠뜨리기 쉬운 자리.",
      },
      {
        path: "routes",
        depth: 1,
        kind: "dir",
        note: "화면 단위. 여기 경계가 곧 코드 분할 경계가 됩니다.",
      },
      { path: "OrderListRoute.jsx", depth: 2, kind: "file" },
      { path: "OrderDetailRoute.jsx", depth: 2, kind: "file" },
      { path: "features", depth: 1, kind: "dir" },
      { path: "orders/useOrders.js", depth: 2, kind: "file" },
      { path: "server", depth: 0, kind: "dir" },
      {
        path: "spa-fallback.conf",
        depth: 1,
        kind: "file",
        note: "모든 경로를 index.html 로 보내는 설정.",
      },
    ],
    rationale: [
      {
        title: "routes 폴더를 따로 둔 이유",
        detail:
          "화면 단위가 곧 코드를 나누는 단위가 됩니다. 폴더가 그 경계와 일치하면 '이 화면에 들어올 때만 이 코드를 받는다'를 설정하기 쉽고, 어떤 화면이 얼마나 무거운지도 폴더 단위로 측정할 수 있습니다.",
      },
      {
        title: "전환 알림 코드를 라우터 옆에 둔 이유",
        detail:
          "제목 갱신·포커스 이동·전환 알림은 라우터가 화면을 바꾸는 바로 그 순간에 일어나야 합니다. 멀리 떨어뜨려 두면 새 화면을 추가할 때 함께 챙기는 것을 잊게 되고, 잊어도 오류가 나지 않습니다.",
      },
      {
        title: "서버 설정 파일을 저장소에 둔 이유",
        detail:
          "모든 경로를 같은 문서로 보내는 설정이 없으면 사용자가 주소를 직접 입력하거나 북마크로 들어왔을 때 404 가 납니다. 개발 서버에서는 보통 자동이라 배포하고 나서야 발견되므로, 설정을 코드와 함께 두고 보이게 하는 편이 안전합니다.",
      },
    ],
    alternatives:
      "첫 화면만 서버에서 그려 보내고 그 뒤를 클라이언트가 맡는 구성이 지금은 더 흔합니다. 폴더 구조는 거의 그대로이고, 껍데기 문서 대신 서버가 각 경로의 HTML 을 만들어 준다는 점만 달라집니다. 그 경우 routes 폴더가 서버의 경로 구조와도 대응되므로, 처음부터 화면 단위로 나눠 두면 옮기기가 쉽습니다.",
    caveat:
      "폴더를 화면 단위로 나눴다고 코드가 실제로 나뉘지는 않습니다. 라우터가 모든 화면을 맨 위에서 import 하고 있으면 전부 한 덩어리로 묶이고, 폴더 구조는 그 사실을 보여 주지 않습니다. 빌드 결과물의 파일 크기를 직접 확인해야 알 수 있습니다.",
  },

  code: {
    intro:
      "주문 목록과 상세를 오가는 최소한의 단일 페이지 앱을 만듭니다. 첫 번째 탭은 라이브러리 없이 History API 만으로 만들어, 브라우저가 해 주던 일이 정확히 무엇이었는지 보여 줍니다. 두 번째 탭은 같은 구조를 React 로 옮기면서 자주 빠뜨리는 접근성 처리를 함께 넣습니다.",
    howToRun:
      "첫 번째 탭은 정적 파일 서버 하나면 됩니다. 다만 모든 경로를 index.html 로 보내도록 설정해야 하며, 그러지 않으면 /orders/A-1024 를 직접 열었을 때 404 가 납니다. 데이터는 같은 서버의 JSON 파일로 대신할 수 있습니다.",
    tracks: [
      {
        id: "plain",
        label: "브라우저 API 만으로",
        stack: "JavaScript (ES 모듈) · 외부 의존 없음 · 정적 파일 서버",
        files: [
          {
            path: "index.html + app/router.js",
            treePaths: ["public/index.html"],
            langLabel: "HTML + JS",
            lang: "html",
            highlightLines: [9, 10, 27, 36, 37, 42, 45],
            highlightNote:
              "문서가 거의 비어 있다는 점과, 링크의 기본 동작을 막고 직접 처리하는 지점입니다. 이 한 줄이 '문서를 바꾸지 않는다'의 전부입니다.",
            code: `<!-- ── index.html ────────────────────────────────── -->
<!DOCTYPE html>
<html lang="ko">
  <head><meta charset="utf-8" /><title>주문 관리</title></head>
  <body>
    <!-- 받은 직후의 화면은 사실상 비어 있습니다.
         스크립트를 받아 실행해야 무언가 보이고,
         그 사이의 시간이 곧 흰 화면입니다. -->
    <div id="root"></div>
    <script type="module" src="/app/router.js"></script>
  </body>
</html>

// ── app/router.js ───────────────────────────────────
import { renderOrderList } from '../routes/orderList.js';
import { renderOrderDetail } from '../routes/orderDetail.js';

const root = document.getElementById('root');

function routeOf(pathname) {
  if (pathname === '/orders') return renderOrderList;
  const m = pathname.match(/^\\/orders\\/(.+)$/);
  if (m) return () => renderOrderDetail(m[1]);
  return () => '<p>없는 화면입니다.</p>';
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[data-link]');
  if (!link || e.defaultPrevented || e.button !== 0) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (link.origin !== location.origin || link.target || link.hasAttribute('download')) return;
  // 브라우저가 문서를 바꾸려는 것을 막습니다.
  // 이 한 줄이 단일 페이지 앱의 출발점이고,
  // 동시에 브라우저가 공짜로 해 주던 일 전부를
  // 내가 떠안겠다는 선언이기도 합니다.
  e.preventDefault();
  navigate(link.getAttribute('href'));
});

// 뒤로 가기·앞으로 가기도 직접 들어야 합니다.
// 듣지 않으면 주소만 바뀌고 화면은 그대로입니다.
window.addEventListener('popstate', render);

export function navigate(href) {
  history.pushState(null, '', href);
  render();
}

async function render() {
  root.innerHTML = '<p>불러오는 중…</p>';
  root.innerHTML = await routeOf(location.pathname)();
}

render();`,
            does:
              "링크 클릭과 뒤로 가기를 가로채 주소만 바꾸고, 해당 화면의 HTML 을 만들어 한 자리에 넣습니다.",
            connects:
              "화면 모듈들을 import 합니다. 서버에는 데이터만 요청합니다.",
            principle:
              "문서를 바꾸지 않습니다. 대신 preventDefault 한 줄로 브라우저가 해 주던 일을 전부 떠안게 됩니다.",
            production:
              "innerHTML 로 통째로 바꾸면 입력 중이던 값과 스크롤이 사라지고, 데이터가 바깥에서 온다면 스크립트 주입 위험도 있습니다. 또 전환 중에 이전 요청을 취소하지 않으면 늦게 온 응답이 새 화면을 덮어씁니다. 실제로는 이 둘 모두를 다뤄야 합니다.",
          },
          {
            path: "app/announce.js",
            lang: "javascript",
            highlightLines: [6, 11, 12, 16, 17],
            highlightNote:
              "문서가 바뀌지 않기 때문에 직접 해야 하는 일들입니다. 빠뜨려도 오류가 나지 않아 가장 자주 누락되는 코드입니다.",
            code: `// 브라우저가 문서를 바꿀 때 공짜로 해 주던 일을
// 여기서 대신합니다.
export function announceRoute({ title, headingEl }) {
  // 1) 문서 제목. 탭 이름과 뒤로 가기 목록에 쓰입니다.
  //    바꾸지 않으면 모든 화면이 같은 이름으로 보입니다.
  document.title = title + ' · 주문 관리';

  // 2) 키보드 포커스. 그대로 두면 이전 화면의
  //    링크 자리에 남아 있어, 탭을 눌렀을 때
  //    엉뚱한 곳에서 이동이 시작됩니다.
  headingEl.setAttribute('tabindex', '-1');
  headingEl.focus();

  // 3) 스크린리더 알림. 문서가 바뀌지 않았으므로
  //    화면이 바뀐 사실을 스스로는 알 수 없습니다.
  const live = document.getElementById('route-announcer');
  live.textContent = title + ' 화면으로 이동했습니다.';
}

// index.html 에 함께 둡니다:
// <div id="route-announcer" aria-live="polite"
//      class="visually-hidden"></div>`,
            does:
              "화면이 바뀔 때 제목을 갱신하고, 포커스를 새 머리말로 옮기고, 전환 사실을 알립니다.",
            connects:
              "라우터가 화면을 바꾼 직후에 부릅니다.",
            principle:
              "문서 교체를 포기하면 그에 딸려 오던 기본 동작도 함께 포기하게 됩니다. 그것을 되돌려 놓는 코드입니다.",
            production:
              "라이브 영역에 같은 문자열을 두 번 넣으면 두 번째는 읽히지 않는 경우가 있어, 실제로는 비웠다가 넣는 처리가 필요합니다. 또 스크롤 위치 복원도 브라우저가 해 주던 일 중 하나이며 여기서는 생략했습니다.",
          },
        ],
      },
      {
        id: "react",
        label: "React 라우터로",
        stack: "React 19 · react-router v7 · JavaScript (JSX)",
        files: [
          {
            path: "app/router.jsx",
            lang: "jsx",
            highlightLines: [4, 5, 18, 19, 26],
            highlightNote:
              "화면별로 코드를 나눠 필요할 때 받아오는 부분입니다. 이것 없이는 모든 화면의 코드를 첫 방문자가 전부 받습니다.",
            code: `import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';

const OrderListRoute = lazy(() => import('../routes/OrderListRoute'));
const OrderDetailRoute = lazy(() => import('../routes/OrderDetailRoute'));
// 화면 단위로 나눠 둡니다.
// 이것이 없으면 주문 목록만 보려는 사람도
// 상세·설정·통계 화면의 코드를 전부 받습니다.
// 단일 페이지 앱에서는 선택이 아니라 사실상 필수이며,
// 효과가 있는지는 빌드 결과물의 파일 크기로 확인해야
// 알 수 있습니다 — 코드만 봐서는 알 수 없습니다.

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { path: 'orders', element: <OrderListRoute /> },
      { path: 'orders/:orderId', element: <OrderDetailRoute /> },
    ],
  },
]);

export function App() {
  return (
    <Suspense fallback={<p>화면을 불러오는 중…</p>}>
      <RouterProvider router={router} />
    </Suspense>
  );
}`,
            does:
              "경로와 화면을 짝지어 등록하고, 각 화면의 코드를 필요할 때 받아옵니다.",
            connects:
              "화면 모듈을 동적으로 import 합니다. 공통 껍데기는 늘 떠 있습니다.",
            principle:
              "화면 단위가 코드 분할 단위와 일치하면, 첫 화면까지의 비용을 화면별로 따질 수 있게 됩니다.",
            production:
              "나누면 화면을 옮길 때 추가 요청이 생기므로, 자주 가는 화면은 미리 받아 두는 처리를 함께 씁니다. 또 동적 import 가 실패하는 경우(배포 중 파일 교체)를 다루지 않으면 화면이 영영 뜨지 않습니다.",
          },
          {
            path: "app/useRouteAnnounce.js",
            lang: "javascript",
            highlightLines: [8, 13, 14, 15],
            highlightNote:
              "라이브러리를 써도 이 처리는 저절로 따라오지 않는다는 점입니다. 어떤 라우터를 쓰든 직접 확인해야 하는 항목입니다.",
            code: `import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

export function useRouteAnnounce(title) {
  const { pathname } = useLocation();
  const headingRef = useRef(null);

  useEffect(() => {
    // 라우터를 써도 이 셋은 저절로 되지 않습니다.
    // 라이브러리마다 다르고, 일부만 해 주는 경우도 있어
    // 실제로 스크린리더와 키보드로 확인해 봐야 압니다.
    // "오류가 나지 않는다"가 "동작한다"는 뜻이 아닙니다.
    document.title = title + ' · 주문 관리';
    headingRef.current?.focus();
  }, [pathname, title]);

  return headingRef;
}

// 화면에서:
// const headingRef = useRouteAnnounce('주문 목록');
// <h1 ref={headingRef} tabIndex={-1}>주문 목록</h1>`,
            does:
              "경로가 바뀔 때마다 문서 제목을 갱신하고 포커스를 머리말로 옮깁니다.",
            connects:
              "라우터의 현재 위치를 읽습니다. 각 화면이 이 훅을 부릅니다.",
            principle:
              "문서 교체를 포기한 대가를 매 화면에서 갚습니다. 훅으로 묶어 두면 새 화면을 추가할 때 함께 챙기기 쉬워집니다.",
            production:
              "스크린리더 알림을 위한 라이브 영역이 빠져 있습니다. 또 뒤로 갔을 때 이전 스크롤 위치를 복원하는 처리도 필요하며, 라우터가 해 주는 범위가 버전마다 다릅니다.",
          },
        ],
      },
    ],
    omitted: [
      "데이터 요청 캐시와 중복 제거 — 서버 상태 분리 쪽 주제입니다",
      "전환 중 이전 요청 취소",
      "스크롤 위치 복원",
      "오류 경계와 화면별 오류 표시",
      "검색 엔진이 읽을 수 있게 만드는 처리",
    ],
  },

  changes: [
    {
      id: "keep-filter",
      label: "목록 복원",
      trigger: "상세에 갔다 돌아와도 필터와 스크롤이 유지되어야 합니다.",
      before:
        "상세 화면으로 이동하면 목록 컴포넌트가 해제됩니다. 같은 문서 안에서도 지역 상태와 스크롤 위치가 사라질 수 있습니다.",
      impactPoint:
        "필터는 URL에서 복원하고 스크롤 위치는 방문 기록별로 저장합니다. 목록 데이터를 표시한 뒤 이전 위치로 이동합니다.",
      touched: [
        { path: "app/router.jsx", why: "목록과 상세 경로를 연결하고 방문 기록별 스크롤 복원을 설정합니다." },
        { path: "routes/OrderListRoute.jsx", why: "URL에서 필터를 읽고 결과가 준비된 시점에 복원합니다." },
      ],
      untouched: [
        { path: "features/orders/useOrders.js", why: "데이터는 그대로입니다." },
        { path: "server/", why: "서버는 무관합니다." },
      ],
      caveat:
        "목록 순서나 행 높이가 바뀌면 같은 픽셀 위치에도 다른 주문이 보입니다. 정확한 복귀가 필요하면 기준 행의 ID도 함께 기록합니다.",
      condition:
        "필터와 페이지 번호를 URL에 담고 복원 시점을 데이터 로딩과 맞춰야 합니다.",
      versus:
        "여러 문서 사이의 이동에서는 브라우저가 이전 화면을 복원하기도 합니다. SPA에서도 라우터가 어떤 상태를 유지하는지 확인해야 합니다.",
    },
    {
      id: "slow-first",
      label: "첫 화면 지연",
      trigger: "첫 화면이 보이기까지 너무 오래 걸린다는 지적이 들어옵니다.",
      before:
        "모든 화면의 코드가 한 덩어리였고, 데이터 요청은 그 코드가 실행된 뒤에야 시작됐습니다.",
      impactPoint:
        "화면별로 코드를 나누고, 빈 화면 대신 뼈대를 먼저 보여 줍니다. 그래도 '묶음 → 실행 → 요청 → 응답'이 직렬이라는 구조는 그대로입니다.",
      touched: [
        { path: "app/router.jsx", why: "화면별 동적 import로 필요한 코드부터 불러옵니다." },
        { path: "public/index.html", why: "초기 로딩 중임을 알리는 최소한의 마크업을 넣습니다." },
      ],
      untouched: [
        { path: "features/", why: "데이터 가져오는 방식은 같습니다." },
      ],
      caveat:
        "근본적인 한계는 남습니다. web.dev 는 클라이언트 렌더링에서 JavaScript 가 늘어나면 페이지의 INP 에 영향을 줄 수 있다고 지적합니다. 코드를 아무리 잘 나눠도 '받아서 실행해야 내용이 보인다'는 순서는 바뀌지 않습니다.",
      condition:
        "코드를 나눌 수 있는 구조일 때 가능합니다. 모든 화면이 공통 모듈을 무겁게 공유하면 나눠도 효과가 작습니다.",
      versus:
        "진짜 해결은 첫 화면을 서버에서 그려 보내는 것입니다. 그 지점이 이 방식의 경계입니다.",
    },
    {
      id: "to-ssr",
      label: "검색 노출",
      trigger: "검색 결과에 공개용 주문 상세 예시가 나타나지 않습니다.",
      before:
        "주문 관리 SPA의 공개 데모는 가상 주문으로 구성됩니다. 첫 HTML에는 본문이 없고 실제 주문은 로그인 후에만 볼 수 있습니다.",
      impactPoint:
        "공개 데모의 첫 요청에만 본문을 담은 HTML을 제공합니다. 실제 주문 상세는 접근 권한이 있는 사용자에게만 보여 줍니다.",
      touched: [
        { path: "server/", why: "공개 데모 요청에 한해 예제 HTML을 반환합니다." },
        {
          path: "routes/OrderDetailRoute.jsx",
          why: "브라우저 전용 동작을 분리하고 가상 데이터를 받아 렌더링할 수 있게 합니다.",
        },
        { path: "app/router.jsx", why: "공개 데모의 초기 렌더링과 브라우저 탐색을 연결합니다." },
      ],
      untouched: [
        { path: "features/orders/useOrders.js", why: "실제 주문을 조회하는 경로는 기존 접근 제어를 유지합니다." },
      ],
      caveat:
        "초기 HTML이 있어도 검색 노출은 보장되지 않습니다. 공개할 수 있는 가상 데이터만 사용하고 실제 주문이 검색 결과에 포함되지 않는지 확인합니다.",
      condition:
        "화면 컴포넌트가 브라우저 전용 API 에 기대지 않을 때 옮기기 쉽습니다.",
      versus:
        "변경이 드문 공개 데모라면 빌드할 때 정적 HTML로 만드는 방식도 가능합니다.",
    },
  ],

  pros: [
    {
      claim: "화면을 옮겨도 쌓아 둔 상태가 유지됩니다",
      because:
        "문서가 교체되지 않으므로 필터·스크롤·입력값·캐시가 메모리에 그대로 남습니다.",
      unless:
        "화면을 떼면 그 화면의 상태는 사라집니다. 무엇을 살려 둘지 정하지 않으면 유지되는 것과 아닌 것이 뒤섞입니다.",
    },
    {
      claim: "바뀌지 않는 영역을 다시 그리지 않습니다",
      because:
        "상단 바와 메뉴는 문서에 그대로 남아 있습니다. 전환이 매끄럽고 화면이 비는 순간이 없습니다.",
      unless:
        "첫 화면에는 해당되지 않습니다. 첫 방문은 오히려 더 느릴 수 있습니다.",
    },
    {
      claim: "서버는 데이터만 내주면 됩니다",
      because:
        "HTML 을 만들지 않으므로 같은 서버가 웹·모바일 앱·외부 연동을 함께 받칠 수 있습니다.",
      unless:
        "화면에 필요한 모양이 아니라 자원 단위로만 내주면, 한 화면을 그리려고 요청을 여러 번 보내게 됩니다.",
    },
    {
      claim: "전환 중에 할 수 있는 일이 생깁니다",
      because:
        "브라우저가 아니라 앱이 전환을 통제하므로, 뼈대를 먼저 보여 주거나 전환을 취소하거나 일부만 바꿀 수 있습니다.",
      unless:
        "그 처리를 직접 만들지 않으면 오히려 아무 반응 없는 구간이 생깁니다. 브라우저의 로딩 표시도 사라졌기 때문입니다.",
    },
  ],

  cons: [
    {
      claim: "첫 화면까지가 느립니다",
      because:
        "묶음을 받고 해석하고 실행한 뒤에야 데이터 요청이 시작되고, 그 응답이 와야 내용이 보입니다. 네 단계가 직렬입니다.",
      unless:
        "코드를 나누고 중요한 데이터를 미리 요청하면 줄어듭니다. 다만 순서 자체는 바뀌지 않습니다.",
    },
    {
      claim: "검색 엔진이 읽기 어렵습니다",
      because:
        "받은 HTML 에 내용이 없기 때문입니다. MDN 도 단일 페이지 앱의 단점으로 검색 엔진 최적화를 듭니다.",
      unless:
        "첫 화면만 서버에서 그려 보내면 해결됩니다. 그러면 더 이상 순수한 클라이언트 렌더링이 아닙니다.",
    },
    {
      claim: "브라우저가 해 주던 일을 직접 만들어야 합니다",
      because:
        "주소 처리, 뒤로 가기, 제목 갱신, 포커스 이동, 전환 알림, 스크롤 복원이 전부 앱의 몫이 됩니다. MDN 도 상태 유지와 내비게이션 구현에 더 많은 노력이 든다고 적습니다.",
      unless:
        "라우터 라이브러리가 일부를 해 줍니다. 어디까지 해 주는지는 직접 확인해야 하고, 접근성 항목은 보통 남습니다.",
    },
    {
      claim: "JavaScript 가 실패하면 아무것도 남지 않습니다",
      because:
        "내용이 전부 스크립트로 만들어지므로, 묶음을 받지 못하거나 실행 중 오류가 나면 빈 화면이 됩니다.",
      unless:
        "서버에서 그려 보내는 구성을 함께 쓰면 최소한 내용은 보입니다. 상호작용만 동작하지 않습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "로그인한 사용자가 오래 머무는 업무 화면일 때",
        why:
          "첫 화면 비용은 한 번이고, 그 뒤의 잦은 전환이 전부 이득이 됩니다. 검색 노출도 필요 없습니다.",
      },
      {
        case: "화면 사이를 자주 오가며 상태를 쌓아 두는 작업일 때",
        why:
          "필터·선택·스크롤이 유지되는 것이 실제 작업 속도에 직접 영향을 줍니다.",
      },
      {
        case: "같은 서버가 여러 종류의 클라이언트를 받쳐야 할 때",
        why:
          "HTML 이 아니라 데이터만 내주면 되므로 웹과 앱이 같은 경로를 씁니다.",
      },
    ],
    overkillWhen: [
      {
        case: "검색 노출과 첫 화면 속도가 중요한 공개 페이지일 때",
        why:
          "받은 HTML 이 비어 있다는 것이 그대로 비용이 됩니다.",
      },
      {
        case: "방문자가 한두 화면만 보고 떠날 때",
        why:
          "첫 화면 비용만 치르고 전환 이득은 거의 얻지 못합니다.",
      },
      {
        case: "내용이 거의 정적이고 상호작용이 적을 때",
        why:
          "미리 만들어 둔 HTML 을 내주는 편이 모든 면에서 빠르고 간단합니다.",
      },
    ],
    teamNeeds:
      "브라우저가 해 주던 일을 직접 만들어야 한다는 사실을 팀이 알고 있어야 합니다. 특히 제목 갱신·포커스 이동·전환 알림은 빠뜨려도 오류가 나지 않아서, 챙기는 사람이 없으면 영영 누락됩니다. 새 화면을 추가할 때 그 셋을 확인하는 절차를 두거나, 화면 추가 자체가 그 처리를 거치도록 묶어 두는 편이 안전합니다. 또 코드 분할이 실제로 되고 있는지 빌드 결과물로 확인하는 습관도 필요합니다.",
    smallProjectCost:
      "화면이 두세 개뿐이라면 얻는 것이 거의 없습니다. 전환이 잦지 않으니 상태 유지의 이점도 작고, 대신 라우터와 접근성 처리를 직접 만들게 됩니다. 그 정도 규모라면 서버가 HTML 을 내주고 필요한 부분만 JavaScript 로 보완하는 쪽이 훨씬 적은 코드로 같은 결과를 냅니다.",
  },

  misconceptions: [
    {
      claim: "React 나 Vue 를 쓰면 자동으로 단일 페이지 앱이다.",
      verdict: "아니요",
      explanation:
        "이것은 라이브러리의 문제가 아니라 '어디서 HTML 이 만들어지는가'의 문제입니다. 같은 React 앱도 서버에서 그려 보낼 수 있고, 미리 만들어 둔 HTML 로 내보낼 수도 있습니다. 반대로 라이브러리 없이 순수 JavaScript 로도 단일 페이지 앱을 만들 수 있습니다 — 이 페이지의 첫 번째 코드 예제가 그렇습니다.",
    },
    {
      claim: "라우터 라이브러리를 쓰면 접근성도 함께 해결된다.",
      verdict: "아니요",
      explanation:
        "문서가 교체되지 않으므로 브라우저도 보조 기술도 화면이 바뀐 것을 스스로 알 수 없습니다. 문서 제목 갱신, 키보드 포커스 이동, 전환 알림은 라우터마다 해 주는 범위가 다르고 전부 해 주는 경우는 드뭅니다. 더 어려운 점은 빠뜨려도 오류가 나지 않는다는 것이라, 실제로 스크린리더와 키보드로 확인해 보기 전에는 누락을 알 수 없습니다.",
    },
    {
      claim: "단일 페이지 앱은 언제나 더 빠르다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "두 번째 화면부터는 대개 빠릅니다 — 문서를 다시 받지 않기 때문입니다. 하지만 첫 화면은 보통 더 느립니다. 묶음을 받고 해석하고 실행한 뒤에야 데이터 요청이 시작되기 때문입니다. web.dev 는 클라이언트 측 JavaScript 가 늘어나면 페이지의 INP 에 영향을 줄 수 있다고도 지적합니다. 방문자가 한두 화면만 보고 떠나는 사이트라면 비용만 치르는 셈입니다.",
    },
    {
      claim: "주소만 바꾸면 라우팅은 끝이다.",
      verdict: "아니요",
      explanation:
        "주소를 바꾸는 것은 절반입니다. 뒤로 가기와 앞으로 가기 이벤트를 듣지 않으면 주소만 되돌아가고 화면은 그대로이며, 서버가 모든 경로를 같은 문서로 보내도록 설정하지 않으면 사용자가 주소를 직접 입력했을 때 404 가 납니다. 후자는 개발 서버에서 보통 자동으로 처리되기 때문에 배포하고 나서야 발견되는 전형적인 문제입니다.",
    },
    {
      claim: "JavaScript 가 없는 사용자는 이제 없으므로 고려할 필요가 없다.",
      verdict: "아니요",
      explanation:
        "JavaScript 를 끈 사용자만의 문제가 아닙니다. 묶음 파일을 받다 네트워크가 끊기거나, 배포 중 파일이 교체되어 동적 import 가 실패하거나, 코드 한 줄의 오류가 전체 실행을 멈추는 경우가 전부 같은 결과 — 빈 화면 — 를 냅니다. MDN 은 점진적 향상을 가능한 한 많은 사용자에게 핵심 내용과 기능의 기준선을 제공하는 설계 철학이라고 설명하는데, 그 기준선이 없으면 실패가 곧 빈 화면입니다.",
    },
  ],

  related: [
    {
      slug: "ssr",
      relation: "대비이자 조합. 첫 화면만 서버에서 그리는 구성이 흔합니다.",
    },
    {
      slug: "server-state",
      relation:
        "거의 필수. 화면 전환마다 서버를 다시 부르게 되므로 캐시가 필요합니다.",
    },
    {
      slug: "progressive-enhancement",
      relation:
        "보완. JavaScript 가 전제인 구조라, 그렇지 않은 경우의 기준선을 정해야 합니다.",
    },
    {
      slug: "static-rendering",
      relation:
        "다른 선택. 내용이 거의 정적이면 미리 만들어 두는 편이 모든 면에서 낫습니다.",
    },
    {
      slug: "offline-first",
      relation:
        "확장. 문서를 한 번만 받는 구조라 오프라인 동작을 얹기 비교적 수월합니다.",
    },
  ],

  takeaways: [
    "문서를 한 번만 받고 그 안의 내용을 바꿉니다. 상단 바와 메뉴, 쌓아 둔 상태가 전환을 넘어 살아남습니다.",
    "대가는 첫 화면입니다. 묶음을 받고 실행한 뒤에야 데이터 요청이 시작되므로 네 단계가 직렬로 쌓입니다.",
    "브라우저가 해 주던 일 — 제목 갱신, 포커스 이동, 전환 알림, 스크롤 복원 — 이 전부 앱의 몫이 됩니다. 빠뜨려도 오류가 나지 않습니다.",
    "서버가 모든 경로를 같은 문서로 보내도록 설정해야 합니다. 개발 서버에서는 자동이라 배포 후에 발견되기 쉽습니다.",
    "이것은 라이브러리의 종류가 아니라 '어디서 HTML 을 만드는가'의 선택입니다. 같은 코드를 서버에서 그릴 수도 있습니다.",
  ],

  quiz: [
    {
      question:
        "단일 페이지 앱에서 라우터를 붙였는데, 사용자가 /orders/A-1024 를 주소창에 직접 입력하면 404 가 납니다. 원인은 무엇일까요?",
      options: [
        "라우터가 뒤로 가기 이벤트를 듣지 않아서입니다",
        "서버가 모든 경로를 같은 index.html 로 보내도록 설정되어 있지 않아서입니다",
        "코드 분할을 하지 않아서입니다",
        "history.pushState 대신 replaceState 를 써야 합니다",
      ],
      answerIndex: 1,
      explanation:
        "문서가 하나뿐인 구조이므로, 어떤 경로로 들어와도 서버는 그 하나를 내줘야 합니다. 설정이 없으면 서버는 /orders/A-1024 라는 파일을 찾다가 404 를 냅니다. 개발 서버에서는 보통 자동으로 처리되기 때문에 배포하고 나서야 발견되는 전형적인 문제입니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "라우터 라이브러리를 붙여 화면 전환이 잘 동작합니다. 그런데도 반드시 직접 확인해야 하는 것은 무엇일까요?",
      options: [
        "문서 제목 갱신, 키보드 포커스 이동, 스크린리더 전환 알림 — 문서가 바뀌지 않아 저절로 일어나지 않고, 빠뜨려도 오류가 나지 않습니다",
        "CSS 가 제대로 적용되는지",
        "서버의 응답 시간",
        "데이터베이스 인덱스",
      ],
      answerIndex: 0,
      explanation:
        "문서가 교체되지 않으므로 브라우저도 보조 기술도 화면이 바뀐 것을 스스로 알 수 없습니다. 라우터마다 이 셋 중 일부만 해 주거나 전혀 해 주지 않고, 누락돼도 예외가 발생하지 않습니다. 실제로 키보드와 스크린리더로 확인해 보는 수밖에 없습니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "MDN 이 단일 페이지 앱의 단점으로 실제로 언급하는 것은 무엇일까요?",
      options: [
        "메모리 사용량이 많다는 점",
        "검색 엔진 최적화, 그리고 상태 유지·내비게이션 구현·의미 있는 성능 측정에 더 많은 노력이 든다는 점",
        "보안이 취약하다는 점",
        "모바일에서 동작하지 않는다는 점",
      ],
      answerIndex: 1,
      explanation:
        "MDN 은 단일 페이지 앱을 웹 문서 하나만 불러온 뒤 JavaScript API 로 본문 내용을 갱신하는 구현 방식으로 설명하면서, 단점으로 검색 엔진 최적화와 함께 상태를 유지하고 내비게이션을 구현하고 의미 있는 성능 모니터링을 하는 데 더 많은 노력이 필요하다는 점을 듭니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "SPA (Single-page application)",
      author: "MDN Web Docs (developer.mozilla.org)",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/SPA",
      helpsWith: "단일 페이지 앱이 문서를 다시 불러오지 않고 현재 화면을 갱신하는 방식을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Rendering on the web",
      author: "Addy Osmani · Jason Miller (web.dev)",
      url: "https://web.dev/articles/rendering-on-the-web",
      helpsWith: "브라우저 렌더링, 서버 렌더링, 정적 렌더링과 하이드레이션의 성능상 차이를 비교합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 문서",
    },
    {
      title: "Progressive Enhancement",
      author: "MDN Web Docs (developer.mozilla.org)",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement",
      helpsWith: "기본 기능을 먼저 제공하고 브라우저가 지원하는 기능을 점진적으로 더하는 접근입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
