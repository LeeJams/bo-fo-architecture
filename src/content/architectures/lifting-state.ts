import type { Architecture } from "../types";

export const liftingState: Architecture = {
  slug: "lifting-state",
  title: "상태 끌어올리기와 지역 상태",
  englishTitle: "Lifting State Up",
  domain: "frontend",
  category: "state",
  difficulty: "intro",
  concern: "code-structure",
  readingMinutes: 17,

  oneLiner:
    "두 조각이 같은 값을 함께 봐야 하면 그 값을 양쪽에서 빼내 가장 가까운 공통 부모로 옮기고, 그렇지 않은 값은 쓰는 자리에 그대로 두는 방식입니다.",
  solves:
    "같은 값을 두 컴포넌트가 각자 들고 있어서 화면마다 다른 값이 보이고, 반대로 한 사람만 쓰는 값까지 맨 위에 모아 두어 글자 하나 칠 때마다 화면 전체가 다시 그려지는 상황을 해결합니다.",
  coreIdea:
    "상태마다 '이 값을 보고 무언가를 그리는 컴포넌트가 누구인가'를 묻고, 그들 전부를 덮는 가장 가까운 공통 부모에 둡니다. 더 위도 아니고 더 아래도 아닙니다.",
  classificationNote:
    "이것은 상태를 '어디에 둘지'에 대한 것이지, 상태를 '어떻게 바꿀지'에 대한 것이 아닙니다. 값을 바꾸는 규칙을 정하는 것은 Flux나 중앙 집중 스토어의 주제이고, 끌어올리기는 그 전에 늘 먼저 하는 판단입니다.",
  combinesWith: [
    {
      slug: "component-based",
      note: "전제입니다. 쪼개고 나면 바로 '이 값은 누가 가져야 하나'가 다음 질문이 됩니다.",
    },
    {
      slug: "central-store",
      note: "끌어올림이 너무 높이 올라가 트리 전체를 덮게 되면 그때 검토하는 다음 수단입니다.",
    },
    {
      slug: "server-state",
      note: "조합. 서버에서 온 값은 끌어올릴 대상이 아니라 캐시에 두는 편이 낫다는 구분을 더해 줍니다.",
    },
  ],

  why: {
    scenario:
      "주문 목록 화면에 상태 필터가 두 군데 있습니다 — 상단의 선택 상자와, 표 위의 '결제완료만 보기' 빠른 버튼입니다. 둘 다 같은 필터를 바꾸는데 각자 자기 상태를 들고 있어서, 버튼을 눌러도 상단 선택 상자는 여전히 '전체'를 가리킵니다. 반대로 검색어는 입력 중인 글자까지 맨 위 페이지 컴포넌트에 있어서, 한 글자 칠 때마다 주문 50줄이 전부 다시 그려집니다.",
    badCode: {
      lang: "javascript",
      caption:
        "같은 값이 두 곳에 있고(진실이 둘), 한 곳에서만 쓰는 값은 너무 위에 있습니다(범위가 넓음). 두 가지 실수가 한 화면에 함께 있습니다.",
      code: `function OrderListPage() {
  // 문제 2: 입력 중인 글자까지 여기 있습니다.
  // 한 글자 칠 때마다 아래 전체가 다시 그려집니다.
  const [draftKeyword, setDraftKeyword] = useState('');
  const [orders, setOrders] = useState([]);

  return (
    <div>
      <input
        value={draftKeyword}
        onChange={(e) => setDraftKeyword(e.target.value)}
      />
      <StatusSelect />
      <QuickPaidButton />
      <OrderTable orders={orders} />
    </div>
  );
}

function StatusSelect() {
  // 문제 1-A: 자기 상태를 따로 가집니다.
  const [status, setStatus] = useState('all');
  return (
    <select value={status} onChange={(e) => setStatus(e.target.value)}>
      <option value="all">전체</option>
      <option value="PAID">결제완료</option>
    </select>
  );
}

function QuickPaidButton() {
  // 문제 1-B: 같은 필터인데 또 다른 상태를 가집니다.
  // 이걸 눌러도 위의 선택 상자는 'all' 그대로입니다.
  const [status, setStatus] = useState('all');
  return <button onClick={() => setStatus('PAID')}>결제완료만 보기</button>;
}`,
    },
    painPoints: [
      {
        title: "같은 값이 두 곳에 있으면 화면이 서로 어긋납니다",
        detail:
          "빠른 버튼을 눌러 표는 바뀌었는데 선택 상자는 '전체'를 가리킵니다. 사용자는 지금 무엇으로 걸러진 목록을 보고 있는지 알 수 없습니다. 더 나쁜 것은 버그가 '가끔' 보인다는 점입니다 — 두 값이 우연히 같을 때는 멀쩡해 보입니다.",
      },
      {
        title: "맞추려고 동기화 코드를 넣으면 더 나빠집니다",
        detail:
          "'버튼을 누르면 선택 상자도 바꿔 준다'를 넣는 순간, 두 값을 계속 맞추는 코드가 생깁니다. 조건이 하나 늘 때마다 맞출 경로도 늘고, 결국 어느 쪽이 진짜인지 아무도 모르게 됩니다.",
      },
      {
        title: "너무 위에 둔 값은 화면 전체를 다시 그립니다",
        detail:
          "입력 중인 글자는 입력창 자신 말고는 아무도 보지 않습니다. 그런데 맨 위에 있으면 한 글자마다 그 아래 트리 전체가 다시 그려집니다. 쪼개는 것으로는 해결되지 않습니다 — 값의 위치가 원인이기 때문입니다.",
      },
      {
        title: "값이 어디 있는지 찾는 데 시간이 듭니다",
        detail:
          "'이 필터는 누가 들고 있지'를 답하려고 트리를 오르내리게 됩니다. 기준이 없으면 사람마다 다른 곳에 두고, 다음 사람은 다시 찾습니다.",
      },
    ],
    resolution:
      "React 공식 문서가 쓰는 표현으로 하면, 두 컴포넌트의 상태가 늘 함께 바뀌어야 할 때 그 상태를 양쪽에서 제거하고 가장 가까운 공통 부모로 옮긴 다음 props 로 내려보냅니다. 이것을 'lifting state up' 이라고 부릅니다. 반대로 입력 중인 글자처럼 한 곳만 보는 값은 그 자리에 그대로 둡니다. 기준은 '이 값을 보고 무언가를 그리는 컴포넌트가 누구인가' 하나입니다.",
  },

  components: [
    {
      name: "지역 상태 (Local state)",
      role:
        "한 컴포넌트만 보는 값입니다. 입력 중인 글자, 열림 여부, 마우스가 올라와 있는지 같은 것입니다.",
      notResponsibleFor: [
        "다른 컴포넌트가 보여 줘야 하는 값",
        "주소나 새로고침 뒤에도 남아야 하는 값",
      ],
      connects:
        "바깥과 연결되지 않습니다. 그래서 이 값이 바뀌어도 다시 그려지는 범위가 그 컴포넌트 안으로 좁혀집니다.",
      inOms:
        "검색창에 입력 중인 글자. 검색을 실행하기 전까지는 표가 알 필요가 없습니다.",
    },
    {
      name: "공통 부모 (Closest common parent)",
      role:
        "그 값을 보는 컴포넌트 전부를 덮는 가장 가까운 조상입니다. 끌어올린 상태가 사는 자리입니다.",
      notResponsibleFor: [
        "그 값을 보지 않는 자식들의 사정",
        "값의 표시 형식 — 그리는 일은 자식의 몫입니다",
      ],
      connects:
        "값을 props 로 내려보내고, 바꿔 달라는 신호를 받을 함수도 함께 내려보냅니다.",
      inOms:
        "상태 필터를 보는 것은 선택 상자·빠른 버튼·표 셋입니다. 셋을 덮는 가장 가까운 부모가 주문 목록 페이지입니다.",
    },
    {
      name: "controlled 컴포넌트",
      role:
        "중요한 정보가 자기 지역 상태가 아니라 props 로 정해지는 컴포넌트입니다. React 문서가 쓰는 표현입니다.",
      notResponsibleFor: [
        "값을 직접 바꾸는 일 — 바꿔 달라고 부탁만 합니다",
      ],
      connects:
        "value 와 onChange 를 쌍으로 받습니다. 부모가 화면을 완전히 통제할 수 있게 됩니다.",
      inOms:
        "끌어올린 뒤의 StatusSelect 입니다. 지금 무엇이 골라져 있는지를 스스로 기억하지 않습니다.",
    },
    {
      name: "uncontrolled 컴포넌트",
      role:
        "자기 지역 상태를 가지는 컴포넌트입니다. 역시 React 문서의 표현이고, 둘 중 하나가 항상 옳다고는 적혀 있지 않습니다.",
      notResponsibleFor: [
        "부모가 그 값을 알아야 하는 상황",
      ],
      connects:
        "바깥에서 넘길 것이 적어 쓰기 간편합니다. 대신 부모가 그 값을 알 수 없습니다.",
      inOms:
        "검색창. 입력 중인 글자는 자기가 들고, 검색을 누를 때만 결과를 콜백으로 냅니다.",
    },
    {
      name: "파생 값 (Derived value)",
      role:
        "다른 상태로부터 계산할 수 있는 값입니다. 상태로 두지 않고 그릴 때 계산합니다.",
      notResponsibleFor: [
        "따로 저장되는 일 — 저장하면 원본과 어긋날 수 있습니다",
      ],
      connects:
        "상태를 읽어 계산합니다. React 문서는 상태 구조의 원칙 중 하나로 중복된 상태를 피하라고 적습니다.",
      inOms:
        "'조건에 맞는 주문 수'는 상태가 아닙니다. 걸러진 배열의 길이로 매번 계산하면 어긋날 수가 없습니다.",
    },
  ],

  diagram: {
    runtimeHeading: "같은 필터를 쓰는 세 자식의 공통 부모가 값을 관리합니다.",
    dependencyHeading: "상태를 옮겨도 부모가 자식을 불러오는 방향은 같습니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "app",
        id: "page",
        label: "OrderListPage",
        shortLabel: "주문 목록",
        sublabel: "status · keyword(확정)",
        kind: "core",
        col: 1,
        row: 0,
        colSpan: 2,
        detail:
          "상태 필터를 보는 셋을 모두 덮는 가장 가까운 부모입니다. 끌어올린 값이 여기 삽니다. 더 위로 올리면 이 값을 보지 않는 화면들까지 다시 그려집니다.",
      },
      {
        icon: "filter",
        id: "select",
        label: "StatusSelect",
        shortLabel: "상태 선택",
        sublabel: "controlled",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "지금 무엇이 골라져 있는지 스스로 기억하지 않습니다. value 를 받아 그리고, 바뀌면 onChange 를 부릅니다.",
      },
      {
        icon: "focus",
        id: "quick",
        label: "QuickPaidButton",
        shortLabel: "결제 필터",
        sublabel: "controlled",
        kind: "inbound",
        col: 1,
        row: 1,
        detail:
          "같은 값을 바꾸는 두 번째 입구입니다. 자기 상태를 갖지 않으므로 선택 상자와 어긋날 수가 없습니다.",
      },
      {
        icon: "table",
        id: "table",
        label: "OrderTable",
        shortLabel: "주문 표",
        sublabel: "걸러진 목록",
        kind: "domain",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "필터 값을 보고 그립니다. 이 셋이 같은 값을 본다는 사실이 '공통 부모에 둔다'는 판단의 근거입니다.",
      },
      {
        icon: "search",
        id: "search",
        label: "SearchField",
        shortLabel: "검색 필드",
        sublabel: "uncontrolled",
        kind: "store",
        col: 0,
        row: 2,
        detail:
          "입력 중인 글자를 자기가 가집니다. 아무도 그 값을 보지 않으므로 올릴 이유가 없습니다. 올리면 한 글자마다 표가 다시 그려집니다.",
      },
      {
        icon: "edit",
        id: "draft",
        label: "draft (지역 상태)",
        shortLabel: "입력 초안",
        sublabel: "이 안에서만",
        kind: "store",
        col: 0,
        row: 3,
        detail:
          "다시 그려지는 범위가 SearchField 안쪽으로 좁혀집니다. 값의 위치가 곧 다시 그리는 범위입니다.",
      },
      {
        icon: "stat",
        id: "derived",
        label: "파생 값",
        sublabel: "조건에 맞는 주문 수",
        kind: "outbound",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "상태로 두지 않고 그릴 때 계산합니다. 따로 저장하면 원본이 바뀌었는데 이 값만 옛것으로 남는 일이 생깁니다.",
      },
      {
        icon: "branch",
        id: "too-high",
        label: "더 위로 올리면",
        shortLabel: "상위 이동",
        sublabel: "앱 전체가 다시 그려짐",
        kind: "external",
        col: 3,
        row: 0,
        detail:
          "필터를 앱 최상위나 전역 스토어에 두면, 이 값을 보지 않는 다른 화면들까지 영향권에 들어옵니다. '가장 가까운'이 기준인 이유입니다.",
      },
    ],
    runtimeEdges: [
      { from: "page", to: "select", kind: "data", label: "value" },
      { from: "page", to: "quick", kind: "data", label: "value" },
      { from: "page", to: "table", kind: "data", label: "걸러진 목록" },
      { from: "select", to: "page", kind: "runtime", label: "onChange" },
      { from: "quick", to: "page", kind: "runtime", label: "onChange" },
      { from: "search", to: "draft", kind: "data", label: "안에서만" },
      { from: "search", to: "page", kind: "runtime", label: "검색 실행 시에만" },
      { from: "table", to: "derived", kind: "data", label: "계산" },
    ],
    dependencyEdges: [
      { from: "page", to: "select", kind: "dependency" },
      { from: "page", to: "quick", kind: "dependency" },
      { from: "page", to: "table", kind: "dependency" },
      { from: "page", to: "search", kind: "dependency" },
    ],
    runtimeNote:
      "같은 값을 바꾸는 입구가 둘(선택 상자·빠른 버튼)인데 값은 하나뿐입니다. 두 입구 모두 자기 상태를 갖지 않으므로 어긋날 수가 없습니다. 반면 SearchField 안의 입력 중인 글자는 바깥으로 나가지 않고, 검색을 실행할 때만 확정된 값이 위로 올라갑니다. 그래서 타이핑은 표를 다시 그리지 않습니다.",
    dependencyNote:
      "import 방향은 여전히 부모에서 자식으로만 갑니다. 끌어올리기는 import 관계를 바꾸지 않고 '값이 어느 파일에 선언되는가'만 바꿉니다. 그래서 되돌리기도 쉽습니다 — 값을 다시 아래로 내리면 됩니다.",
    groups: [
      {
        shortLabel: "공유 상태",
        label: "끌어올린 값을 함께 보는 셋",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 1,
        tone: "domain",
      },
      {
        shortLabel: "로컬",
        label: "올리지 않은 값",
        fromCol: 0,
        toCol: 0,
        fromRow: 2,
        toRow: 3,
        tone: "store",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 위에 상태 필터를 가진 OrderListPage 가 있고, 그 오른쪽에 '더 위로 올리면 앱 전체가 다시 그려짐'이라는 경고가 있습니다. 둘째 줄에 StatusSelect, QuickPaidButton, OrderTable 셋이 나란히 있고 모두 같은 필터 값을 받습니다. 왼쪽 아래에는 SearchField 와 그 안의 지역 상태가 있어 바깥으로 나가지 않고, 오른쪽 아래에는 상태가 아니라 계산으로 얻는 파생 값이 있습니다.",
  },

  flow: [
    {
      action: "필터를 함께 쓰는 세 곳 확인",
      trace: [["page", "select"], ["page", "quick"], ["page", "table"]],
      id: "find-readers",
      title: "이 값을 보는 컴포넌트를 전부 찾습니다",
      actor: "설계 판단",
      what: "'상태 필터'를 보고 무언가를 그리는 컴포넌트를 모두 셉니다 — 선택 상자, 빠른 버튼, 표.",
      data: "컴포넌트 목록. 아직 코드를 고치지 않습니다.",
      codeLocation: "트리를 눈으로 훑는 단계",
      failure:
        "'언젠가 쓸지도 모른다'는 이유로 미래의 사용처를 세면 필요 이상으로 높이 올라갑니다. 지금 보는 것만 셉니다.",
      highlight: "page",
    },
    {
      action: "가장 가까운 공통 부모 선택",
      trace: [],
      id: "find-parent",
      title: "그들을 모두 덮는 가장 가까운 부모를 찾습니다",
      actor: "설계 판단",
      what: "React 문서의 표현대로, 조율하려는 자식들의 가장 가까운 공통 부모를 찾습니다.",
      data: "컴포넌트 목록 → 공통 조상 하나.",
      codeLocation: "pages/OrderListPage.jsx",
      failure:
        "'가장 가까운'을 빼먹고 맨 위나 전역 스토어에 두면, 그 값을 보지 않는 화면까지 영향권에 들어옵니다.",
      highlight: "page",
    },
    {
      action: "각자 저장하던 값을 부모에게서 받기",
      trace: [["page", "select"], ["page", "quick"]],
      id: "remove",
      title: "자식에서 상태를 지웁니다",
      actor: "StatusSelect · QuickPaidButton",
      what: "각자 들고 있던 useState 를 지우고, props 로 받도록 바꿉니다.",
      data: "useState('all') 제거 → value prop 추가.",
      codeLocation: "components/order/StatusSelect.jsx",
      failure:
        "지우지 않고 props 도 함께 받으면 진실이 둘 남습니다. 이 상태가 가장 찾기 어려운 버그를 만듭니다 — 두 값이 우연히 같을 때는 멀쩡해 보이기 때문입니다.",
      highlight: "select",
    },
    {
      action: "변경은 부모에게 알리기",
      trace: [["select", "page"], ["quick", "page"]],
      id: "add-parent",
      title: "부모에 상태와 변경 함수를 둡니다",
      actor: "OrderListPage",
      what: "값을 선언하고, 값과 변경 함수를 자식들에게 함께 내려보냅니다.",
      data: "status 상태 + onStatusChange 함수 → 자식 셋.",
      codeLocation: "pages/OrderListPage.jsx",
      failure:
        "변경 함수를 내려보내지 않으면 자식은 값을 바꿀 길이 없습니다. 값과 함수는 언제나 쌍입니다.",
      highlight: "page",
    },
    {
      action: "입력 초안은 검색창에 유지",
      trace: [["search", "draft"]],
      id: "keep-local",
      title: "올릴 필요가 없는 값은 그대로 둡니다",
      actor: "SearchField",
      what: "입력 중인 글자는 아무도 보지 않으므로 자기 안에 둡니다. 검색을 누를 때만 확정 값을 위로 보냅니다.",
      data: "타이핑 → 지역 상태만 갱신. 제출 → 콜백 한 번.",
      codeLocation: "components/order/SearchField.jsx",
      failure:
        "'일관성 있게' 모든 값을 올리면 타이핑이 느려집니다. 일관성은 코드 모양이 아니라 기준이 같은지로 판단합니다.",
      highlight: "search",
    },
    {
      action: "결과 개수는 목록에서 계산",
      trace: [["table", "derived"]],
      id: "derive",
      title: "계산할 수 있는 것은 상태로 두지 않습니다",
      actor: "OrderListPage",
      what: "'조건에 맞는 주문 수'를 상태로 두지 않고 걸러진 배열의 길이로 씁니다.",
      data: "orders + filters → 걸러진 배열 → 길이.",
      codeLocation: "렌더 중의 계산",
      failure:
        "따로 저장해 두면 목록이 바뀌었는데 숫자만 옛것으로 남는 일이 생깁니다. React 문서도 상태 구조의 원칙으로 중복을 피하라고 적습니다.",
      highlight: "derived",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      { path: "pages", depth: 1, kind: "dir", note: "끌어올린 값이 사는 자리." },
      { path: "OrderListPage.jsx", depth: 2, kind: "file" },
      { path: "components/order", depth: 1, kind: "dir" },
      {
        path: "StatusSelect.jsx",
        depth: 2,
        kind: "file",
        note: "controlled — 값을 받아 그립니다.",
      },
      {
        path: "QuickPaidButton.jsx",
        depth: 2,
        kind: "file",
        note: "controlled — 같은 값의 두 번째 입구.",
      },
      {
        path: "SearchField.jsx",
        depth: 2,
        kind: "file",
        note: "uncontrolled — 입력 중인 글자를 자기가 듭니다.",
      },
      { path: "OrderTable.jsx", depth: 2, kind: "file" },
      {
        path: "hooks",
        depth: 1,
        kind: "dir",
        note: "여러 값을 한 묶음으로 다루는 로직을 떼어 두는 자리.",
      },
      { path: "useOrderFilters.js", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "끌어올린 값을 페이지 파일에 두는 이유",
        detail:
          "그 값을 보는 컴포넌트들이 모두 이 페이지 아래에 있기 때문입니다. 파일 위치는 결과일 뿐이고, 판단은 '누가 이 값을 보는가'에서 나옵니다. 보는 사람이 한 화면 안에만 있으면 그 화면의 페이지 파일이 답입니다.",
      },
      {
        title: "useOrderFilters 훅을 따로 둘 수 있는 이유",
        detail:
          "필터가 서넛이 되면 페이지 파일이 상태 선언으로 길어집니다. 관련된 값과 그것을 바꾸는 함수들을 한 훅으로 묶으면 페이지는 짧아지고, '필터를 다루는 규칙'이 한 파일에 모입니다. 값이 사는 위치는 그대로입니다 — 훅은 여전히 페이지에서 호출되기 때문입니다.",
      },
      {
        title: "SearchField 만 다른 방식인 이유",
        detail:
          "일관성을 위해 전부 같은 방식으로 두고 싶은 유혹이 있지만, 기준은 '누가 보는가'입니다. 입력 중인 글자를 보는 것은 입력창뿐이므로 올리지 않습니다. 겉모양의 일관성보다 기준의 일관성이 중요합니다.",
      },
    ],
    alternatives:
      "값을 보는 컴포넌트들이 서로 멀리 떨어져 있어 공통 부모가 앱 최상위까지 올라가면, 중간의 수많은 컴포넌트가 쓰지도 않는 값을 받아 넘기게 됩니다. 그 지점에서 컨텍스트나 중앙 집중 스토어를 검토합니다. 다만 순서가 중요합니다 — 먼저 끌어올려 보고 실제로 너무 높아졌을 때 다음 수단을 꺼내는 편이, 처음부터 전역에 두는 것보다 되돌리기 쉽습니다.",
    caveat:
      "폴더 구조는 이 주제와 거의 무관합니다. 상태가 어디 있는지는 파일 위치가 아니라 어느 컴포넌트에 선언되어 있는지로 정해집니다. 같은 폴더 안에서도 한 줄을 옮기면 범위가 완전히 달라지고, 그 사실은 폴더 이름 어디에도 드러나지 않습니다.",
  },

  code: {
    intro:
      "앞의 나쁜 예를 고칩니다. 상태 필터는 끌어올리고, 검색창의 입력 중인 글자는 그대로 둡니다. React 예제로 두 판단을 나란히 보여 주고, Vue 예제로 같은 판단이 다른 문법에서도 똑같이 성립하는 것을 확인합니다.",
    howToRun:
      "React 예제는 OrderListPage 가 필터를 들고 세 자식에게 내려보냅니다. SearchField 만 자기 상태를 유지하며, 제출할 때만 부모에게 알립니다. Vue 예제도 같은 구조이고, props 와 emit 으로 같은 방향을 만듭니다. 서버 호출은 주제를 흐리지 않으려고 고정 배열을 걸러 내는 것으로 대신했습니다.",
    tracks: [
      {
        id: "react",
        label: "React",
        stack: "React 19 · JavaScript (JSX)",
        files: [
          {
            path: "pages/OrderListPage.jsx",
            lang: "jsx",
            highlightLines: [12, 16, 20, 21, 22, 23, 32, 33],
            highlightNote:
              "끌어올린 값이 한 곳에만 선언된 부분과, 계산할 수 있는 값은 상태로 두지 않고 그릴 때 계산하는 부분입니다.",
            code: `import { useState } from 'react';
import { StatusSelect } from '../components/order/StatusSelect';
import { QuickPaidButton } from '../components/order/QuickPaidButton';
import { SearchField } from '../components/order/SearchField';
import { OrderTable } from '../components/order/OrderTable';

export function OrderListPage({ allOrders }) {
  // 상태 필터를 "보는" 컴포넌트는 셋입니다 —
  // 선택 상자, 빠른 버튼, 표.
  // 셋을 모두 덮는 가장 가까운 부모가 여기이므로
  // 값은 여기 하나에만 선언합니다.
  const [status, setStatus] = useState('all');

  // 검색어는 "확정된 것"만 여기 둡니다.
  // 입력 중인 글자는 SearchField 안에 있습니다.
  const [keyword, setKeyword] = useState('');

  // 파생 값입니다. 상태로 두지 않습니다.
  // 따로 저장하면 목록이 바뀌었는데 숫자만 옛것으로 남습니다.
  const visible = allOrders.filter(
    (o) =>
      (status === 'all' || o.status === status) &&
      (keyword === '' || o.id.includes(keyword)),
  );

  return (
    <main>
      <h1>주문 목록</h1>

      {/* 같은 값을 바꾸는 입구가 둘이지만 값은 하나입니다.
          그래서 두 입구가 어긋날 수가 없습니다. */}
      <StatusSelect value={status} onChange={setStatus} />
      <QuickPaidButton onPick={() => setStatus('PAID')} />

      {/* 검색은 "실행될 때"만 위로 올라옵니다. */}
      <SearchField onSearch={setKeyword} />

      <p aria-live="polite">조건에 맞는 주문 {visible.length}건</p>

      <OrderTable orders={visible} />
    </main>
  );
}`,
            does:
              "상태 필터와 확정된 검색어를 들고, 걸러진 목록과 그 개수를 그릴 때 계산합니다.",
            connects:
              "StatusSelect·QuickPaidButton 에 값과 변경 함수를, OrderTable 에 걸러진 배열을 넘깁니다. SearchField 에는 콜백만 넘깁니다.",
            principle:
              "값을 보는 컴포넌트 전부를 덮는 가장 가까운 부모에 둡니다. 더 위도 더 아래도 아닙니다. 그리고 계산할 수 있는 것은 상태로 두지 않습니다.",
            production:
              "실제로는 필터를 주소(쿼리 스트링)에 반영해 새로고침과 뒤로 가기가 동작하게 만듭니다. 그러면 '진실'이 주소가 되고, 상태는 주소에서 읽어 온 값이 됩니다. 걸러 내기도 서버에서 해야 할 양이 되면 옮겨야 합니다.",
          },
          {
            path: "components/order/StatusSelect.jsx + QuickPaidButton.jsx",
            treePaths: ["components/order/StatusSelect.jsx", "components/order/QuickPaidButton.jsx"],
            lang: "jsx",
            highlightLines: [6, 10, 21, 25],
            highlightNote:
              "자식에서 useState 가 사라졌다는 점입니다. 지우지 않고 props 와 함께 두면 진실이 둘 남아, 가장 찾기 어려운 종류의 버그가 됩니다.",
            code: `// useState 가 "없다"는 것이 핵심입니다.
// 끌어올릴 때 자식의 상태를 지우지 않고
// props 도 함께 받게 두면 값이 두 개 남습니다.
// 그 둘이 우연히 같을 때는 멀쩡해 보이기 때문에
// 어긋남을 사용자가 먼저 발견하게 됩니다.
export function StatusSelect({ value, onChange }) {
  return (
    <label>
      주문 상태
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">전체</option>
        <option value="PLACED">접수</option>
        <option value="PAID">결제완료</option>
        <option value="SHIPPED">발송</option>
      </select>
    </label>
  );
}

// ── components/order/QuickPaidButton.jsx ─────────────
export function QuickPaidButton({ onPick }) {
  // 같은 값을 바꾸는 두 번째 입구입니다.
  // 자기 상태가 없으므로 선택 상자와 어긋날 길이 없습니다.
  return (
    <button type="button" onClick={onPick}>
      결제완료만 보기
    </button>
  );
}`,
            does:
              "선택 상자는 현재 값을 받아 그리고 바뀌면 알립니다. 빠른 버튼은 누르면 알리기만 합니다.",
            connects:
              "둘 다 부모가 넘긴 함수를 부릅니다. 서로를 모르고, 서로를 알 필요도 없습니다.",
            principle:
              "React 문서의 표현으로 하면 둘 다 controlled 입니다 — 중요한 정보가 자기 지역 상태가 아니라 props 로 정해집니다. 그래서 부모가 화면을 완전히 통제할 수 있습니다.",
            production:
              "선택 상자의 옵션 목록을 컴포넌트 안에 박아 두었습니다. 실제로는 상태 목록이 서버나 설정에서 오는 경우가 많고, 그러면 목록도 props 로 받게 됩니다.",
          },
          {
            path: "components/order/SearchField.jsx",
            lang: "jsx",
            highlightLines: [6, 7, 9, 16, 21],
            highlightNote:
              "올리지 않기로 한 판단의 근거가 주석으로 남아 있는 부분입니다. 올렸다면 한 글자마다 표가 다시 그려집니다.",
            code: `import { useState } from 'react';

export function SearchField({ onSearch }) {
  // 입력 중인 글자를 보는 것은 이 입력창뿐입니다.
  // 그래서 올리지 않습니다. 올리면 한 글자마다
  // 부모가 다시 그려지고, 그 아래 주문 50줄이
  // 전부 다시 그려집니다. 일관성을 이유로
  // 모든 값을 올리면 타이핑이 느려집니다.
  const [draft, setDraft] = useState('');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // 확정된 값만 위로 보냅니다.
        onSearch(draft.trim());
      }}
    >
      <label>
        주문번호 검색
        <input value={draft} onChange={(e) => setDraft(e.target.value)} />
      </label>
      <button type="submit">검색</button>
    </form>
  );
}`,
            does:
              "입력 중인 글자를 자기가 들고, 제출할 때만 확정된 검색어를 부모에게 넘깁니다.",
            connects:
              "부모에게서는 onSearch 하나만 받습니다. 부모는 입력 중인 글자를 모릅니다.",
            principle:
              "React 문서의 표현으로 하면 uncontrolled 입니다 — 지역 상태를 가집니다. 문서는 둘 중 하나가 항상 옳다고 말하지 않으며, 기준은 '그 값을 누가 보는가'입니다.",
            production:
              "검색어를 주소에 반영하려면 결국 부모가 알아야 하므로, 그때는 확정 값을 올리는 지금 구조가 그대로 맞습니다. 입력 중에도 결과를 보여 주는 즉시 검색이 요구되면 디바운스를 넣고, 그래도 입력 중인 글자 자체는 지역에 두는 편이 낫습니다.",
          },
        ],
      },
      {
        id: "vue",
        label: "Vue",
        stack: "Vue 3 · JavaScript · <script setup>",
        files: [
          {
            path: "pages/OrderListPage.vue + components/StatusSelect.vue",
            lang: "vue",
            highlightLines: [11, 12, 18, 21, 22, 31, 32, 44, 45, 51],
            highlightNote:
              "같은 판단이 다른 문법에서도 그대로라는 점입니다. 값은 한 곳에, 바꾸는 입구는 여럿, 자식에는 상태가 없습니다.",
            code: `<!-- ── pages/OrderListPage.vue ──────────────────────── -->
<script setup>
import { ref, computed } from 'vue';
import StatusSelect from '../components/order/StatusSelect.vue';
import QuickPaidButton from '../components/order/QuickPaidButton.vue';
import SearchField from '../components/order/SearchField.vue';
import OrderTable from '../components/order/OrderTable.vue';

// 셋이 보는 값이므로 셋을 덮는 부모에 둡니다.
// 문법은 다르지만 판단 기준은 React 예제와 같습니다.
const status = ref('all');
const keyword = ref('');

const props = defineProps({ allOrders: { type: Array, required: true } });

// computed 는 상태가 아니라 계산입니다.
// 따로 저장하지 않으므로 원본과 어긋날 수 없습니다.
const visible = computed(() =>
  props.allOrders.filter(
    (o) =>
      (status.value === 'all' || o.status === status.value) &&
      (keyword.value === '' || o.id.includes(keyword.value))
  )
);
</script>

<template>
  <main>
    <h1>주문 목록</h1>

    <StatusSelect :value="status" @change="(v) => (status = v)" />
    <QuickPaidButton @pick="status = 'PAID'" />
    <SearchField @search="(q) => (keyword = q)" />

    <p aria-live="polite">조건에 맞는 주문 {{ visible.length }}건</p>
    <OrderTable :orders="visible" />
  </main>
</template>

<!-- ── components/order/StatusSelect.vue ─────────────── -->
<script setup>
// ref 가 없습니다. 값은 받아서 그리고,
// 바뀌면 emit 으로 알리기만 합니다.
defineProps({ value: { type: String, required: true } });
const emit = defineEmits(['change']);
</script>

<template>
  <label>
    주문 상태
    <select :value="value" @change="emit('change', $event.target.value)">
      <option value="all">전체</option>
      <option value="PLACED">접수</option>
      <option value="PAID">결제완료</option>
      <option value="SHIPPED">발송</option>
    </select>
  </label>
</template>`,
            does:
              "React 예제와 같은 일을 합니다. 필터를 부모에 두고, 두 입구가 같은 값을 바꾸며, 걸러진 목록은 계산으로 얻습니다.",
            connects:
              "props 로 값을 내려보내고 emit 으로 신호를 받습니다. computed 는 상태가 아니라 파생 값입니다.",
            principle:
              "끌어올리기는 특정 라이브러리의 기능이 아니라 '이 값을 누가 보는가'라는 질문에 대한 답입니다. 문법이 달라도 답은 같습니다.",
            production:
              "Vue 에는 v-model 로 값과 변경을 한 번에 묶는 문법이 있습니다. 예제에서는 값과 신호가 따로 흐르는 것을 보이려고 풀어 썼습니다.",
          },
        ],
      },
    ],
    omitted: [
      "필터 상태를 주소(쿼리 스트링)에 반영하기 — 새로고침과 뒤로 가기",
      "서버 쪽 필터링 — 데이터가 많아지면 걸러 내기를 서버로 옮겨야 합니다",
      "즉시 검색의 디바운스와 한글 입력(IME) 처리",
      "다시 그리기를 줄이는 메모이제이션",
      "필터가 여러 개일 때의 reducer 패턴",
    ],
  },

  changes: [
    {
      id: "third-entry",
      label: "필터 복원",
      trigger: "주문 상세에서 돌아올 때 직전 필터가 유지되어야 합니다.",
      before:
        "필터가 페이지 컴포넌트 안에 있어서, 화면을 벗어나면 사라졌습니다.",
      impactPoint:
        "이 값을 보는 쪽에 '상세에서 돌아온 뒤의 목록'이 추가된 셈입니다. 값을 주소(쿼리 스트링)로 올려, 페이지가 주소에서 읽게 바꿉니다.",
      touched: [
        {
          path: "pages/OrderListPage.jsx",
          why: "useState 대신 주소에서 읽고, 바꿀 때 주소를 갱신합니다.",
        },
      ],
      untouched: [
        { path: "components/order/StatusSelect.jsx", why: "여전히 값과 함수를 받을 뿐입니다." },
        { path: "components/order/QuickPaidButton.jsx", why: "같습니다." },
        { path: "components/order/OrderTable.jsx", why: "걸러진 배열만 받습니다." },
      ],
      caveat:
        "주소가 진실이 되면 '잘못된 값이 주소에 들어오는 경우'를 다뤄야 합니다. status=XYZ 같은 값이 와도 화면이 깨지지 않게 검증이 필요합니다.",
      condition:
        "자식들이 controlled 였기 때문에 부모만 고치면 끝납니다. 자식이 자기 상태를 들고 있었다면 전부 손봐야 했습니다.",
      versus:
        "처음부터 전역 스토어에 두었다면 이 변경은 쉬웠겠지만, 그 값을 보지 않는 화면들까지 스토어 변경의 영향권에 계속 머물렀을 것입니다.",
    },
    {
      id: "typing-slow",
      label: "입력 지연",
      trigger: "검색창 타이핑이 눈에 띄게 끊깁니다.",
      before:
        "입력할 때마다 페이지가 검색어를 갱신해 표까지 다시 그리는 상황입니다. 예제 코드에는 이 문제를 개선한 방식이 담겨 있습니다.",
      impactPoint:
        "입력 중인 검색어는 SearchField가 보관하고 검색을 실행할 때만 목록 페이지에 전달합니다.",
      touched: [
        {
          path: "components/order/SearchField.jsx",
          why: "지역 상태를 되살리고, 제출할 때만 부모에게 알립니다.",
        },
        {
          path: "pages/OrderListPage.jsx",
          why: "입력 중인 글자 상태를 지우고 확정 값만 받습니다.",
        },
      ],
      untouched: [
        { path: "components/order/OrderTable.jsx", why: "확정된 검색어만 보면 됩니다." },
        { path: "components/order/StatusSelect.jsx", why: "무관합니다." },
      ],
      caveat:
        "내리면 부모가 입력 중인 글자를 알 수 없게 됩니다. '입력하는 동안 실시간으로 결과를 보여 달라'는 요구가 오면 다시 올려야 하고, 그때는 디바운스 같은 다른 수단이 필요해집니다.",
      condition:
        "그 값을 실제로 보는 쪽이 하나일 때만 내릴 수 있습니다. 판단 기준은 올릴 때와 똑같습니다.",
      versus:
        "컴포넌트를 더 잘게 쪼개는 것으로는 해결되지 않습니다. 원인이 파일 수가 아니라 값의 위치이기 때문입니다.",
    },
    {
      id: "too-far",
      label: "배지와 공유",
      trigger: "주문 필터를 상단 바의 알림 배지에서도 쓰게 되었습니다.",
      before:
        "알림 배지는 페이지 바깥, 레이아웃 쪽에 있어서 공통 부모가 앱 최상위까지 올라갑니다.",
      impactPoint:
        "레이아웃과 페이지가 함께 접근하는 곳에 필터를 두고, 중간 컴포넌트를 거치지 않고 필요한 곳에서 읽습니다.",
      touched: [
        { path: "app/providers 또는 전역 스토어", why: "값을 거기로 옮깁니다." },
        { path: "pages/OrderListPage.jsx", why: "직접 들지 않고 읽어 씁니다." },
        { path: "layout/NotificationBadge.jsx", why: "같은 값을 읽습니다." },
      ],
      untouched: [
        {
          path: "components/order/StatusSelect.jsx",
          why: "여전히 값과 함수를 받습니다 — controlled 로 둔 덕분입니다.",
        },
      ],
      caveat:
        "전역으로 옮기는 순간 그 값을 보지 않는 화면들도 스토어 변경의 영향권에 들어오고, 되돌리기가 어려워집니다. 정말 두 화면이 같은 값을 봐야 하는지, 아니면 알림 배지가 자기 질의를 따로 하면 되는지 먼저 따져 보는 편이 낫습니다.",
      condition:
        "공통 부모가 실제로 너무 멀 때만 성립합니다. '언젠가 멀어질 것 같아서' 미리 전역에 두면 이유 없이 비용만 집니다.",
      versus:
        "끌어올리기를 먼저 해 본 덕분에, 전역으로 옮길 때 자식들은 하나도 고치지 않아도 됩니다. 처음부터 자식이 스토어를 직접 읽게 만들었다면 자식마다 스토어 의존이 생겼을 것입니다.",
    },
  ],

  pros: [
    {
      claim: "같은 값이 두 곳에서 어긋날 수 없게 됩니다",
      because:
        "값이 한 곳에만 있으므로, 어느 입구로 바꾸든 모두가 같은 것을 봅니다. 맞추는 코드가 필요 없습니다.",
      unless:
        "자식의 상태를 지우지 않고 props 와 함께 두면 그대로 두 개가 남습니다. 끌어올리기는 '옮기는' 것이지 '더하는' 것이 아닙니다.",
    },
    {
      claim: "다시 그리는 범위를 의도적으로 좁힐 수 있습니다",
      because:
        "값의 위치가 곧 영향 범위이므로, 올리지 않은 값은 그 컴포넌트 안에서 끝납니다.",
      unless:
        "모든 값을 일관성 있게 올리면 반대가 됩니다. 기준 없이 통일하는 것이 가장 비싼 선택입니다.",
    },
    {
      claim: "판단 기준이 명확해 사람마다 다른 답이 나오지 않습니다",
      because:
        "'이 값을 보고 무언가를 그리는 컴포넌트가 누구인가'와 '그들의 가장 가까운 공통 부모가 어디인가' 두 질문으로 결정됩니다.",
      unless:
        "'앞으로 쓸지도 모르는 곳'까지 세면 기준이 흐려집니다. 지금 보는 것만 셉니다.",
    },
    {
      claim: "나중에 전역으로 옮기기 쉽습니다",
      because:
        "자식들이 이미 값과 함수를 props 로 받고 있으므로, 부모가 그 값을 어디서 얻는지만 바꾸면 됩니다.",
      unless:
        "자식이 스토어를 직접 읽게 만들어 두었다면 반대입니다. 자식마다 스토어 의존이 생겨 떼어 내기 어려워집니다.",
    },
  ],

  cons: [
    {
      claim: "중간 컴포넌트가 쓰지도 않는 값을 받아 넘기게 됩니다",
      because:
        "값을 보는 쪽이 깊이 있으면 그 사이의 모든 층이 통로가 됩니다. 쓰지 않는 props 가 늘어납니다.",
      unless:
        "트리가 얕으면 거의 느껴지지 않습니다. 깊어지면 컨텍스트나 스토어를 검토할 신호입니다.",
    },
    {
      claim: "부모가 길어집니다",
      because:
        "여러 값을 끌어올리면 부모에 상태 선언과 변경 함수가 쌓입니다.",
      unless:
        "관련된 값들을 하나의 훅이나 reducer 로 묶으면 부모는 다시 짧아집니다. 값이 사는 위치는 그대로입니다.",
    },
    {
      claim: "어디까지 올릴지 판단이 필요합니다",
      because:
        "'가장 가까운'이 어디인지는 트리 모양에 따라 달라지고, 트리 모양은 바뀝니다.",
      unless:
        "바뀔 때마다 다시 판단하면 됩니다. 끌어올리기는 import 관계를 바꾸지 않으므로 옮기는 비용이 낮습니다.",
    },
    {
      claim: "서버에서 온 값에는 잘 맞지 않습니다",
      because:
        "서버 데이터는 '어디에 둘까'보다 '언제 다시 가져올까'가 더 중요한데, 끌어올리기는 그 질문에 답하지 않습니다.",
      unless:
        "서버 상태를 따로 다루는 수단과 함께 쓰면 됩니다. 두 종류의 상태를 같은 방식으로 다루려는 시도가 문제를 만듭니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "두 컴포넌트가 늘 함께 바뀌어야 할 때",
        why:
          "React 문서가 이 패턴을 소개하는 상황 그대로입니다. 같은 값을 보는 둘이 있으면 답은 하나입니다.",
      },
      {
        case: "같은 값을 바꾸는 입구가 여럿일 때",
        why:
          "선택 상자와 빠른 버튼처럼 입구가 둘 이상이면, 값을 하나로 두는 것이 어긋남을 원천적으로 막습니다.",
      },
      {
        case: "전역 스토어를 꺼내기 전에",
        why:
          "먼저 끌어올려 보면 실제로 얼마나 높이 올라가는지 알 수 있습니다. 올라가 보지 않고 전역에 두면 필요 여부를 끝내 모릅니다.",
      },
    ],
    overkillWhen: [
      {
        case: "한 컴포넌트만 보는 값일 때",
        why:
          "올릴 이유가 없고, 올리면 다시 그리는 범위만 넓어집니다. 입력 중인 글자가 대표적입니다.",
      },
      {
        case: "계산할 수 있는 값일 때",
        why:
          "상태로 둘 필요 자체가 없습니다. React 문서도 상태 구조의 원칙으로 중복을 피하라고 적습니다.",
      },
      {
        case: "서버에서 온 데이터일 때",
        why:
          "'어디에 둘까'가 아니라 '언제 다시 가져올까'가 핵심 질문이라, 다른 수단이 더 잘 맞습니다.",
      },
    ],
    teamNeeds:
      "끌어올릴 때 자식의 상태를 반드시 지운다는 것에 팀이 합의해야 합니다. 지우지 않고 props 를 더하기만 하면 값이 두 개 남고, 그 둘이 우연히 같을 때는 멀쩡해 보이기 때문에 테스트를 통과하고 사용자가 먼저 발견합니다. 또 '일관성을 위해 전부 올린다'는 유혹을 함께 경계해야 합니다 — 기준은 코드 모양의 통일이 아니라 '누가 보는가'입니다.",
    smallProjectCost:
      "거의 없습니다. 이것은 추가로 도입하는 구조가 아니라 상태를 둘 때마다 하는 판단이고, 작은 프로젝트에서도 같은 질문을 던지면 됩니다. 오히려 작은 프로젝트에서 이 판단을 생략하고 전역 스토어부터 꺼내는 쪽이 비용이 큽니다.",
  },

  misconceptions: [
    {
      claim: "상태는 가능한 한 위에 모아 두는 것이 관리하기 좋다.",
      verdict: "아니요",
      explanation:
        "위로 올릴수록 그 값이 바뀔 때 다시 그려지는 범위가 넓어집니다. React 문서도 상태를 둘 곳을 찾을 때 '그 상태를 기준으로 무언가를 그리는 모든 컴포넌트'를 찾고 그들의 가장 가까운 공통 부모를 고르라고 적습니다. 핵심은 '가장 가까운'입니다. 입력 중인 글자를 맨 위에 두면 한 글자마다 화면 전체가 다시 그려집니다.",
    },
    {
      claim: "끌어올렸는데도 화면이 어긋납니다. 끌어올리기로는 부족한 것 같습니다.",
      verdict: "아니요",
      explanation:
        "거의 모든 경우 자식의 상태를 지우지 않은 것이 원인입니다. useState 를 그대로 두고 props 를 더하기만 하면 값이 둘 남고, 자식은 상황에 따라 다른 쪽을 봅니다. React 문서는 이 절차를 세 단계로 적는데 첫 단계가 자식에서 상태를 '제거'하는 것입니다. 더하는 것이 아니라 옮기는 것입니다.",
    },
    {
      claim: "controlled 가 uncontrolled 보다 항상 낫다.",
      verdict: "아니요",
      explanation:
        "React 문서는 두 용어를 소개하면서 어느 쪽이 항상 옳다고 말하지 않습니다. 지역 상태를 가진 컴포넌트를 uncontrolled, 중요한 정보가 props 로 정해지는 컴포넌트를 controlled 라고 부를 뿐입니다. uncontrolled 는 넘길 것이 적어 쓰기 간편하고, controlled 는 부모가 완전히 통제할 수 있습니다. 선택은 '부모가 그 값을 알아야 하는가'로 결정됩니다.",
    },
    {
      claim: "필터로 걸러진 주문 수는 상태로 저장해 두는 편이 빠르다.",
      verdict: "아니요",
      explanation:
        "계산할 수 있는 값을 따로 저장하면, 원본이 바뀌었는데 그 값만 옛것으로 남는 경우가 생깁니다. React 문서는 상태 구조의 원칙 다섯 가지를 제시하는데 그중 둘이 '중복된 상태를 피하라'와 '모순되는 상태를 피하라'입니다. 계산이 실제로 무거울 때만 기억해 두는 수단을 따로 쓰고, 그때도 상태로 두지는 않습니다.",
    },
    {
      claim: "컴포넌트를 더 잘게 쪼개면 타이핑이 빨라진다.",
      verdict: "아니요",
      explanation:
        "다시 그려지는 범위는 '상태가 어느 컴포넌트에 선언되어 있는가'로 정해집니다. 입력 중인 글자가 맨 위에 있으면 아래를 아무리 잘게 쪼개도 전부 다시 그려집니다. 고치는 방법은 쪼개는 것이 아니라 그 값을 입력창 안으로 내리는 것입니다. 파일 구조와 다시 그리기 범위는 서로 다른 축입니다.",
    },
  ],

  related: [
    {
      slug: "component-based",
      relation: "전제. 쪼개고 나면 바로 '이 값은 누가 가져야 하나'가 생깁니다.",
    },
    {
      slug: "central-store",
      relation:
        "다음 단계. 공통 부모가 너무 멀어졌을 때 검토합니다. 먼저 끌어올려 봐야 정말 필요한지 알 수 있습니다.",
    },
    {
      slug: "server-state",
      relation:
        "구분. 서버에서 온 값은 끌어올릴 대상이 아닙니다. '어디에 둘까'가 아니라 '언제 다시 가져올까'가 질문입니다.",
    },
    {
      slug: "flux",
      relation:
        "조합. 값을 어디에 둘지 정한 뒤, 그 값을 바꾸는 규칙을 정하는 것이 Flux 의 주제입니다.",
    },
    {
      slug: "presentational-container",
      relation:
        "관련. controlled 로 만드는 것은 그 컴포넌트를 '그리기만 하는 쪽'으로 옮기는 일이기도 합니다.",
    },
  ],

  takeaways: [
    "두 컴포넌트가 늘 함께 바뀌어야 하면, 양쪽에서 상태를 빼서 가장 가까운 공통 부모로 옮기고 props 로 내려보냅니다.",
    "끌어올릴 때 자식의 상태를 반드시 지웁니다. 더하기만 하면 값이 둘 남고, 우연히 같을 때는 멀쩡해 보여 가장 찾기 어려운 버그가 됩니다.",
    "'가장 가까운'이 기준입니다. 더 위로 올리면 그 값을 보지 않는 화면까지 다시 그려집니다.",
    "한 곳만 보는 값은 그 자리에 둡니다. 일관성을 이유로 전부 올리면 타이핑이 느려집니다.",
    "계산할 수 있는 값은 상태로 두지 않습니다. 저장하면 원본과 어긋날 길이 생깁니다.",
  ],

  quiz: [
    {
      question:
        "상태 필터를 페이지로 끌어올렸는데도 빠른 버튼을 누르면 선택 상자가 여전히 '전체'를 가리킵니다. 가장 가능성이 높은 원인은 무엇일까요?",
      options: [
        "공통 부모를 더 위로 올려야 합니다",
        "선택 상자 안의 useState 를 지우지 않아서, 값이 두 개 남아 있습니다",
        "전역 스토어를 써야 하는 상황입니다",
        "컴포넌트를 더 잘게 쪼개야 합니다",
      ],
      answerIndex: 1,
      explanation:
        "끌어올리기는 값을 '옮기는' 것이지 '더하는' 것이 아닙니다. React 문서가 적은 절차의 첫 단계가 자식에서 상태를 제거하는 것입니다. 지우지 않고 props 만 더하면 자식은 상황에 따라 자기 상태를 보기도 하고 props 를 보기도 해서, 두 값이 다를 때만 어긋나 보입니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "검색창에 글자를 칠 때마다 주문 50줄이 다시 그려집니다. 올바른 조치는 무엇일까요?",
      options: [
        "OrderTable 을 더 작은 컴포넌트로 쪼갭니다",
        "입력 중인 글자를 검색창 안의 지역 상태로 내리고, 검색이 실행될 때만 위로 보냅니다",
        "검색어를 전역 스토어로 올립니다",
        "주문 목록을 상태가 아니라 파생 값으로 바꿉니다",
      ],
      answerIndex: 1,
      explanation:
        "다시 그리는 범위는 상태가 어느 컴포넌트에 선언되어 있는지로 정해집니다. 입력 중인 글자를 보는 것은 입력창뿐이므로 거기 두면 되고, 그러면 타이핑이 표에 닿지 않습니다. 더 쪼개거나 더 위로 올리는 것은 둘 다 원인을 건드리지 않습니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "React 공식 문서가 상태 구조에 대해 제시하는 원칙에 해당하지 않는 것은 무엇일까요?",
      options: [
        "관련된 상태를 묶어라",
        "중복된 상태를 피하라",
        "깊게 중첩된 상태를 피하라",
        "모든 상태를 최상위 컴포넌트에 모아라",
      ],
      answerIndex: 3,
      explanation:
        "문서가 제시하는 다섯 가지는 관련된 상태 묶기, 모순 피하기, 중복 피하기, 중복 저장 피하기, 깊은 중첩 피하기입니다. 모든 상태를 최상위에 모으라는 원칙은 없으며, 오히려 상태를 둘 곳을 찾을 때 그 값을 쓰는 컴포넌트들의 '가장 가까운' 공통 부모를 고르라고 적습니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
  ],

  sources: [
    {
      title: "Sharing State Between Components",
      author: "React 공식 문서 (react.dev)",
      url: "https://react.dev/learn/sharing-state-between-components",
      helpsWith: "두 컴포넌트가 공유해야 하는 상태를 공통 부모로 옮기는 예입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Choosing the State Structure",
      author: "React 공식 문서 (react.dev)",
      url: "https://react.dev/learn/choosing-the-state-structure",
      helpsWith: "중복되거나 서로 모순되는 상태를 줄이는 기준을 설명합니다.",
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
    {
      title: "Reactivity in Depth",
      author: "Vue 공식 문서 (vuejs.org)",
      url: "https://vuejs.org/guide/extras/reactivity-in-depth.html",
      helpsWith: "Vue가 반응형 값을 읽고 쓰는 시점에 의존성을 추적하고 갱신하는 방식입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
