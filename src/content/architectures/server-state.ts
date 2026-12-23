import type { Architecture } from "../types";

export const serverState: Architecture = {
  slug: "server-state",
  title: "서버 상태 분리",
  englishTitle: "Server State",
  domain: "frontend",
  category: "state",
  difficulty: "core",
  concern: "pattern",
  readingMinutes: 18,

  oneLiner:
    "서버에 원본이 있는 데이터를 화면이 만든 값과 구분해서, '저장하는 것'이 아니라 '잠시 빌려 둔 사본'으로 다루는 방식입니다.",
  solves:
    "서버에서 받은 데이터를 전역 스토어에 넣어 두고 직접 관리하다 보면, 다시 가져오기·오래됨 판단·중복 요청 제거·로딩과 오류 표시를 화면마다 손으로 짜게 되고, 그 코드가 화면 수만큼 복제되는 상황을 해결합니다.",
  coreIdea:
    "상태를 두 종류로 나눕니다. 화면이 스스로 만든 값(필터, 열린 모달)은 내가 주인이고, 서버에서 온 값은 주인이 따로 있는 사본입니다. 사본에는 '얼마나 오래된 것인가'라는 질문이 따라붙고, 그 질문을 전담하는 캐시를 둡니다.",
  classificationNote:
    "이것은 특정 라이브러리를 쓰는 것이 아니라 '이 값의 주인이 누구인가'라는 구분입니다. 구분만 해도 설계가 달라지고, 도구는 그 구분을 거드는 수단입니다.",
  combinesWith: [
    {
      slug: "central-store",
      note: "역할 분담. 서버 데이터를 빼내면 스토어에는 화면이 만든 값만 남아 훨씬 작아집니다.",
    },
    {
      slug: "lifting-state",
      note: "구분. 끌어올리기는 '어디에 둘까'에 답하지만, 서버 데이터에는 '언제 다시 가져올까'라는 다른 질문이 붙습니다.",
    },
    {
      slug: "csr-spa",
      note: "전제가 되는 상황. 화면 전환마다 서버를 다시 부르는 구조에서 이 문제가 가장 크게 드러납니다.",
    },
  ],

  why: {
    scenario:
      "주문 목록을 전역 스토어에 넣어 두었습니다. 그런데 동료가 다른 자리에서 주문 상태를 바꾸면 내 화면에는 반영되지 않아 새로고침을 해야 합니다. 주문 상세로 들어갔다 나오면 목록을 또 불러오고, 목록 화면과 상단 배지가 동시에 뜨면 같은 요청이 두 번 나갑니다. 로딩 표시와 오류 처리는 화면마다 조금씩 다르게 짜여 있고, 요청이 실패했을 때 재시도하는 곳도 있고 안 하는 곳도 있습니다.",
    badCode: {
      lang: "javascript",
      caption:
        "서버 데이터를 직접 관리할 때 매번 다시 쓰게 되는 코드입니다. 화면이 늘어날 때마다 이 모양이 복제됩니다.",
      code: `function OrderListPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 여기까지가 "한 화면"의 비용입니다. 그리고 빠진 것들:
  // - 같은 요청이 두 화면에서 동시에 나가면 두 번 갑니다
  // - 다른 사람이 바꾼 내용은 새로고침해야 보입니다
  // - 실패했을 때 다시 시도하지 않습니다
  // - 상세에 갔다 오면 처음부터 다시 불러옵니다
  // - 주문을 확인하고 나서 목록을 다시 불러올 방법이 없습니다
}`,
    },
    painPoints: [
      {
        title: "같은 코드가 화면마다 복제됩니다",
        detail:
          "로딩·오류·취소 처리는 어느 화면에서나 필요하므로 그대로 복사됩니다. 복사본이 생기면 조금씩 달라지고, 어떤 화면은 취소 처리가 빠지고 어떤 화면은 오류를 삼킵니다.",
      },
      {
        title: "같은 데이터를 두 번 가져옵니다",
        detail:
          "목록 화면과 상단 배지가 같은 주문 데이터를 필요로 하면 요청이 두 번 나갑니다. 각자 자기 상태를 들고 있으므로, 둘이 서로 다른 시점의 데이터를 보여 줄 수도 있습니다.",
      },
      {
        title: "'얼마나 오래된 데이터인가'를 아무도 모릅니다",
        detail:
          "서버의 주문 상태는 내 화면과 무관하게 바뀝니다. 내가 들고 있는 사본이 10초 전 것인지 10분 전 것인지 기록하지 않으면, 다시 가져올 시점을 판단할 근거가 없습니다.",
      },
      {
        title: "데이터를 바꾼 뒤 무엇을 다시 가져와야 할지 모릅니다",
        detail:
          "주문을 확인하면 목록도, 배지도, 집계도 낡은 것이 됩니다. 어느 화면이 그 데이터를 들고 있는지 추적하지 않으면 전부 새로고침하거나, 일부만 갱신하고 나머지는 어긋난 채 두게 됩니다.",
      },
    ],
    resolution:
      "서버 데이터를 '내 상태'가 아니라 '남의 데이터의 사본'으로 봅니다. TanStack Query 공식 문서는 대부분의 전통적인 상태 관리 라이브러리가 클라이언트 상태에는 좋지만 비동기 또는 서버 상태를 다루는 데는 그렇지 못하다고 적고, 가져오기·캐싱·동기화·갱신을 전담하는 층을 제안합니다. 사본으로 보면 질문이 달라집니다 — '어디에 둘까'가 아니라 '언제 오래된 것으로 볼까', '언제 다시 가져올까', '바꾼 뒤 무엇을 무효로 할까'입니다.",
  },

  components: [
    {
      name: "질의 키 (Query key)",
      role:
        "이 데이터가 무엇인지 식별하는 이름입니다. 같은 키면 같은 데이터로 보고 캐시를 공유합니다.",
      notResponsibleFor: [
        "데이터를 가져오는 방법",
        "화면에 어떻게 보일지",
      ],
      connects:
        "캐시가 이 키로 항목을 찾습니다. 무효화도 이 키로 지목합니다.",
      inOms:
        "['orders', { status: 'PAID', page: 1 }] — 필터가 다르면 다른 데이터이므로 키에 포함합니다.",
    },
    {
      name: "가져오는 함수 (Query function)",
      role:
        "실제로 서버를 부르는 함수입니다. 언제 부를지는 이 함수가 정하지 않습니다.",
      notResponsibleFor: [
        "언제 호출될지 — 캐시가 정합니다",
        "로딩·오류 상태를 들고 있는 일",
      ],
      connects:
        "캐시가 필요할 때 부릅니다. 결과는 키에 묶여 저장됩니다.",
      inOms:
        "fetchOrders(filters) 하나입니다. 여러 화면이 같은 함수를 공유합니다.",
    },
    {
      name: "캐시 (Cache)",
      role:
        "가져온 데이터를 키별로 들고 있으면서, 언제 오래된 것으로 볼지와 언제 버릴지를 관리합니다.",
      notResponsibleFor: [
        "데이터의 의미 — 그냥 값으로 다룹니다",
        "화면을 그리는 일",
      ],
      connects:
        "여러 화면이 같은 키를 구독합니다. 한 번 가져온 데이터를 모두가 함께 봅니다.",
      inOms:
        "목록 화면과 배지가 같은 키를 쓰면 요청은 한 번만 나가고 둘 다 같은 값을 봅니다.",
    },
    {
      name: "신선도 (Stale / 오래됨)",
      role:
        "이 사본이 아직 믿을 만한지를 나타냅니다. TanStack Query 는 기본적으로 캐시된 데이터를 오래된 것으로 간주합니다.",
      notResponsibleFor: [
        "데이터를 지우는 일 — 그건 수거(garbage collection)의 몫입니다",
      ],
      connects:
        "오래된 것으로 표시된 데이터는 특정 사건이 일어날 때 다시 가져옵니다.",
      inOms:
        "주문 목록은 자주 바뀌므로 짧게, 쇼핑몰 목록은 거의 안 바뀌므로 길게 둘 수 있습니다.",
    },
    {
      name: "변경과 무효화 (Mutation · Invalidation)",
      role:
        "서버의 데이터를 바꾸고, 그로 인해 낡아진 키들을 지목해 다시 가져오게 합니다.",
      notResponsibleFor: [
        "어떤 화면이 그 데이터를 보고 있는지 아는 일 — 키로만 지목합니다",
      ],
      connects:
        "성공하면 관련 키를 무효로 표시합니다. 그 키를 쓰는 화면들이 자동으로 따라옵니다.",
      inOms:
        "주문 확인이 성공하면 ['orders'] 를 무효로 합니다. 목록·배지·집계가 전부 따라옵니다.",
    },
  ],

  diagram: {
    runtimeHeading: "같은 키를 구독하는 목록과 배지가 캐시 하나를 공유합니다.",
    dependencyHeading: "화면은 캐시를 통해 데이터를 읽고 요청 함수가 서버와 통신합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "server",
        id: "server",
        label: "서버",
        sublabel: "데이터의 주인",
        kind: "external",
        col: 3,
        row: 0,
        detail:
          "원본이 여기 있습니다. 내 화면과 무관하게 바뀌므로, 내가 들고 있는 것은 언제나 '그때의 사본'입니다.",
      },
      {
        icon: "download",
        id: "queryfn",
        label: "가져오는 함수",
        shortLabel: "요청 함수",
        sublabel: "fetchOrders(filters)",
        kind: "outbound",
        col: 2,
        row: 0,
        detail:
          "서버를 부르는 방법만 압니다. 언제 불릴지는 모릅니다 — 그 판단은 캐시가 합니다.",
      },
      {
        icon: "cache",
        id: "cache",
        label: "캐시",
        sublabel: "키 → 데이터 + 가져온 시각",
        kind: "core",
        col: 1,
        row: 1,
        colSpan: 2,
        detail:
          "같은 키를 쓰는 화면들이 하나의 항목을 공유합니다. 요청이 한 번만 나가고, 모두가 같은 값을 봅니다. 가져온 시각을 함께 기록하는 것이 핵심입니다.",
      },
      {
        icon: "tag",
        id: "key",
        label: "질의 키",
        sublabel: "['orders', filters]",
        kind: "store",
        col: 0,
        row: 1,
        detail:
          "이 데이터가 무엇인지 가리키는 이름입니다. 필터가 다르면 다른 데이터이므로 키에 포함해야 하고, 빠뜨리면 다른 조건의 결과가 섞입니다.",
      },
      {
        icon: "table",
        id: "list",
        label: "목록 화면",
        sublabel: "같은 키 구독",
        kind: "inbound",
        col: 0,
        row: 2,
        detail:
          "데이터를 '들고' 있지 않습니다. 키로 캐시에서 읽을 뿐입니다. 그래서 화면을 벗어났다 돌아와도 다시 받아 오지 않습니다.",
      },
      {
        icon: "bell",
        id: "badge",
        label: "상단 배지",
        sublabel: "같은 키 구독",
        kind: "inbound",
        col: 1,
        row: 2,
        detail:
          "같은 키를 쓰므로 목록과 같은 값을 봅니다. 둘이 다른 시점의 데이터를 보여 주는 일이 생기지 않습니다.",
      },
      {
        icon: "edit",
        id: "mutation",
        label: "변경",
        sublabel: "주문 확인",
        kind: "inbound",
        col: 2,
        row: 2,
        detail:
          "서버의 데이터를 바꿉니다. 성공하면 어떤 키가 낡아졌는지 지목합니다.",
      },
      {
        icon: "sync",
        id: "invalidate",
        label: "무효화",
        sublabel: "['orders'] 를 낡음으로",
        kind: "domain",
        col: 3,
        row: 2,
        detail:
          "어떤 화면이 보고 있는지 알 필요가 없습니다. 키만 지목하면 그 키를 쓰는 화면들이 알아서 따라옵니다.",
      },
      {
        icon: "view",
        id: "clientstate",
        label: "화면이 만든 값",
        shortLabel: "화면 상태",
        sublabel: "필터 · 선택한 행 · 열린 모달",
        kind: "store",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "주인이 나입니다. 서버에 물어볼 일이 없고 오래될 일도 없습니다. 이쪽은 끌어올리기나 전역 스토어의 영역으로 남습니다.",
      },
    ],
    runtimeEdges: [
      { from: "list", to: "key", kind: "runtime", label: "키로 요청" },
      { from: "badge", to: "key", kind: "runtime", label: "같은 키" },
      { from: "key", to: "cache", kind: "runtime" },
      { from: "cache", to: "queryfn", kind: "async", label: "없거나 낡았을 때만" },
      { from: "queryfn", to: "server", kind: "runtime", label: "HTTP" },
      { from: "server", to: "cache", kind: "data", label: "결과 + 시각" },
      { from: "cache", to: "list", kind: "data", label: "구독 알림" },
      { from: "cache", to: "badge", kind: "data", label: "구독 알림" },
      { from: "mutation", to: "server", kind: "runtime", label: "POST" },
      { from: "mutation", to: "invalidate", kind: "async", label: "성공 후" },
      { from: "invalidate", to: "cache", kind: "runtime", label: "키 지목" },
    ],
    dependencyEdges: [
      { from: "list", to: "cache", kind: "dependency" },
      { from: "badge", to: "cache", kind: "dependency" },
      { from: "cache", to: "queryfn", kind: "dependency" },
      { from: "mutation", to: "cache", kind: "dependency" },
    ],
    runtimeNote:
      "두 화면이 같은 키를 쓰면 캐시가 요청을 한 번만 보냅니다. 캐시에 값이 있고 아직 낡지 않았으면 서버를 아예 부르지 않습니다. 변경이 성공한 뒤에는 '어떤 화면을 갱신하라'가 아니라 '이 키가 낡았다'고만 알립니다 — 그 키를 보고 있는 화면이 몇 개든, 어디에 있든 알 필요가 없습니다.",
    dependencyNote:
      "화면은 캐시만 import 하고 서버 호출 방법을 모릅니다. 캐시는 가져오는 함수를 부르지만 그 함수가 무엇을 하는지 모릅니다. 이 두 단계가 갈려 있어서 서버 호출 방식을 바꿔도(REST 에서 다른 방식으로) 화면은 그대로입니다. 아래쪽의 '화면이 만든 값'은 이 그림과 아무 연결이 없습니다 — 완전히 다른 종류의 상태이기 때문입니다.",
    groups: [
      {
        shortLabel: "서버 데이터",
        label: "서버가 주인인 데이터",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 2,
        tone: "core",
      },
      {
        shortLabel: "화면 데이터",
        label: "내가 주인인 데이터",
        fromCol: 0,
        toCol: 3,
        fromRow: 3,
        toRow: 3,
        tone: "store",
      },
    ],
    altText:
      "4열 4행 그림입니다. 오른쪽 위에 서버와 가져오는 함수가 있고, 가운데에 키와 캐시가 있습니다. 셋째 줄에는 목록 화면, 상단 배지, 변경, 무효화가 나란히 있으며 두 화면이 같은 키를 통해 하나의 캐시 항목을 공유합니다. 변경이 성공하면 무효화가 키를 지목하고 캐시를 거쳐 두 화면이 함께 갱신됩니다. 맨 아랫줄은 필터와 선택한 행 같은 '화면이 만든 값'으로, 위쪽 흐름과 연결되지 않은 별개 영역입니다.",
  },

  flow: [
    {
      action: "두 화면에서 같은 키 요청",
      trace: [["list", "key"], ["badge", "key"]],
      id: "ask",
      title: "화면이 키로 데이터를 요청합니다",
      actor: "목록 화면",
      what: "데이터를 '가져오라'가 아니라 '이 키의 데이터가 필요하다'고 말합니다.",
      data: "['orders', { status: 'PAID', page: 1 }].",
      codeLocation: "features/orders/useOrders.js",
      failure:
        "필터를 키에 넣지 않으면 조건이 달라져도 같은 데이터로 취급되어, 이전 조건의 결과가 그대로 보입니다. 가장 흔한 실수입니다.",
      highlight: "key",
    },
    {
      action: "저장된 결과와 시각 확인",
      trace: [["key", "cache"]],
      id: "hit",
      title: "캐시가 들고 있는지, 낡았는지 봅니다",
      actor: "캐시",
      what: "값이 있고 아직 낡지 않았으면 그대로 돌려줍니다. 서버를 부르지 않습니다.",
      data: "저장된 데이터 + 가져온 시각.",
      codeLocation: "캐시 내부",
      failure:
        "'얼마나 지나면 낡은 것으로 볼지'를 정하지 않고 기본값에 맡기면, 자주 바뀌는 데이터와 거의 안 바뀌는 데이터가 같은 취급을 받습니다.",
      highlight: "cache",
    },
    {
      action: "필요할 때만 서버 조회",
      trace: [["cache", "queryfn"], ["queryfn", "server"]],
      id: "fetch",
      title: "없거나 낡았으면 가져옵니다",
      actor: "가져오는 함수",
      what: "서버를 부릅니다. 같은 키로 동시에 들어온 요청은 하나로 합쳐집니다.",
      data: "GET /api/orders?status=PAID&page=1.",
      codeLocation: "api/orders.js",
      failure:
        "직접 만들 때 가장 자주 빠뜨리는 부분이 이 합치기입니다. 목록과 배지가 동시에 뜨면 같은 요청이 두 번 나갑니다.",
      highlight: "queryfn",
    },
    {
      action: "두 곳에 같은 결과 표시",
      trace: [["server", "cache"], ["cache", "list"], ["cache", "badge"]],
      id: "share",
      title: "같은 키를 쓰는 모두가 같은 값을 봅니다",
      actor: "캐시",
      what: "결과를 키에 저장하고, 그 키를 구독하는 화면 전부에 알립니다.",
      data: "데이터 + 가져온 시각.",
      codeLocation: "캐시 내부",
      failure:
        "화면마다 자기 상태에 복사해 두면 공유가 깨집니다. 캐시에서 읽는 것이지 받아서 보관하는 것이 아닙니다.",
      highlight: "badge",
    },
    {
      action: "백그라운드에서 새로 조회",
      trace: [["cache", "queryfn"], ["queryfn", "server"], ["server", "cache"]],
      id: "refetch",
      title: "특정 사건이 일어나면 조용히 다시 가져옵니다",
      actor: "캐시",
      what: "TanStack Query 는 질의의 새 인스턴스가 마운트될 때, 창이 다시 포커스될 때, 네트워크가 다시 연결될 때 오래된 질의를 다시 가져옵니다.",
      data: "이전 값을 보여 주면서 뒤에서 갱신합니다.",
      codeLocation: "설정에 따라 자동",
      failure:
        "직접 만들면 이 동작이 없습니다. 다른 탭에서 작업하다 돌아왔을 때 몇 시간 전 데이터를 그대로 보게 됩니다.",
      highlight: "cache",
    },
    {
      action: "저장 후 관련 키 무효화",
      trace: [["mutation", "server"], ["mutation", "invalidate"], ["invalidate", "cache"]],
      id: "mutate",
      title: "데이터를 바꾸고 낡아진 키를 지목합니다",
      actor: "변경",
      what: "주문을 확인하고, 성공하면 ['orders'] 를 낡은 것으로 표시합니다.",
      data: "어떤 화면이 보고 있는지는 알 필요가 없습니다.",
      codeLocation: "features/orders/useConfirmOrder.js",
      failure:
        "무효화할 키를 너무 좁게 잡으면 일부 화면만 갱신되어 어긋나고, 너무 넓게 잡으면 상관없는 데이터까지 다시 가져옵니다. 이 범위 설정이 실제 설계 판단입니다.",
      highlight: "invalidate",
    },
  ],

  directory: {
    tree: [
      { path: "src", depth: 0, kind: "dir" },
      {
        path: "api",
        depth: 1,
        kind: "dir",
        note: "서버를 부르는 방법. 캐시도 화면도 모릅니다.",
      },
      { path: "orders.js", depth: 2, kind: "file" },
      { path: "features/orders", depth: 1, kind: "dir" },
      {
        path: "queryKeys.js",
        depth: 2,
        kind: "file",
        note: "키를 만드는 방법을 한곳에.",
      },
      {
        path: "useOrders.js",
        depth: 2,
        kind: "file",
        note: "읽기. 여러 화면이 공유합니다.",
      },
      {
        path: "useConfirmOrder.js",
        depth: 2,
        kind: "file",
        note: "쓰기와 무효화.",
      },
      { path: "OrderListPage.jsx", depth: 2, kind: "file" },
      {
        path: "store",
        depth: 1,
        kind: "dir",
        note: "화면이 만든 값만. 서버 데이터는 여기 없습니다.",
      },
      { path: "filtersSlice.js", depth: 2, kind: "file" },
    ],
    rationale: [
      {
        title: "키 만드는 방법을 한 파일에 모은 이유",
        detail:
          "키가 문자열 배열이라 화면마다 손으로 쓰면 오타 하나로 캐시가 갈라집니다. ['orders'] 와 ['order'] 는 전혀 다른 항목이 되고, 그 사실이 조용히 지나갑니다. 키를 만드는 함수를 한곳에 두면 무효화할 때도 같은 함수를 써서 범위를 정확히 맞출 수 있습니다.",
      },
      {
        title: "읽기와 쓰기를 다른 파일로 나눈 이유",
        detail:
          "읽기는 여러 화면이 공유하지만 쓰기는 보통 한두 곳에서만 일어나고, 쓰기에는 '성공 후 무엇을 무효로 할 것인가'라는 판단이 따라붙습니다. 성격이 다르므로 파일을 나누면 그 판단이 한곳에 모입니다.",
      },
      {
        title: "store 폴더에 서버 데이터를 두지 않는 이유",
        detail:
          "두 곳에 같은 데이터가 생기는 것이 이 구조에서 가장 나쁜 결과입니다. 폴더를 분리해 두면 '이 값은 어디서 읽나'가 경로만으로 답해지고, 리뷰에서도 서버 데이터가 store 로 흘러드는 것이 눈에 띕니다.",
      },
    ],
    alternatives:
      "서버 데이터를 전역 스토어에 두되, 가져오기·캐싱 로직을 스토어의 한 층으로 만들어 쓰는 구성도 있습니다. 실제로 중앙 집중 스토어 계열 도구에도 그런 전용 층이 따로 있습니다. 어느 쪽이든 핵심은 같습니다 — '이 데이터의 주인은 서버다'라는 구분을 코드가 알고 있어야 합니다. 구분 없이 평범한 상태로 담으면 도구가 무엇이든 같은 문제가 생깁니다.",
    caveat:
      "폴더를 나누는 것만으로는 아무것도 보장되지 않습니다. useOrders 가 돌려준 목록을 화면이 자기 상태에 복사해 두는 한 줄이면 공유가 깨지고, 그 사본은 캐시가 갱신되어도 따라오지 않습니다. 캐시에서 '읽는' 것과 받아서 '보관하는' 것의 차이가 이 구조의 전부이며, 이것은 구조가 아니라 습관으로 지켜집니다.",
  },

  code: {
    intro:
      "같은 주문 목록을 두 가지로 보여 줍니다. 첫 번째 탭은 캐시가 무엇을 하는지 직접 만들어 봅니다 — 키로 저장하고, 가져온 시각을 기록하고, 같은 키의 동시 요청을 합칩니다. 두 번째 탭은 그 일을 전담하는 도구를 썼을 때의 모습입니다.",
    howToRun:
      "첫 번째 탭의 캐시는 브라우저 없이 Node 에서 그대로 돌아갑니다. 같은 키로 두 번 연달아 부르고 서버 호출 횟수를 세어 보면 합치기가 작동하는 것을 직접 확인할 수 있습니다. 두 번째 탭은 @tanstack/react-query 가 필요하며, 설치 없이 개념만 비교해도 됩니다.",
    tracks: [
      {
        id: "plain",
        label: "캐시를 직접 만들어 보기",
        stack: "JavaScript (CommonJS) · 외부 의존 없음 · Node 20+ 에서 실행 가능",
        files: [
          {
            path: "lib/queryCache.js",
            lang: "javascript",
            highlightLines: [19, 21, 22, 23, 26, 33, 38],
            highlightNote:
              "같은 키의 동시 요청을 하나로 합치는 부분과, 데이터와 함께 '가져온 시각'을 기록하는 부분입니다. 직접 만들 때 가장 자주 빠뜨리는 두 가지입니다.",
            code: `'use strict';

function createQueryCache({ staleTime = 30_000 } = {}) {
  // 키 문자열 → { data, fetchedAt, promise, listeners }
  const entries = new Map();

  function keyOf(queryKey) {
    return JSON.stringify(queryKey);
  }

  async function fetchQuery(queryKey, queryFn) {
    const k = keyOf(queryKey);
    const entry = entries.get(k) ?? { listeners: new Set() };

    // 이미 같은 키로 요청이 진행 중이면 그 약속을 그대로 돌려줍니다.
    // 목록 화면과 배지가 동시에 떠도 서버에는 한 번만 갑니다.
    // 직접 만들 때 이 합치기를 빠뜨리면
    // 화면이 늘어날수록 같은 요청이 그만큼 늘어납니다.
    if (entry.promise) return entry.promise;

    const fresh =
      entry.fetchedAt !== undefined &&
      Date.now() - entry.fetchedAt < staleTime;
    if (fresh) return entry.data;

    entry.promise = queryFn()
      .then((data) => {
        entry.data = data;
        // "언제 가져왔는지"를 데이터와 함께 기록합니다.
        // 이 한 줄이 없으면 "얼마나 오래된 사본인가"를
        // 물어볼 방법 자체가 없고,
        // 다시 가져올 시점을 판단할 근거도 사라집니다.
        entry.fetchedAt = Date.now();
        for (const l of entry.listeners) l(data);
        return data;
      })
      .finally(() => {
        entry.promise = undefined;
      });

    entries.set(k, entry);
    return entry.promise;
  }

  function invalidate(prefix) {
    // 문자열의 앞부분이 아닌 키 배열의 항목 단위로 비교한다.
    for (const [k, entry] of entries) {
      const key = JSON.parse(k);
      if (prefix.every((part, i) => keyOf(part) === keyOf(key[i]))) {
        entry.fetchedAt = undefined;
      }
    }
  }

  function subscribe(queryKey, listener) {
    const k = keyOf(queryKey);
    const entry = entries.get(k) ?? { listeners: new Set() };
    entry.listeners.add(listener);
    entries.set(k, entry);
    return () => entry.listeners.delete(listener);
  }

  return { fetchQuery, invalidate, subscribe };
}

module.exports = { createQueryCache };`,
            does:
              "키별로 데이터와 가져온 시각을 들고, 같은 키의 동시 요청을 합치며, 접두사로 낡음을 표시합니다.",
            connects:
              "가져오는 함수를 인자로 받습니다. 그 함수가 무엇을 하는지는 모릅니다.",
            principle:
              "서버 데이터를 '값'이 아니라 '사본 + 가져온 시각'으로 다룹니다. 시각을 함께 들고 있는 것이 이 구조의 출발점입니다.",
            production:
              "실제 구현에는 훨씬 더 많은 것이 있습니다 — 실패 시 재시도와 대기 시간 증가, 쓰지 않는 항목 수거, 창 포커스와 네트워크 복구 감지, 페이지 단위 데이터 이어 붙이기, 요청 취소. 예제의 invalidate 는 JSON 문자열 접두사로 비교하므로 키 구조가 조금만 달라져도 오작동합니다.",
          },
          {
            path: "features/orders/queryKeys.js + api/orders.js",
            treePaths: ["features/orders/queryKeys.js", "api/orders.js"],
            lang: "javascript",
            highlightLines: [11, 22, 23],
            highlightNote:
              "필터가 키에 포함되는 부분입니다. 여기서 빠뜨리면 조건을 바꿔도 이전 조건의 결과가 그대로 보입니다.",
            code: `// ── features/orders/queryKeys.js ─────────────────────
'use strict';

const orderKeys = {
  // 필터가 다르면 "다른 데이터"입니다.
  // 키에 넣지 않으면 상태를 PAID 로 바꿔도
  // 캐시는 같은 항목으로 보고 이전 결과를 그대로 줍니다.
  // 반대로 무효화할 때는 all 을 지목해
  // 모든 조건의 목록을 한 번에 낡음으로 만들 수 있습니다.
  all: ['orders'],
  list: (filters) => ['orders', 'list', filters],
  detail: (id) => ['orders', 'detail', id],
};

module.exports = { orderKeys };

// ── api/orders.js ────────────────────────────────────
'use strict';

async function fetchOrders(filters, { signal } = {}) {
  const params = new URLSearchParams({
    status: filters.status,
    page: String(filters.page),
  });
  const res = await fetch('/api/orders?' + params, { signal });
  if (!res.ok) throw new Error('주문 목록을 불러오지 못했습니다');
  return res.json();
}

async function confirmOrder(orderId) {
  const res = await fetch('/api/orders/' + orderId + '/confirm', {
    method: 'POST',
  });
  if (!res.ok) throw new Error('주문 확인에 실패했습니다');
  return res.json();
}

module.exports = { fetchOrders, confirmOrder };`,
            does:
              "키를 만드는 방법을 한곳에 모으고, 서버를 부르는 함수를 따로 둡니다.",
            connects:
              "키 모듈은 아무것도 모릅니다. API 모듈은 서버만 압니다. 둘 다 캐시를 모릅니다.",
            principle:
              "키를 손으로 쓰지 않고 함수로 만들면, 읽을 때와 무효화할 때 같은 규칙이 적용됩니다. 오타로 캐시가 갈라지는 일이 사라집니다.",
            production:
              "실제로는 요청 취소(AbortSignal), 인증 헤더, 오류 응답의 본문 읽기, 재시도 정책이 더 필요합니다. 또 서버가 돌려준 오류 코드를 화면이 구분할 수 있게 오류 객체에 정보를 실어야 합니다.",
          },
        ],
      },
      {
        id: "react",
        label: "전담 도구를 쓸 때",
        stack: "React 19 · @tanstack/react-query v5 · JavaScript (JSX)",
        files: [
          {
            path: "features/orders/useOrders.js + OrderListPage.jsx",
            treePaths: ["features/orders/useOrders.js", "features/orders/OrderListPage.jsx"],
            lang: "jsx",
            highlightLines: [14, 15, 16],
            highlightNote:
              "필터를 캐시 키에 넣고 재조회 기준을 지정합니다. 실제 네트워크 요청을 취소하려면 전달받은 signal을 요청 함수에 연결해야 합니다.",
            code: `// ── features/orders/useOrders.js ─────────────────────
import { useQuery } from '@tanstack/react-query';
import { orderKeys } from './queryKeys';
import { fetchOrders } from '../../api/orders';

export function useOrders(filters) {
  return useQuery({
    // 처음 예제의 useState 세 개 + useEffect + 취소 처리가
    // 전부 여기로 들어옵니다. 더해서 공짜로 따라오는 것들:
    // 같은 키의 동시 요청 합치기, 실패 시 재시도,
    // 창 포커스·네트워크 복구 시 조용한 갱신.
    // 공식 문서는 실패한 질의가 기본적으로
    // 조용히 3번까지 재시도된다고 적습니다.
    queryKey: orderKeys.list(filters),
    queryFn: ({ signal }) => fetchOrders(filters, { signal }),
    staleTime: 30_000, // 주문 목록은 30초면 낡은 것으로 봅니다
  });
}

// ── features/orders/OrderListPage.jsx ────────────────
import { useOrders } from './useOrders';
import { useFilters } from '../filters/useFilters';
import { OrderTable } from '../../components/order/OrderTable';

export function OrderListPage() {
  // 화면이 만든 값 — 주인이 나입니다. 캐시와 무관합니다.
  const { filters, setFilters } = useFilters();

  // 서버가 주인인 값 — 사본을 빌려 읽습니다.
  const { data: orders, isPending, isError, error } = useOrders(filters);

  if (isPending) return <p>불러오는 중…</p>;
  if (isError) return <p role="alert">{error.message}</p>;

  return <OrderTable orders={orders} onFilterChange={setFilters} />;
}`,
            does:
              "키와 가져오는 함수를 주면 데이터·로딩·오류를 돌려줍니다. 화면은 그것을 읽어 그립니다.",
            connects:
              "키 모듈과 API 모듈을 씁니다. 화면은 이 훅만 알고 서버 호출 방법을 모릅니다.",
            principle:
              "두 종류의 상태가 한 화면에 나란히 있지만 출처가 다릅니다 — 필터는 내가 만든 값이고 주문은 빌려 온 사본입니다. 이 구분이 코드에 그대로 보입니다.",
            production:
              "staleTime 을 30초로 둔 것은 임의의 값입니다. 실제로는 데이터가 얼마나 자주 바뀌는지, 낡은 값을 보여 주는 대가가 얼마나 큰지에 따라 정해야 합니다. 또 목록이 길면 페이지 단위로 이어 붙이는 처리가 필요합니다.",
          },
          {
            path: "features/orders/useConfirmOrder.js",
            lang: "javascript",
            highlightLines: [10, 16],
            highlightNote:
              "'어떤 화면을 갱신하라'가 아니라 '이 키가 낡았다'고만 알리는 부분입니다. 보내는 쪽이 받는 쪽을 모른다는 점이 핵심입니다.",
            code: `import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderKeys } from './queryKeys';
import { confirmOrder } from '../../api/orders';

export function useConfirmOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId) => confirmOrder(orderId),
    onSuccess: () => {
      // 어떤 화면이 이 데이터를 보고 있는지 알 필요가 없습니다.
      // 키만 지목하면, 그 키를 쓰는 화면이 몇 개든
      // 어디에 있든 알아서 따라옵니다.
      // 목록·배지·집계가 전부 같은 접두사를 쓰므로
      // 한 줄로 셋이 함께 갱신됩니다.
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}`,
            does:
              "주문 확인 요청을 보내고, 성공하면 주문 관련 키 전체를 낡은 것으로 표시합니다.",
            connects:
              "API 모듈과 캐시를 씁니다. 화면은 모릅니다.",
            principle:
              "무효화의 대상이 '화면'이 아니라 '키'입니다. 화면이 늘어도 이 코드는 그대로입니다.",
            production:
              "orderKeys.all 로 전부 무효화하면 상세 화면까지 다시 가져옵니다. 실제로는 목록만 지목하거나, 응답으로 받은 주문을 캐시에 직접 써넣어 요청을 아예 줄이는 방법도 씁니다. 또 응답을 기다리지 않고 화면을 먼저 바꾸는 낙관적 갱신을 쓰려면 실패 시 되돌리는 처리가 반드시 함께 있어야 합니다.",
          },
        ],
      },
    ],
    omitted: [
      "낙관적 갱신과 실패 시 되돌리기",
      "페이지 단위 데이터 이어 붙이기(무한 스크롤)",
      "요청 취소(AbortSignal)",
      "서버에서 미리 가져온 데이터를 화면에 넘겨주기",
      "오프라인 상태에서의 동작",
    ],
  },

  changes: [
    {
      id: "new-screen",
      label: "위젯 추가",
      trigger: "주문 데이터를 쓰는 새 위젯이 대시보드에 생깁니다.",
      before:
        "주문 목록은 필터가 포함된 키로 조회합니다. 대시보드도 같은 캐시 인스턴스와 같은 필터를 사용합니다.",
      impactPoint:
        "위젯에서 같은 조회 훅을 사용합니다. 진행 중인 요청은 공유하고, 캐시가 신선하면 다시 요청하지 않습니다.",
      touched: [
        { path: "features/dashboard/OrderWidget.jsx", why: "useOrders 를 부릅니다." },
      ],
      untouched: [
        { path: "features/orders/useOrders.js", why: "그대로 공유됩니다." },
        { path: "api/orders.js", why: "무관합니다." },
        {
          path: "features/orders/useConfirmOrder.js",
          why: "무효화 범위가 이미 키 접두사라 새 화면도 포함됩니다.",
        },
      ],
      caveat:
        "위젯이 필요한 데이터가 목록과 미묘하게 다르면(예: 집계만 필요) 같은 키를 쓰는 것이 오히려 낭비일 수 있습니다. 그때는 별도 키로 가벼운 요청을 두는 편이 낫고, 대신 무효화 범위에 그 키도 들어가야 합니다.",
      condition:
        "두 화면이 정말 같은 데이터를 보는 경우에만 성립합니다. 키가 같다는 것은 '같은 데이터'라는 선언입니다.",
      versus:
        "직접 관리하는 방식이었다면 위젯마다 로딩·오류·취소 처리를 다시 쓰고, 요청도 그만큼 늘었습니다.",
    },
    {
      id: "stale-tune",
      label: "재조회 주기",
      trigger: "쇼핑몰 목록이 거의 바뀌지 않는데 화면을 옮길 때마다 다시 불러옵니다.",
      before:
        "모든 데이터를 같은 기준으로 다뤘습니다. 주문처럼 자주 바뀌는 것과 쇼핑몰 목록처럼 거의 안 바뀌는 것이 같은 취급을 받았습니다.",
      impactPoint:
        "데이터 종류별로 '얼마나 지나면 낡은 것으로 볼지'를 다르게 정합니다. 한 줄 설정입니다.",
      touched: [
        { path: "features/malls/useMalls.js", why: "staleTime 을 길게 둡니다." },
      ],
      untouched: [
        { path: "features/orders/useOrders.js", why: "주문은 그대로 짧게 둡니다." },
        { path: "화면들", why: "읽는 방법은 바뀌지 않습니다." },
      ],
      caveat:
        "길게 두면 쇼핑몰이 추가되었을 때 한동안 보이지 않습니다. '낡은 값을 보여 주는 대가'가 데이터마다 다르므로, 숫자는 상황을 보고 정해야 합니다. 쇼핑몰 추가 직후에는 그 키를 직접 무효화해 주는 편이 확실합니다.",
      condition:
        "데이터별로 다른 설정을 줄 수 있는 구조일 때 성립합니다. 전역 설정 하나뿐이라면 이 조정이 불가능합니다.",
      versus:
        "직접 관리했다면 '이 데이터는 다시 안 가져와도 된다'를 화면마다 조건문으로 적게 되고, 그 조건이 화면마다 달라집니다.",
    },
    {
      id: "pull-out",
      label: "캐시로 이전",
      trigger:
        "전역 스토어에 들어 있던 주문 데이터를 캐시로 옮깁니다.",
      before:
        "스토어의 ordersSlice 가 주문 배열·로딩·오류를 들고 있었고, 다시 가져오는 시점을 화면마다 판단했습니다.",
      impactPoint:
        "스토어에서 주문 데이터를 걷어내고 훅으로 읽습니다. 스토어에는 필터와 선택 상태만 남습니다.",
      touched: [
        { path: "store/ordersSlice.js", why: "삭제하거나 크게 줄입니다." },
        { path: "features/orders/useOrders.js", why: "새로 만듭니다." },
        { path: "화면들", why: "읽는 경로가 바뀝니다." },
      ],
      untouched: [
        { path: "store/filtersSlice.js", why: "화면이 만든 값이라 그대로입니다." },
        { path: "api/orders.js", why: "서버 호출 방법은 같습니다." },
      ],
      caveat:
        "옮기는 중간에 두 곳에 같은 데이터가 공존하는 기간이 생기기 쉽고, 그 상태가 원래보다 나쁩니다. 한 종류씩 완전히 옮기고, 옮긴 뒤에는 스토어 쪽을 반드시 지워야 합니다. 남겨 두면 누군가 그쪽을 읽습니다.",
      condition:
        "서버가 주인인 데이터와 화면이 만든 값을 구분할 수 있을 때 성립합니다. 서버에서 받아 사용자가 편집 중인 폼처럼 경계가 애매한 것은 따로 판단해야 합니다.",
      versus:
        "전부 스토어에 두면 일관돼 보이지만, 재요청·합치기·재시도·낡음 판단을 끝까지 직접 만들게 됩니다.",
    },
  ],

  pros: [
    {
      claim: "같은 데이터를 여러 화면이 한 번만 가져옵니다",
      because:
        "키가 같으면 하나의 캐시 항목을 공유하고, 동시에 들어온 요청은 합쳐집니다.",
      unless:
        "필터를 키에 넣지 않으면 서로 다른 조건의 결과가 섞이고, 반대로 불필요한 값까지 키에 넣으면 공유가 깨집니다.",
    },
    {
      claim: "로딩·오류·취소·재시도 코드가 화면에서 사라집니다",
      because:
        "그 일이 전담 층의 책임이 됩니다. 공식 문서는 실패한 질의가 기본적으로 조용히 3번까지 재시도된다고 적습니다.",
      unless:
        "기본 동작이 상황에 맞지 않을 수 있습니다 — 사용자가 누른 작업이 조용히 재시도되는 것이 늘 바람직하지는 않습니다.",
    },
    {
      claim: "데이터를 바꾼 뒤 무엇을 갱신할지가 한 줄로 끝납니다",
      because:
        "'어떤 화면'이 아니라 '어떤 키'를 지목하기 때문입니다. 그 키를 보는 화면이 몇 개든 알 필요가 없습니다.",
      unless:
        "무효화 범위를 너무 넓게 잡으면 상관없는 데이터까지 다시 가져옵니다. 범위를 정하는 것은 여전히 사람의 판단입니다.",
    },
    {
      claim: "전역 스토어가 작아집니다",
      because:
        "상태의 상당 부분이 서버 데이터인 앱이 많습니다. 그것을 빼내면 스토어에는 필터와 화면 상태만 남습니다.",
      unless:
        "두 곳에 같은 데이터가 공존하면 오히려 나빠집니다. 옮긴 뒤 원래 자리를 반드시 지워야 합니다.",
    },
  ],

  cons: [
    {
      claim: "낡은 데이터를 보여 주는 순간이 생깁니다",
      because:
        "캐시된 값을 먼저 보여 주고 뒤에서 갱신하는 것이 기본 동작이기 때문입니다.",
      unless:
        "대부분의 화면에서는 빈 화면보다 낫습니다. 다만 금액이나 재고처럼 틀리면 안 되는 값은 다르게 다뤄야 합니다.",
    },
    {
      claim: "키 설계가 새로운 판단거리가 됩니다",
      because:
        "무엇을 키에 넣을지, 무효화 범위를 어디까지 할지가 모두 설계입니다. 잘못하면 조용히 틀린 데이터를 보여 줍니다.",
      unless:
        "키 만드는 함수를 한곳에 모으면 상당 부분 정리됩니다. 그래도 범위 판단은 남습니다.",
    },
    {
      claim: "두 종류의 상태가 공존해 '어디서 읽나'를 매번 판단해야 합니다",
      because:
        "같은 화면에 서버 사본과 내가 만든 값이 섞여 있습니다.",
      unless:
        "'주인이 누구인가'라는 기준이 명확하면 거의 자동으로 갈립니다. 애매한 것은 서버에서 받아 편집 중인 폼 정도입니다.",
    },
    {
      claim: "기본 동작이 눈에 보이지 않습니다",
      because:
        "창 포커스나 네트워크 복구 때 조용히 다시 가져오는 동작은 코드에 적혀 있지 않아, 모르면 '왜 요청이 나가지' 하게 됩니다.",
      unless:
        "공식 문서가 기본값을 명시해 두었고, 전부 설정으로 끌 수 있습니다. 팀이 한 번 읽어 두면 됩니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "상태 대부분이 서버에서 온 데이터일 때",
        why:
          "목록·상세·검색 결과가 화면의 주된 내용이라면, 그 전부에 같은 문제가 반복됩니다.",
      },
      {
        case: "같은 데이터를 여러 화면이 볼 때",
        why:
          "키 공유만으로 중복 요청과 불일치가 함께 사라집니다.",
      },
      {
        case: "여러 사람이 같은 데이터를 동시에 바꿀 때",
        why:
          "내 화면과 무관하게 원본이 바뀌므로, '얼마나 오래된 사본인가'를 관리할 필요가 실제로 있습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "서버 호출이 한두 군데뿐일 때",
        why:
          "훅 하나를 직접 만들어 쓰는 것으로 충분합니다. 전담 층의 이점이 나타날 만큼 반복이 없습니다.",
      },
      {
        case: "데이터가 거의 바뀌지 않고 한 번만 읽으면 될 때",
        why:
          "낡음 판단도 재요청도 쓸 일이 없습니다. 빌드 시점에 넣어 두는 편이 더 간단할 수 있습니다.",
      },
      {
        case: "서버에서 화면을 그려 보내는 구조일 때",
        why:
          "데이터를 가져오는 책임이 애초에 서버 쪽에 있어, 클라이언트 캐시가 풀 문제 자체가 줄어듭니다.",
      },
    ],
    teamNeeds:
      "'이 값의 주인이 누구인가'라는 구분을 팀이 공유해야 합니다. 구분 없이 쓰면 훅에서 받은 데이터를 다시 전역 스토어에 넣는 코드가 생기고, 그 순간 같은 데이터가 두 곳에 존재하게 되어 처음보다 나빠집니다. 또 기본 동작 — 캐시된 데이터를 오래된 것으로 보는 것, 창 포커스 시 다시 가져오는 것, 실패 시 재시도하는 것 — 을 한 번은 문서로 읽고 넘어가야 합니다. 모르면 '왜 요청이 저절로 나가지'에서 시작해 설정을 되는대로 끄게 됩니다.",
    smallProjectCost:
      "서버 호출이 두세 군데라면 전담 도구 없이 훅 하나를 직접 만들어 쓰는 편이 가볍습니다. 다만 '이 데이터의 주인은 서버다'라는 구분 자체는 크기와 무관하게 해 두는 편이 좋습니다 — 그 구분만 있어도 서버 데이터를 전역 스토어에 넣는 선택을 하지 않게 되고, 나중에 도구를 들일 때 옮길 것이 거의 없습니다.",
  },

  misconceptions: [
    {
      claim: "전역 상태 관리 도구가 있으면 서버 데이터도 거기 넣으면 된다.",
      verdict: "아니요",
      explanation:
        "TanStack Query 공식 문서는 대부분의 전통적인 상태 관리 라이브러리가 클라이언트 상태를 다루는 데는 훌륭하지만 비동기 또는 서버 상태를 다루는 데는 그렇지 못하다고 적습니다. 서버 데이터에는 '언제 오래된 것이 되는가', '언제 다시 가져올 것인가', '같은 요청이 겹치면 어떻게 할 것인가'라는 질문이 따라붙는데, 범용 상태 저장소는 그 질문에 답하지 않습니다. 넣는 순간 그 답을 전부 직접 만들게 됩니다.",
    },
    {
      claim: "캐시를 쓰면 데이터가 오래돼서 틀린 값을 보여 준다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "낡은 값을 잠시 보여 줄 수 있는 것은 사실입니다. 다만 TanStack Query 의 기본값은 오히려 공격적인 쪽입니다 — 공식 문서는 기본적으로 캐시된 데이터를 오래된 것(stale)으로 간주하며, 질의의 새 인스턴스가 마운트될 때, 창이 다시 포커스될 때, 네트워크가 다시 연결될 때 다시 가져온다고 적습니다. 직접 만든 코드보다 오히려 더 자주 갱신되는 경우가 많습니다.",
    },
    {
      claim: "훅에서 받은 데이터를 useState 에 복사해 두면 편하다.",
      verdict: "아니요",
      explanation:
        "복사하는 순간 그 사본은 캐시와 연결이 끊깁니다. 캐시가 갱신돼도 복사본은 따라오지 않고, 같은 데이터가 두 곳에 존재하게 됩니다. 이것이 이 구조에서 가장 나쁜 결과이며, 캐시를 쓰지 않는 것보다 나쁩니다 — 어느 쪽이 맞는지 아무도 모르기 때문입니다. 캐시에서 '읽는' 것이지 받아서 '보관하는' 것이 아닙니다.",
    },
    {
      claim: "필터는 화면 상태이므로 질의 키와 상관없다.",
      verdict: "아니요",
      explanation:
        "필터 자체는 내가 만든 값이 맞지만, '그 필터로 걸러진 결과'는 다른 데이터입니다. 키에 필터를 넣지 않으면 캐시는 조건이 바뀌어도 같은 항목으로 보고 이전 결과를 그대로 돌려줍니다. 조용히 틀린 데이터를 보여 주는 가장 흔한 경로이고, 오류도 나지 않아 발견이 늦습니다.",
    },
    {
      claim: "데이터를 바꾼 뒤에는 그 데이터를 보는 화면들을 직접 갱신해야 한다.",
      verdict: "아니요",
      explanation:
        "무효화는 '화면'이 아니라 '키'를 지목합니다. 어떤 화면이 그 키를 보고 있는지 알 필요가 없고, 화면이 늘어도 무효화 코드는 그대로입니다. 보내는 쪽이 받는 쪽을 모른다는 점에서 Flux 의 액션과 같은 성질이며, 바로 그 점이 화면이 늘어날 때 코드가 늘지 않게 해 줍니다.",
    },
  ],

  related: [
    {
      slug: "central-store",
      relation:
        "역할 분담. 서버 데이터를 빼내면 스토어에는 화면이 만든 값만 남습니다.",
    },
    {
      slug: "lifting-state",
      relation:
        "구분. 끌어올리기는 '어디에 둘까'에 답하지만 서버 데이터에는 다른 질문이 붙습니다.",
    },
    {
      slug: "csr-spa",
      relation:
        "맥락. 화면 전환마다 서버를 다시 부르는 구조에서 이 문제가 가장 크게 드러납니다.",
    },
    {
      slug: "server-components",
      relation:
        "다른 접근. 데이터를 가져오는 일을 서버 쪽으로 옮기면 클라이언트 캐시가 풀 문제 자체가 줄어듭니다.",
    },
    {
      slug: "incremental-regeneration",
      relation:
        "클라이언트에서 데이터를 갱신하는 방식과 서버에서 정적 페이지를 재생성하는 방식을 비교해 보세요.",
    },
  ],

  takeaways: [
    "서버에서 온 데이터는 내가 저장한 값이 아니라 주인이 따로 있는 사본입니다. '언제 오래된 것이 되는가'라는 질문이 따라붙습니다.",
    "데이터와 함께 '언제 가져왔는지'를 기록하는 것이 출발점입니다. 그 기록이 없으면 다시 가져올 시점을 판단할 근거가 없습니다.",
    "같은 캐시 안에서 같은 키를 쓰면 여러 화면이 한 항목을 공유합니다. 동시에 진행되는 중복 요청을 줄일 수 있지만 갱신 정책에 따라 다시 요청할 수 있습니다.",
    "필터는 키에 넣어야 합니다. 빠뜨리면 조건을 바꿔도 이전 결과가 그대로 보이고, 오류도 나지 않습니다.",
    "훅에서 받은 데이터를 다시 전역 스토어나 useState 에 복사하지 않습니다. 복사본은 캐시 갱신을 따라오지 않습니다.",
  ],

  quiz: [
    {
      question:
        "주문 목록 질의의 키를 ['orders'] 로만 두고 필터는 가져오는 함수 안에서만 썼습니다. 어떤 일이 벌어질까요?",
      options: [
        "필터가 바뀔 때마다 새로 가져오므로 문제없습니다",
        "캐시가 같은 항목으로 보고 이전 조건의 결과를 그대로 돌려줍니다 — 오류도 나지 않아 발견이 늦습니다",
        "요청이 두 배로 나갑니다",
        "무효화가 동작하지 않습니다",
      ],
      answerIndex: 1,
      explanation:
        "키는 '이 데이터가 무엇인가'를 가리키는 이름입니다. 필터가 다르면 다른 데이터인데 같은 키를 쓰면 캐시는 구분하지 못하고 들고 있던 값을 돌려줍니다. 조용히 틀린 데이터를 보여 주는 가장 흔한 경로이며, 예외가 발생하지 않으므로 테스트도 통과합니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "TanStack Query 공식 문서가 밝히는 기본 동작으로 맞는 것은 무엇일까요?",
      options: [
        "캐시된 데이터를 신선한 것으로 보고, 명시적으로 요청할 때만 다시 가져옵니다",
        "캐시된 데이터를 오래된 것으로 간주하며, 질의의 새 인스턴스가 마운트될 때·창이 다시 포커스될 때·네트워크가 다시 연결될 때 다시 가져옵니다",
        "실패한 질의는 재시도하지 않고 즉시 오류를 냅니다",
        "사용하지 않는 질의를 즉시 메모리에서 지웁니다",
      ],
      answerIndex: 1,
      explanation:
        "공식 문서의 '중요한 기본값' 항목에 적힌 내용입니다. 기본값이 공격적이지만 합리적이라고 설명하며, 캐시된 데이터를 오래된 것으로 보고 세 가지 사건에서 다시 가져온다고 적습니다. 실패한 질의는 조용히 3번까지 재시도하고, 사용되지 않는 질의는 5분 뒤에 수거된다고도 밝힙니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "주문을 확인한 뒤 목록·배지·집계 세 화면이 모두 갱신되어야 합니다. 이 구조에서는 어떻게 처리할까요?",
      options: [
        "세 화면의 갱신 함수를 차례로 부릅니다",
        "전역 스토어의 주문 배열을 직접 고칩니다",
        "낡아진 키를 지목해 무효화합니다 — 그 키를 쓰는 화면이 몇 개든 알 필요가 없습니다",
        "앱 전체를 새로고침합니다",
      ],
      answerIndex: 2,
      explanation:
        "무효화의 대상은 화면이 아니라 키입니다. 세 화면이 같은 키 접두사를 쓰고 있다면 한 줄로 전부 낡은 것이 되고, 각 화면이 알아서 다시 가져옵니다. 화면이 하나 더 생겨도 무효화 코드는 바뀌지 않는다는 점이 이 방식의 핵심입니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
  ],

  sources: [
    {
      title: "TanStack Query — Overview",
      author: "TanStack 공식 문서 (tanstack.com)",
      url: "https://tanstack.com/query/latest/docs/framework/react/overview",
      helpsWith: "서버가 관리하는 데이터의 캐싱, 중복 요청 처리, 동기화 문제를 정리합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "TanStack Query — Important Defaults",
      author: "TanStack 공식 문서 (tanstack.com)",
      url: "https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults",
      helpsWith: "TanStack Query가 데이터를 오래된 것으로 판단하는 시점과 자동으로 다시 가져오는 조건을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Redux: Three Principles",
      author: "Redux 공식 문서 (redux.js.org)",
      url: "https://redux.js.org/understanding/thinking-in-redux/three-principles",
      helpsWith: "Redux에서 상태를 한곳에 두고 액션과 순수 함수로 변경하는 세 가지 원칙입니다.",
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
  ],
};
