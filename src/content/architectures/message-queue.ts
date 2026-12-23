import type { Architecture } from "../types";

export const messageQueue: Architecture = {
  slug: "message-queue",
  title: "메시지 큐 기반 비동기 처리",
  englishTitle: "Message Queue / Asynchronous Messaging",
  domain: "backend",
  category: "communication",
  difficulty: "core",
  concern: "interaction",
  readingMinutes: 14,

  oneLiner:
    "할 일을 큐에 넣어 두고, 받는 쪽이 자기 속도로 꺼내 처리하게 하는 방식입니다. 보내는 쪽과 받는 쪽이 같은 시각에 살아 있지 않아도 됩니다.",
  solves:
    "처리가 오래 걸리거나, 받는 쪽이 느리거나, 트래픽이 들쭉날쭉해서 요청 시점에 전부 처리할 수 없는 상황을 해결합니다.",
  coreIdea:
    "요청을 바로 처리하는 대신 메시지로 만들어 큐에 넣습니다. 큐는 보내는 쪽과 받는 쪽 사이의 완충 장치입니다 — 보내는 쪽은 큐에 넣는 순간 자유로워지고, 받는 쪽은 처리할 수 있을 때 꺼냅니다. 그리고 소비자를 여러 개 두면 같은 큐에서 각자 메시지를 가져가 나눠 처리합니다. Microsoft는 이 구성을 경쟁 소비자(Competing Consumers)라고 부르며, 같은 메시징 채널에서 여러 소비자가 동시에 메시지를 처리하게 하는 패턴으로 설명합니다.",
  classificationNote:
    "상호작용 방식에 관한 선택입니다. 이벤트 기반과 혼동되기 쉬운데 다른 질문에 답합니다 — 이벤트 기반은 '무엇을 보내는가(사실이냐 지시냐)'이고, 메시지 큐는 '어떻게 보내는가(지금이냐 나중이냐, 한 명이냐 여럿이냐)'입니다. 이벤트를 큐로 실어 나를 수도 있고, 이벤트가 아닌 작업 지시를 큐에 넣을 수도 있습니다.",
  combinesWith: [
    {
      slug: "event-driven",
      note: "이벤트를 실어 나르는 수단으로 쓰입니다. 다만 큐에 들어가는 것이 전부 이벤트는 아닙니다.",
    },
    {
      slug: "request-response",
      note: "요청은 바로 접수 응답을 주고, 실제 처리는 큐로 넘기는 조합이 흔합니다.",
    },
    {
      slug: "serverless",
      note: "큐 메시지를 트리거로 함수가 깨어나는 구성이 자연스럽습니다.",
    },
    {
      slug: "saga",
      note: "단계 사이의 전달 수단으로 쓰입니다.",
    },
    {
      slug: "pipeline",
      note: "단계와 단계 사이를 큐로 이으면 각 단계를 따로 확장할 수 있습니다.",
    },
  ],

  why: {
    scenario:
      "OMS에 정산 보고서 생성 기능이 있습니다. 한 달치 주문을 집계해 엑셀로 만드는데 3분쯤 걸립니다. 지금은 사용자가 버튼을 누르면 그 자리에서 처리하고, 브라우저는 3분을 기다립니다. 타임아웃이 나는 경우도 있고, 월말에 여러 사람이 동시에 누르면 서버가 멈춥니다. 그리고 쇼핑몰에서 주문이 한꺼번에 몰리는 시간대에는 주문 수신 API 자체가 느려집니다.",
    painPoints: [
      {
        title: "처리 시간이 응답 시간이 됩니다",
        detail:
          "3분 걸리는 일을 요청·응답으로 처리하면 사용자가 3분을 기다립니다. 브라우저와 중간 장비의 타임아웃에 걸리기도 하고, 새로고침하면 처음부터 다시 시작됩니다.",
      },
      {
        title: "순간 부하를 그대로 받습니다",
        detail:
          "한꺼번에 들어온 요청을 전부 동시에 처리하려다 서버가 무너집니다. 실제로는 '지금 당장'이 아니라 '곧'이면 되는 일인데도 그렇습니다.",
      },
      {
        title: "받는 쪽이 죽으면 요청이 사라집니다",
        detail:
          "처리 서버를 재시작하는 동안 들어온 요청은 그냥 실패합니다. 다시 보내 달라고 할 수 없는 요청도 있습니다.",
      },
      {
        title: "무거운 처리가 가벼운 처리를 막습니다",
        detail:
          "보고서 생성이 서버 자원을 점유하면 주문 조회까지 느려집니다. 전혀 다른 성격의 일이 같은 자원을 두고 경쟁합니다.",
      },
    ],
    resolution:
      "요청을 받으면 '접수했습니다'만 응답하고, 실제 작업은 메시지로 만들어 큐에 넣습니다. 별도의 처리기(워커)가 큐에서 꺼내 처리합니다. 그러면 세 가지가 달라집니다. ① 응답이 즉시 나갑니다. ② 순간 부하가 큐에 쌓였다가 워커의 속도대로 소화됩니다 — 부하 평준화입니다. ③ 워커가 죽어도 메시지는 큐에 남아 있어 복구 후 처리됩니다. 그리고 밀린 작업이 많으면 워커를 늘려 나눠 처리할 수 있습니다. 대신 '언제 끝났는지 어떻게 알리는가'와 '같은 메시지가 두 번 처리되면 어떻게 되는가'라는 새 문제가 생깁니다.",
  },

  components: [
    {
      name: "생산자 (Producer)",
      role:
        "할 일을 메시지로 만들어 큐에 넣습니다. 넣는 순간 자기 일은 끝납니다.",
      notResponsibleFor: [
        "처리 결과",
        "언제 처리될지",
        "누가 처리할지",
      ],
      connects: "큐에만 의존합니다. 워커의 존재를 알 필요가 없습니다.",
      inOms: "보고서 생성 요청을 받는 API, 주문 수신 API.",
    },
    {
      name: "메시지 (Message)",
      role:
        "처리에 필요한 정보를 담습니다. 워커가 이것만 보고 일할 수 있어야 합니다.",
      notResponsibleFor: ["처리 방법의 지정"],
      connects:
        "생산자와 워커가 공유하는 유일한 것입니다. 형식이 바뀌면 양쪽이 영향을 받습니다.",
      inOms: "{ jobId, type: \"MONTHLY_SETTLEMENT\", year, month, requestedBy }",
    },
    {
      name: "큐 (Queue)",
      role:
        "메시지를 보관하고 전달합니다. 보내는 쪽과 받는 쪽의 속도 차이를 흡수하는 완충 장치입니다.",
      notResponsibleFor: ["업무 판단", "처리 성공 보장"],
      connects:
        "생산자가 넣고 워커가 꺼냅니다. 꺼낸 메시지는 처리가 확인될 때까지 보통 보이지 않게 숨겨집니다.",
      inOms: "보고서 작업 큐, 주문 처리 큐.",
    },
    {
      name: "워커 (Consumer / Worker)",
      role:
        "큐에서 메시지를 꺼내 처리하고, 끝나면 큐에 완료를 알립니다.",
      notResponsibleFor: ["생산자에게 결과를 직접 전달하는 일"],
      connects:
        "여러 개를 둘 수 있습니다. Microsoft가 설명하는 경쟁 소비자 구성에서는 같은 큐의 메시지를 여러 워커가 나눠 가집니다.",
      inOms: "보고서 생성 워커, 주문 처리 워커.",
    },
    {
      name: "완료 확인 (Acknowledgement)",
      role:
        "처리가 끝났음을 큐에 알립니다. 이것이 없으면 메시지가 다시 전달됩니다.",
      notResponsibleFor: [],
      connects:
        "확인 전에 워커가 죽으면 메시지가 되살아나 다른 워커가 처리합니다. 유실을 막는 장치이자 중복의 원인입니다.",
      inOms: "보고서 저장이 끝난 뒤 메시지를 삭제합니다.",
    },
    {
      name: "실패 메시지 보관함 (Dead-letter)",
      role:
        "반복해서 실패하는 메시지를 따로 모읍니다.",
      notResponsibleFor: ["자동 복구"],
      connects:
        "일정 횟수 이상 실패한 메시지를 여기로 옮겨 큐가 막히지 않게 합니다.",
      inOms: "형식이 깨진 주문 메시지, 존재하지 않는 상품을 참조하는 작업.",
    },
  ],

  diagram: {
    runtimeHeading: "한 작업은 한 번에 한 워커가 처리합니다.",
    dependencyHeading: "API와 워커는 서로를 직접 호출하지 않고 큐에 연결합니다.",
    cols: 4,
    rows: 4,
    nodes: [
      {
        icon: "api",
        id: "api",
        label: "보고서 요청 API",
        shortLabel: "보고서 API",
        sublabel: "생산자",
        kind: "inbound",
        col: 0,
        row: 1,
        detail:
          "요청을 받아 작업 메시지를 만들고 큐에 넣은 뒤, 즉시 '접수되었습니다 + 작업 번호'로 응답합니다. 3분을 기다리지 않습니다.",
      },
      {
        icon: "queue",
        id: "queue",
        label: "작업 큐",
        sublabel: "완충 장치",
        kind: "core",
        col: 1,
        row: 1,
        detail:
          "순간에 몰린 요청이 여기 쌓였다가 워커의 속도대로 소화됩니다. 이것이 부하 평준화입니다. 큐 길이는 그 자체로 중요한 지표입니다 — 계속 늘어나면 워커가 부족하다는 신호입니다.",
      },
      {
        icon: "worker",
        id: "w1",
        label: "워커 1",
        sublabel: "경쟁 소비자",
        kind: "outbound",
        col: 2,
        row: 0,
        detail:
          "같은 큐에서 메시지를 꺼냅니다. 한 메시지는 워커 하나만 가져갑니다 — 구독자 모두에게 복사해 보내는 발행-구독과 다른 점입니다.",
      },
      {
        icon: "worker",
        id: "w2",
        label: "워커 2",
        sublabel: "확장 단위",
        kind: "outbound",
        col: 2,
        row: 1,
        detail:
          "밀린 작업이 많으면 워커를 늘리는 것만으로 처리량이 늘어납니다. 생산자도 큐도 바꾸지 않습니다.",
      },
      {
        icon: "worker",
        id: "w3",
        label: "워커 3",
        sublabel: "나중에 추가",
        kind: "outbound",
        col: 2,
        row: 2,
        detail:
          "월말에만 띄우고 평소에는 내릴 수 있습니다. 처리 능력을 수요에 맞춰 조절하는 지점입니다.",
      },
      {
        icon: "bad",
        id: "dlq",
        label: "실패 보관함",
        shortLabel: "실패 보관",
        sublabel: "dead-letter",
        kind: "store",
        col: 2,
        row: 3,
        detail:
          "반복 실패하는 메시지를 여기로 옮깁니다. 이 장치가 없으면 처리할 수 없는 메시지 하나가 계속 재시도되면서 큐 전체를 막습니다.",
      },
      {
        icon: "repo",
        id: "store",
        label: "작업 결과 저장소",
        shortLabel: "작업 결과",
        sublabel: "상태 + 결과물",
        kind: "store",
        col: 3,
        row: 1,
        detail:
          "진행 상태와 완성된 파일을 보관합니다. 생산자에게 직접 돌려줄 수 없으므로, 결과를 조회할 수 있는 자리가 반드시 필요합니다.",
      },
      {
        icon: "client",
        id: "client",
        label: "사용자 화면",
        sublabel: "상태 조회",
        kind: "external",
        col: 3,
        row: 3,
        detail:
          "작업 번호로 진행 상태를 확인합니다. 비동기로 바꾸면 '언제 끝났는지 어떻게 알리는가'를 반드시 설계해야 합니다.",
      },
    ],
    groups: [
      {
        shortLabel: "워커",
        label: "같은 큐에서 경쟁 — 한 메시지는 한 워커에게만",
        fromCol: 2,
        toCol: 2,
        fromRow: 0,
        toRow: 2,
        tone: "outbound",
      },
    ],
    runtimeEdges: [
      { from: "api", to: "queue", kind: "async", label: "① 작업 적재" },
      { from: "queue", to: "w1", kind: "async" },
      { from: "queue", to: "w2", kind: "async", label: "② 꺼내기" },
      { from: "queue", to: "w3", kind: "async" },
      { from: "w2", to: "store", kind: "runtime", label: "③ 결과 저장" },
      { from: "w2", to: "queue", kind: "runtime", label: "완료 확인" },
      { from: "queue", to: "dlq", kind: "async", label: "반복 실패 시" },
      { from: "client", to: "store", kind: "runtime", label: "④ 상태 조회" },
    ],
    dependencyEdges: [
      { from: "api", to: "queue", kind: "dependency", label: "메시지 형식에 의존" },
      { from: "w1", to: "queue", kind: "dependency" },
      { from: "w2", to: "queue", kind: "dependency" },
      { from: "w3", to: "queue", kind: "dependency" },
    ],
    runtimeNote:
      "요청이 들어오면 메시지만 큐에 넣고 즉시 응답합니다. 처리는 그 뒤에 워커의 속도로 일어나고, 결과는 저장소에 남습니다. 사용자는 작업 번호로 상태를 조회합니다. 주목할 점은 큐에서 워커로 가는 선이 셋인데 한 메시지는 그중 하나만 받는다는 것입니다 — 일을 나누어 처리하는 구성이고, 모두에게 복사해 보내는 발행-구독과는 다릅니다. 이 둘을 섞어 쓰면 '왜 한 워커만 처리하지?' 또는 '왜 세 번 처리됐지?' 같은 혼란이 생깁니다.",
    dependencyNote:
      "생산자와 워커가 서로를 모릅니다. 양쪽 다 큐와 메시지 형식에만 의존하므로, 워커를 늘리거나 교체해도 생산자는 바뀌지 않고 그 반대도 마찬가지입니다. 그래서 둘을 다른 팀이 다른 주기로 배포할 수 있습니다. 대신 메시지 형식이 유일한 연결점이 되고, 그것이 바뀌면 양쪽이 함께 영향을 받습니다 — 특히 배포 시점이 어긋나면 새 형식 메시지를 옛 워커가 받는 구간이 생기므로, 형식 변경은 양쪽이 모두 이해할 수 있는 기간을 두고 해야 합니다.",
    altText:
      "왼쪽에 보고서 요청 API(생산자)가 있고, 그 오른쪽에 작업 큐가 있습니다. 큐 오른쪽에 워커 1, 2, 3이 경쟁 소비자로 묶여 있고 그 아래에 실패 보관함이 있습니다. 가장 오른쪽에 작업 결과 저장소와 사용자 화면이 있으며, 사용자는 저장소에서 상태를 조회합니다.",
  },

  flow: [
    {
      action: "보고서 작업 등록",
      trace: [["api", "queue"]],
      id: "mq1",
      title: "요청을 접수하고 메시지를 적재",
      actor: "API",
      what: "작업 번호를 만들고 메시지를 큐에 넣은 뒤 즉시 응답합니다.",
      data: "202 Accepted + 작업 번호 + 상태 조회 경로.",
      codeLocation: "api/ReportController.java",
      failure:
        "작업 기록 저장과 큐 적재가 한 트랜잭션이 아닙니다. 기록만 남고 메시지가 안 들어가면 작업이 영원히 '대기 중'으로 남고, 반대면 조회할 수 없는 작업이 처리됩니다. 이벤트 기반에서와 같은 아웃박스 문제이고, 같은 방식으로 다룹니다.",
      highlight: "api",
    },
    {
      action: "대기 중인 작업 보관",
      trace: [],
      id: "mq2",
      title: "큐가 메시지를 보관",
      actor: "큐",
      what: "워커가 가져갈 때까지 메시지를 유지합니다.",
      data: "메시지 + 재시도 횟수 같은 메타데이터.",
      codeLocation: "브로커 설정 — 코드가 아님",
      failure:
        "큐가 무한히 쌓이면 메모리나 디스크가 한계에 닿습니다. 큐 길이에 경보를 걸어야 하고, 길이가 계속 늘어난다는 것은 워커를 늘리거나 유입을 줄여야 한다는 신호입니다.",
      highlight: "queue",
    },
    {
      action: "워커 2가 작업 수신",
      trace: [["queue", "w2"]],
      id: "mq3",
      title: "워커가 메시지를 꺼냄",
      actor: "워커",
      what: "메시지를 가져가고, 그 동안 다른 워커에게는 보이지 않게 됩니다.",
      data: "메시지 → 워커 메모리.",
      codeLocation: "worker/ReportWorker.java",
      failure:
        "Microsoft가 경쟁 소비자 패턴의 고려사항으로 드는 것 중 하나가 메시지 순서입니다 — 소비자 인스턴스들이 메시지를 받는 순서는 보장되지 않으며 생성된 순서를 반영하지도 않습니다. 순서가 중요한 작업이라면 이 구성이 그대로는 맞지 않고, 같은 키의 메시지를 한 워커가 처리하도록 따로 설계해야 합니다.",
      highlight: "w2",
    },
    {
      action: "결과 기록",
      trace: [["w2", "store"]],
      id: "mq4",
      title: "처리하고 결과를 저장",
      actor: "워커",
      what: "집계하고 파일을 만들어 저장소에 올리고, 작업 상태를 '완료'로 바꿉니다.",
      data: "결과 파일 + 상태 갱신.",
      codeLocation: "worker/ReportWorker.java",
      failure:
        "처리 도중 워커가 죽으면 완료 확인이 안 되므로 메시지가 되살아나 다시 처리됩니다. 유실을 막는 장치이지만 그래서 같은 작업이 두 번 실행될 수 있습니다. 보고서 생성처럼 덮어쓰기가 안전한 작업은 괜찮지만, 재고 차감이나 메일 발송은 그렇지 않습니다 — 멱등 처리가 필요한 이유입니다.",
      highlight: "store",
    },
    {
      action: "완료 확인",
      trace: [["w2", "queue"]],
      id: "mq5",
      title: "완료를 확인하고 메시지를 제거",
      actor: "워커 → 큐",
      what: "처리가 끝났음을 알려 메시지를 지웁니다.",
      data: "ack.",
      codeLocation: "worker/ReportWorker.java",
      failure:
        "결과는 저장했는데 확인 전에 죽는 틈이 있습니다. 그러면 메시지가 되살아나 같은 작업이 다시 돕니다. 이 틈은 없앨 수 없으므로 '두 번 실행돼도 결과가 같게' 만드는 쪽으로 설계합니다.",
      highlight: "queue",
    },
    {
      action: "반복 실패한 경우",
      trace: [["queue", "dlq"]],
      id: "mq6",
      title: "반복 실패 메시지는 따로 보관",
      actor: "큐",
      what: "일정 횟수 이상 실패한 메시지를 실패 보관함으로 옮깁니다.",
      data: "메시지 + 실패 이력.",
      codeLocation: "큐 설정",
      failure:
        "이 장치가 없으면 처리할 수 없는 메시지 하나가 무한 재시도되면서 큐를 막습니다. Microsoft도 경쟁 소비자 패턴에서 이런 메시지를 다루는 문제를 고려사항으로 듭니다. 그리고 보관함에 쌓인 메시지를 아무도 보지 않으면 조용히 작업이 누락되므로, 여기에도 경보가 필요합니다.",
      highlight: "dlq",
    },
    {
      action: "진행 상태 조회",
      trace: [["client", "store"]],
      id: "mq7",
      title: "사용자가 상태를 조회",
      actor: "사용자 화면",
      what: "작업 번호로 진행 상태와 결과를 확인합니다.",
      data: "작업 상태 + 결과 파일 링크.",
      codeLocation: "api/JobStatusController.java",
      failure:
        "비동기로 바꾸면 반드시 필요한 부분인데 자주 빠뜨립니다. 상태 조회 경로가 없으면 사용자는 끝났는지 알 방법이 없고, 결국 '다시 요청하기'를 반복해 큐가 같은 작업으로 채워집니다.",
      highlight: "client",
    },
  ],

  directory: {
    tree: [
      { path: "api", depth: 0, kind: "dir", note: "접수와 조회" },
      { path: "ReportController.java", depth: 1, kind: "file" },
      { path: "JobStatusController.java", depth: 1, kind: "file", note: "빠뜨리기 쉬움" },
      { path: "messages", depth: 0, kind: "dir", note: "공유 계약" },
      { path: "GenerateReportJob.java", depth: 1, kind: "file" },
      { path: "worker", depth: 0, kind: "dir", note: "별도 배포 단위" },
      { path: "ReportWorker.java", depth: 1, kind: "file" },
      { path: "JobStateStore.java", depth: 1, kind: "file", note: "진행 상태" },
      { path: "report", depth: 0, kind: "dir", note: "실제 업무 로직" },
      { path: "SettlementReportService.java", depth: 1, kind: "file" },
    ],
    rationale: [
      {
        title: "worker/가 api/와 분리된 이유",
        detail:
          "둘은 보통 다른 프로세스로 뜹니다. API는 요청 수에 맞춰, 워커는 밀린 작업 양에 맞춰 각각 늘립니다. 폴더가 나뉘어 있으면 무엇이 어느 프로세스로 배포되는지 분명해집니다.",
      },
      {
        title: "messages/가 독립 모듈인 이유",
        detail:
          "메시지 형식이 생산자와 워커의 유일한 연결점입니다. 한쪽 안에 두면 다른 쪽이 그 전체에 의존하게 됩니다. 별도로 두면 형식 변경의 영향 범위가 드러납니다.",
      },
      {
        title: "report/에 업무 로직을 따로 두는 이유",
        detail:
          "워커는 '메시지를 꺼내 호출하고 확인하는' 껍데기여야 합니다. 집계 로직이 워커 안에 있으면 큐 없이는 테스트할 수 없고, 나중에 같은 로직을 동기 경로에서 쓸 수도 없습니다.",
      },
      {
        title: "JobStatusController가 꼭 필요한 이유",
        detail:
          "비동기로 바꾸는 순간 '결과를 어떻게 돌려주는가'가 새 문제가 됩니다. 상태 조회 경로가 없으면 사용자는 끝났는지 알 수 없고, 결국 다시 요청하기를 반복해 큐가 같은 작업으로 채워집니다. 이 파일이 없는 비동기 전환은 미완성입니다.",
      },
    ],
    alternatives:
      "결과를 알리는 방법이 몇 가지입니다. ① 사용자가 주기적으로 상태를 조회하는 방식 — Microsoft의 비동기 요청-응답 패턴이 다루는 구성으로, 접수 시 상태 조회 위치를 알려 주고 클라이언트가 확인합니다. 가장 단순하고 중간 장비의 제약도 적습니다. ② 서버가 밀어 주는 방식(웹소켓, 서버 전송 이벤트) — 즉시성은 좋지만 연결 관리가 필요합니다. ③ 완료 시 콜백을 호출하거나 메일을 보내는 방식 — 사용자가 화면을 떠나도 되는 긴 작업에 맞습니다. 그리고 큐 자체도 선택지가 있습니다. 메시지를 꺼내면 사라지는 전통적인 큐와, 로그에 기록되어 여러 소비자가 각자 위치를 관리하며 읽는 스트림 방식이 성격이 다릅니다 — 일을 나누어 처리하려면 전자, 같은 데이터를 여러 용도로 읽으려면 후자가 맞습니다.",
    caveat:
      "큐를 넣었다고 문제가 해결되는 것이 아니라 옮겨 가는 것입니다. 네 가지를 확인하세요. ① 결과를 알릴 경로가 있는가 — 없으면 사용자가 알 방법이 없습니다. ② 두 번 처리돼도 안전한가 — 완료 확인 전에 죽는 틈은 없앨 수 없습니다. ③ 반복 실패하는 메시지가 큐를 막지 않는가 — 보관함과 경보가 필요합니다. ④ 큐 길이를 보고 있는가 — 계속 늘어나는 큐는 장애가 천천히 진행되는 모습입니다. 넷 다 큐를 넣는 날 함께 해야 하고, 나중에 붙이기 어렵습니다.",
  },

  code: {
    intro:
      "두 가지를 봅니다. ① 접수와 처리를 나누고 상태를 추적하는 법 — 작업 기록, 즉시 응답, 상태 조회. ② 워커가 중복 처리와 실패를 다루는 법 — 멱등 처리와 재시도 한도. 큐는 인터페이스로 두고 메모리 구현을 써서, 브로커 없이도 동작을 확인할 수 있게 했습니다.",

    howToRun:
      "메모리 큐로 돌아갑니다. 중복 처리를 확인하려면 워커가 완료 확인을 하기 전에 예외를 던져 보세요 — 메시지가 되살아나 다시 처리되지만, 멱등 처리 덕분에 결과가 하나만 남아야 합니다.",
    omitted: [
      "실제 브로커 연동 — 제품마다 API와 보장이 다릅니다",
      "작업 기록과 큐 적재의 원자성 — 아웃박스 패턴이 필요합니다",
      "워커 수 자동 조절",
      "메시지 형식 버전 관리",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상. 큐는 인터페이스로 추상화했습니다.",
        files: [
      {
        path: "api/ReportController.java",
        treePaths: ["api/ReportController.java", "api/JobStatusController.java"],
        lang: "java",
        does:
          "보고서 생성을 접수하고 즉시 작업 번호를 돌려줍니다. 상태 조회 경로도 함께 제공합니다.",
        connects:
          "작업 기록을 저장하고 messages/의 GenerateReportJob을 큐에 넣습니다.",
        principle:
          "202 Accepted와 Location 헤더가 핵심입니다. '처리했다'가 아니라 '접수했고 여기서 확인하라'는 응답이고, Microsoft의 비동기 요청-응답 패턴이 설명하는 형태입니다. 그리고 작업 기록을 먼저 저장한 뒤 큐에 넣는 순서를 보세요 — 반대면 워커가 기록보다 먼저 처리를 시작해 '존재하지 않는 작업'을 갱신하려 할 수 있습니다. 다만 이 순서로도 기록만 남고 메시지가 안 들어가는 경우는 남으므로, 실제로는 아웃박스가 필요합니다.",
        production:
          "같은 사용자가 같은 조건으로 여러 번 요청하면 큐가 중복 작업으로 채워집니다. 진행 중인 동일 작업이 있으면 새로 만들지 않고 기존 작업 번호를 돌려주는 처리가 필요합니다.",
        highlightLines: [21, 23, 24, 27, 28, 29],
        highlightNote:
          "작업을 큐에 넣고 바로 접수 응답을 돌려주는 자리입니다. 처리 완료가 아닙니다.",
        code: `package com.example.oms.api;

import com.example.oms.messages.GenerateReportJob;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.net.URI;

@RestController
@RequestMapping("/reports")
public class ReportController {
    private final JobStateStore jobs;
    private final MessageQueue queue;

    @PostMapping("/settlement")
    public ResponseEntity<Void> request(@RequestBody SettlementRequest req) {
        String jobId = JobId.generate();

        // 기록을 먼저 남긴다.
        // 반대 순서면 워커가 기록보다 먼저 처리를 시작해
        // "존재하지 않는 작업"을 갱신하려 할 수 있다.
        jobs.create(jobId, "PENDING", req.year(), req.month());

        queue.send("report-jobs", new GenerateReportJob(
                jobId, req.year(), req.month(), req.requestedBy()));

        // "처리했다"가 아니라 "접수했고 여기서 확인하라".
        return ResponseEntity
                .accepted()                                   // 202
                .location(URI.create("/jobs/" + jobId))       // 조회 경로
                .build();
    }
}

// ── api/JobStatusController.java ──────────────────────────
// 비동기로 바꾸면 반드시 필요한데 자주 빠뜨리는 부분.
// 없으면 사용자는 끝났는지 알 수 없고,
// 결국 "다시 요청하기"를 반복해 큐가 같은 작업으로 채워진다.

@RestController
@RequestMapping("/jobs")
class JobStatusController {
    private final JobStateStore jobs;

    @GetMapping("/{jobId}")
    public JobStatusResponse status(@PathVariable String jobId) {
        JobState state = jobs.find(jobId);
        return new JobStatusResponse(
                state.status(),          // PENDING / RUNNING / DONE / FAILED
                state.progressPercent(),
                state.resultUrl(),       // 완료 시에만 채워진다
                state.failureReason());  // 실패 시에만
    }
}`,
      },
      {
        path: "worker/ReportWorker.java",
        lang: "java",
        does:
          "큐에서 작업을 꺼내 처리하고 완료를 확인합니다. 중복 처리와 반복 실패를 다룹니다.",
        connects:
          "report/의 SettlementReportService를 호출합니다. 업무 로직은 워커 밖에 있습니다.",
        principle:
          "세 가지를 보세요. ① 중복 검사 — 완료 확인 전에 죽는 틈은 없앨 수 없으므로 같은 작업이 두 번 올 수 있습니다. 이미 완료된 작업이면 바로 확인하고 넘어갑니다. ② 완료 확인의 위치 — 처리가 다 끝난 뒤에만 ack합니다. 먼저 ack하면 빠르지만 처리 중 죽었을 때 작업이 사라집니다. ③ 재시도 한도 — 일정 횟수를 넘으면 실패 보관함으로 보냅니다. 이것이 없으면 처리할 수 없는 메시지 하나가 무한 재시도되며 큐를 막습니다. 그리고 워커 자체는 얇습니다 — 집계 로직은 report/에 있어서 큐 없이도 테스트할 수 있습니다.",
        production:
          "오래 걸리는 작업은 처리 중에 메시지가 되살아날 수 있으므로, 처리 시간이 긴 경우 가시성 시간을 연장하는 처리가 필요합니다. 그리고 진행률을 주기적으로 갱신해야 사용자가 멈춘 것인지 진행 중인지 알 수 있습니다.",
        highlightLines: [19, 20, 21, 42, 43, 44, 45, 48],
        highlightNote:
          "완료된 작업은 건너뛰고, 반복해서 실패한 메시지는 별도 큐로 옮깁니다.",
        code: `package com.example.oms.worker;

import com.example.oms.messages.GenerateReportJob;
import com.example.oms.report.SettlementReportService;

public class ReportWorker {
    private static final int MAX_ATTEMPTS = 3;

    private final MessageQueue queue;
    private final JobStateStore jobs;
    private final SettlementReportService reportService;

    public void handle(ReceivedMessage<GenerateReportJob> received) {
        GenerateReportJob job = received.body();

        // 완료 확인 전에 죽는 틈은 없앨 수 없다.
        // 그래서 같은 작업이 두 번 올 수 있다.
        // 이미 끝난 작업이면 다시 하지 않는다.
        if (jobs.isDone(job.jobId())) {
            queue.acknowledge(received);
            return;
        }

        try {
            jobs.updateStatus(job.jobId(), "RUNNING");

            // 업무 로직은 워커 밖에 있다.
            // 덕분에 큐 없이도 테스트할 수 있다.
            ReportResult result = reportService.generate(
                    job.year(), job.month(),
                    percent -> jobs.updateProgress(job.jobId(), percent));

            jobs.markDone(job.jobId(), result.fileUrl());

            // 처리가 다 끝난 뒤에만 확인한다.
            // 먼저 확인하면 빠르지만, 처리 중 죽었을 때 작업이 사라진다.
            queue.acknowledge(received);

        } catch (Exception e) {
            // 재시도 한도가 없으면 처리할 수 없는 메시지 하나가
            // 무한 재시도되며 큐 전체를 막는다.
            if (received.attemptCount() >= MAX_ATTEMPTS) {
                jobs.markFailed(job.jobId(), e.getMessage());
                queue.sendToDeadLetter(received, e.getMessage());
                queue.acknowledge(received);
            } else {
                // 확인하지 않으면 메시지가 되살아나 다시 전달된다.
                queue.retryLater(received, backoffOf(received.attemptCount()));
            }
        }
    }
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript",
        stack: "Node.js 20+ · Express 5",
        files: [
      {
        path: "api/reportRoutes.js",
        lang: "javascript",
        does:
          "같은 접수·조회 흐름을 Express로 구현합니다.",
        connects:
          "jobStore와 queue를 주입받습니다. 처리 로직을 모릅니다.",
        principle:
          "진행 중인 동일 작업을 찾아 재사용하는 부분을 보세요. 비동기로 바꾸면 사용자가 '아직 안 끝났나?' 하며 버튼을 다시 누르는 일이 흔하고, 그때마다 새 작업을 만들면 큐가 같은 작업으로 채워집니다. 이것은 멱등성과는 조금 다른 문제입니다 — 중복 메시지를 거르는 것이 아니라 중복 작업이 생기지 않게 막는 것이고, 접수 단계에서 처리해야 합니다.",
        production:
          "작업 기록 저장과 큐 적재가 한 트랜잭션이 아니므로 아웃박스가 필요합니다. 그리고 동일 작업 검사와 생성 사이의 경쟁 조건을 유니크 제약으로 막아야 합니다.",
        highlightLines: [13, 14, 15],
        highlightNote:
          "같은 작업이 이미 돌고 있으면 새로 만들지 않는 부분입니다.",
        code: `'use strict';

const express = require('express');

function createReportRoutes({ jobStore, queue }) {
  const router = express.Router();

  router.post('/reports/settlement', async (req, res) => {
    const { year, month } = req.body;

    // 사용자가 "아직인가?" 하며 버튼을 다시 누르는 일이 흔하다.
    // 그때마다 새 작업을 만들면 큐가 같은 작업으로 채워진다.
    const running = await jobStore.findRunning({ type: 'settlement', year, month });
    if (running) {
      return res.status(202).location('/jobs/' + running.id).end();
    }

    const jobId = await jobStore.create({
      type: 'settlement', year, month, status: 'PENDING',
    });

    await queue.send('report-jobs', { jobId, year, month });

    // "처리했다"가 아니라 "접수했고 여기서 확인하라".
    res.status(202).location('/jobs/' + jobId).end();
  });

  router.get('/jobs/:jobId', async (req, res) => {
    const job = await jobStore.find(req.params.jobId);
    if (!job) return res.status(404).json({ error: 'JOB_NOT_FOUND' });

    res.json({
      status: job.status,
      progress: job.progress ?? 0,
      resultUrl: job.status === 'DONE' ? job.resultUrl : null,
      failureReason: job.status === 'FAILED' ? job.failureReason : null,
    });
  });

  return router;
}

module.exports = { createReportRoutes };`,
      },
      {
        path: "worker/reportWorker.js",
        lang: "javascript",
        does:
          "큐에서 꺼내 처리하는 워커 루프입니다.",
        connects:
          "reportService를 호출하고 jobStore에 상태를 남깁니다.",
        principle:
          "루프 안에서 한 번에 하나씩 처리하고, 실패하면 재시도 횟수에 따라 다르게 다룹니다. 지수 백오프에 무작위 값을 섞는 부분을 보세요 — 여러 워커가 동시에 실패했다가 같은 시각에 재시도하면 하류 시스템을 다시 쓰러뜨립니다. 그리고 큐가 비었을 때 잠깐 기다리는 것도 의도적입니다. 쉬지 않고 조회하면 브로커에 불필요한 부하를 줍니다.",
        production:
          "워커를 여러 개 띄우면 같은 작업을 동시에 꺼내지 않도록 큐가 보장해 주어야 합니다. 그리고 종료 신호를 받았을 때 처리 중인 작업을 마치고 나가는 처리(graceful shutdown)가 없으면, 배포 때마다 작업이 중간에 끊겨 재처리됩니다.",
        highlightLines: [29, 30, 31, 32],
        highlightNote:
          "작업 상태를 진행 중으로 바꾸고 진척을 남기는 부분입니다.",
        code: `'use strict';

function createReportWorker({ queue, jobStore, reportService }) {
  const MAX_ATTEMPTS = 3;
  let running = true;

  async function runLoop() {
    while (running) {
      const message = await queue.receive('report-jobs');
      if (!message) {
        // 쉬지 않고 조회하면 브로커에 불필요한 부하를 준다.
        await sleep(500);
        continue;
      }
      await handle(message);
    }
  }

  async function handle(message) {
    const { jobId, year, month } = message.body;

    // 같은 작업이 두 번 올 수 있다.
    const job = await jobStore.find(jobId);
    if (!job || job.status === 'DONE') {
      return queue.acknowledge(message);
    }

    try {
      await jobStore.update(jobId, { status: 'RUNNING' });
      const result = await reportService.generate(year, month, (p) =>
        jobStore.update(jobId, { progress: p }));
      await jobStore.update(jobId, { status: 'DONE', resultUrl: result.url });
      await queue.acknowledge(message);

    } catch (err) {
      if (message.attemptCount >= MAX_ATTEMPTS) {
        await jobStore.update(jobId, { status: 'FAILED', failureReason: err.message });
        await queue.sendToDeadLetter(message, err.message);
        await queue.acknowledge(message);
      } else {
        // 여러 워커가 동시에 실패했다가 같은 시각에 재시도하면
        // 하류 시스템을 다시 쓰러뜨린다. 무작위 값을 섞는다.
        const base = 1000 * 2 ** message.attemptCount;
        await queue.retryLater(message, base + Math.random() * 1000);
      }
    }
  }

  return { runLoop, stop: () => { running = false; } };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = { createReportWorker };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "backlog-grows",
      label: "처리 지연",
      trigger:
        "월말에 큐가 계속 쌓여 보고서가 몇 시간씩 늦게 나옵니다.",
      before:
        "워커 두 개가 큐를 소비하고 있습니다.",
      impactPoint: "워커가 병목이고 DB에 여유가 있는지 확인한 뒤, 대기 시간에 맞춰 워커 수를 늘립니다.",
      touched: [
        {
          path: "배포 설정",
          why: "워커 인스턴스를 늘립니다.",
        },
      ],
      untouched: [
        {
          path: "api/, worker/ 코드",
          why: "경쟁 소비자 구성에서는 워커를 늘리는 것만으로 처리량이 늘어납니다.",
        },
      ],
      caveat:
        "워커를 늘리면 처리량이 늘어나는 것은 맞지만 한계가 있습니다. ① 하류 병목 — 워커 열 개가 동시에 DB에 큰 집계 쿼리를 날리면 DB가 먼저 무너집니다. 큐에서 바로 막히던 것이 DB에서 막히게 될 뿐입니다. ② 순서 — 워커를 늘릴수록 처리 순서가 흐트러집니다. Microsoft도 경쟁 소비자 패턴에서 소비자들이 메시지를 받는 순서가 보장되지 않는다는 점을 고려사항으로 듭니다. 보고서 생성처럼 서로 독립적인 작업은 괜찮지만, 같은 주문에 대한 연속 작업이라면 문제가 됩니다. ③ 자원 — 워커가 메모리를 많이 쓰는 작업이라면 늘릴 수 있는 수에 물리적 한계가 있습니다. 그래서 '워커를 늘린다'는 답을 쓰기 전에 큐가 쌓이는 원인이 유입량인지 처리 속도인지를 먼저 봐야 합니다.",
      condition:
        "작업들이 서로 독립적이고, 하류 시스템이 늘어난 동시 처리를 감당할 것.",
      versus:
        "동기 처리였다면 요청이 몰릴 때 그냥 실패했을 것입니다. 큐는 실패를 지연으로 바꿔 줍니다 — 다만 지연이 너무 길면 그것도 실패입니다.",
    },
    {
      id: "poison-message",
      label: "반복 실패",
      trigger:
        "형식이 깨진 메시지 하나가 계속 실패하면서 큐의 처리가 멈췄습니다.",
      before:
        "워커가 실패하면 메시지를 되돌려 재시도합니다.",
      impactPoint: "재시도 횟수를 제한하고 복구할 수 없는 메시지를 실패 보관 큐로 분리합니다.",
      touched: [
        {
          path: "worker/ReportWorker",
          why: "재시도 횟수를 확인하고 한도를 넘으면 보관함으로 보냅니다.",
        },
        {
          path: "큐 설정",
          why: "실패 보관함과 경보를 설정합니다.",
        },
      ],
      untouched: [
        {
          path: "api/",
          why: "접수 쪽은 영향이 없습니다.",
        },
      ],
      caveat:
        "재시도 한도만 넣으면 끝이 아닙니다. 실패 보관함에 메시지가 쌓이는데 아무도 보지 않으면, 큐는 안 막히지만 작업이 조용히 누락됩니다. 사용자는 '요청했는데 아무 일도 안 일어났다'고 느끼고, 로그를 뒤져야 원인을 압니다. 그래서 보관함 길이에 경보를 걸고, 작업 상태를 FAILED로 명확히 남겨 사용자가 조회했을 때 알 수 있게 해야 합니다. 그리고 재시도 한도를 정할 때는 실패의 성격을 구분해야 합니다 — 일시적인 네트워크 오류는 재시도할 가치가 있지만, 형식이 깨진 메시지는 몇 번을 해도 같습니다. 가능하면 처음 꺼낼 때 형식을 검증해 복구 불가능한 실패를 즉시 보관함으로 보내는 편이 낫습니다.",
      condition:
        "실패를 '재시도하면 될 것'과 '안 될 것'으로 구분할 수 있을 것.",
      versus:
        "동기 처리였다면 그 요청만 실패하고 끝납니다. 큐에서는 하나의 나쁜 메시지가 뒤의 모든 작업을 막을 수 있어서, 격리 장치가 더 중요합니다.",
    },
    {
      id: "need-ordering",
      label: "순서 역전",
      trigger:
        "주문 상태 변경을 큐로 처리했더니, '배송 완료' 다음에 '배송 시작'이 처리되는 일이 생겼습니다.",
      before:
        "워커 세 개가 같은 큐에서 메시지를 나눠 가집니다.",
      impactPoint: "주문 ID가 같은 메시지끼리 순서대로 처리하고, 다른 주문은 병렬로 처리합니다.",
      touched: [
        { path: "메시지 전송 코드", why: "같은 주문의 메시지가 같은 파티션/워커로 가도록 키를 지정합니다." },
        { path: "큐 구성", why: "순서를 보장하는 구성으로 바꿉니다." },
        { path: "소비자 처리 방식", why: "같은 주문의 메시지를 동시에 실행하지 않고 재전송된 이전 버전은 건너뜁니다." },
      ],
      untouched: [
        {
          path: "업무 로직",
          why: "처리 내용 자체는 그대로입니다.",
        },
      ],
      caveat:
        "이것이 경쟁 소비자 구성의 본질적인 한계입니다. 워커를 늘려 처리량을 얻는 대신 순서를 잃습니다 — 두 가지를 동시에 최대로 가질 수 없습니다. 해법은 '전체 순서'가 아니라 '필요한 범위의 순서'만 보장하는 것입니다. 모든 메시지의 순서를 지키려면 워커가 하나여야 하지만, 같은 주문의 메시지만 순서를 지키면 되므로 주문 번호를 키로 삼아 같은 워커로 보내면 됩니다. 다른 주문끼리는 여전히 병렬로 처리됩니다. 다만 특정 주문에 메시지가 몰리면 그 워커만 바빠지는 불균형이 생길 수 있습니다. 또 다른 방법은 순서에 의존하지 않도록 메시지를 설계하는 것입니다 — 상태 전이가 아니라 '최종 상태와 그 시각'을 보내고, 받는 쪽이 더 오래된 메시지를 무시하게 하면 순서가 어긋나도 결과가 같아집니다.",
      condition:
        "순서가 필요한 범위를 식별할 수 있을 것. 보통은 엔티티 단위입니다.",
      versus:
        "동기 호출이었다면 순서가 자연히 지켜집니다. 큐는 그 보장을 포기하는 대신 처리량과 내구성을 얻는 거래입니다.",
    },
  ],

  pros: [
    {
      claim: "순간 부하를 흡수합니다",
      because:
        "요청이 몰려도 큐에 쌓였다가 워커의 속도대로 소화됩니다. 동시에 전부 처리하려다 무너지는 대신, 처리가 늦어질 뿐입니다. 실패를 지연으로 바꾸는 거래이고, 대부분의 업무에서 유리한 쪽입니다.",
      unless:
        "지연이 너무 길면 그것도 실패입니다. 큐 길이를 보지 않으면 장애가 천천히 진행되는 것을 놓칩니다.",
    },
    {
      claim: "보내는 쪽과 받는 쪽이 동시에 살아 있지 않아도 됩니다",
      because:
        "워커를 재시작하거나 배포하는 동안에도 요청은 큐에 쌓입니다. 동기 호출이었다면 그 시간 동안 들어온 요청은 전부 실패합니다.",
      unless:
        "큐 자체가 죽으면 양쪽 다 막힙니다. 큐가 새로운 단일 실패 지점이 됩니다.",
    },
    {
      claim: "처리 능력을 따로 조절할 수 있습니다",
      because:
        "워커를 늘리면 처리량이 늘어납니다. 생산자도 큐도 바꾸지 않고, 월말에만 늘렸다가 내릴 수도 있습니다. 경쟁 소비자 구성의 직접적인 이점입니다.",
      unless:
        "하류 시스템이 함께 늘지 않으면 병목이 아래로 옮겨 갈 뿐입니다. 그리고 워커를 늘릴수록 순서가 흐트러집니다.",
    },
    {
      claim: "무거운 처리가 가벼운 처리를 막지 않습니다",
      because:
        "보고서 생성이 워커 프로세스에서 돌면, API 서버의 자원은 조회 요청에 쓰입니다. 성격이 다른 일이 자원을 두고 경쟁하지 않습니다.",
      unless:
        "같은 DB를 쓴다면 거기서는 여전히 경쟁합니다. 프로세스를 나눈다고 모든 자원이 분리되지는 않습니다.",
    },
  ],

  cons: [
    {
      claim: "결과를 돌려줄 방법을 따로 만들어야 합니다",
      because:
        "요청에 대한 응답으로 결과를 줄 수 없습니다. 상태 조회 경로나 알림 수단이 필요하고, 사용자 화면도 그에 맞춰 바뀝니다. 이 작업을 빠뜨리면 사용자는 끝났는지 알 수 없어 같은 요청을 반복합니다.",
      unless:
        "결과를 알릴 필요가 없는 작업(로그 적재, 통계 집계)이라면 비용이 없습니다.",
    },
    {
      claim: "같은 메시지가 두 번 처리될 수 있습니다",
      because:
        "처리는 끝났는데 완료 확인 전에 워커가 죽는 틈이 있습니다. 그러면 메시지가 되살아나 다시 처리됩니다. 이 틈은 구조적으로 없앨 수 없으므로 모든 워커가 멱등해야 합니다.",
      unless:
        "덮어쓰기처럼 두 번 해도 결과가 같은 작업이라면 부담이 적습니다.",
    },
    {
      claim: "순서가 보장되지 않습니다",
      because:
        "워커가 여럿이면 처리 순서가 생성 순서와 달라집니다. Microsoft도 경쟁 소비자 패턴의 고려사항으로 이 점을 듭니다. 상태 전이처럼 순서가 중요한 작업은 그대로 쓸 수 없습니다.",
      unless:
        "같은 키의 메시지를 같은 워커로 보내면 그 범위에서는 순서가 지켜집니다. 또는 순서에 의존하지 않게 메시지를 설계할 수도 있습니다.",
    },
    {
      claim: "운영할 것이 늘어납니다",
      because:
        "큐 자체를 운영해야 하고, 큐 길이·실패 보관함·워커 상태를 모두 봐야 합니다. 문제가 생겼을 때 확인할 지점도 늘어납니다 — 적재됐는가, 꺼내졌는가, 처리됐는가, 확인됐는가.",
      unless:
        "관리형 큐 서비스를 쓰면 운영 부담이 줄어듭니다. 다만 모니터링은 여전히 필요합니다.",
    },
    {
      claim: "적재와 상태 기록 사이의 틈이 남습니다",
      because:
        "작업 기록 저장과 큐 적재가 한 트랜잭션이 아닙니다. 기록만 남으면 영원히 '대기 중'인 작업이 생기고, 메시지만 들어가면 조회할 수 없는 작업이 처리됩니다. 아웃박스 같은 장치가 필요합니다.",
      unless:
        "작업 기록 없이 큐만 쓰는 단순한 경우라면 이 문제가 없습니다. 대신 상태를 조회할 수 없습니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "처리가 오래 걸려 응답을 기다릴 수 없을 때",
        why: "보고서 생성, 대량 발송, 이미지 변환처럼 초 단위를 넘는 작업입니다. 접수만 응답하고 결과는 따로 알리는 것이 맞습니다.",
      },
      {
        case: "트래픽이 들쭉날쭉할 때",
        why: "큐가 완충 역할을 해서, 몰리는 순간에도 시스템이 무너지지 않고 처리가 늦어질 뿐입니다.",
      },
      {
        case: "받는 쪽의 가용성을 보장할 수 없을 때",
        why: "워커를 재시작하거나 배포하는 동안에도 요청이 유실되지 않습니다. 외부 시스템 연동처럼 상대가 불안정할 때도 유용합니다.",
      },
      {
        case: "처리 능력을 수요에 맞춰 조절하고 싶을 때",
        why: "워커 수가 곧 처리량이므로, 밀린 양을 보고 조절할 수 있습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "결과를 즉시 알아야 할 때",
        why: "재고가 있는지, 결제가 됐는지는 지금 알아야 다음을 정합니다. 큐로 넘기면 '나중에 실패를 알고 되돌리는' 복잡한 구조가 됩니다.",
      },
      {
        case: "처리가 짧고 부하가 일정할 때",
        why: "50밀리초면 끝나는 일을 큐로 보내면, 큐 운영과 상태 추적 비용만 추가됩니다.",
      },
      {
        case: "엄격한 순서가 필요한데 처리량도 필요할 때",
        why: "둘을 동시에 최대로 가질 수 없습니다. 순서가 핵심이라면 다른 설계를 먼저 검토해야 합니다.",
      },
      {
        case: "상태 조회 화면을 만들 여력이 없을 때",
        why: "결과를 알릴 수단 없이 비동기로 바꾸면, 사용자 경험이 오히려 나빠집니다.",
      },
    ],
    teamNeeds:
      "① 멱등 처리에 대한 이해 — 모든 워커가 중복 전달을 전제해야 합니다. ② 큐 모니터링 — 큐 길이, 실패 보관함 길이, 처리 지연에 경보가 필요합니다. ③ 작업 상태 모델 — PENDING/RUNNING/DONE/FAILED를 사용자에게 보여 줄 수 있어야 합니다. ④ 실패 분류 — 재시도할 실패와 즉시 포기할 실패를 구분하는 기준. ⑤ 배포 시 안전한 종료 — 처리 중인 작업을 마치고 나가지 않으면 배포 때마다 재처리가 생깁니다.",
    smallProjectCost:
      "작은 프로젝트에서도 '오래 걸리는 작업'이 하나라도 있으면 쓸 가치가 있습니다. 다만 처음부터 브로커를 도입할 필요는 없습니다 — DB 테이블을 큐로 쓰는 방법이 꽤 멀리 갑니다. 작업 테이블에 행을 넣고, 별도 프로세스가 주기적으로 '대기 중' 행을 잠가서 처리하는 방식입니다. 트랜잭션으로 묶을 수 있어 아웃박스 문제도 자연히 사라지고, 운영할 것이 늘지 않습니다. 처리량이 한계에 닿으면 그때 브로커로 옮기면 되고, 그 사이에 멱등 처리와 상태 모델은 이미 갖춰져 있습니다.",
  },

  misconceptions: [
    {
      claim: "큐를 쓰면 메시지가 유실되지 않는다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "큐가 메시지를 받은 뒤는 대체로 보장됩니다. 문제는 그 앞뒤입니다. 앞 — 작업 기록 저장과 큐 적재가 한 트랜잭션이 아니므로, 기록만 남고 메시지가 안 들어가면 영원히 '대기 중'인 작업이 생깁니다. 뒤 — 워커가 처리를 마치고 완료 확인 전에 죽으면 메시지가 되살아나 다시 처리됩니다. 즉 큐는 '유실 없음'을 '중복 가능'으로 바꿔 주는 장치에 가깝고, 그래서 멱등 처리가 짝으로 필요합니다.",
    },
    {
      claim: "메시지 큐와 이벤트 기반은 같은 말이다.",
      verdict: "아니요",
      explanation:
        "다른 질문에 답합니다. 이벤트 기반은 '무엇을 보내는가'입니다 — 일어난 사실을 알리고 발행자는 응답에 관심이 없습니다. 메시지 큐는 '어떻게 보내는가'입니다 — 지금 처리할지 나중에 할지, 한 명이 받을지 여럿이 받을지. 이벤트를 큐로 실어 나를 수도 있고, 이벤트가 아닌 작업 지시(\"이 보고서를 만들어라\")를 큐에 넣을 수도 있습니다. 그리고 전달 방식도 다릅니다 — 작업 큐는 한 메시지를 한 워커만 가져가지만, 발행-구독은 모든 구독자에게 복사해 보냅니다. 이 둘을 섞으면 '왜 한 명만 처리하지?' 같은 혼란이 생깁니다.",
    },
    {
      claim: "큐를 넣으면 시스템이 빨라진다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "응답은 빨라집니다 — 접수만 하고 돌려주기 때문입니다. 하지만 전체 처리 시간은 오히려 늘어납니다. 큐에 넣고 꺼내는 시간이 추가되고, 밀려 있으면 대기 시간도 생깁니다. 그리고 '언제 끝났는지 알리는' 작업이 새로 필요합니다. 큐가 주는 것은 속도가 아니라 ① 응답 시점의 분리 ② 부하 흡수 ③ 처리 능력의 독립적 조절입니다. 짧고 부하가 일정한 작업에 큐를 넣으면 느려지기만 합니다.",
    },
    {
      claim: "워커를 늘리면 처리량이 비례해서 늘어난다.",
      verdict: "조건부",
      explanation:
        "어느 지점까지는 맞습니다. 하지만 세 가지가 한계를 만듭니다. ① 하류 병목 — 워커 열 개가 동시에 DB에 무거운 쿼리를 날리면 DB가 먼저 무너집니다. 병목이 사라진 게 아니라 아래로 옮겨 갑니다. ② 순서 — 워커가 많을수록 처리 순서가 생성 순서와 멀어집니다. ③ 공유 자원 — 같은 파일이나 같은 행을 건드리는 작업이면 잠금 경쟁이 생겨 오히려 느려질 수 있습니다. 그래서 큐가 쌓일 때 워커부터 늘리기 전에, 원인이 유입량인지 처리 속도인지를 먼저 봐야 합니다.",
    },
    {
      claim: "메시지 큐를 쓰려면 전용 브로커 제품이 필요하다.",
      verdict: "아니요",
      explanation:
        "DB 테이블을 큐로 쓰는 방법이 생각보다 멀리 갑니다. 작업 테이블에 행을 넣고, 워커가 '대기 중' 행을 잠가서 가져가 처리하고 상태를 바꾸는 방식입니다. 장점이 분명합니다 — 작업 기록과 적재를 한 트랜잭션으로 묶을 수 있어 아웃박스 문제가 자연히 사라지고, 운영할 시스템이 늘지 않으며, 상태 조회가 그냥 SELECT입니다. 한계는 처리량과 폴링 부하이고, 거기에 닿으면 브로커로 옮기면 됩니다. 그때쯤이면 멱등 처리와 상태 모델이 이미 갖춰져 있어 전환이 어렵지 않습니다.",
    },
  ],

  related: [
    {
      slug: "event-driven",
      relation:
        "큐는 이벤트를 실어 나르는 수단으로 자주 쓰이지만, 큐에 들어가는 것이 전부 이벤트는 아닙니다.",
    },
    {
      slug: "request-response",
      relation:
        "접수는 요청·응답으로, 처리는 큐로 나누는 조합이 가장 흔한 실무 형태입니다.",
    },
    {
      slug: "pipeline",
      relation:
        "단계 사이를 큐로 이으면 각 단계를 독립적으로 확장할 수 있습니다.",
    },
    {
      slug: "serverless",
      relation:
        "큐 메시지를 트리거로 함수가 깨어나는 구성이 흔합니다. 워커를 직접 운영하지 않아도 됩니다.",
    },
    {
      slug: "saga",
      relation:
        "여러 단계에 걸친 처리에서 단계 간 전달 수단으로 쓰입니다.",
    },
  ],

  takeaways: [
    "큐는 보내는 쪽과 받는 쪽의 속도 차이를 흡수하는 완충 장치입니다. 실패를 지연으로 바꿔 줍니다.",
    "같은 큐에서 여러 워커가 메시지를 나눠 가지면 처리량을 워커 수로 조절할 수 있습니다 — 경쟁 소비자 구성입니다.",
    "유실을 막는 장치(완료 확인)가 곧 중복의 원인입니다. 모든 워커가 멱등해야 합니다.",
    "워커가 여럿이면 순서가 보장되지 않습니다. 순서가 필요하면 범위를 좁혀(같은 주문끼리만) 보장하거나, 순서에 의존하지 않게 메시지를 설계합니다.",
    "비동기로 바꾸면 '언제 끝났는지 알리는' 일이 새로 생깁니다. 상태 조회 경로 없는 비동기 전환은 미완성입니다.",
  ],

  quiz: [
    {
      question:
        "워커가 보고서 파일을 저장소에 올리고 작업 상태를 '완료'로 바꾼 직후, 큐에 완료 확인을 보내기 전에 죽었습니다. 무슨 일이 일어납니까?",
      options: [
        "메시지가 사라져 작업이 누락된다.",
        "메시지가 되살아나 다른 워커가 같은 작업을 다시 처리한다. 그래서 워커는 '이미 완료된 작업인가'를 먼저 확인해야 한다.",
        "큐가 자동으로 완료 처리한다.",
        "실패 보관함으로 즉시 이동한다.",
      ],
      answerIndex: 1,
      explanation:
        "완료 확인을 받지 못한 메시지는 큐가 '처리되지 않았다'고 보고 다시 전달합니다. 유실을 막는 장치이지만, 바로 그 때문에 이미 끝난 작업이 다시 실행됩니다. 이 틈은 구조적으로 없앨 수 없습니다 — 처리와 확인은 서로 다른 시스템에 대한 동작이라 원자적으로 묶이지 않기 때문입니다. 그래서 해법은 틈을 없애는 것이 아니라 '두 번 실행돼도 결과가 같게' 만드는 것이고, 워커가 처리 전에 작업 상태를 확인하는 코드가 그 역할을 합니다. 보고서 생성처럼 덮어쓰기가 안전한 작업은 부담이 적지만, 메일 발송이나 재고 차감은 반드시 걸러야 합니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "주문 상태 변경을 큐로 처리하자 '배송 완료' 다음에 '배송 시작'이 처리되는 일이 생겼습니다. 가장 적절한 대응은?",
      options: [
        "워커를 하나로 줄여 전체 순서를 보장한다.",
        "같은 주문의 메시지가 같은 워커로 가도록 주문 번호를 키로 지정하거나, 메시지에 상태와 시각을 담아 더 오래된 것을 무시하게 한다.",
        "큐를 쓰지 않고 동기 호출로 되돌린다.",
        "재시도 횟수를 늘린다.",
      ],
      answerIndex: 1,
      explanation:
        "Microsoft도 경쟁 소비자 패턴의 고려사항으로 메시지 순서를 듭니다 — 소비자들이 받는 순서는 보장되지 않고 생성 순서를 반영하지도 않습니다. 워커를 하나로 줄이면(첫 번째) 순서는 지켜지지만 처리량을 포기하게 되고, 이것이 큐를 쓴 이유를 지웁니다. 핵심은 '전체 순서'가 아니라 '필요한 범위의 순서'만 보장하는 것입니다. 주문 번호를 키로 삼으면 같은 주문의 메시지는 한 워커가 순서대로 처리하고 다른 주문끼리는 여전히 병렬로 돕니다. 또는 메시지를 상태 전이가 아니라 '최종 상태 + 시각'으로 설계하면, 순서가 어긋나도 더 오래된 것을 무시해 결과가 같아집니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
    {
      question:
        "보고서 생성을 큐로 옮겼는데 사용자 불만이 늘었습니다. '요청했는데 아무 반응이 없다'는 것입니다. 무엇이 빠졌습니까?",
      options: [
        "워커 수가 부족하다.",
        "작업 상태를 조회할 경로와 화면이 없어서, 사용자가 진행 상황이나 완료 여부를 알 수 없다.",
        "큐 제품이 느리다.",
        "메시지 형식이 잘못되었다.",
      ],
      answerIndex: 1,
      explanation:
        "동기 처리에서는 응답 자체가 결과였지만, 비동기로 바꾸면 결과를 돌려줄 통로가 사라집니다. 그래서 '접수했고 여기서 확인하라'는 응답(202와 조회 위치)과 상태 조회 경로가 반드시 함께 와야 합니다. 이것이 없으면 사용자는 끝났는지 알 수 없어 같은 요청을 반복하고, 큐가 중복 작업으로 채워져 더 느려지는 악순환이 생깁니다. 큐를 넣는 작업의 절반은 '결과를 어떻게 알릴 것인가'를 설계하는 일이고, 이 부분을 빼면 사용자 경험이 오히려 나빠집니다.",
      sectionAnchor: "directory",
      sectionLabel: "디렉터리 구조",
    },
  ],

  sources: [
    {
      title: "Competing Consumers pattern",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers",
      helpsWith: "여러 소비자가 한 큐의 작업을 나누는 방식과 중복 처리 및 순서 문제를 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "기업 엔지니어링 문서",
    },
    {
      title: "Asynchronous Request-Reply pattern",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply",
      helpsWith: "작업 접수와 완료를 구별하고, 오래 걸리는 작업의 상태를 별도 요청으로 조회하는 방법입니다.",
      checkedOn: "2026-12-15",
      kind: "기업 엔지니어링 문서",
    },
    {
      title: "Web-Queue-Worker architecture style",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/web-queue-worker",
      helpsWith: "웹 요청 처리와 백그라운드 작업을 큐로 연결하고 각각 확장하는 구성을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "기업 엔지니어링 문서",
    },
    {
      title: "Pattern: Transactional outbox",
      author: "Chris Richardson · microservices.io",
      url: "https://microservices.io/patterns/data/transactional-outbox.html",
      helpsWith: "업무 데이터와 발행할 메시지를 함께 기록하는 방법과 중복 발행 가능성을 설명합니다.",
      checkedOn: "2026-12-15",
      kind: "기술 블로그",
    },
    {
      title: "Express 공식 홈페이지",
      author: "Express · OpenJS Foundation",
      url: "https://expressjs.com/",
      helpsWith: "Express에서 HTTP 요청을 라우트 핸들러로 처리하는 기본 예입니다.",
      checkedOn: "2026-12-15",
      kind: "공식 문서",
    },
  ],
};
