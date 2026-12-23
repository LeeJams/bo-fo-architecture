import type { Architecture } from "../types";

export const pipeline: Architecture = {
  slug: "pipeline",
  title: "파이프라인 (파이프와 필터)",
  englishTitle: "Pipeline / Pipes and Filters",
  domain: "backend",
  category: "communication",
  difficulty: "core",
  concern: "interaction",
  readingMinutes: 13,

  oneLiner:
    "하나의 복잡한 처리를 한 가지 일만 하는 단계들로 쪼개고, 데이터가 그 단계들을 차례로 통과하게 만드는 구조입니다.",
  solves:
    "'받아서 검증하고 변환하고 보강하고 저장한다'가 한 덩어리 코드에 뭉쳐 있어, 한 부분을 고칠 때마다 전체를 이해해야 하는 상황을 해결합니다.",
  coreIdea:
    "Microsoft의 파이프와 필터 패턴은 복잡한 처리를 수행하는 작업을 재사용 가능한 개별 요소들로 분해하는 것을 목적으로 설명합니다. 각 처리 단계를 하나의 일만 하는 구성 요소(필터)로 나누고, 각 구성 요소가 받고 내보내는 데이터 형식을 표준화하면 그것들을 파이프라인으로 조합할 수 있다는 것입니다. 유닉스의 `cat file | grep error | sort | uniq`가 같은 발상입니다 — 각 명령은 한 가지만 하고, 표준 입출력이라는 공통 형식이 그것들을 이어 줍니다.",
  classificationNote:
    "처리 방식에 관한 선택입니다. 애플리케이션 내부에서 한 요청을 처리하는 구조일 수도 있고, 단계마다 별도 프로세스를 두고 큐로 잇는 분산 구조일 수도 있습니다. 같은 발상이 두 규모에서 쓰이지만 비용이 전혀 다르므로, '파이프라인을 쓴다'는 말만으로는 무엇을 하기로 했는지 알 수 없습니다.",
  combinesWith: [
    {
      slug: "message-queue",
      note: "단계 사이를 큐로 이으면 각 단계를 독립적으로 확장하고 재시작할 수 있습니다.",
    },
    {
      slug: "microkernel",
      note: "단계를 플러그인으로 두면 파이프라인 구성을 설정으로 바꿀 수 있습니다.",
    },
    {
      slug: "layered",
      note: "층 안에서 한 단계의 처리를 다시 파이프라인으로 쪼갤 수 있습니다.",
    },
    {
      slug: "serverless",
      note: "각 단계를 함수로 두고 큐나 저장소 이벤트로 잇는 구성이 흔합니다.",
    },
  ],

  why: {
    scenario:
      "OMS가 쇼핑몰에서 주문 데이터를 받습니다. 받은 뒤 할 일이 많습니다 — JSON 형식이 맞는지 보고, 몰별 필드 이름을 우리 형식으로 바꾸고, 이미 받은 주문인지 확인하고, 상품 코드로 실제 상품 정보를 채우고, 주문 금액이 상품 가격과 맞는지 검증하고, 저장합니다. 지금 이 전부가 `ImportOrderService.importOrder()` 한 메서드에 400줄로 들어 있습니다.",
    painPoints: [
      {
        title: "한 메서드가 너무 많은 것을 압니다",
        detail:
          "JSON 파싱 규칙, 몰별 필드 매핑, 중복 판정 기준, 상품 조회, 금액 검증이 한 곳에 섞여 있습니다. 어느 줄이 무슨 책임인지 구분이 안 됩니다.",
      },
      {
        title: "한 부분을 고치려면 전체를 읽어야 합니다",
        detail:
          "중복 판정 기준만 바꾸려 해도, 그 앞뒤에서 어떤 변수가 어떻게 쓰이는지 400줄을 따라가야 합니다.",
      },
      {
        title: "일부만 테스트할 수 없습니다",
        detail:
          "금액 검증 로직을 테스트하려면 앞의 파싱과 변환과 상품 조회를 전부 거쳐야 합니다. 테스트 준비가 테스트보다 깁니다.",
      },
      {
        title: "단계마다 필요한 자원이 다른데 함께 묶여 있습니다",
        detail:
          "파싱은 CPU를 쓰고, 상품 보강은 DB를 기다리고, 저장은 쓰기 부하를 만듭니다. 성격이 다른 일이 한 덩어리라 느린 부분만 따로 늘릴 수 없습니다.",
      },
    ],
    resolution:
      "처리를 단계로 쪼갭니다. 각 단계는 한 가지만 하고, 앞 단계의 결과를 받아 다음 단계로 넘깁니다. 그러면 ① 각 단계를 따로 읽고 따로 테스트할 수 있고 ② 단계를 추가·제거·재배치하는 것이 구성 변경이 되고 ③ 느린 단계만 따로 늘릴 수 있습니다. Microsoft의 설명대로 각 단계가 받고 내보내는 형식을 표준화하는 것이 조합을 가능하게 만드는 열쇠입니다. 대신 데이터가 단계를 넘나들며 전달되므로, '무엇을 가지고 다닐 것인가'를 설계해야 하고 중간 실패를 어떻게 다룰지도 정해야 합니다.",
  },

  components: [
    {
      name: "필터 (Filter / Stage)",
      role:
        "한 가지 처리를 담당합니다. 입력을 받아 처리하고 출력을 내보냅니다.",
      notResponsibleFor: [
        "다음에 무엇이 오는지 — 그것은 파이프라인 구성이 정합니다",
        "전체 흐름의 통제",
        "자기 호출 사이의 상태 유지 — 상태를 들고 있으면 병렬 실행과 재시작이 어려워집니다",
      ],
      connects:
        "앞 단계의 출력이 곧 내 입력입니다. 다른 단계를 직접 참조하지 않습니다.",
      inOms: "형식 검증, 정규화, 중복 제거, 상품 정보 보강, 업무 검증.",
    },
    {
      name: "파이프 (Pipe)",
      role:
        "단계와 단계를 잇습니다. 같은 프로세스라면 그냥 함수 호출이고, 분산이라면 큐나 저장소입니다.",
      notResponsibleFor: ["업무 로직"],
      connects:
        "무엇으로 잇느냐가 이 구조의 비용과 성질을 결정합니다. 메모리 전달은 공짜에 가깝고, 큐는 내구성과 독립 확장을 주는 대신 운영 비용을 더합니다.",
      inOms: "같은 프로세스에서는 메서드 호출, 분산이라면 단계별 큐.",
    },
    {
      name: "통과 데이터 (Message / Context)",
      role:
        "단계들을 통과하며 점점 채워지는 데이터입니다. 각 단계의 입출력 형식이 여기서 정해집니다.",
      notResponsibleFor: [],
      connects:
        "모든 단계가 이것을 공유합니다. 형식이 바뀌면 영향 범위가 넓습니다.",
      inOms:
        "원본 데이터 → 파싱 결과 → 정규화된 주문 → 상품 정보가 채워진 주문.",
    },
    {
      name: "파이프라인 구성 (Composition)",
      role:
        "어떤 단계가 어떤 순서로 실행되는지 정합니다. 전체 흐름을 아는 유일한 자리입니다.",
      notResponsibleFor: ["각 단계의 내부"],
      connects:
        "여기만 보면 전체 처리를 알 수 있어야 합니다. 이 자리가 없으면 흐름이 흩어집니다.",
      inOms: "OrderImportPipeline — 단계 목록이 코드에 순서대로 적혀 있습니다.",
    },
    {
      name: "실패 처리 경로",
      role:
        "중간 단계에서 실패했을 때 무엇을 할지 정합니다.",
      notResponsibleFor: [],
      connects:
        "단계마다 실패의 성격이 다릅니다 — 형식 오류는 복구 불가, 상품 조회 실패는 일시적일 수 있습니다.",
      inOms: "거부된 주문 보관함과 그 사유.",
    },
  ],

  diagram: {
    runtimeHeading: "주문이 각 검사를 통과하면 저장하고 오류는 따로 보냅니다.",
    dependencyHeading: "각 단계가 처리에 필요한 데이터 형식만 참조합니다.",
    cols: 4,
    rows: 3,
    nodes: [
      {
        icon: "file",
        id: "intake",
        label: "주문 수신",
        sublabel: "파이프라인 시작",
        kind: "inbound",
        col: 0,
        row: 0,
        detail:
          "쇼핑몰이 보낸 원본 데이터를 받습니다. 여기서는 아무 해석도 하지 않고 그대로 다음 단계로 넘깁니다 — 원본을 보존해야 나중에 문제를 재현할 수 있습니다.",
      },
      {
        icon: "check",
        id: "parse",
        label: "① 형식 검증",
        shortLabel: "형식 검증",
        sublabel: "구조만 본다",
        kind: "core",
        col: 1,
        row: 0,
        detail:
          "JSON이 깨지지 않았는지, 필수 필드가 있는지만 봅니다. 업무 규칙은 보지 않습니다 — 한 단계가 한 가지만 한다는 원칙입니다. 여기서 실패하면 복구할 수 없으므로 즉시 거부합니다.",
      },
      {
        icon: "sync",
        id: "normalize",
        label: "② 정규화",
        shortLabel: "정규화",
        sublabel: "몰별 → 우리 형식",
        kind: "core",
        col: 2,
        row: 0,
        detail:
          "몰마다 다른 필드 이름과 날짜 형식을 우리 형식으로 바꿉니다. 이 단계 이후로는 어느 몰에서 왔는지 신경 쓰지 않아도 됩니다.",
      },
      {
        icon: "filter",
        id: "dedupe",
        label: "③ 중복 제거",
        shortLabel: "중복 제거",
        sublabel: "이미 받았나",
        kind: "core",
        col: 3,
        row: 0,
        detail:
          "같은 주문을 두 번 받는 일은 흔합니다 — 몰의 재전송, 우리 쪽 재시도. 여기서 거르면 뒤 단계들이 중복을 신경 쓰지 않아도 됩니다.",
      },
      {
        icon: "search",
        id: "enrich",
        label: "④ 정보 보강",
        shortLabel: "정보 보강",
        sublabel: "느린 단계",
        kind: "domain",
        col: 3,
        row: 1,
        detail:
          "상품 코드로 실제 상품 정보를 채우고 고객 등급을 조회합니다. DB와 외부 호출이 있어 가장 느린 단계이고, 그래서 분산 구성에서는 이 단계만 따로 늘리는 일이 많습니다.",
      },
      {
        icon: "rules",
        id: "validate",
        label: "⑤ 업무 검증",
        shortLabel: "업무 검증",
        sublabel: "규칙 판단",
        kind: "domain",
        col: 2,
        row: 1,
        detail:
          "금액이 맞는지, 판매 가능한 상품인지, 배송 가능 지역인지 봅니다. 보강이 끝난 뒤라야 판단할 수 있으므로 순서가 중요합니다.",
      },
      {
        icon: "save",
        id: "save",
        label: "⑥ 저장",
        shortLabel: "저장",
        sublabel: "파이프라인 끝",
        kind: "outbound",
        col: 1,
        row: 1,
        detail:
          "완성된 주문을 저장하고 후속 처리를 위한 이벤트를 발행합니다.",
      },
      {
        colSpan: 2,
        icon: "bad",
        id: "reject",
        label: "거부 보관함",
        shortLabel: "거부 보관",
        sublabel: "실패 경로",
        kind: "store",
        col: 0,
        row: 2,
        detail:
          "어느 단계에서든 거부되면 원본과 사유를 함께 보관합니다. 이 자리가 없으면 거부된 주문이 조용히 사라지고, 몰에서 '주문이 안 들어왔다'고 연락이 옵니다.",
      },
    ],
    groups: [
      {
        shortLabel: "처리 단계",
        label: "각 단계는 한 가지만 — 앞뒤를 모름",
        fromCol: 1,
        toCol: 3,
        fromRow: 0,
        toRow: 1,
        tone: "core",
      },
    ],
    runtimeEdges: [
      { from: "intake", to: "parse", kind: "runtime" },
      { from: "parse", to: "normalize", kind: "runtime" },
      { from: "normalize", to: "dedupe", kind: "runtime" },
      { from: "dedupe", to: "enrich", kind: "runtime" },
      { from: "enrich", to: "validate", kind: "runtime" },
      { from: "validate", to: "save", kind: "runtime" },
      { from: "parse", to: "reject", kind: "data", label: "형식 오류" },
      { from: "validate", to: "reject", kind: "data", label: "규칙 위반" },
    ],
    dependencyEdges: [
      { from: "intake", to: "parse", kind: "dependency", label: "구성이 연결" },
      { from: "parse", to: "normalize", kind: "dependency" },
      { from: "enrich", to: "validate", kind: "dependency" },
    ],
    runtimeNote:
      "데이터가 윗줄에서 오른쪽으로, 아랫줄에서 왼쪽으로 단계를 통과하며 점점 채워집니다. 수신 시점에는 몰이 보낸 원본일 뿐이고, 정규화를 거치면 우리 형식이 되고, 보강을 거치면 상품 정보가 붙고, 검증을 통과하면 저장 가능한 주문이 됩니다. 어느 단계에서든 거부될 수 있고 그때는 보관함으로 빠집니다. 주목할 점은 각 단계가 자기 앞뒤를 모른다는 것입니다 — 정규화 단계는 다음이 중복 제거인지 보강인지 모르고, 그래서 순서를 바꾸거나 단계를 끼워 넣는 것이 구성 변경으로 끝납니다.",
    dependencyNote:
      "단계들 사이에 직접적인 의존이 없습니다. 각 단계는 입력 형식과 출력 형식만 알고, 그것들을 이어 붙이는 것은 파이프라인 구성의 몫입니다. 그래서 '새 단계 추가'가 기존 단계를 건드리지 않는 작업이 됩니다. 다만 숨은 의존이 하나 있습니다 — 통과 데이터의 형식입니다. 보강 단계가 채운 필드를 검증 단계가 읽는다면, 둘 사이에 문서화되지 않은 약속이 생긴 것입니다. 그래서 통과 데이터에 '이 시점에 무엇이 채워져 있는가'를 타입으로 드러내면 순서를 바꿨을 때 컴파일 단계에서 걸립니다.",
    altText:
      "주문은 윗줄에서 오른쪽으로 이동하며 형식 검증·정규화·중복 제거를 거칩니다. 아랫줄에서는 왼쪽으로 이동하며 정보 보강·업무 검증을 거쳐 저장됩니다. 형식과 규칙에 맞지 않는 주문은 아래의 거부 보관함으로 분기합니다.",
  },

  flow: [
    {
      action: "원본 주문 보관",
      trace: [],
      id: "pl1",
      title: "원본을 받아 그대로 보존",
      actor: "수신 단계",
      what: "몰이 보낸 데이터를 해석하지 않고 그대로 기록합니다.",
      data: "원본 payload + 수신 시각 + 몰 코드.",
      codeLocation: "pipeline/IntakeStage.java",
      failure:
        "원본을 버리고 파싱 결과만 남기면, 나중에 '이 주문이 왜 이렇게 들어왔지?'를 확인할 수 없습니다. 몰과 분쟁이 생겼을 때 근거가 되는 것도 원본입니다.",
      highlight: "intake",
    },
    {
      action: "형식 검사",
      trace: [["intake", "parse"]],
      id: "pl2",
      title: "형식만 검증",
      actor: "① 형식 검증",
      what: "구조가 깨지지 않았는지, 필수 필드가 있는지 봅니다.",
      data: "원본 → 파싱된 구조.",
      codeLocation: "pipeline/ParseStage.java",
      failure:
        "여기서 업무 규칙까지 보려는 유혹이 있습니다 — '어차피 보는 김에 금액도 확인하자'. 그러면 단계의 책임이 흐려지고, 상품 정보가 없는 상태에서 금액을 판단하게 되어 틀린 결과가 나옵니다.",
      highlight: "parse",
    },
    {
      action: "공통 형식으로 변환",
      trace: [["parse", "normalize"]],
      id: "pl3",
      title: "우리 형식으로 정규화",
      actor: "② 정규화",
      what: "몰별 필드 이름과 날짜 형식을 변환합니다.",
      data: "몰 형식 → 우리 형식.",
      codeLocation: "pipeline/NormalizeStage.java",
      failure:
        "알 수 없는 코드 값을 만났을 때 기본값으로 넘기면, 잘못된 데이터가 조용히 뒤 단계로 흘러갑니다. 거부하고 기록하는 편이 낫습니다 — 몰이 코드 값을 추가했다는 신호이기 때문입니다.",
      highlight: "normalize",
    },
    {
      action: "이미 받은 주문 확인",
      trace: [["normalize", "dedupe"]],
      id: "pl4",
      title: "중복을 거름",
      actor: "③ 중복 제거",
      what: "몰 주문 번호로 이미 받은 주문인지 확인합니다.",
      data: "조회 후 통과 또는 중단.",
      codeLocation: "pipeline/DeduplicateStage.java",
      failure:
        "중복을 '오류'로 다루면 몰의 정상적인 재전송이 에러 로그를 가득 채웁니다. 중복은 예상되는 상황이므로 조용히 통과시키되 기록은 남기는 편이 낫습니다. 그리고 확인과 저장 사이에 같은 주문이 또 오면 둘 다 통과할 수 있으므로, 최종 저장에 유니크 제약이 있어야 합니다.",
      highlight: "dedupe",
    },
    {
      action: "추가 정보 조회",
      trace: [["dedupe", "enrich"]],
      id: "pl5",
      title: "정보를 채움",
      actor: "④ 정보 보강",
      what: "상품 정보와 고객 등급을 조회해 채웁니다.",
      data: "DB·외부 호출 → 통과 데이터에 추가.",
      codeLocation: "pipeline/EnrichStage.java",
      failure:
        "가장 느린 단계이고 외부에 의존합니다. 상품 조회가 실패하면 일시적인 문제일 수 있으므로 즉시 거부하지 말고 재시도 가능한 실패로 다뤄야 합니다. 그리고 주문 항목이 많으면 조회를 하나씩 하는 N+1이 생기기 쉬우므로, 한 번에 모아 조회해야 합니다.",
      highlight: "enrich",
    },
    {
      action: "주문 규칙 검사",
      trace: [["enrich", "validate"]],
      id: "pl6",
      title: "업무 규칙으로 판단",
      actor: "⑤ 업무 검증",
      what: "금액, 판매 가능 여부, 배송 가능 지역을 확인합니다.",
      data: "통과 또는 거부 + 사유.",
      codeLocation: "pipeline/ValidateStage.java",
      failure:
        "거부 사유를 '검증 실패'로만 남기면 나중에 아무도 원인을 모릅니다. 어떤 규칙에 걸렸는지, 어떤 값이었는지를 함께 남겨야 몰에 설명할 수 있습니다.",
      highlight: "validate",
    },
    {
      action: "처리 완료",
      trace: [["validate", "save"]],
      id: "pl7",
      title: "저장하고 끝",
      actor: "⑥ 저장",
      what: "주문을 저장하고 후속 처리를 위한 이벤트를 발행합니다.",
      data: "주문 → DB, 이벤트 → 큐.",
      codeLocation: "pipeline/SaveStage.java",
      failure:
        "파이프라인 전체가 한 트랜잭션이 아닙니다. 보강 단계에서 외부 시스템에 뭔가를 기록했다면 그것은 되돌아가지 않습니다. 그래서 파이프라인 중간에 외부 상태를 바꾸는 단계를 두는 것은 신중해야 합니다 — 가능하면 읽기만 하고, 쓰기는 마지막에 모읍니다.",
      highlight: "save",
    },
  ],

  directory: {
    tree: [
      { path: "pipeline", depth: 0, kind: "dir" },
      { path: "OrderImportPipeline.java", depth: 1, kind: "file", note: "전체 흐름" },
      { path: "Stage.java", depth: 1, kind: "file", note: "단계 계약" },
      { path: "OrderContext.java", depth: 1, kind: "file", note: "통과 데이터" },
      { path: "stages", depth: 1, kind: "dir" },
      { path: "ParseStage.java", depth: 2, kind: "file" },
      { path: "NormalizeStage.java", depth: 2, kind: "file" },
      { path: "DeduplicateStage.java", depth: 2, kind: "file" },
      { path: "EnrichStage.java", depth: 2, kind: "file" },
      { path: "ValidateStage.java", depth: 2, kind: "file" },
      { path: "SaveStage.java", depth: 2, kind: "file" },
      { path: "RejectionStore.java", depth: 1, kind: "file", note: "실패 경로" },
    ],
    rationale: [
      {
        title: "OrderImportPipeline이 따로 있는 이유",
        detail:
          "전체 흐름을 아는 유일한 자리입니다. 단계 목록이 순서대로 적혀 있어서, 이 파일 하나만 읽으면 '주문을 받으면 무슨 일이 일어나는가'를 알 수 있습니다. 이벤트 기반에서 흔히 잃는 것을 파이프라인은 이 파일로 지킵니다.",
      },
      {
        title: "Stage 인터페이스가 있는 이유",
        detail:
          "모든 단계가 같은 모양이어야 조합할 수 있습니다. Microsoft가 설명하듯 각 구성 요소가 받고 내보내는 형식을 표준화하는 것이 조합을 가능하게 하는 열쇠이고, 그 표준화가 이 인터페이스입니다.",
      },
      {
        title: "OrderContext가 분리된 이유",
        detail:
          "단계들을 통과하며 채워지는 데이터입니다. 각 단계가 무엇을 읽고 무엇을 쓰는지가 여기 모여 있어, 단계 간의 숨은 약속이 드러납니다.",
      },
      {
        title: "RejectionStore가 필수인 이유",
        detail:
          "거부된 주문이 조용히 사라지면 몰에서 '주문이 안 들어왔다'고 연락이 오고, 그때 추적할 근거가 없습니다. 원본과 거부 사유와 거부된 단계를 함께 남기면 설명할 수 있습니다.",
      },
    ],
    alternatives:
      "단계를 잇는 방법이 두 갈래입니다. ① 같은 프로세스에서 순차 호출 — 가장 단순하고 빠르며 디버깅이 쉽습니다. 전체가 하나의 스택 트레이스로 이어지고, 필요하면 트랜잭션으로 묶을 수도 있습니다. ② 단계마다 별도 프로세스를 두고 큐로 잇기 — 각 단계를 따로 확장하고 따로 배포할 수 있으며, 한 단계가 죽어도 앞 단계의 결과가 큐에 남습니다. 대신 운영할 것이 단계 수만큼 늘고, 중복 전달과 순서를 각 단계가 다뤄야 하며, 추적이 어려워집니다. 대부분은 ①로 시작해서 특정 단계가 병목이 될 때 그 단계만 떼어 내는 것이 합리적입니다. 처음부터 전 단계를 분산하면 비용만 치르고 이득은 나중에 옵니다. 그리고 단계를 코드에 고정할지 설정으로 조립할지도 선택입니다 — 설정으로 바꿀 수 있게 하면 유연하지만, '지금 어떤 단계가 돌고 있는가'를 코드로 알 수 없게 됩니다.",
    caveat:
      "폴더를 나눈다고 단계가 독립적인 것은 아닙니다. 세 가지를 확인하세요. ① 단계가 다른 단계를 직접 참조하는가 — 참조하면 순서를 바꿀 수 없습니다. ② 단계가 상태를 들고 있는가 — 호출 사이에 값을 기억하면 병렬 실행이나 재시작에서 틀어집니다. 상태는 통과 데이터에 담아야 합니다. ③ 통과 데이터에 '어느 단계에서 채워지는 필드'인지가 드러나는가 — 드러나지 않으면 단계 순서를 바꿨을 때 null을 읽는 버그가 런타임에야 나타납니다. 그리고 가장 흔한 실패는 단계가 점점 많은 일을 하게 되는 것입니다 — '보는 김에'로 시작해 검증 단계가 변환까지 하게 되면, 쪼갠 의미가 사라집니다.",
  },

  code: {
    intro:
      "두 가지를 봅니다. ① 단계를 같은 모양으로 만들고 조합하는 법 — 표준화된 입출력. ② 중간에 거부되었을 때 나머지 단계를 건너뛰고 사유를 남기는 법. 같은 프로세스 순차 실행으로 보여 주고, 분산으로 옮길 때 무엇이 달라지는지 설명합니다.",

    howToRun:
      "각 단계가 독립적이므로 단계 하나만 떼어 테스트할 수 있습니다. ValidateStage를 테스트하려면 보강까지 끝난 상태의 OrderContext를 직접 만들어 넣으면 됩니다 — 앞 단계를 전부 거칠 필요가 없고, 이것이 파이프라인으로 쪼갠 가장 실질적인 이득입니다.",
    omitted: [
      "분산 구성 — 단계 간 큐 연결",
      "단계별 재시도 정책",
      "병렬 실행 — 여러 주문을 동시에 흘려보내는 처리",
      "파이프라인 실행 시간 측정과 단계별 지표",
    ],
    tracks: [
      {
        id: "java",
        label: "Java",
        stack: "Java 21 · Spring Boot 3.x 이상",
        files: [
      {
        path: "pipeline/Stage.java + pipeline/OrderImportPipeline.java",
        treePaths: ["pipeline/Stage.java", "pipeline/OrderImportPipeline.java"],
        lang: "java",
        does:
          "단계의 계약과 전체 흐름입니다. 이 두 파일만 읽으면 처리 전체를 알 수 있습니다.",
        connects:
          "각 단계 구현을 순서대로 실행하고, 거부되면 중단합니다.",
        principle:
          "파이프라인 생성자의 리스트가 전체 흐름입니다. 이 목록을 보면 주문이 어떤 순서로 처리되는지 한눈에 들어오고, 단계를 끼워 넣거나 순서를 바꾸는 것이 이 줄을 고치는 일이 됩니다. 그리고 run 메서드가 거부 여부를 확인하고 중단하는 부분을 보세요 — 각 단계가 '다음 단계를 부를지'를 결정하지 않습니다. 단계가 다음을 직접 호출하면(책임 연쇄) 순서가 각 단계에 흩어지고, 전체 흐름을 아는 자리가 사라집니다. 흐름의 통제를 한 곳에 모으는 것이 이 구조의 핵심입니다.",
        production:
          "단계별 실행 시간을 측정해 두면 병목을 찾을 수 있습니다. 그리고 실패한 단계 이름을 거부 기록에 남겨야 어디서 걸렸는지 알 수 있습니다. 파이프라인 전체가 한 트랜잭션이 아니라는 점도 분명히 해 두어야 합니다 — 중간 단계에서 외부 상태를 바꿨다면 되돌아가지 않습니다.",
        highlightLines: [35, 42, 43, 47, 48, 49, 51, 53],
        highlightNote:
          "단계 목록이 곧 전체 흐름이고, 다음 단계를 부를지는 각 단계가 아니라 이 한 곳에서 정합니다.",
        code: `package com.example.oms.pipeline;

/**
 * 모든 단계가 같은 모양이어야 조합할 수 있다.
 * 입출력 형식의 표준화가 파이프라인의 전제다.
 */
public interface Stage {
    String name();
    void execute(OrderContext context);
}

// ── pipeline/OrderImportPipeline.java ─────────────────────

package com.example.oms.pipeline;

import com.example.oms.pipeline.stages.*;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class OrderImportPipeline {
    private final List<Stage> stages;
    private final RejectionStore rejections;

    public OrderImportPipeline(ParseStage parse,
                               NormalizeStage normalize,
                               DeduplicateStage dedupe,
                               EnrichStage enrich,
                               ValidateStage validate,
                               SaveStage save,
                               RejectionStore rejections) {
        // 이 목록이 전체 흐름이다.
        // "주문을 받으면 무슨 일이 일어나는가"를
        // 이 한 곳에서 읽을 수 있다.
        this.stages = List.of(parse, normalize, dedupe, enrich, validate, save);
        this.rejections = rejections;
    }

    public ImportResult run(RawOrder raw) {
        OrderContext context = OrderContext.of(raw);

        for (Stage stage : stages) {
            stage.execute(context);

            // 각 단계가 "다음을 부를지"를 정하지 않는다.
            // 흐름의 통제를 여기 한 곳에 모은다.
            if (context.isRejected()) {
                rejections.save(raw, stage.name(), context.rejectionReason());
                return ImportResult.rejected(stage.name(), context.rejectionReason());
            }
            if (context.isSkipped()) {
                // 중복처럼 "오류는 아니지만 더 진행할 필요 없음"
                return ImportResult.skipped(context.skipReason());
            }
        }

        return ImportResult.imported(context.orderId());
    }
}`,
      },
      {
        path: "pipeline/stages/EnrichStage.java + pipeline/stages/ValidateStage.java",
        treePaths: ["pipeline/stages/EnrichStage.java", "pipeline/stages/ValidateStage.java"],
        lang: "java",
        does:
          "가장 느린 단계와 그 결과에 의존하는 단계입니다.",
        connects:
          "EnrichStage가 채운 값을 ValidateStage가 읽습니다. 순서가 중요한 이유가 여기 있습니다.",
        principle:
          "두 가지를 보세요. ① 보강 단계가 상품을 한 번에 모아 조회합니다 — 항목마다 조회하면 주문 하나에 수십 번의 DB 왕복이 생깁니다. 단계로 쪼갰다고 이런 문제가 사라지지 않고, 오히려 각 단계가 '내 일만' 보느라 놓치기 쉽습니다. ② 검증 단계가 보강 결과에 의존합니다. 이 의존은 코드에 명시되어 있지 않고 OrderContext를 통해 암묵적으로 전달되므로, 순서를 바꾸면 null을 읽습니다. 그래서 OrderContext에 '이 값은 보강 이후에만 있다'는 사실을 드러내는 장치가 필요합니다 — 아래 JavaScript 예제에서 그 방법을 보여 줍니다.",
        production:
          "보강이 외부 호출에 의존하므로 타임아웃과 재시도가 필요합니다. 그리고 일시적 실패와 영구적 실패를 구분해야 합니다 — 상품이 존재하지 않는 것은 거부해야 하지만, 상품 서비스가 응답하지 않는 것은 나중에 다시 시도해야 합니다. 이 구분 없이 전부 거부하면 상품 서비스 장애 때 멀쩡한 주문이 대량으로 버려집니다.",
        highlightLines: [7, 12, 16, 17, 38, 40],
        highlightNote:
          "단계로 쪼개도 조회 횟수 문제는 사라지지 않는다는 점과, 모든 단계가 같은 인터페이스를 따른다는 점입니다.",
        code: `package com.example.oms.pipeline.stages;

import com.example.oms.pipeline.*;
import org.springframework.stereotype.Component;

@Component
public class EnrichStage implements Stage {
    private final ProductRepository products;
    private final CustomerRepository customers;

    @Override
    public void execute(OrderContext context) {
        // 항목마다 조회하면 주문 하나에 수십 번의 왕복이 생긴다.
        // 단계로 쪼갰다고 N+1이 사라지지 않는다.
        // 오히려 각 단계가 "내 일만" 보느라 놓치기 쉽다.
        var codes = context.normalizedOrder().lineProductCodes();
        var productMap = products.findAllByCodes(codes);

        for (String code : codes) {
            if (!productMap.containsKey(code)) {
                // 상품이 없는 것은 영구적 실패 — 거부한다.
                context.reject("존재하지 않는 상품 코드: " + code);
                return;
            }
        }

        context.setProducts(productMap);
        context.setCustomerGrade(
                customers.gradeOf(context.normalizedOrder().customerId()));
    }

    @Override public String name() { return "enrich"; }
}

// ── pipeline/stages/ValidateStage.java ────────────────────

@Component
class ValidateStage implements Stage {
    @Override
    public void execute(OrderContext context) {
        // 보강 단계가 채운 값을 읽는다.
        // 순서를 바꾸면 여기서 null 을 읽게 된다 — 암묵적 의존이다.
        var products = context.products();
        var order = context.normalizedOrder();

        Money expected = order.lines().stream()
                .map(line -> products.get(line.productCode())
                        .price().multiply(line.quantity()))
                .reduce(Money.ZERO, Money::add);

        if (!expected.equals(order.totalAmount())) {
            // 사유를 구체적으로 남긴다.
            // "검증 실패"로만 남기면 나중에 아무도 원인을 모른다.
            context.reject(String.format(
                    "주문 금액 불일치: 수신 %s, 계산 %s", order.totalAmount(), expected));
            return;
        }

        for (var line : order.lines()) {
            if (!products.get(line.productCode()).isOnSale()) {
                context.reject("판매 중지 상품: " + line.productCode());
                return;
            }
        }
    }

    @Override public String name() { return "validate"; }
}`,
      },
    ],
      },
      {
        id: "javascript",
        label: "JavaScript",
        stack: "Node.js 20+ (Express는 이 예제에 직접 쓰이지 않습니다)",
        files: [
      {
        path: "pipeline/index.js",
        lang: "javascript",
        does:
          "파이프라인 조립과 실행입니다. 같은 구조를 JavaScript로 표현했습니다.",
        connects:
          "각 단계를 함수로 받아 순서대로 실행합니다. 단계들은 서로를 모릅니다.",
        principle:
          "단계가 그냥 함수라는 점이 JavaScript에서의 장점입니다 — 인터페이스를 선언할 필요 없이 `async (context) => {...}` 모양만 맞추면 됩니다. 그리고 createPipeline이 단계 배열을 받으므로, 테스트에서 일부 단계만 넣어 돌려 볼 수 있습니다. 거부 처리를 보세요 — 단계는 context.reject를 부를 뿐이고 '다음을 건너뛴다'는 판단은 파이프라인이 합니다. 이 분리가 있어야 단계를 재배치할 수 있습니다.",
        production:
          "단계별 실행 시간과 거부율을 기록해 두면 어느 단계가 병목이고 어느 단계가 많이 거부하는지 보입니다. 실무에서는 이 지표가 '어느 몰의 데이터 품질이 나쁜가'를 알려 주는 가장 빠른 수단이기도 합니다.",
        highlightLines: [16, 17, 22, 23, 24, 26, 27],
        highlightNote:
          "단계는 거절만 알리고, 건너뛸지는 파이프라인이 판단합니다.",
        code: `'use strict';

function createPipeline({ stages, rejectionStore }) {
  async function run(rawOrder) {
    const context = {
      raw: rawOrder,
      rejected: null,
      skipped: null,
      // 단계들이 채워 나갈 자리
      parsed: null,
      normalized: null,
      products: null,
      orderId: null,
    };

    for (const stage of stages) {
      await stage.execute(context);

      // 단계는 reject 를 호출할 뿐,
      // "다음을 건너뛴다"는 판단은 여기서 한다.
      // 이 분리가 있어야 단계를 재배치할 수 있다.
      if (context.rejected) {
        await rejectionStore.save(rawOrder, stage.name, context.rejected);
        return { status: 'REJECTED', stage: stage.name, reason: context.rejected };
      }
      if (context.skipped) {
        return { status: 'SKIPPED', reason: context.skipped };
      }
    }

    return { status: 'IMPORTED', orderId: context.orderId };
  }

  return { run };
}

// ── 조립 ──────────────────────────────────────────────────
// 이 배열이 전체 흐름이다.

const pipeline = createPipeline({
  stages: [
    createParseStage(),
    createNormalizeStage({ mallAdapters }),
    createDeduplicateStage({ orders }),
    createEnrichStage({ products, customers }),
    createValidateStage(),
    createSaveStage({ orders, eventBus }),
  ],
  rejectionStore,
});

module.exports = { createPipeline };`,
      },
      {
        path: "pipeline/stages/normalize.js",
        lang: "javascript",
        does:
          "정규화 단계입니다. 앞 단계가 채운 값만 읽고 자기 결과를 다음을 위해 남깁니다.",
        connects:
          "parsed를 읽고 normalized를 씁니다. 다른 단계를 참조하지 않습니다.",
        principle:
          "함수 맨 앞의 확인 코드를 보세요. '내가 필요한 값이 채워져 있는가'를 명시적으로 검사합니다. 단계 순서가 잘못 조립되면 여기서 분명한 오류가 나고, 그렇지 않으면 undefined를 읽어 한참 뒤에 이상한 결과로 나타납니다. Java 예제에서 언급한 '암묵적 의존'을 드러내는 가장 단순한 방법이고, 타입 시스템이 없는 환경에서는 특히 가치가 있습니다. 그리고 알 수 없는 코드 값을 기본값으로 넘기지 않고 거부하는 부분도 같은 생각입니다 — 조용히 틀린 데이터를 흘려보내는 것보다 멈추는 편이 낫습니다.",
        production:
          "몰이 늘어나면 이 단계가 몰별 분기로 가득 찹니다. 그때는 몰별 어댑터를 플러그인으로 두고 이 단계가 선택만 하게 하는 편이 낫습니다 — 마이크로커널 구조와 자연스럽게 맞물립니다.",
        highlightLines: [9, 10, 13],
        highlightNote:
          "앞 단계의 결과가 있는지 확인하는 부분입니다. 조립 순서가 틀리면 여기서 드러납니다.",
        code: `'use strict';

function createNormalizeStage({ mallAdapters }) {
  async function execute(context) {
    // 내가 필요한 값이 채워져 있는가를 명시적으로 확인한다.
    // 단계 순서가 잘못 조립되면 여기서 분명한 오류가 나고,
    // 그렇지 않으면 undefined 를 읽어
    // 한참 뒤에 이상한 결과로 나타난다.
    if (!context.parsed) {
      throw new Error('NORMALIZE_REQUIRES_PARSED: 단계 순서를 확인하세요');
    }

    const adapter = mallAdapters.find((a) => a.supports(context.raw.mallCode));
    if (!adapter) {
      context.rejected = '지원하지 않는 몰 코드: ' + context.raw.mallCode;
      return;
    }

    try {
      context.normalized = adapter.normalize(context.parsed);
    } catch (err) {
      if (err.code === 'UNKNOWN_CODE_VALUE') {
        // 기본값으로 넘기지 않는다.
        // 몰이 코드 값을 추가했다는 신호이고,
        // 조용히 흘려보내면 잘못된 판단이 운영에 들어간다.
        context.rejected = '알 수 없는 코드 값: ' + err.value;
        return;
      }
      throw err;
    }
  }

  return { name: 'normalize', execute };
}

module.exports = { createNormalizeStage };`,
      },
    ],
      },
    ],

  },

  changes: [
    {
      id: "insert-stage",
      label: "단계 추가",
      trigger:
        "주문에 사기 의심 점수를 매기는 단계를 추가해야 합니다. 보강 이후, 검증 이전에 넣어야 합니다.",
      before:
        "여섯 단계가 순서대로 실행됩니다.",
      impactPoint: "점수 계산 단계를 추가하고 다음 단계에 점수를 전달하도록 처리 문맥과 단계 순서를 수정합니다.",
      touched: [
        {
          path: "pipeline/stages/FraudScoreStage.java (신규)",
          why: "점수를 계산해 통과 데이터에 담습니다.",
        },
        {
          path: "pipeline/OrderImportPipeline.java",
          why: "단계 목록에 끼워 넣습니다.",
        },
        {
          path: "pipeline/OrderContext.java",
          why: "점수를 담을 자리를 추가합니다.",
        },
      ],
      untouched: [
        {
          path: "기존 단계들",
          why: "각 단계가 자기 앞뒤를 모르므로, 사이에 단계가 끼어들어도 영향이 없습니다.",
        },
      ],
      caveat:
        "'한 줄 추가'로 끝나는 것은 새 단계가 기존 단계의 결과만 읽고 바꾸지 않을 때입니다. 바꾸기 시작하면 다릅니다 — 사기 점수 단계가 주문 상태를 '보류'로 바꾸면, 뒤의 검증과 저장 단계가 그 상태를 알아야 하고 분기가 생깁니다. 그러면 단계가 늘어난 것이 아니라 단계 간 약속이 복잡해진 것입니다. 그리고 OrderContext에 필드가 계속 추가되는 것도 주의할 점입니다 — 단계가 열 개가 되면 통과 데이터가 거대한 가방이 되고, 어느 필드가 어느 단계에서 채워지는지 아무도 모르게 됩니다. 그때는 단계를 그룹으로 묶어 중간 결과를 명시적인 타입으로 만드는 편이 낫습니다.",
      condition:
        "새 단계가 읽기 위주일 것. 그리고 통과 데이터가 아직 관리 가능한 크기일 것.",
      versus:
        "400줄짜리 메서드였다면 '어디에 끼워 넣을지'부터 고민해야 하고, 앞뒤 변수의 상태를 전부 확인해야 합니다.",
    },
    {
      id: "slow-stage",
      label: "병렬 처리",
      trigger:
        "정보 보강 단계가 느려서 전체 처리량이 떨어집니다. 다른 단계는 여유가 있습니다.",
      before:
        "모든 단계가 같은 프로세스에서 순차 실행됩니다.",
      impactPoint: "정보 보강을 독립적으로 확장할 수 있도록 앞뒤에 큐를 두고 작업 데이터를 메시지로 전달합니다.",
      touched: [
        {
          path: "pipeline/ 구성",
          why: "보강 단계를 별도 프로세스로 떼고 앞뒤를 큐로 잇습니다.",
        },
        {
          path: "통과 데이터 직렬화",
          why: "프로세스를 넘어가므로 메시지로 변환해야 합니다.",
        },
      ],
      untouched: [
        {
          path: "각 단계의 내부 로직",
          why: "단계가 입력을 받아 출력을 내는 모양이 같으므로, 처리 내용은 그대로입니다.",
        },
      ],
      caveat:
        "이것이 파이프라인 구조의 가장 큰 이점이자 가장 큰 함정입니다. 이점은 분명합니다 — 단계가 이미 분리되어 있으므로 떼어 내기 쉽고, 떼어 낸 단계만 늘릴 수 있습니다. 함정은 떼어 내는 순간 성격이 완전히 달라진다는 것입니다. ① 통과 데이터가 직렬화 가능해야 하고, 커지면 전송 비용이 듭니다. ② 중복 전달이 생기므로 그 단계가 멱등해야 합니다. ③ 한 요청의 처리가 여러 프로세스에 흩어져 추적이 어려워집니다 — 하나의 스택 트레이스가 사라집니다. ④ 트랜잭션으로 묶을 수 없게 됩니다. 그래서 '느리니까 떼어 낸다'를 결정하기 전에 먼저 볼 것이 있습니다 — 그 단계가 느린 이유가 N+1 조회나 캐시 부재는 아닌가. 대개는 그것부터 고치는 편이 훨씬 쌉니다.",
      condition:
        "통과 데이터가 직렬화 가능하고 크지 않을 것. 그리고 그 단계가 멱등할 것.",
      versus:
        "한 덩어리 코드였다면 떼어 낼 경계 자체가 없어서, 분리하기 전에 먼저 쪼개야 합니다.",
    },
    {
      id: "reorder",
      label: "순서 변경",
      trigger:
        "중복 제거를 정규화보다 먼저 하면 불필요한 변환을 줄일 수 있을 것 같습니다.",
      before:
        "파싱 → 정규화 → 중복 제거 순서입니다.",
      impactPoint: "정규화 전에도 같은 주문을 식별할 수 있는지 확인한 뒤 중복 제거 단계를 앞당깁니다.",
      touched: [
        {
          path: "pipeline/OrderImportPipeline.java",
          why: "목록의 순서를 바꿉니다.",
        },
        {
          path: "pipeline/stages/DeduplicateStage.java",
          why: "정규화된 주문 번호 대신 원본에서 번호를 읽어야 합니다.",
        },
      ],
      untouched: [
        {
          path: "다른 단계들",
          why: "서로를 직접 참조하지 않기 때문입니다.",
        },
      ],
      caveat:
        "순서를 바꾸는 것이 '한 줄 수정'처럼 보이지만 숨은 의존이 걸립니다. 중복 제거 단계는 정규화된 주문 번호를 쓰고 있었는데, 앞으로 옮기면 그 값이 아직 없습니다. 이 의존은 코드 어디에도 명시되어 있지 않고 통과 데이터를 통해 암묵적으로 전달되므로, 컴파일은 통과하고 런타임에 null을 읽습니다. 그래서 실무에서는 두 가지 중 하나를 합니다 — ① 각 단계 시작에서 필요한 값의 존재를 명시적으로 확인한다(위 JavaScript 예제의 방식) ② 통과 데이터를 단계별 타입으로 나눈다(ParsedOrder → NormalizedOrder → EnrichedOrder). 후자가 안전하지만 타입이 늘어나고, 전자가 가볍지만 런타임 검사입니다. 단계가 적으면 전자로 충분하고, 많아지면 후자로 가는 것이 자연스러운 순서입니다.",
      condition:
        "단계 간 암묵적 의존을 식별할 수 있을 것.",
      versus:
        "순서를 바꾸는 일 자체가 가능하다는 것이 파이프라인의 이점입니다. 한 덩어리 코드에서는 '순서를 바꾼다'는 선택지가 아예 없습니다.",
    },
  ],

  pros: [
    {
      claim: "각 단계를 따로 읽고 따로 테스트할 수 있습니다",
      because:
        "단계가 한 가지만 하고 입출력이 정해져 있어, 앞 단계를 거치지 않고도 테스트할 수 있습니다. 검증 로직을 확인하려고 파싱과 변환을 전부 돌릴 필요가 없어집니다. 400줄 메서드와 비교하면 차이가 큽니다.",
      unless:
        "단계가 통과 데이터에 암묵적으로 의존하면, 테스트에서 그 상태를 만드는 것이 여전히 번거롭습니다.",
    },
    {
      claim: "전체 흐름이 한 곳에 보입니다",
      because:
        "파이프라인 구성 파일의 단계 목록이 곧 처리 순서입니다. 이벤트 기반에서 흔히 잃는 '전체 그림'을 이 파일 하나가 지킵니다. 새로 온 사람이 처리 과정을 파악하는 데 몇 분이면 됩니다.",
      unless:
        "단계를 설정으로 조립하게 만들면 이 이점이 사라집니다. 유연성과 가독성이 맞바꿔집니다.",
    },
    {
      claim: "단계를 추가·제거·재배치하기 쉽습니다",
      because:
        "단계들이 서로를 직접 참조하지 않으므로, 사이에 끼워 넣어도 기존 단계가 바뀌지 않습니다. 요구사항이 자주 추가되는 데이터 처리 영역에서 특히 유용합니다.",
      unless:
        "통과 데이터를 통한 암묵적 의존이 있으면 재배치가 런타임 오류로 나타납니다.",
    },
    {
      claim: "병목이 된 단계만 떼어 낼 수 있습니다",
      because:
        "단계가 이미 분리되어 있어 경계가 명확합니다. 느린 단계만 별도 프로세스로 옮기고 그것만 늘릴 수 있습니다.",
      unless:
        "떼어 내는 순간 직렬화, 멱등성, 추적의 비용이 생깁니다. 먼저 그 단계 자체를 최적화하는 편이 대개 더 쌉니다.",
    },
    {
      claim: "어디서 걸렸는지가 분명해집니다",
      because:
        "거부된 단계 이름이 그대로 원인의 위치입니다. '주문이 안 들어왔다'는 문의에 '정규화 단계에서 알 수 없는 코드 값으로 거부됨'이라고 답할 수 있습니다.",
      unless:
        "거부 사유를 구체적으로 남기지 않으면 단계 이름만으로는 부족합니다.",
    },
  ],

  cons: [
    {
      claim: "통과 데이터가 점점 커집니다",
      because:
        "단계가 늘수록 통과 데이터에 필드가 추가되고, 어느 필드가 어느 단계에서 채워지는지 추적하기 어려워집니다. 결국 모든 단계가 모든 것을 볼 수 있는 거대한 가방이 되고, 그러면 단계 간 격리가 이름뿐이 됩니다.",
      unless:
        "단계별로 타입을 나누거나 단계를 그룹으로 묶으면 완화됩니다. 다만 타입이 늘어납니다.",
    },
    {
      claim: "단계 사이에 암묵적 의존이 생깁니다",
      because:
        "A 단계가 채운 값을 B 단계가 읽는 관계가 코드에 명시되지 않습니다. 순서를 바꾸면 컴파일은 통과하고 런타임에 null을 읽습니다. 그리고 이 의존은 단계가 늘수록 복잡해집니다.",
      unless:
        "각 단계 시작에서 필요한 값을 확인하거나 단계별 타입을 쓰면 드러납니다.",
    },
    {
      claim: "단계가 많아지면 흐름을 따라가기 번거롭습니다",
      because:
        "한 처리를 이해하려고 파일 열 개를 열어야 합니다. 한 덩어리 메서드는 읽기 나쁘지만 적어도 한 화면에서 위아래로 따라갈 수는 있습니다.",
      unless:
        "단계 수가 적당하면(대여섯) 오히려 더 읽기 쉽습니다. 쪼개는 적정 크기를 찾는 것이 설계의 일부입니다.",
    },
    {
      claim: "전체가 한 트랜잭션이 아닙니다",
      because:
        "같은 프로세스라면 묶을 수 있지만, 중간 단계가 외부 시스템 상태를 바꾸면 그것은 되돌아가지 않습니다. 분산 구성에서는 아예 불가능합니다.",
      unless:
        "중간 단계를 읽기 전용으로 유지하고 쓰기를 마지막에 모으면 대부분 피할 수 있습니다.",
    },
    {
      claim: "분산하면 비용이 급격히 늘어납니다",
      because:
        "단계마다 프로세스를 두면 운영할 것이 단계 수만큼 늘고, 중복 전달과 순서를 각 단계가 다뤄야 하며, 한 요청의 처리가 여러 곳에 흩어져 추적이 어려워집니다.",
      unless:
        "같은 프로세스 순차 실행으로 유지하면 이 비용이 전혀 없습니다. 대부분은 그것으로 충분합니다.",
    },
  ],

  fit: {
    goodWhen: [
      {
        case: "처리가 여러 단계로 나뉘고 각 단계가 독립적일 때",
        why: "데이터 수집, 변환, 검증, 적재가 전형적입니다. 각 단계가 앞의 결과만 쓰고 뒤를 모른다면 잘 맞습니다.",
      },
      {
        case: "단계가 자주 추가되거나 바뀔 때",
        why: "외부 데이터를 받는 영역은 요구사항이 계속 늘어납니다. 단계를 끼워 넣는 것이 구성 변경으로 끝나면 변경 비용이 일정하게 유지됩니다.",
      },
      {
        case: "단계마다 실패의 성격이 다를 때",
        why: "형식 오류는 즉시 거부, 외부 조회 실패는 재시도 — 이런 구분을 단계별로 다르게 적용할 수 있습니다.",
      },
      {
        case: "특정 단계만 성능 특성이 다를 때",
        why: "나중에 그 단계만 떼어 낼 수 있는 경계가 이미 그어져 있습니다.",
      },
    ],
    overkillWhen: [
      {
        case: "처리가 두세 줄로 끝날 때",
        why: "단계 인터페이스와 통과 데이터를 만드는 비용이 처리 자체보다 큽니다.",
      },
      {
        case: "단계들이 서로 강하게 얽혀 있을 때",
        why: "뒤 단계의 결과에 따라 앞 단계를 다시 해야 한다면 직선 파이프라인이 맞지 않습니다. 억지로 맞추면 통과 데이터에 제어 플래그가 쌓입니다.",
      },
      {
        case: "분기가 많을 때",
        why: "조건에 따라 전혀 다른 경로로 가야 한다면 파이프라인보다 명시적인 분기가 읽기 쉽습니다.",
      },
      {
        case: "처음부터 전 단계를 분산하려 할 때",
        why: "비용은 즉시 들고 이득은 나중에 옵니다. 같은 프로세스로 시작해 병목이 드러나면 그때 떼어 내는 순서가 맞습니다.",
      },
    ],
    teamNeeds:
      "① 단계의 적정 크기에 대한 합의 — 너무 잘게 쪼개면 파일만 늘고, 너무 크면 쪼갠 의미가 없습니다. ② 통과 데이터 설계 규칙 — 무엇을 담고 무엇을 담지 않을지. ③ 거부 사유를 구체적으로 남기는 습관 — '검증 실패'로만 남기면 추적할 수 없습니다. ④ 단계가 상태를 들지 않는다는 원칙. 분산 구성으로 간다면 여기에 멱등성과 단계별 모니터링이 추가됩니다.",
    smallProjectCost:
      "작은 프로젝트에서도 '여러 단계를 거치는 처리'가 있으면 쓸 가치가 있습니다. 다만 인터페이스와 추상화를 먼저 만들 필요는 없습니다 — 메서드를 단계별로 나누고 순서대로 호출하는 것만으로 이득의 절반은 얻습니다. 각 메서드가 한 가지만 하고, 호출하는 곳에서 전체 순서가 보이면 충분합니다. Stage 인터페이스와 통과 데이터 객체는 단계를 재배치하거나 동적으로 조립할 필요가 실제로 생겼을 때 도입하면 됩니다.",
  },

  misconceptions: [
    {
      claim: "파이프라인을 쓰려면 단계마다 프로세스를 나누고 큐로 이어야 한다.",
      verdict: "아니요",
      explanation:
        "같은 프로세스에서 메서드를 순서대로 호출하는 것도 파이프라인입니다. 그리고 대부분의 경우 그것으로 충분합니다. 분산 구성은 특정 단계를 독립적으로 확장해야 할 때의 선택이고, 그 순간 직렬화·멱등성·추적 비용이 모두 생깁니다. 유닉스의 `grep | sort | uniq`도 각 명령이 별도 프로세스이지만 그것은 운영체제가 공짜로 해 주는 일이고, 분산 시스템에서 같은 일을 하려면 비용이 듭니다. 같은 프로세스로 시작해 병목이 드러나면 그 단계만 떼어 내는 순서가 맞습니다.",
    },
    {
      claim: "단계로 쪼개면 각 단계가 독립적이 된다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "코드 참조는 끊기지만 데이터 의존은 남습니다. 보강 단계가 채운 값을 검증 단계가 읽는다면, 둘 사이에 문서화되지 않은 약속이 있는 것입니다. 이 의존은 컴파일러가 잡아 주지 않아서 순서를 바꾸면 런타임에 null을 읽습니다. 진짜 독립적이려면 각 단계가 자기에게 필요한 입력을 명시하고, 그것이 없으면 분명하게 실패해야 합니다. 그래서 각 단계 시작에서 필요한 값의 존재를 확인하거나, 통과 데이터를 단계별 타입으로 나누는 방법을 씁니다.",
    },
    {
      claim: "단계를 잘게 쪼갤수록 좋다.",
      verdict: "아니요",
      explanation:
        "단계가 늘면 통과 데이터가 커지고 암묵적 의존이 복잡해지며, 한 처리를 이해하려고 파일 열 개를 열어야 합니다. 쪼개는 기준은 '한 가지 일'인데, 그 '한 가지'의 크기는 상황이 정합니다. 함께 바뀌는 것들은 한 단계에 두는 편이 낫습니다 — 몰별 필드 매핑과 날짜 형식 변환은 몰이 바뀌면 함께 바뀌므로 한 단계입니다. 반대로 형식 검증과 업무 검증은 바뀌는 이유가 달라서 나눌 가치가 있습니다.",
    },
    {
      claim: "파이프라인은 책임 연쇄 패턴과 같다.",
      verdict: "부분적으로 맞습니다",
      explanation:
        "구조는 비슷하지만 흐름의 통제 위치가 다릅니다. 책임 연쇄에서는 각 처리자가 '다음에게 넘길지'를 스스로 정하므로 순서 정보가 각 처리자에 흩어집니다. 파이프라인에서는 구성이 순서를 정하고 각 단계는 자기 앞뒤를 모릅니다. 이 차이가 중요한 이유는 전체 흐름을 아는 자리가 있느냐 없느냐이기 때문입니다 — 파이프라인 구성 파일 하나만 읽으면 처리 전체를 알 수 있다는 것이 이 구조의 큰 이점이고, 각 단계가 다음을 직접 호출하기 시작하면 그 이점이 사라집니다.",
    },
  ],

  related: [
    {
      slug: "message-queue",
      relation:
        "단계 사이를 큐로 이으면 각 단계를 독립적으로 확장하고 재시작할 수 있습니다.",
    },
    {
      slug: "microkernel",
      relation:
        "단계를 플러그인으로 두면 파이프라인 구성을 설정으로 바꿀 수 있습니다. 대신 흐름을 코드로 알 수 없게 됩니다.",
    },
    {
      slug: "event-driven",
      relation:
        "파이프라인은 흐름이 한 곳에 보이고, 이벤트 연쇄는 흩어집니다. 비슷해 보이지만 추적 가능성이 정반대입니다.",
    },
    {
      slug: "layered",
      relation:
        "층 안의 한 처리를 다시 파이프라인으로 쪼갤 수 있습니다. 서로 다른 층위의 결정입니다.",
    },
    {
      slug: "vertical-slice",
      relation:
        "한 기능의 처리를 단계로 쪼개는 것은 슬라이스 안에서도 유용합니다.",
    },
  ],

  takeaways: [
    "복잡한 처리를 한 가지 일만 하는 단계로 쪼개고, 입출력 형식을 표준화해 조합합니다.",
    "흐름의 통제는 파이프라인 구성이 갖습니다. 각 단계가 다음을 직접 호출하면 전체 흐름을 아는 자리가 사라집니다.",
    "코드 참조는 끊기지만 통과 데이터를 통한 암묵적 의존은 남습니다. 각 단계가 필요한 입력을 명시하게 만들어야 합니다.",
    "같은 프로세스 순차 실행으로도 이득의 대부분을 얻습니다. 분산은 병목이 드러난 뒤의 선택입니다.",
    "쪼개는 기준은 '함께 바뀌는가'입니다. 잘게 쪼갤수록 좋은 것이 아니라, 바뀌는 이유가 다를 때 나눌 가치가 있습니다.",
  ],

  quiz: [
    {
      question:
        "중복 제거 단계를 정규화 앞으로 옮겼더니, 컴파일은 되는데 실행하면 null 오류가 납니다. 원인과 예방책은?",
      options: [
        "단계 인터페이스가 잘못 설계되었다. 각 단계가 다음 단계를 직접 호출하게 바꿔야 한다.",
        "중복 제거 단계가 정규화된 주문 번호에 암묵적으로 의존하고 있었다. 각 단계가 필요한 입력의 존재를 명시적으로 확인하거나, 통과 데이터를 단계별 타입으로 나눈다.",
        "파이프라인에서는 순서를 바꾸면 안 된다.",
        "통과 데이터를 전역 변수로 만들면 해결된다.",
      ],
      answerIndex: 1,
      explanation:
        "단계들은 서로를 직접 참조하지 않지만 통과 데이터를 통해 연결되어 있습니다. 중복 제거가 `context.normalized.orderNumber`를 읽고 있었다면 정규화 이후여야만 동작하는데, 이 제약은 코드 어디에도 적혀 있지 않습니다. 해법은 두 가지입니다 — 각 단계 시작에서 필요한 값을 확인해 분명한 오류를 내거나(가볍고 런타임 검사), 통과 데이터를 ParsedOrder → NormalizedOrder → EnrichedOrder처럼 단계별 타입으로 나누어 컴파일 단계에서 걸리게 하거나(안전하지만 타입이 늘어남). 단계가 적으면 전자로 충분하고, 많아지면 후자가 낫습니다. 첫 번째는 더 나쁜 방향입니다 — 각 단계가 다음을 호출하면 순서가 각 단계에 흩어져 재배치 자체가 불가능해집니다.",
      sectionAnchor: "changes",
      sectionLabel: "요구사항이 바뀌면",
    },
    {
      question:
        "정보 보강 단계가 느려서 전체 처리량이 낮습니다. 가장 먼저 검토할 것은?",
      options: [
        "그 단계를 별도 프로세스로 떼어 내고 큐로 잇는다.",
        "그 단계 자체의 문제를 먼저 본다 — 상품을 항목마다 조회하는 N+1이 아닌지, 캐시할 수 있는 조회가 아닌지.",
        "단계를 더 잘게 쪼갠다.",
        "파이프라인을 포기하고 한 메서드로 합친다.",
      ],
      answerIndex: 1,
      explanation:
        "단계를 떼어 내면(첫 번째) 직렬화, 멱등성, 추적, 운영 비용이 한꺼번에 생깁니다. 그 비용을 치르기 전에 그 단계가 왜 느린지를 봐야 하고, 데이터 보강 단계에서 가장 흔한 원인은 항목마다 조회하는 N+1입니다. 한 번에 모아 조회하는 것만으로 수십 배 빨라지는 경우가 많고, 비용은 코드 몇 줄입니다. 단계로 쪼갰다고 이런 문제가 사라지지 않고 오히려 각 단계가 '내 일만' 보느라 놓치기 쉽습니다. 떼어 내는 것은 그 단계 자체를 최적화한 뒤에도 느릴 때의 선택이고, 그때는 이미 경계가 그어져 있어 쉽습니다 — 그것이 파이프라인의 진짜 이점입니다.",
      sectionAnchor: "code",
      sectionLabel: "코드로 보기",
    },
    {
      question:
        "파이프라인에서 각 단계가 '다음 단계를 호출할지'를 스스로 결정하게 바꾸면 무엇을 잃습니까?",
      options: [
        "성능이 나빠진다.",
        "전체 흐름을 아는 자리가 사라진다. 순서 정보가 각 단계에 흩어져, 처리 과정을 알려면 모든 단계를 열어 봐야 한다.",
        "단계를 테스트할 수 없게 된다.",
        "통과 데이터를 쓸 수 없게 된다.",
      ],
      answerIndex: 1,
      explanation:
        "파이프라인 구성 파일의 단계 목록이 곧 전체 처리 순서라는 점이 이 구조의 큰 이점입니다. 한 파일만 읽으면 '주문을 받으면 무슨 일이 일어나는가'를 알 수 있고, 새로 온 사람이 몇 분이면 파악합니다. 각 단계가 다음을 직접 호출하면(책임 연쇄에 가까운 형태) 그 정보가 흩어져서 흐름을 알려면 모든 단계를 따라가야 합니다. 이벤트 기반이 흔히 잃는 것과 같은 성질의 상실이고, 파이프라인은 흐름의 통제를 한 곳에 모아 그것을 피합니다. 순서를 바꾸는 일도 구성 한 줄이 아니라 여러 단계의 수정이 됩니다.",
      sectionAnchor: "overview",
      sectionLabel: "한눈에 이해하기",
    },
  ],

  sources: [
    {
      title: "Pipes and Filters pattern",
      author: "Microsoft Learn · Azure Architecture Center",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters",
      helpsWith: "처리를 독립된 단계로 나누고 각 단계의 입출력을 연결하는 방식입니다.",
      checkedOn: "2026-12-15",
      kind: "기업 엔지니어링 문서",
    },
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
  ],
};
