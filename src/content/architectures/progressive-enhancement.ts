import type { Architecture } from "../types";

export const progressiveEnhancement: Architecture = {
  slug: "progressive-enhancement",
  title: "점진적 향상",
  englishTitle: "Progressive Enhancement",
  domain: "frontend",
  category: "rendering",
  difficulty: "intro",
  concern: "approach",
  readingMinutes: 16,

  oneLiner:
    "핵심 내용과 기능은 누구에게나 동작하게 만들어 두고, 환경이 허락하는 만큼만 그 위에 경험을 얹는 방식입니다.",
  solves:
    "JavaScript 가 실행되어야만 기본 기능이 동작하는 구조에서, 스크립트가 늦거나 실패하거나 지원되지 않을 때 화면이 통째로 쓸 수 없게 되는 상황을 해결합니다.",
  coreIdea:
    "쌓는 순서를 뒤집습니다. '완성된 앱을 만들고 안 되는 환경을 처리'하는 대신, '아무것도 없어도 동작하는 것'에서 시작해 되는 환경에 더해 줍니다.",
  classificationNote:
    "렌더링 기술이 아니라 쌓는 순서에 대한 태도입니다. 그래서 다른 모든 방식과 함께 쓰일 수 있고, 거꾸로 어떤 기술을 쓰든 이 태도 없이 만들 수도 있습니다. 서버 렌더링을 쓴다고 저절로 되는 것이 아닙니다.",
  combinesWith: [
    {
      slug: "islands",
      note: "같은 방향. 동작하는 HTML 위에 필요한 곳에만 코드를 얹는 구조가 그대로 대응됩니다.",
    },
    {
      slug: "ssr",
      note: "조합. 서버가 그린 HTML 이 그 자체로 동작할 때 이 태도가 완성됩니다.",
    },
    {
      slug: "offline-first",
      note: "확장. '환경이 허락하는 만큼'에 네트워크 상태까지 넣은 형태입니다.",
    },
  ],

  why: {
    scenario:
      "주문 목록 화면의 상태 필터를 드롭다운으로 만들었습니다. 선택하면 JavaScript 가 목록을 다시 불러와 갈아 끼웁니다. 그런데 운영에서 이런 보고가 들어옵니다 — 사내망 프록시가 스크립트 하나를 막아 필터가 전혀 동작하지 않는 지점이 있고, 배포 직후 캐시가 꼬여 몇 분 동안 묶음을 받지 못한 사용자들이 있었으며, 느린 기기에서는 화면이 뜨고 2초 동안 드롭다운을 바꿔도 아무 일이 없었습니다. 그동안 사용자는 '목록이 안 바뀐다'고 생각하고 같은 동작을 반복했습니다.",
    badCode: {
      lang: "html",
      caption:
        "이 마크업에는 동작이 없습니다. JavaScript 가 실패하면 기능도 함께 사라집니다.",
      code: `<!-- 필터 UI -->
<div class="filters">
  <select id="status">
    <option value="all">전체</option>
    <option value="paid">결제완료</option>
    <option value="shipped">배송중</option>
  </select>
  <div id="order-list"></div>
</div>

<script type="module" src="/app.js"></script>

<!-- app.js 가 하는 일:
       1) #order-list 를 채웁니다
       2) #status 의 change 를 듣고 목록을 다시 채웁니다

     app.js 가 실행되지 않으면:
       - 목록이 비어 있습니다 (내용 자체가 없습니다)
       - 드롭다운은 보이지만 바꿔도 아무 일이 없습니다
       - 주소를 공유해도 필터 상태가 담기지 않습니다
       - 뒤로 가기도 동작하지 않습니다

     "JavaScript 를 끄는 사람이 얼마나 되냐"는
     질문은 핵심이 아닙니다. 스크립트는 막히고,
     실패하고, 늦게 도착합니다. 그 모든 경우에
     이 화면은 쓸 수 없는 상태가 됩니다. -->`,
    },
    painPoints: [
      {
        title: "기본 기능이 스크립트에 걸려 있습니다",
        detail:
          "필터는 원래 링크나 form 으로도 되는 일입니다. 그것을 JavaScript 전용으로 만들면 스크립트의 성공 여부가 기능의 존재 여부가 됩니다.",
      },
      {
        title: "실패 경로가 생각보다 많습니다",
        detail:
          "사용자가 끄는 경우만이 아닙니다. 프록시 차단, 배포 중 캐시 불일치, 네트워크 중단, 확장 프로그램 충돌, 스크립트 하나의 오류 — 전부 같은 결과를 냅니다.",
      },
      {
        title: "주소에 상태가 담기지 않습니다",
        detail:
          "필터를 JavaScript 로만 다루면 그 상태가 주소에 남지 않습니다. 공유도, 뒤로 가기도, 새로고침도 기대대로 동작하지 않습니다.",
      },
      {
        title: "늦는 것도 안 되는 것과 같습니다",
        detail:
          "화면이 보이는데 눌러도 반응하지 않는 2초는 사용자에게 고장으로 읽힙니다. 기다려야 한다는 신호가 어디에도 없습니다.",
      },
    ],
    resolution:
      "MDN 은 점진적 향상을 가능한 한 많은 사용자에게 필수적인 내용과 기능의 기준선을 제공하면서, 필요한 코드를 모두 실행할 수 있는 가장 현대적인 브라우저의 사용자에게만 가능한 최상의 경험을 전달하는 설계 철학이라고 정의합니다. 순서를 뒤집는 것이 핵심입니다 — 링크와 form 처럼 브라우저가 이미 할 줄 아는 것으로 기능을 먼저 세우고, 그 위에 JavaScript 로 더 나은 경험을 얹습니다. 그러면 스크립트의 실패가 기능의 소실이 아니라 경험의 축소가 됩니다.",
  },

  components: [
    {
      name: "기준선 (Baseline)",
      role:
        "브라우저가 이미 할 줄 아는 것만으로 세운 기능입니다. 링크, form, 기본 입력 요소가 전부입니다.",
      notResponsibleFor: [
        "부드러운 전환이나 즉시 반영 — 그것은 위층의 일입니다",
      ],
      connects:
        "서버의 경로와 직접 연결됩니다. JavaScript 를 거치지 않습니다.",
      inOms:
        "상태 필터가 GET form 입니다. 제출하면 ?status=paid 로 이동해 서버가 걸러 줍니다.",
    },
    {
      name: "향상 계층 (Enhancement)",
      role:
        "기준선 위에 얹는 코드입니다. 기본 동작을 가로채 더 나은 방식으로 대신합니다.",
      notResponsibleFor: [
        "기능을 '만드는' 일 — 이미 있는 것을 개선할 뿐입니다",
      ],
      connects:
        "기준선의 요소를 찾아 이벤트를 가로챕니다. 없으면 아무 일도 하지 않습니다.",
      inOms:
        "같은 form 의 제출을 가로채, 페이지 이동 없이 목록만 갈아 끼웁니다.",
    },
    {
      name: "기능 탐지 (Feature detection)",
      role:
        "이 환경이 무엇을 할 수 있는지 확인한 뒤에 얹습니다. 브라우저 이름이 아니라 능력을 봅니다.",
      notResponsibleFor: [],
      connects:
        "MDN 은 더 현대적인 기능을 다룰 수 있는지 판단하는 데 기능 탐지가 일반적으로 쓰인다고 적습니다.",
      inOms:
        "View Transition 을 지원하면 전환 효과를 쓰고, 아니면 그냥 갈아 끼웁니다.",
    },
    {
      name: "대체 수단 (Acceptable alternative)",
      role:
        "향상을 쓸 수 없을 때 남는 길입니다. 없어도 되는 것이 아니라 '다른 방식으로 되는 것'입니다.",
      notResponsibleFor: [],
      connects:
        "MDN 은 접근성에 특별한 주의를 기울여야 하며 가능한 경우 받아들일 만한 대안이 제공되어야 한다고 적습니다.",
      inOms:
        "자동 완성이 안 되면 검색 버튼이 남고, 무한 스크롤이 안 되면 페이지 번호가 남습니다.",
    },
    {
      name: "상태의 자리",
      role:
        "화면의 상태를 어디에 두느냐입니다. 주소에 두면 기준선이 그것을 읽을 수 있습니다.",
      notResponsibleFor: [],
      connects:
        "서버와 브라우저가 같은 곳을 봅니다. 그래서 공유·뒤로 가기·새로고침이 저절로 동작합니다.",
      inOms:
        "필터 상태가 ?status=paid&page=2 에 담깁니다. 향상 계층도 이 주소를 갱신합니다.",
    },
  ],

  diagram: {
    cols: 4,
    rows: 4,
    nodes: [
      {
        id: "html",
        label: "① 기준선",
        sublabel: "HTML · 링크 · form",
        kind: "domain",
        col: 0,
        row: 0,
        colSpan: 4,
        detail:
          "이 층만으로 기능이 완결됩니다. MDN 은 이것을 가능한 한 많은 사용자에게 제공하는 필수 내용과 기능의 기준선이라고 설명합니다.",
      },
      {
        id: "css",
        label: "② 표현",
        sublabel: "CSS · 레이아웃",
        kind: "outbound",
        col: 0,
        row: 1,
        colSpan: 4,
        detail:
          "읽기 쉬워지지만 기능은 바뀌지 않습니다. 이 층이 빠져도 내용과 동작은 남습니다.",
      },
      {
        id: "detect",
        label: "기능 탐지",
        sublabel: "할 수 있는가?",
        kind: "inbound",
        col: 0,
        row: 2,
        detail:
          "브라우저 이름이 아니라 능력을 봅니다. MDN 도 기능 탐지가 이 판단에 일반적으로 쓰인다고 적습니다.",
      },
      {
        id: "js",
        label: "③ 향상",
        sublabel: "기본 동작을 가로채 대신",
        kind: "core",
        col: 1,
        row: 2,
        colSpan: 2,
        detail:
          "기능을 만드는 것이 아니라 이미 있는 것을 개선합니다. 이 구분이 이 방식의 전부입니다.",
      },
      {
        id: "fallback",
        label: "안 되면",
        sublabel: "①②가 그대로 남음",
        kind: "store",
        col: 3,
        row: 2,
        detail:
          "실패가 '기능 소실'이 아니라 '경험 축소'가 됩니다. 아래 층이 이미 동작하기 때문입니다.",
      },
      {
        id: "note",
        label: "위에서 아래로 무너져도 바닥이 있습니다",
        sublabel: "③이 없으면 ②까지, ②가 없으면 ①까지",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "반대 방향으로 만들면 — 완성된 앱에서 빼 나가면 — 바닥이 어디인지 아무도 모르게 됩니다. MDN 은 그 반대 방향의 접근을 우아한 성능 저하라 부르며, 둘 다 유효하고 서로 보완할 수 있다고 적습니다.",
      },
    ],
    runtimeEdges: [
      { from: "html", to: "css", kind: "runtime", label: "위에 얹음" },
      { from: "css", to: "detect", kind: "runtime", label: "확인 후" },
      { from: "detect", to: "js", kind: "runtime", label: "가능하면" },
      { from: "detect", to: "fallback", kind: "async", label: "아니면" },
      { from: "js", to: "html", kind: "dependency", label: "같은 요소를 씀" },
    ],
    dependencyEdges: [
      { from: "js", to: "html", kind: "dependency" },
      { from: "css", to: "html", kind: "dependency" },
    ],
    runtimeNote:
      "아래에서 위로 쌓습니다. 각 층이 아래 층에 의존하고 그 반대는 없다는 점이 핵심입니다 — 그래서 위층이 없어도 아래가 그대로 동작합니다. 가로채기가 핵심 동작인데, 향상 계층은 새 기능을 붙이는 것이 아니라 이미 있는 form 의 제출이나 링크의 이동을 가로채 더 나은 방식으로 대신합니다. 가로챌 것이 없으면 아무 일도 하지 않고, 그래도 기능은 남습니다.",
    dependencyNote:
      "JavaScript 가 HTML 에 의존하고 HTML 은 JavaScript 를 모릅니다. 이 한 방향이 전부입니다. 거꾸로 HTML 이 JavaScript 를 전제하기 시작하면 — 빈 div 를 두고 스크립트가 채우게 하면 — 의존이 양방향이 되고, 그 순간 이 태도가 무너집니다. 구조로 강제되지 않고 매번의 선택으로만 지켜지는 종류의 규칙입니다.",
    groups: [
      {
        label: "이 둘만으로 기능이 완결됩니다",
        fromCol: 0,
        toCol: 3,
        fromRow: 0,
        toRow: 1,
        tone: "domain",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄 전체가 기준선(HTML·링크·form)이고, 둘째 줄 전체가 표현(CSS)입니다. 이 둘이 '이 둘만으로 기능이 완결됩니다'로 묶여 있습니다. 셋째 줄에는 기능 탐지, 향상(기본 동작을 가로채 대신), 그리고 안 되면 앞의 두 층이 그대로 남는다는 설명이 있습니다. 맨 아랫줄은 위에서 아래로 무너져도 바닥이 있다는 설명이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      id: "baseline",
      title: "기준선만으로 기능을 세웁니다",
      actor: "HTML",
      what: "필터를 GET form 으로, 이동을 링크로 만듭니다. 브라우저가 이미 할 줄 아는 것만 씁니다.",
      data: "form 제출 → ?status=paid.",
      codeLocation: "서버가 그리는 마크업",
      failure:
        "여기서 빈 div 를 두고 스크립트가 채우게 하면 그 순간 이 방식이 무너집니다. 가장 흔한 출발점의 실수입니다.",
      highlight: "html",
    },
    {
      id: "state-in-url",
      title: "상태를 주소에 둡니다",
      actor: "서버",
      what: "필터와 페이지가 쿼리에 담깁니다. 서버가 그것을 읽어 걸러 줍니다.",
      data: "?status=paid&page=2.",
      codeLocation: "경로 처리",
      failure:
        "상태를 메모리에만 두면 공유도 뒤로 가기도 새로고침도 기대대로 동작하지 않습니다. 향상 계층을 아무리 잘 만들어도 이 문제는 남습니다.",
      highlight: "html",
    },
    {
      id: "style",
      title: "표현을 얹습니다",
      actor: "CSS",
      what: "읽기 쉽게 만듭니다. 기능은 바뀌지 않습니다.",
      data: "스타일시트.",
      codeLocation: "CSS",
      failure:
        "CSS 로 요소를 숨겨서 기능을 제어하면 이 층의 경계가 흐려집니다. 숨긴 것이 보조 기술에는 여전히 보일 수도, 반대로 필요한 것이 사라질 수도 있습니다.",
      highlight: "css",
    },
    {
      id: "detect",
      title: "이 환경이 무엇을 할 수 있는지 봅니다",
      actor: "향상 계층",
      what: "브라우저 이름이 아니라 능력을 확인합니다. MDN 은 기능 탐지가 이 판단에 일반적으로 쓰인다고 적습니다.",
      data: "지원 여부.",
      codeLocation: "향상 스크립트의 앞부분",
      failure:
        "브라우저 이름으로 판단하면 새 버전이 나올 때마다 틀립니다. 그리고 틀렸다는 사실이 사용자 쪽에서만 드러납니다.",
      highlight: "detect",
    },
    {
      id: "intercept",
      title: "기본 동작을 가로채 대신합니다",
      actor: "향상 계층",
      what: "form 제출을 막고, 같은 주소를 부른 뒤 목록만 갈아 끼웁니다.",
      data: "제출 이벤트 → 부분 갱신.",
      codeLocation: "src/enhance/filters.js",
      failure:
        "가로챈 뒤 주소를 갱신하지 않으면 기준선에서는 되던 공유와 뒤로 가기가 오히려 망가집니다. 향상이 기능을 빼앗는 전형적인 경우입니다.",
      highlight: "js",
    },
    {
      id: "fallback",
      title: "안 되면 아래가 그대로 남습니다",
      actor: "브라우저",
      what: "스크립트가 막히거나 늦거나 실패해도 form 은 제출됩니다.",
      data: "평범한 페이지 이동.",
      codeLocation: "구조 자체",
      failure:
        "실패가 조용하므로 운영에서 알기 어렵습니다. 향상이 몇 % 의 사용자에게 적용되고 있는지 재지 않으면, 사실상 전원이 기준선만 쓰고 있어도 모릅니다.",
      highlight: "fallback",
    },
  ],

  directory: {
    tree: [
      { path: "app/", depth: 0, kind: "dir" },
      { path: "orders/", depth: 1, kind: "dir" },
      {
        path: "page.tsx",
        depth: 2,
        kind: "file",
        note: "기준선. form 과 링크로 완결됩니다.",
      },
      { path: "src/enhance/", depth: 0, kind: "dir", note: "향상 계층." },
      {
        path: "filters.js",
        depth: 1,
        kind: "file",
        note: "form 제출을 가로챕니다.",
      },
      {
        path: "pagination.js",
        depth: 1,
        kind: "file",
        note: "페이지 링크를 가로챕니다.",
      },
      {
        path: "supports.js",
        depth: 1,
        kind: "file",
        note: "기능 탐지를 한곳에.",
      },
      {
        path: "src/components/",
        depth: 0,
        kind: "dir",
        note: "기준선 마크업을 만드는 쪽.",
      },
      { path: "FilterForm.tsx", depth: 1, kind: "file" },
    ],
    rationale: [
      {
        title: "향상 계층을 별도 폴더로 뗀 이유",
        detail:
          "이 폴더를 통째로 지워도 사이트가 동작해야 합니다. 그 기준이 폴더로 표현되어 있으면 '이 코드가 없으면 무엇이 안 되는가'를 바로 확인할 수 있고, 실제로 지워 보는 점검도 가능해집니다. 섞여 있으면 어디까지가 필수인지 아무도 말하지 못합니다.",
      },
      {
        title: "기능 탐지를 한 파일에 모은 이유",
        detail:
          "탐지 코드가 흩어지면 같은 것을 다르게 판단하는 자리가 생기고, 지원 범위를 바꿀 때 전부 찾아야 합니다. 한곳에 모아 두면 '우리가 무엇을 조건부로 쓰고 있는가'가 목록으로 드러납니다.",
      },
      {
        title: "기준선 마크업을 컴포넌트로 둔 이유",
        detail:
          "form 과 링크를 제대로 쓰는 것은 생각보다 손이 갑니다 — name, action, method, label 이 다 맞아야 합니다. 컴포넌트로 묶어 두면 그 조합이 한 번만 결정되고, 새 화면에서 빈 div 로 시작하는 일이 줄어듭니다.",
      },
    ],
    alternatives:
      "향상 코드를 각 컴포넌트 옆에 두는 구성도 있습니다. 관련된 것이 가까이 있어 읽기 좋지만, '이것 없이도 되는가'를 전체적으로 확인하기 어려워집니다. 폴더로 떼는 쪽은 그 확인이 쉬운 대신 관련 코드가 멀어집니다. 어느 쪽이든 그 질문을 정기적으로 던지는 절차가 함께 있어야 의미가 있습니다.",
    caveat:
      "폴더 구조가 이 태도를 보장하지는 않습니다. enhance/ 안의 코드가 없으면 아무것도 안 되는 상태여도 폴더 이름은 그대로입니다. 실제로 확인하는 방법은 하나뿐입니다 — 스크립트를 막아 두고 주요 흐름을 끝까지 해 보는 것. 이것을 가끔이라도 하지 않으면 구조와 무관하게 기준선은 조용히 망가져 있습니다.",
  },

  code: {
    intro:
      "주문 목록의 필터와 페이지 이동을 두 층으로 만듭니다. 첫 번째 탭은 기준선 — JavaScript 없이 완결되는 마크업과 서버 처리 — 이고, 두 번째 탭은 그 위에 얹는 향상 계층입니다. 두 번째 탭의 파일을 전부 지워도 첫 번째 탭만으로 기능이 동작한다는 점이 이 예제의 핵심입니다.",
    howToRun:
      "브라우저에서 JavaScript 를 끄고 열어 보면 필터와 페이지 이동이 그대로 동작하고, 주소에 상태가 담기는 것을 확인할 수 있습니다. 켜고 열면 같은 조작이 페이지 이동 없이 처리되며, 주소는 여전히 갱신됩니다. 두 상태에서 '같은 일이 되는가'를 비교하는 것이 이 방식의 점검 방법입니다.",
    tracks: [
      {
        id: "baseline",
        label: "① 기준선 — 이것만으로 동작",
        stack: "표준 HTML · 서버 처리 · JavaScript 없음",
        files: [
          {
            path: "app/orders/page.tsx",
            lang: "tsx",
            highlightLines: [12, 13, 14, 15, 16, 17, 18],
            highlightNote:
              "상태가 주소에 담긴다는 점입니다. 이 하나로 공유·뒤로 가기·새로고침이 저절로 동작하고, 향상 계층도 같은 곳을 보게 됩니다.",
            code: `import { findOrders } from "@/lib/orders";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status = sp.status ?? "all";
  const page = Number(sp.page ?? 1);

  // 상태가 "주소"에 있습니다.
  // 서버가 그것을 읽어 거르므로,
  // JavaScript 없이도 필터가 동작하고
  // 주소를 공유하면 같은 화면이 열리며
  // 뒤로 가기와 새로고침도 기대대로 동작합니다.
  // 이 셋은 따로 만든 기능이 아니라
  // 상태를 주소에 둔 결과로 따라온 것입니다.
  const { orders, totalPages } = await findOrders({ status, page });

  return (
    <main>
      <h1>주문 목록</h1>

      {/* method 가 get 이라 제출하면 주소가 바뀝니다 */}
      <form method="get" action="/orders" data-enhance="filters">
        <label htmlFor="status">상태</label>
        <select id="status" name="status" defaultValue={status}>
          <option value="all">전체</option>
          <option value="paid">결제완료</option>
          <option value="shipped">배송중</option>
        </select>

        {/* JavaScript 가 있으면 이 버튼은 필요 없어집니다.
            없을 때를 위해 반드시 남겨 둡니다. */}
        <button type="submit">적용</button>
      </form>

      <ul id="order-list">
        {orders.map((o) => (
          <li key={o.id}>
            <a href={\`/orders/\${o.id}\`}>{o.id}</a> · {o.status}
          </li>
        ))}
      </ul>

      {/* 페이지 이동도 링크입니다 */}
      <nav aria-label="페이지">
        {page > 1 && (
          <a href={\`/orders?status=\${status}&page=\${page - 1}\`}>이전</a>
        )}
        {page < totalPages && (
          <a href={\`/orders?status=\${status}&page=\${page + 1}\`}>다음</a>
        )}
      </nav>
    </main>
  );
}`,
            does:
              "주소의 쿼리를 읽어 주문을 거르고, 필터는 GET form 으로 페이지 이동은 링크로 그립니다.",
            connects:
              "서버의 조회 함수를 부릅니다. 향상 계층은 data-enhance 표시를 보고 이 form 을 찾습니다.",
            principle:
              "MDN 이 말하는 기준선입니다 — 가능한 한 많은 사용자에게 제공되는 필수 내용과 기능이 이 층에서 완결됩니다.",
            production:
              "제출 버튼을 숨기고 선택만으로 제출되게 하고 싶어지는데, 그것을 CSS 로 숨기면 JavaScript 가 없는 환경에서 제출할 방법이 사라집니다. 숨기더라도 향상 계층이 붙은 뒤에 숨겨야 합니다. 또 쿼리 값은 서버에서 반드시 검증해야 합니다 — 주소는 누구나 고칠 수 있습니다.",
          },
        ],
      },
      {
        id: "enhance",
        label: "② 향상 — 없어도 되는 코드",
        stack: "표준 JavaScript (모듈) · 외부 의존 없음",
        files: [
          {
            path: "src/enhance/filters.js",
            lang: "javascript",
            highlightLines: [7, 8, 9, 10, 11, 25, 26, 27, 28],
            highlightNote:
              "없으면 조용히 물러난다는 점과, 가로챈 뒤에도 주소를 갱신한다는 점입니다. 두 번째를 빠뜨리면 향상이 오히려 기능을 빼앗습니다.",
            code: `// 이 파일이 통째로 없어도 필터는 동작합니다.
// 여기서 하는 일은 "더 낫게" 만드는 것뿐입니다.

const form = document.querySelector('[data-enhance="filters"]');
const list = document.getElementById('order-list');

// 찾지 못하면 아무 일도 하지 않고 물러납니다.
// 향상 계층은 자기가 꼭 필요하다고 가정하지 않습니다 —
// 마크업이 바뀌었거나 다른 페이지이거나
// 그냥 없을 수도 있습니다. 어느 경우든
// 기준선이 이미 동작하고 있으므로 조용히 끝냅니다.
if (form && list && 'fetch' in window) {
  const select = form.querySelector('select[name="status"]');

  // 이제 제출 버튼이 필요 없으므로 숨깁니다.
  // "붙은 뒤에" 숨긴다는 순서가 중요합니다 —
  // 마크업에서 미리 숨겼다면 여기까지 오지 못한
  // 사용자에게는 제출할 방법이 없습니다.
  form.querySelector('button[type="submit"]').hidden = true;
  select.addEventListener('change', () => form.requestSubmit());

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const params = new URLSearchParams(new FormData(form));
    // 가로챘어도 주소는 갱신합니다.
    // 이것을 빠뜨리면 기준선에서는 되던
    // 공유·뒤로 가기·새로고침이 오히려 망가집니다.
    history.pushState(null, '', \`/orders?\${params}\`);
    await load(params);
  });

  // 뒤로 가기에도 반응해야 합니다.
  addEventListener('popstate', () =>
    load(new URLSearchParams(location.search))
  );
}

async function load(params) {
  list.setAttribute('aria-busy', 'true');
  try {
    const res = await fetch(\`/orders/fragment?\${params}\`);
    if (!res.ok) throw new Error(res.status);
    list.innerHTML = await res.text();
  } catch {
    // 향상이 실패하면 기준선으로 돌아갑니다.
    location.href = \`/orders?\${params}\`;
  } finally {
    list.removeAttribute('aria-busy');
  }
}`,
            does:
              "필터 form 의 제출을 가로채 목록만 갈아 끼우고, 주소와 뒤로 가기를 함께 관리합니다.",
            connects:
              "기준선이 그린 form 과 목록을 찾습니다. 서버의 조각 응답 경로를 부릅니다.",
            principle:
              "기능을 만드는 것이 아니라 이미 있는 것을 가로채 개선합니다. 가로챌 것이 없으면 아무 일도 하지 않습니다.",
            production:
              "innerHTML 로 서버 응답을 넣고 있으므로, 그 조각이 우리 서버가 만든 신뢰할 수 있는 것이어야 합니다. 또 목록이 갈린 사실을 보조 기술에 알리는 처리가 더 필요하고, 연달아 바꿀 때 이전 요청을 취소하는 처리도 있어야 합니다.",
          },
          {
            path: "src/enhance/supports.js",
            lang: "javascript",
            highlightLines: [4, 5, 6, 7, 8],
            highlightNote:
              "이름이 아니라 능력을 본다는 점입니다. 이 구분이 시간이 지나도 틀리지 않는 코드를 만듭니다.",
            code: `// 지원 여부를 한곳에서 판단합니다.
export const supports = {
  // 브라우저 "이름"이 아니라 "능력"을 봅니다.
  // 이름으로 판단하면 새 버전이 나올 때마다 틀리고,
  // 틀렸다는 사실이 사용자 쪽에서만 드러납니다.
  // MDN 도 더 현대적인 기능을 다룰 수 있는지 판단하는 데
  // 기능 탐지가 일반적으로 쓰인다고 적습니다.
  viewTransitions: 'startViewTransition' in document,
  dialog: typeof HTMLDialogElement !== 'undefined',
  clipboard: 'clipboard' in navigator && isSecureContext,
};

// 쓰는 쪽
export function swap(el, html) {
  const apply = () => (el.innerHTML = html);

  // 되면 더 좋게, 안 되면 그냥.
  // 두 경우 모두 "목록이 갈린다"는 결과는 같습니다.
  if (supports.viewTransitions) {
    document.startViewTransition(apply);
  } else {
    apply();
  }
}`,
            does:
              "환경이 무엇을 할 수 있는지 한곳에서 판단하고, 되면 더 나은 방식을 씁니다.",
            connects:
              "향상 계층의 다른 파일들이 이 판단을 가져다 씁니다.",
            principle:
              "결과는 같고 방식만 달라집니다. 지원되지 않는 환경에서 기능이 사라지는 것이 아니라 전환 효과가 없을 뿐입니다.",
            production:
              "능력이 있다고 해서 쓰는 것이 항상 옳지는 않습니다. 사용자가 움직임 줄이기를 선택했다면 전환 효과는 꺼야 하므로, 실제로는 그 설정도 함께 봐야 합니다.",
          },
        ],
      },
    ],
    omitted: [
      "향상 적용률을 운영에서 측정하는 방법",
      "서버가 조각과 전체 페이지를 함께 내주는 구성",
      "form 유효성 검사의 기준선과 향상",
      "움직임 줄이기 등 사용자 설정과의 조합",
      "향상 계층의 오류를 수집하는 경로",
    ],
  },

  changes: [
    {
      id: "script-blocked",
      trigger: "사내망 프록시가 스크립트 묶음을 막았습니다.",
      before:
        "목록이 비어 있고 필터를 바꿔도 아무 일이 없었습니다. 화면이 통째로 쓸 수 없는 상태였습니다.",
      impactPoint:
        "기준선이 동작하므로 필터와 페이지 이동이 그대로 됩니다. 전환이 부드럽지 않을 뿐입니다.",
      touched: [],
      untouched: [
        { path: "app/orders/page.tsx", why: "서버가 그대로 그립니다." },
        { path: "src/enhance/", why: "실행되지 않을 뿐입니다." },
      ],
      caveat:
        "이 경우 실패가 조용합니다. 사용자는 느린 사이트를 쓰고 있다고 생각할 뿐 아무도 신고하지 않고, 운영 지표에도 오류가 남지 않습니다. 향상이 실제로 몇 %에 적용되고 있는지 재지 않으면, 상당수가 기준선만 쓰고 있어도 모릅니다.",
      condition:
        "기준선이 실제로 완결되어 있을 때만 성립합니다. 목록을 스크립트가 채우고 있었다면 이 이점이 없습니다.",
      versus:
        "JavaScript 전용이었다면 그 지점의 사용자 전원이 아무것도 할 수 없었을 것입니다.",
    },
    {
      id: "enhancement-steals",
      trigger:
        "필터를 가로채도록 바꿨더니, 뒤로 가기를 눌러도 이전 필터로 돌아가지 않습니다.",
      before:
        "기준선에서는 평범한 페이지 이동이라 뒤로 가기가 저절로 동작했습니다.",
      impactPoint:
        "가로챈 뒤 주소를 갱신하고 popstate 에도 반응하도록 고칩니다.",
      touched: [
        { path: "src/enhance/filters.js", why: "주소 갱신과 뒤로 가기 처리." },
      ],
      untouched: [
        { path: "app/orders/page.tsx", why: "기준선은 그대로입니다." },
      ],
      caveat:
        "향상이 기능을 빼앗는 전형적인 경우입니다. 더 낫게 만들려다 브라우저가 공짜로 주던 것 — 뒤로 가기, 주소 공유, 새로고침 — 을 없애 버립니다. 가로채기는 '대신하겠다'는 약속이므로, 원래 되던 것을 전부 다시 해 줘야 합니다. 이 비용을 치를 가치가 없다면 가로채지 않는 편이 낫습니다.",
      condition:
        "가로챈 동작이 원래의 모든 성질을 재현할 때만 향상입니다. 일부만 하면 퇴보입니다.",
      versus:
        "가로채지 않았다면 전환은 덜 부드러워도 모든 것이 그대로 동작했을 것입니다.",
    },
    {
      id: "new-feature",
      trigger: "주문 목록에 드래그로 순서를 바꾸는 기능을 넣자는 요청이 왔습니다.",
      before:
        "기존 기능들은 전부 링크와 form 으로 기준선이 있었습니다.",
      impactPoint:
        "드래그는 기준선으로 표현할 수 없습니다. 같은 일을 하는 다른 길 — 위·아래 버튼이나 순서 입력 — 을 함께 둡니다.",
      touched: [
        {
          path: "src/components/OrderRow.tsx",
          why: "순서를 바꾸는 form 을 기준선으로 둡니다.",
        },
        { path: "src/enhance/reorder.js", why: "드래그를 얹습니다." },
      ],
      untouched: [
        { path: "app/orders/page.tsx", why: "목록 자체는 그대로입니다." },
      ],
      caveat:
        "모든 기능에 기준선이 있는 것은 아닙니다. 다만 '드래그로만 되는 기능'은 마우스를 쓰지 않는 사용자에게도 막힌 기능입니다. MDN 은 접근성에 특별한 주의를 기울여야 하며 가능한 경우 받아들일 만한 대안이 제공되어야 한다고 적는데, 여기서 대안은 점진적 향상의 요구이기 이전에 접근성의 요구입니다. 둘이 같은 답으로 만나는 경우가 많습니다.",
      condition:
        "그 기능을 다른 방식으로도 표현할 수 있을 때 성립합니다. 전혀 불가능한 것도 있습니다.",
      versus:
        "드래그만 만들었다면 구현은 빨랐겠지만, 쓸 수 없는 사용자가 생깁니다.",
    },
  ],

  pros: [
    {
      claim: "실패가 기능 소실이 아니라 경험 축소가 됩니다",
      because:
        "아래 층이 이미 동작하므로, 위층이 없어도 같은 일을 할 수 있습니다.",
      unless:
        "기준선이 실제로 완결되어 있을 때만입니다. 빈 자리를 두고 스크립트가 채우는 구조면 해당하지 않습니다.",
    },
    {
      claim: "브라우저가 주는 것을 공짜로 얻습니다",
      because:
        "링크와 form 을 쓰면 주소 공유, 뒤로 가기, 새로고침, 키보드 조작이 따로 만들지 않아도 동작합니다.",
      unless:
        "가로채는 순간 그 전부를 직접 재현해야 합니다. 일부만 하면 오히려 퇴보합니다.",
    },
    {
      claim: "접근성과 같은 방향입니다",
      because:
        "MDN 은 접근성에 특별한 주의를 기울이고 가능한 경우 받아들일 만한 대안을 제공해야 한다고 적습니다. 기준선을 세우는 일이 대체로 그 대안을 만드는 일과 겹칩니다.",
      unless:
        "저절로 되지는 않습니다. 기준선이 있어도 레이블이나 초점 순서가 틀리면 쓸 수 없습니다.",
    },
    {
      claim: "첫 화면이 빠릅니다",
      because:
        "내용과 기능이 HTML 에 있으므로 스크립트를 기다리지 않습니다.",
      unless:
        "서버가 그 HTML 을 만드는 데 오래 걸리면 다른 문제가 생깁니다. 이 태도가 그것까지 해결하지는 않습니다.",
    },
  ],

  cons: [
    {
      claim: "두 가지 길을 유지해야 합니다",
      because:
        "기준선과 향상이 같은 일을 다르게 하므로, 고칠 때 둘 다 봐야 합니다.",
      unless:
        "향상이 기준선을 가로채는 구조면 중복이 적습니다. 서로 다른 구현을 두면 어긋나기 시작합니다.",
    },
    {
      claim: "표현할 수 없는 기능이 있습니다",
      because:
        "드래그, 실시간 협업, 복잡한 편집기는 링크와 form 으로 대응되지 않습니다.",
      unless:
        "같은 목적을 다른 방식으로 둘 수는 있습니다. 완전히 같은 경험은 아닙니다.",
    },
    {
      claim: "기준선이 조용히 망가집니다",
      because:
        "평소에는 아무도 그 경로로 쓰지 않으므로, 깨져도 한참 동안 모릅니다.",
      unless:
        "스크립트를 막고 확인하는 점검을 정기적으로 하면 됩니다. 하지 않으면 구조와 무관하게 무너집니다.",
    },
    {
      claim: "설계에 시간이 더 듭니다",
      because:
        "'이것을 form 으로 표현할 수 있는가'를 매번 물어야 합니다. 바로 만드는 것보다 느립니다.",
      unless:
        "익숙해지면 대부분의 경우 답이 정해져 있습니다. 처음이 가장 느립니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "누구나 접근할 수 있어야 하는 공개 화면일 때",
        why:
          "방문자의 환경을 통제할 수 없습니다. 기준선이 있으면 최악의 경우에도 기능이 남습니다.",
      },
      {
        case: "기능 대부분이 이동·조회·제출일 때",
        why:
          "링크와 form 으로 자연스럽게 표현됩니다. 기준선을 세우는 비용이 거의 없습니다.",
      },
      {
        case: "네트워크나 기기 환경이 나쁠 수 있을 때",
        why:
          "스크립트를 기다리지 않아도 쓸 수 있으므로 환경의 영향이 작아집니다.",
      },
    ],
    overkillWhen: [
      {
        case: "기능 자체가 JavaScript 없이 성립하지 않을 때",
        why:
          "편집기나 실시간 캔버스에는 대응되는 기준선이 없습니다. 억지로 만들면 쓰이지 않는 코드만 남습니다.",
      },
      {
        case: "환경을 통제할 수 있는 내부 도구일 때",
        why:
          "브라우저와 네트워크가 정해져 있다면 실패 경로가 훨씬 적습니다. 다만 '전혀 없다'는 뜻은 아닙니다.",
      },
      {
        case: "기준선을 만들어 두고 점검하지 않을 때",
        why:
          "확인하지 않는 기준선은 조용히 망가집니다. 그러면 비용만 치르고 이점은 없습니다.",
      },
    ],
    teamNeeds:
      "'이것을 링크나 form 으로 표현할 수 있는가'를 먼저 묻는 습관이 필요합니다. 그리고 그보다 중요한 것은 점검입니다 — 스크립트를 막고 주요 흐름을 끝까지 해 보는 일을 정기적으로 하지 않으면, 기준선은 구조와 무관하게 조용히 무너집니다. 평소에 아무도 그 경로로 쓰지 않기 때문입니다. 또 가로채기가 '대신하겠다'는 약속이라는 점을 팀이 알아야 합니다. 뒤로 가기나 주소 공유를 재현하지 않은 가로채기는 향상이 아니라 퇴보입니다.",
    smallProjectCost:
      "작은 프로젝트에서는 오히려 더 쌉니다. form 과 링크로 시작하면 라우팅도 상태 관리도 필요 없고, 나중에 필요한 곳에만 얹으면 됩니다. 비용이 느껴지는 것은 이미 JavaScript 전용으로 만들어 둔 것을 되돌릴 때이며, 그래서 시작하는 시점의 선택이 가장 중요합니다.",
  },

  misconceptions: [
    {
      claim: "JavaScript 를 끄는 사용자가 거의 없으니 필요 없다.",
      verdict: "아니요",
      explanation:
        "사용자가 끄는 경우는 이 문제의 작은 일부입니다. 프록시나 방화벽이 막고, 배포 중 캐시가 꼬이고, 네트워크가 끊기고, 확장 프로그램이 충돌하고, 스크립트 한 줄의 오류가 전체 실행을 멈춥니다. 전부 '끈 것'과 같은 결과를 내며, 누구도 그것을 선택하지 않았습니다. 그리고 느린 기기에서 2초 늦게 동작하는 것도 그 2초 동안은 안 되는 것과 같습니다.",
    },
    {
      claim: "서버 렌더링을 쓰고 있으니 점진적 향상이 된 것이다.",
      verdict: "아니요",
      explanation:
        "서버가 HTML 을 그려도 그 HTML 에 동작이 없으면 마찬가지입니다. 버튼이 보이지만 눌러도 아무 일이 없고, 드롭다운이 보이지만 바꿔도 목록이 그대로입니다. 기준선이란 '보이는 것'이 아니라 '동작하는 것'입니다. 서버 렌더링은 내용이 일찍 보이게 할 뿐이고, 기능이 남는지는 그 HTML 이 form 과 링크로 되어 있는지에 달려 있습니다.",
    },
    {
      claim: "점진적 향상과 우아한 성능 저하는 같은 말이다.",
      verdict: "아니요",
      explanation:
        "MDN 은 우아한 성능 저하를 최신 브라우저에서 동작하는 현대적인 사이트를 만들되 오래된 브라우저에서는 그만 못해도 필수 내용과 기능을 여전히 전달하는 경험으로 물러나는 설계 철학이라고 정의하고, 점진적 향상과 관련은 있지만 흔히 반대 방향으로 가는 것으로 여겨진다고 적습니다. 다만 같은 문서가 실제로는 두 접근 모두 유효하며 종종 서로를 보완할 수 있다고도 적습니다. 다른 것은 출발점이고, 그 차이가 '바닥이 어디인지 아는가'를 가릅니다.",
    },
    {
      claim: "가로채기만 하면 향상이다.",
      verdict: "아니요",
      explanation:
        "가로채기는 '내가 대신하겠다'는 약속입니다. form 제출을 가로챘다면 주소 갱신, 뒤로 가기, 새로고침, 초점 이동까지 전부 다시 해 줘야 합니다. 그중 하나라도 빠지면 브라우저가 공짜로 주던 것을 없앤 셈이고, 사용자 입장에서는 더 나빠진 것입니다. 할 수 없다면 가로채지 않는 편이 낫습니다.",
    },
    {
      claim: "기준선을 한 번 만들어 두면 유지된다.",
      verdict: "아니요",
      explanation:
        "평소에 아무도 그 경로로 쓰지 않으므로 깨져도 모릅니다. 새 기능을 추가하면서 빈 div 를 하나 두거나, 제출 버튼을 CSS 로 미리 숨기거나, 상태를 주소에서 빼는 것만으로 무너집니다. 확인하는 방법은 하나뿐입니다 — 스크립트를 막고 주요 흐름을 끝까지 해 보는 것. 이 점검이 절차에 들어 있지 않으면 구조가 아무리 좋아도 기준선은 사라집니다.",
    },
  ],

  related: [
    {
      slug: "islands",
      relation:
        "같은 방향. 동작하는 HTML 위에 필요한 곳에만 코드를 얹는 구조가 그대로 대응됩니다.",
    },
    {
      slug: "ssr",
      relation:
        "조합. 서버가 그린 HTML 이 그 자체로 동작할 때 이 태도가 완성됩니다.",
    },
    {
      slug: "csr-spa",
      relation:
        "대비. 모든 것을 JavaScript 가 만드는 구조가 이 태도의 반대편입니다.",
    },
    {
      slug: "offline-first",
      relation:
        "확장. '환경이 허락하는 만큼'에 네트워크 상태까지 넣은 형태입니다.",
    },
    {
      slug: "static-rendering",
      relation:
        "조합. 미리 만든 HTML 이 그 자체로 동작하면 기준선이 됩니다.",
    },
  ],

  takeaways: [
    "쌓는 순서를 뒤집습니다. 브라우저가 이미 할 줄 아는 것으로 기능을 세우고, 그 위에 경험을 얹습니다.",
    "실패 경로는 '사용자가 끄는 것'만이 아닙니다. 차단·캐시 불일치·네트워크 중단·오류·지연이 전부 같은 결과를 냅니다.",
    "서버 렌더링을 쓴다고 저절로 되지 않습니다. 기준선은 보이는 것이 아니라 동작하는 것입니다.",
    "가로채기는 대신하겠다는 약속입니다. 주소·뒤로 가기·새로고침을 재현하지 않으면 향상이 아니라 퇴보입니다.",
    "기준선은 점검하지 않으면 조용히 망가집니다. 스크립트를 막고 끝까지 해 보는 일이 절차에 있어야 합니다.",
  ],

  quiz: [
    {
      question:
        "서버 렌더링으로 주문 목록 HTML 을 내려보내고 있습니다. 필터 드롭다운은 JavaScript 가 change 를 듣고 목록을 갈아 끼웁니다. 이것은 점진적 향상일까요?",
      options: [
        "맞습니다 — 서버가 HTML 을 그리고 있으니까요",
        "아닙니다 — 목록은 보이지만 필터 기능 자체가 JavaScript 에만 있어서, 스크립트가 실패하면 드롭다운을 바꿔도 아무 일이 없습니다",
        "맞습니다 — 드롭다운이 표준 HTML 요소니까요",
        "판단할 수 없습니다",
      ],
      answerIndex: 1,
      explanation:
        "기준선은 '보이는 것'이 아니라 '동작하는 것'입니다. 서버 렌더링은 내용이 일찍 보이게 할 뿐이고, 기능이 남는지는 그 마크업이 form 이나 링크로 되어 있는지에 달려 있습니다. 이 경우 드롭다운을 GET form 안에 넣고 제출 버튼을 두면 기준선이 생기며, 그 뒤에 change 를 가로채면 그것이 향상이 됩니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "필터 form 의 제출을 가로채 목록만 갈아 끼우도록 바꿨더니, 뒤로 가기가 동작하지 않는다는 보고가 들어왔습니다. 무엇을 놓쳤을까요?",
      options: [
        "preventDefault 를 호출하지 않았습니다",
        "가로챈 뒤 주소를 갱신하고 popstate 에 반응하는 처리를 하지 않아, 브라우저가 공짜로 주던 기능을 없앤 상태입니다",
        "서버 응답이 느립니다",
        "form 의 method 가 잘못되었습니다",
      ],
      answerIndex: 1,
      explanation:
        "가로채기는 '내가 대신하겠다'는 약속입니다. 기준선에서는 평범한 페이지 이동이라 주소 공유·뒤로 가기·새로고침이 저절로 동작했는데, 가로채면 그 전부를 직접 재현해야 합니다. 하나라도 빠지면 더 나아진 것이 아니라 나빠진 것이고, 재현할 수 없다면 가로채지 않는 편이 낫습니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
    {
      question:
        "MDN 이 점진적 향상과 우아한 성능 저하에 대해 실제로 적고 있는 것은 무엇일까요?",
      options: [
        "둘은 같은 것의 다른 이름입니다",
        "점진적 향상은 가능한 한 많은 사용자에게 필수 내용과 기능의 기준선을 제공하는 철학이고, 우아한 성능 저하는 흔히 반대 방향으로 가는 것으로 여겨지지만 실제로는 두 접근 모두 유효하며 서로를 보완할 수 있습니다",
        "우아한 성능 저하는 더 이상 권장되지 않습니다",
        "점진적 향상은 JavaScript 를 쓰지 않는 것을 뜻합니다",
      ],
      answerIndex: 1,
      explanation:
        "MDN 은 점진적 향상을 가능한 한 많은 사용자에게 필수적인 내용과 기능의 기준선을 제공하면서 가장 현대적인 브라우저의 사용자에게만 최상의 경험을 전달하는 설계 철학으로 정의하고, 우아한 성능 저하가 관련은 있지만 흔히 반대 방향으로 가는 것으로 여겨진다고 적으면서, 실제로는 두 접근 모두 유효하고 종종 서로를 보완할 수 있다고 덧붙입니다. 점진적 향상은 JavaScript 를 쓰지 않는다는 뜻이 아니라, JavaScript 가 기능의 전제가 되지 않게 한다는 뜻입니다.",
      sectionAnchor: "why",
      sectionLabel: "왜 필요한가",
    },
  ],

  sources: [
    {
      title: "Progressive Enhancement (Glossary)",
      author: "MDN Web Docs (developer.mozilla.org)",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement",
      helpsWith:
        "이 페이지의 정의와 원칙 서술의 근거입니다. 점진적 향상을 가능한 한 많은 사용자에게 필수적인 내용과 기능의 기준선을 제공하면서, 필요한 코드를 모두 실행할 수 있는 가장 현대적인 브라우저의 사용자에게만 가능한 최상의 경험을 전달하는 설계 철학으로 정의합니다. 제한된 능력을 가진 오래된 브라우저와 기기의 사용자에게는 더 단순하지만 여전히 쓸 만한 경험을, 더 풍부한 능력을 가진 새 브라우저와 기기의 사용자에게는 더 매력적이고 완전한 기능의 경험을 제공하는 쪽으로 사용자 경험을 끌어올린다고 설명합니다. 더 현대적인 기능을 다룰 수 있는지 판단하는 데 기능 탐지가 일반적으로 쓰이고 빠진 기능을 JavaScript 로 채우는 데 폴리필이 자주 쓰인다는 점, 접근성에 특별한 주의를 기울여야 하며 가능한 경우 받아들일 만한 대안이 제공되어야 한다는 점도 적혀 있습니다. 우아한 성능 저하에 대해서는 관련이 있지만 같은 것은 아니며 흔히 반대 방향으로 가는 것으로 여겨진다고 하면서, 실제로는 두 접근 모두 유효하고 종종 서로를 보완할 수 있다고 덧붙입니다. 페이지에 표기된 최종 수정일은 2025년 7월 18일입니다.",
      checkedOn: "2026-12-09",
      kind: "공식 문서",
    },
    {
      title: "Graceful degradation (Glossary)",
      author: "MDN Web Docs (developer.mozilla.org)",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Graceful_degradation",
      helpsWith:
        "반대 방향의 접근과의 대비에 대한 근거입니다. 우아한 성능 저하를 최신 브라우저에서 동작하는 현대적인 웹사이트나 애플리케이션을 만들되, 오래된 브라우저에서는 그만큼 좋지는 않아도 여전히 필수적인 내용과 기능을 전달하는 경험으로 물러나는 설계 철학으로 정의합니다. 점진적 향상이 관련은 있지만 다르며 흔히 반대 방향으로 가는 것으로 여겨진다고 적고, 실제로는 두 접근 모두 유효하며 종종 서로를 보완할 수 있다고 밝힙니다. 폴리필로 빠진 기능을 채울 수 있지만 스타일과 레이아웃 같은 기능에 대해서는 CSS 종속이나 HTML 의 대체 동작을 이용해 가능한 경우 받아들일 만한 대안을 제공해야 한다고도 적습니다. 페이지에 표기된 최종 수정일은 2025년 7월 11일입니다.",
      checkedOn: "2026-12-09",
      kind: "공식 문서",
    },
    {
      title: "Rendering on the web",
      author: "Addy Osmani · Jason Miller (web.dev)",
      url: "https://web.dev/articles/rendering-on-the-web",
      helpsWith:
        "기준선이 늦게 동작하는 문제에 대한 근거입니다. 하이드레이션을 서버에서 그려진 HTML 에 애플리케이션 상태와 상호작용을 더하기 위해 클라이언트 측 스크립트를 실행하는 것으로 정의하고, 재하이드레이션이 FCP 를 개선하더라도 TBT 와 INP 에는 상당한 악영향을 줄 수 있다고 지적합니다. 화면이 보이는 시점과 실제로 동작하는 시점이 어긋난다는 이 페이지의 서술을 이 문서가 뒷받침합니다. 문서에 표기된 최초 게시일은 2019년 2월 6일, 마지막 갱신은 2026년 1월 5일입니다.",
      checkedOn: "2026-12-09",
      kind: "기술 문서",
    },
  ],
};
