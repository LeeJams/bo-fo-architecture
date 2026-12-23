import type { Architecture } from "../types";

export const ssr: Architecture = {
  slug: "ssr",
  title: "서버 렌더링과 하이드레이션",
  englishTitle: "Server-Side Rendering · Hydration",
  domain: "frontend",
  category: "rendering",
  difficulty: "core",
  concern: "deployment",
  readingMinutes: 19,

  oneLiner:
    "서버 렌더링은 서버가 HTML을 만들어 보내는 방식입니다. 이 예제에서는 브라우저가 기존 HTML에 이벤트와 상태를 연결하는 하이드레이션도 사용합니다.",
  solves:
    "빈 문서를 받고 JavaScript 를 실행해야만 내용이 보이는 구조에서, 첫 화면이 늦고 검색 엔진이 내용을 읽지 못하는 상황을 해결합니다.",
  coreIdea:
    "서버가 주문 목록을 HTML로 만들면 자바스크립트가 준비되기 전에 내용을 보여 줄 수 있습니다. 여기서는 같은 초기 데이터로 브라우저에서 React를 연결합니다. HTML만으로 충분한 화면에는 이 과정이 필요하지 않습니다.",
  classificationNote:
    "'요청마다 서버에서 그린다'가 핵심입니다. 미리 만들어 두는 정적 렌더링과는 그리는 시점이 다르고, 하이드레이션은 그 뒤에 브라우저에서 일어나는 별개의 단계입니다. 둘을 묶어 하나로 이해하면 비용이 어디서 드는지 놓치게 됩니다.",
  combinesWith: [
    {
      slug: "csr-spa",
      note: "조합. 첫 화면은 서버가 그리고 그 뒤의 전환은 클라이언트가 맡는 구성이 가장 흔합니다.",
    },
    {
      slug: "streaming-ssr",
      note: "개선. 전부 만들고 보내는 대신 준비된 조각부터 보내 TTFB 문제를 줄입니다.",
    },
    {
      slug: "islands",
      note: "대안. 하이드레이션 비용이 문제라면 필요한 부분에만 동작을 붙이는 쪽을 봅니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 서비스에 공개 페이지가 생겼습니다 — 판매자가 고객에게 보내는 주문 조회 링크입니다. 지금 구조로는 링크를 연 고객이 빈 화면을 2초쯤 보다가 내용을 만납니다. 네트워크가 느린 환경에서는 더 깁니다. 고객센터에는 '링크가 깨졌다'는 문의가 들어오고, 공유 링크를 메신저에 붙여도 미리보기에 제목만 나오고 내용은 비어 있습니다.",
    badCode: {
      lang: "html",
      caption:
        "브라우저가 처음 받는 문서입니다. 사람도 기계도 여기서 읽을 수 있는 것이 없습니다.",
      code: `<!DOCTYPE html>
<html lang="ko">
  <head>
    <title>주문 상세</title>
    <meta name="description" content="" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/index-a3f91c.js"></script>
  </body>
</html>

<!-- 이 문서를 받은 시점에 알 수 있는 것:
     - 제목이 "주문 조회"라는 것
     그게 전부입니다.

     내용이 보이려면:
     1. 스크립트를 받고 (네트워크)
     2. 해석하고 실행하고 (CPU)
     3. 데이터를 요청하고 (네트워크)
     4. 응답을 받아 그려야 (CPU)
     합니다. 네 단계가 순서대로 쌓입니다.

     메신저 미리보기도, 검색 엔진도
     1단계를 하지 않는 경우가 많습니다. -->`,
    },
    painPoints: [
      {
        title: "내용이 보이기까지 네 단계가 직렬로 쌓입니다",
        detail:
          "스크립트를 받고, 실행하고, 데이터를 요청하고, 응답을 받아야 합니다. 각 단계가 앞 단계를 기다리므로 가장 느린 구간이 아니라 전부를 더한 시간이 첫 화면까지의 시간이 됩니다.",
      },
      {
        title: "기계가 읽을 내용이 없습니다",
        detail:
          "검색 엔진이나 메신저 미리보기는 받은 HTML 만 읽는 경우가 많습니다. 본문이 비어 있으면 색인되지 않고, 공유해도 미리보기가 비어 보입니다.",
      },
      {
        title: "실패하면 빈 화면이 남습니다",
        detail:
          "묶음을 받다 끊기거나, 코드 한 줄에서 오류가 나거나, 배포 중 파일이 교체되면 화면에 아무것도 없습니다. 내용이 전부 스크립트에 들어 있기 때문입니다.",
      },
      {
        title: "느린 기기일수록 격차가 큽니다",
        detail:
          "네트워크는 빨라도 해석하고 실행하는 데 드는 시간은 기기 성능에 직접 영향을 받습니다. 개발자 기기에서는 문제가 보이지 않습니다.",
      },
    ],
    resolution:
      "web.dev 는 서버 렌더링을 JavaScript 대신 HTML 을 클라이언트에 보내기 위해 서버에서 앱을 그리는 것이라고 정의합니다. 같은 컴포넌트 코드를 서버에서 실행해 완성된 HTML 을 만들어 보내면, 브라우저는 받자마자 내용을 보여 줄 수 있고 검색 엔진도 읽을 수 있습니다. 그다음 브라우저에서 같은 코드를 한 번 더 실행해 그 HTML 에 이벤트와 상태를 붙이는데, web.dev 는 이것을 하이드레이션이라 부르며 서버에서 그려진 HTML 에 애플리케이션 상태와 상호작용을 더하기 위해 클라이언트 스크립트를 실행하는 것이라고 설명합니다.",
  },

  components: [
    {
      name: "서버 렌더러",
      role:
        "요청마다 컴포넌트 트리를 실행해 HTML 문자열을 만듭니다. DOM 이 없는 환경에서 돌아갑니다.",
      notResponsibleFor: [
        "이벤트를 붙이는 일 — HTML 에는 동작이 없습니다",
        "브라우저 전용 API 를 쓰는 일",
      ],
      connects:
        "같은 컴포넌트 코드를 import 합니다. 결과 HTML 을 응답으로 보냅니다.",
      inOms:
        "주문 조회 페이지를 요청마다 서버에서 그립니다. 주문 상태가 그 시점 기준으로 들어갑니다.",
    },
    {
      name: "서버에서의 데이터 가져오기",
      role:
        "HTML 을 만들기 전에 필요한 데이터를 서버에서 받아옵니다. 브라우저가 따로 요청할 필요가 없어집니다.",
      notResponsibleFor: [
        "화면이 뜬 뒤의 갱신",
      ],
      connects:
        "데이터베이스나 내부 서비스를 직접 부를 수 있습니다. 브라우저보다 가까운 자리입니다.",
      inOms:
        "서버가 주문 하나를 조회해 그 값으로 HTML 을 만듭니다. 요청이 한 번에 끝납니다.",
    },
    {
      name: "직렬화된 상태",
      role:
        "서버가 쓴 데이터를 HTML 에 함께 실어 보냅니다. 브라우저가 같은 데이터를 다시 받지 않아도 됩니다.",
      notResponsibleFor: [
        "비밀 값을 담는 일 — 누구나 볼 수 있습니다",
      ],
      connects:
        "하이드레이션이 이 값을 읽어 초기 상태로 씁니다.",
      inOms:
        "주문 데이터를 script 태그에 JSON 으로 넣어 보냅니다.",
    },
    {
      name: "하이드레이션",
      role:
        "브라우저에서 같은 코드를 실행해, 이미 있는 HTML 에 이벤트와 상태를 붙입니다. web.dev 는 하이드레이션이 DOM 이 바뀌지 않는다고 가정한다고 적습니다.",
      notResponsibleFor: [
        "HTML 을 새로 만드는 일 — 있는 것을 씁니다",
      ],
      connects:
        "서버가 만든 DOM 과 직렬화된 상태를 입력으로 받습니다.",
      inOms:
        "'상태 새로고침' 버튼에 클릭 동작이 붙는 시점이 여기입니다.",
    },
    {
      name: "공유되는 컴포넌트 코드",
      role:
        "서버와 브라우저 양쪽에서 실행되는 같은 코드입니다. 이 구조의 전제입니다.",
      notResponsibleFor: [],
      connects:
        "양쪽에서 import 됩니다. 한쪽에만 있는 API 를 쓰면 다른 쪽에서 터집니다.",
      inOms:
        "OrderView 컴포넌트가 서버에서는 HTML 을, 브라우저에서는 DOM 조작을 만듭니다.",
    },
  ],

  diagram: {
    runtimeHeading: "서버가 그린 HTML이 먼저 보이고 JS가 동작을 연결합니다.",
    dependencyHeading: "같은 화면 코드를 서버와 브라우저 양쪽에서 실행합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "web",
        id: "request",
        label: "요청",
        sublabel: "GET /orders/A-1024",
        kind: "external",
        col: 0,
        row: 0,
        detail:
          "요청마다 서버가 그립니다. 미리 만들어 둔 것을 내주는 정적 렌더링과 갈리는 지점입니다.",
      },
      {
        icon: "db",
        id: "fetch",
        label: "서버에서 데이터",
        shortLabel: "데이터 조회",
        sublabel: "DB · 내부 서비스",
        kind: "inbound",
        col: 1,
        row: 0,
        detail:
          "브라우저보다 데이터에 가깝습니다. 왕복이 짧고, 여러 번 불러도 비용이 작습니다.",
      },
      {
        icon: "server",
        id: "render",
        label: "서버 렌더러",
        shortLabel: "서버 렌더링",
        sublabel: "컴포넌트 → HTML 문자열",
        kind: "core",
        col: 2,
        row: 0,
        colSpan: 2,
        detail:
          "DOM 이 없는 환경에서 같은 컴포넌트 코드를 실행합니다. window 나 localStorage 를 그리는 중에 읽으면 여기서 터집니다.",
      },
      {
        icon: "file",
        id: "html",
        label: "완성된 HTML",
        sublabel: "내용 + 직렬화된 상태",
        kind: "outbound",
        col: 0,
        row: 1,
        colSpan: 2,
        detail:
          "받는 순간 내용이 보입니다. 검색 엔진과 메신저 미리보기도 여기서 읽습니다. 상태를 함께 실어 보내면 브라우저가 같은 데이터를 다시 받지 않아도 됩니다.",
      },
      {
        icon: "eye",
        id: "paint",
        label: "첫 화면",
        sublabel: "보이지만 아직 안 눌림",
        kind: "domain",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "이 구간이 이 방식의 핵심이자 함정입니다. 사용자 눈에는 완성된 화면이지만 버튼은 아직 반응하지 않습니다.",
      },
      {
        icon: "package",
        id: "bundle",
        label: "자바스크립트 묶음",
        shortLabel: "JS 묶음",
        sublabel: "받고 · 실행",
        kind: "inbound",
        col: 0,
        row: 2,
        detail:
          "화면이 이미 보이는 동안 뒤에서 받습니다. 그래도 받아야 하는 양은 줄지 않습니다.",
      },
      {
        icon: "glue",
        id: "hydrate",
        label: "하이드레이션",
        sublabel: "있는 DOM 에 동작 붙이기",
        kind: "core",
        col: 1,
        row: 2,
        colSpan: 2,
        detail:
          "web.dev 는 하이드레이션이 DOM 이 바뀌지 않는다고 가정한다고 적습니다. 서버와 브라우저의 결과가 다르면 이 가정이 깨집니다.",
      },
      {
        icon: "focus",
        id: "ready",
        label: "상호작용 가능",
        shortLabel: "조작 가능",
        sublabel: "이제 눌립니다",
        kind: "store",
        col: 3,
        row: 2,
        detail:
          "여기까지 와야 버튼이 동작합니다. 보이는 시점과 눌리는 시점 사이의 간격이 이 방식의 대가입니다.",
      },
      {
        shortLabel: "화면이 보여도 클릭은 아직",
        icon: "clock",
        id: "cost",
        label: "대가",
        sublabel: "TTFB 증가 · 하이드레이션 비용 · 서버 부하",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "web.dev 는 서버 렌더링이 페이지의 TTFB 를 늘릴 수 있고, 재하이드레이션이 FCP 를 개선하더라도 TBT 와 INP 에는 상당한 악영향을 줄 수 있다고 지적합니다.",
      },
    ],
    runtimeEdges: [
      { from: "request", to: "fetch", kind: "runtime" },
      { from: "fetch", to: "render", kind: "data", label: "데이터" },
      { from: "render", to: "html", kind: "data", label: "HTML 문자열" },
      { from: "html", to: "paint", kind: "runtime", label: "즉시 보임" },
      { from: "html", to: "bundle", kind: "async", label: "뒤에서 로드" },
      { from: "bundle", to: "hydrate", kind: "runtime" },
      { from: "hydrate", to: "ready", kind: "runtime", label: "동작 연결" },
      { from: "paint", to: "cost", kind: "async", label: "그 사이의 간격" },
    ],
    dependencyEdges: [
      { from: "render", to: "fetch", kind: "dependency" },
      { from: "hydrate", to: "html", kind: "dependency" },
    ],
    runtimeNote:
      "서버가 완성된 HTML을 보내면 브라우저가 내용을 먼저 표시합니다. 중요한 것은 '첫 화면'과 '상호작용 가능' 사이에 간격이 있다는 점입니다. 사용자는 완성된 화면을 보고 버튼을 누르지만 아무 일도 일어나지 않을 수 있습니다. 이 간격은 묶음의 크기와 기기 성능에 비례하며, 빈 화면이 아니라 '눌리지 않는 화면'이라는 점에서 더 혼란스럽습니다.",
    dependencyNote:
      "컴포넌트 코드가 서버와 브라우저 양쪽에서 import 된다는 것이 이 구조의 전제입니다. 그래서 그리는 중에 window·document·localStorage 를 읽는 코드는 서버에서 즉시 터지고, 거꾸로 서버에만 있는 환경 변수나 파일 시스템을 읽는 코드는 브라우저 묶음에 섞여 들어갈 수 있습니다. 양쪽 모두 import 경로를 따라가면 드러나므로, 경계가 되는 파일을 분명히 해 두는 것이 실질적인 방어입니다.",
    groups: [
      {
        shortLabel: "서버",
        label: "서버에서",
        fromCol: 0,
        toCol: 3,
        fromRow: 0,
        toRow: 0,
        tone: "core",
      },
      {
        shortLabel: "브라우저",
        label: "브라우저에서",
        fromCol: 0,
        toCol: 3,
        fromRow: 2,
        toRow: 2,
        tone: "inbound",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄은 '서버에서'로 요청, 데이터 조회, 서버 렌더러가 이어집니다. 둘째 줄에는 완성된 HTML 과 그것으로 바로 보이는 첫 화면이 있습니다. 셋째 줄은 '브라우저에서'로 자바스크립트 묶음, 하이드레이션, 상호작용 가능이 이어집니다. 맨 아랫줄은 TTFB 증가·하이드레이션 비용·서버 부하라는 대가이며 전체 폭에 걸쳐 있습니다. 첫 화면이 보이는 시점과 상호작용이 가능해지는 시점 사이에 간격이 있습니다.",
  },

  flow: [
    {
      action: "첫 페이지 요청",
      trace: [],
      id: "req",
      title: "요청이 서버에 닿습니다",
      actor: "브라우저",
      what: "주소에 맞는 경로가 서버에서 선택됩니다. 매 요청마다 일어납니다.",
      data: "GET /orders/A-1024.",
      codeLocation: "서버의 경로 처리",
      failure:
        "요청마다 그리므로 방문자가 늘면 서버 비용이 비례해서 늘어납니다. 같은 결과가 반복된다면 캐시나 정적 렌더링을 먼저 검토할 자리입니다.",
      highlight: "request",
    },
    {
      action: "주문 데이터 조회",
      trace: [["request", "fetch"]],
      id: "data",
      title: "서버에서 데이터를 가져옵니다",
      actor: "서버",
      what: "HTML 을 만들기 전에 필요한 값을 조회합니다. 브라우저보다 데이터에 가까운 자리입니다.",
      data: "주문 1건 + 배송 상태.",
      codeLocation: "app/orders/[id]/page.tsx 의 데이터 조회",
      failure:
        "여기가 느리면 그만큼 첫 바이트가 늦어집니다. web.dev 는 서버 렌더링이 페이지의 TTFB 를 늘릴 수 있다고 지적하며, 이것이 이 방식의 주된 대가입니다.",
      highlight: "fetch",
    },
    {
      action: "데이터를 HTML로 변환",
      trace: [["fetch", "render"]],
      id: "render",
      title: "컴포넌트를 HTML 문자열로 만듭니다",
      actor: "서버 렌더러",
      what: "같은 컴포넌트 코드를 DOM 없는 환경에서 실행합니다.",
      data: "컴포넌트 트리 → HTML 문자열.",
      codeLocation: "프레임워크 내부",
      failure:
        "그리는 중에 window 나 localStorage 를 읽으면 여기서 터집니다. 전형적인 함정이며, 브라우저에서만 돌려 볼 때는 전혀 드러나지 않습니다.",
      highlight: "render",
    },
    {
      action: "HTML과 초기 상태 전송",
      trace: [["render", "html"]],
      id: "send",
      title: "HTML 과 상태를 함께 보냅니다",
      actor: "서버",
      what: "완성된 HTML 에 서버가 쓴 데이터를 직렬화해 함께 실어 보냅니다.",
      data: "HTML + script 태그 안의 JSON.",
      codeLocation: "응답 본문",
      failure:
        "그 JSON 은 누구나 볼 수 있습니다. 내부용 필드나 다른 사용자의 정보가 섞여 들어가는 사고가 흔하며, 화면에 표시되지 않아도 그대로 노출됩니다.",
      highlight: "html",
    },
    {
      action: "브라우저에 내용 표시",
      trace: [["html", "paint"]],
      id: "paint",
      title: "내용이 즉시 보입니다",
      actor: "브라우저",
      what: "HTML 을 받자마자 그립니다. JavaScript 를 기다리지 않습니다.",
      data: "완성된 화면 — 다만 아직 눌리지 않습니다.",
      codeLocation: "브라우저 내부",
      failure:
        "사용자는 완성된 화면으로 보고 버튼을 누릅니다. 반응이 없으면 다시 누르고, 하이드레이션이 끝난 뒤 두 번 실행되기도 합니다.",
      highlight: "paint",
    },
    {
      action: "JS로 클릭 동작 연결",
      trace: [["html", "bundle"], ["bundle", "hydrate"], ["hydrate", "ready"]],
      id: "hydrate",
      title: "같은 코드를 브라우저에서 한 번 더 실행합니다",
      actor: "하이드레이션",
      what: "이미 있는 DOM 에 이벤트와 상태를 붙입니다. 새로 만들지 않습니다.",
      data: "서버의 DOM + 직렬화된 상태 → 동작하는 화면.",
      codeLocation: "클라이언트 진입점",
      failure:
        "서버와 브라우저가 만든 결과가 다르면 문제가 생깁니다. web.dev 는 하이드레이션이 DOM 이 바뀌지 않는다고 가정한다고 적습니다. 현재 시각이나 무작위 값을 그리는 중에 쓰면 두 결과가 달라집니다.",
      highlight: "hydrate",
    },
  ],

  directory: {
    tree: [
      { path: "app", depth: 0, kind: "dir" },
      { path: "orders/[id]", depth: 1, kind: "dir" },
      {
        path: "page.tsx",
        depth: 2,
        kind: "file",
        note: "서버에서 실행. 데이터를 직접 가져옵니다.",
      },
      { path: "src", depth: 0, kind: "dir" },
      {
        path: "components/server",
        depth: 1,
        kind: "dir",
        note: "서버에서만. 브라우저 API 를 쓰지 않습니다.",
      },
      { path: "OrderSummary.tsx", depth: 2, kind: "file" },
      {
        path: "components/client",
        depth: 1,
        kind: "dir",
        note: "하이드레이션 대상. 묶음 크기에 직접 더해집니다.",
      },
      { path: "RefreshButton.tsx", depth: 2, kind: "file" },
      {
        path: "lib/browser-only.ts",
        depth: 1,
        kind: "file",
        note: "브라우저 전용 API 를 한곳에 모아 둡니다.",
      },
      {
        path: "lib/server-only.ts",
        depth: 1,
        kind: "file",
        note: "비밀 값과 서버 전용 접근을 모아 둡니다.",
      },
    ],
    rationale: [
      {
        title: "서버용과 클라이언트용 폴더를 가른 이유",
        detail:
          "같은 코드가 양쪽에서 돌아가는 구조라, 어느 쪽에서 실행되는지가 보이지 않으면 실수가 조용히 들어옵니다. 폴더가 갈려 있으면 import 한 줄만 봐도 '이것이 브라우저 묶음에 들어가는가'를 알 수 있고, 리뷰에서도 눈에 띕니다.",
      },
      {
        title: "브라우저 전용 API 를 한 파일에 모은 이유",
        detail:
          "window 나 localStorage 를 쓰는 코드가 흩어져 있으면 어느 것이 서버에서 터질지 미리 알 수 없습니다. 한곳에 모아 두면 그 파일만 주의하면 되고, '이 파일은 그리는 중에 호출하지 않는다'는 규칙 하나로 정리됩니다.",
      },
      {
        title: "서버 전용 접근을 따로 표시한 이유",
        detail:
          "환경 변수나 데이터베이스 접근 코드가 실수로 클라이언트 컴포넌트에 import 되면 비밀 값이 브라우저 묶음에 들어갈 수 있습니다. 파일을 분리하고 서버 전용임을 표시해 두면 그런 import 가 빌드 단계에서 오류로 드러납니다.",
      },
    ],
    alternatives:
      "프레임워크에 따라 서버·클라이언트 구분을 폴더가 아니라 파일 맨 위의 지시어나 파일 이름 규칙으로 표현하기도 합니다. 어느 쪽이든 목적은 같습니다 — '이 코드가 어디서 실행되는가'를 읽는 사람이 즉시 알 수 있게 하는 것입니다. 구분이 보이지 않는 구조에서는 서버에서만 터지는 오류와 브라우저로 새는 비밀 값이 반복됩니다.",
    caveat:
      "폴더 이름은 실행 환경을 강제하지 않습니다. components/server/ 안의 파일을 클라이언트 컴포넌트가 import 하면 그 코드는 브라우저 묶음에 들어가고, 폴더 이름은 거짓말이 됩니다. 프레임워크가 제공하는 경계 표시나 린트 규칙을 함께 써야 실제로 지켜집니다.",
  },

  code: {
    intro:
      "주문 조회 페이지를 서버에서 그려 보냅니다. 첫 번째 탭은 프레임워크 없이 Node 서버에서 React 를 직접 그려, 서버 렌더링과 하이드레이션이 정확히 무슨 일인지 보여 줍니다. 두 번째 탭은 프레임워크가 그 일을 대신할 때의 모습과, 그때 새로 생기는 판단거리를 다룹니다.",
    howToRun:
      "첫 번째 탭은 Node와 React를 사용합니다. 주문 조회 모듈을 준비하고, JSX를 변환한 뒤 client.js를 브라우저용으로 번들링해 제공하세요. 서버를 띄우고 브라우저에서 JavaScript 를 끈 채 열어 보면 내용이 그대로 보이는 것을 확인할 수 있고, 켜고 열면 버튼이 동작하기 시작합니다. 그 두 상태의 차이가 하이드레이션입니다.",
    tracks: [
      {
        id: "plain",
        label: "프레임워크 없이",
        stack: "Node 20+ · React 19 · react-dom/server · JavaScript",
        files: [
          {
            path: "server.js",
            lang: "javascript",
            highlightLines: [19, 26, 27, 32],
            highlightNote:
              "컴포넌트를 HTML 문자열로 만드는 한 줄과, 서버가 쓴 데이터를 함께 실어 보내는 부분입니다. 직렬화된 데이터는 브라우저에서 읽을 수 있으므로 전달할 필드를 먼저 선별합니다.",
            code: `import { createServer } from 'node:http';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { OrderView } from './src/OrderView.js';
import { findOrder } from './src/db.js';

createServer(async (req, res) => {
  const id = req.url.replace('/orders/', '');

  // 브라우저보다 데이터에 가까운 자리입니다.
  const { status, shippingNote } = await findOrder(id);
  const order = { id, status, shippingNote }; // 이 화면에서 보여 줄 값만 전달

  // 컴포넌트를 HTML "문자열"로 만듭니다.
  // DOM 이 없는 환경이므로, 이 호출 안에서
  // window 나 localStorage 를 읽는 코드가 있으면
  // 여기서 바로 터집니다. 브라우저에서만 돌려 볼 때는
  // 전혀 드러나지 않는 종류의 오류입니다.
  const html = renderToString(createElement(OrderView, { order }));

  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(\`<!DOCTYPE html>
<html lang="ko">
  <head><meta charset="utf-8" /><title>주문 \${order.id}</title></head>
  <body>
    <div id="root">\${html}</div>
    <script id="__DATA__" type="application/json">\${
      // 서버에서 선별한 초기 데이터를 함께 보냅니다.
      // 브라우저가 같은 데이터를 다시 받지 않아도 되지만,
      // 이 JSON 은 누구나 볼 수 있습니다 —
      // 민감한 필드는 직렬화 전에 제외해야 합니다.
      JSON.stringify(order).replace(/</g, '\\\\u003c')
    }</script>
    <script type="module" src="/client.js"></script>
  </body>
</html>\`);
}).listen(3000);`,
            does:
              "요청마다 주문을 조회하고, 컴포넌트를 HTML 로 만들어 데이터와 함께 보냅니다.",
            connects:
              "브라우저와 같은 OrderView 컴포넌트를 import 합니다. 그것이 이 구조의 전제입니다.",
            principle:
              "web.dev 가 말하는 서버 렌더링 그대로입니다 — JavaScript 대신 HTML 을 보내려고 서버에서 앱을 그립니다.",
            production:
              "JSON 을 그대로 넣으면 스크립트 주입 위험이 있어 최소한의 치환만 넣었는데, 실제로는 더 철저한 처리가 필요합니다. 또 응답을 한 번에 만들어 보내므로 데이터 조회가 느리면 첫 바이트까지 전부 기다리게 됩니다 — 스트리밍이 푸는 문제가 이것입니다. 오류 처리와 404 도 빠져 있습니다.",
          },
          {
            path: "client.js + src/OrderView.js",
            lang: "jsx",
            highlightLines: [12, 13, 16, 17, 18, 25],
            highlightNote:
              "새로 만들지 않고 있는 DOM 에 붙이는 지점과, 서버·브라우저 양쪽에서 같은 결과가 나와야 하는 이유가 드러나는 부분입니다.",
            code: `// ── client.js ────────────────────────────────────────
import { hydrateRoot } from 'react-dom/client';
import { createElement } from 'react';
import { OrderView } from './src/OrderView.js';

// createRoot 가 아니라 hydrateRoot 입니다.
// createRoot 는 있는 내용을 버리고 처음부터 그립니다 —
// 그러면 서버에서 그린 의미가 사라지고,
// 화면이 한 번 깜빡입니다.
// hydrateRoot 는 이미 있는 DOM 을 그대로 쓰면서
// 이벤트와 상태만 붙입니다.
const order = JSON.parse(
  document.getElementById('__DATA__').textContent
);

hydrateRoot(
  document.getElementById('root'),
  createElement(OrderView, { order })
);

// ── src/OrderView.js ─────────────────────────────────
import { useState } from 'react';

export function OrderView({ order }) {
  const [open, setOpen] = useState(false);

  // 서버와 브라우저에서 "같은" 결과가 나와야 합니다.
  // 여기서 Date.now() 나 Math.random() 을 쓰면
  // 두 결과가 달라지고, web.dev 가 적은 대로
  // 하이드레이션은 DOM 이 바뀌지 않는다고 가정하므로
  // 그 가정이 깨집니다.
  return (
    <main>
      <h1>주문 {order.id}</h1>
      <p>상태: {order.status}</p>

      {/* 이 버튼은 HTML 로는 이미 보이지만,
          하이드레이션이 끝나기 전에는 눌러도
          아무 일도 일어나지 않습니다. */}
      <button type="button" onClick={() => setOpen((v) => !v)}>
        배송 정보 {open ? '접기' : '펼치기'}
      </button>

      {open && <p>{order.shippingNote}</p>}
    </main>
  );
}`,
            does:
              "서버가 보낸 데이터를 읽어, 이미 있는 DOM 에 같은 컴포넌트를 붙입니다.",
            connects:
              "서버와 같은 컴포넌트를 import 합니다. 상태는 HTML 에 실려 온 JSON 에서 읽습니다.",
            principle:
              "하이드레이션은 다시 그리는 것이 아니라 붙이는 것입니다. 그래서 서버와 브라우저의 결과가 같아야 한다는 제약이 따라옵니다.",
            production:
              "서버와 브라우저의 결과가 다를 때 React 가 경고를 내지만, 운영 빌드에서는 조용히 넘어가는 경우도 있습니다. 시간·지역·무작위 값처럼 환경에 따라 달라지는 것은 서버에서 확정해 데이터로 내려보내거나, 하이드레이션 이후에만 그리도록 미뤄야 합니다.",
          },
        ],
      },
      {
        id: "next",
        label: "프레임워크에서",
        stack: "Next.js 16 App Router · React 19 · TypeScript",
        files: [
          {
            path: "app/orders/[id]/page.tsx",
            lang: "tsx",
            highlightLines: [13, 14, 23],
            highlightNote:
              "데이터를 가져오는 코드가 컴포넌트 안에 그대로 있는 부분입니다. 이 코드는 브라우저 묶음에 들어가지 않습니다.",
            code: `import { findOrder } from "@/lib/server-only";
import { RefreshButton } from "@/components/client/RefreshButton";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 이 컴포넌트는 서버에서만 실행됩니다.
  // 데이터베이스를 직접 부를 수 있고,
  // 이 파일의 코드는 브라우저로 내려가지 않습니다 —
  // 묶음 크기에 더해지지 않는다는 뜻이기도 합니다.
  const { id } = await params;
  const order = await findOrder(id);

  return (
    <main>
      <h1>주문 {order.id}</h1>
      <p>상태: {order.status}</p>

      {/* 동작이 필요한 부분만 클라이언트 컴포넌트로 둡니다.
          이 경계가 곧 브라우저가 받는 코드의 경계입니다. */}
      <RefreshButton orderId={order.id} />
    </main>
  );
}`,
            does:
              "주소의 주문 번호로 데이터를 조회하고, 그 값으로 화면을 그립니다.",
            connects:
              "서버 전용 모듈을 직접 부릅니다. 동작이 필요한 조각만 클라이언트 컴포넌트로 가져옵니다.",
            principle:
              "서버에서만 도는 코드와 브라우저로 내려가는 코드의 경계가 파일 단위로 드러납니다. 그 경계가 곧 묶음 크기의 경계입니다.",
            production:
              "이 예제는 요청마다 그립니다. 주문 상태가 자주 바뀌지 않는다면 캐시나 재검증을 두어 서버 부하를 줄일 수 있고, 데이터 조회가 느리다면 그 부분만 스트리밍으로 미루는 선택도 있습니다. 오류와 없는 주문에 대한 처리도 따로 필요합니다.",
          },
          {
            path: "components/client/RefreshButton.tsx",
            lang: "tsx",
            highlightLines: [1, 20, 21, 22, 23],
            highlightNote:
              "브라우저로 내려가는 코드의 시작점을 명시하는 부분입니다. 이 경계가 하이드레이션 비용을 결정합니다.",
            code: `"use client";
// 이 선언이 경계입니다.
// 여기서부터 아래로 import 되는 모든 것이
// 브라우저 묶음에 들어가고, 하이드레이션 대상이 됩니다.
// 경계를 트리 위쪽에 둘수록 묶음이 커지므로,
// 가능한 한 잎에 가까운 자리에 두는 편이 낫습니다.

import { useState, useTransition } from "react";
import { refreshOrder } from "@/app/actions";

export function RefreshButton({ orderId }: { orderId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await refreshOrder(orderId);
            setMessage(result.message);
          })
        }
      >
        {pending ? "확인 중…" : "상태 새로고침"}
      </button>
      {message ? <p aria-live="polite">{message}</p> : null}
    </>
  );
}`,
            does:
              "버튼을 그리고, 눌리면 서버 동작을 불러 결과 메시지를 보여 줍니다.",
            connects:
              "서버 액션을 부릅니다. 이 파일과 그 아래 import 가 브라우저 묶음에 들어갑니다.",
            principle:
              "하이드레이션 비용은 '브라우저로 내려가는 코드의 양'에 비례합니다. 경계를 잎 쪽으로 내리는 것이 그 비용을 줄이는 가장 직접적인 방법입니다.",
            production:
              "요청 중에 버튼을 비활성화했지만, 실패했을 때의 처리와 중복 클릭 방지가 더 필요합니다. 또 aria-live 영역에 같은 메시지를 반복해 넣으면 읽히지 않을 수 있어 실제로는 비웠다 넣는 처리를 씁니다.",
          },
        ],
      },
    ],
    omitted: [
      "스트리밍 — 준비된 조각부터 보내기",
      "서버에서 그린 결과의 캐시와 재검증",
      "서버와 브라우저 결과가 다를 때의 진단",
      "요청별 컨텍스트(쿠키·사용자) 전달",
      "오류 경계와 404 처리",
    ],
  },

  changes: [
    {
      id: "share",
      label: "링크 미리보기",
      trigger: "주문 조회 링크를 메신저에 붙이면 미리보기가 비어 보입니다.",
      before:
        "주문 본문은 로그인 후 서버에서 렌더링합니다. 링크 미리보기 도구가 읽을 수 있는 공개 제목과 설명은 비어 있습니다.",
      impactPoint:
        "로그인하지 않아도 볼 수 있는 서비스 이름과 안내 문구만 메타데이터로 제공합니다.",
      touched: [
        { path: "app/orders/[id]/page.tsx", why: "주문자 이름, 주문번호, 금액이 드러나지 않는 공통 미리보기를 설정합니다." },
      ],
      untouched: [
        {
          path: "components/client/RefreshButton.tsx",
          why: "동작은 무관합니다.",
        },
        { path: "lib/server-only.ts", why: "조회 방법은 같습니다." },
      ],
      caveat:
        "공개 링크라면 그 HTML 에 무엇이 들어가는지 다시 봐야 합니다. 서버가 쓴 데이터를 통째로 직렬화해 실어 보내는 구조라면, 화면에 표시하지 않는 필드까지 함께 나갑니다. 미리보기가 생기는 것과 정보가 새는 것은 같은 변경의 양면입니다.",
      condition:
        "서버가 요청 시점에 데이터를 알고 있을 때 성립합니다. 로그인이 필요한 화면이라면 미리보기에 무엇을 보일지 따로 정해야 합니다.",
      versus:
        "클라이언트에서만 그렸다면 미리보기를 위해 별도의 서버 경로를 만들어야 했습니다.",
    },
    {
      id: "hydration-mismatch",
      label: "시간 표시 오류",
      trigger:
        "콘솔에 서버와 브라우저의 결과가 다르다는 경고가 뜨고, 화면이 한 번 깜빡입니다.",
      before:
        "주문 시각을 '3분 전' 같은 상대 시간으로 그리고 있었습니다. 서버에서 그릴 때와 브라우저에서 그릴 때의 현재 시각이 다릅니다.",
      impactPoint:
        "환경에 따라 달라지는 값을 그리는 중에 쓰지 않도록 고칩니다. 서버에서 확정해 내려보내거나, 하이드레이션 이후에만 그립니다.",
      touched: [
        {
          path: "components/OrderTime.tsx",
          why: "절대 시각을 그리고, 상대 표기는 하이드레이션 뒤에 붙입니다.",
        },
      ],
      untouched: [
        { path: "app/orders/[id]/page.tsx", why: "데이터 조회는 그대로입니다." },
        { path: "서버 설정", why: "무관합니다." },
      ],
      caveat:
        "web.dev 는 하이드레이션이 DOM 이 바뀌지 않는다고 가정한다고 적습니다. 그 가정이 깨지면 React 가 해당 부분을 다시 그리게 되고, 눈에 보이는 깜빡임과 함께 성능 비용도 생깁니다. 시간·지역·무작위 값·사용자 설정이 전형적인 원인이며, 운영 빌드에서는 경고 없이 넘어가기도 해서 더 늦게 발견됩니다.",
      condition:
        "서버와 브라우저가 같은 입력으로 같은 결과를 낼 때만 하이드레이션이 깨끗하게 끝납니다.",
      versus:
        "클라이언트에서만 그렸다면 이 문제가 아예 없습니다. 서버 렌더링을 들이면서 새로 생기는 종류의 제약입니다.",
    },
    {
      id: "slow-ttfb",
      label: "첫 응답 지연",
      trigger: "서버 렌더링으로 바꿨더니 첫 바이트가 오히려 늦어졌습니다.",
      before:
        "데이터 조회 세 건을 차례로 기다린 뒤에야 HTML 을 만들기 시작했습니다. 그동안 브라우저는 아무것도 받지 못합니다.",
      impactPoint:
        "조회를 동시에 하거나, 느린 부분만 나중에 보내도록 미룹니다. 뒤쪽이 스트리밍의 영역입니다.",
      touched: [
        {
          path: "app/orders/[id]/page.tsx",
          why: "조회를 병렬로 바꾸고, 느린 영역을 경계로 감쌉니다.",
        },
      ],
      untouched: [
        { path: "components/client/", why: "동작은 무관합니다." },
      ],
      caveat:
        "web.dev 는 서버 렌더링이 페이지의 TTFB 를 늘릴 수 있다고 지적합니다. 전부 만들고 보내는 구조에서는 가장 느린 조회 하나가 전체를 붙잡습니다. 병렬화로 줄일 수 있는 부분은 줄이고, 남는 부분은 스트리밍으로 넘기는 것이 순서입니다.",
      condition:
        "조회들이 서로 의존하지 않을 때 병렬화가 가능합니다. 앞의 결과가 뒤의 입력이면 그대로 직렬입니다.",
      versus:
        "클라이언트에서 그렸다면 첫 바이트는 빨랐겠지만, 내용이 보이기까지는 더 오래 걸렸을 것입니다. 무엇을 재는지에 따라 답이 달라집니다.",
    },
  ],

  pros: [
    {
      claim: "내용이 즉시 보입니다",
      because:
        "HTML 에 이미 내용이 들어 있어, JavaScript 를 기다리지 않고 그릴 수 있습니다.",
      unless:
        "서버에서 데이터를 조회하는 시간이 길면 첫 바이트 자체가 늦어집니다. 보이는 시점이 빨라진 만큼 시작이 늦어질 수 있습니다.",
    },
    {
      claim: "기계가 읽을 수 있습니다",
      because:
        "검색 엔진과 메신저 미리보기가 받은 HTML 만 읽어도 내용을 알 수 있습니다.",
      unless:
        "공개 링크라면 그 HTML 에 무엇이 실려 나가는지 함께 봐야 합니다. 읽히기 쉬워진 만큼 새기도 쉬워집니다.",
    },
    {
      claim: "데이터에 가까운 곳에서 조회합니다",
      because:
        "서버와 데이터베이스 사이의 왕복이 브라우저보다 짧습니다. 여러 번 조회해도 비용이 작습니다.",
      unless:
        "그만큼 서버가 일을 더 하므로 방문자가 늘면 비용도 비례해 늘어납니다.",
    },
    {
      claim: "브라우저 코드 일부를 보내지 않아도 됩니다",
      because:
        "서버에서만 실행되는 컴포넌트의 코드는 묶음에 들어가지 않습니다.",
      unless:
        "경계를 트리 위쪽에 두면 거의 전부가 클라이언트 쪽으로 넘어갑니다. 경계를 어디 두느냐가 실제 이득을 결정합니다.",
    },
  ],

  cons: [
    {
      claim: "첫 바이트까지의 시간이 늘어납니다",
      because:
        "서버가 데이터를 조회하고 HTML 을 만든 뒤에야 응답이 시작됩니다. web.dev 도 서버 렌더링이 페이지의 TTFB 를 늘릴 수 있다고 지적합니다.",
      unless:
        "스트리밍으로 준비된 조각부터 보내면 완화됩니다. 조회 자체가 느린 문제는 그대로 남습니다.",
    },
    {
      claim: "보이는 시점과 눌리는 시점이 어긋납니다",
      because:
        "HTML 은 즉시 보이지만 동작은 하이드레이션이 끝나야 붙습니다. 사용자는 완성된 화면으로 보고 누릅니다.",
      unless:
        "묶음이 작으면 간격이 짧습니다. web.dev 는 재하이드레이션이 FCP 를 개선하더라도 TBT 와 INP 에는 상당한 악영향을 줄 수 있다고 지적합니다.",
    },
    {
      claim: "같은 코드가 양쪽에서 돌아야 합니다",
      because:
        "브라우저 전용 API 를 그리는 중에 쓰면 서버에서 터지고, 서버 전용 값은 브라우저로 새면 안 됩니다. 두 방향 모두 신경 써야 합니다.",
      unless:
        "경계를 파일로 분명히 하고 린트로 막으면 상당 부분 걸러집니다. 완전하지는 않습니다.",
    },
    {
      claim: "서버가 필요하고 비용이 방문량에 비례합니다",
      because:
        "요청마다 그리므로 정적 파일만 올려 두는 것으로는 끝나지 않습니다.",
      unless:
        "결과를 캐시하거나 미리 만들어 두면 줄어듭니다. 그러면 더 이상 요청마다 그리는 것이 아니게 됩니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "내용이 요청마다 달라지고 공개되어야 할 때",
        why:
          "미리 만들어 둘 수 없으면서 검색과 공유가 필요한 경우, 이 방식이 거의 유일한 답입니다.",
      },
      {
        case: "첫 화면의 내용이 중요할 때",
        why:
          "방문자가 한 화면만 보고 떠나는 경우, 그 한 화면이 얼마나 빨리 보이는지가 전부입니다.",
      },
      {
        case: "데이터 조회가 서버에서 훨씬 빠를 때",
        why:
          "브라우저에서 여러 번 왕복할 것을 서버에서 한 번에 끝낼 수 있습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "내용이 모든 방문자에게 같을 때",
        why:
          "미리 만들어 두고 내주는 편이 더 빠르고 서버도 필요 없습니다.",
      },
      {
        case: "로그인한 사용자만 쓰는 내부 업무 화면일 때",
        why:
          "검색 노출이 필요 없고, 한 번 들어오면 오래 머무르므로 첫 화면 비용이 상대적으로 작습니다.",
      },
      {
        case: "상호작용이 거의 전부인 화면일 때",
        why:
          "서버가 그려도 결국 하이드레이션을 기다려야 눌립니다. 보이는 시점만 당기고 비용은 그대로입니다.",
      },
    ],
    teamNeeds:
      "같은 코드가 두 환경에서 돈다는 사실을 팀 전체가 의식해야 합니다. 그리는 중에 window 를 읽는 코드는 서버에서 터지고, 현재 시각이나 무작위 값을 쓰면 서버와 브라우저의 결과가 달라집니다. 둘 다 브라우저에서만 돌려 볼 때는 드러나지 않으므로, 서버에서 실제로 그려 보는 확인이 개발 과정에 들어 있어야 합니다. 또 서버가 쓴 데이터가 HTML 에 실려 나간다는 점 — 화면에 표시하지 않는 필드까지 포함해서 — 을 공개 페이지마다 확인하는 습관이 필요합니다.",
    smallProjectCost:
      "서버를 운영해야 하고, 서버와 브라우저 양쪽에서 도는 코드를 관리해야 합니다. 화면이 몇 개뿐이고 내용이 자주 바뀌지 않는다면 미리 만들어 두는 쪽이 비용도 복잡도도 훨씬 낮습니다. 요청마다 달라지는 내용이 실제로 있을 때 꺼내는 수단입니다.",
  },

  misconceptions: [
    {
      claim: "서버 렌더링을 쓰면 JavaScript 를 보내지 않아도 된다.",
      verdict: "아니요",
      explanation:
        "서버가 보내는 것은 HTML 이고, 거기에는 동작이 없습니다. 버튼이 눌리려면 같은 코드를 브라우저에서 한 번 더 실행해야 하며, web.dev 는 이것을 하이드레이션이라 부르고 서버에서 그려진 HTML 에 애플리케이션 상태와 상호작용을 더하기 위해 클라이언트 스크립트를 실행하는 것이라고 설명합니다. 묶음 크기는 줄지 않고, 오히려 HTML 과 직렬화된 데이터만큼 전송량이 늘어납니다.",
    },
    {
      claim: "서버 렌더링은 언제나 더 빠르다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "내용이 보이는 시점은 대개 빨라집니다. 하지만 web.dev 는 서버 렌더링이 페이지의 TTFB 를 늘릴 수 있다고 지적합니다 — 서버가 데이터를 조회하고 HTML 을 만드는 동안 브라우저는 아무것도 받지 못합니다. 또 재하이드레이션이 FCP 를 개선하더라도 TBT 와 INP 에는 상당한 악영향을 줄 수 있다고도 적습니다. 무엇을 재느냐에 따라 답이 달라집니다.",
    },
    {
      claim: "화면이 보이면 쓸 수 있는 상태다.",
      verdict: "아니요",
      explanation:
        "이 구조에서 가장 혼란스러운 지점입니다. HTML 이 도착하면 완성된 화면이 보이지만, 하이드레이션이 끝나기 전에는 버튼을 눌러도 아무 일이 일어나지 않습니다. 빈 화면이라면 사용자가 기다리지만, 완성된 화면은 누르게 만듭니다. 그래서 반응이 없으면 다시 누르고, 하이드레이션 이후 두 번 실행되기도 합니다.",
    },
    {
      claim: "서버와 브라우저에서 결과가 조금 달라도 괜찮다.",
      verdict: "아니요",
      explanation:
        "web.dev 는 하이드레이션이 DOM 이 바뀌지 않는다고 가정한다고 적습니다. 결과가 다르면 그 가정이 깨져 해당 부분을 다시 그리게 되고, 눈에 보이는 깜빡임과 성능 비용이 함께 생깁니다. 현재 시각·무작위 값·지역 설정·사용자별 저장소가 전형적인 원인이며, 운영 빌드에서는 경고 없이 넘어가기도 해 더 늦게 발견됩니다.",
    },
    {
      claim: "서버에서 그리면 데이터를 안전하게 다룰 수 있다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "데이터베이스 접근 코드와 비밀 키가 브라우저로 내려가지 않는 것은 맞습니다. 하지만 서버가 쓴 데이터를 직렬화해 HTML 에 실어 보내는 구조라면, 그 JSON 은 누구나 볼 수 있습니다. 화면에 표시하지 않는 필드도 그대로 나가므로, 객체를 통째로 내려보내는 습관이 그대로 정보 노출이 됩니다. 내려보낼 값을 명시적으로 고르는 것이 실질적인 방어입니다.",
    },
  ],

  related: [
    {
      slug: "csr-spa",
      relation:
        "대비이자 조합. 첫 화면은 서버가, 그 뒤 전환은 클라이언트가 맡는 구성이 흔합니다.",
    },
    {
      slug: "streaming-ssr",
      relation:
        "개선. 전부 만들고 보내는 대신 준비된 조각부터 보내 첫 바이트 문제를 줄입니다.",
    },
    {
      slug: "static-rendering",
      relation:
        "대비. 그리는 시점이 요청 때가 아니라 빌드 때입니다. 내용이 같다면 그쪽이 낫습니다.",
    },
    {
      slug: "islands",
      relation:
        "대안. 하이드레이션 비용이 문제라면 필요한 부분에만 동작을 붙이는 쪽을 봅니다.",
    },
    {
      slug: "server-components",
      relation:
        "다음 단계. 어떤 컴포넌트를 브라우저로 내려보낼지 자체를 다루는 모델입니다.",
    },
  ],

  takeaways: [
    "요청마다 서버에서 HTML 을 만들어 보냅니다. 받는 순간 내용이 보이고, 검색 엔진과 미리보기도 읽을 수 있습니다.",
    "하이드레이션은 별도의 단계입니다. 같은 컴포넌트를 브라우저에서도 실행한다면 서버 렌더링만으로 자바스크립트 용량이 줄어들지는 않습니다.",
    "보이는 시점과 눌리는 시점 사이에 간격이 있습니다. 완성된 화면이 아직 반응하지 않는다는 점이 빈 화면보다 혼란스럽습니다.",
    "서버와 브라우저의 결과가 같아야 합니다. 현재 시각·무작위 값·지역 설정이 전형적인 어긋남의 원인입니다.",
    "초기 데이터를 HTML에 직렬화하면 화면에 표시하지 않는 필드도 브라우저에 전달됩니다. 공개할 값만 선별하고 안전하게 직렬화하세요.",
  ],

  quiz: [
    {
      question:
        "서버 렌더링을 도입했더니 첫 화면은 빨라졌는데, 사용자들이 '버튼을 눌러도 안 된다'고 합니다. 무엇이 일어나고 있을까요?",
      options: [
        "서버 렌더링이 잘못 설정되었습니다",
        "HTML 은 도착해 화면이 보이지만 하이드레이션이 아직 끝나지 않아, 완성돼 보이는 화면이 실제로는 아직 반응하지 않는 상태입니다",
        "데이터베이스 조회가 실패했습니다",
        "CSS 가 늦게 적용되고 있습니다",
      ],
      answerIndex: 1,
      explanation:
        "서버가 보내는 HTML 에는 동작이 없습니다. 버튼이 눌리려면 브라우저에서 같은 코드를 실행해 이벤트를 붙여야 하고, 그 시간은 묶음 크기와 기기 성능에 비례합니다. 빈 화면이면 사용자가 기다리지만 완성된 화면은 누르게 만들기 때문에, 이 간격이 오히려 더 큰 혼란을 낳습니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "주문 시각을 '3분 전'으로 표시했더니 콘솔에 서버와 클라이언트 결과가 다르다는 경고가 뜹니다. 가장 적절한 조치는 무엇일까요?",
      options: [
        "경고를 무시합니다 — 화면은 결국 맞게 보입니다",
        "서버에서 절대 시각을 그려 보내고, 상대 표기는 하이드레이션 이후에 붙입니다",
        "하이드레이션 대신 처음부터 다시 그리도록 바꿉니다",
        "서버의 시간대를 브라우저와 맞춥니다",
      ],
      answerIndex: 1,
      explanation:
        "web.dev 는 하이드레이션이 DOM 이 바뀌지 않는다고 가정한다고 적습니다. 서버에서 그릴 때와 브라우저에서 그릴 때의 현재 시각이 다르면 그 가정이 깨져 해당 부분을 다시 그리게 되고, 깜빡임과 성능 비용이 생깁니다. 시간대를 맞춰도 '지금'이 다르다는 문제는 남습니다. 환경에 따라 달라지는 값은 서버에서 확정하거나 하이드레이션 뒤로 미뤄야 합니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "web.dev 의 'Rendering on the web' 이 서버 렌더링과 하이드레이션에 대해 실제로 지적하는 내용은 무엇일까요?",
      options: [
        "서버 렌더링은 모든 지표를 개선하므로 언제나 선택해야 합니다",
        "서버 렌더링이 TTFB 를 늘릴 수 있고, 재하이드레이션은 FCP 를 개선하더라도 TBT 와 INP 에 상당한 악영향을 줄 수 있습니다",
        "하이드레이션은 DOM 을 처음부터 다시 만듭니다",
        "서버 렌더링을 쓰면 JavaScript 묶음이 필요 없어집니다",
      ],
      answerIndex: 1,
      explanation:
        "문서는 서버 렌더링을 JavaScript 대신 HTML 을 보내려고 서버에서 앱을 그리는 것으로 정의하면서, 그것이 페이지의 TTFB 를 늘릴 수 있다고 적습니다. 또 하이드레이션을 서버에서 그려진 HTML 에 상태와 상호작용을 더하는 클라이언트 스크립트 실행으로 설명하고 DOM 이 바뀌지 않는다고 가정한다고 덧붙이며, 재하이드레이션이 FCP 를 개선하더라도 TBT 와 INP 에는 상당한 악영향을 줄 수 있다고 지적합니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "Sending form data",
      author: "MDN Web Docs",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Sending_and_retrieving_form_data",
      helpsWith: "자바스크립트 없이 브라우저가 폼을 제출할 때 action과 method가 요청을 결정하는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "기술 문서",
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
      title: "Streaming",
      author: "Next.js 공식 문서 (프로젝트에 설치된 next 패키지의 문서)",
      url: "https://nextjs.org/docs/app/guides/streaming",
      helpsWith: "Next.js가 Suspense 경계를 기준으로 준비된 콘텐츠를 먼저 보내는 방식을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "SPA (Single-page application)",
      author: "MDN Web Docs (developer.mozilla.org)",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/SPA",
      helpsWith: "단일 페이지 앱이 문서를 다시 불러오지 않고 현재 화면을 갱신하는 방식을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "hydrateRoot",
      author: "React",
      url: "https://react.dev/reference/react-dom/client/hydrateRoot",
      helpsWith: "서버가 만든 HTML에 React를 연결할 때 필요한 조건과 불일치 처리 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
