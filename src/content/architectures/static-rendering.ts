import type { Architecture } from "../types";

export const staticRendering: Architecture = {
  slug: "static-rendering",
  title: "정적 렌더링",
  englishTitle: "Static Rendering · Prerendering",
  domain: "frontend",
  category: "rendering",
  difficulty: "intro",
  concern: "deployment",
  readingMinutes: 16,

  oneLiner:
    "요청이 오기 전에 미리 HTML 을 만들어 두고, 요청이 오면 그 파일을 그대로 내주는 방식입니다.",
  solves:
    "모든 방문자에게 같은 내용을 보여 주면서도 요청마다 서버가 다시 그리느라, 비용이 방문량에 비례해 늘고 응답 속도가 서버 상태에 좌우되는 상황을 해결합니다.",
  coreIdea:
    "그리는 시점을 요청 때가 아니라 빌드 때로 옮깁니다. 요청 시점에는 계산할 것이 없으므로 파일을 읽어 보내기만 하면 되고, 그 일은 어느 CDN 이나 파일 서버도 할 수 있습니다.",
  classificationNote:
    "서버 렌더링과 만드는 코드는 거의 같고 '언제 만드는가'만 다릅니다. 그 차이가 운영 방식 전체를 바꾸기 때문에 별개로 다룹니다 — 요청 시점에 서버가 필요 없어집니다.",
  combinesWith: [
    {
      slug: "incremental-regeneration",
      note: "확장. 전부 다시 빌드하지 않고 일부만 다시 만들 수 있게 해 줍니다.",
    },
    {
      slug: "islands",
      note: "조합. 정적 HTML 위에 필요한 부분에만 동작을 얹는 구성이 잘 맞습니다.",
    },
    {
      slug: "server-state",
      note: "보완. 미리 만들 수 없는 부분만 화면이 뜬 뒤 따로 가져옵니다.",
    },
  ],

  why: {
    scenario:
      "주문 관리 서비스의 도움말과 연동 가이드 페이지가 80여 개입니다. 내용은 모든 방문자에게 똑같고 일주일에 한두 번 고칩니다. 그런데 요청마다 서버가 마크다운을 읽어 HTML 로 바꿔 내주고 있어서, 검색 유입이 몰리면 응답이 느려지고 서버를 늘려야 합니다. 그리고 그 느려짐은 '같은 결과를 80번 다시 만든' 결과입니다.",
    badCode: {
      lang: "javascript",
      caption:
        "요청마다 같은 일을 반복합니다. 입력이 같으면 결과도 같은데, 그 사실을 아무도 쓰지 않습니다.",
      code: `app.get('/guides/:slug', async (req, res) => {
  // 요청이 올 때마다
  const raw = await fs.readFile(\`content/\${req.params.slug}.md\`, 'utf8');

  // 같은 파일을 읽고
  const { meta, body } = parseFrontmatter(raw);

  // 같은 변환을 하고
  const html = markdownToHtml(body);

  // 같은 결과를 만들어 보냅니다.
  res.send(layout({ title: meta.title, html }));
});

// 어제 1,000명이 같은 페이지를 봤다면
// 이 함수가 1,000번 돌았고,
// 1,000번 모두 똑같은 문자열을 만들었습니다.
//
// 내용이 바뀌는 것은 일주일에 한두 번입니다.`,
    },
    painPoints: [
      {
        title: "같은 결과를 반복해서 만듭니다",
        detail:
          "입력이 바뀌지 않았는데 요청 수만큼 변환이 일어납니다. 마크다운 변환이나 문법 강조처럼 무거운 작업일수록 낭비가 커집니다.",
      },
      {
        title: "비용이 방문량에 비례합니다",
        detail:
          "검색에서 유입이 늘면 서버를 늘려야 합니다. 내용은 그대로인데 트래픽만으로 운영 비용이 올라갑니다.",
      },
      {
        title: "응답 속도가 서버 상태에 좌우됩니다",
        detail:
          "서버가 바쁘면 느려지고, 지역이 멀면 왕복이 길어집니다. 내용이 고정되어 있어도 사용자 경험은 그때그때 다릅니다.",
      },
      {
        title: "내용 오류를 배포 뒤에야 발견합니다",
        detail:
          "요청 시점에 변환하므로, 깨진 마크다운이나 없는 이미지 링크가 실제 방문자에게 처음 드러납니다. 미리 만들어 보면 그 자리에서 알 수 있습니다.",
      },
    ],
    resolution:
      "web.dev 는 정적 렌더링이 빌드 시점에 일어난다고 설명하며, 프리렌더링을 클라이언트 측 애플리케이션을 빌드 시점에 실행해 초기 상태를 정적 HTML 로 붙잡는 것이라고 정의합니다. 입력이 같으면 결과도 같다는 사실을 한 번만 쓰고, 그 결과를 파일로 남깁니다. 요청 시점에는 계산이 없으므로 응답이 일정하고, 파일을 내주는 일은 어느 CDN 이나 파일 서버도 할 수 있습니다.",
  },

  components: [
    {
      name: "경로 목록 (Route manifest)",
      role:
        "무엇을 미리 만들지 정하는 목록입니다. 빌드 시점에 알 수 있어야 합니다.",
      notResponsibleFor: [
        "목록에 없는 주소를 처리하는 일",
      ],
      connects:
        "콘텐츠 파일이나 데이터 원본을 읽어 경로들을 만들어 냅니다. 빌드가 이 목록을 돌며 그립니다.",
      inOms:
        "content/guides/*.md 를 훑어 80개의 경로를 만듭니다.",
    },
    {
      name: "빌드 시점 렌더러",
      role:
        "목록의 각 경로마다 화면을 그려 HTML 파일로 저장합니다. 서버 렌더링과 같은 코드를 씁니다.",
      notResponsibleFor: [
        "요청별로 달라지는 것 — 쿠키도 사용자도 모릅니다",
      ],
      connects:
        "컴포넌트와 데이터 원본을 읽어 파일을 만듭니다.",
      inOms:
        "guides/webhook.html, guides/csv-upload.html … 80개를 만들어 둡니다.",
    },
    {
      name: "정적 파일 (Static output)",
      role:
        "빌드 결과물입니다. HTML 과 자산 파일들이고, 그 자체로 완결되어 있습니다.",
      notResponsibleFor: [
        "자기를 갱신하는 일 — 다시 빌드해야 바뀝니다",
      ],
      connects:
        "CDN 이나 파일 서버가 그대로 내줍니다.",
      inOms:
        "out/ 폴더 하나를 업로드하면 배포가 끝납니다.",
    },
    {
      name: "요청 시점의 빈자리",
      role:
        "미리 만들 수 없는 부분 — 로그인 상태, 장바구니 수, 개인화 — 입니다. 정적 HTML 에는 들어가지 않습니다.",
      notResponsibleFor: [],
      connects:
        "화면이 뜬 뒤 브라우저가 따로 가져오거나, 다른 렌더링 방식으로 넘깁니다.",
      inOms:
        "가이드 페이지 상단의 '내 계정' 영역만 브라우저에서 채웁니다.",
    },
    {
      name: "다시 빌드하는 절차",
      role:
        "내용이 바뀌면 다시 만들어 올리는 과정입니다. 이 방식의 유일한 갱신 수단입니다.",
      notResponsibleFor: [],
      connects:
        "콘텐츠 변경이 빌드를 촉발하도록 연결합니다.",
      inOms:
        "가이드 문서를 고쳐 올리면 빌드가 돌고 새 파일이 배포됩니다.",
    },
  ],

  diagram: {
    runtimeHeading: "배포 전에 HTML을 만들고 방문 때는 파일을 그대로 보냅니다.",
    dependencyHeading: "빌드할 때만 원본 콘텐츠와 경로 목록이 필요합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "book",
        id: "content",
        label: "콘텐츠 원본",
        sublabel: "마크다운 · CMS · DB",
        kind: "store",
        col: 0,
        row: 0,
        detail:
          "빌드 시점에 읽을 수 있어야 합니다. 요청 시점에만 알 수 있는 값은 여기 들어올 수 없습니다.",
      },
      {
        icon: "list",
        id: "manifest",
        label: "경로 목록",
        sublabel: "무엇을 만들지",
        kind: "inbound",
        col: 1,
        row: 0,
        detail:
          "빌드 시점에 전체 주소를 알아야 합니다. 이 제약이 이 방식의 경계를 정합니다.",
      },
      {
        icon: "worker",
        id: "build",
        label: "빌드 시점 렌더러",
        shortLabel: "빌드 렌더링",
        sublabel: "경로마다 HTML 생성",
        kind: "core",
        col: 2,
        row: 0,
        colSpan: 2,
        detail:
          "서버 렌더링과 같은 코드가 돕니다. 다른 것은 '언제' 도는가뿐입니다.",
      },
      {
        icon: "file",
        id: "files",
        label: "정적 파일",
        sublabel: "HTML + 자산",
        kind: "domain",
        col: 0,
        row: 1,
        colSpan: 2,
        detail:
          "그 자체로 완결된 결과물입니다. Next.js 문서는 빌드 시점 프리렌더링의 출력이 런타임 인프라 없이 어떤 CDN 이나 파일 서버에서도 제공될 수 있는 정적 파일이라고 설명합니다.",
      },
      {
        icon: "cloud",
        id: "cdn",
        label: "CDN · 파일 서버",
        shortLabel: "CDN",
        sublabel: "읽어서 보내기만",
        kind: "outbound",
        col: 2,
        row: 1,
        colSpan: 2,
        detail:
          "요청 시점에 계산이 없습니다. 응답 시간이 일정하고, 사용자와 가까운 곳에 복사해 두기도 쉽습니다.",
      },
      {
        icon: "user",
        id: "visitor",
        label: "방문자",
        sublabel: "즉시 내용",
        kind: "external",
        col: 0,
        row: 2,
        colSpan: 2,
        detail:
          "받자마자 내용이 보입니다. 서버 렌더링과 같지만, 서버가 그리는 시간이 빠져 있습니다.",
      },
      {
        icon: "focus",
        id: "gap",
        label: "미리 만들 수 없는 부분",
        shortLabel: "개인화 영역",
        sublabel: "로그인 상태 · 개인화",
        kind: "store",
        col: 2,
        row: 2,
        colSpan: 2,
        detail:
          "화면이 뜬 뒤 브라우저가 따로 가져오거나, 그 부분만 다른 방식으로 넘깁니다. 모든 방문자에게 같은 HTML 이라는 전제의 뒷면입니다.",
      },
      {
        icon: "sync",
        id: "rebuild",
        label: "내용이 바뀌면",
        shortLabel: "콘텐츠 변경",
        sublabel: "전체를 다시 빌드하고 다시 배포",
        kind: "external",
        col: 0,
        row: 3,
        colSpan: 4,
        detail:
          "Next.js 문서는 빌드 시점 프리렌더링에서 모든 내용 변경이 다시 빌드하고 다시 배포할 것을 요구한다고 적습니다. 페이지가 많아지면 이 시간이 그대로 비용이 됩니다.",
      },
    ],
    runtimeEdges: [
      { from: "content", to: "manifest", kind: "data", label: "훑어서" },
      { from: "manifest", to: "build", kind: "runtime", label: "경로마다" },
      { from: "build", to: "files", kind: "data", label: "HTML 저장" },
      { from: "files", to: "cdn", kind: "data", label: "업로드" },
      { from: "cdn", to: "visitor", kind: "runtime", label: "파일 그대로" },
      { from: "visitor", to: "gap", kind: "async", label: "뜬 뒤에 따로" },
      { from: "content", to: "rebuild", kind: "async", label: "변경" },
      { from: "rebuild", to: "build", kind: "runtime", label: "전체 다시" },
    ],
    dependencyEdges: [
      { from: "build", to: "content", kind: "dependency" },
      { from: "build", to: "manifest", kind: "dependency" },
    ],
    runtimeNote:
      "윗줄 전체가 배포 전에 한 번 일어나고, 아랫줄은 요청마다 일어납니다. 요청 쪽에 계산이 전혀 없다는 점이 이 방식의 전부입니다 — 그래서 응답 시간이 일정하고, 방문자가 늘어도 비용이 거의 늘지 않습니다. 대신 맨 아래 줄이 보여 주듯 내용을 고치려면 다시 빌드해야 하고, 그 시간은 페이지 수에 비례합니다.",
    dependencyNote:
      "빌드 렌더러가 콘텐츠 원본과 경로 목록을 읽습니다. 요청 쪽에는 의존이 아예 없습니다 — CDN 은 파일을 내줄 뿐 어떤 코드도 부르지 않습니다. 이 '요청 시점 의존 없음'이 운영을 단순하게 만드는 동시에, 요청 시점에만 알 수 있는 값을 전혀 쓸 수 없다는 제약이 됩니다.",
    groups: [
      {
        shortLabel: "빌드 시점",
        label: "배포 전에 한 번",
        fromCol: 0,
        toCol: 3,
        fromRow: 0,
        toRow: 0,
        tone: "core",
      },
      {
        shortLabel: "방문 시점",
        label: "요청마다 — 계산 없음",
        fromCol: 0,
        toCol: 3,
        fromRow: 1,
        toRow: 2,
        tone: "outbound",
      },
    ],
    altText:
      "4열 4행 그림입니다. 맨 윗줄은 '배포 전에 한 번'으로 콘텐츠 원본, 경로 목록, 빌드 시점 렌더러가 이어집니다. 가운데 두 줄은 '요청마다 — 계산 없음'으로 정적 파일, CDN, 방문자, 그리고 미리 만들 수 없는 부분이 있습니다. 맨 아랫줄은 내용이 바뀌면 전체를 다시 빌드하고 다시 배포해야 한다는 설명이며 전체 폭에 걸쳐 있습니다.",
  },

  flow: [
    {
      action: "생성할 URL 목록 수집",
      trace: [["content", "manifest"]],
      id: "collect",
      title: "만들 경로를 모읍니다",
      actor: "빌드",
      what: "콘텐츠 파일이나 데이터 원본을 훑어 전체 주소 목록을 만듭니다.",
      data: "content/guides/*.md → 80개 경로.",
      codeLocation: "app/guides/[slug]/page.tsx 의 generateStaticParams",
      failure:
        "목록에 없는 주소는 만들어지지 않습니다. 데이터가 늘었는데 목록을 만드는 쪽을 고치지 않으면 새 페이지가 조용히 404 가 됩니다.",
      highlight: "manifest",
    },
    {
      action: "경로마다 HTML 저장",
      trace: [["manifest", "build"], ["build", "files"]],
      id: "render",
      title: "경로마다 화면을 그려 파일로 저장합니다",
      actor: "빌드 시점 렌더러",
      what: "서버 렌더링과 같은 코드를 실행하고, 결과를 HTML 파일로 씁니다.",
      data: "경로 → HTML 파일.",
      codeLocation: "빌드 출력 폴더",
      failure:
        "여기서 요청 시점 정보를 읽으려 하면 빌드가 실패하거나, 빌드 당시의 값이 모든 방문자에게 고정됩니다. 후자가 더 위험합니다 — 오류가 나지 않습니다.",
      highlight: "build",
    },
    {
      action: "저장된 정적 파일 확인",
      trace: [],
      id: "verify",
      title: "만들어진 결과를 확인합니다",
      actor: "빌드",
      what: "깨진 링크, 변환 오류, 빠진 페이지가 이 시점에 드러납니다.",
      data: "빌드 로그와 출력 파일 목록.",
      codeLocation: "CI",
      failure:
        "이 단계를 쓰지 않으면 이 방식의 큰 이점 하나를 버리는 셈입니다. 요청 시점에 변환하면 방문자가 먼저 발견하지만, 여기서는 배포 전에 잡을 수 있습니다.",
      highlight: "files",
    },
    {
      action: "완성된 파일을 CDN에 배포",
      trace: [["files", "cdn"]],
      id: "deploy",
      title: "파일을 올립니다",
      actor: "배포",
      what: "출력 폴더를 CDN 이나 파일 서버에 올립니다. 애플리케이션 서버가 필요 없습니다.",
      data: "out/ 폴더 전체.",
      codeLocation: "배포 설정",
      failure:
        "이전 배포의 자산 파일을 즉시 지우면, 열려 있던 페이지가 추가 파일을 받지 못해 깨집니다. 한동안 함께 두어야 합니다.",
      highlight: "cdn",
    },
    {
      action: "계산 없이 파일 전달",
      trace: [["cdn", "visitor"]],
      id: "serve",
      title: "요청이 오면 파일을 그대로 보냅니다",
      actor: "CDN",
      what: "계산이 없습니다. 디스크나 메모리에서 읽어 보내기만 합니다.",
      data: "HTML 파일.",
      codeLocation: "인프라",
      failure:
        "캐시 기간을 너무 길게 두면 다시 배포해도 옛 페이지가 계속 보입니다. 파일 이름에 해시를 넣고 HTML 자체는 짧게 캐시하는 조합이 흔한 해법입니다.",
      highlight: "visitor",
    },
    {
      action: "개인화 영역만 추가 조회",
      trace: [["visitor", "gap"]],
      id: "fill",
      title: "미리 만들 수 없던 부분을 채웁니다",
      actor: "브라우저",
      what: "로그인 상태나 개인화된 영역을 화면이 뜬 뒤 따로 가져옵니다.",
      data: "작은 데이터 요청 하나.",
      codeLocation: "components/client/AccountChip.tsx",
      failure:
        "그 영역이 자리를 미리 잡지 않으면 값이 도착할 때 화면이 밀립니다. 자리 크기를 고정해 두는 편이 낫습니다.",
      highlight: "gap",
    },
  ],

  directory: {
    tree: [
      { path: "content", depth: 0, kind: "dir", note: "빌드 입력." },
      { path: "guides/webhook.md", depth: 1, kind: "file" },
      { path: "app", depth: 0, kind: "dir" },
      { path: "guides/[slug]", depth: 1, kind: "dir" },
      {
        path: "page.tsx",
        depth: 2,
        kind: "file",
        note: "generateStaticParams 가 여기 있습니다.",
      },
      {
        path: "components/client",
        depth: 1,
        kind: "dir",
        note: "미리 만들 수 없는 부분만.",
      },
      { path: "AccountChip.tsx", depth: 2, kind: "file" },
      {
        path: "out",
        depth: 0,
        kind: "dir",
        note: "빌드 결과. 이 폴더만 올리면 끝납니다.",
      },
      { path: "guides/webhook.html", depth: 1, kind: "file" },
    ],
    rationale: [
      {
        title: "콘텐츠를 저장소 안에 둔 이유",
        detail:
          "빌드 시점에 읽을 수 있어야 하므로 빌드가 접근할 수 있는 곳에 있어야 합니다. 저장소 안에 두면 내용 변경이 코드 변경과 같은 절차를 타게 되어 리뷰와 되돌리기가 그대로 적용됩니다. 외부 CMS 를 쓴다면 빌드 시점에 그것을 읽어 오는 단계가 따로 필요합니다.",
      },
      {
        title: "미리 만들 수 없는 부분을 폴더로 가른 이유",
        detail:
          "정적 HTML 에 들어가는 것과 브라우저에서 채우는 것의 경계가 이 방식의 핵심 판단입니다. 폴더가 갈려 있으면 '이 값이 모든 방문자에게 같은가'를 파일 위치로 물을 수 있고, 개인화된 값이 정적 HTML 로 새는 사고를 리뷰에서 잡기 쉬워집니다.",
      },
      {
        title: "출력 폴더를 그대로 배포 단위로 삼은 이유",
        detail:
          "요청 시점에 실행할 코드가 없으므로 배포가 파일 복사로 끝납니다. 출력 폴더 하나가 배포 단위라는 사실이 분명하면 되돌리기도 단순해집니다 — 이전 폴더로 바꿔 놓으면 됩니다.",
      },
    ],
    alternatives:
      "콘텐츠를 외부 CMS 에 두고 빌드 시점에 가져오는 구성도 흔합니다. 편집자가 개발 저장소를 몰라도 되는 대신, 내용을 고치면 빌드가 돌아야 하므로 반영까지 시간이 걸립니다. 그 지연이 받아들이기 어려우면 일부만 다시 만드는 방식으로 넘어가게 되고, 그 지점이 이 방식의 경계입니다.",
    caveat:
      "폴더를 나눠도 경계가 강제되지는 않습니다. 빌드 시점에 Date.now() 를 읽거나 환경에 따라 달라지는 값을 쓰면, 그 값이 모든 방문자에게 빌드 당시의 값으로 고정됩니다. 오류가 나지 않고 화면도 멀쩡해 보이므로, '이 페이지에 찍힌 시각이 왜 어제인가'를 누가 묻기 전까지 모릅니다.",
  },

  code: {
    intro:
      "가이드 문서 80개를 미리 만들어 둡니다. 첫 번째 탭은 빌드 스크립트를 직접 써서, 이 방식이 결국 '파일을 만들어 두는 일'이라는 것을 보여 줍니다. 두 번째 탭은 프레임워크가 같은 일을 할 때의 모습과, 미리 만들 수 없는 부분을 어떻게 가르는지를 다룹니다.",
    howToRun:
      "첫 번째 탭은 Node에서 실행하는 빌드 스크립트입니다. content/guides에 문서를 넣고 lib.js에 메타데이터와 마크다운을 읽는 함수도 준비하세요. 스크립트를 돌리면 out/ 폴더에 HTML 이 생기고, 그 폴더를 아무 정적 파일 서버로 띄우면 그대로 동작합니다. 애플리케이션 서버도 데이터베이스도 필요 없다는 것이 이 방식의 특징이며, 파일을 직접 열어 보면 내용이 전부 들어 있는 것을 확인할 수 있습니다.",
    tracks: [
      {
        id: "plain",
        label: "빌드 스크립트로",
        stack: "Node 20+ · JavaScript · 외부 의존 없음",
        files: [
          {
            path: "scripts/build.js",
            lang: "javascript",
            highlightLines: [15, 20, 21, 25, 27, 33, 34, 35],
            highlightNote:
              "같은 변환을 한 번만 한다는 점과, 빌드 시점에 오류를 잡을 수 있다는 점입니다. 두 번째는 요청 시점 변환에서는 얻을 수 없는 이점입니다.",
            code: `import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parseFrontmatter, markdownToHtml, layout } from './lib.js';

const SRC = 'content/guides';
const OUT = 'out/guides';

const files = await readdir(SRC);
const errors = [];

// 요청이 아니라 "빌드"가 이 반복을 돕니다.
// 방문자가 1,000명이든 1명이든 변환은 80번뿐이고,
// 그 80번이 끝나면 더 이상 아무 계산도 일어나지 않습니다.
// 요청 시점에 남는 일은 파일을 읽어 보내는 것뿐입니다.
for (const file of files.filter((f) => f.endsWith('.md'))) {
  const slug = file.replace(/\\.md$/, '');
  const raw = await readFile(join(SRC, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);

  if (!meta.title) {
    errors.push(\`\${file}: title 이 없습니다\`);
    continue;
  }

  const html = layout({ title: meta.title, html: markdownToHtml(body) });
  await mkdir(OUT, { recursive: true });
  await writeFile(join(OUT, slug + '.html'), html, 'utf8');
}

// 내용 오류를 배포 전에 잡습니다.
// 요청 시점에 변환했다면 이 문제를 방문자가 먼저 만났을 것이고,
// 그것도 그 페이지를 연 사람만 만났을 것입니다.
if (errors.length) {
  console.error(errors.join('\\n'));
  process.exit(1);
}

console.log(\`\${files.length}개 페이지를 만들었습니다.\`);`,
            does:
              "마크다운 파일을 모두 읽어 HTML 로 바꾸고, 출력 폴더에 파일로 저장합니다. 오류가 있으면 빌드를 실패시킵니다.",
            connects:
              "콘텐츠 폴더를 읽고 출력 폴더에 씁니다. 서버도 데이터베이스도 필요 없습니다.",
            principle:
              "입력이 같으면 결과도 같다는 사실을 한 번만 씁니다. 그 결과를 파일로 남기면 요청 시점에는 할 일이 없습니다.",
            production:
              "페이지가 많아지면 이 반복 자체가 길어지므로 실제로는 병렬 처리와, 바뀐 파일만 다시 만드는 증분 빌드가 필요합니다. 또 마크다운을 HTML 로 바꿀 때 외부에서 온 내용이라면 스크립트 주입을 막는 처리가 반드시 있어야 합니다.",
          },
          {
            path: "scripts/lib.js 의 layout",
            lang: "javascript",
            highlightLines: [9, 10, 11, 18, 23],
            highlightNote:
              "빌드 시점에 요청 정보를 쓸 수 없다는 제약이 드러나는 부분입니다. 오류가 나지 않기 때문에 더 조심해야 하는 지점입니다.",
            code: `export function layout({ title, html }) {
  return \`<!DOCTYPE html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <title>\${title} · 연동 가이드</title>
  </head>
  <body>
    <!-- 여기서 Date.now() 나 요청 헤더를 쓰면
         그 값이 모든 방문자에게 "빌드 당시의 값"으로
         고정됩니다. 오류가 나지 않고 화면도 멀쩡해 보이므로,
         누군가 "이 페이지에 찍힌 시각이 왜 어제인가"를
         묻기 전까지 아무도 모릅니다. -->
    <header>
      <a href="/">주문 관리</a>
      <!-- 로그인 상태는 미리 만들 수 없습니다.
           자리만 잡아 두고 브라우저가 채웁니다. -->
      <div id="account-chip" style="min-width: 7rem; min-height: 2rem"></div>
    </header>

    <main>\${html}</main>

    <script type="module" src="/account-chip.js"></script>
  </body>
</html>\`;
}`,
            does:
              "본문을 완성된 문서로 감싸고, 미리 만들 수 없는 영역의 자리를 잡아 둡니다.",
            connects:
              "빌드 스크립트가 부릅니다. 브라우저가 채울 부분은 작은 스크립트 하나만 불러옵니다.",
            principle:
              "모든 방문자에게 같은 것과 그렇지 않은 것을 가릅니다. 후자는 HTML 에 넣지 않고 자리만 잡습니다.",
            production:
              "자리 크기를 고정해 두지 않으면 값이 도착할 때 화면이 밀립니다. 또 로그인 여부에 따라 보이는 내용이 크게 달라지는 화면이라면, 아예 그 부분을 다른 렌더링 방식으로 넘기는 편이 나을 수 있습니다.",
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
            highlightLines: [12, 13, 14, 15, 16, 28, 30],
            highlightNote:
              "generateStaticParams는 빌드할 경로를 정합니다. 목록에 없는 경로도 서버가 요청 시점에 생성할 수 있습니다. 정적 파일만 배포하거나 동적 경로 생성을 끈 경우에는 404가 날 수 있습니다.",
            code: `import { readdir, readFile } from "node:fs/promises";
import { notFound } from "next/navigation";
import { parseFrontmatter, markdownToHtml } from "@/lib/markdown";
import { AccountChip } from "@/components/client/AccountChip";

// 빌드 시점에 "무엇을 만들지"를 알려 줍니다.
// 이 목록에 없는 주소는 빌드 결과물에 존재하지 않습니다.
// 가이드가 늘었는데 콘텐츠 폴더만 보고 만드는 이 함수를
// 그대로 두면 새 문서는 자동으로 포함되지만,
// 데이터베이스에서 목록을 가져오는 경우에는
// 정적 파일만 배포한다면 누락된 주소는 404가 될 수 있습니다.
export async function generateStaticParams() {
  const files = await readdir("content/guides");
  return files
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({ slug: f.replace(/\\.md$/, "") }));
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let raw: string;
  try {
    raw = await readFile(\`content/guides/\${slug}.md\`, "utf8");
  } catch {
    notFound();
  }

  const { meta, body } = parseFrontmatter(raw);

  return (
    <>
      <header>
        {/* 미리 만들 수 없는 부분만 클라이언트로 */}
        <AccountChip />
      </header>
      <main>
        <h1>{meta.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: markdownToHtml(body) }} />
      </main>
    </>
  );
}`,
            does:
              "빌드 시점에 만들 경로 목록을 내주고, 각 경로마다 마크다운을 읽어 화면을 그립니다.",
            connects:
              "파일 시스템을 직접 읽습니다. 이 코드는 빌드 때만 돌고 브라우저로 내려가지 않습니다.",
            principle:
              "서버 렌더링과 같은 코드이고, 다른 것은 '언제 도는가'뿐입니다. generateStaticParams 가 그 시점을 빌드로 옮깁니다.",
            production:
              "dangerouslySetInnerHTML 은 변환된 HTML 을 그대로 넣습니다. 콘텐츠가 저장소 안의 신뢰할 수 있는 파일이라는 전제에서만 안전하며, 외부에서 받은 내용이라면 반드시 걸러야 합니다. 또 목록에 없는 주소를 요청했을 때의 동작은 설정에 따라 달라지므로 명시적으로 정해 두어야 합니다.",
          },
          {
            path: "components/client/AccountChip.tsx",
            lang: "tsx",
            highlightLines: [1, 14, 15, 17, 25],
            highlightNote:
              "정적 HTML 과 개인화된 값의 경계입니다. 이 경계를 흐리면 한 사람의 정보가 모든 방문자에게 배포되는 사고가 납니다.",
            code: `"use client";
// 이 영역만 브라우저에서 채웁니다.
// 로그인 상태는 방문자마다 다르므로
// 빌드 시점에 만들 수 없습니다 —
// 만들었다면 빌드를 돌린 사람의 상태가
// 모든 방문자에게 배포되는 셈입니다.
// 경계가 흐려지면 그대로 정보 유출이 됩니다.

import { useEffect, useState } from "react";

export function AccountChip() {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => setName(me?.name ?? null))
      .catch(() => setName(null));
  }, []);

  // 자리 크기를 미리 잡아 두어, 값이 도착할 때
  // 화면이 밀리지 않게 합니다.
  return (
    <div style={{ minWidth: "7rem", minHeight: "2rem" }}>
      {name ? <span>{name} 님</span> : <a href="/login">로그인</a>}
    </div>
  );
}`,
            does:
              "화면이 뜬 뒤 현재 로그인 상태를 가져와 표시합니다. 자리는 미리 잡아 둡니다.",
            connects:
              "데이터 엔드포인트를 부릅니다. 정적으로 만들어진 HTML 안의 한 칸을 채웁니다.",
            principle:
              "모든 방문자에게 같은 것만 미리 만듭니다. 다른 것은 자리만 잡고 나중에 채웁니다.",
            production:
              "요청이 실패했을 때와 느릴 때의 표시가 더 필요합니다. 또 이 영역이 로그인 여부에 따라 크게 달라진다면, 자리만 잡는 것으로는 부족하고 다른 렌더링 방식을 검토해야 합니다.",
          },
        ],
      },
    ],
    omitted: [
      "증분 빌드 — 바뀐 페이지만 다시 만들기",
      "빌드 결과물의 캐시 헤더 설계",
      "콘텐츠를 외부 CMS 에서 가져오는 단계",
      "빌드 시점의 링크 검사와 이미지 최적화",
      "페이지 수가 많을 때의 빌드 병렬화",
    ],
  },

  changes: [
    {
      id: "traffic",
      label: "검색 유입 급증",
      trigger: "검색 유입이 열 배로 늘었습니다.",
      before:
        "가이드 본문은 빌드할 때 HTML로 만들어 CDN으로 배포합니다. 현재 전송 용량과 원본 저장소에 여유가 있습니다.",
      impactPoint:
        "추가 코드 변경 없이 정적 파일을 제공합니다. 캐시 적중률과 전송 비용을 확인합니다.",
      touched: [],
      untouched: [
        { path: "app/guides/[slug]/page.tsx", why: "빌드 시점 코드입니다." },
        { path: "콘텐츠", why: "그대로입니다." },
        { path: "애플리케이션 서버", why: "페이지를 요청할 때마다 HTML을 생성하지 않습니다." },
      ],
      caveat:
        "전송량 비용은 늘어납니다. 계산 비용이 사라질 뿐 공짜가 되는 것은 아니며, 이미지가 많은 페이지라면 그쪽이 더 큰 비용이 됩니다.",
      condition:
        "모든 방문자에게 같은 내용일 때만 성립합니다. 개인화된 영역이 HTML 안에 있었다면 이 이점이 없습니다.",
      versus:
        "요청마다 서버에서 렌더링한다면 캐시 적중률에 따라 서버 부하와 응답 시간을 함께 점검해야 합니다.",
    },
    {
      id: "many-pages",
      label: "페이지 증가",
      trigger: "가이드가 80개에서 4,000개로 늘었습니다.",
      before:
        "빌드가 2분이면 끝났고, 오타 하나를 고쳐도 그 2분이면 반영됐습니다.",
      impactPoint:
        "전체를 매번 다시 만드는 빌드에서 병목을 측정하고, 독립된 페이지 작업은 병렬로 실행하거나 변경분만 빌드합니다.",
      touched: [
        { path: "빌드 설정", why: "병렬화하거나 증분 빌드를 도입합니다." },
      ],
      untouched: [
        { path: "app/guides/[slug]/page.tsx", why: "그리는 코드는 같습니다." },
      ],
      caveat:
        "web.dev 는 정적 렌더링이 가능한 모든 URL 에 대해 개별 HTML 파일을 생성해야 한다는 점을 제약으로 듭니다. 4,000개면 4,000개를 만들어야 하고, 그중 하나만 바뀌어도 전체 절차를 다시 밟게 됩니다. 이 지점이 일부만 다시 만드는 방식으로 넘어가는 경계입니다.",
      condition:
        "빌드 시간이 받아들일 만한 범위일 때 이 방식이 유지됩니다. 반영까지의 지연이 문제가 되는 순간 다른 수단이 필요합니다.",
      versus:
        "요청마다 그렸다면 빌드 시간 문제는 없지만, 4,000페이지에 대한 요청을 전부 서버가 받아야 합니다.",
    },
    {
      id: "needs-fresh",
      label: "실시간 공지",
      trigger: "가이드 상단에 '최근 업데이트 공지'를 실시간으로 보여 줘야 합니다.",
      before:
        "모든 내용이 빌드 시점에 고정되어 있어, 공지를 바꾸려면 4,000페이지를 다시 만들어야 했습니다.",
      impactPoint:
        "본문은 정적으로 유지하고, 공지 영역만 브라우저에서 최신 내용을 받아 갱신합니다.",
      touched: [
        { path: "app/components/client/NoticeBar.tsx", why: "공지 데이터를 조회하고 오류와 로딩 상태를 표시합니다." },
        { path: "app/guides/[slug]/page.tsx", why: "가이드 상단에 공지 컴포넌트를 배치합니다." },
      ],
      untouched: [
        { path: "content/", why: "가이드 원문과 정적 본문은 그대로 둡니다." },
      ],
      caveat:
        "처음 받은 HTML에 최신 공지 내용이 없으므로 스크립트가 동작하지 않으면 보이지 않을 수 있습니다. 반드시 보여야 하는 공지라면 초기 HTML에도 기본 문구를 둡니다.",
      condition:
        "그 영역이 검색이나 첫인상에 중요하지 않을 때 성립합니다.",
      versus:
        "전체를 다시 빌드하는 방식이었다면 공지 한 줄을 바꾸는 데 4,000페이지의 빌드 시간을 치렀을 것입니다.",
    },
  ],

  pros: [
    {
      claim: "요청 시점에 계산이 없습니다",
      because:
        "파일을 읽어 보내기만 하므로 응답 시간이 일정하고, 방문자가 늘어도 계산 비용이 늘지 않습니다.",
      unless:
        "전송량 비용은 늘어납니다. 특히 이미지가 많으면 그쪽이 주된 비용이 됩니다.",
    },
    {
      claim: "운영할 것이 거의 없습니다",
      because:
        "Next.js 문서는 빌드 시점 프리렌더링의 출력이 런타임 인프라 없이 어떤 CDN 이나 파일 서버에서도 제공될 수 있는 정적 파일이라고 적습니다.",
      unless:
        "빌드를 돌리는 쪽은 여전히 운영해야 합니다. 복잡도가 사라지는 것이 아니라 배포 시점으로 옮겨 갑니다.",
    },
    {
      claim: "오류를 배포 전에 잡습니다",
      because:
        "모든 페이지를 실제로 만들어 보므로, 깨진 링크나 변환 오류가 빌드 로그에 드러납니다.",
      unless:
        "빌드를 실패시키도록 만들지 않으면 로그에 묻힙니다. 검사 결과를 실패로 연결해야 효과가 있습니다.",
    },
    {
      claim: "되돌리기가 단순합니다",
      because:
        "배포 단위가 파일 묶음이므로 이전 묶음으로 바꿔 놓으면 끝입니다.",
      unless:
        "자산 파일 이름이 겹치면 섞일 수 있습니다. 해시를 붙이고 이전 자산을 한동안 남겨 두어야 합니다.",
    },
  ],

  cons: [
    {
      claim: "내용을 바꾸려면 다시 빌드하고 다시 배포해야 합니다",
      because:
        "Next.js 문서도 빌드 시점 프리렌더링에서는 모든 내용 변경이 다시 빌드하고 다시 배포할 것을 요구한다고 적습니다.",
      unless:
        "일부만 다시 만드는 방식으로 넘어가면 완화됩니다. 그러면 더 이상 순수한 정적 렌더링이 아닙니다.",
    },
    {
      claim: "페이지 수만큼 파일을 만들어야 합니다",
      because:
        "web.dev 는 정적 렌더링이 가능한 모든 URL 에 대해 개별 HTML 파일을 생성해야 한다는 점을 제약으로 듭니다.",
      unless:
        "검색 조건 조합처럼 경우의 수가 많은 주소는 애초에 이 방식에 맞지 않습니다. 그런 경로는 다른 방식으로 넘깁니다.",
    },
    {
      claim: "요청 시점 정보를 쓸 수 없습니다",
      because:
        "빌드 시점에는 쿠키도 사용자도 지역도 모릅니다. 모든 방문자에게 같은 HTML 이 나갑니다.",
      unless:
        "그 부분만 브라우저에서 채우면 됩니다. 다만 그 영역은 검색 엔진에 보이지 않고 도착 전까지 비어 있습니다.",
    },
    {
      claim: "빌드 시점의 값이 조용히 고정됩니다",
      because:
        "그리는 중에 현재 시각이나 환경 값을 읽으면 그 값이 모든 방문자에게 그대로 나갑니다. 오류가 나지 않습니다.",
      unless:
        "그런 값을 쓰지 않는 규칙을 두면 됩니다. 다만 코드만 봐서는 눈에 띄지 않아 리뷰에서 걸러야 합니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "모든 방문자에게 같은 내용을 보여 줄 때",
        why:
          "같은 결과를 반복해 만들 이유가 없습니다. 이 방식의 전제가 그대로 들어맞습니다.",
      },
      {
        case: "내용이 자주 바뀌지 않을 때",
        why:
          "다시 빌드하는 비용이 드물게 발생합니다. 문서·가이드·블로그가 전형적입니다.",
      },
      {
        case: "유입이 크게 변동할 때",
        why:
          "요청 시점에 계산이 없으므로 갑작스러운 유입에 대비할 것이 거의 없습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "방문자마다 다른 내용을 보여 줘야 할 때",
        why:
          "미리 만들 수 있는 것이 거의 없습니다. 자리만 잡는 HTML 을 만드는 셈이 됩니다.",
      },
      {
        case: "내용이 수시로 바뀌고 즉시 반영돼야 할 때",
        why:
          "빌드와 배포 시간만큼 지연이 생깁니다. 재고나 가격처럼 몇 분이 문제가 되는 값에는 맞지 않습니다.",
      },
      {
        case: "주소의 경우의 수가 사실상 무한할 때",
        why:
          "검색 조건 조합 같은 경로는 미리 만들 수 없습니다. 만들 수 있는 것만 만들고 나머지는 다른 방식으로 넘겨야 합니다.",
      },
    ],
    teamNeeds:
      "빌드 시점에는 요청 정보를 알 수 없다는 사실을 팀이 의식해야 합니다. 특히 그리는 중에 현재 시각이나 환경 값을 읽으면 그 값이 모든 방문자에게 고정되는데, 오류가 나지 않고 화면도 멀쩡해 보여서 발견이 아주 늦습니다. 또 '무엇을 미리 만들지' 목록을 데이터에서 가져오는 경우, 데이터가 늘었을 때 목록도 함께 늘어나는지 확인하는 절차가 필요합니다 — 빠지면 새 페이지가 조용히 404 가 됩니다.",
    smallProjectCost:
      "거의 없습니다. 오히려 작은 프로젝트일수록 이 방식이 가장 단순합니다 — 운영할 서버가 없고, 배포가 파일 복사이고, 되돌리기가 폴더 교체입니다. 페이지가 수천 개가 되거나 내용이 수시로 바뀌기 시작할 때 비로소 한계가 드러납니다.",
  },

  misconceptions: [
    {
      claim: "정적 렌더링은 정적인 페이지에만 쓸 수 있다.",
      verdict: "아니요",
      explanation:
        "미리 만들어지는 것은 HTML 이지 상호작용이 아닙니다. 그 위에 JavaScript 를 얹으면 버튼도, 탭도, 검색도 동작합니다. web.dev 는 프리렌더링을 클라이언트 측 애플리케이션을 빌드 시점에 실행해 초기 상태를 정적 HTML 로 붙잡는 것이라고 정의하는데, 말 그대로 '초기 상태'만 고정되고 그 뒤는 평범한 앱입니다. 제약은 '움직이지 않는다'가 아니라 '모든 방문자의 초기 상태가 같다'입니다.",
    },
    {
      claim: "정적 렌더링과 서버 렌더링은 완전히 다른 기술이다.",
      verdict: "아니요",
      explanation:
        "그리는 코드는 거의 같고 '언제 도는가'만 다릅니다. 요청 때 돌면 서버 렌더링이고 빌드 때 돌면 정적 렌더링입니다. 그래서 둘 사이를 오가는 비용이 생각보다 작고, 같은 프로젝트 안에서 경로마다 다르게 고르기도 합니다. 다만 빌드 시점에는 요청 정보를 쓸 수 없다는 제약이 따라붙고, 그것이 실질적인 차이의 전부입니다.",
    },
    {
      claim: "미리 만들어 두었으니 내용이 항상 최신이다.",
      verdict: "아니요",
      explanation:
        "정반대입니다. 내용은 마지막으로 빌드한 시점에 고정되어 있습니다. Next.js 문서는 빌드 시점 프리렌더링에서 모든 내용 변경이 다시 빌드하고 다시 배포할 것을 요구한다고 적습니다. 데이터베이스의 값이 바뀌어도 다시 빌드하기 전까지 페이지는 옛 값을 보여 주며, 이것이 이 방식을 고를 때 가장 먼저 확인해야 하는 맞바꿈입니다.",
    },
    {
      claim: "경로 목록은 한 번 만들어 두면 알아서 늘어난다.",
      verdict: "아니요",
      explanation:
        "목록을 만드는 코드가 무엇을 읽느냐에 달려 있습니다. 콘텐츠 폴더를 훑는다면 파일이 늘 때 자동으로 포함되지만, 데이터베이스에서 특정 조건으로 가져온다면 조건에 맞지 않는 새 항목은 빠집니다. 정적 파일만 배포하면 빠진 주소는 404가 될 수 있습니다. 서버가 요청 시점에 새 경로를 생성하는 구성이라면 동작이 다릅니다.",
    },
    {
      claim: "빌드 시점에 현재 시각을 써도 문제없다.",
      verdict: "아니요",
      explanation:
        "그 값은 모든 방문자에게 빌드 당시의 값으로 고정됩니다. '마지막 업데이트: 3분 전' 같은 표기가 배포 후 일주일이 지나도 '3분 전'으로 남아 있는 식입니다. 오류가 나지 않고 화면도 정상으로 보이기 때문에, 누군가 이상하다고 말하기 전까지 발견되지 않습니다. 시각은 절대값으로 찍고, 상대 표기가 필요하면 브라우저에서 계산해야 합니다.",
    },
  ],

  related: [
    {
      slug: "ssr",
      relation: "대비. 그리는 코드는 같고 시점만 다릅니다.",
    },
    {
      slug: "incremental-regeneration",
      relation:
        "확장. 전부 다시 빌드하지 않고 일부만 다시 만들 수 있게 해 줍니다.",
    },
    {
      slug: "islands",
      relation:
        "조합. 정적 HTML 위에 필요한 부분에만 동작을 얹는 구성이 잘 맞습니다.",
    },
    {
      slug: "csr-spa",
      relation:
        "대비. 미리 만들 수 없는 부분을 어떻게 채울지에서 두 방식이 만납니다.",
    },
    {
      slug: "offline-first",
      relation:
        "미리 만든 화면을 기기에 저장하면 네트워크 연결이 끊겨도 볼 수 있습니다.",
    },
  ],

  takeaways: [
    "그리는 시점을 요청 때가 아니라 빌드 때로 옮깁니다. 요청 시점에 계산이 없으므로 응답이 일정하고 비용이 방문량에 비례하지 않습니다.",
    "서버 렌더링과 코드는 거의 같습니다. 다른 것은 '언제 도는가'이고, 그에 따라 요청 정보를 쓸 수 없다는 제약이 붙습니다.",
    "내용을 바꾸려면 다시 빌드하고 다시 배포해야 합니다. 페이지가 많아지면 이 시간이 그대로 비용이 됩니다.",
    "가능한 모든 주소에 대해 파일을 만들어야 합니다. 경우의 수가 많은 경로는 이 방식에 맞지 않습니다.",
    "빌드 시점에 현재 시각이나 환경 값을 읽으면 모든 방문자에게 그 값이 고정됩니다. 오류가 나지 않아 발견이 아주 늦습니다.",
  ],

  quiz: [
    {
      question:
        "가이드 목록을 데이터베이스에서 가져와 미리 만든 뒤 정적 파일만 배포합니다. 새 가이드를 추가했는데 그 페이지만 404 가 납니다. 빌드는 성공했습니다. 가장 가능성이 높은 원인은 무엇일까요?",
      options: [
        "CDN 캐시가 오래되었습니다",
        "'무엇을 만들지' 목록을 만드는 코드가 새 항목을 포함하지 않아, 그 경로의 파일이 애초에 만들어지지 않았습니다",
        "데이터베이스 연결이 끊겼습니다",
        "마크다운 변환에 실패했습니다",
      ],
      answerIndex: 1,
      explanation:
        "정적 렌더링에서는 목록에 있는 경로만 파일로 존재합니다. 목록을 만드는 코드가 특정 조건으로 가져온다면 조건에 맞지 않는 새 항목은 빠지고, 빠진 경로는 결과물에 없으므로 404 가 됩니다. 빌드는 성공하므로 오류도 나지 않습니다.",
      sectionAnchor: "diagram",
      sectionLabel: "전체 구조와 요청 흐름",
    },
    {
      question:
        "페이지 하단에 '최종 확인: {현재 시각}' 을 넣었더니, 배포하고 일주일이 지나도 모든 페이지에 같은 시각이 찍혀 있습니다. 왜 그럴까요?",
      options: [
        "CDN 이 응답을 캐시하고 있어서입니다",
        "빌드 시점에 현재 시각을 읽었으므로 그 값이 HTML 에 그대로 박혀 모든 방문자에게 고정되었습니다",
        "브라우저 시계가 틀렸습니다",
        "서버의 시간대 설정 문제입니다",
      ],
      answerIndex: 1,
      explanation:
        "정적 렌더링은 빌드 시점에 HTML 을 만들어 파일로 저장합니다. 그 안에 찍힌 값은 다시 빌드하기 전까지 바뀌지 않습니다. 오류가 나지 않고 화면도 정상이라 발견이 늦는 전형적인 함정이며, 시각은 절대값으로 찍거나 브라우저에서 계산해야 합니다.",
      sectionAnchor: "misconceptions",
      sectionLabel: "자주 하는 오해와 실수",
    },
    {
      question:
        "정적 렌더링의 제약으로 web.dev 와 Next.js 문서가 실제로 지적하는 것은 무엇일까요?",
      options: [
        "JavaScript 를 쓸 수 없다는 점",
        "가능한 모든 URL 에 대해 개별 HTML 파일을 만들어야 하고, 모든 내용 변경이 다시 빌드하고 다시 배포할 것을 요구한다는 점",
        "CDN 에 올릴 수 없다는 점",
        "검색 엔진이 읽지 못한다는 점",
      ],
      answerIndex: 1,
      explanation:
        "web.dev 는 정적 렌더링이 가능한 모든 URL 에 대해 개별 HTML 파일을 생성해야 한다는 점을 제약으로 듭니다. Next.js 문서는 빌드 시점 프리렌더링의 출력이 런타임 인프라 없이 어떤 CDN 이나 파일 서버에서도 제공될 수 있는 정적 파일이지만, 모든 내용 변경이 다시 빌드하고 다시 배포할 것을 요구한다고 적습니다. 나머지 선택지는 이 방식의 특성이 아니며, 오히려 CDN 배포와 검색 노출은 이 방식의 장점입니다.",
      sectionAnchor: "cons",
      sectionLabel: "장점과 단점",
    },
  ],

  sources: [
    {
      title: "generateStaticParams",
      author: "Next.js",
      url: "https://nextjs.org/docs/app/api-reference/functions/generate-static-params",
      helpsWith: "빌드 시점에 생성할 경로와 요청 시점에 처리할 수 있는 경로의 차이를 설명합니다.",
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
    {
      title: "Next.js Rendering Philosophy",
      author: "Next.js 공식 문서 (프로젝트에 설치된 next 패키지의 문서)",
      url: "https://nextjs.org/docs/app/guides/rendering-philosophy",
      helpsWith: "Next.js에서 미리 만들 수 있는 부분과 요청 시점에 처리하는 부분을 나누는 기준입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
    {
      title: "How to implement Incremental Static Regeneration (ISR)",
      author: "Next.js 공식 문서 (프로젝트에 설치된 next 패키지의 문서)",
      url: "https://nextjs.org/docs/app/guides/incremental-static-regeneration",
      helpsWith: "Next.js에서 정적 페이지의 재검증 주기를 정하고 필요할 때 무효화하는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
