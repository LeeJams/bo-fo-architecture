import type { GlossaryTerm } from "./index";

/**
 * 프론트엔드 아키텍처 페이지에서 쓰는 용어들.
 *
 * 백엔드 용어와 같은 형식입니다 — 쉬운 정의, OMS 예시, 관련 페이지,
 * 그리고 자주 같이 오해되는 개념이 있으면 함께 짚습니다.
 */
export const FRONTEND_GLOSSARY: GlossaryTerm[] = [
  {
    id: "component",
    term: "컴포넌트",
    english: "Component",
    plain:
      "화면의 한 조각을 그리는 데 필요한 구조·모양·동작을 한 단위로 묶은 것입니다. 재사용할 수 있고, 다른 컴포넌트 안에 넣을 수 있습니다.",
    oms: "주문 목록의 한 줄을 그리는 OrderRow 가 컴포넌트입니다. 주문 하나를 받아 번호·상태·금액을 배치하고, 상태 배지의 색을 정하고, 클릭하면 상세로 가는 일까지 그 안에 있습니다. 같은 OrderRow 를 목록에서도 검색 결과에서도 씁니다.",
    related: [
      { slug: "component-based", label: "컴포넌트 기반 구조" },
      { slug: "atomic-design", label: "아토믹 디자인" },
    ],
    notToConfuse:
      "컴포넌트는 '파일 하나'가 아닙니다. 파일을 나눴어도 한 컴포넌트가 서로 무관한 일을 여러 개 하고 있다면 나눈 효과가 없고, 반대로 작은 컴포넌트 여럿이 한 파일에 있어도 경계는 분명할 수 있습니다.",
  },
  {
    id: "props",
    term: "props",
    english: "Properties",
    plain:
      "부모 컴포넌트가 자식에게 건네는 값입니다. 자식은 전달받은 값을 직접 바꾸지 않고, 변경이 필요하면 이벤트나 콜백으로 알릴 수 있습니다.",
    oms: "OrderRow 에 order 객체와 onConfirm 함수를 넘기는 것이 props 입니다. OrderRow 는 그 주문을 그리고, 확정 버튼이 눌리면 받은 함수를 부를 뿐 자기가 주문 상태를 바꾸지는 않습니다.",
    related: [
      { slug: "component-based", label: "컴포넌트 기반 구조" },
      { slug: "lifting-state", label: "상태 끌어올리기" },
    ],
    notToConfuse:
      "props 를 여러 단계 거쳐 내려보내는 것이 불편하다고 해서 바로 전역 스토어가 답은 아닙니다. 중간 컴포넌트가 children 을 받아 조립하게 바꾸는 것만으로 해결되는 경우가 많습니다.",
  },
  {
    id: "ui-state",
    term: "상태",
    english: "State",
    plain:
      "시간이 지나면서 바뀌고, 바뀌면 화면이 다시 그려져야 하는 값입니다. 화면은 이 값의 결과물로 다뤄집니다.",
    oms: "주문 목록의 필터(전체/대기/확정), 검색어, 열려 있는 상세 패널, 서버에서 받아 온 주문 배열이 모두 상태입니다. 어느 것이든 바뀌면 화면의 어딘가가 달라져야 합니다.",
    related: [
      { slug: "lifting-state", label: "상태 끌어올리기" },
      { slug: "central-store", label: "중앙 집중 스토어" },
      { slug: "server-state", label: "서버 상태 분리" },
    ],
    notToConfuse:
      "화면이 쓰는 값이 전부 상태는 아닙니다. 다른 상태에서 계산해 낼 수 있는 값 — 필터를 적용한 목록, 합계 — 은 따로 저장하지 말고 그릴 때 계산하는 편이 낫습니다. 저장해 두면 원본과 어긋나는 순간이 생깁니다.",
  },
  {
    id: "single-source-of-truth",
    term: "단일 진실 공급원",
    english: "Single Source of Truth",
    plain:
      "어떤 값에 대해 '정답'을 가진 자리가 하나뿐이라는 원칙입니다. 나머지는 전부 그것을 읽어 쓰는 사본입니다.",
    oms: "선택된 주문 번호를 목록 컴포넌트와 상세 컴포넌트가 각각 가지고 있으면, 한쪽만 바뀌는 순간이 반드시 생깁니다. 공통 부모 한 곳에 두고 양쪽이 그것을 읽으면 어긋날 수가 없습니다.",
    related: [
      { slug: "lifting-state", label: "상태 끌어올리기" },
      { slug: "flux", label: "단방향 데이터 흐름" },
    ],
    notToConfuse:
      "서버에서 온 데이터의 진실 공급원은 서버입니다. 브라우저가 가진 것은 언제든 낡을 수 있는 사본이고, 그래서 '언제 다시 가져올 것인가'라는 질문이 따라붙습니다.",
  },
  {
    id: "staleness",
    term: "낡음",
    english: "Staleness",
    plain:
      "사본이 더 이상 최신이라고 확신할 수 없는 상태입니다. 캐시에서 유효 시간이 지났더라도 원본과 값이 같을 수 있습니다.",
    oms: "주문 목록을 5분 전에 받아 왔다면 그사이 새 주문이 들어왔을 수 있습니다. 통계 화면에서는 5분 전 자료를 허용해도 주문 확정 시에는 최신 재고를 확인할 수 있습니다 — 같은 화면 안에서도 값마다 답이 다릅니다.",
    related: [
      { slug: "server-state", label: "서버 상태 분리" },
      { slug: "incremental-regeneration", label: "증분 정적 재생성" },
      { slug: "offline-first", label: "오프라인 우선" },
    ],
    notToConfuse:
      "캐시를 쓰면 낡음이 생기고, 안 쓰면 매번 기다립니다. 어느 쪽도 공짜가 아니므로 '이 값은 몇 초까지 낡아도 되는가'를 업무가 답해야 합니다.",
  },
  {
    id: "hydration",
    term: "하이드레이션",
    english: "Hydration",
    plain:
      "브라우저가 서버에서 받은 HTML에 자바스크립트로 상태와 이벤트를 연결해 화면을 조작할 수 있게 하는 과정입니다.",
    oms: "서버가 주문 목록 HTML 을 보내 사용자가 내용을 먼저 봅니다. 그 뒤 자바스크립트가 도착해 각 줄의 확정 버튼에 동작을 붙이면, 그때부터 눌립니다.",
    related: [
      { slug: "ssr", label: "서버 렌더링과 하이드레이션" },
      { slug: "islands", label: "아일랜드 아키텍처" },
      { slug: "server-components", label: "서버 컴포넌트" },
    ],
    notToConfuse:
      "자바스크립트에 의존하는 버튼은 연결되기 전까지 반응하지 않을 수 있습니다. 일반 링크나 기본 폼은 먼저 동작할 수 있습니다. 서버 렌더링이 빠르다는 말이 '상호작용까지 빠르다'는 뜻은 아닌 이유가 이것입니다.",
  },
  {
    id: "bundle",
    term: "번들",
    english: "Bundle",
    plain:
      "여러 소스 파일과 라이브러리를 묶어 브라우저가 내려받아 실행할 수 있게 만든 결과물입니다.",
    oms: "주문 관리 화면의 컴포넌트 200개와 그것들이 쓰는 라이브러리가 몇 개의 파일로 묶여 나갑니다. 쓰지 않는 화면의 코드까지 한 덩어리에 들어 있으면 첫 방문에 전부 내려받게 됩니다.",
    related: [
      { slug: "csr-spa", label: "클라이언트 렌더링과 SPA" },
      { slug: "module-federation", label: "모듈 페더레이션" },
    ],
    notToConfuse:
      "번들이 작다고 빠른 것은 아닙니다. 받는 양만큼이나 '언제 실행되는가'가 중요하며, 아일랜드나 서버 컴포넌트가 다루는 것이 바로 그 실행 범위입니다.",
  },
  {
    id: "code-splitting",
    term: "코드 분할",
    english: "Code Splitting",
    plain:
      "번들을 여러 조각으로 나눠, 지금 필요한 것만 먼저 받게 하는 기법입니다. 나머지는 쓸 때 가져옵니다.",
    oms: "판매자가 처음 보는 것은 주문 목록뿐입니다. 정산 화면과 통계 화면의 코드까지 함께 받을 이유가 없으므로, 그 화면에 들어갈 때 받게 나눕니다.",
    related: [
      { slug: "csr-spa", label: "클라이언트 렌더링과 SPA" },
      { slug: "islands", label: "아일랜드 아키텍처" },
      { slug: "module-federation", label: "모듈 페더레이션" },
    ],
    notToConfuse:
      "잘게 나눌수록 좋은 것은 아닙니다. 조각이 많아지면 요청이 늘고, 화면을 옮길 때마다 기다리는 순간이 생깁니다. 나누는 기준은 파일 크기가 아니라 '함께 쓰이는가'입니다.",
  },
  {
    id: "declarative-ui",
    term: "선언형 UI",
    english: "Declarative UI",
    plain:
      "'어떤 상태일 때 화면이 어떤 모습인가'를 적고, 상태가 바뀌면 화면을 맞추는 일은 라이브러리에 맡기는 방식입니다. DOM 을 직접 조작하지 않습니다.",
    oms: "주문이 확정되면 배지를 '확정'으로 바꾸고 확정 버튼을 숨기는 일을, 요소를 찾아 바꾸는 코드가 아니라 '확정 상태일 때의 모습'으로 적습니다. 상태만 바꾸면 화면이 따라옵니다.",
    related: [
      { slug: "component-based", label: "컴포넌트 기반 구조" },
      { slug: "reactivity", label: "반응형 상태 관리" },
    ],
    notToConfuse:
      "선언형이라고 해서 성능을 신경 쓰지 않아도 되는 것은 아닙니다. 상태를 어디에 두느냐에 따라 다시 그려지는 범위가 크게 달라집니다.",
  },
  {
    id: "reactivity-term",
    term: "반응성",
    english: "Reactivity",
    plain:
      "어떤 값이 바뀌면 그 값에 의존하는 것들이 자동으로 다시 계산되는 성질입니다. 무엇이 무엇에 의존하는지를 도구가 추적합니다.",
    oms: "검색어가 바뀌면 필터링된 주문 목록이 다시 계산되고, 그 목록을 쓰는 화면만 다시 그려집니다. 어디를 갱신해야 하는지 적지 않아도 됩니다.",
    related: [
      { slug: "reactivity", label: "반응형 상태 관리" },
      { slug: "central-store", label: "중앙 집중 스토어" },
    ],
    notToConfuse:
      "자동 추적은 편하지만 '왜 이게 다시 계산되지'를 따라가기 어렵게 만들기도 합니다. 의존이 보이지 않는다는 것이 장점이자 단점입니다.",
  },
  {
    id: "unidirectional-flow",
    term: "단방향 데이터 흐름",
    english: "Unidirectional Data Flow",
    plain:
      "상태가 바뀌는 길이 한 방향으로만 정해져 있는 구조입니다. 화면은 상태를 읽기만 하고, 바꾸려면 정해진 통로를 거칩니다.",
    oms: "주문 확정 버튼은 상태를 직접 바꾸지 않고 '확정 요청'이라는 행동을 보냅니다. 그 행동을 처리하는 자리가 한 곳이므로, 주문 상태가 왜 바뀌었는지 추적할 때 볼 곳이 분명합니다.",
    related: [
      { slug: "flux", label: "단방향 데이터 흐름" },
      { slug: "central-store", label: "중앙 집중 스토어" },
    ],
    notToConfuse:
      "단방향은 '빠르다'가 아니라 '추적할 수 있다'를 위한 선택입니다. 거쳐야 할 단계가 늘기 때문에 작은 화면에서는 번거롭기만 할 수 있습니다.",
  },
  {
    id: "independent-deployability",
    term: "독립 배포 가능성",
    english: "Independent Deployability",
    plain:
      "다른 부분을 동시에 다시 빌드하거나 배포하지 않고도 한 부분을 변경해 배포할 수 있는 성질입니다. 기존 계약과의 호환성을 지켜야 합니다.",
    oms: "정산 화면만 고쳐 금요일 오후에 올릴 수 있고, 그때 주문·배송 팀이 아무 일도 하지 않아도 된다면 독립 배포가 되는 것입니다. 셸을 다시 빌드해야 한다면 아닙니다.",
    related: [
      { slug: "micro-frontends", label: "마이크로 프론트엔드" },
      { slug: "module-federation", label: "모듈 페더레이션" },
      { slug: "monorepo", label: "모노레포" },
    ],
    notToConfuse:
      "저장소를 나누는 것과 같은 말이 아닙니다. 저장소가 넷이어도 함께 배포해야 하면 독립 배포가 아니고, 한 저장소에 있어도 따로 배포할 수 있으면 독립 배포입니다.",
  },
  {
    id: "service-worker",
    term: "서비스 워커",
    english: "Service Worker",
    plain:
      "브라우저가 보내는 요청을 가로채는 자리에 놓이는 스크립트입니다. 화면과는 다른 스레드에서 돌고, 화면을 직접 다루지는 못합니다.",
    oms: "창고에서 쓰는 주문 화면이 신호가 끊겨도 뜨게 하려면, 화면 파일과 지난번 주문 목록을 캐시에서 꺼내 줄 자리가 필요합니다. 그 자리가 서비스 워커입니다.",
    related: [
      { slug: "offline-first", label: "오프라인 우선" },
      { slug: "progressive-enhancement", label: "점진적 향상" },
    ],
    notToConfuse:
      "등록만 한다고 오프라인에서 동작하지 않습니다. 무엇을 캐시에 넣고 어떤 요청에 어떤 전략을 쓸지는 전부 직접 적어야 하고, 그 결정이 설계의 대부분입니다.",
  },
  {
    id: "layer-slice",
    term: "레이어와 슬라이스",
    english: "Layer & Slice",
    plain:
      "코드를 두 축으로 나눈 것입니다. 레이어는 책임의 층(가로줄), 슬라이스는 업무 기능(세로줄)입니다.",
    oms: "'주문'이라는 슬라이스가 entities 레이어와 features 레이어에 걸쳐 있습니다. 같은 레이어의 '배송' 슬라이스는 '주문' 슬라이스를 직접 쓸 수 없고, 필요하면 아래 레이어를 통해야 합니다.",
    related: [
      { slug: "feature-sliced", label: "기능 단위 분할 설계" },
      { slug: "vertical-slice", label: "수직 슬라이스 아키텍처" },
    ],
    notToConfuse:
      "폴더를 그렇게 나눴다고 규칙이 지켜지는 것은 아닙니다. 린트로 import 를 막지 않으면 몇 달 안에 경계를 넘는 코드가 쌓입니다.",
  },
  {
    id: "render-boundary",
    term: "렌더링 경계",
    english: "Render Boundary",
    plain:
      "어디까지가 서버에서 만들어지고 어디부터가 브라우저에서 도는지를 가르는 선입니다. 이 선의 위치가 번들 크기와 데이터 접근 방식을 함께 정합니다.",
    oms: "주문 목록은 서버에서 그려 내려보내고, 각 줄의 확정 버튼만 브라우저에서 동작하게 두면, 목록을 그리는 코드와 그것이 쓴 라이브러리는 사용자에게 가지 않습니다.",
    related: [
      { slug: "server-components", label: "서버 컴포넌트" },
      { slug: "islands", label: "아일랜드 아키텍처" },
      { slug: "streaming-ssr", label: "스트리밍 서버 렌더링" },
    ],
    notToConfuse:
      "경계를 긋는 것은 성능 최적화만의 문제가 아닙니다. 선 위쪽에서는 데이터베이스와 비밀 키에 접근할 수 있고 아래쪽에서는 안 되므로, 보안 경계이기도 합니다.",
  },
  {
    id: "server-state",
    term: "서버 상태",
    english: "Server State",
    plain: "서버가 원본을 관리하고 화면에서는 그 사본을 가져와 쓰는 데이터입니다.",
    oms: "다른 담당자가 주문을 취소하면 내 화면의 주문 목록은 이전 상태를 보여 줄 수 있습니다. 다시 조회해 최신 상태를 확인합니다.",
    notToConfuse: "주문의 결제 상태는 서버가 관리합니다. 어떤 주문의 상세 창을 열었는지는 이 화면에서 정할 수 있습니다.",
    related: [{ slug: "server-state", label: "서버 상태 관리" }],
  },
  {
    id: "csr",
    term: "클라이언트 렌더링",
    english: "CSR · Client-Side Rendering",
    plain: "브라우저에서 자바스크립트를 실행해 화면을 만듭니다.",
    oms: "브라우저가 주문 관리 앱의 코드를 받습니다. 목록 API에서 데이터를 가져오면 그 값으로 주문 표를 채웁니다.",
    notToConfuse: "CSR은 화면을 만드는 위치를 설명합니다. SPA는 페이지를 옮길 때 문서 전체를 다시 받지 않는 탐색 방식입니다.",
    related: [{ slug: "csr-spa", label: "클라이언트 렌더링과 SPA" }],
  },
  {
    id: "ssr",
    term: "서버 렌더링",
    english: "SSR · Server-Side Rendering",
    plain: "페이지 요청이 들어오면 서버가 화면을 HTML로 만들어 브라우저에 보냅니다.",
    oms: "주문 상세 주소를 열 때 서버가 주문을 조회하고, 상품 이름과 결제 금액이 들어 있는 HTML을 보냅니다.",
    notToConfuse: "주문 내용이 보이는 시점과 자바스크립트가 필요한 버튼이 동작하는 시점은 다를 수 있습니다.",
    related: [{ slug: "ssr", label: "서버 렌더링" }, { slug: "streaming-ssr", label: "스트리밍 SSR" }],
  },
  {
    id: "ssg",
    term: "정적 페이지 생성",
    english: "SSG · Static Site Generation",
    plain: "사용자가 방문하기 전에 페이지를 HTML 파일로 미리 만들어 둡니다.",
    oms: "모든 고객에게 같은 반품 정책 안내를 배포 전에 만듭니다. 방문할 때는 준비해 둔 파일을 보냅니다.",
    notToConfuse: "정적 페이지에도 검색이나 펼치기 같은 동작을 자바스크립트로 더할 수 있습니다.",
    related: [{ slug: "static-rendering", label: "정적 렌더링" }],
  },
  {
    id: "isr",
    term: "증분 정적 재생성",
    english: "ISR · Incremental Static Regeneration",
    plain: "배포한 뒤에도 필요한 정적 페이지만 다시 만들어 캐시를 갱신합니다.",
    oms: "상품 설명이 바뀌면 해당 상품 페이지만 다시 만듭니다. 시간 기준 갱신에서는 이전 버전을 먼저 보여 주고 새 파일이 완성되면 교체할 수 있습니다.",
    notToConfuse: "갱신 주기가 지나도 새 파일을 만드는 동안 이전 내용이 보일 수 있습니다. 즉시 확인해야 하는 재고 수량은 따로 조회합니다.",
    related: [{ slug: "incremental-regeneration", label: "증분 정적 재생성" }, { slug: "static-rendering", label: "정적 렌더링" }],
  },
];
