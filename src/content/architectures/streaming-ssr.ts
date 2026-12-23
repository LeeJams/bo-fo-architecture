import type { Architecture } from "../types";

export const streamingSsr: Architecture = {
  slug: "streaming-ssr",
  title: "스트리밍 서버 렌더링",
  englishTitle: "Streaming SSR · Suspense Boundaries",
  domain: "frontend",
  category: "rendering",
  difficulty: "advanced",
  concern: "deployment",
  readingMinutes: 18,

  oneLiner:
    "HTML 을 전부 만든 뒤 보내는 대신, 준비된 조각부터 차례로 흘려보내는 방식입니다.",
  solves:
    "느린 데이터 조회 하나가 페이지 전체의 응답을 붙잡아, 빠르게 준비된 부분까지 함께 기다리게 되는 상황을 해결합니다.",
  coreIdea:
    "화면을 '기다려도 되는 부분'과 '기다리면 안 되는 부분'으로 나눕니다. 빠른 부분은 즉시 보내고, 느린 부분은 자리 표시만 먼저 보낸 뒤 준비되는 대로 이어 보냅니다.",
  classificationNote:
    "서버 렌더링의 전송 방식을 바꾼 것입니다. 그리는 코드도, 하이드레이션도 그대로이고 달라지는 것은 '언제 보내기 시작하는가'입니다. 그 하나가 느린 조회의 영향 범위를 바꿉니다.",
  combinesWith: [
    {
      slug: "ssr",
      note: "바탕. 서버에서 그리는 구조 위에 전송 방식만 바꾼 것입니다.",
    },
    {
      slug: "server-components",
      note: "조합. 경계마다 어디서 그릴지 정하는 모델과 함께 쓰면 효과가 큽니다.",
    },
    {
      slug: "incremental-regeneration",
      note: "조합. 미리 만든 부분은 캐시에서, 달라지는 부분만 흘려보낼 수 있습니다.",
    },
  ],

  why: {
    scenario:
      "주문 상세 화면에 세 가지가 들어갑니다 — 주문 기본 정보(10ms), 배송 추적(외부 택배사 API, 1.2초), 추천 상품(추천 서비스, 800ms). 서버에서 그려 보내도록 했더니 전체 응답이 1.3초가 됐습니다. 사용자는 주문 번호와 금액이 이미 준비된 10ms 시점부터 1.3초까지, 아무것도 없는 흰 화면을 봅니다. 그리고 택배사 API 가 가끔 3초씩 걸리면 그때마다 모든 사용자가 3초를 기다립니다.",
    badCode: {
      lang: "javascript",
      caption:
        "세 조회를 다 기다린 뒤에야 첫 바이트가 나갑니다. 가장 느린 하나가 전부를 붙잡습니다.",
      code: `app.get('/orders/:id', async (req, res) => {
  // 병렬로 조회해도 "전부 끝날 때까지" 기다립니다.
  const [order, tracking, recommended] = await Promise.all([
    findOrder(req.params.id),       //   10ms
    fetchTracking(req.params.id),   // 1200ms  ← 이 하나가
    fetchRecommended(req.params.id) //  800ms
  ]);

  // 1200ms 뒤에야 여기 도착합니다.
  const html = renderToString(
    <OrderPage order={order} tracking={tracking} recommended={recommended} />
  );

  // 그리고 이제서야 첫 바이트가 나갑니다.
  res.send(html);
});

// 타임라인:
//    0ms  요청 도착
//   10ms  주문 정보 준비됨 — 하지만 보내지 않습니다
//  800ms  추천 준비됨      — 여전히 보내지 않습니다
// 1200ms  배송 추적 준비됨
// 1210ms  첫 바이트 전송
//
// 사용자는 0ms 부터 1210ms 까지 흰 화면을 봅니다.
// 그중 1190ms 는 "이미 준비된 것을 들고 기다린" 시간입니다.`,
    },
    painPoints: [
      {
        title: "가장 느린 하나가 전부를 붙잡습니다",
        detail:
          "Next.js 문서는 전통적인 서버 렌더링에서 서버가 아무것도 보내기 전에 전체 HTML 문서를 만들어야 하며, 느린 데이터베이스 질의나 API 호출 하나가 페이지 전체를 막을 수 있다고 적습니다.",
      },
      {
        title: "준비된 것을 들고 기다립니다",
        detail:
          "주문 정보는 10ms 에 준비됐지만 1.2초 동안 서버 메모리에만 있습니다. 보낼 수 있는데 보내지 않는 시간입니다.",
      },
      {
        title: "외부 서비스의 지연이 그대로 전파됩니다",
        detail:
          "택배사 API 가 느려지면 우리 페이지 전체가 느려집니다. 우리가 통제할 수 없는 쪽의 상태가 전체 응답 시간을 정합니다.",
      },
      {
        title: "브라우저가 아무 일도 시작하지 못합니다",
        detail:
          "HTML 이 와야 CSS 와 스크립트 주소를 알 수 있습니다. 첫 바이트가 늦으면 그 뒤의 모든 일도 함께 늦어집니다.",
      },
    ],
    resolution:
      "Next.js 문서는 스트리밍이 서버가 응답을 조각으로 나누어 준비되는 대로 클라이언트에 보낼 수 있게 한다고 설명하며, 리액트의 서버 렌더러가 Suspense 경계에 맞춰 HTML 을 조각으로 만든다고 적습니다. 화면을 경계로 나누어, 빠른 부분은 즉시 내보내고 느린 부분은 자리 표시만 먼저 보낸 뒤 준비되는 대로 이어 보냅니다.",
  },

  components: [
    {
      name: "경계 (Suspense boundary)",
      role:
        "'여기부터는 늦어도 된다'를 표시합니다. 이 표시가 조각을 나누는 기준이 됩니다.",
      notResponsibleFor: [
        "데이터를 가져오는 일 — 기다림을 표시할 뿐입니다",
      ],
      connects:
        "안쪽 컴포넌트가 기다리는 동안 대체 화면을 보여 줍니다. 서버 렌더러가 이 경계를 조각의 단위로 씁니다.",
      inOms:
        "배송 추적 영역과 추천 영역을 각각 경계로 감쌉니다.",
    },
    {
      name: "껍데기 (Shell)",
      role:
        "경계 바깥의 모든 것입니다. 기다릴 이유가 없으므로 가장 먼저 나갑니다.",
      notResponsibleFor: [
        "느린 데이터를 품는 일 — 그러면 껍데기가 늦어집니다",
      ],
      connects:
        "HTML 의 앞부분으로 전송되며, 여기에 CSS 와 스크립트 링크가 들어 있습니다.",
      inOms:
        "머리말, 주문 번호, 금액, 상태가 여기 들어갑니다.",
    },
    {
      name: "대체 화면 (Fallback)",
      role:
        "느린 부분이 준비되기 전에 그 자리에 들어가는 내용입니다. 보통 뼈대 모양입니다.",
      notResponsibleFor: [],
      connects:
        "경계가 지정합니다. 나중에 실제 내용으로 교체됩니다.",
      inOms:
        "배송 추적 자리에 회색 상자 세 줄을 먼저 보여 줍니다.",
    },
    {
      name: "이어지는 조각",
      role:
        "느린 부분이 준비되면 같은 연결로 이어 보내는 HTML 조각입니다. 새 요청이 아닙니다.",
      notResponsibleFor: [],
      connects:
        "응답이 아직 끝나지 않은 상태에서 추가로 흘러갑니다. 작은 스크립트가 이 조각을 제자리에 끼워 넣습니다.",
      inOms:
        "1.2초 뒤 배송 추적 HTML 이 도착해 회색 상자를 대체합니다.",
    },
    {
      name: "경계별 하이드레이션",
      role:
        "조각이 도착한 순서대로 그 부분부터 동작을 붙입니다. 전체를 기다리지 않습니다.",
      notResponsibleFor: [],
      connects:
        "브라우저의 리액트가 도착한 경계부터 처리합니다.",
      inOms:
        "주문 정보 영역의 버튼이 배송 추적보다 먼저 눌리기 시작합니다.",
    },
  ],

  diagram: {
    runtimeHeading: "화면 틀을 먼저 보내고 준비된 조각부터 같은 연결로 보냅니다.",
    dependencyHeading: "첫 HTML이 느린 데이터를 기다리지 않도록 경계를 나눕니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "web",
        id: "request",
        label: "요청",
        sublabel: "0ms",
        kind: "external",
        col: 0,
        row: 0,
        detail:
          "여기서부터 시계가 돕니다. 중요한 것은 첫 바이트가 언제 나가느냐입니다.",
      },
      {
        icon: "file",
        id: "shell",
        label: "껍데기 전송",
        shortLabel: "첫 HTML",
        sublabel: "~10ms · 빠른 것만",
        kind: "outbound",
        col: 1,
        row: 0,
        colSpan: 2,
        detail:
          "경계 바깥의 모든 것이 즉시 나갑니다. CSS 와 스크립트 링크도 여기 있어서, 브라우저가 바로 다음 일을 시작할 수 있습니다.",
      },
      {
        icon: "client",
        id: "browser",
        label: "브라우저",
        sublabel: "받는 대로 그림",
        kind: "domain",
        col: 3,
        row: 0,
        detail:
          "응답이 끝나기 전에 이미 그리기 시작합니다. 연결은 열린 채로 남아 있습니다.",
      },
      {
        icon: "clock",
        id: "boundary-a",
        label: "경계 A",
        sublabel: "추천 · 800ms",
        kind: "core",
        col: 0,
        row: 1,
        colSpan: 2,
        detail:
          "자리 표시가 먼저 나가고, 준비되면 같은 연결로 이어 보냅니다. 경계마다 독립적으로 진행됩니다.",
      },
      {
        icon: "clock",
        id: "boundary-b",
        label: "경계 B",
        sublabel: "배송 추적 · 1200ms",
        kind: "core",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "느린 쪽이 느린 채로 남습니다. 다만 그 느림이 다른 부분을 붙잡지 않습니다.",
      },
      {
        icon: "tile",
        id: "chunk-a",
        label: "조각 도착 A",
        shortLabel: "조각 A 도착",
        sublabel: "자리 교체 + 그 부분 하이드레이션",
        kind: "inbound",
        col: 0,
        row: 2,
        colSpan: 2,
        detail:
          "작은 스크립트가 도착한 HTML 을 제자리에 끼워 넣습니다. 이 부분의 동작도 여기서 붙습니다.",
      },
      {
        icon: "tile",
        id: "chunk-b",
        label: "조각 도착 B",
        shortLabel: "조각 B 도착",
        sublabel: "자리 교체 + 그 부분 하이드레이션",
        kind: "inbound",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "순서는 준비되는 대로입니다. 화면에 쓴 순서대로 도착하지 않습니다.",
      },
      {
        shortLabel: "전송 후 상태 코드 고정",
        icon: "bad",
        id: "cost",
        label: "대가",
        sublabel: "응답 중 오류 처리 불가 · 상태 코드 고정 · 레이아웃 이동",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "껍데기를 보낸 뒤에는 상태 코드를 바꿀 수 없고, 헤더도 이미 나갔습니다. 늦게 실패하는 부분의 처리가 이 방식의 가장 까다로운 지점입니다.",
      },
    ],
    runtimeEdges: [
      { from: "request", to: "shell", kind: "runtime", label: "즉시" },
      { from: "shell", to: "browser", kind: "data", label: "첫 바이트" },
      { from: "shell", to: "boundary-a", kind: "async", label: "자리 표시" },
      { from: "shell", to: "boundary-b", kind: "async", label: "자리 표시" },
      { from: "boundary-a", to: "chunk-a", kind: "async", label: "준비되면" },
      { from: "boundary-b", to: "chunk-b", kind: "async", label: "준비되면" },
      { from: "chunk-a", to: "browser", kind: "data", label: "같은 연결" },
      { from: "chunk-b", to: "browser", kind: "data", label: "같은 연결" },
    ],
    dependencyEdges: [
      { from: "boundary-a", to: "shell", kind: "dependency" },
      { from: "boundary-b", to: "shell", kind: "dependency" },
    ],
    runtimeNote:
      "껍데기가 10ms 에 나가고 연결은 열린 채로 남습니다. 두 경계가 서로를 기다리지 않고 각자 준비되는 대로 같은 연결로 이어집니다. 전체가 끝나는 시각은 여전히 1.2초지만, 사용자가 '무언가를 보기 시작하는' 시각이 1.2초에서 10ms 로 바뀝니다. 느린 것이 빨라지는 것이 아니라, 느린 것이 다른 것을 붙잡지 않게 되는 것입니다.",
    dependencyNote:
      "경계는 껍데기 안에 있습니다. 바꿔 말하면 껍데기에 느린 데이터가 섞이면 경계를 아무리 잘 나눠도 소용이 없습니다 — 첫 바이트 자체가 늦어지기 때문입니다. 그래서 이 방식에서 가장 먼저 볼 것은 '경계를 어디 둘까'가 아니라 '껍데기에 느린 것이 들어 있지 않은가'입니다.",
    groups: [
      {
        shortLabel: "독립된 두 구역",
        label: "서로를 기다리지 않는 두 갈래",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 2,
        tone: "core",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄에 요청, 껍데기 전송, 브라우저가 있습니다. 가운데 두 줄은 '서로를 기다리지 않는 두 갈래'로, 경계 A(추천 800밀리초)와 경계 B(배송 추적 1200밀리초)가 각각 자리 표시를 먼저 보내고 준비되면 조각으로 도착합니다. 두 조각 모두 같은 연결로 브라우저에 이어집니다. 맨 아랫줄은 응답 중 오류 처리 불가·상태 코드 고정·레이아웃 이동이라는 대가이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "첫 HTML 즉시 전송",
      trace: [["request", "shell"], ["shell", "browser"]],
      id: "shell",
      title: "껍데기를 즉시 내보냅니다",
      actor: "서버",
      what: "경계 바깥의 모든 것을 그려 첫 바이트로 보냅니다. 기다릴 이유가 없습니다.",
      data: "문서 머리, CSS·스크립트 링크, 빠르게 준비된 내용.",
      codeLocation: "app/orders/[id]/page.tsx 의 경계 바깥",
      failure:
        "껍데기 안에서 느린 조회를 하면 이 방식 전체가 무의미해집니다. 첫 바이트가 그만큼 늦어지고, 경계를 아무리 나눠도 소용없습니다.",
      highlight: "shell",
    },
    {
      action: "두 구역에 대체 화면 표시",
      trace: [["shell", "boundary-a"], ["shell", "boundary-b"]],
      id: "placeholder",
      title: "느린 부분은 자리 표시로 보냅니다",
      actor: "서버",
      what: "경계가 지정한 대체 화면이 먼저 나갑니다. 사용자는 거기 무언가 올 것을 압니다.",
      data: "뼈대 모양의 HTML.",
      codeLocation: "Suspense 의 fallback",
      failure:
        "대체 화면의 크기가 실제 내용과 다르면, 도착할 때 아래 내용이 밀립니다. 자리 크기를 비슷하게 맞춰야 합니다.",
      highlight: "boundary-a",
    },
    {
      action: "응답이 끝나기 전부터 표시",
      trace: [["shell", "browser"]],
      id: "browser-start",
      title: "브라우저가 먼저 일을 시작합니다",
      actor: "브라우저",
      what: "응답이 끝나기 전에 그리기 시작하고, CSS 와 스크립트도 받기 시작합니다.",
      data: "열려 있는 연결.",
      codeLocation: "브라우저 내부",
      failure:
        "중간에 끼어드는 프록시나 압축 설정이 응답을 모아 두면 스트리밍이 사라집니다. 설정이 맞지 않으면 코드가 맞아도 효과가 없습니다.",
      highlight: "browser",
    },
    {
      action: "800ms에 추천 조각 A 전송",
      trace: [["boundary-a", "chunk-a"], ["chunk-a", "browser"]],
      id: "resolve",
      title: "준비된 조각이 같은 연결로 이어집니다",
      actor: "서버",
      what: "느린 부분이 끝나면 그 HTML 을 이어 보냅니다. 새 요청이 아닙니다.",
      data: "추가 HTML 조각 + 끼워 넣는 작은 스크립트.",
      codeLocation: "프레임워크 내부",
      failure:
        "순서가 보장되지 않습니다. 화면에서 위에 있는 경계가 아래 경계보다 늦게 도착할 수 있고, 그래서 화면이 여러 번 움직입니다.",
      highlight: "chunk-a",
    },
    {
      action: "1,200ms에 배송 조각 B도 연결",
      trace: [["boundary-b", "chunk-b"], ["chunk-b", "browser"]],
      id: "hydrate",
      title: "도착한 부분부터 동작이 붙습니다",
      actor: "브라우저",
      what: "전체를 기다리지 않고 경계 단위로 하이드레이션이 진행됩니다.",
      data: "조각별 데이터와 컴포넌트.",
      codeLocation: "브라우저의 리액트",
      failure:
        "경계가 아주 많으면 조각과 끼워 넣는 작업도 그만큼 늘어 전체 전송량과 처리 비용이 커집니다. 의미 있는 단위로만 나누는 편이 낫습니다.",
      highlight: "chunk-b",
    },
    {
      action: "전송을 시작하면 상태 코드 고정",
      trace: [],
      id: "error",
      title: "늦게 실패하면 응답 중간입니다",
      actor: "서버",
      what: "껍데기는 이미 나갔습니다. 상태 코드도 헤더도 바꿀 수 없습니다.",
      data: "경계 안의 오류.",
      codeLocation: "경계마다의 오류 처리",
      failure:
        "이 방식의 가장 까다로운 지점입니다. 500 을 보낼 수 없으므로, 그 영역에만 오류 표시를 넣고 나머지는 정상으로 유지해야 합니다. 오류 경계를 두지 않으면 그 자리가 영영 대체 화면으로 남습니다.",
      highlight: "cost",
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
        note: "껍데기와 경계를 여기서 나눕니다.",
      },
      {
        path: "loading.tsx",
        depth: 2,
        kind: "file",
        note: "경로 단위의 대체 화면.",
      },
      { path: "src/components", depth: 0, kind: "dir" },
      {
        path: "orders/TrackingPanel.tsx",
        depth: 1,
        kind: "file",
        note: "느린 조회를 품은 컴포넌트.",
      },
      {
        path: "orders/TrackingSkeleton.tsx",
        depth: 1,
        kind: "file",
        note: "실제 내용과 크기를 맞춘 뼈대.",
      },
      {
        path: "shared/BoundaryError.tsx",
        depth: 1,
        kind: "file",
        note: "경계 안에서 실패했을 때.",
      },
    ],
    rationale: [
      {
        title: "느린 컴포넌트를 파일로 분리한 이유",
        detail:
          "경계는 '이 아래가 늦어도 된다'는 선언인데, 그 아래 무엇이 있는지가 한눈에 보이지 않으면 선을 잘못 긋게 됩니다. 느린 조회를 품은 컴포넌트를 파일로 떼어 두면 경계와 그 안쪽의 대응이 분명해지고, 나중에 다른 사람이 그 안에 빠른 것을 섞어 넣는 일도 줄어듭니다.",
      },
      {
        title: "뼈대를 별도 파일로 둔 이유",
        detail:
          "대체 화면의 크기가 실제 내용과 다르면 도착할 때 아래가 밀립니다. 뼈대를 실제 컴포넌트 옆에 두면 둘을 함께 고치게 되고, 크기가 어긋나는 것을 눈치채기 쉬워집니다.",
      },
      {
        title: "경계용 오류 표시를 공용으로 둔 이유",
        detail:
          "응답이 시작된 뒤의 실패는 500 으로 처리할 수 없으므로 그 자리에 표시를 남겨야 합니다. 공용 컴포넌트가 있으면 모든 경계가 같은 모양으로 실패하고, 빠뜨린 경계를 찾기도 쉬워집니다.",
      },
    ],
    alternatives:
      "경계를 경로 단위로만 두는 구성도 있습니다 — 화면 전체에 하나의 대체 화면을 쓰는 방식입니다. 설정이 단순하지만 '빠른 부분을 먼저 보여 준다'는 이점이 사라져, 결국 전체를 기다리는 것과 비슷해집니다. 반대로 경계를 지나치게 잘게 나누면 조각과 끼워 넣기가 늘어 전송량과 처리 비용이 커지고, 화면이 여러 번 움직입니다.",
    caveat:
      "폴더 구조로는 가장 중요한 것이 보이지 않습니다 — 껍데기 안에 느린 조회가 섞여 있는지 여부입니다. page.tsx 상단에서 무심코 await 한 줄이 들어가면 경계를 아무리 잘 나눠도 첫 바이트가 그만큼 늦어지고, 코드는 정상으로 보입니다. 이것은 구조가 아니라 측정으로만 드러납니다.",
  },

  code: {
    intro:
      "주문 상세 화면을 세 조각으로 나눕니다. 첫 번째 탭은 프레임워크 없이 Node 에서 응답을 나눠 보내, 스트리밍이 결국 '연결을 열어 둔 채 이어 쓰는 일'이라는 것을 보여 줍니다. 두 번째 탭은 경계로 같은 일을 선언적으로 하는 모습과, 늦게 실패할 때의 처리를 다룹니다.",
    howToRun:
      "첫 번째 탭은 Node HTTP 서버 예제입니다. data.js의 조회 함수와 HTML을 만드는 renderTracking, renderList를 연결하세요. curl 로 열어 보면 응답이 끊기지 않고 조금씩 이어지는 것을 그대로 볼 수 있고, 브라우저에서 열면 껍데기가 먼저 그려진 뒤 느린 부분이 채워집니다. 다만 중간에 끼어드는 프록시나 압축 설정이 응답을 모아 두면 스트리밍이 사라지므로, 효과가 보이지 않으면 그쪽을 먼저 확인해야 합니다.",
    tracks: [
      {
        id: "plain",
        label: "프레임워크 없이",
        stack: "Node 20+ · JavaScript · 외부 의존 없음",
        files: [
          {
            path: "server.js",
            lang: "javascript",
            highlightLines: [16, 24, 25, 34, 35, 36, 37, 46],
            highlightNote:
              "응답을 끝내지 않고 이어 쓰는 부분과, 느린 조각이 도착했을 때 제자리에 끼워 넣는 방식입니다. 스트리밍의 실체가 이 두 가지입니다.",
            code: `import { createServer } from 'node:http';
import { findOrder, fetchTracking, fetchRecommended } from './data.js';

createServer(async (req, res) => {
  const id = req.url.replace('/orders/', '');

  res.setHeader('content-type', 'text/html; charset=utf-8');
  // 길이를 미리 알 수 없으므로 길이 헤더를 보내지 않습니다.
  // Node 가 알아서 조각 단위 전송으로 처리합니다.

  // 1) 껍데기를 즉시 보냅니다. res.end() 가 아니라 res.write() 입니다 —
  //    응답을 "끝내지 않고" 이어 쓸 수 있게 열어 둡니다.
  //    여기에 느린 조회가 섞이면 이 방식 전체가 무의미해지므로,
  //    껍데기 안에서는 기다리는 일을 하지 않습니다.
  const order = await findOrder(id); // 10ms
  res.write(\`<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8" />
<link rel="stylesheet" href="/app.css" /></head>
<body>
  <h1>주문 \${order.id}</h1>
  <p>\${order.total.toLocaleString()}원 · \${order.status}</p>

  <!-- 자리 표시: 실제 내용과 비슷한 높이로 둡니다 -->
  <section id="tracking" style="min-height:120px">배송 정보를 불러오는 중…</section>
  <section id="recommended" style="min-height:200px">추천을 불러오는 중…</section>
\`);

  // 2) 느린 것들은 각자 준비되는 대로 이어 보냅니다.
  //    서로를 기다리지 않습니다.
  const stream = (slot, html) => {
    // 도착한 HTML 을 제자리에 끼워 넣는 작은 스크립트를 함께 보냅니다.
    // 이것이 "조각이 이어진다"의 실제 모습입니다 —
    // 새 요청이 아니라 같은 응답의 뒷부분입니다.
    res.write(
      \`<template id="t-\${slot}">\${html}</template>\` +
      \`<script>document.getElementById('\${slot}').replaceWith(\` +
      \`document.getElementById('t-\${slot}').content)</script>\`
    );
  };

  await Promise.all([
    fetchTracking(id).then((t) => stream('tracking', renderTracking(t))),
    fetchRecommended(id).then((r) => stream('recommended', renderList(r))),
  ]);

  res.end('</body></html>');
}).listen(3000);`,
            does:
              "껍데기를 즉시 보내고, 느린 두 조회가 끝나는 대로 같은 응답에 이어 씁니다.",
            connects:
              "데이터 조회 함수들을 부릅니다. 끼워 넣기는 브라우저에서 실행되는 한 줄짜리 스크립트가 맡습니다.",
            principle:
              "스트리밍은 특별한 프로토콜이 아니라 '응답을 끝내지 않고 이어 쓰는 것'입니다. 준비된 것을 들고 기다리지 않는다는 원칙이 전부입니다.",
            production:
              "느린 조회가 실패했을 때의 처리가 빠져 있습니다. 껍데기는 이미 나갔으므로 500 을 보낼 수 없고, 그 자리에 오류 표시를 끼워 넣어야 합니다. 또 데이터를 HTML 에 넣을 때의 치환 처리와 타임아웃도 필요하며, 중간 프록시가 응답을 모아 두지 않도록 설정도 확인해야 합니다.",
          },
          {
            path: "server.js 의 오류 처리",
            lang: "javascript",
            highlightLines: [9, 10, 11, 12, 13, 14, 15],
            highlightNote:
              "응답이 시작된 뒤의 실패를 다루는 방식입니다. 상태 코드로 알릴 수 없다는 제약이 여기서 드러납니다.",
            code: `const streamOrFail = (slot, promise, render) =>
  promise
    // 여기서 실패해도 500 을 보낼 수 없습니다.
    // 껍데기와 함께 200 이 이미 나갔고, 헤더도 끝났습니다.
    // 그래서 "페이지 전체의 실패"가 아니라
    // "이 영역의 실패"로만 표현할 수 있습니다.
    // 오류 처리를 빠뜨리면 그 자리가 영영
    // "불러오는 중…" 으로 남습니다 — 가장 흔한 사고입니다.
    .then((data) => stream(slot, render(data)))
    .catch((err) => {
      console.error(\`[\${slot}] 실패\`, err);
      stream(
        slot,
        \`<p role="status">배송 정보를 불러오지 못했습니다. \` +
        \`<a href="">다시 시도</a></p>\`
      );
    });

await Promise.all([
  streamOrFail('tracking', fetchTracking(id), renderTracking),
  streamOrFail('recommended', fetchRecommended(id), renderList),
]);`,
            does:
              "느린 조회가 실패하면 그 자리에만 오류 표시를 끼워 넣고, 나머지는 정상으로 유지합니다.",
            connects:
              "앞의 stream 함수를 그대로 씁니다. 모든 경계가 같은 방식으로 실패하게 만듭니다.",
            principle:
              "응답이 시작된 뒤의 실패는 부분적으로만 표현할 수 있습니다. 그래서 실패를 영역 단위로 다루게 됩니다.",
            production:
              "타임아웃도 함께 필요합니다 — 외부 API 가 응답하지 않으면 연결이 열린 채로 남습니다. 또 오류를 사용자에게 어떻게 보일지는 영역마다 다르며, 추천처럼 없어도 되는 것은 아예 숨기는 편이 나을 수 있습니다.",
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
            highlightLines: [18, 32, 33, 34, 36, 37, 38],
            highlightNote:
              "껍데기 안에서는 빠른 것만 기다린다는 점과, 경계가 조각의 단위가 된다는 점입니다. 첫 번째를 어기면 나머지가 전부 무의미해집니다.",
            code: `import { Suspense } from "react";
import { findOrder } from "@/lib/orders";
import { TrackingPanel } from "@/components/orders/TrackingPanel";
import { TrackingSkeleton } from "@/components/orders/TrackingSkeleton";
import { Recommended } from "@/components/orders/Recommended";
import { RecommendedSkeleton } from "@/components/orders/RecommendedSkeleton";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // 껍데기 안에서는 빠른 것만 기다립니다.
  // 여기에 await fetchTracking(id) 한 줄이 끼어들면
  // 첫 바이트가 1.2초 늦어지고, 아래 경계들은 의미가 없어집니다.
  const order = await findOrder(id); // 10ms

  return (
    <main>
      {/* 여기까지가 껍데기 — 즉시 전송됩니다 */}
      <h1>주문 {order.id}</h1>
      <p>
        {order.total.toLocaleString()}원 · {order.status}
      </p>

      {/* 경계가 조각의 단위입니다.
          두 경계는 서로를 기다리지 않고,
          준비되는 대로 각자 도착합니다 —
          화면에 쓴 순서대로 오지 않습니다. */}
      <Suspense fallback={<TrackingSkeleton />}>
        <TrackingPanel orderId={id} />
      </Suspense>

      <Suspense fallback={<RecommendedSkeleton />}>
        <Recommended orderId={id} />
      </Suspense>
    </main>
  );
}`,
            does:
              "빠른 데이터로 껍데기를 즉시 만들고, 느린 두 영역을 각각 경계로 감쌉니다.",
            connects:
              "경계 안쪽 컴포넌트들이 각자 데이터를 가져옵니다. 바깥은 그것을 기다리지 않습니다.",
            principle:
              "'기다려도 되는 부분'을 선언으로 표시합니다. Next.js 문서는 리액트의 서버 렌더러가 Suspense 경계에 맞춰 HTML 을 조각으로 만든다고 적습니다.",
            production:
              "대체 화면의 크기를 실제 내용과 맞춰야 도착할 때 아래가 밀리지 않습니다. 또 경계를 너무 잘게 나누면 조각과 끼워 넣기가 늘어 오히려 비용이 커지므로, 사용자가 '따로 기다릴 만한' 단위로만 나누는 편이 낫습니다.",
          },
          {
            path: "components/orders/TrackingPanel.tsx",
            lang: "tsx",
            highlightLines: [12, 13, 14, 15],
            highlightNote:
              "늦게 실패했을 때 그 영역만 처리하는 부분입니다. 상태 코드로는 알릴 수 없다는 제약에 대한 대응입니다.",
            code: `import { fetchTracking } from "@/lib/tracking";
import { BoundaryError } from "@/components/shared/BoundaryError";

export async function TrackingPanel({ orderId }: { orderId: string }) {
  // 이 컴포넌트가 느린 이유는 외부 택배사 API 입니다.
  // 여기서 실패해도 페이지 전체를 500 으로 만들 수 없습니다 —
  // 껍데기와 함께 200 이 이미 나갔기 때문입니다.
  // 그래서 실패를 "이 영역의 상태"로 표현하고,
  // 나머지 화면은 정상으로 유지합니다.
  // 처리를 빠뜨리면 그 자리가 계속 뼈대로 남습니다.
  let tracking;
  try {
    tracking = await fetchTracking(orderId);
  } catch {
    return <BoundaryError label="배송 정보를 불러오지 못했습니다" />;
  }

  return (
    <section aria-labelledby="tracking-h">
      <h2 id="tracking-h">배송 추적</h2>
      <ol>
        {tracking.events.map((e) => (
          <li key={e.at}>
            <time dateTime={e.at}>{e.label}</time> · {e.place}
          </li>
        ))}
      </ol>
    </section>
  );
}`,
            does:
              "외부 API 로 배송 정보를 가져와 그리고, 실패하면 그 영역만 오류 표시로 바꿉니다.",
            connects:
              "경계 안에서 실행됩니다. 바깥의 껍데기는 이 컴포넌트를 기다리지 않습니다.",
            principle:
              "응답이 시작된 뒤의 실패는 영역 단위로만 표현할 수 있습니다. 그래서 각 경계가 자기 실패를 책임집니다.",
            production:
              "타임아웃이 필요합니다 — 외부 API 가 응답하지 않으면 그 경계가 끝나지 않습니다. 또 이 컴포넌트의 실패가 로그에 남는지 확인해야 합니다. 화면에는 오류 표시가 나가지만 서버 쪽에서 아무 기록도 남지 않으면, 택배사 API 가 며칠째 죽어 있어도 아무도 모릅니다.",
          },
        ],
      },
    ],
    omitted: [
      "경계별 타임아웃과 중단",
      "조각 도착 순서에 따른 레이아웃 이동 줄이기",
      "중간 프록시·압축 설정과 스트리밍의 충돌",
      "검색 엔진이 스트리밍 응답을 다루는 방식",
      "경계 수와 전송량의 맞바꿈 측정",
    ],
  },

  changes: [
    {
      id: "slow-api",
      label: "배송 조회 지연",
      trigger: "택배사 API 가 3초씩 걸리는 날이 생겼습니다.",
      before:
        "주문 요약을 먼저 보내고 배송 추적과 추천은 각각 다른 Suspense 경계 안에서 조회합니다.",
      impactPoint:
        "배송 추적이 끝나기 전에 주문 요약과 준비된 영역을 표시할 수 있습니다. 기존 시간 제한 안의 지연이라면 경계를 다시 나눌 필요가 없습니다.",
      touched: [],
      untouched: [
        { path: "app/orders/[id]/page.tsx", why: "경계가 이미 나뉘어 있습니다." },
        { path: "components/orders/Recommended.tsx", why: "영향받지 않습니다." },
      ],
      caveat:
        "영향 범위가 줄어든 것이지 문제가 사라진 것은 아닙니다. 그 영역은 여전히 3초 동안 뼈대이고, 타임아웃이 없으면 그 경계가 끝나지 않아 연결도 열린 채로 남습니다. 외부 의존의 지연에는 경계와 함께 타임아웃이 필요합니다.",
      condition:
        "느린 부분이 경계 안에 있을 때만 성립합니다. 껍데기에 섞여 있었다면 그대로 전체가 느려집니다.",
      versus:
        "서버가 모든 조회를 기다리고 HTML을 보낸다면 느린 배송 조회가 주문 요약 표시까지 늦춥니다.",
    },
    {
      id: "shell-leak",
      label: "첫 응답 지연",
      trigger:
        "경계를 잘 나눴는데도 첫 바이트가 여전히 1.2초입니다.",
      before:
        "페이지 상단에서 사용자 설정을 가져오느라 await 한 줄이 들어가 있었고, 그 조회가 느렸습니다.",
      impactPoint:
        "껍데기 안의 느린 조회를 경계 안으로 옮기거나, 그 값 없이 그릴 수 있게 바꿉니다.",
      touched: [
        {
          path: "app/orders/[id]/page.tsx",
          why: "껍데기에서 느린 조회를 들어냅니다.",
        },
      ],
      untouched: [
        { path: "components/orders/TrackingPanel.tsx", why: "경계 안은 그대로입니다." },
      ],
      caveat:
        "이것이 이 방식에서 가장 흔하게 효과를 무너뜨리는 지점입니다. 코드는 정상으로 보이고 경계도 잘 나뉘어 있는데, 껍데기 안의 await 한 줄이 전부를 붙잡습니다. 구조를 봐서는 드러나지 않고 첫 바이트를 실제로 재어 봐야 알 수 있습니다.",
      condition:
        "껍데기 안에서 기다리는 일이 없을 때만 이 방식이 의미를 갖습니다.",
      versus:
        "경계를 추가하는 것으로는 해결되지 않습니다. 문제는 경계 바깥에 있습니다.",
    },
    {
      id: "late-failure",
      label: "추천 실패",
      trigger: "추천 서비스가 응답하지 않아 추천 영역에 로딩 화면만 남습니다.",
      before:
        "추천 조회에 대기 시간 제한이 없고 실패했을 때 표시할 내용도 정해져 있지 않습니다.",
      impactPoint:
        "추천 조회에 시간 제한을 두고 오류가 발생하면 해당 영역에 다시 시도할 수 있는 안내를 표시합니다.",
      touched: [
        {
          path: "components/orders/Recommended.tsx",
          why: "실패를 받아 오류 표시로 바꿉니다.",
        },
        { path: "로그 설정", why: "경계 실패가 기록되게 합니다." },
      ],
      untouched: [
        { path: "app/orders/[id]/page.tsx", why: "껍데기는 무관합니다." },
      ],
      caveat:
        "응답이 시작된 뒤에는 상태 코드를 바꿀 수 없습니다. 500 으로 알릴 수도, 다른 페이지로 보낼 수도 없으므로 그 영역 안에서만 표현해야 합니다. 더 위험한 것은 화면에 오류 표시가 나가면서도 서버 쪽에 아무 기록이 남지 않는 경우입니다 — 추천 서비스가 며칠째 죽어 있어도 지표상으로는 모든 요청이 200 입니다.",
      condition:
        "경계마다 실패 처리를 두었을 때 성립합니다. 하나라도 빠지면 그 자리가 뼈대로 남습니다.",
      versus:
        "전부 만들고 보내는 방식이었다면 조회 실패를 500 으로 알릴 수 있었습니다. 전송을 나누면서 잃는 것 중 하나입니다.",
    },
  ],

  pros: [
    {
      claim: "느린 하나가 전부를 붙잡지 않습니다",
      because:
        "준비된 조각부터 보내므로, 빠른 부분은 느린 부분을 기다리지 않습니다.",
      unless:
        "껍데기 안에 느린 조회가 있으면 아무 효과가 없습니다. 가장 먼저 확인할 지점입니다.",
    },
    {
      claim: "브라우저가 일찍 일을 시작합니다",
      because:
        "첫 바이트에 CSS 와 스크립트 링크가 들어 있어, 나머지를 기다리는 동안 그것들을 받을 수 있습니다.",
      unless:
        "중간 프록시나 압축 설정이 응답을 모아 두면 사라집니다. 코드가 맞아도 효과가 없을 수 있습니다.",
    },
    {
      claim: "외부 의존의 지연이 격리됩니다",
      because:
        "느린 외부 서비스의 영향이 그 영역으로 제한됩니다.",
      unless:
        "타임아웃이 없으면 그 경계가 끝나지 않고 연결도 열린 채 남습니다.",
    },
    {
      claim: "동작도 부분부터 붙습니다",
      because:
        "하이드레이션이 경계 단위로 진행되어, 도착한 영역부터 눌리기 시작합니다.",
      unless:
        "경계가 아주 많으면 조각과 끼워 넣는 작업이 늘어 전체 비용이 커집니다.",
    },
  ],

  cons: [
    {
      claim: "응답 시작 뒤에는 실패를 상태 코드로 알릴 수 없습니다",
      because:
        "껍데기와 함께 200 이 이미 나갔고 헤더도 끝났습니다. 영역 단위의 표시만 가능합니다.",
      unless:
        "경계마다 오류 처리를 두면 화면은 수습됩니다. 다만 지표상으로는 모든 요청이 성공으로 보입니다.",
    },
    {
      claim: "화면이 여러 번 움직입니다",
      because:
        "조각이 준비되는 순서로 도착하고, 그때마다 자리가 실제 내용으로 교체됩니다.",
      unless:
        "대체 화면의 크기를 실제와 맞추면 많이 줄어듭니다. 완전히 없애기는 어렵습니다.",
    },
    {
      claim: "인프라 설정에 영향을 받습니다",
      because:
        "중간에서 응답을 모아 두는 프록시나 버퍼링 설정이 있으면 스트리밍이 사라집니다.",
      unless:
        "설정을 확인하면 됩니다. 다만 코드만 봐서는 드러나지 않아 발견이 늦습니다.",
    },
    {
      claim: "디버깅과 측정이 어려워집니다",
      because:
        "응답이 여러 조각으로 나뉘어 도착하므로 '언제 끝났는가'가 하나의 숫자로 정해지지 않습니다.",
      unless:
        "첫 바이트와 각 조각의 도착을 따로 재면 됩니다. 재는 쪽도 바뀌어야 합니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "화면 안에 빠른 부분과 느린 부분이 섞여 있을 때",
        why:
          "이 방식이 전제하는 조건 그대로입니다. 섞여 있지 않으면 나눌 것이 없습니다.",
      },
      {
        case: "느린 부분이 외부 서비스에 의존할 때",
        why:
          "우리가 통제할 수 없는 지연을 그 영역으로 가둘 수 있습니다.",
      },
      {
        case: "첫인상이 중요한 공개 화면일 때",
        why:
          "무언가를 보기 시작하는 시점이 크게 당겨집니다.",
      },
    ],
    overkillWhen: [
      {
        case: "모든 데이터가 빠를 때",
        why:
          "나눌 이유가 없습니다. 경계와 조각 처리 비용만 늘어납니다.",
      },
      {
        case: "화면 전체가 하나의 데이터에 의존할 때",
        why:
          "그 하나가 없으면 보여 줄 것이 없습니다. 경계를 그어도 껍데기가 비어 있습니다.",
      },
      {
        case: "실패를 상태 코드로 알려야 할 때",
        why:
          "응답이 시작되면 바꿀 수 없습니다. API 응답이나 리디렉션이 필요한 흐름에는 맞지 않습니다.",
      },
    ],
    teamNeeds:
      "'껍데기 안에서는 기다리지 않는다'는 규칙을 팀이 공유해야 합니다. 나중에 누군가 페이지 상단에 await 한 줄을 추가하면 경계를 아무리 잘 나눠도 효과가 사라지는데, 코드 리뷰에서는 정상으로 보입니다. 첫 바이트를 지표로 두고 변화를 보는 편이 확실합니다. 또 응답 시작 뒤의 실패가 지표상 200 으로 보인다는 점을 아는 사람이 있어야 합니다 — 그렇지 않으면 외부 서비스가 죽어 있어도 대시보드는 아무 문제가 없다고 말합니다.",
    smallProjectCost:
      "데이터가 전부 빠르다면 들일 이유가 없습니다. 경계를 긋고 뼈대를 만들고 경계마다 실패를 처리하는 일이 모두 추가 작업이며, 얻는 것은 없습니다. 실제로 느린 조회가 있고 그것이 다른 부분을 붙잡고 있을 때 꺼내는 수단입니다.",
  },

  misconceptions: [
    {
      claim: "스트리밍을 쓰면 페이지가 더 빨리 완성된다.",
      verdict: "아니요",
      explanation:
        "전체가 끝나는 시각은 거의 그대로입니다. 느린 조회가 빨라지는 것이 아니기 때문입니다. 달라지는 것은 사용자가 '무언가를 보기 시작하는' 시점이고, 그것이 1.2초에서 10ms 로 당겨집니다. 느린 것이 빨라지는 것이 아니라, 느린 것이 다른 것을 붙잡지 않게 되는 것입니다.",
    },
    {
      claim: "경계를 많이 나눌수록 좋다.",
      verdict: "아니요",
      explanation:
        "경계마다 조각과 끼워 넣는 스크립트가 생기므로 전송량과 처리 비용이 늘어납니다. 또 조각이 도착할 때마다 그 자리가 교체되어 화면이 여러 번 움직입니다. 기준은 '사용자가 이 부분만 따로 기다릴 만한가'입니다. 함께 봐야 의미가 있는 것들을 쪼개면 오히려 산만해집니다.",
    },
    {
      claim: "경계만 그으면 첫 바이트가 빨라진다.",
      verdict: "아니요",
      explanation:
        "껍데기 안에 느린 조회가 하나라도 있으면 첫 바이트는 그만큼 늦어집니다. 경계는 '이 아래가 늦어도 된다'는 표시일 뿐, 바깥의 기다림을 없애 주지 않습니다. 가장 흔하게 효과가 무너지는 지점이며, 코드만 봐서는 드러나지 않고 첫 바이트를 실제로 재어 봐야 알 수 있습니다.",
    },
    {
      claim: "조각은 화면에 쓴 순서대로 도착한다.",
      verdict: "아니요",
      explanation:
        "준비되는 순서대로 도착합니다. 화면 위쪽의 경계가 아래쪽보다 늦게 올 수 있고, 그때 위가 채워지면서 아래가 밀립니다. 대체 화면의 크기를 실제 내용과 맞춰 두는 것이 이 움직임을 줄이는 가장 직접적인 방법입니다.",
    },
    {
      claim: "경계 안에서 실패하면 500 이 나간다.",
      verdict: "아니요",
      explanation:
        "껍데기와 함께 200 이 이미 나갔고 헤더도 끝났습니다. 상태 코드를 바꿀 수 없으므로 그 영역 안에서만 실패를 표현할 수 있습니다. 더 중요한 것은 지표입니다 — 화면에 오류 표시가 나가도 서버 쪽 기록이 없으면 모든 요청이 성공으로 집계되고, 외부 서비스가 며칠째 죽어 있어도 대시보드는 정상이라고 말합니다.",
    },
  ],

  related: [
    {
      slug: "ssr",
      relation: "바탕. 그리는 방식은 같고 전송 방식만 바꾼 것입니다.",
    },
    {
      slug: "server-components",
      relation:
        "조합. 어디서 그릴지와 어디까지 기다릴지를 함께 정하면 효과가 큽니다.",
    },
    {
      slug: "islands",
      relation:
        "비교. 둘 다 화면을 조각으로 나누지만, 나누는 기준이 '기다림'과 '동작'으로 다릅니다.",
    },
    {
      slug: "incremental-regeneration",
      relation:
        "조합. 미리 만든 부분은 캐시에서, 달라지는 부분만 흘려보낼 수 있습니다.",
    },
    {
      slug: "server-state",
      relation:
        "대비. 브라우저에서 따로 가져오는 방식과, 서버에서 이어 보내는 방식의 차이입니다.",
    },
  ],

  takeaways: [
    "응답을 끝내지 않고 준비된 조각부터 이어 보냅니다. 전체가 끝나는 시각이 아니라 '보이기 시작하는' 시각이 바뀝니다.",
    "경계가 조각의 단위입니다. 다만 껍데기 안에 느린 조회가 하나라도 있으면 효과가 전부 사라집니다.",
    "조각은 준비되는 순서로 도착합니다. 화면 순서와 무관하므로 대체 화면의 크기를 실제와 맞춰야 합니다.",
    "응답이 시작된 뒤의 실패는 상태 코드로 알릴 수 없습니다. 영역 단위로 표시하고, 서버 쪽 기록을 반드시 남겨야 합니다.",
    "중간 프록시나 압축 설정이 응답을 모아 두면 스트리밍이 사라집니다. 코드가 맞아도 효과가 없을 수 있습니다.",
  ],

  quiz: [
    {
      question:
        "경계를 세 개로 잘 나눴는데도 첫 바이트가 여전히 1.2초입니다. 가장 먼저 볼 곳은 어디일까요?",
      options: [
        "경계를 더 잘게 나눕니다",
        "껍데기 — 경계 바깥에서 느린 조회를 기다리고 있지 않은지 봅니다",
        "대체 화면의 크기를 조정합니다",
        "하이드레이션 순서를 바꿉니다",
      ],
      answerIndex: 1,
      explanation:
        "경계는 '이 아래가 늦어도 된다'는 표시일 뿐, 바깥의 기다림을 없애 주지 않습니다. 페이지 상단의 await 한 줄이 느리면 첫 바이트가 그만큼 늦어지고, 그 뒤의 경계들은 의미가 없어집니다. 이 방식에서 가장 흔하게 효과가 무너지는 지점이며, 경계를 더 나누는 것으로는 해결되지 않습니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "경계 안의 추천 서비스가 죽었습니다. 서버 지표를 보니 모든 요청이 200 입니다. 왜 그럴까요?",
      options: [
        "지표 수집에 문제가 있습니다",
        "껍데기와 함께 200 이 이미 전송되었기 때문에, 그 뒤의 실패는 상태 코드로 표현될 수 없습니다",
        "추천 서비스가 실제로는 정상입니다",
        "경계가 실패를 자동으로 복구했습니다",
      ],
      answerIndex: 1,
      explanation:
        "스트리밍에서는 껍데기를 보내는 순간 상태 코드와 헤더가 확정됩니다. 그 뒤의 실패는 영역 안에서만 표현할 수 있고, 응답 자체는 200 으로 끝납니다. 그래서 경계별 실패를 서버 쪽에 따로 기록하지 않으면 외부 서비스가 며칠째 죽어 있어도 지표상으로는 아무 문제가 없어 보입니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
    {
      question:
        "Next.js 문서가 스트리밍에 대해 실제로 설명하는 내용은 무엇일까요?",
      options: [
        "스트리밍은 전체 응답 시간을 줄여 줍니다",
        "전통적인 서버 렌더링은 아무것도 보내기 전에 전체 HTML 문서를 만들어야 하므로 느린 질의나 API 호출 하나가 페이지 전체를 막을 수 있고, 스트리밍은 응답을 조각으로 나눠 준비되는 대로 보냅니다",
        "스트리밍은 하이드레이션을 없애 줍니다",
        "스트리밍은 클라이언트에서만 동작합니다",
      ],
      answerIndex: 1,
      explanation:
        "문서는 전통적인 서버 렌더링에서 서버가 아무것도 보내기 전에 전체 HTML 문서를 만들어야 하며 느린 데이터베이스 질의나 API 호출 하나가 페이지 전체를 막을 수 있다고 적고, 스트리밍이 서버로 하여금 응답을 조각으로 나누어 준비되는 대로 보낼 수 있게 한다고 설명합니다. 또 리액트의 서버 렌더러가 Suspense 경계에 맞춰 HTML 을 조각으로 만든다고 밝힙니다. 전체 응답 시간이 줄어드는 것은 아니며, 하이드레이션도 그대로 필요합니다.",
      sectionAnchor: "why",
      sectionLabel: "왜 필요한가",
    },
  ],

  sources: [
    {
      title: "Streaming",
      author: "Next.js 공식 문서 (프로젝트에 설치된 next 패키지의 문서)",
      url: "https://nextjs.org/docs/app/guides/streaming",
      helpsWith: "Next.js가 Suspense 경계를 기준으로 준비된 콘텐츠를 먼저 보내는 방식을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Next.js Rendering Philosophy",
      author: "Next.js 공식 문서 (프로젝트에 설치된 next 패키지의 문서)",
      url: "https://nextjs.org/docs/app/guides/rendering-philosophy",
      helpsWith: "Next.js에서 미리 만들 수 있는 부분과 요청 시점에 처리하는 부분을 나누는 기준입니다.",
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
  ],
};
