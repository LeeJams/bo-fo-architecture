import type { Architecture } from "../types";

export const serverComponents: Architecture = {
  slug: "server-components",
  title: "서버 컴포넌트",
  englishTitle: "React Server Components",
  domain: "frontend",
  category: "rendering",
  difficulty: "advanced",
  concern: "code-structure",
  readingMinutes: 19,

  oneLiner:
    "React 서버 컴포넌트는 빌드 시점이나 요청 시점에 서버 환경에서 실행됩니다. 컴포넌트 구현을 브라우저로 보내지 않고 렌더링 결과를 전달할 수 있습니다.",
  solves:
    "화면을 그리기 위해 필요한 코드와 라이브러리가 전부 브라우저로 내려가, 정작 움직이지 않는 부분까지 묶음 크기와 하이드레이션 비용에 더해지는 상황을 해결합니다.",
  coreIdea:
    "주문 내역 조회는 서버 컴포넌트에서 처리하고 사용자 입력을 받는 필터는 클라이언트 컴포넌트로 만듭니다. ‘use client’는 모듈 의존 관계에 경계를 만듭니다. 클라이언트 컴포넌트도 첫 화면을 위해 서버에서 미리 렌더링될 수 있습니다.",
  classificationNote:
    "서버 렌더링과 자주 혼동되지만 다른 것을 다룹니다. 서버 렌더링은 '첫 HTML 을 어디서 만드는가'이고, 서버 컴포넌트는 '어떤 컴포넌트의 코드를 브라우저로 보낼 것인가'입니다. 서버 렌더링 없이도 성립하고, 반대도 성립합니다.",
  combinesWith: [
    {
      slug: "ssr",
      note: "조합. 함께 쓰이는 경우가 많지만 서로 다른 문제를 다룹니다.",
    },
    {
      slug: "streaming-ssr",
      note: "조합. 어디까지 기다릴지와 어디까지 내려보낼지를 함께 정합니다.",
    },
    {
      slug: "islands",
      note: "비교. 둘 다 '움직이는 부분만 보낸다'는 생각이지만 나누는 방법이 다릅니다.",
    },
  ],

  why: {
    scenario:
      "주문 상세 화면에 마크다운으로 쓰인 판매자 공지와 배송 안내가 들어갑니다. 마크다운 변환 라이브러리와 코드 강조 라이브러리를 합치면 압축 후 90KB 입니다. 그런데 이 영역은 한 번 그려지면 끝 — 클릭할 것도, 바뀔 것도 없습니다. 움직이지 않는 글자를 보여 주기 위해 모든 방문자가 90KB 를 내려받고, 해석하고, 실행하고 있습니다. 서버 렌더링을 켜도 이 90KB 는 그대로 내려갑니다 — 하이드레이션을 하려면 브라우저도 같은 코드를 갖고 있어야 하기 때문입니다.",
    badCode: {
      lang: "javascript",
      caption:
        "브라우저가 이 파일을 받습니다. import 한 라이브러리까지 전부 함께.",
      code: `import marked from 'marked';          // 압축 후 ~40KB
import sanitizeHtml from 'sanitize-html'; // 압축 후 ~50KB
import { useState, useEffect } from 'react';

export function SellerNotice({ orderId }) {
  const [notice, setNotice] = useState(null);

  // 데이터도 브라우저에서 가져옵니다.
  useEffect(() => {
    fetch(\`/api/orders/\${orderId}/notice\`)
      .then((r) => r.json())
      .then(setNotice);
  }, [orderId]);

  if (!notice) return <p>불러오는 중…</p>;

  return (
    <div dangerouslySetInnerHTML={{
      __html: sanitizeHtml(marked(notice.markdown))
    }} />
  );
}

// 이 컴포넌트가 하는 일:
//   마크다운을 HTML 로 바꿔서 보여 줍니다. 그게 전부입니다.
//   클릭할 것도, 바뀔 것도 없습니다.
//
// 브라우저가 치르는 비용:
//   90KB 다운로드 + 해석 + 실행
//   그리고 데이터를 위한 왕복 한 번 더
//
// 서버 렌더링을 켜도 이 90KB 는 그대로 내려갑니다.
// 하이드레이션을 하려면 브라우저도 같은 코드가 필요하니까요.`,
    },
    painPoints: [
      {
        title: "움직이지 않는 부분의 코드도 전부 내려갑니다",
        detail:
          "묶는 도구는 '이 컴포넌트가 상호작용하는가'를 모릅니다. import 를 따라 전부 묶고, 브라우저는 전부 받습니다.",
      },
      {
        title: "서버 렌더링으로는 줄지 않습니다",
        detail:
          "서버에서 HTML 을 만들어도 하이드레이션을 하려면 브라우저도 같은 코드를 가져야 합니다. 첫 화면은 빨라지지만 묶음 크기는 그대로입니다.",
      },
      {
        title: "데이터를 위해 왕복이 한 번 더 생깁니다",
        detail:
          "브라우저에서 그리려면 브라우저가 데이터를 가져와야 하고, 그러려면 그 용도의 API 를 따로 만들어야 합니다.",
      },
      {
        title: "경로 단위로밖에 고를 수 없습니다",
        detail:
          "화면 전체를 서버에서 그리거나 전체를 브라우저에서 그리거나 둘 중 하나였습니다. 한 화면 안에 섞여 있는 상황을 표현할 수단이 없었습니다.",
      },
    ],
    resolution:
      "react.dev 는 서버 컴포넌트를 번들링 전에, 클라이언트 앱이나 SSR 서버와 분리된 환경에서 미리 렌더링되는 새로운 종류의 컴포넌트라고 정의합니다. 번들링 전에 그려지므로 그 코드와 그것이 쓰는 라이브러리가 묶음에 들어가지 않습니다. 문서의 예제는 마크다운 라이브러리 import 옆에 '번들에 포함되지 않음'이라고 적고, 앱이 로드될 때 클라이언트는 원래의 컴포넌트도, 마크다운을 그리기 위한 무거운 라이브러리들도 보지 못한다고 설명합니다.",
  },

  components: [
    {
      name: "서버 컴포넌트",
      role:
        "브라우저로 내려가지 않는 컴포넌트입니다. 결과만 내려갑니다. 기본값인 경우가 많습니다.",
      notResponsibleFor: [
        "상호작용 — react.dev 는 이들이 브라우저로 보내지지 않으므로 useState 같은 대화형 API 를 쓸 수 없다고 적습니다",
      ],
      connects:
        "데이터 계층을 직접 읽고, 클라이언트 컴포넌트에 데이터와 JSX 를 props 로 넘깁니다.",
      inOms:
        "판매자 공지를 마크다운에서 변환해 그립니다. 변환 라이브러리는 서버에만 있습니다.",
    },
    {
      name: "클라이언트 컴포넌트",
      role:
        "브라우저로 내려가는 컴포넌트입니다. 상태와 이벤트를 쓸 수 있고, 하이드레이션 대상입니다.",
      notResponsibleFor: [
        "데이터베이스를 직접 읽는 일",
      ],
      connects:
        "'use client' 지시어로 시작합니다. 여기서부터 아래로 import 되는 모든 것이 묶음에 들어갑니다.",
      inOms:
        "'상태 변경' 버튼과 수량 입력처럼 실제로 움직이는 것들입니다.",
    },
    {
      name: "경계 ('use client')",
      role:
        "브라우저로 내려가는 영역의 시작점을 표시합니다. 트리 안의 선입니다.",
      notResponsibleFor: [
        "부모가 전달한 JSX의 실행 위치를 바꾸는 일",
      ],
      connects:
        "이 지시어가 붙은 파일과 그것이 import 하는 모든 것이 클라이언트 쪽이 됩니다.",
      inOms:
        "ConfirmButton.tsx 맨 위에 붙습니다. 그 아래 import 된 유틸까지 함께 내려갑니다.",
    },
    {
      name: "경계를 넘는 props",
      role:
        "서버 컴포넌트가 클라이언트 컴포넌트에 넘기는 값입니다. react.dev 는 데이터와 JSX 를 props 로 넘길 수 있다고 적습니다.",
      notResponsibleFor: [],
      connects:
        "브라우저에서 클라이언트 컴포넌트는 서버 컴포넌트의 출력을 props 로 받습니다.",
      inOms:
        "서버에서 변환한 공지 HTML 을 children 으로 넘겨, 접었다 펴는 클라이언트 컴포넌트가 감쌉니다.",
    },
    {
      name: "서버 함수 ('use server')",
      role:
        "브라우저에서 부를 수 있는 서버 쪽 동작입니다. 서버 컴포넌트와는 다른 것입니다.",
      notResponsibleFor: [
        "컴포넌트를 서버용으로 만드는 일 — 그런 지시어는 없습니다",
      ],
      connects:
        "클라이언트 컴포넌트가 import 해서 부릅니다.",
      inOms:
        "주문 상태를 바꾸는 동작을 버튼이 부릅니다.",
    },
  ],

  diagram: {
    runtimeHeading: "서버는 렌더링 결과를 보내고 브라우저는 동작을 붙입니다.",
    dependencyHeading: "‘use client’ 파일이 가져오는 모듈까지 클라이언트 코드에 포함됩니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "branch",
        id: "tree",
        label: "컴포넌트 트리",
        sublabel: "한 화면 안에 섞여 있음",
        kind: "domain",
        col: 0,
        row: 0,
        detail:
          "경로 단위가 아니라 트리 안에서 선을 긋습니다. Next.js 문서도 정적인 것과 동적인 것의 경계가 경로가 아니라 컴포넌트 단위에 있다고 적습니다.",
      },
      {
        icon: "server",
        id: "server-side",
        label: "서버 컴포넌트",
        sublabel: "번들링 전에 그려짐",
        kind: "core",
        col: 1,
        row: 0,
        colSpan: 2,
        detail:
          "react.dev 는 이들이 번들링 전에, 클라이언트 앱이나 SSR 서버와 분리된 환경에서 그려진다고 정의합니다.",
      },
      {
        icon: "db",
        id: "data",
        label: "데이터 계층",
        sublabel: "DB · 파일 시스템",
        kind: "store",
        col: 0,
        row: 1,
        detail:
          "react.dev 는 서버 컴포넌트가 API 를 만들지 않고도 데이터 계층에 접근하게 해 준다고 적습니다. 왕복 하나와 API 하나가 사라집니다.",
      },
      {
        icon: "package",
        id: "heavy",
        label: "무거운 라이브러리",
        shortLabel: "외부 모듈",
        sublabel: "묶음에 들어가지 않음",
        kind: "store",
        col: 1,
        row: 1,
        detail:
          "변환·강조·날짜 처리처럼 결과만 필요한 라이브러리가 서버에 남습니다. react.dev 의 예제는 그 import 옆에 '번들에 포함되지 않음'이라고 적습니다.",
      },
      {
        icon: "contract",
        id: "boundary",
        label: "경계 'use client'",
        shortLabel: "클라이언트 경계",
        sublabel: "여기서부터 아래가 브라우저로",
        kind: "inbound",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "이 파일에서 직접 또는 간접적으로 가져오는 모듈이 클라이언트 코드에 포함됩니다. 서버에서 만든 JSX를 children으로 전달할 수도 있습니다.",
      },
      {
        icon: "file",
        id: "output",
        label: "그려진 결과",
        sublabel: "코드가 아니라 출력",
        kind: "outbound",
        col: 0,
        row: 2,
        colSpan: 2,
        detail:
          "react.dev 는 페이지가 로드될 때 브라우저가 원래의 컴포넌트들을 보지 못하며 그려진 출력만 전송된다고 적습니다.",
      },
      {
        icon: "client",
        id: "client-side",
        label: "클라이언트 컴포넌트",
        sublabel: "상태 · 이벤트 · 하이드레이션",
        kind: "core",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "실제로 움직이는 것만 여기 있습니다. 묶음 크기와 하이드레이션 비용이 이 영역의 크기에 비례합니다.",
      },
      {
        shortLabel: "서버와 브라우저의 경계 설계",
        icon: "bad",
        id: "cost",
        label: "대가",
        sublabel: "두 환경의 규칙이 다름 · 경계 설계 필요 · 도구 의존",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "같은 JSX 로 보이지만 쓸 수 있는 것이 다릅니다. 어디서 실행되는지 모른 채 코드를 읽으면 혼란스럽고, 번들러와 프레임워크의 지원이 전제됩니다.",
      },
      {
        icon: "server",
        id: "action",
        label: "서버 함수",
        sublabel: "사용자 동작 처리",
        kind: "core",
        col: 3,
        row: 0,
        detail: "클라이언트에서 서버 함수를 호출하면 인자가 서버로 전송됩니다. 서버가 사용자 권한과 입력값을 검사한 뒤 작업을 수행합니다.",
      },
    ],
    runtimeEdges: [
      { from: "client-side", to: "action", kind: "runtime", label: "서버 함수 호출" },
      { from: "tree", to: "server-side", kind: "runtime", label: "선 위쪽" },
      { from: "data", to: "server-side", kind: "data", label: "직접 읽기" },
      { from: "heavy", to: "server-side", kind: "dependency", label: "서버에만" },
      { from: "server-side", to: "output", kind: "data", label: "출력만" },
      { from: "server-side", to: "boundary", kind: "data", label: "props · JSX" },
      { from: "boundary", to: "client-side", kind: "runtime", label: "묶음에 포함" },
      { from: "output", to: "client-side", kind: "data", label: "props 로 받음" },
    ],
    dependencyEdges: [
      { from: "server-side", to: "heavy", kind: "dependency" },
      { from: "client-side", to: "boundary", kind: "dependency" },
    ],
    runtimeNote:
      "서버 컴포넌트는 렌더링 결과를 클라이언트 컴포넌트에 props로 건넵니다. 브라우저로 전달되는 것은 결과와 필요한 클라이언트 코드입니다. 사용자가 저장 버튼을 누르면 브라우저에서 별도의 서버 함수를 호출할 수 있습니다.",
    dependencyNote:
      "‘use client’는 모듈의 import 관계를 따라 경계를 만듭니다. 클라이언트 파일에서 주문 표를 가져오면 표의 코드도 클라이언트 쪽에 포함됩니다. 반대로 서버가 렌더링한 표를 children으로 전달하면 표의 구현은 서버에 남을 수 있습니다.",
    groups: [
      {
        shortLabel: "서버 전용",
        label: "브라우저로 내려가지 않음",
        fromCol: 0,
        toCol: 1,
        fromRow: 1,
        toRow: 1,
        tone: "core",
      },
      {
        shortLabel: "브라우저 전달",
        label: "브라우저로 내려감",
        fromCol: 2,
        toCol: 3,
        fromRow: 1,
        toRow: 2,
        tone: "inbound",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄에 컴포넌트 트리와 서버 컴포넌트, 서버 함수가 있습니다. 브라우저에서 서버 함수로 향하는 선은 사용자 입력을 전달합니다. 둘째 줄 왼쪽은 '브라우저로 내려가지 않음'으로 데이터 계층과 무거운 라이브러리가, 오른쪽은 '브라우저로 내려감'으로 use client 경계가 있습니다. 셋째 줄은 그려진 결과와 클라이언트 컴포넌트입니다. 맨 아랫줄은 두 환경의 규칙 차이·경계 설계 필요·도구 의존이라는 대가이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "서버에서 먼저 렌더링",
      trace: [["tree", "server-side"]],
      id: "render-server",
      title: "서버 컴포넌트가 먼저 그려집니다",
      actor: "서버 (또는 빌드)",
      what: "번들링 전에, 클라이언트 앱과 분리된 환경에서 실행됩니다. react.dev 는 이것이 CI 서버에서 빌드 시점에 한 번 돌 수도, 웹 서버에서 요청마다 돌 수도 있다고 적습니다.",
      data: "컴포넌트 → 출력.",
      codeLocation: "app/orders/[id]/page.tsx",
      failure:
        "이 환경에는 브라우저 API 가 없습니다. window 나 localStorage 를 쓰면 여기서 터지고, 오류 메시지만으로는 왜 터졌는지 바로 와닿지 않는 경우가 많습니다.",
      highlight: "server-side",
    },
    {
      action: "데이터 계층에서 직접 읽기",
      trace: [["data", "server-side"]],
      id: "fetch-direct",
      title: "데이터를 직접 읽습니다",
      actor: "서버 컴포넌트",
      what: "react.dev 는 이 방식이 API 를 만들지 않고도 데이터 계층에 접근하게 해 준다고 적습니다.",
      data: "데이터베이스 조회 결과.",
      codeLocation: "컴포넌트 본문의 await",
      failure:
        "권한 검사를 빠뜨리기 쉬워집니다. 예전에는 API 한 곳에서 걸렀지만, 이제 각 컴포넌트가 직접 읽으므로 검사가 흩어집니다.",
      highlight: "data",
    },
    {
      action: "클라이언트 경계 만나기",
      trace: [["server-side", "boundary"]],
      id: "boundary",
      title: "경계에서 클라이언트 쪽으로 넘어갑니다",
      actor: "경계",
      what: "'use client' 가 붙은 파일부터가 브라우저로 내려갑니다. 그 파일이 import 하는 모든 것이 함께 갑니다.",
      data: "묶음에 포함될 모듈 집합.",
      codeLocation: "components/client/*.tsx",
      failure:
        "공통 레이아웃이 직접 가져오는 의존 코드가 많으면 해당 파일에 ‘use client’를 추가했을 때 브라우저 번들이 크게 늘 수 있습니다.",
      highlight: "boundary",
    },
    {
      action: "JSX와 데이터를 props로 전달",
      trace: [["server-side", "output"], ["output", "client-side"]],
      id: "props",
      title: "데이터와 JSX 가 props 로 건너갑니다",
      actor: "서버 → 클라이언트",
      what: "react.dev 는 서버 컴포넌트가 데이터와 JSX 를 props 로 클라이언트 컴포넌트에 넘길 수 있다고 적습니다.",
      data: "값과 이미 그려진 조각.",
      codeLocation: "경계 컴포넌트의 props",
      failure:
        "함수나 클래스 인스턴스처럼 그대로 옮길 수 없는 값은 넘길 수 없습니다. 콜백을 props 로 넘기던 습관이 여기서 막힙니다.",
      highlight: "output",
    },
    {
      action: "브라우저에서 동작 연결",
      trace: [["boundary", "client-side"]],
      id: "hydrate",
      title: "클라이언트 쪽만 하이드레이션됩니다",
      actor: "브라우저",
      what: "내려온 코드만 실행되어 동작이 붙습니다. 서버 컴포넌트는 대상이 아닙니다.",
      data: "묶음 + props.",
      codeLocation: "브라우저의 리액트",
      failure:
        "경계가 넓으면 하이드레이션 비용도 그만큼 큽니다. 묶음 크기와 이 비용은 사실상 같은 숫자를 봅니다.",
      highlight: "client-side",
    },
    {
      action: "사용자 입력으로 서버 함수 호출",
      trace: [["client-side", "action"]],
      id: "action",
      title: "동작이 필요하면 서버 함수를 부릅니다",
      actor: "클라이언트 컴포넌트",
      what: "브라우저에서 서버 쪽 동작을 부릅니다. 'use server' 는 이 용도이며, 컴포넌트를 서버용으로 만드는 지시어가 아닙니다.",
      data: "인자 → 서버에서 실행 → 결과.",
      codeLocation: "app/actions.ts",
      failure:
        "이 함수는 네트워크로 노출되는 입구입니다. 인자를 믿고 쓰면 그대로 취약점이 되며, 평범한 함수처럼 보여서 더 놓치기 쉽습니다.",
      highlight: "client-side",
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
        note: "서버 컴포넌트. 데이터를 직접 읽습니다.",
      },
      {
        path: "actions.ts",
        depth: 1,
        kind: "file",
        note: "'use server'. 네트워크 입구입니다.",
      },
      { path: "src/components", depth: 0, kind: "dir" },
      {
        path: "server/SellerNotice.tsx",
        depth: 1,
        kind: "file",
        note: "무거운 라이브러리가 여기 머뭅니다.",
      },
      {
        path: "client/ConfirmButton.tsx",
        depth: 1,
        kind: "file",
        note: "'use client'. 여기부터 묶음에 들어갑니다.",
      },
      {
        path: "client/Collapsible.tsx",
        depth: 1,
        kind: "file",
        note: "children 으로 서버 출력을 받습니다.",
      },
      {
        path: "src/lib/server-only.ts",
        depth: 0,
        kind: "file",
        note: "실수로 내려가면 빌드가 막히도록.",
      },
    ],
    rationale: [
      {
        title: "server/ 와 client/ 를 폴더로 가른 이유",
        detail:
          "'use client' 는 파일 맨 위 한 줄이라 눈에 잘 띄지 않는데, 그 한 줄이 묶음 크기를 좌우합니다. 폴더가 갈려 있으면 import 경로만 봐도 어느 쪽인지 알 수 있고, 'client/ 안의 파일이 늘고 있다'는 사실 자체가 경고가 됩니다.",
      },
      {
        title: "서버 전용 모듈을 따로 표시한 이유",
        detail:
          "데이터베이스 접근 코드나 비밀 키가 클라이언트 컴포넌트에 import 되면 그대로 브라우저 묶음에 들어갑니다. 그 모듈을 서버 전용으로 표시해 두면 그런 import 가 빌드 단계에서 오류로 드러나, 사고가 아니라 실패가 됩니다.",
      },
      {
        title: "감싸는 클라이언트 컴포넌트를 따로 둔 이유",
        detail:
          "접기·탭처럼 동작만 필요한 껍데기는 내용까지 클라이언트로 끌고 가기 쉽습니다. children 으로 서버 출력을 받는 전용 컴포넌트를 두면, 동작은 브라우저에서 하고 내용은 서버에 남길 수 있습니다. 경계를 잎 쪽으로 내리는 가장 실용적인 방법입니다.",
      },
    ],
    alternatives:
      "폴더 대신 파일 이름 규칙으로 구분하거나, 지시어만 보고 관리하는 구성도 있습니다. 어느 쪽이든 핵심은 '이 파일이 브라우저로 내려가는가'를 읽는 사람이 즉시 알 수 있어야 한다는 것입니다. 구분이 보이지 않으면 경계가 조금씩 위로 올라가고, 어느 순간 거의 전부가 클라이언트 쪽이 되어 있습니다.",
    caveat:
      "폴더 이름은 아무것도 강제하지 않습니다. server/ 안의 파일을 클라이언트 컴포넌트가 import 하면 그 코드는 브라우저로 내려가고, 폴더 이름은 거짓말이 됩니다. 프레임워크가 제공하는 서버 전용 표시나 린트 규칙을 함께 써야 실제로 지켜집니다.",
  },

  code: {
    intro:
      "주문 상세 화면을 경계로 나눕니다. 첫 번째 탭은 서버 컴포넌트가 무엇을 하는지와 무거운 라이브러리가 어떻게 묶음에서 빠지는지를, 두 번째 탭은 경계를 잎 쪽으로 내리는 방법과 서버 함수를 다룹니다. 두 탭 모두 같은 프레임워크 위에서 돌아가는 같은 화면의 다른 부분입니다.",
    howToRun:
      "Next.js 프로젝트에서 동작합니다. 효과를 직접 보려면 빌드한 뒤 출력되는 묶음 크기를 경계를 옮기기 전후로 비교해 보는 것이 가장 확실합니다. 'use client' 를 공통 레이아웃에 붙여 보면 숫자가 어떻게 달라지는지 바로 드러납니다.",
    tracks: [
      {
        id: "server",
        label: "선 위쪽 — 내려가지 않는 코드",
        stack: "Next.js 16 App Router · React 19 · TypeScript",
        files: [
          {
            path: "app/orders/[id]/page.tsx",
            lang: "tsx",
            highlightLines: [6, 7, 8, 25, 36],
            highlightNote:
              "import 한 무거운 라이브러리가 브라우저로 가지 않는다는 점과, API 없이 데이터를 직접 읽는다는 점입니다. 이 두 가지가 이 방식이 주는 것의 전부입니다.",
            code: `// 이 파일에는 'use client' 가 없습니다.
// 그래서 서버 컴포넌트이고, 이 코드도
// 아래 import 한 라이브러리도 브라우저로 내려가지 않습니다.
// react.dev 의 예제는 이런 import 옆에
// "번들에 포함되지 않음"이라고 적어 둡니다.
import marked from "marked";            // 브라우저로 가지 않음
import sanitizeHtml from "sanitize-html"; // 브라우저로 가지 않음
import { db } from "@/lib/server-only";   // 브라우저로 가지 않음

import { ConfirmButton } from "@/components/client/ConfirmButton";
import { Collapsible } from "@/components/client/Collapsible";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // API 를 만들지 않고 데이터 계층을 직접 읽습니다.
  // 브라우저가 따로 왕복할 필요가 없어집니다.
  // 대신 권한 검사가 여기에도 필요합니다 —
  // 예전에는 API 한 곳에서 걸렀지만,
  // 이제는 읽는 자리마다 책임이 생깁니다.
  const order = await db.orders.get(id);

  return (
    <main>
      <h1>주문 {order.id}</h1>
      <p>{order.total.toLocaleString()}원 · {order.status}</p>

      {/* 동작은 클라이언트에, 내용은 서버에 */}
      <Collapsible title="판매자 공지">
        <div
          dangerouslySetInnerHTML={{
            __html: sanitizeHtml(marked(order.noticeMarkdown)),
          }}
        />
      </Collapsible>

      <ConfirmButton orderId={order.id} />
    </main>
  );
}`,
            does:
              "주문을 직접 조회하고, 공지 마크다운을 서버에서 HTML 로 바꿔 그립니다.",
            connects:
              "데이터 계층과 변환 라이브러리를 직접 씁니다. 동작이 필요한 두 조각만 클라이언트 컴포넌트로 가져옵니다.",
            principle:
              "react.dev 는 이 컴포넌트들이 번들링 전에 그려지며, 페이지가 로드될 때 브라우저는 원래 컴포넌트를 보지 못하고 그려진 출력만 받는다고 적습니다.",
            production:
              "권한 검사가 빠져 있습니다. 데이터 계층을 각 컴포넌트가 직접 읽게 되면서 '누가 이 주문을 볼 수 있는가'를 확인하는 자리가 흩어지므로, 조회 함수 자체에 검사를 넣어 두는 편이 안전합니다. 또 dangerouslySetInnerHTML 은 변환 결과를 거른 뒤에도 신중하게 다뤄야 합니다.",
          },
          {
            path: "components/client/Collapsible.tsx",
            lang: "tsx",
            highlightLines: [1, 15, 18, 20, 31],
            highlightNote:
              "경계를 잎 쪽으로 내리는 방법입니다. children 으로 받으면 동작만 브라우저로 가고 내용은 서버에 남습니다.",
            code: `"use client";
// 여기서부터 아래로 import 되는 모든 것이 묶음에 들어갑니다.
//
// 이 컴포넌트가 children 을 "받기만" 한다는 점이 중요합니다.
// 안쪽 내용을 여기서 만들었다면 마크다운 라이브러리도
// 함께 내려왔을 것입니다. 받기만 하면 동작(접고 펴기)만
// 브라우저로 가고, 내용은 서버에서 그려진 출력으로 옵니다.
// react.dev 도 서버 컴포넌트가 데이터와 JSX 를
// props 로 넘길 수 있다고 적습니다.

import { useState, type ReactNode } from "react";

export function Collapsible({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {title} {open ? "접기" : "펼치기"}
      </button>
      {open ? <div>{children}</div> : null}
    </section>
  );
}`,
            does:
              "제목 버튼으로 내용을 접었다 폅니다. 내용 자체는 만들지 않고 받기만 합니다.",
            connects:
              "서버 컴포넌트가 children 으로 이미 그려진 조각을 넘겨 줍니다.",
            principle:
              "경계를 잎 쪽으로 내립니다. 동작이 필요한 껍데기만 내려보내고 내용은 서버에 남기는 것이 묶음을 줄이는 실질적인 방법입니다.",
            production:
              "접힌 내용을 DOM 에서 아예 빼면 브라우저 안에서 찾기가 동작하지 않습니다. 접근성 면에서도 숨김 처리와 제거 중 어느 쪽이 맞는지는 내용에 따라 다르므로, 중요한 정보라면 숨기는 쪽을 택해야 합니다.",
          },
        ],
      },
      {
        id: "client",
        label: "선 아래쪽 — 내려가는 코드",
        stack: "Next.js 16 App Router · React 19 · TypeScript",
        files: [
          {
            path: "components/client/ConfirmButton.tsx",
            lang: "tsx",
            highlightLines: [1, 9, 21, 25],
            highlightNote:
              "'use server' 를 import 해서 부르는 부분입니다. 이 지시어가 컴포넌트를 서버용으로 만드는 것이 아니라는 점이 여기서 분명해집니다.",
            code: `"use client";
// 이 컴포넌트는 브라우저로 내려갑니다.
// 상태와 이벤트를 쓰려면 그래야 합니다 —
// react.dev 는 서버 컴포넌트가 브라우저로 보내지지 않으므로
// useState 같은 대화형 API 를 쓸 수 없다고 적고,
// 상호작용은 'use client' 로 합성하라고 안내합니다.

import { useState, useTransition } from "react";
import { confirmOrder } from "@/app/actions";

export function ConfirmButton({ orderId }: { orderId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            // 서버 함수를 부릅니다.
            // 평범한 함수 호출처럼 보이지만
            // 실제로는 네트워크 요청입니다.
            const result = await confirmOrder(orderId);
            setMessage(result.message);
          })
        }
      >
        {pending ? "처리 중…" : "주문 확정"}
      </button>
      {message ? <p aria-live="polite">{message}</p> : null}
    </>
  );
}`,
            does:
              "버튼을 그리고, 눌리면 서버 함수를 불러 결과 메시지를 보여 줍니다.",
            connects:
              "서버 함수를 import 합니다. 호출은 평범해 보이지만 네트워크를 건너갑니다.",
            principle:
              "상호작용이 필요한 조각만 브라우저로 내려갑니다. 그 범위가 곧 묶음 크기이고 하이드레이션 비용입니다.",
            production:
              "실패했을 때의 처리와 중복 클릭 방지가 더 필요합니다. 또 aria-live 영역에 같은 메시지를 반복해 넣으면 읽히지 않을 수 있어, 실제로는 비웠다가 다시 넣는 처리를 씁니다.",
          },
          {
            path: "app/actions.ts",
            lang: "typescript",
            highlightLines: [1, 16, 17, 18, 21, 22, 24, 25, 26],
            highlightNote:
              "서버 함수가 네트워크 입구라는 점과, 그래서 인자를 믿으면 안 된다는 점입니다. 평범한 함수처럼 보이기 때문에 가장 놓치기 쉬운 자리입니다.",
            code: `"use server";
// 이 지시어는 "서버 함수"를 위한 것입니다.
// react.dev 는 서버 컴포넌트가 'use server' 로 표시된다는 것이
// 흔한 오해이며 서버 컴포넌트를 위한 지시어는 없다고
// 명시적으로 적습니다. 컴포넌트는 기본이 서버이고,
// 'use client' 로 클라이언트가 됩니다.
// 두 지시어는 방향이 반대입니다.

import { db } from "@/lib/server-only";
import { getSession } from "@/lib/auth";

// 이 함수는 네트워크로 노출되는 입구입니다.
// 브라우저에서 부를 수 있다는 것은
// 누구든 부를 수 있다는 뜻이기도 합니다.
export async function confirmOrder(orderId: string) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "로그인이 필요합니다." };
  }

  if (typeof orderId !== "string" || !orderId.trim()) {
    return { ok: false, message: "주문 번호를 확인해 주세요." };
  }
  const order = await db.orders.get(orderId);
  if (!order || order.sellerId !== session.sellerId) {
    return { ok: false, message: "권한이 없습니다." };
  }

  await db.orders.confirm(orderId);
  return { ok: true, message: "주문을 확정했습니다." };
}`,
            does:
              "세션과 소유권을 확인한 뒤 주문을 확정하고, 결과를 돌려줍니다.",
            connects:
              "클라이언트 컴포넌트가 import 해서 부릅니다. 데이터 계층은 서버 전용 모듈을 통해 접근합니다.",
            principle:
              "서버 함수는 API 엔드포인트와 같은 수준의 입구입니다. 평범한 함수처럼 보이는 것이 편리함이자 위험입니다.",
            production:
              "인자 검증이 더 필요합니다 — orderId 가 문자열이라는 것 외에는 아무것도 보장되지 않습니다. 또 같은 요청이 연달아 들어올 때의 처리와, 실패를 구분해 알리는 방식도 정해야 합니다. 여기서는 권한 없음과 로그인 필요를 메시지로만 구분했는데, 실제로는 호출 쪽이 분기할 수 있는 형태가 낫습니다.",
          },
        ],
      },
    ],
    omitted: [
      "경계를 넘길 수 있는 값의 제약과 우회",
      "서버 컴포넌트에서의 캐시와 재검증",
      "클라이언트 컴포넌트 안에서 서버 출력을 받는 다른 패턴들",
      "빌드 시점 실행과 요청 시점 실행의 구분",
      "번들 크기를 실제로 측정하는 방법",
    ],
  },

  changes: [
    {
      id: "heavy-lib",
      label: "문법 강조",
      trigger: "공지에 코드 블록 문법 강조를 추가해 달라는 요청이 왔습니다.",
      before:
        "주문 상세의 판매자 공지는 서버에서 HTML로 변환합니다. 지금은 코드 블록에 별도 강조가 없습니다.",
      impactPoint:
        "서버에서 코드를 강조한 뒤 결과만 보냅니다. 강조 라이브러리를 클라이언트에서 가져올 필요가 없습니다.",
      touched: [
        { path: "app/orders/[id]/page.tsx", why: "예제의 공지 변환 부분을 서버 전용 컴포넌트로 분리합니다." },
        { path: "components/server/SellerNotice.tsx", why: "코드 블록을 서버에서 강조하고 출력할 HTML을 정리합니다." },
      ],
      untouched: [
        { path: "components/client/", why: "열기와 닫기를 담당하는 컴포넌트는 전달받은 내용을 그대로 표시합니다." },
      ],
      caveat:
        "서버 쪽 비용은 늘어납니다. 요청마다 그린다면 변환과 강조가 매번 돌고, 그만큼 응답이 늦어집니다. 브라우저의 비용을 서버로 옮긴 것이지 없앤 것이 아니므로, 결과를 캐시하거나 미리 만들어 두는 판단이 따라옵니다.",
      condition:
        "그 컴포넌트가 상호작용을 필요로 하지 않을 때 성립합니다. 강조된 코드에 복사 버튼을 달려면 그 버튼만 클라이언트로 내려야 합니다.",
      versus:
        "전부 브라우저에서 그렸다면 라이브러리 크기가 그대로 묶음에 더해졌을 것입니다.",
    },
    {
      id: "boundary-creep",
      label: "테마 전환",
      trigger:
        "테마 전환을 넣느라 공통 레이아웃에 'use client' 를 붙였습니다.",
      before:
        "경계가 잎 쪽에 있어서 대부분의 코드가 서버에 남아 있었습니다.",
      impactPoint:
        "레이아웃 모듈과 그 의존 코드가 클라이언트 쪽에 포함됩니다. 직접 가져오는 모듈이 많으면 번들이 커질 수 있습니다.",
      touched: [
        {
          path: "components/client/ThemeToggle.tsx",
          why: "토글만 분리해 경계를 다시 내립니다.",
        },
        { path: "app/layout.tsx", why: "지시어를 떼어 냅니다." },
      ],
      untouched: [
        { path: "app/orders/[id]/page.tsx", why: "경계를 되돌리면 그대로입니다." },
      ],
      caveat:
        "레이아웃에 중첩된 페이지가 전부 클라이언트 코드로 바뀌지는 않습니다. 레이아웃에서 직접 가져온 모듈과 서버가 children으로 넘겨준 내용을 구분해 번들 크기를 비교하세요.",
      condition:
        "경계를 잎 쪽으로 내릴 수 있을 때 되돌릴 수 있습니다. 상태를 트리 위쪽에서 공유해야 한다면 더 복잡해집니다.",
      versus:
        "경계가 경로 단위였다면 이런 미끄러짐 자체가 없지만, 대신 세밀하게 고를 수도 없었습니다.",
    },
    {
      id: "callback-prop",
      label: "콜백 전달",
      trigger:
        "서버 컴포넌트에서 클라이언트 컴포넌트로 onSelect 콜백을 넘기려 했더니 막힙니다.",
      before:
        "주문 목록을 그리는 서버 컴포넌트가 행의 클릭 동작까지 정의해 onSelect로 전달하려 합니다.",
      impactPoint:
        "일반 콜백은 이 경계를 통과할 수 없습니다. 서버는 주문 데이터를 전달하고 클라이언트에서 선택 동작을 정의합니다.",
      touched: [
        { path: "app/orders/page.tsx", why: "onSelect 전달을 제거하고 행을 그리는 데 필요한 데이터만 넘깁니다." },
        { path: "components/client/OrderRow.tsx", why: "클릭 처리와 선택 상태를 클라이언트에서 관리합니다." },
      ],
      untouched: [
        { path: "서버의 주문 조회 함수", why: "선택이 화면 안에서만 일어나므로 조회 계약을 유지합니다." },
      ],
      caveat:
        "서버에서 실제 변경이 필요하면 서버 함수를 호출할 수 있습니다. 일반적인 클릭 콜백을 그대로 넘기는 것과 달리 네트워크 요청이 발생합니다.",
      condition:
        "동작의 주체를 클라이언트 쪽으로 옮길 수 있을 때 해결됩니다.",
      versus:
        "전부 클라이언트 컴포넌트였다면 이 제약이 없습니다. 경계를 들이면서 새로 생기는 종류의 제약입니다.",
    },
  ],

  pros: [
    {
      claim: "움직이지 않는 부분의 코드를 보내지 않습니다",
      because:
        "번들링 전에 그려지므로 그 코드와 그것이 쓰는 라이브러리가 묶음에 들어가지 않습니다.",
      unless:
        "같은 라이브러리를 클라이언트 코드에서도 가져오면 브라우저 번들에 포함될 수 있습니다.",
    },
    {
      claim: "API 없이 데이터를 읽을 수 있습니다",
      because:
        "react.dev 는 이 방식이 API 를 만들지 않고도 데이터 계층에 접근하게 해 준다고 적습니다.",
      unless:
        "권한 검사가 흩어집니다. API 한 곳에서 걸렀던 것을 이제 읽는 자리마다 해야 합니다.",
    },
    {
      claim: "경계를 컴포넌트 단위로 고를 수 있습니다",
      because:
        "한 화면 안에서 섞어 쓸 수 있습니다. Next.js 문서도 경계가 경로가 아니라 컴포넌트 단위에 있다고 적습니다.",
      unless:
        "고를 수 있다는 것은 고르는 판단이 필요하다는 뜻이기도 합니다. 기본값으로 둘 수 있는 선택이 아닙니다.",
    },
    {
      claim: "빌드 시점에 돌릴 수도 있습니다",
      because:
        "react.dev 는 이들이 CI 서버에서 빌드 시점에 한 번 돌 수도, 웹 서버에서 요청마다 돌 수도 있다고 적습니다.",
      unless:
        "어느 쪽인지에 따라 동작이 달라집니다. 빌드 시점이면 그때의 값이 고정됩니다.",
    },
  ],

  cons: [
    {
      claim: "같은 문법인데 쓸 수 있는 것이 다릅니다",
      because:
        "서버 컴포넌트는 브라우저로 보내지지 않으므로 useState 같은 대화형 API 를 쓸 수 없고, 클라이언트 컴포넌트는 데이터베이스를 직접 읽을 수 없습니다.",
      unless:
        "폴더와 린트로 구분을 드러내면 나아집니다. 문법이 같다는 사실 자체는 바뀌지 않습니다.",
    },
    {
      claim: "경계가 조금씩 위로 올라갑니다",
      because:
        "공통 모듈에 지시어를 붙이면 그 모듈이 가져오는 의존성까지 브라우저 번들에 들어갈 수 있습니다.",
      unless:
        "묶음 크기를 지표로 두면 드러납니다. 보지 않으면 몇 달 동안 모를 수 있습니다.",
    },
    {
      claim: "넘길 수 없는 값이 있습니다",
      because:
        "함수나 클래스 인스턴스처럼 그대로 옮길 수 없는 것은 경계를 건너지 못합니다.",
      unless:
        "동작의 주체를 옮기거나 서버 함수로 바꾸면 됩니다. 기존 습관을 고쳐야 합니다.",
    },
    {
      claim: "도구에 의존합니다",
      because:
        "번들러와 프레임워크가 이 모델을 지원해야 성립합니다. 리액트만 가져다 쓸 수 있는 것이 아닙니다.",
      unless:
        "지원하는 프레임워크를 쓰면 됩니다. 다만 그만큼 그 프레임워크에 묶입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "화면 대부분이 읽기용이고 일부만 움직일 때",
        why:
          "읽기용 부분의 코드를 통째로 보내지 않을 수 있습니다. 비율이 클수록 이득도 큽니다.",
      },
      {
        case: "무거운 라이브러리가 결과만 필요할 때",
        why:
          "변환·강조·포맷처럼 출력만 쓰이는 라이브러리를 서버에 남길 수 있습니다.",
      },
      {
        case: "데이터 접근 계층이 서버에 있을 때",
        why:
          "API 한 겹을 만들지 않아도 됩니다. 왕복도 하나 줄어듭니다.",
      },
    ],
    overkillWhen: [
      {
        case: "화면 전체가 상호작용일 때",
        why:
          "거의 전부가 클라이언트 쪽이 됩니다. 경계만 늘고 얻는 것이 없습니다.",
      },
      {
        case: "서버가 없는 배포일 때",
        why:
          "빌드 시점에 돌리는 구성은 가능하지만, 요청마다 달라지는 데이터를 다루려면 결국 서버가 필요합니다.",
      },
      {
        case: "팀이 두 환경의 차이를 다룰 준비가 안 됐을 때",
        why:
          "같은 문법으로 다른 규칙을 쓰는 코드가 섞이면, 익숙해지기 전까지 혼란이 비용보다 큽니다.",
      },
    ],
    teamNeeds:
      "렌더링 결과와 모듈의 참조 관계를 구분해야 합니다. 클라이언트에 포함되는 코드와 서버에서 전달되는 데이터를 함께 검토하세요.",
    smallProjectCost:
      "화면이 몇 개이고 묶음이 작다면 얻을 것이 적습니다. 두 환경의 규칙 차이를 다루는 비용은 프로젝트 크기와 무관하게 발생하므로, 작은 프로젝트에서는 그 비용만 남습니다. 묶음 크기가 실제로 문제가 되거나, 무거운 라이브러리가 결과만 쓰이고 있을 때 가치가 생깁니다.",
  },

  misconceptions: [
    {
      claim: "서버 컴포넌트는 'use server' 로 표시한다.",
      verdict: "아니요",
      explanation:
        "react.dev 는 이것이 흔한 오해라고 명시적으로 적으면서, 서버 컴포넌트를 위한 지시어는 없고 'use server' 는 서버 함수를 위한 것이라고 밝힙니다. 컴포넌트는 기본이 서버이고, 'use client' 를 붙여야 클라이언트가 됩니다. 두 지시어는 짝이 아니라 방향이 반대입니다 — 하나는 '여기부터 브라우저로', 다른 하나는 '이 함수는 서버에서'입니다.",
    },
    {
      claim: "서버 컴포넌트는 서버 렌더링의 다른 이름이다.",
      verdict: "아니요",
      explanation:
        "서버 렌더링은 '첫 HTML 을 어디서 만드는가'이고, 서버 컴포넌트는 '어떤 컴포넌트의 코드를 브라우저로 보낼 것인가'입니다. react.dev 는 서버 컴포넌트가 클라이언트 앱이나 SSR 서버와 분리된 환경에서 그려진다고 적어 둘을 명확히 구분합니다. 서버 렌더링만 쓰면 코드는 여전히 전부 내려가고, 서버 컴포넌트는 빌드 시점에만 돌리는 구성도 가능합니다.",
    },
    {
      claim: "서버 컴포넌트를 쓰면 하이드레이션이 사라진다.",
      verdict: "아니요",
      explanation:
        "줄어드는 것이지 사라지는 것이 아닙니다. 클라이언트 컴포넌트는 여전히 내려가고 여전히 하이드레이션됩니다. 다만 그 대상이 '화면 전체'에서 '경계 아래'로 좁아집니다. 그래서 효과는 경계를 어디에 두느냐에 전적으로 달려 있고, 경계가 트리 위쪽에 있으면 이전과 거의 같아집니다.",
    },
    {
      claim: "클라이언트 컴포넌트 안에서는 서버 컴포넌트를 쓸 수 없다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "import 할 수는 없지만 받을 수는 있습니다. react.dev 는 서버 컴포넌트가 데이터와 JSX 를 props 로 클라이언트 컴포넌트에 넘길 수 있고, 브라우저에서 클라이언트 컴포넌트가 서버 컴포넌트의 출력을 props 로 보게 된다고 적습니다. children 으로 받는 방식이 경계를 잎 쪽으로 내리는 가장 실용적인 수단인 이유가 이것입니다.",
    },
    {
      claim: "서버 함수는 그냥 함수라 안전하다.",
      verdict: "아니요",
      explanation:
        "브라우저에서 부를 수 있다는 것은 네트워크로 노출된다는 뜻입니다. API 엔드포인트와 같은 수준의 입구이므로 인증·권한·인자 검증이 똑같이 필요합니다. 평범한 함수 호출처럼 보이기 때문에 오히려 놓치기 쉬우며, 호출하는 쪽의 코드만 보면 네트워크를 건너간다는 사실이 전혀 드러나지 않습니다.",
    },
  ],

  related: [
    {
      slug: "ssr",
      relation: "구분. 서로 다른 문제를 다루지만 함께 쓰이는 경우가 많습니다.",
    },
    {
      slug: "streaming-ssr",
      relation:
        "조합. 어디까지 기다릴지와 어디까지 내려보낼지를 함께 정합니다.",
    },
    {
      slug: "islands",
      relation:
        "비교. 둘 다 '움직이는 부분만 보낸다'는 생각이고, 나누는 방법이 다릅니다.",
    },
    {
      slug: "presentational-container",
      relation:
        "선행. 그리는 일과 가져오는 일을 나누는 발상이 경계 설계로 이어집니다.",
    },
    {
      slug: "server-state",
      relation:
        "대비. 서버의 데이터를 브라우저에서 다루던 문제를, 아예 브라우저로 보내지 않는 쪽으로 푼 것입니다.",
    },
  ],

  takeaways: [
    "서버 전용 코드와 그곳에서만 사용하는 라이브러리는 브라우저 번들에 포함되지 않습니다. 렌더링 결과와 전달한 데이터는 브라우저에 도착합니다.",
    "‘use server’는 서버 함수를 표시합니다. 서버 컴포넌트 자체를 선언하는 지시어는 없습니다.",
    "‘use client’는 해당 모듈과 그 의존 코드에 적용됩니다. 화면에서 자식으로 보인다는 이유만으로 클라이언트 코드가 되지는 않습니다.",
    "서버가 렌더링한 JSX를 클라이언트 컴포넌트에 children으로 넘기면 표시할 내용과 상호작용을 분리할 수 있습니다.",
    "데이터 접근이 각 컴포넌트로 흩어지므로 권한 검사도 흩어집니다. 조회 함수 자체에 넣어 두는 편이 안전합니다.",
  ],

  quiz: [
    {
      question:
        "테마 전환 버튼을 넣으려고 공통 레이아웃 파일 맨 위에 'use client' 를 붙였습니다. 무슨 일이 일어날까요?",
      options: [
        "레이아웃 파일만 브라우저로 내려갑니다",
        "레이아웃 모듈과 그 의존 코드가 클라이언트 번들에 포함됩니다. 서버에서 전달한 children은 별개입니다",
        "아무 변화가 없습니다 — 레이아웃은 특별 취급됩니다",
        "빌드가 실패합니다",
      ],
      answerIndex: 1,
      explanation:
        "판단 기준은 import 관계입니다. 레이아웃이 가져오는 모듈은 클라이언트 코드에 포함될 수 있지만 서버가 children으로 전달한 JSX는 그대로 유지할 수 있습니다. 테마 전환만 별도 클라이언트 컴포넌트로 분리해 번들 크기를 비교해 보세요.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "접었다 펴는 UI 안에 마크다운으로 쓰인 긴 공지를 넣으려 합니다. 마크다운 라이브러리를 브라우저로 보내지 않으려면 어떻게 해야 할까요?",
      options: [
        "접기 컴포넌트 안에서 마크다운을 변환합니다",
        "접기 컴포넌트는 children 만 받게 하고, 변환은 서버 컴포넌트에서 해 결과를 children 으로 넘깁니다",
        "마크다운 라이브러리를 더 작은 것으로 바꿉니다",
        "접기 기능을 포기하고 전부 서버 컴포넌트로 만듭니다",
      ],
      answerIndex: 1,
      explanation:
        "react.dev 는 서버 컴포넌트가 데이터와 JSX 를 props 로 클라이언트 컴포넌트에 넘길 수 있고, 브라우저에서 클라이언트 컴포넌트가 그 출력을 props 로 보게 된다고 적습니다. 접기 컴포넌트가 내용을 만들지 않고 받기만 하면, 동작(접고 펴기)만 내려가고 변환 라이브러리는 서버에 남습니다. 경계를 잎 쪽으로 내리는 가장 실용적인 방법입니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "react.dev 가 'use server' 에 대해 실제로 적고 있는 내용은 무엇일까요?",
      options: [
        "서버 컴포넌트는 'use server' 로 표시합니다",
        "서버 컴포넌트가 'use server' 로 표시된다는 것은 흔한 오해이며, 서버 컴포넌트를 위한 지시어는 없고 'use server' 는 서버 함수를 위한 것입니다",
        "'use server' 와 'use client' 는 항상 짝으로 써야 합니다",
        "'use server' 는 서버 렌더링을 켜는 설정입니다",
      ],
      answerIndex: 1,
      explanation:
        "문서는 이 오해를 별도의 주석으로 짚으며, 서버 컴포넌트를 위한 지시어는 없고 'use server' 는 서버 함수를 위해 쓰인다고 밝힙니다. 컴포넌트는 기본이 서버이고 'use client' 를 붙여야 클라이언트가 됩니다. 두 지시어는 짝이 아니라 서로 다른 것을 표시하며, 방향도 반대입니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
  ],

  sources: [
    {
      title: "use client",
      author: "React",
      url: "https://react.dev/reference/rsc/use-client",
      helpsWith: "클라이언트 경계가 렌더 트리와 모듈 의존 관계에서 어떻게 다르게 보이는지 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Server Components",
      author: "React 공식 문서 (react.dev)",
      url: "https://react.dev/reference/rsc/server-components",
      helpsWith: "React 서버 컴포넌트의 실행 위치, 클라이언트 코드와의 경계 및 데이터 전달을 설명합니다.",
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
