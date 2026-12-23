import type { Architecture } from "../types";

export const componentBased: Architecture = {
  slug: "component-based",
  title: "컴포넌트 기반 아키텍처",
  englishTitle: "Component-Based Architecture",
  domain: "frontend",
  category: "ui-structure",
  difficulty: "intro",
  concern: "code-structure",
  readingMinutes: 18,

  oneLiner:
    "화면을 역할별 컴포넌트로 나누고 입력값, 상태, 이벤트를 통해 연결하는 방식입니다.",
  solves:
    "한 화면의 HTML·상태·이벤트 처리가 한 덩어리로 얽혀 있어서, 목록 한 줄의 표시를 바꾸려 해도 화면 전체를 읽어야 하고 같은 모양을 다른 화면에 다시 쓸 수 없는 상황을 해결합니다.",
  coreIdea:
    "주문 목록을 필터, 표, 행으로 나누고 각 부분의 책임을 정합니다. 주문 행은 전달받은 주문을 표시하고 선택을 부모에게 알립니다. 행을 펼쳤는지처럼 해당 부분에서만 쓰는 값은 자체 상태로 둘 수 있습니다.",
  classificationNote:
    "컴포넌트 기반은 화면을 '나누는 단위'에 대한 것이지, 상태를 '어디에 둘지'에 대한 것이 아닙니다. 상태 위치는 상태 끌어올리기나 중앙 집중 스토어가 다루는 별도의 질문이고, 컴포넌트로 쪼갰다고 그 질문이 풀리지는 않습니다.",
  combinesWith: [
    {
      slug: "lifting-state",
      note: "컴포넌트로 쪼개면 '이 값은 누가 가져야 하나'가 바로 다음 질문이 됩니다. 상태 끌어올리기가 그 답입니다.",
    },
    {
      slug: "atomic-design",
      note: "컴포넌트를 어느 크기로 자를지 이름을 붙여 주는 방법입니다. 쪼개는 기준이 사람마다 다를 때 공통 언어가 됩니다.",
    },
    {
      slug: "presentational-container",
      note: "조각 중 어떤 것이 데이터를 가져오고 어떤 것이 모양만 책임질지를 가르는 추가 규칙입니다.",
    },
  ],

  why: {
    scenario:
      "판매자용 주문 목록 화면을 만들었습니다. 쇼핑몰 필터, 상태 필터, 검색창, 주문 50줄, 페이지 이동 버튼이 한 화면에 있습니다. 처음에는 파일 하나에 다 썼고 잘 돌아갔습니다. 그런데 주문 한 줄에 '재고 부족' 배지를 붙여 달라는 요청이 왔고, 같은 배지를 주문 상세 화면과 알림 목록에도 써야 한다고 합니다.",
    badCode: {
      lang: "javascript",
      caption:
        "한 함수가 화면 전체를 그리는 코드. 주문 한 줄의 표시를 바꾸려면 이 함수를 통째로 읽어야 하고, 배지 부분만 떼어 다른 화면에 쓸 방법이 없습니다.",
      code: `// OrderListPage.js — 모든 것이 한 곳에 있습니다.
function OrderListPage() {
  const [orders, setOrders] = useState([]);
  const [mallId, setMallId] = useState('all');
  const [status, setStatus] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(\`/api/orders?mall=\${mallId}&status=\${status}&q=\${keyword}&page=\${page}\`)
      .then((r) => r.json())
      .then((d) => setOrders(d.orders))
      .finally(() => setLoading(false));
  }, [mallId, status, keyword, page]);

  return (
    <div>
      <select value={mallId} onChange={(e) => setMallId(e.target.value)}>
        {/* ... 쇼핑몰 목록 ... */}
      </select>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {/* ... 상태 목록 ... */}
      </select>
      <input value={keyword} onChange={(e) => setKeyword(e.target.value)} />

      {loading ? <p>불러오는 중</p> : null}

      <table>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{o.mallName}</td>
              <td>
                {o.lines.map((l) => l.productName).join(', ')}
                {/* 재고 부족 배지 — 여기에만 있습니다. */}
                {o.lines.some((l) => l.stock < l.quantity) ? (
                  <span style={{ color: 'red', border: '1px solid red' }}>
                    재고 부족
                  </span>
                ) : null}
              </td>
              <td>{o.totalAmount.toLocaleString()}원</td>
              <td>{o.status === 'PLACED' ? '접수' : o.status === 'PAID' ? '결제완료' : '발송'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={() => setPage(page - 1)}>이전</button>
      <button onClick={() => setPage(page + 1)}>다음</button>
    </div>
  );
}`,
    },
    painPoints: [
      {
        title: "배지를 다른 화면에서 쓸 수 없습니다",
        detail:
          "재고 부족 배지는 테이블 셀 안쪽 표현식으로만 존재합니다. 주문 상세에도 붙이려면 그 조건식과 스타일을 복사해야 하고, 복사하는 순간 두 곳의 기준이 갈라질 길이 열립니다. 실제로 갈라지는 계기는 보통 '상세에서는 수량도 같이 보여 주자' 같은 작은 요청입니다.",
      },
      {
        title: "읽을 때 전부 읽어야 합니다",
        detail:
          "상태 코드를 한국어로 바꾸는 삼항 연산자 한 줄을 고치려 해도, 그 줄이 어디 있는지 찾으려면 데이터 가져오기와 필터 UI를 모두 지나쳐야 합니다. 화면이 커질수록 '내가 고치려는 것과 상관없는 코드'를 읽는 시간이 늘어납니다.",
      },
      {
        title: "한 줄만 다시 그려야 할 때도 전체가 다시 그려집니다",
        detail:
          "모든 상태가 한 컴포넌트에 있으므로, 검색어를 한 글자 칠 때마다 이 함수 전체가 다시 실행됩니다. 50줄짜리 표라면 보통 문제가 없지만, 줄마다 무거운 계산이 있으면 입력이 눈에 띄게 끊깁니다. 쪼개면 다시 그리는 범위를 좁힐 수 있다는 것이지, 쪼개기만 하면 저절로 빨라진다는 뜻은 아닙니다.",
      },
      {
        title: "테스트가 화면 전체를 띄워야만 가능합니다",
        detail:
          "'재고가 부족하면 배지가 보인다'를 확인하려면 fetch를 가로채고 페이지를 통째로 렌더해야 합니다. 배지가 따로 있으면 값 하나를 넘기고 결과를 보면 끝납니다.",
      },
    ],
    resolution:
      "화면을 책임 단위로 자릅니다. 필터 묶음, 주문 표, 주문 한 줄, 재고 배지, 페이지 이동이 각각 자기 모습만 책임지는 조각이 됩니다. 데이터를 가져오는 일은 가장 위 조각이 맡고, 아래 조각들은 받은 값으로만 그립니다. 배지는 이제 한 곳에 있고, 주문 상세와 알림 목록은 그것을 가져다 씁니다.",
  },

  components: [
    {
      name: "페이지 컴포넌트 (OrderListPage)",
      role: "이 화면에 필요한 데이터를 모으고, 화면 전체의 배치를 정합니다. 필터 값처럼 여러 자식이 함께 봐야 하는 상태를 가집니다.",
      notResponsibleFor: [
        "주문 한 줄이 어떻게 생겼는지",
        "금액이나 날짜를 어떤 형식으로 쓰는지",
        "버튼의 색과 모서리 반경",
      ],
      connects:
        "서버에서 받은 주문 목록을 OrderTable에 넘기고, 필터 값과 '값이 바뀌었다'를 알리는 함수를 OrderFilters에 넘깁니다.",
      inOms:
        "쇼핑몰·상태·검색어·페이지를 상태로 들고, 그 값이 바뀔 때마다 주문 목록을 다시 요청합니다.",
    },
    {
      name: "표시 컴포넌트 (OrderTable, OrderRow)",
      role: "받은 값을 화면에 그립니다. 자기가 그릴 것 외에는 아무것도 모릅니다.",
      notResponsibleFor: [
        "데이터를 어디서 가져오는지",
        "필터가 지금 무엇으로 걸려 있는지",
        "이 목록이 몇 페이지짜리인지",
      ],
      connects:
        "부모에게서 orders 배열을 받고, 줄마다 OrderRow를 만듭니다. OrderRow는 StockBadge와 StatusTag를 씁니다.",
      inOms:
        "주문번호·쇼핑몰·상품명·금액·상태를 한 줄에 배치하고, 재고가 모자라면 배지를 띄웁니다.",
    },
    {
      name: "공용 조각 (StockBadge, StatusTag, Money)",
      role: "프로젝트 전체에서 같은 의미를 같은 모양으로 보여 줍니다. 가장 작고, 가장 많이 재사용됩니다.",
      notResponsibleFor: [
        "주문이라는 개념 자체",
        "서버 응답의 형태",
        "어느 화면에 놓이는지",
      ],
      connects:
        "어떤 부모든 값 하나만 넘기면 됩니다. 주문 목록, 주문 상세, 알림 목록이 모두 같은 것을 씁니다.",
      inOms:
        "StockBadge는 부족 여부를, StatusTag는 PLACED·PAID·SHIPPED를 한국어 라벨과 색으로 바꿉니다.",
    },
    {
      name: "props (아래로 흐르는 값)",
      role: "부모가 자식에게 건네는 값입니다. 자식이 무엇을 그릴지는 전적으로 이 값으로 정해집니다.",
      notResponsibleFor: [
        "자식이 스스로 바꾸는 것 — props는 읽기 전용입니다",
        "형제 컴포넌트에게 값을 전하는 일",
      ],
      connects:
        "부모에서 자식으로 한 방향으로만 흐릅니다. 자식이 값을 바꿔야 하면 부모가 함께 넘겨 준 함수를 부릅니다.",
      inOms:
        "OrderRow는 order 객체 하나를 받습니다. 그 객체가 같으면 언제 어디서 그려도 같은 화면이 나옵니다.",
    },
    {
      name: "이벤트 콜백 (위로 올라가는 신호)",
      role: "자식에서 일어난 일을 부모에게 알립니다. 값을 실제로 바꾸는 것은 그 값을 가진 부모입니다.",
      notResponsibleFor: [
        "값을 직접 바꾸는 일",
        "서버에 요청을 보내는 일 — 보통 상태를 가진 쪽이 합니다",
      ],
      connects:
        "props로 내려간 함수를 자식이 호출합니다. 값은 아래로, 신호는 위로 — 방향이 하나씩입니다.",
      inOms:
        "상태 필터에서 '결제완료'를 고르면 onStatusChange('PAID')가 불리고, 페이지 컴포넌트가 자기 상태를 바꿉니다.",
    },
  ],

  diagram: {
    runtimeHeading: "부모가 값을 내려보내고 자식이 변경을 알립니다.",
    dependencyHeading: "부모가 필요한 자식 컴포넌트를 불러옵니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "user",
        id: "user",
        label: "사용자",
        sublabel: "클릭 · 입력",
        kind: "external",
        col: 0,
        row: 0,
        detail:
          "필터를 바꾸거나 검색어를 칩니다. 이 입력은 가장 가까운 컴포넌트가 받지만, 값을 실제로 바꾸는 것은 그 값을 가진 페이지 컴포넌트입니다.",
      },
      {
        icon: "app",
        id: "page",
        label: "OrderListPage",
        shortLabel: "주문 목록",
        sublabel: "상태 보유 · 데이터 수집",
        kind: "core",
        col: 1,
        row: 0,
        colSpan: 2,
        detail:
          "필터 값과 주문 목록을 가집니다. 이 화면에서 '지금 무엇이 보이는가'를 결정하는 유일한 자리입니다. 자식들은 이 값을 받아서 그릴 뿐입니다.",
      },
      {
        icon: "cloud",
        id: "api",
        label: "/api/orders",
        shortLabel: "주문 API",
        sublabel: "서버",
        kind: "external",
        col: 3,
        row: 0,
        detail:
          "주문 목록을 돌려줍니다. 컴포넌트 구조와는 무관한 바깥 세계입니다. 어떤 컴포넌트가 이것을 부를지는 설계의 선택입니다.",
      },
      {
        icon: "filter",
        id: "filters",
        label: "OrderFilters",
        shortLabel: "필터",
        sublabel: "값 + 콜백",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "지금 걸린 필터 값을 받아 그리고, 사용자가 바꾸면 콜백을 부릅니다. 자기가 필터 값을 소유하지 않습니다 — 그래서 어느 화면에 놓아도 같습니다.",
      },
      {
        icon: "table",
        id: "table",
        label: "OrderTable",
        shortLabel: "주문 표",
        sublabel: "orders 배열",
        kind: "domain",
        col: 1,
        row: 1,
        colSpan: 2,
        detail:
          "주문 배열을 받아 표의 뼈대를 그립니다. 줄 하나가 어떻게 생겼는지는 OrderRow에게 맡깁니다.",
      },
      {
        icon: "list",
        id: "pager",
        label: "Pagination",
        shortLabel: "쪽 이동",
        sublabel: "현재 쪽 + 콜백",
        kind: "inbound",
        col: 3,
        row: 1,
        detail:
          "현재 쪽 번호와 전체 쪽수를 받아 그립니다. 다음 쪽으로 가는 '행위'는 콜백으로 부모에게 넘깁니다.",
      },
      {
        icon: "order",
        id: "row",
        label: "OrderRow",
        shortLabel: "주문 행",
        sublabel: "order 하나",
        kind: "domain",
        col: 1,
        row: 2,
        colSpan: 2,
        detail:
          "주문 하나를 받아 한 줄로 그립니다. 주문이라는 개념은 알지만, 그 주문이 어디서 왔는지는 모릅니다.",
      },
      {
        icon: "stock",
        id: "badge",
        label: "StockBadge",
        shortLabel: "재고 배지",
        sublabel: "boolean",
        kind: "store",
        col: 0,
        row: 3,
        detail:
          "재고가 모자라는지만 받습니다. 주문도, 상품도 모릅니다. 그래서 주문 상세·알림 목록에서도 그대로 쓸 수 있습니다.",
      },
      {
        icon: "tag",
        id: "tag",
        label: "StatusTag",
        shortLabel: "상태 태그",
        sublabel: "status 문자열",
        kind: "store",
        col: 1,
        row: 3,
        detail:
          "상태 코드를 한국어 라벨과 색으로 바꿉니다. 상태 코드가 하나 늘면 고칠 곳이 이 파일 하나입니다.",
      },
      {
        icon: "money",
        id: "money",
        label: "Money",
        shortLabel: "금액",
        sublabel: "number",
        kind: "store",
        col: 2,
        row: 3,
        detail:
          "숫자를 금액 표기로 바꿉니다. 통화 기호와 자릿수 규칙이 프로젝트에서 한 곳에만 있게 됩니다.",
      },
    ],
    runtimeEdges: [
      { from: "user", to: "filters", kind: "runtime", label: "입력" },
      { from: "filters", to: "page", kind: "runtime", label: "콜백" },
      { from: "page", to: "api", kind: "async", label: "요청" },
      { from: "api", to: "page", kind: "data", label: "주문 목록" },
      { from: "page", to: "table", kind: "data", label: "orders" },
      { from: "page", to: "filters", kind: "data", label: "현재 필터" },
      { from: "page", to: "pager", kind: "data", label: "현재 쪽" },
      { from: "table", to: "row", kind: "data", label: "order 하나씩" },
      { from: "row", to: "badge", kind: "data", label: "부족 여부" },
      { from: "row", to: "tag", kind: "data", label: "status" },
      { from: "row", to: "money", kind: "data", label: "금액" },
    ],
    dependencyEdges: [
      { from: "page", to: "filters", kind: "dependency" },
      { from: "page", to: "table", kind: "dependency" },
      { from: "page", to: "pager", kind: "dependency" },
      { from: "table", to: "row", kind: "dependency" },
      { from: "row", to: "badge", kind: "dependency" },
      { from: "row", to: "tag", kind: "dependency" },
      { from: "row", to: "money", kind: "dependency" },
    ],
    runtimeNote:
      "값은 위에서 아래로 흐르고, 신호는 아래에서 위로 올라갑니다. 사용자가 필터를 바꾸면 OrderFilters가 콜백을 부르고, 값을 실제로 바꾸는 것은 그 값을 가진 OrderListPage입니다. 바뀐 값은 다시 아래로 흘러 화면이 새로 그려집니다. 자식이 부모의 값을 직접 고치는 경로는 없습니다.",
    dependencyNote:
      "import 방향은 언제나 부모에서 자식으로만 갑니다. StockBadge는 OrderRow를 모르고, OrderRow는 OrderTable을 모릅니다. 이 한 방향 덕분에 아래쪽 조각을 다른 화면에 떼어 놓아도 아무것도 따라오지 않습니다. 반대 방향 import가 한 줄이라도 생기면 그 조각은 이 화면 전용이 됩니다.",
    groups: [
      {
        shortLabel: "상태 관리",
        label: "상태를 가진 층",
        fromCol: 1,
        toCol: 2,
        fromRow: 0,
        toRow: 0,
        tone: "core",
      },
      {
        shortLabel: "화면 표시",
        label: "받은 값만 그리는 층",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 3,
        tone: "domain",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 위 가운데에 상태를 가진 OrderListPage가 있고, 왼쪽에 사용자, 오른쪽에 서버 API가 있습니다. 그 아래로 OrderFilters, OrderTable, Pagination이 놓이고, OrderTable 아래에 OrderRow가, 다시 그 아래에 StockBadge·StatusTag·Money가 놓입니다. 데이터는 위에서 아래로, 사용자 입력에 대한 콜백은 아래에서 위로 흐릅니다. import는 모두 위에서 아래 방향 한 가지뿐입니다.",
  },

  flow: [
    {
      action: "주문 목록 불러오기",
      trace: [["page", "api"], ["api", "page"]],
      id: "mount",
      title: "화면이 처음 열립니다",
      actor: "OrderListPage",
      what: "기본 필터 값으로 주문 목록을 요청하고, 응답이 오기 전까지 불러오는 중 상태를 자식에게 내려 줍니다.",
      data:
        "필터 기본값 { mall: 'all', status: 'all', page: 1 } → 질의 문자열 → 서버 → 주문 배열.",
      codeLocation: "pages/OrderListPage.jsx 의 데이터 요청 부분",
      failure:
        "응답이 오기 전에 orders를 빈 배열이 아니라 undefined로 두면, 자식에서 orders.map이 터집니다. 초기값을 무엇으로 두는지가 자식의 안전을 결정합니다.",
      highlight: "page",
    },
    {
      action: "표에 주문 배열 전달",
      trace: [["page", "table"]],
      id: "pass-down",
      title: "값이 아래로 내려갑니다",
      actor: "OrderListPage → 자식들",
      what: "주문 배열은 OrderTable에, 현재 필터 값과 변경 콜백은 OrderFilters에, 쪽 정보는 Pagination에 각각 넘깁니다.",
      data:
        "orders 배열, mallId·status·keyword 문자열, onFilterChange 함수 참조.",
      codeLocation: "OrderListPage의 JSX — 자식에게 props를 넘기는 자리",
      failure:
        "자식에게 필요한 것보다 많이 넘기면(예: 주문 전체 대신 응답 객체 통째로) 자식이 서버 응답 모양에 묶입니다. 서버가 필드 하나를 옮기면 자식까지 고쳐야 합니다.",
      highlight: "table",
    },
    {
      action: "주문마다 한 행 생성",
      trace: [["table", "row"]],
      id: "render-row",
      title: "줄마다 같은 조각이 반복됩니다",
      actor: "OrderTable → OrderRow",
      what: "주문 배열을 돌면서 OrderRow를 만들고, 각 OrderRow는 주문 하나만 받습니다.",
      data: "order 객체 하나 — id, mallName, lines, totalAmount, status.",
      codeLocation: "components/order/OrderTable.jsx",
      failure:
        "key를 배열 인덱스로 주면, 정렬이 바뀌거나 중간 줄이 지워졌을 때 엉뚱한 줄의 상태가 남습니다. 주문번호처럼 값 자체가 고유한 것을 써야 합니다.",
      highlight: "row",
    },
    {
      action: "재고 부족을 배지로 표시",
      trace: [["row", "badge"]],
      id: "leaf",
      title: "가장 작은 조각이 의미를 모양으로 바꿉니다",
      actor: "StockBadge · StatusTag · Money",
      what: "boolean 하나, 상태 코드 하나, 숫자 하나를 받아 각각 배지·태그·금액 표기로 바꿉니다.",
      data: "boolean / 'PLACED' | 'PAID' | 'SHIPPED' / number.",
      codeLocation: "components/ui/StockBadge.jsx 외",
      failure:
        "색만으로 '재고 부족'을 알리면 색을 구분하지 못하는 사람에게는 아무 정보도 전달되지 않습니다. 배지 안에 글자를 함께 두어야 합니다.",
      highlight: "badge",
    },
    {
      action: "필터 변경을 부모에게 알림",
      trace: [["user", "filters"], ["filters", "page"]],
      id: "event-up",
      title: "사용자가 필터를 바꿉니다",
      actor: "OrderFilters → OrderListPage",
      what: "OrderFilters는 값을 직접 바꾸지 않고, 부모가 넘겨 준 콜백을 부릅니다.",
      data: "onStatusChange('PAID') — 바뀐 값 하나.",
      codeLocation: "components/order/OrderFilters.jsx 의 onChange 처리",
      failure:
        "자식이 자기도 같은 값을 상태로 들고 있으면 두 개의 진실이 생깁니다. 부모는 'PAID'인데 자식 화면은 아직 'all'인 상태가 됩니다.",
      highlight: "filters",
    },
    {
      action: "새 값으로 화면 갱신",
      trace: [["page", "filters"], ["page", "table"], ["page", "pager"]],
      id: "rerender",
      title: "바뀐 값이 다시 아래로 흐릅니다",
      actor: "OrderListPage",
      what: "자기 상태를 바꾸고, 새 필터로 목록을 다시 요청합니다. 그 결과가 다시 자식들에게 내려갑니다.",
      data: "새 필터 → 새 질의 → 새 주문 배열 → 새 화면.",
      codeLocation: "OrderListPage — 상태 변경과 재요청",
      failure:
        "느린 응답과 빠른 응답이 뒤바뀌어 도착하면, 나중에 고른 필터의 결과가 먼저 온 결과에 덮입니다. 요청마다 취소나 순서 확인이 필요한데, 컴포넌트를 나누는 것만으로는 해결되지 않습니다.",
      highlight: "page",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      {
        path: "pages",
        depth: 1,
        kind: "dir",
        note: "라우트 하나에 파일 하나. 데이터를 모으고 배치를 정합니다.",
      },
      { path: "OrderListPage.jsx", depth: 2, kind: "file" },
      { path: "OrderDetailPage.jsx", depth: 2, kind: "file" },
      {
        path: "components",
        depth: 1,
        kind: "dir",
        note: "화면 조각. 아래로 갈수록 작고 많이 쓰입니다.",
      },
      {
        path: "order",
        depth: 2,
        kind: "dir",
        note: "주문이라는 개념을 아는 조각들.",
      },
      { path: "OrderTable.jsx", depth: 3, kind: "file" },
      { path: "OrderRow.jsx", depth: 3, kind: "file" },
      { path: "OrderFilters.jsx", depth: 3, kind: "file" },
      {
        path: "ui",
        depth: 2,
        kind: "dir",
        note: "업무 개념을 모르는 조각들. 주문을 몰라도 동작합니다.",
      },
      { path: "StockBadge.jsx", depth: 3, kind: "file" },
      { path: "StatusTag.jsx", depth: 3, kind: "file" },
      { path: "Money.jsx", depth: 3, kind: "file" },
      { path: "Pagination.jsx", depth: 3, kind: "file" },
      {
        path: "api",
        depth: 1,
        kind: "dir",
        note: "서버와 말하는 코드. 컴포넌트 밖에 둡니다.",
      },
      { path: "orders.js", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "components/order 와 components/ui 를 가른 이유",
        detail:
          "ui 안의 조각은 '주문'이라는 말을 몰라야 합니다. StockBadge가 order 객체를 받기 시작하면 주문 화면 전용이 되고, 알림 목록에서 쓰려면 가짜 주문 객체를 만들어 넘겨야 합니다. 받는 값의 모양이 그 조각의 재사용 범위를 정합니다.",
      },
      {
        title: "pages 가 따로 있는 이유",
        detail:
          "데이터를 가져오는 자리를 한 층에 모아 두면, '이 화면은 서버를 몇 번 부르는가'를 파일 하나만 열어 답할 수 있습니다. 컴포넌트 아무 데서나 fetch를 하면 그 질문에 답하려고 트리 전체를 뒤져야 합니다.",
      },
      {
        title: "api 가 컴포넌트 밖에 있는 이유",
        detail:
          "질의 문자열을 만들고 응답을 다듬는 일은 화면과 상관없습니다. 분리해 두면 같은 함수를 주문 목록과 대시보드가 함께 쓰고, 서버 응답 모양이 바뀔 때 고칠 곳이 한 군데가 됩니다.",
      },
    ],
    alternatives:
      "화면이 많아지면 components를 기능별로 다시 묶는 구성이 흔합니다 — features/orders/ 안에 그 기능의 페이지·컴포넌트·api를 함께 두고, 여러 기능이 함께 쓰는 것만 shared/ui 에 남기는 식입니다. 기능 분할 설계(FSD)가 그 방향을 규칙으로 정리한 것입니다. 어느 쪽이 맞는지는 '새 화면을 만들 때 몇 개 폴더를 열게 되는가'로 판단하면 됩니다.",
    caveat:
      "폴더를 ui와 order로 나눴다고 경계가 지켜지는 것은 아닙니다. StockBadge가 order를 import하는 한 줄이면 경계는 이미 뚫렸고 폴더 이름은 그 사실을 숨깁니다. 실제로 막으려면 eslint-plugin-boundaries 같은 도구로 'ui는 order를 import할 수 없다'를 규칙으로 고정해야 합니다.",
  },

  code: {
    intro:
      "같은 화면 — 판매자 주문 목록 — 을 React와 Vue로 만듭니다. 두 예제는 쪼갠 단위와 값이 흐르는 방향이 같고, 부모에게 신호를 보내는 문법만 다릅니다. React는 함수를 props로 내려보내고, Vue는 emit으로 이벤트를 올려 보냅니다. 어느 쪽이든 '값은 아래로, 신호는 위로'는 같습니다.",
    howToRun:
      "React 예제는 OrderListPage가 최상위이고, OrderFilters·OrderTable·Pagination을 자식으로 둡니다. Vue 예제도 같은 구성이며 OrderListPage.vue가 최상위입니다. 두 예제 모두 /api/orders 를 부르므로, 서버 없이 보려면 그 호출을 { orders, totalPages } 객체를 반환하는 비동기 함수로 바꾸면 됩니다. 상태 관리 라이브러리는 쓰지 않습니다 — 이 페이지의 주제가 아니기 때문입니다.",
    tracks: [
      {
        id: "react",
        label: "React",
        stack: "React 19 · JavaScript (JSX) · 빌드 도구 무관",
        files: [
          {
            path: "pages/OrderListPage.jsx",
            lang: "jsx",
            highlightLines: [12, 13, 14, 15, 16, 18, 19, 44, 45],
            highlightNote:
              "이 화면에서 '지금 무엇이 보이는가'를 정하는 값이 전부 이 한 곳에 있다는 점입니다. 자식들은 이 값을 받아서 그리기만 합니다.",
            code: `import { useEffect, useState } from 'react';
import { fetchOrders } from '../api/orders';
import { OrderFilters } from '../components/order/OrderFilters';
import { OrderTable } from '../components/order/OrderTable';
import { Pagination } from '../components/ui/Pagination';

const INITIAL_FILTERS = { mallId: 'all', status: 'all', keyword: '' };

export function OrderListPage() {
  // 이 화면의 "진실"은 여기 하나뿐입니다.
  // 자식 중 누구도 같은 값을 따로 들고 있지 않습니다.
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({
    orders: [],        // undefined 가 아니라 빈 배열로 시작합니다.
    totalPages: 1,     // 자식에서 orders.map 이 터지지 않도록.
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchOrders({ ...filters, page }).then((data) => {
      // 느린 응답이 나중에 도착해 새 결과를 덮는 것을 막습니다.
      // 컴포넌트를 나눈다고 이 문제가 사라지지는 않습니다.
      if (cancelled) return;
      setResult(data);
    }).catch((err) => {
      if (!cancelled) setError(err);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [filters, page]);

  // 자식이 값을 직접 바꾸지 않습니다. 바꿔 달라고 말할 뿐입니다.
  function handleFilterChange(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1); // 필터가 바뀌면 1쪽으로.
  }

  return (
    <main>
      <h1>주문 목록</h1>

      <OrderFilters value={filters} onChange={handleFilterChange} />

      {error ? <p role="alert">주문을 불러오지 못했습니다.</p>
        : <OrderTable orders={result.orders} loading={loading} />}

      <Pagination
        page={page}
        totalPages={result.totalPages}
        onChange={setPage}
      />
    </main>
  );
}`,
            does:
              "주문 목록 화면의 데이터를 모으고 배치를 정합니다. 필터·쪽 번호·응답·로딩 여부를 상태로 가집니다.",
            connects:
              "api/orders.js 의 fetchOrders 를 부르고, 결과를 OrderTable 에, 필터 값과 콜백을 OrderFilters 에, 쪽 정보를 Pagination 에 넘깁니다.",
            principle:
              "상태가 한 곳에만 있습니다. 자식은 props 로 받은 값으로만 그리고, 바꿔야 할 때는 콜백을 부릅니다. 이 한 방향 때문에 '화면이 왜 이렇게 보이는가'의 답이 언제나 이 파일 안에 있습니다.",
            production:
              "cancelled 플래그는 가장 단순한 경쟁 상태 방어입니다. 실제로는 AbortController 로 요청 자체를 취소하거나, 서버 상태 라이브러리에 맡기는 편이 낫습니다. 오류 처리와 빈 결과 화면도 빠져 있습니다.",
          },
          {
            path: "components/order/OrderTable.jsx + OrderRow.jsx",
            treePaths: ["components/order/OrderTable.jsx", "components/order/OrderRow.jsx"],
            lang: "jsx",
            highlightLines: [23, 24, 36, 38, 46, 52],
            highlightNote:
              "표는 줄이 어떻게 생겼는지 모르고, 줄은 자기가 몇 번째인지 모릅니다. 각자 자기 책임만 아는 지점입니다.",
            code: `// ── components/order/OrderTable.jsx ───────────────────
import { OrderRow } from './OrderRow';

export function OrderTable({ orders, loading }) {
  if (loading) return <p role="status">주문을 불러오는 중입니다.</p>;
  if (orders.length === 0) return <p>조건에 맞는 주문이 없습니다.</p>;

  return (
    <table>
      <caption className="sr-only">주문 목록</caption>
      {/* 표는 "줄이 어떻게 생겼는지"를 모릅니다.
          줄의 모양이 바뀌어도 이 파일은 그대로입니다. */}
      <thead>
        <tr>
          <th scope="col">주문번호</th>
          <th scope="col">쇼핑몰</th>
          <th scope="col">상품</th>
          <th scope="col">금액</th>
          <th scope="col">상태</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <OrderRow key={order.id} order={order} />
        ))}
      </tbody>
    </table>
  );
}

// ── components/order/OrderRow.jsx ─────────────────────
import { StockBadge } from '../ui/StockBadge';
import { StatusTag } from '../ui/StatusTag';
import { Money } from '../ui/Money';

export function OrderRow({ order }) {
  // 주문 하나만 압니다. 목록도, 필터도, 쪽 번호도 모릅니다.
  const short = order.lines.some((l) => l.stock < l.quantity);

  return (
    <tr>
      <td>{order.id}</td>
      <td>{order.mallName}</td>
      <td>
        {order.lines.map((l) => l.productName).join(', ')}
        {short ? <StockBadge /> : null}
      </td>
      <td>
        <Money amount={order.totalAmount} />
      </td>
      <td>
        <StatusTag status={order.status} />
      </td>
    </tr>
  );
}`,
            does:
              "주문 배열을 표로 그리고, 줄 하나하나는 OrderRow 에 맡깁니다. OrderRow 는 주문 하나를 받아 셀들을 채웁니다.",
            connects:
              "OrderListPage 에게서 orders 를 받습니다. 아래로는 StockBadge·StatusTag·Money 를 씁니다. 위쪽으로 가는 import 는 없습니다.",
            principle:
              "책임이 한 겹씩 좁아집니다. 표는 배열을, 줄은 주문 하나를, 배지는 참/거짓 하나를 압니다. 그래서 '재고 부족을 어떻게 보여 줄까'를 고칠 때 열 파일이 하나로 정해집니다.",
            production:
              "줄이 수천 개가 되면 전부 DOM 에 그리는 것이 문제가 됩니다. 가상 스크롤이 필요하고, 그때 OrderTable 의 내부는 바뀌지만 OrderRow 와 그 아래는 그대로 둘 수 있습니다 — 쪼개 둔 값이 거기서 돌아옵니다.",
          },
          {
            path: "components/ui/StockBadge.jsx + StatusTag.jsx",
            treePaths: [
              "components/ui/StockBadge.jsx",
              "components/ui/StatusTag.jsx",
              "components/ui/Money.jsx",
            ],
            lang: "jsx",
            highlightLines: [8, 13, 14, 15, 16, 20, 24, 28],
            highlightNote:
              "색만으로 뜻을 전하지 않고 글자를 함께 두는 부분, 그리고 상태 코드와 한국어 라벨의 대응이 프로젝트에서 한 곳에만 있는 부분입니다.",
            code: `// ── components/ui/StockBadge.jsx ──────────────────────
export function StockBadge() {
  return (
    // 색은 거들 뿐입니다. 색을 구분하지 못하는 사람에게도
    // "재고 부족"이라는 글자가 그대로 전달되어야 합니다.
    // 색만 바꾸고 글자를 빼면 이 배지는 일부 사용자에게
    // 아무 의미도 없는 사각형이 됩니다.
    <span className="badge badge--warn">재고 부족</span>
  );
}

// ── components/ui/StatusTag.jsx ───────────────────────
const LABELS = {
  PLACED: { text: '접수', tone: 'neutral' },
  PAID: { text: '결제완료', tone: 'info' },
  SHIPPED: { text: '발송', tone: 'good' },
};

export function StatusTag({ status }) {
  const label = LABELS[status];

  // 모르는 상태가 오면 숨기지 않고 코드를 그대로 보여 줍니다.
  // 조용히 빈칸을 그리면 "상태가 없는 주문"처럼 보입니다.
  if (!label) return <span className="tag">{status}</span>;

  // 상태 코드가 하나 늘면 고칠 곳은 위의 LABELS 하나입니다.
  // 목록·상세·알림이 모두 이 파일을 봅니다.
  return <span className={\`tag tag--\${label.tone}\`}>{label.text}</span>;
}

// ── components/ui/Money.jsx ───────────────────────────
export function Money({ amount }) {
  return <span>{amount.toLocaleString('ko-KR')}원</span>;
}`,
            does:
              "가장 작은 조각들입니다. 참/거짓 하나, 상태 코드 하나, 숫자 하나를 받아 각각 배지·태그·금액 표기로 바꿉니다.",
            connects:
              "아무것도 import 하지 않습니다. 주문도 모르고 서버도 모릅니다. 그래서 주문 목록·주문 상세·알림 목록이 모두 같은 것을 씁니다.",
            principle:
              "받는 값의 모양이 재사용 범위를 정합니다. StockBadge 가 order 를 받기 시작하면 그 순간 주문 화면 전용이 됩니다. 가장 작은 조각일수록 가장 적게 알아야 합니다.",
            production:
              "실제로는 배지와 태그가 디자인 시스템의 일부가 되어 크기·아이콘·다크 모드 변형을 함께 다룹니다. 또 LABELS 를 화면 코드에 두는 대신 다국어 사전으로 옮기는 경우가 많습니다.",
          },
        ],
      },
      {
        id: "vue",
        label: "Vue",
        stack: "Vue 3 · JavaScript · 단일 파일 컴포넌트(SFC) · <script setup>",
        files: [
          {
            path: "pages/OrderListPage.vue",
            lang: "vue",
            highlightLines: [10, 11, 12, 13, 34, 35, 36, 46, 54],
            highlightNote:
              "React 예제와 같은 자리에 같은 상태가 있다는 점, 그리고 자식의 신호를 받아 값을 바꾸는 쪽도 똑같이 부모라는 점입니다.",
            code: `<script setup>
import { ref, reactive, watchEffect } from 'vue';
import { fetchOrders } from '../api/orders';
import OrderFilters from '../components/order/OrderFilters.vue';
import OrderTable from '../components/order/OrderTable.vue';
import Pagination from '../components/ui/Pagination.vue';

// 문법만 다를 뿐, 상태가 사는 자리는 React 예제와 같습니다.
// 이 화면의 "진실"은 여기 하나뿐입니다.
const filters = reactive({ mallId: 'all', status: 'all', keyword: '' });
const page = ref(1);
const result = ref({ orders: [], totalPages: 1 });
const loading = ref(true);
const error = ref(null);

watchEffect((onCleanup) => {
  let cancelled = false;
  onCleanup(() => {
    cancelled = true;
  });

  loading.value = true;
  error.value = null;
  fetchOrders({ ...filters, page: page.value }).then((data) => {
    if (cancelled) return;
    result.value = data;
  }).catch((err) => {
    if (!cancelled) error.value = err;
  }).finally(() => {
    if (!cancelled) loading.value = false;
  });
});

function handleFilterChange(patch) {
  Object.assign(filters, patch);
  page.value = 1;
}
</script>

<template>
  <main>
    <h1>주문 목록</h1>

    <!-- 값은 :prop 으로 내려가고, 신호는 @event 로 올라옵니다.
         React 의 props/콜백과 같은 방향입니다. -->
    <OrderFilters :value="filters" @change="handleFilterChange" />

    <p v-if="error" role="alert">주문을 불러오지 못했습니다.</p>
    <OrderTable v-else :orders="result.orders" :loading="loading" />

    <Pagination
      :page="page"
      :total-pages="result.totalPages"
      @change="(next) => (page = next)"
    />
  </main>
</template>`,
            does:
              "React 예제와 같은 일을 합니다. 필터·쪽 번호·응답·로딩을 들고, 값이 바뀌면 주문 목록을 다시 요청합니다.",
            connects:
              "자식 세 개에 값을 내려보내고, 자식이 올리는 change 이벤트를 받습니다. api/orders.js 는 React 예제와 같은 파일을 씁니다.",
            principle:
              "같은 구조가 다른 문법으로도 성립한다는 것이 이 페이지의 요점입니다. 컴포넌트 기반은 특정 라이브러리의 기능이 아니라 화면을 나누는 방법입니다.",
            production:
              "watchEffect 로 데이터를 가져오는 것은 예제용 단순화입니다. 실제로는 요청 취소·오류·재시도를 다루는 라이브러리를 씁니다. 또 reactive 객체를 그대로 자식에게 넘기면 자식이 몰래 고칠 수 있어, 읽기 전용으로 감싸는 편이 안전합니다.",
          },
          {
            path: "components/order/OrderRow.vue + ui/StatusTag.vue",
            lang: "vue",
            highlightLines: [10, 34, 35, 36, 37, 40, 45],
            highlightNote:
              "자식이 받는 값의 모양을 defineProps 로 못 박는 부분과, 상태 코드 대응표가 역시 한 파일에만 있는 부분입니다.",
            code: `<!-- ── components/order/OrderRow.vue ────────────────── -->
<script setup>
import { computed } from 'vue';
import StockBadge from '../ui/StockBadge.vue';
import StatusTag from '../ui/StatusTag.vue';
import Money from '../ui/Money.vue';

// 이 컴포넌트가 무엇을 받는지가 계약입니다.
// order 하나뿐 — 목록도, 필터도, 쪽 번호도 받지 않습니다.
const props = defineProps({ order: { type: Object, required: true } });

const isShort = computed(() =>
  props.order.lines.some((l) => l.stock < l.quantity)
);
</script>

<template>
  <tr>
    <td>{{ order.id }}</td>
    <td>{{ order.mallName }}</td>
    <td>
      {{ order.lines.map((l) => l.productName).join(', ') }}
      <StockBadge v-if="isShort" />
    </td>
    <td><Money :amount="order.totalAmount" /></td>
    <td><StatusTag :status="order.status" /></td>
  </tr>
</template>

<!-- ── components/ui/StatusTag.vue ─────────────────────── -->
<script setup>
// React 예제와 같은 표입니다. 상태가 하나 늘면
// 고칠 곳은 두 프로젝트 모두 이 파일 하나입니다.
const LABELS = {
  PLACED: { text: '접수', tone: 'neutral' },
  PAID: { text: '결제완료', tone: 'info' },
  SHIPPED: { text: '발송', tone: 'good' },
};

defineProps({ status: { type: String, required: true } });
</script>

<template>
  <span v-if="LABELS[status]" :class="\`tag tag--\${LABELS[status].tone}\`">
    {{ LABELS[status].text }}
  </span>
  <span v-else class="tag">{{ status }}</span>
</template>`,
            does:
              "주문 하나를 한 줄로 그리고, 상태 코드를 한국어 라벨로 바꿉니다. React 예제의 OrderRow·StatusTag 와 같은 일입니다.",
            connects:
              "OrderTable.vue 가 v-for 로 이 컴포넌트를 만듭니다. 아래로는 StockBadge·StatusTag·Money 를 씁니다.",
            principle:
              "defineProps 가 '이 조각이 무엇을 받는가'를 코드로 적어 둡니다. 받는 것이 적을수록 그 조각을 가져다 쓸 수 있는 자리가 많아집니다.",
            production:
              "Vue 의 단일 파일 컴포넌트는 스타일까지 같은 파일에 둘 수 있어 <style scoped> 로 이 컴포넌트에만 닿는 CSS 를 쓰는 것이 보통입니다. 예제에서는 주제를 흐리지 않으려고 생략했습니다.",
          },
        ],
      },
    ],
    omitted: [
      "오류 처리와 재시도 — 서버가 500을 주면 어떻게 보일지",
      "접근성의 상당 부분 — 표의 정렬 상태 안내, 필터 변경 시 결과 수 읽어 주기",
      "스타일 — className 만 적어 두고 CSS 는 생략했습니다",
      "가상 스크롤 — 줄이 수천 개일 때 필요한 기법",
      "서버 응답 검증 — 응답이 기대한 모양인지 확인하는 코드",
    ],
  },

  changes: [
    {
      id: "badge-everywhere",
      label: "배지 재사용",
      trigger: "재고 부족 배지를 주문 상세와 알림 목록에도 붙여 주세요.",
      before:
        "목록의 OrderRow는 재고가 부족할 때 공용 StockBadge를 표시합니다. 상세와 알림 화면에도 재고 정보가 있습니다.",
      impactPoint:
        "두 화면에서 StockBadge를 가져와 재고가 부족할 때 표시합니다.",
      touched: [
        {
          path: "pages/OrderDetailPage.jsx",
          why: "StockBadge 를 가져다 조건에 맞게 놓습니다.",
        },
        {
          path: "components/notification/NotificationRow.jsx",
          why: "같은 배지를 같은 방식으로 씁니다.",
        },
      ],
      untouched: [
        {
          path: "components/ui/StockBadge.jsx",
          why: "받는 값이 없으므로 고칠 것이 없습니다. 이것이 '작게 만든' 값입니다.",
        },
        {
          path: "components/order/OrderTable.jsx",
          why: "다른 화면의 사정과 무관합니다.",
        },
      ],
      caveat:
        "세 화면에서 '재고 부족'의 기준이 같다는 가정이 깔려 있습니다. 상세에서는 '부족 수량까지 보여 달라'는 요청이 오면 배지가 값을 받기 시작하고, 그 순간 세 화면이 다시 얽힙니다.",
      condition:
        "배지가 주문을 모르고 참/거짓만 알 때 이 이점이 생깁니다. order 객체를 받게 만들면 사라집니다.",
      versus:
        "쪼개지 않은 코드였다면 세 화면에 조건식과 스타일이 세 벌 생기고, 기준이 바뀔 때 세 곳을 찾아야 했습니다.",
    },
    {
      id: "new-status",
      label: "주문 상태 추가",
      trigger: "주문 상태에 '취소 요청'이 추가되었습니다.",
      before:
        "목록과 상세 화면은 상태 코드를 StatusTag에 넘기고, StatusTag의 LABELS가 문구와 색을 결정합니다.",
      impactPoint:
        "새 상태 코드의 한국어 문구와 색을 LABELS에 추가합니다.",
      touched: [
        {
          path: "components/ui/StatusTag.jsx",
          why: "LABELS 에 CANCEL_REQUESTED 를 추가합니다.",
        },
      ],
      untouched: [
        { path: "components/order/OrderRow.jsx", why: "status 를 그대로 넘길 뿐입니다." },
        { path: "pages/OrderListPage.jsx", why: "상태 코드의 의미를 모릅니다." },
      ],
      caveat:
        "표시만 바뀌는 경우입니다. '취소 요청 주문은 목록 기본 필터에서 빼 달라'까지 오면 페이지 컴포넌트의 필터 기본값과 서버 질의도 함께 바뀝니다. 컴포넌트를 나눠도 업무 규칙 변경은 여러 곳을 건드립니다.",
      condition:
        "상태 코드의 의미를 한 곳에서만 해석할 때 성립합니다. 다른 파일에서 status === 'PAID' 같은 비교가 흩어져 있으면 그만큼 찾아야 합니다.",
      versus:
        "한 덩어리 코드였다면 삼항 연산자가 있는 세 곳을 모두 찾아야 했고, 한 곳을 빠뜨리면 그 화면만 빈칸이 됩니다.",
    },
    {
      id: "virtual-scroll",
      label: "가상 스크롤",
      trigger: "주문이 한 번에 5,000건까지 조회됩니다. 스크롤이 버벅입니다.",
      before: "orders 배열 전체를 DOM 에 그리고 있었습니다.",
      impactPoint:
        "OrderTable에서 화면에 보이는 행과 앞뒤 일부만 렌더링합니다. OrderRow에 전달하는 주문 형식은 유지합니다.",
      touched: [
        {
          path: "components/order/OrderTable.jsx",
          why: "보이는 범위만 계산해 그 부분만 OrderRow 로 만듭니다.",
        },
      ],
      untouched: [
        {
          path: "components/order/OrderRow.jsx",
          why: "자기가 몇 번째 줄인지 모르므로 영향을 받지 않습니다.",
        },
        {
          path: "pages/OrderListPage.jsx",
          why: "여전히 orders 배열을 넘길 뿐입니다.",
        },
      ],
      caveat:
        "표의 접근성은 다시 손봐야 합니다. 보이지 않는 줄을 DOM 에서 빼면 스크린리더가 전체 행 수를 알 수 없고, 브라우저의 페이지 내 검색도 숨겨진 줄을 찾지 못합니다. 성능을 얻는 대신 치르는 비용입니다.",
      condition:
        "OrderRow 가 자기 위치나 전체 목록을 모를 때만 이렇게 좁게 고칠 수 있습니다.",
      versus:
        "한 덩어리 코드였다면 데이터 가져오기·필터 UI·줄 렌더링이 한 함수 안에 있으니, 가상 스크롤을 넣으면서 그 전부를 다시 배치해야 했습니다.",
    },
  ],

  pros: [
    {
      claim: "고칠 곳이 좁아집니다",
      because:
        "각 조각이 자기 책임만 가지므로, 바꾸려는 것의 이름이 곧 열어야 할 파일의 이름이 됩니다. '재고 배지를 바꾼다'면 StockBadge.jsx 하나입니다.",
      unless:
        "조각이 받는 값이 많아지면 깨집니다. order 객체를 통째로 받는 조각은 서버 응답이 바뀔 때마다 같이 바뀝니다.",
    },
    {
      claim: "같은 모양을 여러 화면이 함께 씁니다",
      because:
        "조각이 바깥 세상을 모르고 받은 값으로만 그리므로, 어느 부모 밑에 놓아도 결과가 같습니다.",
      unless:
        "그 조각이 업무 개념을 알고 있으면 재사용 범위가 그 업무 안으로 제한됩니다. StockBadge 는 어디서나 쓰이지만 OrderRow 는 주문 화면에서만 쓰입니다.",
    },
    {
      claim: "테스트가 작아집니다",
      because:
        "값 하나를 넘기고 결과를 보면 되므로, 서버를 흉내 내거나 화면 전체를 띄울 필요가 없습니다.",
      unless:
        "조각 안에서 직접 데이터를 가져오면 다시 서버를 흉내 내야 합니다. 데이터 가져오기를 위로 모아 둔 설계와 함께 가야 성립합니다.",
    },
    {
      claim: "여러 사람이 동시에 작업하기 쉽습니다",
      because:
        "파일이 책임별로 갈라져 있으므로 같은 화면을 두 사람이 고쳐도 충돌이 덜합니다.",
      unless:
        "공용 조각을 고칠 때는 반대입니다. StatusTag 하나를 바꾸면 그것을 쓰는 모든 화면이 영향을 받습니다.",
    },
  ],

  cons: [
    {
      claim: "파일 수와 이동 비용이 늘어납니다",
      because:
        "한 화면을 이해하려고 파일 다섯 개를 오가야 합니다. 작은 화면에서는 한 파일로 읽는 쪽이 더 빠릅니다.",
      unless:
        "같은 화면을 반복해서 고치게 되면 그 비용이 금세 회수됩니다. 한 번 만들고 안 건드릴 화면이라면 회수되지 않습니다.",
    },
    {
      claim: "값을 여러 층 아래로 내려보내는 일이 생깁니다",
      because:
        "깊이 있는 조각이 쓰는 값도 맨 위에서부터 한 층씩 내려와야 합니다. 중간 조각은 그 값을 쓰지도 않으면서 받아 넘기기만 합니다.",
      unless:
        "트리가 얕으면 문제가 되지 않습니다. 깊어지면 컨텍스트나 스토어 같은 다른 수단이 필요해지고, 그건 이 페이지가 아니라 상태 관리의 주제입니다.",
    },
    {
      claim: "어디서 자를지에 정답이 없습니다",
      because:
        "'이건 하나의 책임인가'는 판단이고, 사람마다 다릅니다. 너무 잘게 자르면 이름 짓기와 파일 열기에 드는 시간만 늘어납니다.",
      unless:
        "아토믹 디자인처럼 자르는 기준에 공통 이름을 붙이면 팀 안의 편차가 줄어듭니다. 다만 기준이 생길 뿐 정답이 생기는 것은 아닙니다.",
    },
    {
      claim: "쪼갰다고 빨라지지 않습니다",
      because:
        "다시 그리는 범위는 상태가 어디 있는지로 정해지지, 파일이 몇 개인지로 정해지지 않습니다. 상태를 맨 위에 두면 여전히 아래 전체가 다시 그려집니다.",
      unless:
        "상태를 실제로 필요한 자리까지 내리거나 메모이제이션을 붙이면 좁아집니다. 둘 다 컴포넌트를 나누는 것과는 별개의 작업입니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "같은 모양이 여러 화면에 반복될 때",
        why:
          "배지·태그·금액 표기처럼 반복되는 것이 있으면 한 곳에 모으는 이득이 바로 나타납니다.",
      },
      {
        case: "한 화면이 한 번에 읽기 어려울 만큼 커졌을 때",
        why:
          "책임별로 자르면 고치려는 것과 상관없는 코드를 읽지 않게 됩니다.",
      },
      {
        case: "여러 사람이 같은 화면을 나눠 맡을 때",
        why:
          "파일 경계가 작업 경계가 되어 서로의 변경이 덜 부딪힙니다.",
      },
      {
        case: "디자인 시스템을 함께 만들 때",
        why:
          "가장 작은 조각들이 그대로 디자인 시스템의 구성 요소가 됩니다.",
      },
    ],
    overkillWhen: [
      {
        case: "화면이 하나고 다시 손댈 일이 없을 때",
        why:
          "쪼개는 비용은 지금 치르고 이득은 나중에 받습니다. 나중이 오지 않으면 비용만 남습니다.",
      },
      {
        case: "재사용할 일이 없는 것까지 조각으로 만들 때",
        why:
          "한 번만 쓰이는 조각은 파일 하나와 이름 하나를 더할 뿐, 아무 이득이 없습니다.",
      },
      {
        case: "성능 문제를 해결하려고 쪼갤 때",
        why:
          "다시 그리는 범위는 상태 위치의 문제입니다. 파일을 나누는 것으로는 바뀌지 않습니다.",
      },
    ],
    teamNeeds:
      "props 가 읽기 전용이라는 것과, 자식이 부모의 값을 직접 바꾸면 안 된다는 것을 팀이 함께 지켜야 합니다. 한 사람이 자식 안에서 부모의 객체를 고치기 시작하면 '값은 아래로'라는 전제가 깨지고, 화면이 왜 그렇게 보이는지 추적할 수 없게 됩니다.",
    smallProjectCost:
      "화면 두세 개짜리 프로젝트라면 페이지 파일 하나에 다 쓰고, 반복이 실제로 생겼을 때 그 부분만 떼어 내는 편이 낫습니다. 미리 열 개로 쪼개 두면 이름 짓기와 파일 이동에 드는 시간이 얻는 것보다 큽니다.",
  },

  misconceptions: [
    {
      claim: "컴포넌트로 쪼개면 화면이 빨라진다.",
      verdict: "아니요",
      explanation:
        "다시 그리는 범위를 정하는 것은 상태가 어디 있느냐지 파일이 몇 개냐가 아닙니다. 모든 상태를 페이지 컴포넌트에 두면, 파일을 열 개로 쪼개도 검색어 한 글자마다 아래 전체가 다시 그려집니다. 범위를 좁히려면 상태를 실제로 쓰는 자리까지 내리거나 다시 그리기를 막는 장치를 따로 붙여야 하고, 둘 다 쪼개는 일과는 별개의 작업입니다.",
    },
    {
      claim: "컴포넌트를 작게 만들수록 좋다.",
      verdict: "아니요",
      explanation:
        "한 번만 쓰이는 조각을 따로 떼면 파일과 이름이 하나씩 늘 뿐입니다. 기준은 크기가 아니라 '이것이 하나의 책임인가', 그리고 '다른 자리에서도 똑같이 동작하는가'입니다. 주문 목록에서만 쓰이고 앞으로도 그럴 조각이라면 OrderRow 안에 두는 편이 읽기 쉽습니다.",
    },
    {
      claim: "한 파일에 HTML·CSS·JavaScript 를 함께 두는 것은 관심사 분리를 어기는 것이다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "파일 종류로 나누는 것과 관심사로 나누는 것은 다릅니다. Vue 공식 문서는 이 질문에 직접 답하면서 \"separation of concerns is not equal to the separation of file types\"라고 적고, 컴포넌트의 템플릿·로직·스타일은 본래 서로 얽혀 있다(\"inherently coupled\")고 말합니다. 다만 이것은 Vue 가 단일 파일 컴포넌트를 두는 근거이고, 모든 상황에서 한 파일이 옳다는 주장은 아닙니다 — 같은 문서는 단일 파일 컴포넌트가 과하게 느껴지는 경우(\"can feel like overkill\")도 있다고 적습니다.",
    },
    {
      claim: "컴포넌트 기반은 React 가 만든 방식이다.",
      verdict: "아니요",
      explanation:
        "화면을 재사용 가능한 조각으로 나누는 방식은 React 이전부터 있었고, 지금도 라이브러리마다 다른 문법으로 같은 일을 합니다. Vue 는 단일 파일 컴포넌트로, Angular 는 클래스·템플릿·CSS 선택자의 조합으로 구성 요소를 정의합니다. Angular 문서는 모든 컴포넌트가 템플릿(\"An HTML template that controls what renders into the DOM\")과 선택자를 반드시 가져야 한다고 적습니다. 이 페이지의 React·Vue 예제가 같은 구조로 쓰인 이유도 그것입니다.",
    },
    {
      claim: "자식 컴포넌트가 받은 값을 고쳐도 부모가 알아서 따라온다.",
      verdict: "아니요",
      explanation:
        "props 는 읽기 전용입니다. 자식이 받은 객체의 속성을 직접 바꾸면 라이브러리에 따라 화면이 갱신되지 않거나, 갱신되더라도 '누가 이 값을 바꿨는가'를 추적할 수 없게 됩니다. 값을 바꾸려면 부모가 함께 내려 준 콜백을 불러야 합니다. 이 한 방향이 깨지는 순간, 컴포넌트 기반이 주는 가장 큰 이점인 '예측 가능성'이 사라집니다.",
    },
  ],

  related: [
    {
      slug: "lifting-state",
      relation:
        "다음에 읽기 좋습니다. 쪼갠 다음 바로 생기는 질문 — '이 값은 누가 가져야 하나' — 에 답합니다.",
    },
    {
      slug: "presentational-container",
      relation:
        "조합. 조각 중 어떤 것이 데이터를 가져오고 어떤 것이 모양만 책임질지를 더 분명히 가릅니다.",
    },
    {
      slug: "atomic-design",
      relation:
        "조합. 어느 크기로 자를지에 공통 이름을 붙여 줍니다.",
    },
    {
      slug: "feature-sliced",
      relation:
        "확장. 컴포넌트가 수백 개가 되면 '폴더를 어떤 기준으로 묶을지'가 새 문제가 되고, 그 답 중 하나입니다.",
    },
    {
      slug: "layered",
      relation:
        "다른 영역의 같은 생각. 백엔드에서 책임별로 계층을 나누고 의존 방향을 한쪽으로 고정하는 것과 발상이 같습니다.",
    },
  ],

  takeaways: [
    "화면을 '무엇이 하나의 책임인가'로 자르고, 각 조각은 받은 값으로만 자기 모습을 정합니다.",
    "값은 부모에서 자식으로, 신호는 자식에서 부모로 — 방향이 각각 하나씩입니다. 자식이 부모의 값을 직접 고치면 이 전제가 깨집니다.",
    "조각이 받는 값의 모양이 그 조각을 쓸 수 있는 범위를 정합니다. 적게 받을수록 넓게 쓰입니다.",
    "쪼개는 것은 '고칠 곳 찾기'와 '재사용'을 위한 것이지 성능을 위한 것이 아닙니다. 다시 그리는 범위는 상태 위치가 정합니다.",
    "작을수록 좋은 것이 아니라, 한 번만 쓰일 조각은 떼지 않는 편이 읽기 쉽습니다.",
  ],

  quiz: [
    {
      question:
        "주문 목록을 컴포넌트로 잘게 나눴는데도 검색어를 한 글자 칠 때마다 화면 전체가 느려집니다. 가장 그럴듯한 원인은 무엇일까요?",
      options: [
        "컴포넌트를 더 작게 쪼개지 않아서",
        "검색어 상태가 맨 위 페이지 컴포넌트에 있어서, 그 아래 전체가 다시 그려지기 때문",
        "props 를 너무 적게 넘겨서",
        "공용 조각을 여러 화면이 함께 쓰고 있어서",
      ],
      answerIndex: 1,
      explanation:
        "다시 그리는 범위는 파일 수가 아니라 상태 위치로 정해집니다. 검색어가 맨 위에 있으면 한 글자마다 그 아래 트리 전체가 다시 그려집니다. 범위를 좁히려면 그 상태를 실제로 쓰는 자리까지 내리거나, 다시 그리기를 막는 장치를 따로 붙여야 합니다. 더 쪼개는 것만으로는 바뀌지 않습니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
    {
      question:
        "StockBadge 를 주문 상세에서도 쓰려는데, 상세에서는 '3개 부족'처럼 수량을 보여 달라고 합니다. 가장 주의해야 할 점은 무엇일까요?",
      options: [
        "배지에 order 객체를 통째로 넘기면 가장 간단합니다",
        "상세용 배지를 따로 하나 더 만들면 항상 안전합니다",
        "배지가 부족 수량이라는 값을 받기 시작하면 재사용 범위가 좁아질 수 있으므로, 무엇을 받게 할지 신중히 정해야 합니다",
        "배지는 작은 조각이므로 무엇을 받아도 상관없습니다",
      ],
      answerIndex: 2,
      explanation:
        "조각이 받는 값의 모양이 그 조각을 쓸 수 있는 범위를 정합니다. 숫자 하나를 받는 정도는 여전히 넓게 쓰이지만, order 객체를 받기 시작하면 주문 화면 전용이 되어 알림 목록에서는 가짜 주문을 만들어 넘겨야 합니다. 가장 작은 조각일수록 가장 적게 알아야 합니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
    {
      question:
        "Vue 공식 문서가 단일 파일 컴포넌트에 대해 실제로 말한 것은 무엇일까요?",
      options: [
        "관심사 분리는 파일 종류를 나누는 것과 같지 않다고 적으면서, 템플릿·로직·스타일이 본래 얽혀 있다고 설명합니다",
        "HTML·CSS·JavaScript 를 한 파일에 두는 것이 모든 경우에 옳다고 단정합니다",
        "관심사 분리라는 개념 자체가 잘못되었다고 말합니다",
        "단일 파일 컴포넌트는 빌드 단계 없이도 쓸 수 있으므로 비용이 없다고 말합니다",
      ],
      answerIndex: 0,
      explanation:
        "Vue 문서는 \"What About Separation of Concerns?\"라는 제목으로 이 질문을 직접 다루며, 관심사 분리가 파일 종류의 분리와 같지 않다고 적고 템플릿·로직·스타일이 본래 결합되어 있다고 설명합니다. 동시에 단일 파일 컴포넌트는 빌드 단계를 요구하며 과하게 느껴지는 경우도 있다고 밝히므로, 모든 경우에 옳다고 단정하지는 않습니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
  ],

  sources: [
    {
      title: "Thinking in React",
      author: "React 공식 문서 (react.dev)",
      url: "https://react.dev/learn/thinking-in-react",
      helpsWith: "화면을 컴포넌트로 분해하고 최소 상태와 소유 위치를 정하는 과정입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Sharing State Between Components",
      author: "React 공식 문서 (react.dev)",
      url: "https://react.dev/learn/sharing-state-between-components",
      helpsWith: "두 컴포넌트가 공유해야 하는 상태를 공통 부모로 옮기는 예입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Single-File Components",
      author: "Vue 공식 문서 (vuejs.org)",
      url: "https://vuejs.org/guide/scaling-up/sfc.html",
      helpsWith: "Vue에서 템플릿, 로직, 스타일을 하나의 컴포넌트 파일에 담는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Components",
      author: "Angular 공식 문서 (angular.dev)",
      url: "https://angular.dev/guide/components",
      helpsWith: "Angular 컴포넌트의 템플릿과 동작을 정의하고 다른 컴포넌트와 조합하는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
