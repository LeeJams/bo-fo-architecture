import type { Architecture } from "../types";

export const atomicDesign: Architecture = {
  slug: "atomic-design",
  title: "아토믹 디자인",
  englishTitle: "Atomic Design",
  domain: "frontend",
  category: "ui-structure",
  difficulty: "intro",
  concern: "approach",
  readingMinutes: 16,

  oneLiner:
    "화면을 더 쪼갤 수 없는 조각부터 완성된 페이지까지 다섯 단계로 바라보면서, 전체와 부분을 동시에 생각하게 해 주는 사고 틀입니다.",
  solves:
    "같은 화면을 두고 디자이너와 개발자가 서로 다른 크기로 쪼개서, '이 버튼'과 '이 카드'가 같은 것을 가리키는지 매번 확인해야 하고 재사용 가능한 조각이 무엇인지 합의되지 않는 상황을 해결합니다.",
  coreIdea:
    "조각의 크기에 이름을 붙입니다 — 원자, 분자, 유기체, 템플릿, 페이지. 이름이 생기면 '이건 분자로 만들까요'라는 대화가 가능해지고, 디자인 파일의 구조와 코드의 구조가 같은 말을 쓰게 됩니다.",
  classificationNote:
    "아토믹 디자인은 폴더 구조나 코드 규칙이 아니라 '바라보는 방법'입니다. 원문도 이것이 단계별 작업 순서가 아니라 사고 모형이라고 못 박습니다. 그래서 'atoms 폴더를 만들었다'는 것만으로는 아토믹 디자인을 했다고 할 수 없습니다.",
  combinesWith: [
    {
      slug: "component-based",
      note: "전제입니다. 컴포넌트로 쪼갠 다음, 그 조각들의 크기에 이름을 붙이는 것이 아토믹 디자인입니다.",
    },
    {
      slug: "presentational-container",
      note: "조합. 원자와 분자는 거의 언제나 받은 값만 그리는 쪽이고, 유기체부터 바깥 세상을 알기 시작합니다.",
    },
    {
      slug: "feature-sliced",
      note: "조합. 아토믹 디자인은 조각의 크기를, 기능 분할은 조각이 속한 기능을 말합니다. 서로 다른 축이라 같이 쓸 수 있습니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 화면을 디자이너와 함께 만들고 있습니다. 디자이너는 '주문 카드'를 하나의 단위로 보고, 개발자는 그 안의 '상태 태그'를 따로 쓰고 싶어 합니다. 리뷰 때마다 '그 버튼이 어떤 버튼이죠'를 묻게 되고, 디자인 파일에는 비슷한 버튼이 열한 가지 있는데 코드에는 Button 하나뿐이라 매번 예외 스타일이 붙습니다.",
    badCode: {
      lang: "javascript",
      caption:
        "크기에 대한 합의가 없을 때 생기는 모습. 재사용하려고 만든 컴포넌트에 화면별 예외가 계속 붙습니다.",
      code: `// Button.jsx — "재사용 컴포넌트"라고 불리지만
// 실제로는 화면마다 붙은 예외의 목록입니다.
export function Button({
  children,
  variant,          // 'primary' | 'secondary' | 'danger'
  size,             // 'sm' | 'md' | 'lg'
  isOrderList,      // 주문 목록에서만 모서리가 다릅니다
  compactOnMobile,  // 주문 상세에서만 모바일에서 작아집니다
  withIconOnly,     // 알림 목록에서만 아이콘만 나옵니다
  fullWidthInModal, // 모달 안에서만 꽉 찹니다
  noMarginTop,      // 어떤 화면에서 간격이 안 맞아서
}) {
  const cls = [
    'btn',
    \`btn--\${variant}\`,
    \`btn--\${size}\`,
    isOrderList && 'btn--order-list',
    compactOnMobile && 'btn--compact-mobile',
    withIconOnly && 'btn--icon-only',
    fullWidthInModal && 'btn--modal-full',
    noMarginTop && 'btn--no-mt',
  ]
    .filter(Boolean)
    .join(' ');

  return <button className={cls}>{children}</button>;
}

// 결과: 새 화면을 만들 때마다 플래그가 하나씩 늘고,
// 어떤 조합이 실제로 쓰이는지 아무도 모릅니다.`,
    },
    painPoints: [
      {
        title: "같은 것을 다른 이름으로 부릅니다",
        detail:
          "디자이너의 '주문 카드'와 개발자의 'OrderSummary' 가 같은 것인지, 디자이너의 '태그'와 개발자의 'Badge' 가 같은 것인지 매번 확인해야 합니다. 확인을 건너뛰면 비슷하지만 다른 것이 두 벌 생깁니다.",
      },
      {
        title: "재사용 조각에 예외가 쌓입니다",
        detail:
          "어느 크기까지를 공용으로 둘지 합의가 없으면, 일단 공용으로 만들고 화면마다 플래그를 붙이게 됩니다. 플래그가 여덟 개가 되는 순간 그 컴포넌트는 더 이상 공용이 아니라 여덟 화면의 요구를 한 파일에 모아 둔 것입니다.",
      },
      {
        title: "전체를 보면 부분이 안 보이고, 부분을 보면 전체가 안 보입니다",
        detail:
          "완성된 화면만 보면 어떤 조각이 반복되는지 눈에 띄지 않고, 조각만 보면 그것들이 모여 어떤 화면이 되는지 알 수 없습니다. 둘을 동시에 보는 방법이 필요합니다.",
      },
      {
        title: "실제 데이터가 들어가면 무너집니다",
        detail:
          "예시 데이터로는 멀쩡하던 카드가, 상품명이 긴 실제 주문에서는 줄이 넘칩니다. 빈 목록, 긴 글자, 많은 항목 같은 경우를 언제 확인할지가 작업 흐름에 들어 있지 않습니다.",
      },
    ],
    resolution:
      "조각의 크기에 공통 이름을 붙입니다. 더 쪼갤 수 없는 것은 원자, 원자 몇 개가 모여 한 가지 일을 하면 분자, 분자와 원자가 모여 화면의 한 구역을 이루면 유기체, 그것들을 배치만 한 뼈대가 템플릿, 거기에 실제 데이터를 넣은 것이 페이지입니다. 이름이 생기면 '이건 분자인가 유기체인가'를 두고 이야기할 수 있고, 마지막 단계가 '실제 데이터'라는 점이 긴 상품명을 확인할 자리를 작업 흐름 안에 만들어 줍니다.",
  },

  components: [
    {
      name: "원자 (Atoms)",
      role:
        "더 쪼개면 의미가 없어지는 가장 작은 조각입니다. 원문은 이것을 인터페이스를 이루는 기본 building block 이라고 설명합니다.",
      notResponsibleFor: [
        "업무 개념 — 주문도 상품도 모릅니다",
        "자기가 어느 화면에 놓이는지",
        "바깥 여백 — 간격은 놓는 쪽이 정합니다",
      ],
      connects:
        "아무것도 import 하지 않습니다. 모든 상위 단계가 이것을 씁니다.",
      inOms:
        "버튼, 입력창, 라벨, 상태 태그, 금액 표기처럼 주문을 몰라도 성립하는 것들입니다.",
    },
    {
      name: "분자 (Molecules)",
      role:
        "원자 몇 개가 모여 하나의 일을 하는 단위입니다. 원문은 함께 묶여 하나의 단위로 기능하는, 비교적 단순한 UI 요소들의 묶음이라고 적습니다.",
      notResponsibleFor: [
        "데이터를 가져오는 일",
        "화면 전체의 배치",
      ],
      connects:
        "원자들을 조합합니다. 유기체가 이것을 씁니다.",
      inOms:
        "'검색어 입력창 + 검색 버튼'이 한 묶음인 검색 필드, '라벨 + 선택 상자'인 필터 하나가 분자입니다.",
    },
    {
      name: "유기체 (Organisms)",
      role:
        "분자와 원자, 때로는 다른 유기체가 모여 화면의 한 구역을 이룹니다. 원문은 인터페이스의 구분되는 한 구역을 이루는, 비교적 복잡한 컴포넌트라고 설명합니다.",
      notResponsibleFor: [
        "페이지 전체의 배치",
        "어떤 데이터가 들어올지 — 받아서 그립니다",
      ],
      connects:
        "분자와 원자를 조합합니다. 템플릿이 이것을 배치합니다.",
      inOms:
        "필터 묶음 전체, 주문 표 전체, 상단 바가 유기체입니다. 여기서부터 '주문'이라는 업무 개념이 등장합니다.",
    },
    {
      name: "템플릿 (Templates)",
      role:
        "유기체들을 배치해 화면의 뼈대를 만듭니다. 원문은 컴포넌트를 레이아웃 안에 놓아 설계의 콘텐츠 구조를 보여 주는 것이라고 적습니다.",
      notResponsibleFor: [
        "실제 데이터 — 자리만 잡습니다",
        "데이터를 가져오는 일",
      ],
      connects:
        "유기체를 받아 배치합니다. 페이지가 이 뼈대에 실제 값을 넣습니다.",
      inOms:
        "'상단 바 / 필터 영역 / 표 영역 / 페이지 이동' 순으로 놓이는 주문 목록 화면의 뼈대입니다.",
    },
    {
      name: "페이지 (Pages)",
      role:
        "템플릿에 실제 데이터를 넣은 구체적인 사례입니다. 원문은 실제를 대표하는 콘텐츠가 들어갔을 때 UI 가 어떻게 보이는지 보여 주는, 템플릿의 구체적 인스턴스라고 설명합니다.",
      notResponsibleFor: [
        "재사용 — 페이지는 재사용 대상이 아닙니다",
      ],
      connects:
        "템플릿에 데이터를 넣습니다. 데이터를 가져오는 책임은 보통 이 단계에 있습니다.",
      inOms:
        "주문이 0건인 화면, 상품명이 아주 긴 주문이 섞인 화면, 5,000건이 조회된 화면 — 같은 템플릿의 서로 다른 사례입니다.",
    },
  ],

  diagram: {
    runtimeHeading: "버튼부터 페이지까지 조합하고 실제 데이터로 검토합니다.",
    dependencyHeading: "큰 구성 요소가 더 작은 요소를 가져옵니다.",
    cols: 5,
    rows: 3,
    nodes: [
      {
        icon: "focus",
        id: "atom",
        label: "원자",
        sublabel: "버튼 · 태그",
        kind: "store",
        col: 0,
        row: 1,
        detail:
          "더 쪼개면 의미가 없어집니다. 업무를 모르고, 바깥 여백도 스스로 정하지 않습니다. 그래서 어느 화면에서나 쓰입니다.",
      },
      {
        icon: "tile",
        id: "molecule",
        label: "분자",
        sublabel: "검색창",
        kind: "domain",
        col: 1,
        row: 1,
        detail:
          "원자 몇 개가 모여 한 가지 일을 합니다. '검색어를 입력받아 검색한다'가 하나의 일입니다. 아직 업무 개념은 얕습니다.",
      },
      {
        icon: "table",
        id: "organism",
        label: "유기체",
        sublabel: "주문 표",
        kind: "core",
        col: 2,
        row: 1,
        detail:
          "화면의 한 구역입니다. 여기서부터 '주문'이라는 업무 개념이 등장하고, 그만큼 재사용 범위는 좁아집니다.",
      },
      {
        icon: "view",
        id: "template",
        label: "템플릿",
        sublabel: "배치만, 데이터 없음",
        kind: "inbound",
        col: 3,
        row: 1,
        detail:
          "유기체를 어디에 놓을지만 정합니다. 데이터가 없으므로 '구조가 맞는가'만 따로 볼 수 있습니다.",
      },
      {
        icon: "app",
        id: "page",
        label: "페이지",
        sublabel: "실제 데이터",
        kind: "outbound",
        col: 4,
        row: 1,
        detail:
          "템플릿에 실제 값을 넣은 사례입니다. 빈 목록, 긴 상품명, 5,000건 — 같은 템플릿의 여러 사례를 만들어 보는 자리입니다.",
      },
      {
        icon: "eye",
        id: "whole",
        label: "전체로 보기",
        shortLabel: "전체 보기",
        sublabel: "사용자가 보는 것",
        kind: "external",
        col: 3,
        row: 0,
        colSpan: 2,
        detail:
          "사용자는 조각이 아니라 완성된 화면을 봅니다. 아토믹 디자인은 이 시선을 버리지 않으면서 부분도 함께 보게 하려는 틀입니다.",
      },
      {
        icon: "search",
        id: "parts",
        label: "부분으로 보기",
        shortLabel: "부분 보기",
        sublabel: "만드는 사람이 보는 것",
        kind: "external",
        col: 0,
        row: 0,
        colSpan: 2,
        detail:
          "만드는 쪽은 반복되는 조각을 봅니다. 이쪽만 보면 완성된 화면이 어떻게 느껴지는지 놓칩니다.",
      },
      {
        icon: "sync",
        id: "feedback",
        label: "실제 데이터가 설계를 되돌립니다",
        shortLabel: "실제 데이터로 설계 검토",
        sublabel: "페이지 → 원자",
        kind: "store",
        col: 0,
        row: 2,
        colSpan: 5,
        detail:
          "페이지에서 상품명이 길어 줄이 넘치는 것을 보면, 유기체의 배치나 원자의 최대 너비를 고치게 됩니다. 원문이 '단계별 순서가 아니다'라고 못 박는 이유가 이것입니다.",
      },
    ],
    runtimeEdges: [
      { from: "whole", to: "parts", kind: "runtime", label: "반복 요소 찾기" },
      { from: "parts", to: "atom", kind: "runtime", label: "가장 작은 단위 선정" },
      { from: "atom", to: "molecule", kind: "data", label: "조합" },
      { from: "molecule", to: "organism", kind: "data", label: "조합" },
      { from: "organism", to: "template", kind: "data", label: "배치" },
      { from: "template", to: "page", kind: "data", label: "데이터 주입" },
      { from: "page", to: "feedback", kind: "async", label: "문제 발견" },
      { from: "feedback", to: "atom", kind: "async", label: "되돌아가 고침" },
    ],
    dependencyEdges: [
      { from: "molecule", to: "atom", kind: "dependency" },
      { from: "organism", to: "molecule", kind: "dependency" },
      { from: "organism", to: "atom", kind: "dependency" },
      { from: "template", to: "organism", kind: "dependency" },
      { from: "page", to: "template", kind: "dependency" },
    ],
    runtimeNote:
      "왼쪽에서 오른쪽으로 조립되지만, 작업이 그 순서로 진행되는 것은 아닙니다. 페이지에 실제 데이터를 넣어 보고 나서야 '이 카드는 상품명이 길면 무너진다'를 알게 되고, 그러면 유기체의 배치나 원자의 규칙으로 되돌아갑니다. 원문이 이것을 선형 과정이 아니라 사고 모형이라고 말하는 이유입니다.",
    dependencyNote:
      "import 는 언제나 큰 쪽에서 작은 쪽으로만 갑니다. 원자는 분자를 모르고, 분자는 유기체를 모릅니다. 이 한 방향이 깨지는 전형적인 사고는 원자에 'isOrderList' 같은 화면별 플래그가 생기는 것입니다 — 코드상 import 는 없지만 원자가 특정 화면을 알게 되므로, 사실상 역방향 의존입니다.",
    groups: [
      {
        shortLabel: "조합 순서",
        label: "다섯 단계",
        fromCol: 0,
        toCol: 4,
        fromRow: 1,
        toRow: 1,
        tone: "core",
      },
    ],
    altText:
      "5열 3행 그림입니다. 가운데 줄에 원자, 분자, 유기체, 템플릿, 페이지가 왼쪽에서 오른쪽으로 놓여 있고 작은 것이 큰 것에 조합됩니다. 위쪽에는 '부분으로 보기'와 '전체로 보기'가 각각 왼쪽과 오른쪽에 있습니다. 아래쪽에는 페이지에서 발견한 문제가 원자까지 되돌아가 설계를 고친다는 화살표가 전체 폭에 걸쳐 있습니다. import 방향은 언제나 큰 단계에서 작은 단계로만 향합니다.",
  },

  flow: [
    {
      action: "반복되는 모양 찾기",
      trace: [["whole", "parts"]],
      id: "inventory",
      title: "화면에서 반복되는 것을 찾습니다",
      actor: "디자이너 · 개발자 함께",
      what: "완성된 화면 몇 개를 늘어놓고, 같은 모양이 몇 번 나오는지 셉니다.",
      data: "화면 시안 → 반복 요소 목록 (버튼 11종, 태그 4종, 입력창 3종).",
      codeLocation: "아직 코드가 아닙니다 — 디자인 파일과 화면 캡처",
      failure:
        "여기를 건너뛰고 바로 폴더부터 만들면, 실제로 반복되지 않는 것까지 원자로 만들게 됩니다. 쓰이지 않는 공용 컴포넌트가 가장 치우기 어렵습니다.",
      highlight: "parts",
    },
    {
      action: "버튼의 변형과 크기 정리",
      trace: [["parts", "atom"]],
      id: "atoms",
      title: "더 쪼갤 수 없는 것을 원자로 정합니다",
      actor: "원자",
      what: "버튼 11종이 실제로는 변형 3가지와 크기 2가지의 조합인지 확인하고, 그 축으로 정리합니다.",
      data: "변형(primary·secondary·danger) × 크기(sm·md) — 화면 이름이 아닌 축으로.",
      codeLocation: "components/atoms/Button.jsx",
      failure:
        "축이 아니라 화면 이름으로 변형을 만들면(isOrderList) 화면이 늘 때마다 플래그가 늡니다. 변형의 이름이 '어디에 쓰이는지'가 아니라 '무엇인지'를 가리켜야 합니다.",
      highlight: "atom",
    },
    {
      action: "라벨과 입력창 묶기",
      trace: [["atom", "molecule"]],
      id: "molecules",
      title: "함께 다니는 것을 분자로 묶습니다",
      actor: "분자",
      what: "라벨과 입력창과 버튼이 늘 붙어 다니면 하나로 묶습니다.",
      data: "원자 2~3개 → 한 가지 일을 하는 단위.",
      codeLocation: "components/molecules/SearchField.jsx",
      failure:
        "한 번만 함께 쓰이는 것을 묶으면 이름만 늘어납니다. '늘 함께 다니는가'가 기준입니다.",
      highlight: "molecule",
    },
    {
      action: "필터나 표로 조합",
      trace: [["molecule", "organism"]],
      id: "organisms",
      title: "화면의 한 구역을 유기체로 만듭니다",
      actor: "유기체",
      what: "필터 묶음 전체, 주문 표 전체처럼 화면에서 구분되는 구역을 만듭니다.",
      data: "분자와 원자 → 업무 개념을 아는 구역.",
      codeLocation: "components/organisms/OrderFilters.jsx",
      failure:
        "유기체가 직접 서버를 부르기 시작하면 디자인 검수에서 띄울 수 없게 됩니다. 데이터는 페이지가 넣어 주는 편이 낫습니다.",
      highlight: "organism",
    },
    {
      action: "콘텐츠 자리 배치",
      trace: [["organism", "template"]],
      id: "template",
      title: "데이터 없이 배치만 확인합니다",
      actor: "템플릿",
      what: "유기체를 자리에 놓고, 콘텐츠 구조가 맞는지만 봅니다.",
      data: "자리 표시용 빈 상자들.",
      codeLocation: "templates/OrderListTemplate.jsx",
      failure:
        "템플릿에서 데이터를 가정하면(항상 3줄) 실제 데이터에서 무너집니다. 템플릿은 '몇 개가 오든' 버티는 배치여야 합니다.",
      highlight: "template",
    },
    {
      action: "실제 값으로 페이지 확인",
      trace: [["template", "page"]],
      id: "page",
      title: "실제 데이터를 넣어 봅니다",
      actor: "페이지",
      what: "빈 목록, 상품명이 아주 긴 주문, 5,000건이 조회된 경우를 각각 만들어 봅니다.",
      data: "실제를 대표하는 데이터 — 평균이 아니라 가장자리.",
      codeLocation: "pages/OrderListPage.jsx 와 그 사례들",
      failure:
        "예쁜 예시 데이터만 넣어 보면 통과합니다. 긴 글자와 빈 목록을 일부러 넣지 않으면 그 문제는 사용자가 먼저 발견합니다.",
      highlight: "page",
    },
    {
      action: "넘치는 문구와 버튼 수정",
      trace: [["page", "feedback"], ["feedback", "atom"]],
      id: "back",
      title: "발견한 문제를 들고 되돌아갑니다",
      actor: "전 단계",
      what: "상품명이 넘치면 유기체의 배치를, 버튼이 안 맞으면 원자의 규칙을 고칩니다.",
      data: "페이지에서 얻은 사실 → 더 작은 단계의 수정.",
      codeLocation: "다시 atoms/ 또는 organisms/",
      failure:
        "다섯 단계를 '순서'로 이해하면 이 되돌아감이 '재작업'처럼 느껴집니다. 원문은 선형 과정이 아니라고 분명히 적습니다.",
      highlight: "feedback",
    },
  ],

  directory: {
    tree: [
      { path: "src/components", depth: 0, kind: "dir" },
      {
        path: "atoms",
        depth: 1,
        kind: "dir",
        note: "업무를 모르는 조각. 아무것도 import 하지 않습니다.",
      },
      { path: "Button.jsx", depth: 2, kind: "file" },
      { path: "Tag.jsx", depth: 2, kind: "file" },
      { path: "Money.jsx", depth: 2, kind: "file" },
      {
        path: "molecules",
        depth: 1,
        kind: "dir",
        note: "원자 몇 개가 한 가지 일을 하는 단위.",
      },
      { path: "SearchField.jsx", depth: 2, kind: "file" },
      { path: "FilterSelect.jsx", depth: 2, kind: "file" },
      {
        path: "organisms",
        depth: 1,
        kind: "dir",
        note: "화면의 한 구역. 업무 개념이 여기서 등장합니다.",
      },
      { path: "OrderFilters.jsx", depth: 2, kind: "file" },
      { path: "OrderTable.jsx", depth: 2, kind: "file" },
      {
        path: "templates",
        depth: 1,
        kind: "dir",
        note: "배치만. 데이터를 가정하지 않습니다.",
      },
      { path: "OrderListTemplate.jsx", depth: 2, kind: "file" },
      {
        path: "src/pages",
        depth: 0,
        kind: "dir",
        note: "템플릿에 실제 데이터를 넣는 자리.",
      },
      { path: "OrderListPage.jsx", depth: 1, kind: "file" },
    ],
    rationale: [
      {
        title: "폴더 이름을 단계 이름으로 둔 이유",
        detail:
          "경로가 곧 '이것이 무엇을 알아도 되는가'를 말해 줍니다. atoms/ 아래 파일에서 order 라는 단어가 보이면 그 자체로 신호입니다. 이름이 대화의 공통어가 되는 것이 이 방법의 목적이므로, 폴더에도 같은 이름을 쓰면 말과 구조가 어긋나지 않습니다.",
      },
      {
        title: "templates 를 components 안에 둔 이유",
        detail:
          "템플릿은 아직 데이터가 없는 조립품이므로 페이지보다 컴포넌트에 가깝습니다. 데이터를 가져오는 책임이 들어가는 순간부터 pages 로 넘어갑니다. 이 경계가 '어디서 서버를 부르는가'와 같아지도록 맞춥니다.",
      },
      {
        title: "원자가 바깥 여백을 갖지 않게 하는 이유",
        detail:
          "원자에 margin 이 있으면 그 원자는 특정 배치를 전제한 것이 되고, 다른 자리에서 쓸 때마다 그 여백을 지우는 예외가 붙습니다. 간격은 놓는 쪽(분자·유기체)이 정하게 두면 원자가 끝까지 자유로워집니다.",
      },
    ],
    alternatives:
      "다섯 단계를 그대로 폴더로 쓰지 않는 팀도 많습니다. 실무에서는 분자와 유기체의 경계가 자주 모호해서 ui/ 와 widgets/ 두 단계로 줄이거나, 기능 분할 설계(FSD)처럼 기능별 폴더 안에서 크기를 나누는 구성을 씁니다. 아토믹 디자인은 폴더 규칙이 아니라 사고 틀이므로, 이름만 빌려 쓰고 폴더는 다르게 가도 모순이 아닙니다.",
    caveat:
      "폴더를 다섯 개 만들었다고 아토믹 디자인을 한 것은 아닙니다. 원자에 화면별 플래그가 붙어 있으면 그 원자는 이미 여러 화면을 알고 있고, 폴더 이름은 그 사실을 숨깁니다. 또 원문은 이 방법이 CSS 나 JavaScript 아키텍처 같은 웹 전용 주제와는 무관하다고 분명히 적습니다 — 폴더 구조는 이 방법이 말하는 바가 아닙니다.",
  },

  code: {
    intro:
      "같은 주문 목록 화면을 다섯 단계로 나눠 봅니다. 중요한 것은 파일이 어디 있느냐가 아니라, 각 단계가 무엇을 알고 무엇을 모르는가입니다. React 예제로 다섯 단계를 모두 보여 주고, Vue 예제로는 단계가 올라갈수록 아는 것이 늘어나는 모습을 같은 방식으로 확인합니다.",
    howToRun:
      "atoms 와 molecules 는 값만 넘기면 바로 띄워 볼 수 있습니다 — 서버도, 라우터도 필요 없습니다. templates 는 유기체를 자리에 놓기만 하므로 빈 상자를 넘겨도 배치를 확인할 수 있습니다. pages 만 서버를 부릅니다. '이 파일을 혼자 띄울 수 있는가'가 단계를 판별하는 실질적인 기준입니다.",
    tracks: [
      {
        id: "react",
        label: "React",
        stack: "React 19 · JavaScript (JSX)",
        files: [
          {
            path: "components/atoms/Button.jsx + Tag.jsx",
            treePaths: ["components/atoms/Button.jsx", "components/atoms/Tag.jsx"],
            lang: "jsx",
            highlightLines: [8, 9, 13, 14, 19],
            highlightNote:
              "변형의 이름이 '어디에 쓰이는지'가 아니라 '무엇인지'를 가리킨다는 점입니다. 이 규칙 하나가 화면별 플래그가 쌓이는 것을 막습니다.",
            code: `// ── components/atoms/Button.jsx ──────────────────────
// 변형의 축은 "무엇인가"이지 "어디에 쓰이는가"가 아닙니다.
// isOrderList 같은 이름이 들어오는 순간
// 이 원자는 특정 화면을 알게 되고,
// 화면이 늘 때마다 플래그가 하나씩 늘어납니다.
// 또 바깥 여백(margin)을 갖지 않습니다 —
// 간격은 이 버튼을 "놓는 쪽"이 정합니다.
const VARIANTS = ['primary', 'secondary', 'danger'];
const SIZES = ['sm', 'md'];

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  ...rest
}) {
  return (
    <button type={type} className={\`btn btn--\${variant} btn--\${size}\`} {...rest}>
      {children}
    </button>
  );
}

// ── components/atoms/Tag.jsx ─────────────────────────
export function Tag({ tone = 'neutral', children }) {
  // 주문도 상태 코드도 모릅니다. 색과 글자만 압니다.
  // "PLACED 를 접수로 바꾸는 일"은 이 원자의 책임이 아닙니다.
  return <span className={\`tag tag--\${tone}\`}>{children}</span>;
}`,
            does:
              "가장 작은 조각 둘입니다. 버튼은 변형과 크기만, 태그는 색조와 글자만 받습니다.",
            connects:
              "아무것도 import 하지 않습니다. 분자·유기체·템플릿이 모두 이것을 씁니다.",
            principle:
              "원자는 업무도 모르고 자기가 놓일 자리도 모릅니다. 아는 것이 없을수록 쓰이는 자리가 많아집니다.",
            production:
              "실제 디자인 시스템의 버튼은 로딩 상태, 비활성, 아이콘 자리, 키보드 포커스 표시를 함께 다룹니다. 또 disabled 대신 aria-disabled 를 써서 초점을 잃지 않게 하는 선택도 자주 필요합니다.",
          },
          {
            path: "components/molecules/SearchField.jsx",
            lang: "jsx",
            highlightLines: [16, 19, 22, 25],
            highlightNote:
              "원자 셋을 묶어 '한 가지 일'을 만드는 부분과, 그 일의 결과를 바깥에 콜백으로만 알리는 부분입니다.",
            code: `import { useState } from 'react';
import { Button } from '../atoms/Button';

export function SearchField({ label, defaultValue = '', onSearch }) {
  // 입력 중인 글자는 자기만 씁니다 — 바깥에 알릴 필요가 없습니다.
  // 이렇게 "자기 안에서만 쓰이는 상태"는 분자가 가져도
  // 재사용을 막지 않습니다. 바깥 세상(서버·라우터)을
  // 아는 것과는 다른 이야기입니다.
  const [value, setValue] = useState(defaultValue);

  return (
    <form
      className="search-field"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(value.trim());
      }}
    >
      <label className="search-field__label" htmlFor="q">
        {label}
      </label>
      <input id="q" value={value} onChange={(e) => setValue(e.target.value)} />
      {/* 결과는 콜백으로만 나갑니다. 검색을 "실행"하는 것은
          이 분자가 아니라 이것을 쓰는 쪽입니다. */}
      <Button type="submit" variant="primary">
        검색
      </Button>
    </form>
  );
}`,
            does:
              "라벨·입력창·버튼을 묶어 '검색어를 입력받아 넘긴다'는 한 가지 일을 합니다.",
            connects:
              "원자 Button 을 씁니다. 바깥으로는 onSearch 콜백 하나만 냅니다.",
            principle:
              "분자는 자기만 쓰는 상태를 가져도 됩니다. 경계는 '상태가 있느냐'가 아니라 '바깥 세상을 아느냐'입니다 — 여기엔 서버도 라우터도 없습니다.",
            production:
              "검색 입력은 보통 디바운스와 조합 중인 한글 입력(IME) 처리가 필요합니다. 또 결과 수가 바뀌었음을 스크린리더에 알리는 라이브 영역도 있어야 합니다.",
          },
          {
            path: "components/templates/OrderListTemplate.jsx + pages/OrderListPage.jsx",
            treePaths: ["components/templates/OrderListTemplate.jsx", "pages/OrderListPage.jsx"],
            lang: "jsx",
            highlightLines: [2, 10, 11, 12, 13, 30, 33, 34, 35, 36, 37],
            highlightNote:
              "템플릿이 데이터를 전혀 가정하지 않는 부분과, 실제 데이터를 넣는 책임이 페이지 하나에만 있는 부분입니다.",
            code: `// ── templates/OrderListTemplate.jsx ──────────────────
export function OrderListTemplate({ header, filters, table, pagination }) {
  // 데이터를 모릅니다. 몇 줄이 오는지도 모릅니다.
  // 받은 것을 자리에 놓기만 하므로,
  // 빈 상자를 넘겨도 배치가 맞는지 확인할 수 있습니다.
  // "항상 3줄"처럼 데이터를 가정하면
  // 실제 데이터에서 무너집니다.
  return (
    <div className="page">
      <header className="page__header">{header}</header>
      <section className="page__filters">{filters}</section>
      <section className="page__main">{table}</section>
      <footer className="page__footer">{pagination}</footer>
    </div>
  );
}

// ── pages/OrderListPage.jsx ──────────────────────────
import { useOrders } from '../hooks/useOrders';
import { OrderListTemplate } from '../components/templates/OrderListTemplate';
import { OrderFilters } from '../components/organisms/OrderFilters';
import { OrderTable } from '../components/organisms/OrderTable';
import { Pagination } from '../components/molecules/Pagination';

export function OrderListPage() {
  // 서버를 부르는 곳은 여기 하나입니다.
  // 아래 단계들은 전부 값만 받으므로
  // 서버 없이도 그대로 띄워 볼 수 있습니다.
  const { rows, loading, page, totalPages, filters, setFilters, setPage } =
    useOrders();

  return (
    <OrderListTemplate
      header={<h1>주문 목록</h1>}
      filters={<OrderFilters value={filters} onChange={setFilters} />}
      table={<OrderTable rows={rows} loading={loading} />}
      pagination={
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      }
    />
  );
}`,
            does:
              "템플릿은 네 구역의 배치를 정하고, 페이지는 데이터를 가져와 그 자리에 실제 값을 채웁니다.",
            connects:
              "페이지가 유기체·분자를 만들어 템플릿에 넘깁니다. 템플릿은 무엇이 들어오는지 모릅니다.",
            principle:
              "데이터를 아는 단계가 가장 바깥 하나뿐입니다. 그래서 그 아래 전부가 '혼자 띄울 수 있는' 상태로 남고, 디자인 검수와 컴포넌트 카탈로그가 가능해집니다.",
            production:
              "실제로는 템플릿에 반응형 분기(좁은 화면에서 필터를 접기)가 들어가고, 페이지에는 주소와 필터를 맞추는 처리가 붙습니다. 두 가지 모두 생략했습니다.",
          },
        ],
      },
      {
        id: "vue",
        label: "Vue",
        stack: "Vue 3 · JavaScript · <script setup>",
        files: [
          {
            path: "components/atoms/Button.vue + organisms/OrderFilters.vue",
            lang: "vue",
            highlightLines: [5, 6, 7, 8, 26, 27, 29, 34, 45, 51],
            highlightNote:
              "같은 파일 두 개를 나란히 두어, 단계가 올라갈수록 아는 것이 늘어나는 모습을 바로 비교할 수 있게 했습니다.",
            code: `<!-- ── components/atoms/Button.vue ─────────────────── -->
<script setup>
// 아는 것: 변형과 크기. 그게 전부입니다.
// 주문도, 필터도, 자기가 어느 화면에 있는지도 모릅니다.
defineProps({
  variant: { type: String, default: 'secondary' },
  size: { type: String, default: 'md' },
  type: { type: String, default: 'button' },
});
</script>

<template>
  <button :type="type" :class="\`btn btn--\${variant} btn--\${size}\`">
    <slot />
  </button>
</template>

<!-- ── components/organisms/OrderFilters.vue ────────── -->
<script setup>
import FilterSelect from '../molecules/FilterSelect.vue';
import SearchField from '../molecules/SearchField.vue';

// 아는 것: "주문에는 쇼핑몰과 상태라는 것이 있다".
// 업무 개념이 여기서 처음 등장합니다.
// 그만큼 이 컴포넌트가 쓰일 수 있는 자리는 좁아집니다.
const props = defineProps({ value: { type: Object, required: true } });
const emit = defineEmits(['change']);

const MALLS = [
  { value: 'all', label: '전체' },
  { value: 'mall-a', label: 'A몰' },
  { value: 'mall-b', label: 'B몰' },
];
const STATUSES = [
  { value: 'all', label: '전체' },
  { value: 'PLACED', label: '접수' },
  { value: 'PAID', label: '결제완료' },
];
</script>

<template>
  <div class="order-filters">
    <FilterSelect
      label="쇼핑몰"
      :options="MALLS"
      :value="props.value.mallId"
      @change="(v) => emit('change', { mallId: v })"
    />
    <FilterSelect
      label="주문 상태"
      :options="STATUSES"
      :value="props.value.status"
      @change="(v) => emit('change', { status: v })"
    />
    <SearchField label="주문번호" @search="(q) => emit('change', { keyword: q })" />
  </div>
</template>`,
            does:
              "원자 하나와 유기체 하나를 나란히 보여 줍니다. 버튼은 변형만 알고, 필터 묶음은 '쇼핑몰'과 '주문 상태'라는 업무 개념을 압니다.",
            connects:
              "유기체가 분자를 쓰고, 분자가 원자를 씁니다. 반대 방향은 없습니다.",
            principle:
              "단계가 올라갈수록 아는 것이 늘고 쓰일 수 있는 자리는 줄어듭니다. 이 맞바꿈을 눈으로 보게 하는 것이 다섯 단계에 이름을 붙이는 이유입니다.",
            production:
              "쇼핑몰과 상태 목록을 컴포넌트 안에 박아 두었습니다. 실제로는 서버에서 받거나 설정으로 주입해야 하고, 그러면 이 유기체도 '혼자 띄울 수 있는' 성질을 잃게 됩니다 — 목록을 props 로 받게 두는 편이 낫습니다.",
          },
        ],
      },
    ],
    omitted: [
      "컴포넌트 카탈로그 설정 — 각 단계를 모아 보여 주는 도구",
      "디자인 토큰 — 색·간격·글자 크기를 이름으로 고정하는 층",
      "반응형 분기 — 좁은 화면에서의 배치 변화",
      "원자의 접근성 세부 — 포커스 표시, aria-disabled, 키보드 조작",
      "실제 데이터 사례들 — 빈 목록·긴 글자·대량 데이터 화면",
    ],
  },

  changes: [
    {
      id: "new-variant",
      label: "버튼 변형",
      trigger: "'위험' 색의 작은 버튼이 필요합니다.",
      before:
        "공통 Button은 variant에 danger, size에 sm을 이미 지원합니다. 두 속성을 함께 사용한 화면은 아직 없습니다.",
      impactPoint:
        "버튼을 쓰는 화면에서 기존 두 속성을 조합합니다.",
      touched: [
        {
          path: "사용하는 화면 한 곳",
          why: "variant=\"danger\" size=\"sm\" 으로 씁니다.",
        },
      ],
      untouched: [
        {
          path: "components/atoms/Button.jsx",
          why: "축의 조합이므로 버튼 자체는 고칠 것이 없습니다.",
        },
        { path: "components/organisms/OrderTable.jsx", why: "무관합니다." },
      ],
      caveat:
        "축으로 정리되어 있을 때만 성립합니다. 디자인이 '이 자리에서만 조금 다른 빨강'을 요구하면 축으로 설명되지 않고, 그때가 플래그가 다시 붙기 시작하는 지점입니다. 그 요구를 디자인 쪽에서 축에 맞춰 다시 정리할 수 있는지가 실제 관건입니다.",
      condition:
        "변형의 이름이 '무엇인가'를 가리킬 때 성립합니다. 화면 이름이 들어간 순간 조합이 아니라 열거가 됩니다.",
      versus:
        "축이 없었다면 isOrderListDanger 같은 플래그가 하나 더 늘고, 그 조합이 실제로 쓰이는지 아무도 모르게 됩니다.",
    },
    {
      id: "long-name",
      label: "긴 상품명",
      trigger: "상품명이 아주 긴 주문에서 표가 무너집니다.",
      before:
        "주문 표는 짧은 상품명으로만 검증했습니다. 긴 이름이 들어오면 상태 태그가 밀려납니다.",
      impactPoint:
        "페이지 단계에 '긴 상품명' 사례를 만들어 두고, 거기서 드러난 문제를 유기체와 원자로 되돌려 고칩니다.",
      touched: [
        { path: "components/organisms/OrderTable.jsx", why: "열 너비와 줄바꿈 규칙을 정합니다." },
        { path: "components/atoms/Tag.jsx", why: "태그가 줄어들지 않게 최소 너비를 둡니다." },
        { path: "pages/OrderListPage.jsx의 검수 사례", why: "긴 상품명이 있는 주문으로 좁은 화면을 다시 확인합니다." },
      ],
      untouched: [
        { path: "components/templates/OrderListTemplate.jsx", why: "페이지의 영역 배치는 유지합니다." },
        { path: "components/atoms/Button.jsx", why: "무관합니다." },
      ],
      caveat:
        "'되돌아가 고치는 것'이 이 방법의 일부라는 점이 중요합니다. 다섯 단계를 작업 순서로 오해하면 이 수정이 재작업처럼 느껴지고, 그러면 사례를 만들어 보는 단계를 건너뛰게 됩니다.",
      condition:
        "페이지 단계에서 가장자리 데이터를 일부러 넣어 볼 때만 발견됩니다. 평균적인 예시만 쓰면 이 흐름 자체가 일어나지 않습니다.",
      versus:
        "단계 이름이 없었다면 '어느 수준에서 고쳐야 하는가'를 매번 새로 정해야 했고, 보통은 문제가 보이는 화면에서만 덧붙여 고치게 됩니다.",
    },
    {
      id: "rename-stage",
      label: "단계 단순화",
      trigger: "분자와 유기체의 경계가 늘 논쟁이 되어, 두 단계를 하나로 합칩니다.",
      before:
        "'필터 하나는 분자, 필터 묶음은 유기체'가 맞는지 매번 토론했고, 결론이 사람마다 달랐습니다.",
      impactPoint:
        "폴더를 ui/ 와 widgets/ 두 단계로 줄입니다. 바라보는 방식은 그대로 두고 이름만 줄입니다.",
      touched: [
        { path: "components/ 폴더 구조", why: "molecules 와 organisms 를 합칩니다." },
        { path: "import 경로들", why: "경로가 바뀝니다." },
      ],
      untouched: [
        {
          path: "각 컴포넌트의 내용",
          why: "무엇을 알고 무엇을 모르는지는 그대로입니다.",
        },
      ],
      caveat:
        "이것이 아토믹 디자인을 '버리는' 것은 아닙니다. 원문은 이 방법이 엄격한 교리가 아니라고 적고, 웹 전용 주제인 CSS 나 JavaScript 아키텍처와는 무관하다고도 밝힙니다. 폴더는 이 방법이 말하는 바가 아니므로, 이름을 줄이는 것은 모순이 아닙니다.",
      condition:
        "팀이 '전체와 부분을 함께 본다'는 핵심을 유지할 때만 괜찮습니다. 단계 이름을 줄이면서 그 시선까지 버리면 처음 문제로 돌아갑니다.",
      versus:
        "다섯 단계를 끝까지 고집하면 경계 논쟁에 쓰는 시간이 얻는 것보다 커질 수 있습니다.",
    },
  ],

  pros: [
    {
      claim: "디자이너와 개발자가 같은 말을 씁니다",
      because:
        "조각의 크기에 이름이 생기면 '그 버튼이 어떤 버튼이죠'를 묻지 않게 되고, 디자인 파일의 구조와 코드의 구조가 맞춰집니다.",
      unless:
        "이름만 빌려 쓰고 기준을 공유하지 않으면 '이건 분자인가 유기체인가' 논쟁으로 바뀝니다. 이름이 합의를 대신해 주지는 않습니다.",
    },
    {
      claim: "전체와 부분을 동시에 보게 됩니다",
      because:
        "원문이 밝히는 목적 그대로입니다 — 인터페이스를 하나의 완결된 전체이자 부분의 모음으로 동시에 생각하게 하는 틀입니다.",
      unless:
        "조각만 만들고 페이지 단계를 건너뛰면 반쪽만 남습니다. 완성된 화면을 보지 않으면 조각이 모여 어떤 느낌이 되는지 알 수 없습니다.",
    },
    {
      claim: "실제 데이터로 검증할 자리가 작업 흐름에 생깁니다",
      because:
        "마지막 단계가 '실제를 대표하는 콘텐츠를 넣은 구체적 사례'로 정의되어 있어, 긴 글자와 빈 목록을 확인하는 일이 선택이 아니라 단계가 됩니다.",
      unless:
        "그 단계에서 예쁜 예시만 쓰면 아무것도 검증되지 않습니다. 가장자리 데이터를 일부러 넣는 습관이 함께 가야 합니다.",
    },
    {
      claim: "재사용 범위를 판단하기 쉬워집니다",
      because:
        "단계가 올라갈수록 아는 것이 늘고 쓰일 자리는 줄어든다는 관계가 분명해집니다. '이걸 원자로 둘 수 있나'는 곧 '업무를 몰라도 되나'입니다.",
      unless:
        "원자에 화면별 플래그가 붙기 시작하면 이 판단 기준이 무너집니다. 그때 폴더 이름은 더 이상 아무것도 보장하지 않습니다.",
    },
  ],

  cons: [
    {
      claim: "분자와 유기체의 경계가 모호합니다",
      because:
        "'비교적 단순한'과 '비교적 복잡한'이라는 기준이 상대적이라, 같은 것을 두고 사람마다 답이 다릅니다.",
      unless:
        "두 단계를 하나로 합치면 논쟁이 사라집니다. 많은 팀이 실제로 그렇게 하고, 원문도 엄격한 교리가 아니라고 적으므로 모순이 아닙니다.",
    },
    {
      claim: "다섯 단계를 작업 순서로 오해하기 쉽습니다",
      because:
        "원자부터 페이지까지 번호가 붙은 것처럼 보이기 때문입니다. 원문은 이것을 선형 과정으로 해석하지 말라고 직접 경고합니다.",
      unless:
        "'페이지에서 발견한 것을 들고 원자로 되돌아가는' 흐름을 팀이 정상으로 받아들이면 괜찮습니다. 되돌아감을 재작업으로 보면 오해가 굳습니다.",
    },
    {
      claim: "폴더 구조로 환원되기 쉽습니다",
      because:
        "다섯 폴더를 만드는 것이 가장 눈에 보이는 실천이라, 그것만 하고 끝내기 쉽습니다.",
      unless:
        "원문은 이 방법이 CSS 나 JavaScript 아키텍처 같은 웹 전용 주제와 무관하며, 웹이 아닌 인터페이스에도 적용된다고 적습니다. 폴더는 이 방법의 내용이 아닙니다.",
    },
    {
      claim: "작은 프로젝트에는 층이 많습니다",
      because:
        "화면이 서넛인데 다섯 단계를 두면, 한 화면을 이해하려고 다섯 폴더를 오가게 됩니다.",
      unless:
        "반복이 실제로 생긴 뒤에 이름을 붙이면 비용이 거의 없습니다. 먼저 만들고 나중에 분류하는 순서가 가능합니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "디자이너와 개발자가 함께 디자인 시스템을 만들 때",
        why:
          "이 방법이 애초에 '인터페이스 디자인 시스템을 만들기 위한' 것이라고 정의되어 있습니다. 공통 어휘가 가장 크게 필요한 상황입니다.",
      },
      {
        case: "같은 조각이 여러 제품·여러 화면에 쓰일 때",
        why:
          "어느 크기를 공용으로 둘지 판단해야 하고, 그 판단에 이름이 필요합니다.",
      },
      {
        case: "비슷하지만 다른 것이 이미 여러 벌 생겼을 때",
        why:
          "반복되는 것을 세고 축으로 정리하는 첫 단계가 그 자체로 효과가 큽니다.",
      },
    ],
    overkillWhen: [
      {
        case: "화면이 서넛이고 재사용이 거의 없을 때",
        why:
          "다섯 단계의 이동 비용만 남습니다. 반복이 생긴 뒤에 이름을 붙여도 늦지 않습니다.",
      },
      {
        case: "단계 이름을 폴더로만 쓰고 전체를 보지 않을 때",
        why:
          "이 방법의 목적은 전체와 부분을 함께 보는 것인데, 그 시선 없이 폴더만 남으면 이동 비용만 치릅니다.",
      },
      {
        case: "분자·유기체 경계 토론이 실제 작업보다 길어질 때",
        why:
          "단계를 줄이는 편이 낫습니다. 이름은 합의를 돕는 수단이지 목적이 아닙니다.",
      },
    ],
    teamNeeds:
      "다섯 단계가 작업 순서가 아니라는 것, 그리고 페이지에서 발견한 문제를 들고 원자로 되돌아가는 일이 정상이라는 것에 팀이 합의해야 합니다. 이 합의가 없으면 되돌아감이 재작업으로 보이고, 그러면 실제 데이터를 넣어 보는 단계부터 건너뛰게 됩니다. 디자이너가 함께 쓰지 않으면 공통 어휘라는 가장 큰 이점이 사라진다는 점도 중요합니다.",
    smallProjectCost:
      "화면 서넛짜리 프로젝트라면 먼저 만들고, 같은 모양이 세 번째 나타났을 때 그 조각만 원자로 올리는 순서가 낫습니다. 처음부터 다섯 폴더를 만들면 실제로 반복되지 않는 것까지 공용으로 만들게 되고, 쓰이지 않는 공용 컴포넌트가 가장 치우기 어렵습니다.",
  },

  misconceptions: [
    {
      claim: "아토믹 디자인은 다섯 단계를 순서대로 밟는 작업 절차다.",
      verdict: "아니요",
      explanation:
        "원문은 이것을 분명히 부정합니다. 아토믹 디자인이 선형 과정이 아니라 사용자 인터페이스를 하나의 완결된 전체이자 부분의 모음으로 '동시에' 생각하게 돕는 사고 모형이라고 적고, 다섯 단계를 'Step 1: atoms; Step 2: molecules...' 처럼 해석하지 말라고 직접 경고합니다. 실제로는 페이지에 실제 데이터를 넣어 본 뒤 원자의 규칙을 고치는 일이 자주 일어나고, 그것이 정상입니다.",
    },
    {
      claim: "atoms·molecules·organisms 폴더를 만들면 아토믹 디자인을 적용한 것이다.",
      verdict: "아니요",
      explanation:
        "원문은 아토믹 디자인이 CSS 나 JavaScript 아키텍처 같은 웹 전용 주제와는 무관하며, 웹에 한정되지 않고 모든 사용자 인터페이스에 적용된다고 적습니다. 폴더 구조는 이 방법이 말하는 내용이 아니라 그것을 코드에 옮긴 한 가지 방식일 뿐입니다. 폴더는 다섯 개인데 원자에 화면별 플래그가 붙어 있다면, 이름만 빌린 것입니다.",
    },
    {
      claim: "React 컴포넌트를 나누는 방법이다.",
      verdict: "아니요",
      explanation:
        "원문에는 React 라는 단어가 등장하지 않습니다. 이 방법은 특정 라이브러리의 컴포넌트 분할 규칙이 아니라 인터페이스를 바라보는 틀이고, 원문도 웹이 아닌 인터페이스에까지 적용된다고 밝힙니다. React·Vue·디자인 파일 어디서든 같은 어휘를 쓸 수 있다는 점이 오히려 이 방법의 쓸모입니다.",
    },
    {
      claim: "원자는 작기만 하면 되므로, 화면별 옵션을 붙여도 여전히 원자다.",
      verdict: "아니요",
      explanation:
        "크기가 기준이 아니라 '더 쪼갤 수 없는 기본 단위인가'가 기준입니다. Button 에 isOrderList 같은 옵션이 붙는 순간 그 버튼은 특정 화면을 알게 되고, 화면이 늘 때마다 옵션이 늘어납니다. 코드상 import 는 없지만 사실상 역방향 의존이며, 재사용 가능한 기본 단위라는 성질을 잃습니다. 변형의 이름이 '어디에 쓰이는가'가 아니라 '무엇인가'를 가리켜야 합니다.",
    },
    {
      claim: "템플릿과 페이지는 같은 것이다.",
      verdict: "아니요",
      explanation:
        "원문은 템플릿을 컴포넌트를 레이아웃 안에 놓아 콘텐츠 구조를 보여 주는 것으로, 페이지를 실제를 대표하는 콘텐츠가 들어갔을 때 UI 가 어떻게 보이는지 보여 주는 템플릿의 구체적 인스턴스로 구분합니다. 이 구분이 실용적인 이유는, 데이터 없이 배치만 보는 단계와 가장자리 데이터를 일부러 넣어 보는 단계가 서로 다른 문제를 잡아내기 때문입니다.",
    },
  ],

  related: [
    {
      slug: "component-based",
      relation: "전제. 먼저 조각으로 쪼개야 그 크기에 이름을 붙일 수 있습니다.",
    },
    {
      slug: "presentational-container",
      relation:
        "조합. 원자와 분자는 거의 언제나 받은 값만 그리는 쪽입니다. 바깥 세상은 페이지 단계에서 들어옵니다.",
    },
    {
      slug: "feature-sliced",
      relation:
        "다른 축. 아토믹 디자인은 조각의 크기를, 기능 분할은 조각이 속한 기능을 말합니다. 함께 쓸 수 있습니다.",
    },
    {
      slug: "micro-frontends",
      relation:
        "관련. 여러 팀이 한 화면을 나눠 맡을 때, 공통 조각을 어느 단계까지 공유할지가 바로 이 어휘로 논의됩니다.",
    },
  ],

  takeaways: [
    "조각의 크기에 공통 이름을 붙여, 디자이너와 개발자가 같은 말을 쓰게 하는 사고 틀입니다. 폴더 규칙이 아닙니다.",
    "다섯 단계는 작업 순서가 아닙니다. 원문이 선형 과정이 아니라고 직접 못 박고, 페이지에서 원자로 되돌아가는 일이 정상입니다.",
    "단계가 올라갈수록 아는 것이 늘고 쓰일 자리는 줄어듭니다. '이걸 원자로 둘 수 있나'는 '업무를 몰라도 되나'와 같은 질문입니다.",
    "원자에 화면 이름이 들어간 옵션이 붙으면 그것은 더 이상 원자가 아닙니다. 변형의 축은 '무엇인가'여야 합니다.",
    "마지막 단계가 '실제 데이터'라는 점이 핵심입니다. 긴 상품명과 빈 목록을 확인할 자리가 작업 흐름 안에 생깁니다.",
  ],

  quiz: [
    {
      question:
        "팀이 atoms·molecules·organisms·templates·pages 폴더를 만들고 컴포넌트를 모두 옮겼습니다. 그런데 Button 에는 isOrderList, compactOnMobile 같은 옵션이 붙어 있습니다. 이 상태를 어떻게 봐야 할까요?",
      options: [
        "폴더가 다섯 개이므로 아토믹 디자인이 적용된 것입니다",
        "Button 이 특정 화면을 알고 있으므로 원자의 성질을 잃었고, 폴더 이름이 그 사실을 숨기고 있습니다",
        "옵션이 많을수록 재사용성이 높으므로 좋은 원자입니다",
        "원자에는 원래 옵션을 많이 두는 것이 정상입니다",
      ],
      answerIndex: 1,
      explanation:
        "원자의 기준은 크기가 아니라 '더 쪼갤 수 없는 기본 단위인가'이고, 실질적으로는 '업무와 화면을 모르는가'입니다. isOrderList 가 붙는 순간 그 버튼은 특정 화면을 알게 되고 화면이 늘 때마다 옵션이 늡니다. 원문도 아토믹 디자인이 CSS·JavaScript 아키텍처 같은 주제와 무관하다고 적으므로, 폴더를 만든 것만으로는 적용했다고 할 수 없습니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "페이지에 실제 주문 데이터를 넣어 보니 상품명이 긴 주문에서 표가 무너졌습니다. Brad Frost 의 원문에 비추어 이 상황은 무엇일까요?",
      options: [
        "앞 단계를 잘못했다는 뜻이므로 처음부터 다시 해야 합니다",
        "페이지 단계는 검증용이 아니므로 무시해도 됩니다",
        "정상적인 흐름입니다 — 원문은 다섯 단계가 선형 과정이 아니라고 적고, 전체와 부분을 동시에 보게 하는 사고 모형이라고 설명합니다",
        "템플릿에 데이터를 더 많이 가정해 두었어야 합니다",
      ],
      answerIndex: 2,
      explanation:
        "원문은 아토믹 디자인을 선형 과정이 아니라 사고 모형이라고 못 박고, 다섯 단계를 'Step 1: atoms' 식으로 해석하지 말라고 경고합니다. 페이지에서 발견한 것을 들고 유기체나 원자로 되돌아가 고치는 것은 재작업이 아니라 이 방법이 의도한 흐름입니다. 오히려 그 단계를 건너뛰면 문제를 사용자가 먼저 발견하게 됩니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "Brad Frost 의 원문이 템플릿과 페이지를 구분하는 방식으로 맞는 것은 무엇일까요?",
      options: [
        "템플릿은 데이터를 가져오고 페이지는 그리기만 합니다",
        "템플릿은 컴포넌트를 레이아웃에 놓아 콘텐츠 구조를 보여 주고, 페이지는 실제를 대표하는 콘텐츠가 들어간 템플릿의 구체적 사례입니다",
        "템플릿은 모바일용이고 페이지는 데스크톱용입니다",
        "둘은 같은 것이며 이름만 다릅니다",
      ],
      answerIndex: 1,
      explanation:
        "원문은 템플릿을 컴포넌트를 레이아웃 안에 배치해 설계의 콘텐츠 구조를 드러내는 페이지 수준의 객체로, 페이지를 실제를 대표하는 콘텐츠가 들어갔을 때 UI 가 어떻게 보이는지 보여 주는 템플릿의 구체적 인스턴스로 설명합니다. 이 구분이 실용적인 이유는 데이터 없이 배치를 보는 일과 가장자리 데이터를 넣어 보는 일이 서로 다른 문제를 잡아내기 때문입니다.",
      sectionAnchor: "components",
      sectionLabel: "핵심 구성 요소",
    },
  ],

  sources: [
    {
      title: "Atomic Design Methodology (Chapter 2)",
      author: "Brad Frost",
      url: "https://atomicdesign.bradfrost.com/chapter-2/",
      helpsWith: "원자부터 실제 콘텐츠를 넣은 페이지까지 다섯 단계를 예로 들어 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "서적 공개 자료",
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
      title: "Single-File Components",
      author: "Vue 공식 문서 (vuejs.org)",
      url: "https://vuejs.org/guide/scaling-up/sfc.html",
      helpsWith: "Vue에서 템플릿, 로직, 스타일을 하나의 컴포넌트 파일에 담는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
