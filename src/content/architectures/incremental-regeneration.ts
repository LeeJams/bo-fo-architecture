import type { Architecture } from "../types";

export const incrementalRegeneration: Architecture = {
  slug: "incremental-regeneration",
  title: "증분 정적 재생성",
  englishTitle: "Incremental Static Regeneration (ISR)",
  domain: "frontend",
  category: "rendering",
  difficulty: "advanced",
  concern: "deployment",
  readingMinutes: 18,

  oneLiner:
    "미리 만들어 둔 페이지를 그대로 내주되, 낡았다고 판단되면 옛 페이지를 보여 주면서 뒤에서 새로 만들어 교체하는 방식입니다.",
  solves:
    "미리 만들어 두는 방식의 속도는 유지하면서, 내용 한 줄을 고치려고 전체를 다시 빌드하고 다시 배포해야 하는 상황을 해결합니다.",
  coreIdea:
    "이 예제는 유효 시간이 지난 뒤 첫 요청에 기존 페이지를 보내면서 백그라운드에서 재생성을 시작합니다. 새 버전이 준비되기 전까지는 다른 요청에도 이전 페이지가 보일 수 있습니다. 재생성이 성공하면 새 버전으로 교체합니다.",
  classificationNote:
    "정적 렌더링의 확장이지 별개의 방식이 아닙니다. 다만 '요청 시점에 아무 코드도 돌지 않는다'는 정적 렌더링의 전제가 깨지므로, 운영 조건이 달라집니다 — 서버나 그에 준하는 런타임이 필요해집니다.",
  combinesWith: [
    {
      slug: "static-rendering",
      note: "바탕. 미리 만들어 두는 구조 위에 '다시 만들기'를 얹은 형태입니다.",
    },
    {
      slug: "server-state",
      note: "서버가 만든 페이지와 브라우저가 가진 사본의 갱신 시점을 각각 정합니다.",
    },
    {
      slug: "ssr",
      note: "대비. 요청마다 그리는 대신 결과를 재사용한다는 점이 다릅니다.",
    },
  ],

  why: {
    scenario:
      "가이드 문서가 4,000개로 늘었고, 전체 빌드가 25분 걸립니다. 오타 하나를 고쳐도 25분을 기다려야 반영되고, 그동안 다른 배포도 막힙니다. 그렇다고 요청마다 그리도록 바꾸자니 지금의 응답 속도를 잃게 되고, 검색 유입이 몰릴 때 서버 비용도 걱정입니다. 게다가 4,000개 중 실제로 방문되는 것은 200개쯤이라, 나머지 3,800개를 매번 만드는 것 자체가 낭비입니다.",
    badCode: {
      lang: "bash",
      caption:
        "한 줄을 고쳐도 전부를 다시 만듭니다. 바뀌지 않은 3,999개까지 포함해서.",
      code: `# 가이드 문서의 오타 하나를 고쳤습니다.
$ git commit -m "fix: 웹훅 가이드 오타"

# CI 가 돕니다.
$ npm run build

  ▲ Next.js
  Creating an optimized production build ...
  Generating static pages (4000/4000)
  ✓ Generated in 25m 12s

# 25분 뒤에 배포됩니다.
#
# 다시 만들어진 4,000개 중
# 실제로 내용이 바뀐 것: 1개
# 바뀌지 않았는데 다시 만들어진 것: 3,999개
#
# 그리고 그 25분 동안
# 다른 긴급 수정도 함께 기다립니다.`,
    },
    painPoints: [
      {
        title: "바뀌지 않은 것까지 다시 만듭니다",
        detail:
          "빌드는 무엇이 바뀌었는지 모르므로 전부 다시 만듭니다. 페이지가 늘수록 이 낭비가 선형으로 커지고, 어느 순간 배포 자체가 부담이 됩니다.",
      },
      {
        title: "반영까지의 지연이 빌드 시간만큼입니다",
        detail:
          "내용을 고친 사람은 25분 뒤에야 결과를 봅니다. 급한 수정일수록 이 지연이 아프고, 그동안 다른 배포도 줄을 서게 됩니다.",
      },
      {
        title: "방문되지 않는 페이지도 똑같이 만듭니다",
        detail:
          "4,000개 중 200개만 실제로 열립니다. 나머지를 매번 만드는 것은 그 자체로 비용이면서, 빌드 시간을 늘려 반영 지연까지 키웁니다.",
      },
      {
        title: "요청마다 그리는 쪽으로 바꾸면 다른 비용이 생깁니다",
        detail:
          "지연은 사라지지만 응답 시간이 서버 상태에 좌우되고, 같은 페이지를 반복해서 그리게 됩니다. 처음 문제로 돌아가는 셈입니다.",
      },
    ],
    resolution:
      "Next.js 문서는 증분 정적 재생성이 사이트 전체를 다시 빌드하지 않고 정적 콘텐츠를 갱신할 수 있게 하고, 대부분의 요청에 대해 미리 그려진 정적 페이지를 제공해 서버 부하를 줄이며, 많은 양의 콘텐츠 페이지를 긴 빌드 시간 없이 다룰 수 있게 해 준다고 설명합니다. 핵심은 '낡음'을 '없음'과 다르게 다루는 것입니다 — 낡은 페이지도 일단 내주고, 뒤에서 새로 만들어 교체합니다.",
  },

  components: [
    {
      name: "미리 그려진 페이지",
      role:
        "빌드 시점에 만들어 둔 결과물입니다. 여기까지는 정적 렌더링과 같습니다.",
      notResponsibleFor: [
        "자기가 낡았는지 판단하는 일",
      ],
      connects:
        "캐시 항목으로 저장되며, 만들어진 시각이 함께 기록됩니다.",
      inOms:
        "빌드 때 가장 많이 보는 가이드 200개만 만들어 둡니다.",
    },
    {
      name: "유효 기간 (revalidate)",
      role:
        "이 페이지를 얼마 뒤부터 낡은 것으로 볼지 정합니다. 지나면 다시 만들 대상이 됩니다.",
      notResponsibleFor: [
        "페이지를 즉시 지우는 일 — 낡아도 계속 제공됩니다",
      ],
      connects:
        "요청이 들어왔을 때 저장된 시각과 비교됩니다.",
      inOms:
        "가이드는 60초, 공지는 10초처럼 내용 성격에 따라 다르게 둡니다.",
    },
    {
      name: "뒤에서 다시 만들기",
      role:
        "낡은 페이지를 제공하면서 동시에 새 버전을 만듭니다. 완성되면 교체합니다.",
      notResponsibleFor: [
        "요청을 기다리게 하는 일 — 응답은 이미 나갔습니다",
      ],
      connects:
        "같은 그리기 코드를 돌리고 결과를 캐시에 씁니다.",
      inOms:
        "60초가 지난 뒤 첫 방문자는 옛 페이지를 받고, 그다음 방문자가 새 것을 받습니다.",
    },
    {
      name: "직접 무효화 (on-demand)",
      role:
        "시간을 기다리지 않고 '이것은 지금 낡았다'고 지목합니다. 다음 요청이 새로 그리게 됩니다.",
      notResponsibleFor: [
        "즉시 다시 만드는 일 — 표시만 합니다",
      ],
      connects:
        "콘텐츠가 바뀌는 쪽에서 부릅니다. 경로나 태그로 지목합니다.",
      inOms:
        "가이드를 고쳐 저장하면 그 경로만 무효로 표시합니다. 빌드가 돌지 않습니다.",
    },
    {
      name: "태그",
      role:
        "여러 페이지에 걸친 무효화를 한 번에 하기 위한 이름표입니다. 경로를 일일이 알 필요가 없어집니다.",
      notResponsibleFor: [],
      connects:
        "캐시 항목에 붙었다가, 그 태그가 무효화되면 함께 낡은 것이 됩니다.",
      inOms:
        "모든 가이드에 'guides' 태그를 붙여 두면, 공통 머리말을 바꿀 때 한 번에 무효화할 수 있습니다.",
    },
  ],

  diagram: {
    runtimeHeading: "만료된 페이지는 먼저 보여 주고 뒤에서 새로 만듭니다.",
    dependencyHeading: "캐시가 렌더링 코드를 다시 부를 시점을 결정합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "worker",
        id: "build",
        label: "빌드",
        sublabel: "자주 보는 것만 미리",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "전부 만들 필요가 없습니다. 나머지는 처음 요청될 때 만들어집니다 — 빌드 시간이 페이지 수에서 풀려납니다.",
      },
      {
        icon: "cache",
        id: "cache",
        label: "캐시 항목",
        sublabel: "HTML + 만들어진 시각",
        kind: "core",
        col: 1,
        row: 0,
        colSpan: 2,
        detail:
          "'만들어진 시각'이 함께 저장된다는 점이 핵심입니다. 그 값이 없으면 낡았는지 판단할 근거가 없습니다.",
      },
      {
        icon: "web",
        id: "request",
        label: "요청",
        sublabel: "방문자",
        kind: "external",
        col: 3,
        row: 0,
        detail:
          "요청마다 '있는가'와 '낡았는가' 두 가지를 봅니다. 두 질문의 답이 서로 다른 길로 갑니다.",
      },
      {
        icon: "check",
        id: "fresh",
        label: "아직 신선하면",
        shortLabel: "신선함",
        sublabel: "그대로 제공",
        kind: "outbound",
        col: 0,
        row: 1,
        detail:
          "정적 렌더링과 똑같습니다. 계산 없이 파일을 내줍니다.",
      },
      {
        icon: "clock",
        id: "stale",
        label: "낡았으면",
        shortLabel: "만료",
        sublabel: "옛 것을 먼저 제공",
        kind: "domain",
        col: 1,
        row: 1,
        detail:
          "여기가 이 방식의 핵심입니다. 낡았다고 기다리게 하지 않습니다 — Next.js 문서는 이것을 stale-while-revalidate 패턴이라 부릅니다.",
      },
      {
        icon: "sync",
        id: "regen",
        label: "뒤에서 다시 만들기",
        shortLabel: "백그라운드 재생성",
        sublabel: "응답과 무관하게",
        kind: "core",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "응답은 이미 나갔습니다. 새 버전이 완성되면 캐시가 교체되고, 그다음 요청부터 새 것이 나갑니다.",
      },
      {
        icon: "file",
        id: "miss",
        label: "아예 없으면",
        shortLabel: "캐시 없음",
        sublabel: "그 자리에서 만들어 제공",
        kind: "inbound",
        col: 0,
        row: 2,
        colSpan: 2,
        detail:
          "이때만 요청이 기다립니다. 미리 만들지 않은 3,800개가 처음 열릴 때의 경로입니다.",
      },
      {
        icon: "edit",
        id: "ondemand",
        label: "직접 무효화",
        sublabel: "경로 · 태그 지목",
        kind: "inbound",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "시간을 기다리지 않습니다. 콘텐츠가 바뀌는 쪽에서 지목하면 다음 요청이 새로 그립니다.",
      },
      {
        shortLabel: "갱신 전까지 옛 화면 표시",
        icon: "bad",
        id: "cost",
        label: "대가",
        sublabel: "낡은 내용이 보이는 구간 · 런타임 필요 · 인스턴스 간 불일치",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "요청 시점에 코드가 돌아야 하므로 순수한 정적 배포가 아니게 됩니다. 여러 대로 늘리면 무효화가 기본적으로 그 서버에만 적용된다는 문제도 생깁니다.",
      },
    ],
    runtimeEdges: [
      { from: "build", to: "cache", kind: "data", label: "미리 저장" },
      { from: "request", to: "cache", kind: "runtime", label: "조회" },
      { from: "cache", to: "fresh", kind: "data", label: "시각 비교 → 신선" },
      { from: "cache", to: "stale", kind: "data", label: "시각 비교 → 낡음" },
      { from: "stale", to: "regen", kind: "async", label: "동시에 시작" },
      { from: "regen", to: "cache", kind: "data", label: "완성되면 교체" },
      { from: "cache", to: "miss", kind: "runtime", label: "없음" },
      { from: "miss", to: "cache", kind: "data", label: "만들어 저장" },
      { from: "ondemand", to: "cache", kind: "runtime", label: "낡음으로 표시" },
    ],
    dependencyEdges: [
      { from: "build", to: "cache", kind: "dependency" },
      { from: "regen", to: "cache", kind: "dependency" },
      { from: "ondemand", to: "cache", kind: "dependency" },
    ],
    runtimeNote:
      "요청이 캐시를 보고 세 갈래로 갈립니다. 신선하면 그대로, 낡았으면 옛 것을 주면서 뒤에서 새로 만들고, 아예 없으면 그 자리에서 만들어 줍니다. 기다리는 경우는 마지막 하나뿐이라는 점이 중요합니다 — 낡음은 대기의 이유가 되지 않습니다. 직접 무효화는 시각 비교를 건너뛰고 바로 '낡음'으로 만듭니다.",
    dependencyNote:
      "그리는 코드는 정적 렌더링·서버 렌더링과 같은 것을 씁니다. 달라지는 것은 그 코드를 '언제, 누가' 부르느냐이며, 전부 캐시를 가운데 두고 벌어집니다. 그래서 캐시가 어디에 있는지 — 한 서버의 디스크인지, 공유 저장소인지 — 가 이 방식의 운영 성질을 결정합니다. 애플리케이션 코드에서는 보이지 않는 선택입니다.",
    groups: [
      {
        shortLabel: "바로 응답",
        label: "요청이 기다리지 않는 길",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 1,
        tone: "domain",
      },
      {
        shortLabel: "새로 만들기 · 무효화",
        label: "요청이 기다리는 길 · 즉시 반영",
        fromCol: 0,
        toCol: 3,
        fromRow: 2,
        toRow: 2,
        tone: "inbound",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄에 빌드, 캐시 항목, 요청이 있습니다. 둘째 줄은 '요청이 기다리지 않는 길'로 신선하면 그대로 제공, 낡았으면 옛 것을 먼저 제공하면서 뒤에서 다시 만들기가 이어집니다. 셋째 줄은 캐시에 아예 없을 때 그 자리에서 만들어 제공하는 길과 직접 무효화입니다. 맨 아랫줄은 낡은 내용이 보이는 구간·런타임 필요·인스턴스 간 불일치라는 대가이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "주요 경로 미리 저장",
      trace: [["build", "cache"]],
      id: "prebuild",
      title: "빌드 때 일부만 만들어 둡니다",
      actor: "빌드",
      what: "자주 보는 경로만 미리 그립니다. 나머지는 목록에서 빼거나 비워 둡니다.",
      data: "4,000개 중 200개.",
      codeLocation: "generateStaticParams",
      failure:
        "전부 미리 만들면 빌드 시간 문제가 그대로 남습니다. 이 방식을 들이면서 목록을 줄이지 않는 것이 가장 흔한 누락입니다.",
      highlight: "build",
    },
    {
      action: "신선한 캐시 즉시 반환",
      trace: [["request", "cache"], ["cache", "fresh"]],
      id: "hit-fresh",
      title: "신선한 요청은 그대로 받습니다",
      actor: "캐시",
      what: "저장된 시각과 유효 기간을 비교해 아직 신선하면 그대로 내줍니다.",
      data: "저장된 HTML.",
      codeLocation: "프레임워크 내부",
      failure:
        "유효 기간을 너무 길게 잡으면 내용이 한참 옛 것으로 남고, 너무 짧게 잡으면 다시 만드는 일이 끊임없이 돌아 서버 렌더링과 비슷해집니다.",
      highlight: "fresh",
    },
    {
      action: "만료된 버전 먼저 반환",
      trace: [["request", "cache"], ["cache", "stale"]],
      id: "hit-stale",
      title: "낡았으면 옛 것을 먼저 줍니다",
      actor: "캐시",
      what: "기다리게 하지 않고 저장된 것을 그대로 내줍니다. Next.js 문서가 stale-while-revalidate 패턴이라 부르는 동작입니다.",
      data: "낡은 HTML — 하지만 즉시.",
      codeLocation: "프레임워크 내부",
      failure:
        "이 동작을 모르면 '고쳤는데 왜 그대로지'가 됩니다. 한 번 더 새로고침하면 바뀌는데, 그 사이에 버그 보고가 올라옵니다.",
      highlight: "stale",
    },
    {
      action: "새 버전으로 캐시 교체",
      trace: [["stale", "regen"], ["regen", "cache"]],
      id: "regen",
      title: "뒤에서 새 버전을 만듭니다",
      actor: "재생성",
      what: "응답과 무관하게 같은 그리기 코드를 돌리고, 완성되면 캐시를 교체합니다.",
      data: "새 HTML → 캐시.",
      codeLocation: "프레임워크 내부",
      failure:
        "다시 만들다 실패하면 보통 옛 것이 유지됩니다. 조용히 넘어가므로, 데이터 원본이 망가졌는데도 페이지는 멀쩡해 보이는 상황이 길게 이어질 수 있습니다.",
      highlight: "regen",
    },
    {
      action: "없는 경로는 즉시 생성",
      trace: [["cache", "miss"], ["miss", "cache"]],
      id: "miss",
      title: "없는 경로는 그 자리에서 만듭니다",
      actor: "렌더러",
      what: "미리 만들지 않은 경로가 처음 요청되면 그때 그려 응답하고, 캐시에 저장합니다.",
      data: "요청 → 생성 → 응답 + 저장.",
      codeLocation: "프레임워크 내부",
      failure:
        "이때만 사용자가 기다립니다. 없는 경로가 몰리면 서버 렌더링과 같은 부하가 걸리므로, 존재하지 않는 주소에 대한 처리를 분명히 해 두어야 합니다.",
      highlight: "miss",
    },
    {
      action: "바뀐 경로 직접 무효화",
      trace: [["ondemand", "cache"]],
      id: "ondemand",
      title: "바뀌면 직접 지목합니다",
      actor: "콘텐츠 변경 쪽",
      what: "시간을 기다리지 않고 경로나 태그를 무효화합니다. 다음 요청이 새로 그립니다.",
      data: "경로 또는 태그 이름.",
      codeLocation: "콘텐츠 저장 처리 안",
      failure:
        "무효화를 부를 권한이 노출되면 누구나 재생성을 유발할 수 있습니다. 또 여러 대로 운영하면 기본적으로 그 서버에만 적용되므로, 다른 서버는 계속 옛 것을 내줍니다.",
      highlight: "ondemand",
    },
  ],

  directory: {
    tree: [
      { path: "app", depth: 0, kind: "dir" },
      { path: "guides/[slug]", depth: 1, kind: "dir" },
      {
        path: "page.tsx",
        depth: 2,
        kind: "file",
        note: "유효 기간과 미리 만들 목록이 여기 있습니다.",
      },
      { path: "api/revalidate", depth: 1, kind: "dir" },
      {
        path: "route.ts",
        depth: 2,
        kind: "file",
        note: "직접 무효화 입구. 인증이 반드시 필요합니다.",
      },
      { path: "lib", depth: 0, kind: "dir" },
      {
        path: "cache-tags.ts",
        depth: 1,
        kind: "file",
        note: "태그 이름을 한곳에.",
      },
      {
        path: "popular-guides.ts",
        depth: 1,
        kind: "file",
        note: "무엇을 미리 만들지 정하는 기준.",
      },
    ],
    rationale: [
      {
        title: "태그 이름을 한 파일에 모은 이유",
        detail:
          "무효화는 이름이 맞아야 동작합니다. 'guides' 와 'guide' 는 전혀 다른 태그이고, 틀려도 오류가 나지 않습니다 — 그냥 아무것도 무효화되지 않습니다. 붙이는 쪽과 무효화하는 쪽이 같은 함수를 쓰게 하면 이 실수가 사라집니다.",
      },
      {
        title: "미리 만들 목록의 기준을 따로 둔 이유",
        detail:
          "'전부'에서 '일부'로 바꾸는 것이 이 방식의 핵심 이득인데, 그 기준이 코드 안에 묻혀 있으면 아무도 손대지 않습니다. 파일로 분리해 두면 '지금 몇 개를 미리 만들고 있는가'가 질문이 되고, 빌드 시간이 늘 때 가장 먼저 볼 자리가 생깁니다.",
      },
      {
        title: "무효화 입구를 별도 경로로 둔 이유",
        detail:
          "이 입구는 외부에서 호출됩니다 — CMS 의 웹훅이거나 관리 화면입니다. 경로가 분리되어 있으면 인증과 권한 검사를 그 자리에 집중할 수 있고, 인증 없이 열려 있는지 여부가 파일 하나만 보면 드러납니다.",
      },
    ],
    alternatives:
      "콘텐츠가 바뀌는 쪽에서 무효화를 부르는 대신, 유효 기간만 짧게 두고 시간에 맡기는 구성도 있습니다. 호출을 연결할 필요가 없어 단순하지만, 바뀌지 않아도 주기적으로 다시 만들게 되고 반영도 그 주기만큼 늦습니다. 반대로 시간 기반을 아예 끄고 무효화에만 의존하면 호출이 빠졌을 때 영영 옛 것이 남습니다. 실제로는 둘을 함께 쓰되 시간을 안전망으로 두는 구성이 많습니다.",
    caveat:
      "폴더 구조로는 이 방식의 가장 중요한 성질이 보이지 않습니다. 캐시가 어디에 있는지 — 한 서버의 디스크인지 여러 서버가 공유하는 저장소인지 — 가 동작을 크게 바꾸는데, 애플리케이션 코드 어디에도 드러나지 않습니다. Next.js 문서는 여러 인스턴스를 로드 밸런서 뒤에 두고 운영할 때 재검증 이벤트가 기본적으로 로컬이며, 한 인스턴스에서 무효화해도 다른 인스턴스는 계속 낡은 내용을 제공한다고 적습니다.",
  },

  code: {
    intro:
      "가이드 페이지에 이 방식을 적용합니다. 첫 번째 탭은 동작 원리를 라이브러리 없이 만들어, '낡음'과 '없음'을 다르게 다룬다는 것이 어떤 코드인지 보여 줍니다. 두 번째 탭은 프레임워크에서의 설정과, 직접 무효화를 연결하는 부분을 다룹니다.",
    howToRun:
      "첫 번째 탭은 Node 만 있으면 돌아갑니다. 같은 경로를 여러 번 연달아 요청해 보면 첫 번째만 기다리고, 유효 기간이 지난 뒤의 요청은 즉시 응답하면서 뒤에서 다시 만드는 것을 로그로 확인할 수 있습니다. 두 번째 탭은 Next.js 프로젝트에서 동작하며, 개발 모드에서는 캐시 동작이 다를 수 있어 빌드한 뒤 확인해야 합니다.",
    tracks: [
      {
        id: "plain",
        label: "원리를 직접 만들어 보기",
        stack: "Node 20+ · JavaScript · 외부 의존 없음",
        files: [
          {
            path: "lib/isrCache.js",
            lang: "javascript",
            highlightLines: [11, 12, 13, 14, 17, 22, 23, 24, 36],
            highlightNote:
              "'낡음'을 '없음'과 다르게 다루는 지점입니다. 이 몇 줄이 이 방식의 전부이고, 나머지는 운영상의 세부입니다.",
            code: `'use strict';

function createIsrCache({ revalidateMs }) {
  // 경로 → { html, generatedAt, regenerating }
  const entries = new Map();

  async function get(path, render) {
    const entry = entries.get(path);

    // 1) 아예 없으면 — 이때만 요청이 기다립니다.
    if (!entry) {
      const html = await render(path);
      entries.set(path, { html, generatedAt: Date.now() });
      return { html, from: 'miss' };
    }

    const stale = Date.now() - entry.generatedAt > revalidateMs;

    // 2) 낡았으면 — 기다리게 하지 "않고" 옛 것을 줍니다.
    //    동시에 뒤에서 새 버전을 만들기 시작합니다.
    //    "낡음"은 대기의 이유가 아니라는 것이 핵심입니다.
    if (stale && !entry.regenerating) {
      entry.regenerating = true;
      render(path)
        .then((html) => {
          entries.set(path, { html, generatedAt: Date.now() });
        })
        .catch(() => {
          // 실패하면 옛 것이 그대로 남습니다.
          // 조용히 넘어가므로 로그를 남겨야 합니다.
          entry.regenerating = false;
        });
    }

    // 3) 신선하든 낡았든, 있는 것을 즉시 돌려줍니다.
    return { html: entry.html, from: stale ? 'stale' : 'fresh' };
  }

  // 시간을 기다리지 않고 "지금 낡았다"고 표시합니다.
  function invalidate(predicate) {
    for (const [path, entry] of entries) {
      if (predicate(path)) entry.generatedAt = 0;
    }
  }

  return { get, invalidate };
}

module.exports = { createIsrCache };`,
            does:
              "경로별로 HTML 과 만들어진 시각을 들고, 낡았으면 옛 것을 주면서 뒤에서 새로 만듭니다.",
            connects:
              "그리는 함수를 인자로 받습니다. 그 함수가 무엇을 하는지는 모릅니다.",
            principle:
              "'낡음'과 '없음'을 구분합니다. 낡은 것은 버리지 않고 제공하면서 교체를 준비하므로, 사용자가 기다리는 경우가 '없음' 하나로 줄어듭니다.",
            production:
              "실제 구현에는 훨씬 많은 것이 있습니다 — 메모리가 아닌 디스크나 공유 저장소에 저장하기, 여러 서버 사이의 조율, 오래된 항목 정리, 동시에 들어온 같은 경로의 생성 요청 합치기. 또 재생성 실패를 조용히 넘기지 않고 알리는 처리가 반드시 필요합니다.",
          },
          {
            path: "server.js",
            lang: "javascript",
            highlightLines: [17, 23, 24, 25, 26, 30],
            highlightNote:
              "무효화 입구에 인증이 필요한 이유가 드러나는 부분입니다. 열려 있으면 누구나 재생성을 유발할 수 있습니다.",
            code: `import { createServer } from 'node:http';
import { createIsrCache } from './lib/isrCache.js';
import { renderGuide } from './lib/renderGuide.js';

const cache = createIsrCache({ revalidateMs: 60_000 });

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname.startsWith('/guides/')) {
    const { html, from } = await cache.get(url.pathname, renderGuide);
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.setHeader('x-cache', from); // 확인용
    return res.end(html);
  }

  if (url.pathname === '/api/revalidate' && req.method === 'POST') {
    // 이 입구가 인증 없이 열려 있으면
    // 누구나 재생성을 계속 유발할 수 있고,
    // 그러면 미리 만들어 두는 이점이 사라집니다.
    // 토큰 비교는 길이가 같을 때 시간이 일정한 방식으로
    // 해야 하지만, 여기서는 단순화했습니다.
    const token = process.env.REVALIDATE_TOKEN;
    if (!token || req.headers['x-revalidate-token'] !== token) {
      res.statusCode = 401;
      return res.end('unauthorized');
    }

    const target = url.searchParams.get('path');
    cache.invalidate((p) => p === target);
    return res.end('ok');
  }

  res.statusCode = 404;
  res.end('not found');
}).listen(3000);`,
            does:
              "가이드 요청을 캐시로 처리하고, 인증된 요청에 한해 특정 경로를 무효화합니다.",
            connects:
              "캐시와 그리기 함수를 씁니다. 콘텐츠가 바뀌는 쪽이 무효화 입구를 부릅니다.",
            principle:
              "무효화는 콘텐츠가 바뀌는 쪽에서 밀어 넣습니다. 그래야 시간을 기다리지 않고 반영됩니다.",
            production:
              "토큰 비교는 실제로는 타이밍 공격에 안전한 방식이어야 합니다. 또 x-cache 헤더는 확인용이며 운영에서는 내보내지 않는 편이 낫습니다. 캐시가 이 프로세스 메모리에 있으므로 서버를 재시작하면 전부 사라지고, 여러 대로 늘리면 각자 다른 캐시를 갖게 됩니다.",
          },
        ],
      },
      {
        id: "next",
        label: "프레임워크에서",
        stack: "Next.js 16 App Router · React 19 · TypeScript",
        files: [
          {
            path: "app/guides/[slug]/page.tsx",
            lang: "tsx",
            highlightLines: [9, 11, 17, 18],
            highlightNote:
              "유효 기간을 정하는 한 줄과, 미리 만들 목록을 '전부'에서 '일부'로 줄이는 부분입니다. 두 번째를 빠뜨리면 빌드 시간 문제가 그대로 남습니다.",
            code: `import { getGuide, getPopularSlugs } from "@/lib/guides";
import { notFound } from "next/navigation";

// 60초가 지난 뒤의 첫 요청은 "낡은" 페이지를 받고,
// 그와 동시에 뒤에서 새 버전이 만들어집니다.
// 그 사람은 옛 내용을 보지만 기다리지는 않습니다.
// 이 동작을 모르면 "고쳤는데 왜 그대로지"가 되고,
// 한 번 더 새로고침하면 바뀌어서 더 혼란스럽습니다.
export const revalidate = 60;

export async function generateStaticParams() {
  // 4,000개 전부가 아니라 자주 보는 200개만 미리 만듭니다.
  // 나머지는 처음 요청될 때 만들어지고,
  // 그 뒤로는 캐시에서 나갑니다.
  // 이 한 줄을 "전부"로 두면 빌드 시간 문제가
  // 그대로 남으므로, 이 방식을 들이는 의미가 절반 사라집니다.
  const slugs = await getPopularSlugs(200);
  return slugs.map((slug) => ({ slug }));
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) notFound();

  return (
    <main>
      <h1>{guide.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: guide.html }} />
    </main>
  );
}`,
            does:
              "유효 기간을 60초로 두고, 자주 보는 200개만 빌드 시점에 미리 만듭니다.",
            connects:
              "콘텐츠 조회 함수를 부릅니다. 캐시 동작은 프레임워크가 맡습니다.",
            principle:
              "빌드 시간을 페이지 수에서 떼어 냅니다. 미리 만드는 것은 '자주 보는 것'이지 '전부'가 아닙니다.",
            production:
              "목록에 없는 주소에 대한 동작은 설정에 따라 다르므로 명시적으로 정해야 합니다. 또 존재하지 않는 slug 가 대량으로 요청되면 그때마다 그리려 하므로, 유효한 slug 인지 먼저 값싸게 확인하는 처리가 필요합니다.",
          },
          {
            path: "app/api/revalidate/route.ts",
            lang: "typescript",
            highlightLines: [17, 18, 20],
            highlightNote:
              "태그나 경로를 무효화하면 다음 요청에서 해당 데이터를 다시 가져옵니다.",
            code: `import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { guideTags } from "@/lib/cache-tags";

export async function POST(request: Request) {
  const token = request.headers.get("x-revalidate-token");
  if (!token || token !== process.env.REVALIDATE_TOKEN) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { slug, scope } = await request.json();

  // 경로 하나만 지목하거나, 태그로 여러 개를 한 번에.
  // 태그를 쓰면 "이 태그가 붙은 것 전부"가 되므로
  // 공통 머리말처럼 모든 가이드에 걸친 변경도
  // 한 번에 처리됩니다 — 경로 4,000개를 나열할 필요가 없습니다.
  if (scope === "all") {
    revalidateTag(guideTags.all, { expire: 0 });
  } else {
    revalidatePath(\`/guides/\${slug}\`);
  }

  return NextResponse.json({ revalidated: true });
}`,
            does:
              "인증된 요청을 받아 특정 경로나 태그를 무효화합니다. 다음 요청이 새로 그립니다.",
            connects:
              "태그 이름을 공용 모듈에서 가져옵니다. 콘텐츠 관리 쪽이 이 경로를 부릅니다.",
            principle:
              "무효화 대상이 '페이지'가 아니라 '이름'입니다. 그 이름을 쓰는 페이지가 몇 개든 호출하는 쪽은 알 필요가 없습니다.",
            production:
              "토큰 비교는 타이밍 공격에 안전한 방식이어야 합니다. 더 중요하게, Next.js 문서는 여러 인스턴스를 운영할 때 재검증 이벤트가 기본적으로 로컬이며 한 인스턴스에서 무효화해도 다른 인스턴스는 계속 낡은 내용을 제공한다고 적습니다. 여러 대로 늘릴 계획이라면 공유 저장소를 쓰는 캐시 핸들러가 필요합니다.",
          },
        ],
      },
    ],
    omitted: [
      "여러 인스턴스 사이의 무효화 전파",
      "동시에 들어온 같은 경로의 생성 요청 합치기",
      "재생성 실패에 대한 알림과 재시도",
      "CDN 캐시와의 조합 — 두 층의 유효 기간 맞추기",
      "존재하지 않는 주소가 대량 요청될 때의 방어",
    ],
  },

  changes: [
    {
      id: "typo",
      label: "오타 수정",
      trigger: "가이드의 오타 하나를 고칩니다.",
      before:
        "가이드 본문은 배포와 별도로 갱신할 수 있습니다. 지금은 오타를 수정해도 캐시가 만료될 때까지 이전 내용이 보입니다.",
      impactPoint:
        "저장이 끝나면 해당 경로를 무효화합니다. 다음 요청에서 그 페이지를 다시 생성합니다.",
      touched: [
        { path: "content/guides/webhook.md", why: "내용을 고칩니다." },
        {
          path: "콘텐츠 저장 처리",
          why: "저장되면 무효화 입구를 부르게 연결합니다.",
        },
      ],
      untouched: [
        { path: "app/guides/[slug]/page.tsx", why: "그리는 코드는 그대로입니다." },
        { path: "나머지 3,999개 페이지", why: "건드리지 않습니다." },
      ],
      caveat:
        "빌드 산출물에만 원문이 있다면 캐시를 비워도 새 내용을 읽을 수 없습니다. 실행 중인 서버에서 수정된 원문을 읽을 수 있고 무효화 요청도 성공했는지 확인합니다.",
      condition:
        "콘텐츠가 바뀌는 지점에서 무효화를 부를 수 있을 때 성립합니다. 외부 CMS 라면 웹훅이 필요합니다.",
      versus:
        "전체 빌드 방식이었다면 25분과 다른 배포의 대기까지 치렀을 것입니다.",
    },
    {
      id: "scale-out",
      label: "서버 증설",
      trigger: "트래픽이 늘어 서버를 세 대로 늘립니다.",
      before:
        "한 대였으므로 캐시도 하나였고, 무효화하면 즉시 전체에 적용됐습니다.",
      impactPoint:
        "인스턴스마다 캐시를 따로 두면 무효화가 한 대에만 적용됩니다. 서버 간 캐시와 무효화 정보를 공유합니다.",
      touched: [
        {
          path: "캐시 핸들러 설정",
          why: "공유 저장소를 쓰도록 바꿉니다.",
        },
        { path: "인프라", why: "공유 저장소를 준비합니다." },
      ],
      untouched: [
        { path: "app/guides/[slug]/page.tsx", why: "애플리케이션 코드는 그대로입니다." },
        { path: "app/api/revalidate/route.ts", why: "호출하는 쪽도 같습니다." },
      ],
      caveat:
        "Next.js 문서는 로드 밸런서 뒤에 여러 인스턴스를 둘 때 재검증 이벤트가 기본적으로 로컬이며, 한 인스턴스에서 무효화해도 다른 인스턴스는 그 무효화를 알기 전까지 낡은 내용을 계속 제공한다고 적습니다. 이 문제는 애플리케이션 코드 어디에도 드러나지 않고, 한 대로 운영할 때는 전혀 보이지 않습니다 — 서버를 늘린 다음에야 '어떤 때는 되고 어떤 때는 안 된다'로 나타납니다.",
      condition:
        "캐시를 공유하거나 무효화를 전파할 수단이 있을 때 해결됩니다. 문서는 그 용도의 훅으로 updateTags 와 refreshTags 를 설명합니다.",
      versus:
        "순수한 정적 렌더링이었다면 이 문제 자체가 없습니다. 모든 서버가 같은 파일을 들고 있기 때문입니다.",
    },
    {
      id: "too-stale",
      label: "오래된 재고",
      trigger: "재고 수량을 보여 주는 페이지에 같은 방식을 적용했더니 문제가 생깁니다.",
      before:
        "가이드와 같은 설정을 썼습니다. 60초 동안 옛 재고가 보이고, 심지어 낡은 뒤 첫 방문자는 더 옛 값을 봅니다.",
      impactPoint:
        "상품 설명은 캐시하되 재고 수량은 별도로 조회합니다. 주문 확정 시에는 서버에서 재고를 다시 검증합니다.",
      touched: [
        {
          path: "app/products/[id]/page.tsx",
          why: "재고 영역만 요청 시점에 그리도록 분리합니다.",
        },
      ],
      untouched: [
        { path: "app/guides/[slug]/page.tsx", why: "가이드는 그대로 둡니다." },
      ],
      caveat:
        "이 방식은 '잠시 낡아도 괜찮은 내용'에만 맞습니다. 재고·가격·잔액처럼 틀리면 실제 손해가 생기는 값에 쓰면, 사용자가 본 숫자와 주문 결과가 달라지는 상황을 만듭니다. 유효 기간을 짧게 줄이는 것으로는 해결되지 않습니다 — 0초가 아닌 이상 어긋나는 구간은 남습니다.",
      condition:
        "내용이 잠시 낡아도 되는 경우에만 쓸 수 있습니다. 이것이 이 방식을 고를 때 가장 먼저 확인할 조건입니다.",
      versus:
        "요청마다 그렸다면 항상 최신이지만 매번 비용을 치릅니다. 값의 성격에 따라 답이 갈립니다.",
    },
  ],

  pros: [
    {
      claim: "빌드 시간이 페이지 수에서 풀려납니다",
      because:
        "전부 미리 만들 필요가 없습니다. 자주 보는 것만 만들고 나머지는 처음 요청될 때 만들어집니다.",
      unless:
        "미리 만들 목록을 '전부'로 둔 채 이 방식만 켜면 빌드 시간 문제는 그대로입니다.",
    },
    {
      claim: "내용 변경이 빌드 없이 반영됩니다",
      because:
        "무효화만 하면 다음 요청이 새로 그립니다. Next.js 문서도 사이트 전체를 다시 빌드하지 않고 정적 콘텐츠를 갱신할 수 있다는 점을 첫 번째 이점으로 듭니다.",
      unless:
        "무효화 호출이 연결되지 않으면 유효 기간이 지날 때까지 기다리게 됩니다.",
    },
    {
      claim: "대부분의 요청이 기다리지 않습니다",
      because:
        "신선하든 낡았든 저장된 것을 즉시 내줍니다. 기다리는 경우는 캐시에 아예 없을 때뿐입니다.",
      unless:
        "캐시가 비어 있는 직후 — 배포 직후나 서버 재시작 직후 — 에는 많은 요청이 기다립니다.",
    },
    {
      claim: "유효 기간을 내용별로 다르게 줄 수 있습니다",
      because:
        "자주 바뀌는 것은 짧게, 거의 안 바뀌는 것은 길게 둘 수 있습니다. 페이지 단위의 판단입니다.",
      unless:
        "기준 없이 정하면 숫자가 의미 없어집니다. '얼마나 낡아도 되는가'를 내용마다 실제로 물어야 합니다.",
    },
  ],

  cons: [
    {
      claim: "낡은 내용이 보이는 구간이 반드시 있습니다",
      because:
        "낡았다고 기다리게 하지 않는 것이 이 방식의 핵심이므로, 교체되기 전까지는 옛 것이 나갑니다.",
      unless:
        "잠시 낡아도 되는 내용이라면 문제가 아닙니다. 재고나 가격처럼 틀리면 손해가 생기는 값에는 쓸 수 없습니다.",
    },
    {
      claim: "요청 시점에 코드가 돌아야 합니다",
      because:
        "캐시를 조회하고, 낡았는지 판단하고, 필요하면 다시 그려야 합니다. 파일만 올려 두는 배포가 아니게 됩니다.",
      unless:
        "플랫폼이 그 런타임을 제공하면 체감 비용은 작습니다. 다만 '정적 파일만 올리면 끝'이라는 성질은 사라집니다.",
    },
    {
      claim: "여러 대로 늘리면 무효화가 어긋납니다",
      because:
        "Next.js 문서는 재검증 이벤트가 기본적으로 로컬이며 한 인스턴스의 무효화가 다른 인스턴스에 전달되지 않는다고 적습니다.",
      unless:
        "공유 저장소를 쓰는 캐시 핸들러를 두면 해결됩니다. 다만 그만큼 운영할 것이 늘어납니다.",
    },
    {
      claim: "동작이 눈에 보이지 않아 디버깅이 어렵습니다",
      because:
        "'고쳤는데 그대로'와 '한 번 더 새로고침하면 바뀜'이 정상 동작입니다. 모르는 사람에게는 버그로 보입니다.",
      unless:
        "응답 헤더로 캐시 상태를 확인할 수 있게 해 두면 낫습니다. 그래도 팀이 동작을 알고 있어야 합니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "페이지가 많고 전체 빌드가 부담스러울 때",
        why:
          "미리 만드는 범위를 줄여 빌드 시간을 페이지 수에서 떼어 낼 수 있습니다.",
      },
      {
        case: "내용이 가끔 바뀌고, 잠시 낡아도 괜찮을 때",
        why:
          "이 방식이 전제하는 조건 그대로입니다. 문서·블로그·카탈로그가 전형적입니다.",
      },
      {
        case: "전체 중 일부만 실제로 방문될 때",
        why:
          "방문되는 것만 만들어지므로, 만들지 않아도 되는 것을 만들지 않게 됩니다.",
      },
    ],
    overkillWhen: [
      {
        case: "값이 틀리면 실제 손해가 생길 때",
        why:
          "재고·가격·잔액은 잠시라도 낡으면 안 됩니다. 유효 기간을 줄여도 어긋나는 구간은 남습니다.",
      },
      {
        case: "방문자마다 다른 내용일 때",
        why:
          "캐시를 공유할 수 없으므로 이 방식의 전제가 성립하지 않습니다.",
      },
      {
        case: "페이지가 적고 빌드가 빠를 때",
        why:
          "전부 미리 만들어도 문제가 없습니다. 런타임과 캐시 운영만 늘어납니다.",
      },
    ],
    teamNeeds:
      "'낡은 것을 먼저 보여 준다'가 정상 동작이라는 것을 팀이 알아야 합니다. 모르면 고친 사람이 확인하러 들어갔다가 옛 내용을 보고 버그로 보고하고, 한 번 더 새로고침하면 바뀌어서 더 혼란스러워집니다. 또 서버를 여러 대로 늘릴 때 무효화가 어긋난다는 점은 한 대로 운영하는 동안 전혀 드러나지 않으므로, 늘리기 전에 캐시를 어디에 둘지 정해 두어야 합니다. 마지막으로, 이 방식을 켜면서 미리 만들 목록을 줄이지 않으면 이득의 절반을 놓칩니다.",
    smallProjectCost:
      "페이지가 몇십 개이고 빌드가 1분이면 쓸 이유가 없습니다. 전부 미리 만들고 바뀌면 다시 배포하는 편이 단순하고, 낡은 내용이 보이는 구간도 없습니다. 빌드 시간이 배포를 망설이게 할 만큼 길어졌을 때 꺼내는 수단입니다.",
  },

  misconceptions: [
    {
      claim: "유효 기간이 지나면 그 시점에 페이지가 다시 만들어진다.",
      verdict: "아니요",
      explanation:
        "시간이 지난다고 저절로 만들어지지 않습니다. 유효 기간이 지난 뒤 '요청이 들어왔을 때' 비로소 다시 만들기가 시작되고, 그 요청은 낡은 페이지를 받습니다. Next.js 문서는 이것을 stale-while-revalidate 패턴으로 설명하며, 캐시된 내용이 즉시 제공되고 나이가 유효 기간을 넘으면 백그라운드 재생성이 촉발되며 새 내용이 준비될 때까지 낡은 내용이 계속 제공된다고 적습니다. 아무도 방문하지 않는 페이지는 영영 다시 만들어지지 않습니다.",
    },
    {
      claim: "무효화하면 페이지가 즉시 새로 만들어진다.",
      verdict: "아니요",
      explanation:
        "무효화는 '낡았다'고 표시하는 일입니다. Next.js 문서는 온디맨드 재검증이 캐시된 내용을 명시적으로 무효화하며 그 내용에 대한 다음 요청이 새로운 렌더를 촉발한다고 적습니다. 표시한 직후에 확인하러 들어가면 그 사람이 바로 그 '다음 요청'이 되어 새 내용을 보게 되지만, 아무도 들어오지 않으면 아무 일도 일어나지 않습니다.",
    },
    {
      claim: "이 방식을 켜면 빌드 시간이 알아서 줄어든다.",
      verdict: "아니요",
      explanation:
        "유효 기간을 설정하는 것과 미리 만들 목록을 줄이는 것은 별개입니다. 목록이 여전히 4,000개면 빌드는 여전히 4,000개를 만들고, 25분도 그대로입니다. 빌드 시간이 줄어드는 것은 '전부' 대신 '자주 보는 것만' 미리 만들기로 할 때이며, 이것은 명시적으로 고쳐야 하는 부분입니다. 가장 흔한 누락입니다.",
    },
    {
      claim: "정적 렌더링과 똑같이 배포하면 된다.",
      verdict: "아니요",
      explanation:
        "정적 렌더링은 파일만 올리면 끝이지만, 이 방식은 요청 시점에 코드가 돌아야 합니다 — 캐시를 조회하고, 낡았는지 판단하고, 다시 그려 저장합니다. 서버나 그에 준하는 런타임이 필요해지고, 그 캐시가 어디에 있는지가 동작을 좌우하게 됩니다. '정적 렌더링의 확장'이라는 표현이 배포 방식까지 같다는 뜻은 아닙니다.",
    },
    {
      claim: "서버를 여러 대로 늘려도 동작은 같다.",
      verdict: "아니요",
      explanation:
        "Next.js 문서는 로드 밸런서 뒤에 여러 인스턴스를 둘 때 재검증 이벤트가 기본적으로 로컬이라고 적습니다. 인스턴스 A 에서 무효화해도 A 의 캐시만 비워지고, 다른 인스턴스는 그 무효화를 알기 전까지 낡은 내용을 계속 제공합니다. 그래서 '어떤 때는 새 내용이 보이고 어떤 때는 옛 내용이 보이는' 현상이 생기는데, 한 대로 운영하는 동안에는 전혀 드러나지 않습니다.",
    },
  ],

  related: [
    {
      slug: "static-rendering",
      relation: "바탕. 미리 만들어 두는 구조 위에 다시 만들기를 얹은 형태입니다.",
    },
    {
      slug: "ssr",
      relation:
        "대비. 요청마다 그리는 대신 결과를 재사용하고, 그 대가로 낡은 구간을 받아들입니다.",
    },
    {
      slug: "offline-first",
      relation:
        "서버에서 페이지를 재생성한 후에도 기기에 저장된 사본은 별도로 갱신해야 합니다.",
    },
    {
      slug: "server-state",
      relation:
        "같은 생각의 브라우저 쪽 판본. 낡음 판단과 키 기반 무효화가 대응됩니다.",
    },
    {
      slug: "streaming-ssr",
      relation:
        "조합. 미리 만든 부분은 캐시에서, 요청마다 달라지는 부분은 흘려보내는 구성이 가능합니다.",
    },
  ],

  takeaways: [
    "'낡음'과 '없음'을 구분합니다. 낡은 페이지는 그대로 내주면서 뒤에서 새로 만들고, 완성되면 교체합니다.",
    "시간이 지난다고 저절로 다시 만들어지지 않습니다. 유효 기간이 지난 뒤 요청이 들어와야 시작되고, 그 요청은 낡은 것을 받습니다.",
    "무효화는 '지금 낡았다'고 표시하는 일입니다. 다시 그리는 것은 다음 요청입니다.",
    "이 방식을 켜는 것과 미리 만들 목록을 줄이는 것은 별개입니다. 후자를 하지 않으면 빌드 시간은 그대로입니다.",
    "서버를 여러 대로 늘리면 무효화가 기본적으로 그 서버에만 적용됩니다. 한 대로 운영할 때는 전혀 드러나지 않는 문제입니다.",
  ],

  quiz: [
    {
      question:
        "유효 기간을 60초로 둔 페이지의 내용을 고쳤습니다. 61초 뒤에 열어 보니 여전히 옛 내용이고, 새로고침하니 새 내용이 나옵니다. 무슨 일이 일어났을까요?",
      options: [
        "설정이 잘못되었습니다",
        "정상 동작입니다 — 유효 기간이 지난 뒤 첫 요청은 낡은 페이지를 받고, 그와 동시에 뒤에서 새 버전이 만들어져 그다음 요청부터 새 것이 나갑니다",
        "CDN 캐시가 따로 남아 있습니다",
        "빌드를 다시 돌려야 합니다",
      ],
      answerIndex: 1,
      explanation:
        "Next.js 문서는 시간 기반 재검증을 stale-while-revalidate 패턴으로 설명하며, 캐시된 내용이 즉시 제공되고 나이가 유효 기간을 넘으면 백그라운드 재생성이 촉발되며 새 내용이 준비될 때까지 낡은 내용이 계속 제공된다고 적습니다. 낡음은 대기의 이유가 아니라는 것이 이 방식의 핵심이고, 그래서 '한 번 더 새로고침하면 바뀌는' 현상이 정상입니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "증분 정적 재생성을 켰는데 빌드 시간이 25분 그대로입니다. 가장 가능성이 높은 원인은 무엇일까요?",
      options: [
        "유효 기간을 너무 길게 설정했습니다",
        "미리 만들 경로 목록이 여전히 전체 4,000개여서, 빌드가 전부 만들고 있습니다",
        "무효화 입구를 만들지 않았습니다",
        "캐시 저장소를 설정하지 않았습니다",
      ],
      answerIndex: 1,
      explanation:
        "유효 기간을 설정하는 것과 미리 만들 범위를 줄이는 것은 별개입니다. 목록이 전체를 그대로 돌려주면 빌드는 전부 만들고, 빌드 시간은 줄지 않습니다. 빌드 시간이 페이지 수에서 풀려나는 것은 '자주 보는 것만' 미리 만들기로 명시적으로 바꿀 때입니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "서버를 세 대로 늘린 뒤, 내용을 고치고 무효화했는데 어떤 때는 새 내용이 어떤 때는 옛 내용이 보입니다. 원인은 무엇일까요?",
      options: [
        "브라우저 캐시 때문입니다",
        "Next.js 문서가 적은 대로 재검증 이벤트가 기본적으로 로컬이어서, 무효화를 받은 인스턴스만 비워지고 나머지는 낡은 내용을 계속 제공합니다",
        "유효 기간이 서버마다 다르게 설정되었습니다",
        "빌드 결과물이 서버마다 다릅니다",
      ],
      answerIndex: 1,
      explanation:
        "문서는 여러 인스턴스를 로드 밸런서 뒤에 둘 때 재검증 이벤트가 기본적으로 로컬이며, 인스턴스 A 에서 revalidateTag 를 불러도 그 인스턴스의 캐시만 무효화되고 다른 인스턴스는 그 무효화를 알기 전까지 낡은 내용을 계속 제공한다고 적습니다. 해결하려면 공유 저장소를 쓰는 캐시 핸들러가 필요하며, 문서는 그 용도의 훅으로 updateTags 와 refreshTags 를 설명합니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "How to implement Incremental Static Regeneration (ISR)",
      author: "Next.js 공식 문서 (프로젝트에 설치된 next 패키지의 문서)",
      url: "https://nextjs.org/docs/app/guides/incremental-static-regeneration",
      helpsWith: "Next.js에서 정적 페이지의 재검증 주기를 정하고 필요할 때 무효화하는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "How revalidation works in Next.js",
      author: "Next.js 공식 문서 (프로젝트에 설치된 next 패키지의 문서)",
      url: "https://nextjs.org/docs/app/guides/how-revalidation-works",
      helpsWith: "Next.js가 캐시를 다시 검증하고 새 결과를 반영하는 시점을 다룹니다.",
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
  ],
};
