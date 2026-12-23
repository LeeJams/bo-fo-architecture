import type { Architecture } from "../types";

export const monorepo: Architecture = {
  slug: "monorepo",
  title: "모노레포",
  englishTitle: "Monorepo",
  domain: "frontend",
  category: "code-organization",
  difficulty: "advanced",
  concern: "deployment",
  readingMinutes: 18,

  oneLiner:
    "여러 개의 독립된 프로젝트를 하나의 저장소에 두되, 서로의 관계를 명시적으로 정의해 함께 바꾸고 함께 검증할 수 있게 하는 방식입니다.",
  solves:
    "공유 라이브러리를 고칠 때마다 버전을 올리고 배포하고 소비하는 저장소들을 하나씩 따라다니며 올려야 하고, 그 사이에 버전이 어긋난 채로 돌아가는 조합이 생기는 상황을 해결합니다.",
  coreIdea:
    "경계를 '저장소'에서 '프로젝트'로 옮깁니다. 저장소는 하나지만 그 안의 프로젝트들은 여전히 독립적이며, 관계가 명시되어 있어 도구가 '무엇이 무엇에 영향을 주는가'를 계산할 수 있습니다.",
  classificationNote:
    "거대한 하나의 애플리케이션과는 정반대입니다. monorepo.tools 는 좋은 모노레포가 모놀리식의 반대라고 적으며, 나뉘지도 캡슐화되지도 않은 거대한 애플리케이션이 들어 있다면 그것은 그냥 큰 저장소일 뿐이라고 지적합니다. 경계가 사라지는 것이 아니라 저장소 바깥이 아닌 안쪽으로 옮겨 오는 것입니다.",
  combinesWith: [
    {
      slug: "feature-sliced",
      note: "확장. 레이어와 슬라이스가 커지면 패키지로 떼어 낼 수 있습니다.",
    },
    {
      slug: "micro-frontends",
      note: "조합. 독립 배포하면서도 코드를 한 저장소에 둘 수 있습니다.",
    },
    {
      slug: "modular-monolith",
      note: "비슷한 발상의 서버 쪽 판본. 경계를 안쪽에 세운다는 점이 같습니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 서비스가 저장소 네 개로 나뉘어 있습니다 — 판매자 웹, 관리자 웹, 공용 디자인 시스템, 공용 타입·API 클라이언트. 디자인 시스템의 버튼에 접근성 문제가 발견돼 고쳤습니다. 그다음이 문제입니다. 버전을 올리고, 배포하고, 판매자 웹에서 올리고, 타입이 안 맞아 거기도 고치고, 관리자 웹에서 올리고, 거기서 다른 곳이 깨지는 것을 발견하고… 사흘이 걸렸습니다. 그동안 세 저장소가 서로 다른 버전의 디자인 시스템을 쓰고 있었고, 어떤 조합이 실제로 함께 검증된 적이 있는지 아무도 모릅니다.",
    badCode: {
      lang: "bash",
      caption:
        "한 줄을 고치는 데 필요한 절차. 그리고 그사이의 모든 조합은 검증된 적이 없습니다.",
      code: `# 1. 디자인 시스템에서 버튼을 고칩니다
cd design-system
git commit -m "fix: 버튼 포커스 표시"
npm version minor          # 2.4.0 → 2.5.0
npm publish                # 배포를 기다립니다

# 2. 판매자 웹에서 올립니다
cd ../seller-web
npm install @oms/design-system@2.5.0
# → 타입 오류. 공용 타입 패키지도 올려야 합니다.
npm install @oms/types@3.1.0
npm test                   # 여기서 깨지는 것을 처음 발견
git commit -m "chore: 디자인 시스템 2.5.0"

# 3. 관리자 웹에서도 같은 일을 반복합니다
cd ../admin-web
# ... 또 하루

# 그동안의 상태:
#   seller-web : design-system 2.5.0
#   admin-web  : design-system 2.3.1  ← 아직 못 올림
#
# 이 조합이 함께 테스트된 적은 한 번도 없습니다.
# 그리고 "지금 운영에 어떤 조합이 떠 있는가"를
# 알려면 세 저장소를 각각 열어 봐야 합니다.`,
    },
    painPoints: [
      {
        title: "한 변경이 여러 저장소에 걸쳐 쪼개집니다",
        detail:
          "공유 코드의 변경과 그것을 쓰는 쪽의 수정이 서로 다른 커밋, 다른 PR, 다른 시점이 됩니다. 되돌리려면 그 전부를 따라가야 합니다.",
      },
      {
        title: "검증되지 않은 조합이 상시로 존재합니다",
        detail:
          "각 저장소가 서로 다른 버전을 쓰는 기간이 반드시 생깁니다. 그 조합은 아무도 함께 테스트한 적이 없습니다.",
      },
      {
        title: "영향 범위를 알 수 없습니다",
        detail:
          "공유 라이브러리를 고칠 때 누가 쓰는지 알려면 저장소들을 전부 열어 봐야 합니다. 그래서 고치기 전에 영향을 알 수 없습니다.",
      },
      {
        title: "같은 설정을 여러 번 관리합니다",
        detail:
          "린트, 타입 설정, CI 스크립트가 저장소마다 복사되어 있고 조금씩 어긋납니다. 하나를 바꾸면 나머지도 바꿔야 합니다.",
      },
    ],
    resolution:
      "monorepo.tools 는 모노레포를 잘 정의된 관계를 가진 여러 개의 서로 다른 프로젝트를 담은 단일 저장소라고 정의합니다. 핵심은 두 가지입니다 — 코드를 한곳에 두는 것만으로는 부족하고 관계가 명시되어야 한다는 점, 그리고 그 결과 같은 문서가 적듯 모든 커밋에서 전부가 함께 동작하며 공유 라이브러리의 깨는 변경과 모든 소비자의 수정이 같은 PR 에 담긴다는 점입니다. 버전을 올리고 따라다니는 절차 자체가 사라집니다.",
  },

  components: [
    {
      name: "워크스페이스 (Workspace)",
      role:
        "한 저장소 안의 독립된 프로젝트 하나입니다. 자기 package.json 과 자기 스크립트를 갖습니다.",
      notResponsibleFor: [
        "다른 워크스페이스의 내부를 아는 일",
      ],
      connects:
        "의존을 package.json 에 적습니다. 그 선언이 관계의 정의가 됩니다.",
      inOms:
        "apps/seller-web, apps/admin-web, packages/design-system 등입니다.",
    },
    {
      name: "프로젝트 그래프",
      role:
        "누가 누구를 쓰는지의 지도입니다. 도구가 선언에서 계산해 냅니다.",
      notResponsibleFor: [],
      connects:
        "Nx 문서는 모든 것이 어떻게 연결되는지 보여 주는 프로젝트 그래프와 태스크 그래프를 만든다고 설명합니다.",
      inOms:
        "design-system 을 고치면 두 앱이 영향받는다는 사실이 계산됩니다.",
    },
    {
      name: "태스크 실행기",
      role:
        "빌드·테스트·린트를 올바른 순서로, 가능한 것은 동시에 돌립니다.",
      notResponsibleFor: [],
      connects:
        "Turborepo 문서는 가용한 모든 코어에 작업을 병렬로 나누어 최대 속도로 태스크를 스케줄한다고 적습니다.",
      inOms:
        "공용 패키지를 먼저 빌드하고, 두 앱의 테스트는 동시에 돌립니다.",
    },
    {
      name: "캐시",
      role:
        "같은 입력에 대한 결과를 저장해 두고 다시 쓰지 않습니다. 모노레포가 커져도 시간이 비례하지 않게 하는 수단입니다.",
      notResponsibleFor: [],
      connects:
        "monorepo.tools 는 태스크의 파일과 프로세스 출력을 저장하고 재생해 같은 기계에서 같은 것을 두 번 빌드하거나 테스트하지 않게 한다고 설명합니다.",
      inOms:
        "바뀌지 않은 패키지의 빌드는 두 번째부터 즉시 끝납니다.",
    },
    {
      name: "영향받은 것만 실행 (Affected)",
      role:
        "변경에 영향받는 프로젝트만 골라 돌립니다. 저장소 전체를 매번 돌리지 않기 위한 장치입니다.",
      notResponsibleFor: [],
      connects:
        "monorepo.tools 는 주어진 변경에 어떤 프로젝트가 영향받는지 판단해 관련된 태스크만 돌리고 나머지는 건너뛴다고 적습니다.",
      inOms:
        "관리자 웹만 고친 PR 에서는 판매자 웹 테스트가 돌지 않습니다.",
    },
  ],

  diagram: {
    runtimeHeading: "한 저장소에서 함께 바꾸고 영향받은 프로젝트만 빌드합니다.",
    dependencyHeading: "각 앱이 선언한 패키지 의존성에서 프로젝트 그래프가 만들어집니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "folder",
        id: "repo",
        label: "하나의 저장소",
        shortLabel: "단일 저장소",
        sublabel: "하나의 커밋 · 하나의 PR",
        kind: "external",
        col: 0,
        row: 0,
        colSpan: 4,
        detail:
          "monorepo.tools 는 공유 라이브러리의 깨는 변경과 모든 소비자의 수정이 같은 PR 에 담기며 모든 커밋에서 전부가 함께 동작한다고 적습니다.",
      },
      {
        icon: "app",
        id: "app-a",
        label: "apps/seller-web",
        shortLabel: "판매자 웹",
        sublabel: "독립 배포",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "저장소가 하나여도 배포는 따로입니다. 한 저장소에 있다는 것이 한 덩어리로 나간다는 뜻이 아닙니다.",
      },
      {
        icon: "app",
        id: "app-b",
        label: "apps/admin-web",
        shortLabel: "관리자 웹",
        sublabel: "독립 배포",
        kind: "inbound",
        col: 1,
        row: 1,
        detail:
          "같은 공용 패키지를 쓰지만 서로를 모릅니다. 프로젝트 사이의 경계는 그대로 남습니다.",
      },
      {
        icon: "network",
        id: "graph",
        label: "프로젝트 그래프",
        sublabel: "누가 누구를 쓰는가",
        kind: "core",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "선언에서 계산됩니다. Nx 문서는 모든 것이 어떻게 연결되는지 보여 주는 프로젝트 그래프와 태스크 그래프를 만든다고 설명합니다.",
      },
      {
        icon: "tile",
        id: "pkg-ds",
        label: "packages/design-system",
        shortLabel: "디자인 체계",
        sublabel: "버전 없이 공유",
        kind: "domain",
        col: 0,
        row: 2,
        detail:
          "monorepo.tools 는 모든 소비자가 같은 저장소에 있으면 버전이 붙은 패키지가 필요 없다고 적습니다.",
      },
      {
        icon: "contract",
        id: "pkg-types",
        label: "packages/types",
        shortLabel: "공유 타입",
        sublabel: "버전 없이 공유",
        kind: "domain",
        col: 1,
        row: 2,
        detail:
          "타입이 어긋나는 순간이 커밋 시점에 드러납니다. 배포하고 설치한 뒤가 아니라.",
      },
      {
        icon: "cache",
        id: "cache",
        label: "캐시 · 영향 분석",
        sublabel: "안 바뀐 것은 안 돌림",
        kind: "store",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "이것이 없으면 저장소가 커질수록 모든 작업이 느려집니다. 도구가 필요해지는 지점이 바로 여기입니다.",
      },
      {
        shortLabel: "프로젝트 경계와 빌드 관리",
        icon: "bad",
        id: "cost",
        label: "대가",
        sublabel: "도구 필요 · CI 설계 · 경계가 흐려지기 쉬움",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "Nx 문서는 팀과 코드베이스가 커지면 모노레포를 확장하기 어렵다고 적으며 느린 빌드와 테스트, 복잡한 태스크 파이프라인, 불안정한 CI, 아키텍처 침식을 듭니다.",
      },
    ],
    runtimeEdges: [
      { from: "repo", to: "app-a", kind: "runtime" },
      { from: "repo", to: "app-b", kind: "runtime" },
      { from: "app-a", to: "pkg-ds", kind: "dependency" },
      { from: "app-b", to: "pkg-ds", kind: "dependency" },
      { from: "app-a", to: "pkg-types", kind: "dependency" },
      { from: "app-b", to: "pkg-types", kind: "dependency" },
      { from: "graph", to: "cache", kind: "data", label: "영향 계산" },
    ],
    dependencyEdges: [
      { from: "graph", to: "app-a", kind: "dependency" },
      { from: "graph", to: "pkg-ds", kind: "dependency" },
    ],
    runtimeNote:
      "두 앱이 같은 공용 패키지를 쓰지만 서로는 모릅니다. 저장소가 하나라는 것이 한 덩어리가 된다는 뜻이 아니라는 점이 중요합니다 — 배포는 여전히 따로이고, 프로젝트 사이의 경계도 그대로입니다. 달라지는 것은 '함께 바뀔 수 있다'는 것뿐입니다. design-system 을 고치면 두 앱의 수정이 같은 커밋에 담기고, 그 조합이 그 자리에서 검증됩니다.",
    dependencyNote:
      "프로젝트 그래프가 가운데 있습니다. 이것은 사람이 그리는 그림이 아니라 각 워크스페이스의 의존 선언에서 도구가 계산해 내는 것입니다. 그래서 선언이 실제와 다르면 — 선언하지 않은 패키지를 상대 경로로 import 하면 — 그래프가 틀리고, 영향 분석과 캐시가 함께 틀립니다. 겉보기에는 잘 돌아가므로 발견이 아주 늦습니다.",
    groups: [
      {
        shortLabel: "독립 프로젝트",
        label: "독립적으로 남는 프로젝트들",
        fromCol: 0,
        toCol: 1,
        fromRow: 1,
        toRow: 2,
        tone: "inbound",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄 전체가 하나의 저장소(하나의 커밋·하나의 PR)입니다. 둘째 줄에는 독립 배포되는 두 앱과 프로젝트 그래프가 있습니다. 셋째 줄에는 버전 없이 공유되는 두 패키지와, 캐시·영향 분석이 있습니다. 두 앱이 두 패키지에 의존하지만 서로는 의존하지 않습니다. 맨 아랫줄은 도구 필요·CI 설계·경계가 흐려지기 쉬움이라는 대가이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "두 앱의 공유 패키지 선언",
      trace: [["app-a", "pkg-ds"], ["app-b", "pkg-ds"], ["app-a", "pkg-types"], ["app-b", "pkg-types"]],
      id: "declare",
      title: "관계를 선언합니다",
      actor: "각 워크스페이스",
      what: "자기가 무엇을 쓰는지 package.json 에 적습니다. 이것이 관계의 정의입니다.",
      data: "의존 선언.",
      codeLocation: "apps/*/package.json",
      failure:
        "선언하지 않고 상대 경로로 import 하면 그래프가 틀립니다. 빌드는 되지만 영향 분석과 캐시가 조용히 어긋나며, 그것이 드러나는 것은 '왜 이 테스트가 안 돌았지'를 묻는 사고 이후입니다.",
      highlight: "app-a",
    },
    {
      action: "관련 변경을 한 커밋에 반영",
      trace: [["repo", "app-a"], ["repo", "app-b"]],
      id: "change",
      title: "하나의 커밋에서 함께 바꿉니다",
      actor: "개발자",
      what: "공유 패키지와 그것을 쓰는 앱들을 같은 PR 에서 고칩니다.",
      data: "하나의 변경 묶음.",
      codeLocation: "PR 하나",
      failure:
        "PR 이 거대해지기 쉽습니다. 저장소가 하나라고 해서 변경도 하나여야 하는 것은 아니며, 쪼갤 수 있는 것은 쪼개는 규율이 여전히 필요합니다.",
      highlight: "repo",
    },
    {
      action: "영향받는 프로젝트 찾기",
      trace: [["graph", "cache"]],
      id: "affected",
      title: "영향받는 것만 골라냅니다",
      actor: "도구",
      what: "그래프를 보고 이 변경이 닿는 프로젝트를 계산합니다.",
      data: "영향받은 프로젝트 목록.",
      codeLocation: "CI 스크립트",
      failure:
        "기준 커밋을 잘못 잡으면 영향 범위가 비거나 과해집니다. 비면 검증 없이 통과하고, 과하면 매번 전체를 돌리는 것과 같아집니다.",
      highlight: "cache",
    },
    {
      action: "의존하는 패키지부터 실행",
      trace: [],
      id: "order",
      title: "올바른 순서로 실행합니다",
      actor: "태스크 실행기",
      what: "의존하는 것을 먼저 빌드하고, 서로 무관한 것은 동시에 돌립니다.",
      data: "태스크 그래프.",
      codeLocation: "turbo.json 또는 nx.json",
      failure:
        "Nx 문서는 프로젝트가 서로 의존하므로 태스크가 올바른 순서로 돌아야 하는데 손으로 관리하기 어렵다고 적습니다. 순서를 수동으로 적기 시작하면 금세 어긋납니다.",
      highlight: "graph",
    },
    {
      action: "입력이 같으면 캐시 사용",
      trace: [["graph", "cache"]],
      id: "cache",
      title: "같은 입력은 다시 돌리지 않습니다",
      actor: "캐시",
      what: "이전 결과를 꺼내 씁니다. 로컬과 원격 모두에서 가능합니다.",
      data: "저장된 출력.",
      codeLocation: "캐시 저장소",
      failure:
        "캐시 키에 들어가야 할 입력이 빠지면 바뀐 코드에 옛 결과가 쓰입니다. 환경 변수나 설정 파일이 흔한 누락이고, 그 결과는 '내 기계에서는 되는데'로 나타납니다.",
      highlight: "cache",
    },
    {
      action: "판매자 웹만 따로 배포",
      trace: [],
      id: "deploy",
      title: "배포는 여전히 따로입니다",
      actor: "배포 파이프라인",
      what: "저장소가 하나여도 앱마다 자기 시점에 나갑니다.",
      data: "앱별 산출물.",
      codeLocation: "배포 설정",
      failure:
        "한 저장소라는 이유로 전부 함께 배포하면 모놀리스가 됩니다. monorepo.tools 도 좋은 모노레포가 모놀리식의 반대라고 적습니다.",
      highlight: "app-a",
    },
  ],

  directory: {
    tree: [
      { path: "apps", depth: 0, kind: "dir", note: "배포되는 것들." },
      { path: "seller-web", depth: 1, kind: "dir" },
      { path: "package.json", depth: 2, kind: "file", note: "의존 선언." },
      { path: "admin-web", depth: 1, kind: "dir" },
      { path: "packages", depth: 0, kind: "dir", note: "공유되는 것들." },
      { path: "design-system", depth: 1, kind: "dir" },
      { path: "package.json", depth: 2, kind: "file" },
      { path: "types", depth: 1, kind: "dir" },
      { path: "eslint-config", depth: 1, kind: "dir", note: "설정도 패키지로." },
      {
        path: "turbo.json",
        depth: 0,
        kind: "file",
        note: "태스크 관계와 캐시 입력.",
      },
      { path: ".github/workflows/ci.yml", depth: 0, kind: "file" },
      {
        path: "pnpm-workspace.yaml",
        depth: 0,
        kind: "file",
        note: "워크스페이스 목록.",
      },
    ],
    rationale: [
      {
        title: "apps 와 packages 를 가른 이유",
        detail:
          "배포되는 것과 공유되는 것은 성격이 다릅니다. apps 는 다른 것이 의존하지 않는 잎이고, packages 는 여러 곳이 쓰는 중간 노드입니다. 폴더로 갈라 두면 '앱이 다른 앱을 import 하고 있다' 같은 이상한 의존이 눈에 띄고, 린트로 막기도 쉬워집니다.",
      },
      {
        title: "설정까지 패키지로 만든 이유",
        detail:
          "린트와 타입 설정이 저장소마다 복사되던 문제가 모노레포 안에서도 그대로 반복될 수 있습니다. 설정을 패키지로 만들어 각 워크스페이스가 가져다 쓰게 하면, 하나를 바꾸면 전부에 적용되고 '어느 앱만 규칙이 다르다'는 상황이 줄어듭니다.",
      },
      {
        title: "태스크 설정을 루트에 하나 둔 이유",
        detail:
          "어떤 태스크가 무엇에 의존하는지, 캐시 키에 무엇이 들어가는지는 저장소 전체의 성질입니다. 한 파일에 적혀 있으면 CI 가 느려졌을 때 볼 자리가 분명하고, 캐시가 어긋났을 때도 여기서부터 의심할 수 있습니다.",
      },
    ],
    alternatives:
      "apps/packages 대신 영역별로 나누는 구성 — orders/, shipping/ 아래에 각각의 앱과 패키지를 두는 방식 — 도 있습니다. 업무 영역이 분명하고 팀이 그 단위로 나뉘어 있을 때 자연스럽지만, 공유되는 것이 어디 있는지 찾기 어려워집니다. 저장소가 커질수록 '배포되는가 아닌가'라는 한 가지 기준이 단순해서 유지하기 쉽습니다.",
    caveat:
      "폴더 구조로는 가장 중요한 것이 보이지 않습니다 — 선언하지 않은 의존이 있는지 여부입니다. 다른 워크스페이스의 파일을 상대 경로로 직접 import 해도 빌드는 대개 성공하고, 그 순간 프로젝트 그래프가 실제와 달라집니다. 그러면 영향 분석이 그 관계를 모르고, 캐시도 그 파일의 변경을 입력으로 보지 않습니다. 겉보기에는 모든 것이 잘 돌아가므로 발견이 아주 늦습니다.",
  },

  code: {
    intro:
      "네 개의 저장소를 하나로 합친 뒤의 구성입니다. 첫 번째 탭은 워크스페이스와 의존 선언 — 관계를 명시하는 부분 — 이고, 두 번째 탭은 그 관계를 쓰는 태스크 설정과 CI 입니다. 핵심은 선언이 실제와 일치해야 도구가 쓸모 있어진다는 점입니다.",
    howToRun:
      "예제는 pnpm 기준입니다. 주석으로 표시한 워크스페이스 목록은 pnpm-workspace.yaml에, 두 JSON 객체는 각각의 package.json에 넣으세요. 태스크 실행과 캐시는 도구가 필요하며, 같은 명령을 두 번 돌려 보면 두 번째가 즉시 끝나는 것으로 캐시가 동작하는지 확인할 수 있습니다. 영향 분석은 일부러 한 패키지만 고친 뒤 무엇이 실행되는지 보면 됩니다.",
    tracks: [
      {
        id: "workspace",
        label: "관계를 선언하는 쪽",
        stack: "pnpm workspaces · package.json · TypeScript",
        files: [
          {
            path: "package.json + pnpm-workspace.yaml",
            treePaths: [
              "apps/seller-web/package.json",
              "packages/design-system/package.json",
              "pnpm-workspace.yaml",
            ],
            lang: "jsonc",
            highlightLines: [10, 11, 12, 32, 33],
            highlightNote:
              "버전 대신 workspace 참조를 쓴다는 점입니다. 이 한 줄이 '배포하고 설치하는' 절차를 없앱니다.",
            code: `// ── pnpm-workspace.yaml ────────────────────────────
// packages:
//   - "apps/*"
//   - "packages/*"

// ── apps/seller-web/package.json ───────────────────
{
  "name": "@oms/seller-web",
  "private": true,
  "dependencies": {
    "@oms/design-system": "workspace:*",
    "@oms/types": "workspace:*"
  }
}

// "workspace:*" 는 "같은 저장소 안의 그것"이라는 뜻입니다.
// 레지스트리에 배포된 버전이 아니라
// 지금 이 커밋의 소스를 직접 씁니다.
// monorepo.tools 는 모든 소비자가 같은 저장소에 있으면
// 버전이 붙은 패키지가 필요 없다고 적습니다.
// 그래서 디자인 시스템을 고치는 순간
// 두 앱에서 즉시 그 변경이 반영되고,
// 타입이 어긋나면 배포 후가 아니라 지금 드러납니다.

// ── packages/design-system/package.json ────────────
{
  "name": "@oms/design-system",
  "private": true,
  "exports": {
    ".": "./src/index.ts"
  },
  "dependencies": {
    "@oms/types": "workspace:*"
  }
}`,
            does:
              "워크스페이스 목록을 정하고, 각 프로젝트가 무엇을 쓰는지 선언합니다.",
            connects:
              "이 선언들이 모여 프로젝트 그래프가 됩니다. 도구가 여기서 계산합니다.",
            principle:
              "monorepo.tools 가 말하는 '잘 정의된 관계'가 이 선언입니다. 코드를 한곳에 두는 것만으로는 부족합니다.",
            production:
              "앱을 private 으로 두어 실수로 배포되지 않게 했습니다. 또 공용 패키지가 소스를 그대로 내보내고 있는데, 이것은 모든 소비자가 같은 빌드 설정을 쓸 때만 안전합니다. 소비자마다 번들러가 다르다면 빌드된 결과를 내보내야 하고, 그러면 빌드 순서가 생겨 태스크 설정이 더 중요해집니다.",
          },
          {
            path: "경계를 지키는 린트 규칙",
            lang: "javascript",
            highlightLines: [11, 14, 18, 19, 20],
            highlightNote:
              "다른 앱이나 패키지로 넘어가는 특정 상대 경로를 막고 패키지 이름을 쓰도록 안내합니다.",
            code: `// 모노레포에서 가장 조용히 무너지는 지점이
// "선언하지 않은 의존"입니다.
// 다른 워크스페이스의 파일을 상대 경로로 직접 import 해도
// 빌드는 대개 성공합니다. 하지만 그 순간
// 프로젝트 그래프가 실제와 달라지고,
// 영향 분석이 그 관계를 모르며,
// 캐시도 그 파일의 변경을 입력으로 보지 않습니다.
export default [
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              // apps 끼리, 또는 워크스페이스 바깥을
              // 상대 경로로 넘나드는 import 를 막습니다.
              group: ["../../apps/*", "../../packages/*"],
              message:
                "다른 워크스페이스는 package.json 에 선언하고 패키지 이름으로 import 하세요.",
            },
          ],
        },
      ],
    },
  },
];`,
            does:
              "워크스페이스 경계를 넘는 상대 경로 import 를 오류로 만듭니다.",
            connects:
              "선언과 실제 import 를 일치시켜, 도구가 계산하는 그래프를 믿을 수 있게 합니다.",
            principle:
              "도구의 판단은 선언을 전제로 합니다. 선언이 실제와 다르면 그 판단 전체가 틀립니다.",
            production:
              "이 규칙은 상대 경로만 막습니다. 경로 별칭으로 우회하는 경우와, 앱이 다른 앱을 의존하는 경우까지 막으려면 규칙을 더 둬야 합니다. 모노레포 도구가 제공하는 전용 경계 규칙을 쓰면 빠지는 경우가 적습니다.",
          },
        ],
      },
      {
        id: "tasks",
        label: "관계를 쓰는 쪽",
        stack: "Turborepo · GitHub Actions · JSON",
        files: [
          {
            path: "turbo.json",
            lang: "jsonc",
            highlightLines: [9, 10, 14, 23],
            highlightNote:
              "태스크 사이의 순서와, 캐시 키에 들어가는 입력입니다. 두 번째를 빠뜨리는 것이 가장 흔하고 위험한 실수입니다.",
            code: `{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      // "^build" 는 "내가 의존하는 것들의 build 를 먼저"라는 뜻입니다.
      // 순서를 사람이 적는 대신 그래프에서 끌어냅니다 —
      // Nx 문서도 프로젝트가 서로 의존하므로 태스크가
      // 올바른 순서로 돌아야 하는데 손으로 관리하기 어렵다고 적습니다.
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**"]
    },

    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },

    "lint": {
      // 캐시 키에 들어갈 입력을 빠뜨리면
      // 바뀐 코드에 옛 결과가 쓰입니다.
      // 환경 변수와 설정 파일이 흔한 누락이고,
      // 그 결과는 "내 기계에서는 되는데"로 나타납니다.
      "inputs": ["src/**", "eslint.config.mjs", "package.json"]
    }
  }
}`,
            does:
              "태스크 사이의 선후 관계와, 각 태스크의 캐시 입력·출력을 정의합니다.",
            connects:
              "프로젝트 그래프와 합쳐져 실행 순서가 계산됩니다.",
            principle:
              "Turborepo 문서는 가용한 모든 코어에 작업을 병렬로 나누어 최대 속도로 태스크를 스케줄한다고 적습니다. 그 전제가 이 선언입니다.",
            production:
              "캐시가 잘못 맞는 것이 안 맞는 것보다 훨씬 위험합니다. 입력 목록이 실제보다 좁으면 변경이 무시되고, 그 사실이 CI 통과로 가려집니다. 의심스러우면 입력을 넓게 잡아 캐시 적중률을 포기하는 편이 안전합니다.",
          },
          {
            path: ".github/workflows/ci.yml",
            lang: "yaml",
            highlightLines: [4, 5, 6, 15],
            highlightNote:
              "영향받은 것만 돌리는 부분과, 기준 커밋을 잡는 부분입니다. 기준이 틀리면 검증 없이 통과합니다.",
            code: `# 전체 이력을 받아야 비교 기준을 잡을 수 있습니다.
# depth 를 얕게 가져오면 "무엇이 바뀌었는가"를
# 계산할 수 없어 영향 분석이 망가집니다.
- uses: actions/checkout@v4
  with:
    fetch-depth: 0

- run: pnpm install --frozen-lockfile

# 기본 브랜치와 비교해 영향받은 것만 돌립니다.
# monorepo.tools 는 주어진 변경에 어떤 프로젝트가
# 영향받는지 판단해 관련된 태스크만 돌리고
# 나머지는 건너뛴다고 설명합니다.
# 저장소가 커져도 PR 당 CI 시간이 비례해 늘지 않는 이유입니다.
- run: pnpm turbo run lint test build --filter=...[origin/main]

# 캐시를 원격에 두면 CI 끼리도 결과를 나눕니다.
# Turborepo 문서는 원격 캐시가 모든 태스크의 결과를 저장해
# CI 가 같은 작업을 두 번 할 필요가 없게 한다고 적습니다.
  env:
    TURBO_TOKEN: \${{ secrets.TURBO_TOKEN }}
    TURBO_TEAM: \${{ vars.TURBO_TEAM }}`,
            does:
              "변경된 것과 그에 영향받는 것만 검사하고, 결과를 원격 캐시에 공유합니다.",
            connects:
              "그래프와 캐시를 함께 씁니다. 기준 커밋이 영향 범위를 정합니다.",
            principle:
              "저장소가 커져도 한 번의 CI 가 하는 일은 변경의 크기에 비례합니다. 저장소 크기가 아니라.",
            production:
              "기준 커밋을 잘못 잡으면 두 방향으로 틀립니다 — 범위가 비면 검증 없이 통과하고, 과하면 매번 전체를 돌리는 것과 같아집니다. 또 원격 캐시 토큰은 쓰기 권한을 가지므로, 포크에서 온 PR 에는 읽기만 허용하는 설정이 필요합니다.",
          },
        ],
      },
    ],
    omitted: [
      "여러 저장소를 모노레포로 합치는 이력 보존 절차",
      "외부에 배포하는 패키지의 버전 관리와 릴리스",
      "워크스페이스별 접근 권한 분리",
      "캐시 적중률을 실제로 측정하는 방법",
      "거대 저장소에서의 git 성능 대책",
    ],
  },

  changes: [
    {
      id: "shared-fix",
      label: "버튼 접근성",
      trigger: "디자인 시스템의 버튼 접근성 문제를 고칩니다.",
      before:
        "판매자 웹과 관리자 웹이 같은 워크스페이스의 버튼을 사용합니다. 두 앱 모두 아이콘 버튼의 접근 가능한 이름이 빠져 있습니다.",
      impactPoint:
        "공통 버튼에서 접근 가능한 이름을 전달할 수 있게 하고 두 앱의 사용처에 맞는 이름을 지정해 함께 검증합니다.",
      touched: [
        { path: "packages/design-system/", why: "버튼을 고칩니다." },
        { path: "apps/seller-web/", why: "영향받은 부분을 함께 고칩니다." },
        { path: "apps/admin-web/", why: "함께 고칩니다." },
      ],
      untouched: [
        { path: "packages/types/", why: "무관합니다." },
      ],
      caveat:
        "PR 이 커집니다. 저장소가 하나라고 해서 변경이 하나의 거대한 덩어리여야 하는 것은 아니며, 리뷰 가능한 크기로 쪼개는 규율은 그대로 필요합니다. 또 '함께 바꿀 수 있다'는 것이 '함께 바꿔야 한다'는 뜻도 아닙니다 — 소비자가 아주 많으면 단계적으로 옮기는 방법이 여전히 필요합니다.",
      condition:
        "모든 소비자가 같은 저장소에 있을 때 성립합니다. 바깥에도 소비자가 있으면 버전 관리가 여전히 필요합니다.",
      versus:
        "저장소가 나뉘어 있었다면 변경이 쪼개지고, 되돌릴 때도 그 전부를 따라가야 합니다.",
    },
    {
      id: "ci-slow",
      label: "CI 시간 단축",
      trigger: "프로젝트가 네 개에서 서른 개로 늘어 CI 가 40분이 됐습니다.",
      before:
        "모든 PR 에서 저장소 전체를 빌드하고 테스트했습니다.",
      impactPoint:
        "영향 분석과 캐시를 켭니다. 변경된 것과 그에 닿는 것만 돌아갑니다.",
      touched: [
        { path: "turbo.json", why: "태스크 관계와 캐시 입력을 정의합니다." },
        { path: ".github/workflows/ci.yml", why: "영향 분석과 원격 캐시를 켭니다." },
      ],
      untouched: [
        { path: "apps/", why: "애플리케이션 코드는 그대로입니다." },
      ],
      caveat:
        "Nx 문서는 팀과 코드베이스가 커지면 모노레포가 확장하기 어렵다고 적으며 수백 수천 개의 태스크가 CI 자원을 두고 경쟁한다고 설명합니다. 도구를 켜는 것으로 많이 해결되지만, 선언하지 않은 의존이 남아 있으면 영향 분석이 틀린 답을 내놓습니다 — 그리고 그 틀린 답은 '테스트가 안 돌았는데 통과한' 형태로 나타나서, 문제가 운영까지 갑니다.",
      condition:
        "프로젝트 그래프가 실제와 일치할 때만 믿을 수 있습니다.",
      versus:
        "저장소가 나뉘어 있었다면 각 CI 는 빨랐겠지만, 저장소를 가로지르는 영향은 아무도 검사하지 않았을 것입니다.",
    },
    {
      id: "boundary-erosion",
      label: "경계 위반",
      trigger:
        "관리자 웹에서 판매자 웹의 컴포넌트를 상대 경로로 가져다 씁니다.",
      before:
        "두 앱이 같은 저장소에 있어 패키지 의존성을 선언하지 않고도 상대 경로로 소스를 참조할 수 있습니다.",
      impactPoint:
        "공용 UI를 공유 패키지로 분리하고 두 앱 모두 패키지 이름으로 참조합니다. 경계를 넘는 상대 경로는 린트에서 검사합니다.",
      touched: [
        { path: "eslint.config.mjs", why: "경계를 넘는 import 를 막습니다." },
        { path: "packages/design-system/", why: "정말 공유가 필요하면 여기로 옮깁니다." },
        {
          path: "apps/admin-web/ · apps/seller-web/",
          why: "기존 경로를 새 패키지의 공개 API로 바꾸고 의존성을 선언합니다.",
        },
      ],
      untouched: [
        { path: "turbo.json", why: "설정은 그대로입니다." },
      ],
      caveat:
        "Nx 문서는 명확한 경계가 없으면 원치 않는 의존이 스며들고 프로젝트가 강하게 결합된다고 적습니다. 모노레포는 경계를 없애는 것이 아니라 저장소 바깥에 있던 경계를 안쪽으로 옮기는 것인데, 안쪽의 경계는 물리적으로 강제되지 않으므로 도구로 세워야 합니다. 이것을 하지 않으면 '그냥 큰 저장소'가 되고, monorepo.tools 도 나뉘지 않은 거대한 애플리케이션은 그냥 큰 저장소일 뿐이라고 지적합니다.",
      condition:
        "경계를 검사하는 규칙이 있을 때만 유지됩니다.",
      versus:
        "저장소가 나뉘어 있었다면 이 일이 불가능했지만, 대신 정당한 공유도 어려웠습니다.",
    },
  ],

  pros: [
    {
      claim: "한 변경이 하나의 커밋에 담깁니다",
      because:
        "monorepo.tools 는 공유 라이브러리의 깨는 변경과 모든 소비자의 수정이 같은 PR 에 담기며 모든 커밋에서 전부가 함께 동작한다고 적습니다.",
      unless:
        "소비자가 저장소 바깥에도 있으면 버전 관리가 여전히 필요합니다.",
    },
    {
      claim: "버전을 올리고 따라다니는 절차가 사라집니다",
      because:
        "같은 저장소 안의 소스를 직접 쓰므로 배포와 설치 단계가 없습니다.",
      unless:
        "외부에 배포하는 패키지라면 그 절차는 그대로 남습니다.",
    },
    {
      claim: "영향 범위를 도구가 계산합니다",
      because:
        "선언에서 그래프가 만들어지므로 '무엇이 영향받는가'를 묻는 일이 명령 하나가 됩니다.",
      unless:
        "선언하지 않은 의존이 있으면 그 계산이 조용히 틀립니다.",
    },
    {
      claim: "설정과 규칙을 한곳에서 적용합니다",
      because:
        "monorepo.tools 는 코드 스타일·의존 정책·저장소 구조·문서 기준 같은 조직의 규칙이 한곳에 있으면서 어디에나 적용된다고 적습니다.",
      unless:
        "워크스페이스마다 예외를 허용하기 시작하면 다시 흩어집니다.",
    },
  ],

  cons: [
    {
      claim: "도구 없이는 금세 느려집니다",
      because:
        "Turborepo 문서는 하나의 모노레포가 수천 개의 태스크를 가질 수 있다고 적습니다. 캐시와 영향 분석이 없으면 모든 작업이 전체 크기에 비례합니다.",
      unless:
        "프로젝트가 몇 개뿐이면 기본 워크스페이스 기능만으로도 됩니다.",
    },
    {
      claim: "경계가 흐려지기 쉽습니다",
      because:
        "Nx 문서는 명확한 경계가 없으면 원치 않는 의존이 스며들고 프로젝트가 강하게 결합된다고 적습니다.",
      unless:
        "린트 규칙으로 막으면 상당 부분 유지됩니다. 막지 않으면 그냥 큰 저장소가 됩니다.",
    },
    {
      claim: "CI 설계가 필요해집니다",
      because:
        "Nx 문서는 수백 수천 개의 태스크가 CI 자원을 두고 경쟁하고, 긴 파이프라인이 임의의 실패와 로컬·CI 간 불일치로 이어진다고 적습니다.",
      unless:
        "영향 분석과 캐시를 제대로 세우면 변경 크기에 비례하게 됩니다. 세우는 일 자체가 작업입니다.",
    },
    {
      claim: "잘못 맞은 캐시는 발견하기 어렵습니다",
      because:
        "캐시 입력이 실제보다 좁으면 변경이 무시되고, 그 사실이 CI 통과로 가려집니다.",
      unless:
        "입력을 넓게 잡으면 안전해집니다. 대신 캐시가 덜 맞습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "저장소를 가로지르는 변경이 잦을 때",
        why:
          "공유 라이브러리와 소비자를 함께 고치는 일이 반복된다면 이 방식이 그 비용을 직접 없앱니다.",
      },
      {
        case: "여러 앱이 같은 코드와 규칙을 쓸 때",
        why:
          "설정과 컴포넌트를 한곳에서 관리하면서 각 앱의 독립성은 유지할 수 있습니다.",
      },
      {
        case: "'지금 무엇이 함께 동작하는가'를 알아야 할 때",
        why:
          "하나의 커밋이 전체의 상태이므로, 검증된 조합이 무엇인지 묻는 일이 없어집니다.",
      },
    ],
    overkillWhen: [
      {
        case: "프로젝트가 하나뿐일 때",
        why:
          "나눌 것이 없습니다. 워크스페이스 설정과 도구만 늘어납니다.",
      },
      {
        case: "프로젝트들이 서로 무관할 때",
        why:
          "함께 바꿀 일이 없으면 합칠 이유도 없습니다. CI 와 저장소만 무거워집니다.",
      },
      {
        case: "CI 와 도구를 돌볼 사람이 없을 때",
        why:
          "영향 분석과 캐시는 세우고 유지해야 하는 것입니다. 방치하면 느린 저장소만 남습니다.",
      },
    ],
    teamNeeds:
      "경계를 도구로 세우는 일이 필수입니다. 저장소가 나뉘어 있을 때는 물리적으로 불가능하던 import 가 여기서는 상대 경로 한 줄로 가능해지고, 빌드는 성공하기 때문에 아무도 모릅니다. 그러면 프로젝트 그래프가 실제와 달라지고 영향 분석과 캐시가 함께 틀리는데, 그 틀림이 '테스트가 안 돌았는데 통과한' 형태로 나타나 운영까지 갑니다. 또 CI 를 돌볼 사람이 필요합니다 — 캐시 입력을 관리하고, 영향 분석 기준을 점검하고, 느려질 때 원인을 찾는 일이 꾸준히 생깁니다.",
    smallProjectCost:
      "앱이 하나면 들일 이유가 없습니다. 둘이 되고 그 사이에 공유하는 것이 생길 때부터 값하기 시작하며, 그 시점에는 워크스페이스 기능만으로도 충분합니다. 전용 도구는 CI 시간이 실제로 문제가 될 때 더하면 됩니다 — 처음부터 전부 세우면 쓰지 않는 설정을 유지하는 비용만 생깁니다.",
  },

  misconceptions: [
    {
      claim: "모노레포는 모놀리스다.",
      verdict: "아니요",
      explanation:
        "monorepo.tools 는 좋은 모노레포가 모놀리식의 반대라고 적습니다. 저장소가 하나라는 것과 배포 단위가 하나라는 것은 전혀 다른 이야기이며, 모노레포 안의 앱들은 각자 자기 시점에 배포됩니다. 반대로 같은 문서는 나뉘지도 캡슐화되지도 않은 거대한 애플리케이션이 들어 있다면 그것은 그냥 큰 저장소일 뿐이라고 지적합니다 — 모노레포인지 여부는 저장소 개수가 아니라 안쪽의 경계가 정합니다.",
    },
    {
      claim: "코드를 한 저장소에 모으면 모노레포가 된다.",
      verdict: "아니요",
      explanation:
        "monorepo.tools 는 모노레포를 잘 정의된 관계를 가진 여러 개의 서로 다른 프로젝트를 담은 단일 저장소라고 정의하며, 코드를 같은 위치에 두는 것만으로는 부족하다고 적습니다. 관계가 선언되어 있어야 도구가 그래프를 만들 수 있고, 그래야 영향 분석과 캐시가 가능해집니다. 선언 없이 모아 두기만 하면 느린 큰 저장소가 됩니다.",
    },
    {
      claim: "모노레포로 옮기면 CI 가 느려진다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "아무 설정 없이 모으면 그렇습니다. 모든 PR 이 전체를 빌드하게 되기 때문입니다. 다만 그것은 도구를 세우지 않았을 때의 이야기이고, monorepo.tools 는 주어진 변경에 어떤 프로젝트가 영향받는지 판단해 관련된 태스크만 돌리고 나머지를 건너뛴다고 설명합니다. 제대로 세우면 CI 시간은 저장소 크기가 아니라 변경의 크기에 비례합니다.",
    },
    {
      claim: "한 저장소에 있으면 경계를 신경 쓰지 않아도 된다.",
      verdict: "아니요",
      explanation:
        "정반대로 더 신경 써야 합니다. 저장소가 나뉘어 있을 때는 다른 프로젝트의 내부를 쓰는 것이 물리적으로 불가능했지만, 모노레포에서는 상대 경로 한 줄이면 됩니다. 그리고 빌드가 성공하므로 아무도 모릅니다. Nx 문서도 명확한 경계가 없으면 원치 않는 의존이 스며들고 프로젝트가 강하게 결합된다고 적습니다. 경계는 사라진 것이 아니라 강제해 주던 장치가 사라진 것입니다.",
    },
    {
      claim: "캐시가 켜져 있으면 믿어도 된다.",
      verdict: "아니요",
      explanation:
        "캐시가 안 맞는 것보다 잘못 맞는 것이 훨씬 위험합니다. 캐시 키의 입력 목록이 실제보다 좁으면 — 환경 변수나 설정 파일이 빠져 있으면 — 바뀐 내용에 옛 결과가 쓰이고, 그 사실이 'CI 통과'로 가려집니다. 의심스러울 때는 입력을 넓게 잡아 캐시 적중률을 포기하는 편이 안전합니다.",
    },
  ],

  related: [
    {
      slug: "feature-sliced",
      relation: "연장선. 폴더로 긋던 경계를 패키지로 올린 형태입니다.",
    },
    {
      slug: "micro-frontends",
      relation:
        "조합. 독립 배포와 한 저장소는 양립합니다 — 자주 혼동되는 지점입니다.",
    },
    {
      slug: "modular-monolith",
      relation:
        "비슷한 발상의 서버 쪽 판본. 경계를 안쪽에 세운다는 점이 같습니다.",
    },
    {
      slug: "module-federation",
      relation:
        "비교. 빌드 시점에 합치는 것과 실행 시점에 합치는 것의 차이입니다.",
    },
    {
      slug: "microservices",
      relation:
        "대비. 저장소를 나누는 것과 배포를 나누는 것은 별개의 선택입니다.",
    },
  ],

  takeaways: [
    "저장소는 하나지만 프로젝트는 여전히 독립적입니다. 한 저장소에 있다는 것이 한 덩어리로 배포된다는 뜻이 아닙니다.",
    "코드를 모으는 것만으로는 부족합니다. 관계가 선언되어 있어야 도구가 그래프를 만들고 영향을 계산할 수 있습니다.",
    "공유 코드의 변경과 소비자의 수정이 같은 커밋에 담기므로, 검증되지 않은 버전 조합이 존재하지 않습니다.",
    "경계는 사라진 것이 아니라 강제해 주던 장치가 사라진 것입니다. 린트로 세우지 않으면 그냥 큰 저장소가 됩니다.",
    "선언하지 않은 의존은 그래프를 조용히 틀어뜨리고, 그 틀림이 '안 돌았는데 통과한 테스트'로 나타납니다.",
  ],

  quiz: [
    {
      question:
        "'모노레포로 옮기면 모놀리스가 되는 것 아닌가'라는 우려에 어떻게 답해야 할까요?",
      options: [
        "맞습니다 — 한 저장소에 있으면 함께 배포됩니다",
        "저장소 개수와 배포 단위는 별개입니다. monorepo.tools 도 좋은 모노레포가 모놀리식의 반대라고 적으며, 안쪽에 경계가 없는 거대한 애플리케이션이라면 그것은 그냥 큰 저장소일 뿐이라고 지적합니다",
        "맞습니다 — 그래서 모노레포는 권장되지 않습니다",
        "모놀리스와 모노레포는 같은 말의 다른 표기입니다",
      ],
      answerIndex: 1,
      explanation:
        "모노레포 안의 앱들은 각자 자기 시점에 배포됩니다. 달라지는 것은 '함께 바꿀 수 있다'는 것이지 '함께 나간다'는 것이 아닙니다. 다만 안쪽의 경계를 도구로 세우지 않으면 실제로 한 덩어리가 되어 버리므로, 우려 자체가 근거 없는 것은 아닙니다 — 답은 경계를 어떻게 세울 것인가입니다.",
      sectionAnchor: "overview",
      sectionLabel: "한눈에 이해하기",
    },
    {
      question:
        "관리자 웹에서 판매자 웹의 파일을 상대 경로로 import 했습니다. 빌드는 성공합니다. 무엇이 문제일까요?",
      options: [
        "아무 문제 없습니다 — 같은 저장소니까요",
        "선언되지 않은 의존이라 프로젝트 그래프가 실제와 달라지고, 영향 분석과 캐시가 그 관계를 모른 채 계산합니다",
        "빌드가 느려집니다",
        "타입 검사가 통과하지 않습니다",
      ],
      answerIndex: 1,
      explanation:
        "모노레포 도구의 판단은 전부 선언된 관계를 전제로 합니다. 선언 없는 import 가 있으면 그래프가 틀리고, 판매자 웹을 고쳤을 때 관리자 웹이 영향받는다는 사실을 도구가 모릅니다. 그 결과는 '돌았어야 할 테스트가 안 돌았는데 CI 는 통과한' 형태로 나타나 운영까지 갑니다. 빌드가 성공한다는 점이 이 문제를 가장 발견하기 어렵게 만듭니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
    {
      question:
        "모노레포 도구의 캐시를 켰는데 가장 주의해야 할 것은 무엇일까요?",
      options: [
        "캐시가 안 맞아서 느려지는 것",
        "캐시 입력 목록이 실제보다 좁아 바뀐 내용에 옛 결과가 쓰이는 것 — 그 사실이 CI 통과로 가려집니다",
        "캐시 저장 공간이 부족해지는 것",
        "캐시가 로컬에만 저장되는 것",
      ],
      answerIndex: 1,
      explanation:
        "캐시가 안 맞으면 느릴 뿐이지만 잘못 맞으면 틀린 결과가 통과합니다. 환경 변수나 설정 파일처럼 캐시 키에 들어가야 할 입력이 빠지면, 바뀐 코드에 이전 결과가 재사용되고 그것이 성공으로 보고됩니다. 의심스러울 때는 입력을 넓게 잡아 적중률을 포기하는 편이 안전합니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "Monorepo Explained",
      author: "monorepo.tools",
      url: "https://monorepo.tools/",
      helpsWith: "모노레포에서 프로젝트 관계와 변경 영향 범위를 도구로 관리하는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "기술 문서",
    },
    {
      title: "Turborepo Documentation",
      author: "Turborepo 공식 문서 (turborepo.dev)",
      url: "https://turborepo.dev/docs",
      helpsWith: "Turborepo의 작업 실행 순서와 캐시를 활용하는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "Intro to Nx",
      author: "Nx 공식 문서 (nx.dev)",
      url: "https://nx.dev/getting-started/intro",
      helpsWith: "Nx가 프로젝트 의존 관계를 파악하고 필요한 작업을 실행하는 방식을 소개합니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
