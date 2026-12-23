import type { Architecture } from "../types";

export const presentationalContainer: Architecture = {
  slug: "presentational-container",
  title: "프레젠테이셔널·컨테이너 분리",
  englishTitle: "Presentational and Container Components",
  domain: "frontend",
  category: "ui-structure",
  difficulty: "intro",
  concern: "code-structure",
  readingMinutes: 16,

  oneLiner:
    "데이터를 가져오고 결정하는 컴포넌트와 받은 값을 그리기만 하는 컴포넌트를 갈라서, 화면의 모양과 데이터 조달을 따로 고칠 수 있게 하는 방식입니다.",
  solves:
    "화면을 그리는 코드 안에 서버 호출과 업무 판단이 섞여 있어서, 디자인만 바꾸려 해도 데이터 로직을 건드리게 되고 같은 모양을 다른 데이터로 다시 쓸 수 없는 상황을 해결합니다.",
  coreIdea:
    "한 컴포넌트가 '무엇을 보여 줄지'와 '어떻게 생겼는지'를 동시에 맡지 않게 합니다. 바깥과 말하는 쪽은 값만 만들어 내려보내고, 그리는 쪽은 그 값이 어디서 왔는지 묻지 않습니다.",
  classificationNote:
    "이것은 컴포넌트를 '나누는 추가 기준'이지 별도의 아키텍처가 아닙니다. 컴포넌트 기반 위에 얹는 규칙이고, 상태를 어디에 둘지에 대해서는 아무 말도 하지 않습니다.",
  combinesWith: [
    {
      slug: "component-based",
      note: "전제입니다. 먼저 조각으로 쪼개야 그 조각들을 두 종류로 가를 수 있습니다.",
    },
    {
      slug: "server-state",
      note: "데이터를 가져오는 쪽의 코드를 거의 없애 줍니다. 컨테이너가 훅 한 줄로 줄어드는 경우가 많습니다.",
    },
    {
      slug: "atomic-design",
      note: "조합. 아토믹 디자인의 아래쪽 단계(원자·분자)는 거의 언제나 프레젠테이셔널입니다.",
    },
  ],

  why: {
    scenario:
      "주문 목록 표를 만들었습니다. 그런데 같은 표를 세 군데서 써야 합니다 — 판매자 주문 목록(서버에서 조회), 주문 상세의 '같은 고객의 다른 주문'(이미 받아 둔 배열), 그리고 디자인 검수용 화면(고정된 예시 데이터). 지금 표 컴포넌트는 자기 안에서 fetch 를 하므로 뒤의 두 곳에서는 쓸 수가 없습니다.",
    badCode: {
      lang: "javascript",
      caption:
        "표가 스스로 데이터를 가져옵니다. 데이터가 이미 있는 자리나 가짜 데이터로 보여 주고 싶은 자리에서는 쓸 수 없습니다.",
      code: `// OrderTable.jsx — 그리는 일과 가져오는 일이 한 몸입니다.
export function OrderTable({ mallId, status }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(\`/api/orders?mall=\${mallId}&status=\${status}\`)
      .then((r) => {
        if (!r.ok) throw new Error('조회 실패');
        return r.json();
      })
      .then((d) => setOrders(d.orders))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [mallId, status]);

  // 업무 판단까지 여기에 있습니다.
  const visible = orders.filter((o) => !o.hiddenByMall);
  const sorted = [...visible].sort((a, b) => b.placedAt - a.placedAt);

  if (loading) return <p>불러오는 중</p>;
  if (error) return <p>문제가 생겼습니다</p>;

  return (
    <table>
      <tbody>
        {sorted.map((o) => (
          <tr key={o.id}>
            <td>{o.id}</td>
            <td>{o.mallName}</td>
            <td>{o.totalAmount.toLocaleString()}원</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}`,
    },
    painPoints: [
      {
        title: "이미 가진 데이터로는 쓸 수 없습니다",
        detail:
          "주문 상세 화면은 '같은 고객의 다른 주문'을 이미 응답에 함께 받아 두었습니다. 그런데 이 표는 반드시 스스로 조회하므로, 같은 데이터를 한 번 더 받아 오게 됩니다. 쓰려면 orders 를 받는 분기를 표 안에 또 만들어야 하고, 그 분기가 늘어날수록 표는 읽기 어려워집니다.",
      },
      {
        title: "디자인을 확인하기가 번거롭습니다",
        detail:
          "'재고 부족 주문이 섞인 표'가 어떻게 보이는지 확인하려면 서버가 그런 데이터를 주도록 만들어야 합니다. 값을 넘겨 주기만 하면 되는 표라면 배열 하나 적어서 바로 봅니다.",
      },
      {
        title: "두 가지 이유로 같은 파일이 바뀝니다",
        detail:
          "API 주소가 바뀌어도 이 파일을 고치고, 표의 열 순서가 바뀌어도 이 파일을 고칩니다. 서로 다른 이유로 같은 파일이 바뀌면, 디자인 변경이 데이터 조회를 망가뜨리는 사고가 생깁니다.",
      },
      {
        title: "테스트가 서버를 흉내 내야 합니다",
        detail:
          "'금액이 세 자리마다 쉼표로 보이는가'를 확인하려고 fetch 를 가로채야 합니다. 확인하려는 것과 준비해야 하는 것의 거리가 멉니다.",
      },
    ],
    resolution:
      "표를 두 개로 가릅니다. OrderTableContainer 는 조회·필터링·정렬을 맡아 최종 배열과 상태를 만들고, OrderTable 은 그 배열을 받아 그립니다. 이제 주문 상세는 OrderTable 에 자기가 가진 배열을 바로 넘기고, 디자인 검수 화면은 고정 배열을 넘깁니다. 표는 데이터가 어디서 왔는지 끝까지 모릅니다.",
  },

  components: [
    {
      name: "컨테이너 컴포넌트 (OrderTableContainer)",
      role: "바깥 세상과 말합니다. 데이터를 가져오고, 로딩·오류 상태를 관리하고, 보여 줄 값의 최종 형태를 만듭니다.",
      notResponsibleFor: [
        "HTML 구조와 CSS 클래스",
        "열의 순서나 라벨 문구",
        "빈 목록일 때 어떤 그림을 보여 줄지",
      ],
      connects:
        "api 모듈을 부르고, 결과를 프레젠테이셔널 컴포넌트에 props 로 넘깁니다. 자기 자신은 거의 아무것도 그리지 않습니다.",
      inOms:
        "쇼핑몰·상태로 주문을 조회하고, 쇼핑몰이 숨긴 주문을 걸러 내고, 최신순으로 정렬한 배열을 만듭니다.",
    },
    {
      name: "프레젠테이셔널 컴포넌트 (OrderTable)",
      role: "받은 값을 그립니다. 같은 값을 받으면 어디에 놓여도 같은 화면이 나옵니다.",
      notResponsibleFor: [
        "데이터를 가져오는 일",
        "무엇을 걸러 내고 어떤 순서로 둘지 판단하는 일",
        "그 데이터가 최신인지 확인하는 일",
      ],
      connects:
        "props 로 orders·loading·error 를 받고, 사용자가 누르면 콜백을 부릅니다. import 하는 것은 자기보다 더 작은 표시용 조각뿐입니다.",
      inOms:
        "주문 배열을 표로 그리고, 비어 있으면 안내 문구를, 불러오는 중이면 상태 메시지를 보여 줍니다.",
    },
    {
      name: "props 계약",
      role: "두 쪽을 잇는 유일한 통로입니다. 프레젠테이셔널 쪽이 무엇을 받는지가 곧 이 분리의 경계입니다.",
      notResponsibleFor: [
        "서버 응답의 모양을 그대로 전달하는 일",
        "컨테이너의 내부 상태를 노출하는 일",
      ],
      connects:
        "컨테이너가 서버 응답을 화면이 쓰기 좋은 모양으로 바꿔서 넘깁니다. 이 번역이 있어야 서버가 바뀔 때 표가 안전합니다.",
      inOms:
        "서버의 { order_no, mall_cd } 를 표가 쓰는 { id, mallName } 으로 바꾸는 자리입니다.",
    },
    {
      name: "상태를 가진 쪽과 받기만 하는 쪽",
      role: "React 문서의 표현으로 하면, 중요한 정보가 props 로 정해지는 컴포넌트를 'controlled', 자기 지역 상태로 가지는 컴포넌트를 'uncontrolled' 라고 부릅니다.",
      notResponsibleFor: [
        "둘 중 하나가 항상 옳다고 정하는 일 — 문서도 그렇게 말하지 않습니다",
      ],
      connects:
        "프레젠테이셔널 컴포넌트를 controlled 로 두면 부모가 화면을 완전히 통제할 수 있고, 대신 넘길 것이 늘어납니다.",
      inOms:
        "표의 정렬 방향을 표가 스스로 들면 간편하고, 부모가 들면 '정렬 상태를 주소에 남기기'가 가능해집니다.",
    },
  ],

  diagram: {
    runtimeHeading: "출처가 달라도 같은 형식으로 넘기면 같은 표를 씁니다.",
    dependencyHeading: "표를 쓰는 쪽에서 표를 불러옵니다.",
    cols: 4,
    rows: 3,
    nodes: [
      {
        icon: "cloud",
        id: "api",
        label: "/api/orders",
        shortLabel: "주문 API",
        sublabel: "서버",
        kind: "external",
        col: 0,
        row: 0,
        detail:
          "주문을 돌려줍니다. 응답의 필드 이름은 서버 사정으로 바뀔 수 있고, 그 변화가 화면까지 번지지 않게 막는 것이 컨테이너의 일입니다.",
      },
      {
        icon: "sync",
        id: "container",
        label: "OrderTableContainer",
        shortLabel: "주문 표 컨테이너",
        sublabel: "조회 · 필터 · 정렬",
        kind: "core",
        col: 1,
        row: 0,
        colSpan: 2,
        detail:
          "서버를 부르고, 걸러 내고, 정렬하고, 로딩과 오류를 관리합니다. 그린 것이 거의 없고 거의 전부 판단입니다.",
      },
      {
        icon: "file",
        id: "detail",
        label: "OrderDetailPage",
        shortLabel: "주문 상세",
        sublabel: "이미 데이터가 있음",
        kind: "inbound",
        col: 3,
        row: 0,
        detail:
          "자기 응답에 '같은 고객의 다른 주문'이 함께 들어 있습니다. 컨테이너를 거치지 않고 표에 바로 넘깁니다. 같은 표를 다른 출처로 쓸 수 있다는 것이 이 분리의 이득입니다.",
      },
      {
        icon: "contract",
        id: "props",
        label: "props 계약",
        sublabel: "orders · loading · error",
        kind: "store",
        col: 1,
        row: 1,
        colSpan: 2,
        detail:
          "두 쪽을 잇는 유일한 통로입니다. 여기에 서버 응답을 그대로 흘리면 분리한 의미가 없어집니다 — 표가 서버 모양에 묶이기 때문입니다.",
      },
      {
        icon: "table",
        id: "table",
        label: "OrderTable",
        shortLabel: "주문 표",
        sublabel: "받은 값만 그림",
        kind: "domain",
        col: 1,
        row: 2,
        colSpan: 2,
        detail:
          "배열을 표로 그립니다. 그 배열이 서버에서 왔는지, 부모가 들고 있던 것인지, 테스트가 적어 넣은 것인지 구분하지 못합니다. 그래서 세 곳 모두에서 쓰입니다.",
      },
      {
        icon: "test",
        id: "fixture",
        label: "디자인 검수 화면",
        shortLabel: "검수 화면",
        sublabel: "고정 배열",
        kind: "inbound",
        col: 0,
        row: 2,
        detail:
          "'재고 부족이 섞인 표', '주문이 하나도 없는 표' 같은 상황을 배열만 바꿔서 바로 봅니다. 서버가 그런 데이터를 주도록 만들 필요가 없습니다.",
      },
      {
        icon: "tag",
        id: "leaf",
        label: "StatusTag · Money",
        shortLabel: "상태 · 금액",
        sublabel: "표시 전용",
        kind: "store",
        col: 3,
        row: 2,
        detail:
          "프레젠테이셔널 컴포넌트가 import 하는 것은 자기보다 더 작은 표시용 조각뿐입니다. api 모듈을 import 하는 줄이 생기면 분리는 이미 깨진 것입니다.",
      },
    ],
    runtimeEdges: [
      { from: "container", to: "api", kind: "async", label: "조회" },
      { from: "api", to: "container", kind: "data", label: "응답" },
      { from: "container", to: "props", kind: "data", label: "화면용 모양으로" },
      { from: "props", to: "table", kind: "data" },
      { from: "detail", to: "table", kind: "data", label: "가진 배열 그대로" },
      { from: "fixture", to: "table", kind: "data", label: "고정 배열" },
      { from: "table", to: "leaf", kind: "data" },
    ],
    dependencyEdges: [
      { from: "container", to: "table", kind: "dependency" },
      { from: "detail", to: "table", kind: "dependency" },
      { from: "fixture", to: "table", kind: "dependency" },
      { from: "table", to: "leaf", kind: "dependency" },
    ],
    runtimeNote:
      "표에 값이 들어오는 경로가 세 갈래입니다 — 컨테이너를 거친 서버 데이터, 다른 화면이 이미 가진 배열, 검수용 고정 배열. 표는 세 경로를 구분하지 못하고, 구분할 필요도 없습니다. 이것이 '그리는 쪽은 값이 어디서 왔는지 묻지 않는다'의 실제 모습입니다.",
    dependencyNote:
      "import 는 언제나 쓰는 쪽에서 그리는 쪽으로만 갑니다. OrderTable 은 OrderTableContainer 를 모르고, api 모듈도 모릅니다. 표가 api 를 import 하는 줄이 하나라도 생기면 세 갈래 중 두 갈래가 막힙니다 — 그 순간 분리는 이름만 남습니다.",
    groups: [
      {
        shortLabel: "데이터 준비",
        label: "바깥과 말하는 쪽",
        fromCol: 0,
        toCol: 2,
        fromRow: 0,
        toRow: 0,
        tone: "core",
      },
      {
        shortLabel: "표시",
        label: "그리기만 하는 쪽",
        fromCol: 0,
        toCol: 3,
        fromRow: 2,
        toRow: 2,
        tone: "domain",
      },
    ],
    altText:
      "4열 3행 그림입니다. 위쪽 줄에 서버 API, 조회와 필터를 맡는 OrderTableContainer, 그리고 이미 데이터를 가진 OrderDetailPage 가 있습니다. 가운데 줄에 props 계약이 있고, 아래 줄에 OrderTable 이 있으며 그 양옆에 디자인 검수 화면과 표시 전용 조각들이 있습니다. 표로 값이 들어오는 경로는 컨테이너·상세 화면·검수 화면 세 갈래이고, import 는 모두 쓰는 쪽에서 표 방향으로만 향합니다.",
  },

  flow: [
    {
      action: "서버에서 주문 조회",
      trace: [["container", "api"], ["api", "container"]],
      id: "fetch",
      title: "컨테이너가 서버를 부릅니다",
      actor: "OrderTableContainer",
      what: "필터 값으로 주문을 조회하고, 그동안 loading 을 true 로 둡니다.",
      data: "{ mallId, status } → 질의 문자열 → 서버 응답 { order_no, mall_cd, ... }.",
      codeLocation: "containers/OrderTableContainer.jsx",
      failure:
        "오류를 잡지 않고 그냥 두면 화면은 영원히 '불러오는 중'에 머뭅니다. 로딩을 끄는 자리는 성공과 실패 모두에 있어야 합니다.",
      highlight: "container",
    },
    {
      action: "표에 맞게 응답 변환",
      trace: [["container", "props"]],
      id: "translate",
      title: "서버 모양을 화면 모양으로 바꿉니다",
      actor: "OrderTableContainer",
      what: "order_no 를 id 로, mall_cd 를 mallName 으로 옮기고, 숨긴 주문을 걸러 내고 최신순으로 정렬합니다.",
      data: "서버 응답 배열 → 화면이 쓰는 배열.",
      codeLocation: "컨테이너 안의 변환 부분, 또는 별도의 매퍼 함수",
      failure:
        "이 번역을 건너뛰고 응답을 그대로 넘기면, 서버가 필드 이름을 바꿀 때 표까지 고쳐야 합니다. 분리는 했지만 결합은 그대로 남습니다.",
      highlight: "props",
    },
    {
      action: "props로 배열 전달",
      trace: [["props", "table"]],
      id: "pass",
      title: "값이 계약을 통해 넘어갑니다",
      actor: "props",
      what: "orders·loading·error 세 가지만 넘깁니다. 컨테이너의 내부 사정은 넘어가지 않습니다.",
      data: "{ orders: Order[], loading: boolean, error: string | null }.",
      codeLocation: "컨테이너가 표를 그리는 한 줄",
      failure:
        "편의상 컨테이너의 상태 설정 함수까지 넘기면, 표가 컨테이너의 내부 구조를 알게 됩니다. 다른 부모 밑에서는 그 함수가 없어 터집니다.",
      highlight: "props",
    },
    {
      action: "상태와 금액 표시",
      trace: [["table", "leaf"]],
      id: "render",
      title: "표가 그립니다",
      actor: "OrderTable",
      what: "로딩이면 상태 메시지, 비어 있으면 안내 문구, 아니면 표를 그립니다.",
      data: "받은 배열 그대로. 더 가져오지도, 더 거르지도 않습니다.",
      codeLocation: "components/order/OrderTable.jsx",
      failure:
        "표 안에서 한 번 더 정렬하면 '정렬 기준'이 두 곳에 생깁니다. 컨테이너를 고쳐도 화면이 안 바뀌는 현상이 여기서 나옵니다.",
      highlight: "table",
    },
    {
      action: "상세와 검수 화면에서 표 재사용",
      trace: [["detail", "table"], ["fixture", "table"]],
      id: "reuse",
      title: "같은 표를 다른 출처가 씁니다",
      actor: "OrderDetailPage · 검수 화면",
      what: "컨테이너를 거치지 않고 자기가 가진 배열을 바로 넘깁니다.",
      data: "이미 받아 둔 배열, 또는 손으로 적은 고정 배열.",
      codeLocation: "pages/OrderDetailPage.jsx",
      failure:
        "표가 props 가 없을 때를 대비해 기본값으로 조회를 하도록 만들어 두면, 이 자리에서 불필요한 요청이 한 번 더 나갑니다.",
      highlight: "table",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      {
        path: "containers",
        depth: 1,
        kind: "dir",
        note: "바깥과 말하는 쪽. 서버 호출과 판단이 여기 모입니다.",
      },
      { path: "OrderTableContainer.jsx", depth: 2, kind: "file" },
      {
        path: "components",
        depth: 1,
        kind: "dir",
        note: "그리기만 하는 쪽. api 를 import 하지 않습니다.",
      },
      { path: "order/OrderTable.jsx", depth: 2, kind: "file" },
      { path: "ui/StatusTag.jsx", depth: 2, kind: "file" },
      {
        path: "api",
        depth: 1,
        kind: "dir",
        note: "서버와 말하는 코드. 컨테이너만 씁니다.",
      },
      { path: "orders.js", depth: 2, kind: "file" },
      {
        path: "mappers",
        depth: 1,
        kind: "dir",
        note: "서버 모양 ↔ 화면 모양 번역.",
      },
      { path: "toOrderRow.js", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "폴더를 containers 와 components 로 가른 이유",
        detail:
          "두 종류를 폴더로 갈라 두면 '이 파일은 fetch 를 해도 되는가'를 경로만 보고 답할 수 있습니다. 리뷰할 때도 components 아래에 import { fetchOrders } 가 보이면 그 자체로 신호가 됩니다.",
      },
      {
        title: "mappers 를 따로 둔 이유",
        detail:
          "서버 모양을 화면 모양으로 바꾸는 코드는 컨테이너 안에 두기 쉽지만, 떼어 두면 그 함수만 따로 테스트할 수 있고 여러 컨테이너가 함께 쓸 수 있습니다. 서버 응답이 바뀔 때 고칠 곳도 한 군데로 모입니다.",
      },
      {
        title: "api 를 컨테이너만 쓰도록 한 이유",
        detail:
          "'누가 서버를 부를 수 있는가'를 한 층으로 제한하면, 화면이 느린 이유를 찾을 때 뒤질 곳이 좁아집니다. 아무 컴포넌트나 부를 수 있으면 요청이 어디서 몇 번 나가는지 알 수 없습니다.",
      },
    ],
    alternatives:
      "폴더로 가르는 대신 파일 이름으로 가르는 구성도 흔합니다 — OrderTable.jsx 와 OrderTable.container.jsx 를 같은 폴더에 두는 식입니다. 기능 분할 설계(FSD)처럼 기능 폴더 안에서 ui 와 model 세그먼트로 가르는 방법도 있습니다. Redux 공식 FAQ 는 폴더 구성에 대해 \"Redux has no direct opinion on how your project should be structured\" 라고 적으면서 여러 방식을 나열하고, 그중 기능 폴더 방식을 권합니다.",
    caveat:
      "폴더를 갈랐다고 분리가 지켜지는 것은 아닙니다. components/OrderTable.jsx 안에 useEffect 와 fetch 가 한 줄이라도 생기면 그 표는 더 이상 세 곳에서 쓸 수 없고, 폴더 이름은 그 사실을 숨깁니다. 실제로 막으려면 'components 아래에서는 api 를 import 할 수 없다'를 린트 규칙으로 고정해야 합니다.",
  },

  code: {
    intro:
      "앞의 나쁜 예 — 스스로 조회하는 표 — 를 둘로 가릅니다. React 예제는 컨테이너 컴포넌트와 표 컴포넌트를 따로 두고, Vue 예제는 같은 분리를 단일 파일 컴포넌트 두 개로 합니다. 두 예제 모두 표 쪽에는 서버를 부르는 코드가 한 줄도 없습니다.",
    howToRun:
      "React 예제는 OrderTableContainer 를 화면에 놓으면 조회가 일어나고, OrderTable 은 배열만 받습니다. 표만 따로 보려면 배열을 직접 넘기면 됩니다 — 서버가 없어도 됩니다. Vue 예제도 같습니다. api 모듈은 두 예제가 같은 모양이며, 실제 서버 대신 고정 배열을 돌려주도록 바꿔도 화면은 그대로 돕니다.",
    tracks: [
      {
        id: "react",
        label: "React",
        stack: "React 19 · JavaScript (JSX)",
        files: [
          {
            path: "containers/OrderTableContainer.jsx",
            lang: "jsx",
            highlightLines: [19, 22, 38, 40, 41, 42, 46, 47],
            highlightNote:
              "이 파일이 바깥 세상을 혼자 떠안는 부분과, 그 결과를 표가 쓰기 좋은 모양으로 바꿔 넘기는 부분입니다.",
            code: `import { useEffect, useState } from 'react';
import { fetchOrders } from '../api/orders';
import { toOrderRow } from '../mappers/toOrderRow';
import { OrderTable } from '../components/order/OrderTable';

export function OrderTableContainer({ mallId, status }) {
  const [state, setState] = useState({
    rows: [],
    loading: true,
    error: null,
  });
  // 서버 호출, 로딩, 오류 — 바깥 세상과 얽힌 것은 전부 이 파일에 있습니다.
  // 아래 OrderTable 에는 이런 코드가 한 줄도 없습니다.

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));

    fetchOrders({ mallId, status })
      .then((data) => {
        if (cancelled) return;
        setState({ rows: prepare(data.orders), loading: false, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        // 실패해도 로딩은 반드시 꺼야 합니다.
        setState({ rows: [], loading: false, error: err.message });
      });

    return () => {
      cancelled = true;
    };
  }, [mallId, status]);

  // 무엇을 걸러 내고 어떤 순서로 둘지는 "판단"입니다.
  // 표가 아니라 여기서 끝냅니다. 표가 한 번 더 정렬하면
  // 정렬 기준이 두 곳에 생겨, 여기를 고쳐도 화면이 안 바뀝니다.
  function prepare(orders) {
    return orders
      .filter((o) => !o.hidden_yn)
      .sort((a, b) => b.placed_at - a.placed_at)
      .map(toOrderRow); // 서버 모양 → 화면 모양
  }

  return (
    <OrderTable
      rows={state.rows}
      loading={state.loading}
      error={state.error}
    />
  );
}`,
            does:
              "주문을 조회하고, 숨긴 주문을 걸러 내고, 최신순으로 정렬하고, 서버 모양을 화면 모양으로 바꿔 표에 넘깁니다.",
            connects:
              "api/orders.js 와 mappers/toOrderRow.js 를 쓰고, 결과를 components/order/OrderTable.jsx 에 props 로 넘깁니다.",
            principle:
              "바깥 세상과 얽힌 것이 전부 한 파일에 모여 있습니다. 서버 주소가 바뀌거나 필터 규칙이 바뀌면 여는 파일이 이것 하나로 정해집니다.",
            production:
              "요청 취소를 cancelled 플래그로 흉내 냈습니다. 실제로는 AbortController 를 쓰거나 서버 상태 라이브러리에 맡깁니다. 재시도, 오류 종류 구분, 빈 결과와 오류의 구별도 빠져 있습니다.",
          },
          {
            path: "components/order/OrderTable.jsx",
            lang: "jsx",
            highlightLines: [5, 6, 7],
            highlightNote:
              "import 목록에 api 도 fetch 도 없다는 점입니다. 이 목록이 짧다는 사실 자체가 이 표를 여러 곳에서 쓸 수 있다는 보증입니다.",
            code: `// import 는 자기보다 더 작은 표시용 조각뿐입니다.
// api 를 import 하는 줄이 하나라도 생기면
// 이 표는 "서버가 있어야만 쓸 수 있는 표"가 되고,
// 주문 상세와 디자인 검수 화면에서는 쓸 수 없게 됩니다.
import { StatusTag } from '../ui/StatusTag';
import { Money } from '../ui/Money';
import { StockBadge } from '../ui/StockBadge';

export function OrderTable({ rows, loading, error }) {
  if (loading) {
    return <p role="status">주문을 불러오는 중입니다.</p>;
  }

  if (error) {
    // 오류 "문구"는 화면의 일이고,
    // 오류가 "났다는 사실"은 컨테이너가 알려 줍니다.
    return (
      <p role="alert">
        주문을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
      </p>
    );
  }

  if (rows.length === 0) {
    return <p>조건에 맞는 주문이 없습니다.</p>;
  }

  return (
    <table>
      <caption className="sr-only">주문 목록</caption>
      <thead>
        <tr>
          <th scope="col">주문번호</th>
          <th scope="col">쇼핑몰</th>
          <th scope="col">금액</th>
          <th scope="col">상태</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>{row.id}</td>
            <td>{row.mallName}</td>
            <td>
              <Money amount={row.totalAmount} />
              {row.short ? <StockBadge /> : null}
            </td>
            <td>
              <StatusTag status={row.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}`,
            does:
              "받은 배열을 표로 그립니다. 로딩·오류·빈 목록 세 가지 상황의 화면도 여기서 정합니다.",
            connects:
              "props 로 rows·loading·error 를 받습니다. 아래로는 StatusTag·Money·StockBadge 를 씁니다. 위로 가는 import 는 없습니다.",
            principle:
              "같은 props 를 받으면 어디에 놓여도 같은 화면이 나옵니다. 그래서 컨테이너 밑, 주문 상세 밑, 검수 화면 밑 세 곳에서 같은 파일이 쓰입니다.",
            production:
              "표의 접근성은 더 필요합니다 — 정렬 가능한 열의 aria-sort, 결과 수가 바뀌었을 때 알려 주는 라이브 영역 등입니다. 또 오류 문구를 하나로 고정했는데, 실제로는 권한 없음과 서버 오류를 다르게 안내하는 편이 낫습니다.",
          },
          {
            path: "mappers/toOrderRow.js",
            lang: "javascript",
            highlightLines: [11, 12, 13, 14, 15],
            highlightNote:
              "서버 필드 이름이 화면으로 새지 않도록 막는 한 줄짜리 경계입니다. 이 파일이 없으면 서버가 이름을 바꿀 때 표까지 고쳐야 합니다.",
            code: `'use strict';

/**
 * 서버 응답 한 건을 표가 쓰는 모양으로 바꿉니다.
 * 이 함수가 유일한 번역 지점입니다. order_no 라는 이름은
 * 여기까지만 존재하고, 표와 그 아래 조각들은 id 만 압니다.
 * 서버가 필드 이름을 바꾸면 고칠 곳은 이 파일 하나입니다.
 */
function toOrderRow(dto) {
  return {
    id: dto.order_no,
    mallName: dto.mall_nm,
    totalAmount: dto.total_amt,
    status: dto.ord_stat,
    short: (dto.lines ?? []).some((l) => l.stock_qty < l.ord_qty),
  };
}

module.exports = { toOrderRow };`,
            does:
              "서버 응답 한 건을 표가 쓰는 필드 이름과 계산된 값으로 바꿉니다.",
            connects:
              "컨테이너가 부릅니다. 표는 이 파일의 존재를 모르고, 결과 모양만 압니다.",
            principle:
              "props 계약이 서버 응답과 같지 않다는 것이 핵심입니다. 같게 두면 분리는 했지만 결합은 그대로 남습니다.",
            production:
              "응답이 기대한 모양인지 검증하는 코드가 없습니다. 실제로는 스키마 검증을 붙여, 서버가 약속을 어겼을 때 화면이 아니라 이 지점에서 드러나게 만듭니다.",
          },
        ],
      },
      {
        id: "vue",
        label: "Vue",
        stack: "Vue 3 · JavaScript · <script setup>",
        files: [
          {
            path: "containers/OrderTableContainer.vue",
            lang: "vue",
            highlightLines: [18, 27, 30, 42, 46, 51],
            highlightNote:
              "React 예제와 같은 자리에 같은 책임이 있다는 점입니다. 이 분리는 라이브러리의 기능이 아니라 파일을 나누는 규칙입니다.",
            code: `<script setup>
import { ref, watchEffect } from 'vue';
import { fetchOrders } from '../api/orders';
import { toOrderRow } from '../mappers/toOrderRow';
import OrderTable from '../components/order/OrderTable.vue';

const props = defineProps({
  mallId: { type: String, required: true },
  status: { type: String, required: true },
});

// 바깥 세상은 여기까지만 들어옵니다.
// OrderTable.vue 에는 fetch 도 api import 도 없습니다.
const rows = ref([]);
const loading = ref(true);
const error = ref(null);

watchEffect((onCleanup) => {
  let cancelled = false;
  onCleanup(() => {
    cancelled = true;
  });

  loading.value = true;
  error.value = null;

  fetchOrders({ mallId: props.mallId, status: props.status })
    .then((data) => {
      if (cancelled) return;
      rows.value = prepare(data.orders);
      loading.value = false;
    })
    .catch((err) => {
      if (cancelled) return;
      // 성공·실패 양쪽에서 로딩을 끕니다.
      rows.value = [];
      error.value = err.message;
      loading.value = false;
    });
});

function prepare(orders) {
  return orders
    .filter((o) => !o.hidden_yn)
    .sort((a, b) => b.placed_at - a.placed_at)
    .map(toOrderRow);
}
</script>

<template>
  <OrderTable :rows="rows" :loading="loading" :error="error" />
</template>`,
            does:
              "React 예제의 컨테이너와 같은 일을 합니다. 조회·필터·정렬·번역을 끝내고 표에 넘깁니다.",
            connects:
              "api/orders.js 와 mappers/toOrderRow.js 를 쓰고, OrderTable.vue 에 props 로 넘깁니다.",
            principle:
              "템플릿이 한 줄입니다. 컨테이너가 거의 그리지 않는다는 사실이 그대로 보입니다.",
            production:
              "watchEffect 로 조회하는 것은 예제용입니다. 실제로는 요청 취소와 재시도를 다루는 라이브러리를 씁니다.",
          },
          {
            path: "components/order/OrderTable.vue",
            lang: "vue",
            highlightLines: [8, 9, 10, 11],
            highlightNote:
              "받는 값의 목록이 곧 이 분리의 경계라는 점입니다. 여기에 mallId 같은 조회 조건이 끼어들면 표가 다시 조회에 묶입니다.",
            code: `<script setup>
import StatusTag from '../ui/StatusTag.vue';
import Money from '../ui/Money.vue';
import StockBadge from '../ui/StockBadge.vue';

// 받는 것이 전부입니다. 조회 조건(mallId, status)은 받지 않습니다.
// 받기 시작하면 "조회할 줄 아는 표"로 되돌아갑니다.
defineProps({
  rows: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  error: { type: String, default: null },
});
</script>

<template>
  <p v-if="loading" role="status">주문을 불러오는 중입니다.</p>

  <p v-else-if="error" role="alert">
    주문을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
  </p>

  <p v-else-if="rows.length === 0">조건에 맞는 주문이 없습니다.</p>

  <table v-else>
    <caption class="sr-only">주문 목록</caption>
    <thead>
      <tr>
        <th scope="col">주문번호</th>
        <th scope="col">쇼핑몰</th>
        <th scope="col">금액</th>
        <th scope="col">상태</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.id">
        <td>{{ row.id }}</td>
        <td>{{ row.mallName }}</td>
        <td>
          <Money :amount="row.totalAmount" />
          <StockBadge v-if="row.short" />
        </td>
        <td><StatusTag :status="row.status" /></td>
      </tr>
    </tbody>
  </table>
</template>`,
            does:
              "받은 배열을 표로 그립니다. 로딩·오류·빈 목록 화면도 함께 정합니다.",
            connects:
              "부모가 넘긴 rows·loading·error 만 받습니다. 아래로는 표시용 조각 셋을 씁니다.",
            principle:
              "defineProps 에 적힌 목록이 그대로 계약입니다. 여기 적히지 않은 것은 이 표가 모르는 것이고, 모르는 만큼 여러 곳에서 쓰입니다.",
            production:
              "스타일을 생략했습니다. 실제 단일 파일 컴포넌트에서는 <style scoped> 로 이 컴포넌트에만 닿는 CSS 를 함께 둡니다.",
          },
        ],
      },
    ],
    omitted: [
      "요청 취소의 제대로 된 구현 — AbortController",
      "오류 종류 구분 — 권한 없음과 서버 오류를 다르게 안내하기",
      "응답 스키마 검증",
      "정렬·필터를 주소(쿼리 스트링)에 남기는 처리",
      "표의 완전한 접근성 — aria-sort, 결과 수 안내",
    ],
  },

  changes: [
    {
      id: "reuse-detail",
      label: "상세 화면 재사용",
      trigger: "주문 상세에서 '같은 고객의 다른 주문'을 같은 표로 보여 주세요.",
      before:
        "컨테이너가 주문을 조회해 행 데이터로 변환합니다. 상세 화면은 같은 형식의 행 목록을 이미 가지고 있습니다.",
      impactPoint:
        "상세 화면에서 OrderTable에 행 데이터를 바로 전달해 중복 조회를 피합니다.",
      touched: [
        {
          path: "pages/OrderDetailPage.jsx",
          why: "응답에 들어 있던 배열을 toOrderRow 로 바꿔 표에 넘깁니다.",
        },
      ],
      untouched: [
        { path: "components/order/OrderTable.jsx", why: "값이 어디서 왔는지 모릅니다." },
        {
          path: "containers/OrderTableContainer.jsx",
          why: "이 화면에서는 쓰이지 않습니다.",
        },
      ],
      caveat:
        "두 화면이 같은 열 구성을 원한다는 가정입니다. 상세에서는 '쇼핑몰 열을 빼 달라'가 오면 표가 열 구성을 props 로 받기 시작하고, 받을 것이 늘수록 표는 다시 복잡해집니다.",
      condition:
        "표가 조회 조건을 받지 않을 때 성립합니다. mallId 를 받는 순간 이 재사용 경로가 막힙니다.",
      versus:
        "가르지 않았다면 상세 화면에서 같은 조회가 한 번 더 나가거나, 표 안에 'orders 를 받으면 조회하지 않는다'는 분기를 넣어야 했습니다.",
    },
    {
      id: "server-rename",
      label: "응답 필드 변경",
      trigger: "서버가 주문번호 필드 이름을 order_no 에서 orderNumber 로 바꿉니다.",
      before: "서버의 order_no 필드를 toOrderRow가 id로 바꿉니다. 표와 상세 화면은 변환된 id만 읽습니다.",
      impactPoint:
        "응답을 행으로 변환하는 함수에서 주문번호를 읽는 필드만 교체합니다.",
      touched: [
        { path: "mappers/toOrderRow.js", why: "읽는 필드 이름을 바꿉니다." },
      ],
      untouched: [
        { path: "components/order/OrderTable.jsx", why: "id 만 압니다." },
        { path: "components/ui/StatusTag.jsx", why: "상태 코드만 압니다." },
        { path: "pages/OrderDetailPage.jsx", why: "같은 매퍼를 씁니다." },
      ],
      caveat:
        "번역 지점이 실제로 한 곳일 때만 성립합니다. 편의상 몇 군데서 응답 객체를 직접 읽고 있었다면 그만큼 찾아야 하고, 그 사실은 보통 화면이 깨진 뒤에 알게 됩니다.",
      condition:
        "props 계약이 서버 응답과 다를 때 생기는 이득입니다. 같게 두면 분리해도 이 이득은 없습니다.",
      versus:
        "표가 응답을 그대로 받았다면 표·상세·검수 화면을 모두 고쳐야 했습니다.",
    },
    {
      id: "to-server-state",
      label: "조회 방식 변경",
      trigger: "조회 코드를 서버 상태 라이브러리로 옮깁니다.",
      before:
        "컨테이너가 useEffect·useState 로 조회·로딩·오류·취소를 직접 다뤘습니다.",
      impactPoint:
        "컨테이너에서 조회 훅을 호출하고 그 결과를 표가 받던 행·로딩·오류 형식에 맞춰 전달합니다.",
      touched: [
        {
          path: "containers/OrderTableContainer.jsx",
          why: "useEffect 더미를 훅 호출로 바꿉니다. 넘기는 props 는 그대로입니다.",
        },
      ],
      untouched: [
        { path: "components/order/OrderTable.jsx", why: "계약이 그대로입니다." },
        { path: "mappers/toOrderRow.js", why: "번역 규칙은 변하지 않습니다." },
      ],
      caveat:
        "이 변경 뒤에는 컨테이너가 훅 한 줄과 props 전달만 남아, '이 파일이 굳이 필요한가'라는 질문이 생깁니다. 실제로 많은 프로젝트가 이 지점에서 컨테이너 파일을 없애고 페이지가 직접 훅을 부르게 바꿉니다.",
      condition:
        "조회 방식이 바뀌어도 props 계약이 그대로일 때 성립합니다. 라이브러리의 상태 객체를 그대로 표에 넘기면 깨집니다.",
      versus:
        "가르지 않았다면 조회 방식 변경이 표의 렌더링 코드와 같은 파일에서 일어나, 디자인 회귀 위험을 함께 떠안아야 했습니다.",
    },
  ],

  pros: [
    {
      claim: "같은 화면을 여러 데이터 출처가 함께 씁니다",
      because:
        "그리는 쪽이 값의 출처를 모르므로, 서버·부모가 가진 배열·고정 배열이 모두 같은 자리에 꽂힙니다.",
      unless:
        "그리는 쪽이 조회 조건을 받기 시작하면 사라집니다. 받는 값의 목록을 지키는 것이 이 이점을 지키는 일입니다.",
    },
    {
      claim: "서버 변경이 화면까지 번지지 않습니다",
      because:
        "번역 지점이 한 곳이고, 화면은 번역된 모양만 압니다.",
      unless:
        "props 계약을 서버 응답과 똑같이 두면 아무 보호도 되지 않습니다. 가르기만 하고 번역하지 않으면 결합은 남습니다.",
    },
    {
      claim: "디자인을 확인하기 쉬워집니다",
      because:
        "값 몇 개를 적어 넘기면 되므로, 빈 목록·오류·재고 부족이 섞인 상태를 서버 없이 바로 띄울 수 있습니다.",
      unless:
        "그리는 쪽에 전역 상태나 라우터 같은 바깥 의존이 남아 있으면 그만큼 준비할 것이 늘어납니다.",
    },
    {
      claim: "리뷰할 때 신호가 분명합니다",
      because:
        "폴더 경로만 보고 '이 파일이 서버를 불러도 되는가'를 답할 수 있습니다.",
      unless:
        "규칙이 린트로 고정되어 있지 않으면, 바쁜 날 한 줄이 들어오고 아무도 모르게 넘어갑니다.",
    },
  ],

  cons: [
    {
      claim: "파일과 이름이 두 배로 늘어납니다",
      because:
        "한 화면 조각마다 컨테이너와 표시용이 따로 생기고, 이름도 두 개씩 지어야 합니다.",
      unless:
        "재사용되지 않는 조각에는 그 비용만 남습니다. 실제로 여러 출처에서 쓰일 것에만 적용하는 편이 낫습니다.",
    },
    {
      claim: "값을 그냥 넘기기만 하는 층이 생깁니다",
      because:
        "컨테이너가 훅 한 줄과 props 전달만 하는 껍데기가 되기 쉽습니다. 특히 서버 상태 라이브러리를 쓰면 더 그렇습니다.",
      unless:
        "컨테이너가 실제로 판단(걸러 내기, 정렬, 여러 응답 합치기)을 할 때는 의미가 남습니다. 그렇지 않다면 페이지가 직접 훅을 부르는 편이 간단합니다.",
    },
    {
      claim: "어디까지가 '표시'인지 모호합니다",
      because:
        "'비어 있으면 안내 문구를 띄운다'는 표시인가 판단인가 같은 질문이 계속 생깁니다. 팀마다 답이 다릅니다.",
      unless:
        "경계를 'props 바깥의 세상을 아는가'로 잡으면 비교적 분명해집니다. 서버·라우터·전역 상태를 알면 컨테이너입니다.",
    },
    {
      claim: "훅이 생긴 뒤로 필요가 줄었습니다",
      because:
        "데이터 가져오기를 커스텀 훅으로 떼면 파일을 나누지 않고도 같은 효과의 상당 부분을 얻습니다.",
      unless:
        "'서버 없이 이 화면을 띄울 수 있는가'가 중요할 때는 여전히 파일을 가르는 쪽이 확실합니다. 훅을 부르는 컴포넌트는 그 훅 없이 못 띄웁니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "같은 화면 조각을 여러 데이터 출처가 쓸 때",
        why: "이 분리가 풀려고 만들어진 바로 그 상황입니다.",
      },
      {
        case: "디자인 시스템이나 컴포넌트 카탈로그를 운영할 때",
        why:
          "카탈로그에 올리려면 값만 넘겨 띄울 수 있어야 합니다. 서버를 부르는 컴포넌트는 올릴 수 없습니다.",
      },
      {
        case: "디자이너·퍼블리셔와 개발자가 다른 파일을 만질 때",
        why: "충돌 지점이 줄고, 서로의 변경이 상대의 영역을 깨뜨릴 확률이 낮아집니다.",
      },
    ],
    overkillWhen: [
      {
        case: "한 자리에서만 쓰이는 화면일 때",
        why:
          "파일 두 개와 이름 두 개가 늘 뿐입니다. 재사용이 없으면 가르는 이유도 없습니다.",
      },
      {
        case: "컨테이너가 훅 한 줄만 부를 때",
        why:
          "그 파일은 값을 넘겨 주는 일 말고는 하는 일이 없습니다. 페이지가 직접 훅을 부르는 편이 짧고 분명합니다.",
      },
      {
        case: "모든 컴포넌트에 기계적으로 적용할 때",
        why:
          "StatusTag 같은 조각에는 컨테이너가 있을 이유가 없습니다. 규칙을 전부에 적용하면 비용만 두 배가 됩니다.",
      },
    ],
    teamNeeds:
      "'그리는 쪽은 바깥 세상을 모른다'는 한 문장에 팀이 합의하고, 그것을 린트 규칙으로 고정해야 합니다. 합의만 있고 강제가 없으면 급한 날 한 줄이 들어오고, 그 뒤로는 아무도 어느 표가 서버 없이 뜨는지 알 수 없게 됩니다.",
    smallProjectCost:
      "화면이 몇 개 안 되고 재사용이 없다면 가르지 않는 편이 낫습니다. 대신 데이터 가져오기를 커스텀 훅으로 떼어 두면, 나중에 재사용이 필요해졌을 때 파일을 가르는 일이 쉬워집니다.",
  },

  misconceptions: [
    {
      claim: "이 패턴은 Dan Abramov 가 정리했고, 지금도 공식적으로 권장된다.",
      verdict: "조건부",
      explanation:
        "이 분리는 흔히 2015년 Dan Abramov 의 글에 연결되어 이야기됩니다. 다만 그 글은 Medium 에 있고 이 페이지를 쓰면서 열람할 수 없었으므로(요청이 403으로 거부되었습니다), 원문의 정확한 표현이나 이후 덧붙여진 단서가 있는지는 여기서 확인하지 못했습니다 — 그래서 아래 출처 목록에도 싣지 않았습니다. 확인할 수 있었던 것은 Redux 공식 FAQ 입니다. FAQ 는 폴더 구성 방식 중 하나로 \"actions\", \"constants\", \"reducers\", \"containers\", \"components\" 폴더를 나누는 방식을 '나열'할 뿐, 프레젠테이셔널·컨테이너라는 개념을 설명하거나 권하지 않습니다. 오히려 기능 폴더와 슬라이스 방식을 권합니다.",
    },
    {
      claim: "컨테이너는 상태를 가지고 프레젠테이셔널은 상태가 없어야 한다.",
      verdict: "아니요",
      explanation:
        "그리는 쪽도 자기만 쓰는 상태는 가질 수 있습니다 — 열고 닫는 토글, 입력 중인 글자 같은 것입니다. 경계는 '상태가 있느냐'가 아니라 '바깥 세상을 아느냐'입니다. 서버·라우터·전역 스토어를 아는 쪽이 컨테이너입니다. React 문서는 이 구분을 다른 말로 설명하는데, 중요한 정보가 props 로 정해지면 'controlled', 자기 지역 상태로 가지면 'uncontrolled' 라고 부르며 둘 중 하나가 항상 옳다고 말하지 않습니다.",
    },
    {
      claim: "폴더를 containers 와 components 로 나누면 분리가 지켜진다.",
      verdict: "아니요",
      explanation:
        "components 아래 파일에 fetch 한 줄이 들어가면 그 순간 그 컴포넌트는 서버 없이 띄울 수 없게 되고, 폴더 이름은 그 사실을 숨깁니다. 분리를 실제로 지키는 것은 폴더가 아니라 'components 는 api 를 import 할 수 없다'를 빌드에서 막는 규칙입니다. 이것은 백엔드에서 패키지를 나눠 놓고 ArchUnit 으로 고정하는 것과 같은 이야기입니다.",
    },
    {
      claim: "훅이 생겼으니 이 패턴은 더 이상 쓸 이유가 없다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "데이터 가져오기를 커스텀 훅으로 떼면 파일을 가르지 않고도 비슷한 정리 효과를 얻습니다. 그래서 컨테이너 '파일'을 따로 두는 일은 분명 줄었습니다. 다만 훅을 부르는 컴포넌트는 그 훅 없이 띄울 수 없으므로, '서버 없이 이 화면을 그대로 보여 줄 수 있는가'가 중요한 경우 — 컴포넌트 카탈로그, 디자인 검수, 여러 출처에서 같은 표를 쓰는 경우 — 에는 파일을 가르는 쪽이 여전히 확실합니다.",
    },
  ],

  related: [
    {
      slug: "component-based",
      relation: "전제. 먼저 조각으로 쪼개야 두 종류로 가를 수 있습니다.",
    },
    {
      slug: "server-state",
      relation:
        "다음에 읽기 좋습니다. 컨테이너가 하던 일의 대부분을 라이브러리가 대신하게 됩니다.",
    },
    {
      slug: "feature-sliced",
      relation:
        "확장. 같은 분리를 폴더가 아니라 기능 안의 세그먼트(ui / model)로 표현합니다.",
    },
    {
      slug: "layered",
      relation:
        "다른 영역의 같은 생각. 표현 계층과 업무 계층을 가르고 의존 방향을 고정하는 것과 발상이 같습니다.",
    },
    {
      slug: "hexagonal",
      relation:
        "다른 영역의 같은 생각. 안쪽이 바깥을 모르게 하고, 바깥이 안쪽의 계약에 맞추는 구조입니다.",
    },
  ],

  takeaways: [
    "바깥 세상(서버·라우터·전역 상태)을 아는 쪽과 받은 값만 그리는 쪽을 가릅니다. 기준은 '상태가 있느냐'가 아니라 '바깥을 아느냐'입니다.",
    "props 계약을 서버 응답과 다르게 두어야 의미가 생깁니다. 응답을 그대로 넘기면 가르기만 하고 결합은 남습니다.",
    "가장 큰 이득은 '같은 화면을 다른 출처로도 띄울 수 있다'는 것입니다 — 서버, 부모가 가진 배열, 검수용 고정 배열.",
    "폴더 이름이 규칙을 지켜 주지 않습니다. import 금지를 린트로 고정해야 실제로 지켜집니다.",
    "컨테이너가 훅 한 줄만 부르는 껍데기가 되었다면, 그 파일은 없애는 편이 낫습니다.",
  ],

  quiz: [
    {
      question:
        "표를 OrderTableContainer 와 OrderTable 로 갈랐는데, 서버가 필드 이름을 바꾸자 OrderTable 도 고쳐야 했습니다. 무엇이 잘못됐을까요?",
      options: [
        "컨테이너가 상태를 너무 많이 가지고 있어서",
        "표가 서버 응답 객체를 그대로 props 로 받고 있어서 — 번역 지점이 없었기 때문",
        "폴더를 나누지 않아서",
        "표에도 useState 가 있어서",
      ],
      answerIndex: 1,
      explanation:
        "파일을 갈라도 props 계약이 서버 응답과 똑같으면 결합은 그대로 남습니다. 서버 모양을 화면 모양으로 바꾸는 번역 지점이 있어야, 서버 변경이 그 한 파일에서 멈춥니다. 가르는 것과 번역하는 것은 다른 일입니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항 변경 시뮬레이션",
    },
    {
      question:
        "다음 중 '프레젠테이셔널 컴포넌트에 있어도 괜찮은 것'은 무엇일까요?",
      options: [
        "주문을 조회하는 fetch 호출",
        "전역 스토어에서 현재 사용자 정보를 읽는 코드",
        "아코디언이 열려 있는지를 나타내는 자기만의 상태",
        "라우터에서 현재 쿼리 스트링을 읽는 코드",
      ],
      answerIndex: 2,
      explanation:
        "경계는 '상태가 있느냐'가 아니라 '바깥 세상을 아느냐'입니다. 자기 안에서만 쓰이고 바깥과 무관한 상태 — 열림 여부, 입력 중인 글자 — 는 그리는 쪽에 있어도 재사용을 막지 않습니다. 반면 서버·전역 스토어·라우터를 아는 순간 그 컴포넌트는 그 환경 없이 띄울 수 없게 됩니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "Redux 공식 FAQ 가 코드 구성에 대해 실제로 말하는 것은 무엇일까요?",
      options: [
        "프레젠테이셔널·컨테이너 분리를 공식 권장 사항으로 제시합니다",
        "프로젝트 구조에 직접적인 의견이 없다고 밝히면서 여러 방식을 나열하고, 기능 폴더와 슬라이스 방식을 권합니다",
        "containers 폴더를 반드시 만들어야 한다고 적습니다",
        "코드 구성에 대해서는 아무 언급이 없습니다",
      ],
      answerIndex: 1,
      explanation:
        "FAQ 는 Redux 가 프로젝트 구조에 직접적인 의견이 없다고 밝히고, Rails 식(actions·constants·reducers·containers·components 폴더), 도메인별 기능 폴더, Ducks/슬라이스를 나열합니다. 그리고 한 기능의 Redux 로직을 한 슬라이스 파일에 모으는 기능 폴더 방식을 특정해 권합니다. 'containers'는 거기서 폴더 이름으로 한 번 등장할 뿐, 개념으로 설명되지 않습니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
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
      title: "Redux FAQ: Code Structure",
      author: "Redux 공식 문서 (redux.js.org)",
      url: "https://redux.js.org/faq/code-structure",
      helpsWith: "Redux가 특정 폴더 구성을 강제하지 않는 이유와 기능별 파일 구성을 설명합니다.",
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
  ],
};
