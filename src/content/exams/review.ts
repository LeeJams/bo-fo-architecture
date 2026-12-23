// A short cue shown only after submission. The same architecture can test different concepts.
interface ReviewCue {
  criterion: string;
  term?: string;
}

export const reviewCues: Record<string, ReviewCue> = {
  "fe-01": {
    criterion: "어디에서 가져왔는지보다 누가 원본을 바꿀 수 있는지 확인하세요.",
    term: "server-state",
  },
  "fe-02": {
    criterion: "이미 보이는 HTML에 클릭과 입력 동작을 연결하는 단계입니다.",
    term: "hydration",
  },
  "fe-03": { criterion: "배포 뒤에 일부 페이지만 다시 만들 수 있는지 살펴보세요.", term: "isr" },
  "fe-04": {
    criterion: "서버에서 실행한 코드 중 브라우저에도 보내야 하는 코드를 구분하세요.",
    term: "render-boundary",
  },
  "fe-05": {
    criterion: "정적 문서에서 실제로 동작을 붙여야 하는 구역만 찾으세요.",
    term: "hydration",
  },
  "fe-06": {
    criterion: "같은 값을 함께 쓰는 자식들의 가장 가까운 공통 부모를 찾으세요.",
    term: "single-source-of-truth",
  },
  "fe-07": {
    criterion: "주문을 바꾼 뒤 목록과 상세가 같은 원본을 다시 읽어야 합니다.",
    term: "staleness",
  },
  "fe-08": {
    criterion: "느린 구역을 기다리는 동안 먼저 보여 줄 수 있는 내용을 분리하세요.",
    term: "ssr",
  },
  "fe-09": { criterion: "방문자가 오기 전에도 완성할 수 있는 화면인지 따져 보세요.", term: "ssg" },
  "fe-10": {
    criterion: "한 기능을 바꿀 때 함께 여는 파일이 어디에 모여 있는지 살펴보세요.",
    term: "layer-slice",
  },
  "fe-11": {
    criterion: "각 팀이 맡은 화면을 독립적으로 배포할 필요가 있는지 확인하세요.",
    term: "independent-deployability",
  },
  "fe-12": {
    criterion: "서로 다른 빌드 결과를 실행 중에 불러와야 하는지 확인하세요.",
    term: "bundle",
  },
  "fe-13": {
    criterion: "연결이 끊긴 동안에도 조회할 자료와 기기에 남길 작업을 나누세요.",
    term: "service-worker",
  },
  "fe-14": { criterion: "자바스크립트가 실패해도 기본 폼만으로 제출이 끝나야 합니다." },
  "fe-15": {
    criterion: "어떤 변경을 여러 프로젝트에 한 번에 적용해야 하는지 따져 보세요.",
    term: "dependency",
  },
  "fe-16": {
    criterion: "여러 화면에서 함께 바꾸는 값과 한 화면의 임시 값을 나누세요.",
    term: "ui-state",
  },
  "fe-17": {
    criterion: "첫 페이지가 뜨기까지 걸리는 시간과 이후 전환 시간을 따로 재세요.",
    term: "csr",
  },
  "fe-18": { criterion: "HTML을 받은 뒤 스크립트 없이 제출까지 되는지 확인하세요.", term: "ssr" },
  "fe-19": {
    criterion: "작은 조각을 실제 페이지로 조립했을 때의 모습까지 검토하세요.",
    term: "component",
  },
  "fe-20": {
    criterion: "어떤 값을 읽는지 따라가면 변경의 영향 범위를 알 수 있습니다.",
    term: "reactivity-term",
  },
  "fe-21": {
    criterion: "함께 바뀌는 화면 요소와 독립적으로 고칠 요소를 구분하세요.",
    term: "component",
  },
  "fe-22": {
    criterion: "액션은 발생한 일을 기록하고 상태를 바꾸는 일은 저장소가 맡습니다.",
    term: "unidirectional-flow",
  },
  "fe-23": {
    criterion: "외부 데이터를 가져오는 책임과 받은 값을 표시하는 책임을 나누세요.",
    term: "props",
  },
  "fe-24": {
    criterion: "필요한 구현을 사용하는 곳에서 직접 만드는지 밖에서 받는지 확인하세요.",
    term: "dependency",
  },
  "fe-25": {
    criterion: "상태를 보관하는 위치와 다음 상태를 만드는 규칙을 함께 보세요.",
    term: "single-source-of-truth",
  },
  "fe-26": {
    criterion: "코드를 보관하는 단위와 실행물을 배포하는 단위는 다를 수 있습니다.",
    term: "independent-deployability",
  },
  "fe-27": {
    criterion: "공통 코드에 주문이나 배송 같은 특정 업무의 규칙이 섞였는지 확인하세요.",
    term: "layer-slice",
  },
  "fe-28": {
    criterion: "동작을 연결할 구역의 수와 각 구역의 코드 크기를 살펴보세요.",
    term: "hydration",
  },
  "fe-29": {
    criterion: "서로 맞춰야 하는 두 상태를 하나의 값에서 읽게 하세요.",
    term: "single-source-of-truth",
  },
  "fe-30": {
    criterion: "서로 다른 결과를 만드는 필터는 캐시 키에서도 구분해야 합니다.",
    term: "server-state",
  },
  "fe-31": {
    criterion: "추가한 계약이 실제로 구현 교체나 테스트를 쉽게 만드는지 따져 보세요.",
    term: "interface",
  },
  "fe-32": {
    criterion: "중간 컴포넌트가 직접 준비하는 데이터나 맡은 역할이 있는지 보세요.",
    term: "props",
  },
  "fe-33": {
    criterion: "화면을 나눴을 때 팀 사이의 배포 대기가 줄어드는지 확인하세요.",
    term: "independent-deployability",
  },
  "fe-34": { criterion: "방문자가 잠깐 이전 내용을 봐도 되는지 먼저 따져 보세요.", term: "isr" },
  "fe-35": {
    criterion: "첫 HTML을 보내기 전에 서버가 어느 조회를 기다리는지 찾으세요.",
    term: "ssr",
  },
  "fe-36": {
    criterion: "연결이 돌아왔을 때 다시 보낸 작업이 중복 처리될 수 있습니다.",
    term: "idempotency",
  },
  "fe-37": { criterion: "스크립트를 꺼도 브라우저가 원래 제공하던 동작이 남아야 합니다." },
  "fe-38": {
    criterion: "항상 함께 배포한다면 실행 중에 모듈을 조합하는 비용을 따져 보세요.",
    term: "independent-deployability",
  },
  "fe-39": {
    criterion: "한 번만 쓰는 화면 조각도 독립적인 책임을 가질 수 있습니다.",
    term: "component",
  },
  "fe-40": {
    criterion: "Flux에서 방향이 정해지는 대상은 데이터 흐름입니다.",
    term: "unidirectional-flow",
  },
  "fe-41": {
    criterion: "계약의 이름과 인자가 호출하는 쪽의 업무를 표현하는지 보세요.",
    term: "interface",
  },
  "fe-42": {
    criterion: "분리한 뒤 한 가지 변경을 이해하기가 더 쉬워졌는지 확인하세요.",
    term: "component",
  },
  "fe-43": {
    criterion: "저장소를 합친 뒤에도 프로젝트 간 참조 규칙을 검사해야 합니다.",
    term: "module",
  },
  "fe-44": {
    criterion: "훅을 쓰더라도 데이터를 준비하고 그리는 책임은 구분할 수 있습니다.",
    term: "props",
  },
  "fe-45": {
    criterion: "같은 상태와 액션으로 항상 같은 결과를 재현할 수 있어야 합니다.",
    term: "unidirectional-flow",
  },
  "be-01": {
    criterion: "코드의 책임과 실제 실행 환경이 각각 어디에서 나뉘는지 확인하세요.",
    term: "layer-slice",
  },
  "be-02": {
    criterion: "포트의 계약은 업무에 필요한 기능을 기준으로 안쪽에서 정합니다.",
    term: "port",
  },
  "be-03": {
    criterion: "실행 순서와 소스 코드가 참조하는 방향을 따로 그려 보세요.",
    term: "dependency",
  },
  "be-04": { criterion: "상태를 바꿀 때와 조회할 때 쓰는 모델이 분리됐는지 보세요.", term: "cqrs" },
  "be-05": { criterion: "큐에 작업을 맡기면 소비자가 나중에 처리할 수 있습니다.", term: "message" },
  "be-06": {
    criterion: "모듈 하나만 고친 뒤 그 부분만 배포할 수 있는지 확인하세요.",
    term: "independent-deployability",
  },
  "be-07": { criterion: "교체가 잦은 외부 기술을 계약 뒤로 분리하세요.", term: "adapter" },
  "be-08": {
    criterion: "기능 하나를 수정할 때 함께 바뀌는 코드부터 모으세요.",
    term: "layer-slice",
  },
  "be-09": {
    criterion: "목록 조회에 필요한 모양과 쓰기 규칙을 지키는 모델을 비교하세요.",
    term: "cqrs",
  },
  "be-10": {
    criterion: "이미 일어난 사실을 알리면 구독자가 각자 반응할 수 있습니다.",
    term: "event",
  },
  "be-11": {
    criterion: "서비스마다 확정한 작업을 실패 시 어떻게 상쇄할지 정하세요.",
    term: "compensation",
  },
  "be-12": {
    criterion: "클라이언트마다 필요한 응답 모양과 변경 주기를 비교하세요.",
    term: "interface",
  },
  "be-13": { criterion: "모든 요청이 거치는 곳에 공통 검사를 모을 수 있습니다.", term: "inbound" },
  "be-14": { criterion: "어떤 사건이 실행을 시작하고 작업은 언제 끝나는지 보세요.", term: "event" },
  "be-15": {
    criterion: "이벤트 이력을 순서대로 재생해 현재 상태를 복원할 수 있어야 합니다.",
    term: "event",
  },
  "be-16": {
    criterion: "서로 자주 호출하는 기능을 나누면 네트워크 통신 비용까지 더해집니다.",
    term: "independent-deployability",
  },
  "be-17": {
    criterion: "세 구조 모두 바깥 구현이 안쪽의 업무 규칙을 참조하도록 설계합니다.",
    term: "dip",
  },
  "be-18": {
    criterion: "이벤트를 보낸 순서대로 처리해야 한다면 순서를 보장할 별도 장치가 필요합니다.",
    term: "event",
  },
  "be-19": {
    criterion: "저장 기술의 자료형이 업무 계층까지 노출되는지 확인하세요.",
    term: "dependency",
  },
  "be-20": {
    criterion: "이미 확정한 작업은 그 효과를 상쇄하는 새 작업으로 보상합니다.",
    term: "compensation",
  },
  "be-21": { criterion: "여러 기능이 한 배포 단위로 묶이는지 확인하세요.", term: "module" },
  "be-22": {
    criterion: "같은 단어가 팀마다 다른 뜻으로 쓰이는 지점을 찾아보세요.",
    term: "bounded-context",
  },
  "be-23": {
    criterion: "DB와 웹 코드를 빼고 업무 규칙만 빌드할 수 있는지 확인하세요.",
    term: "dip",
  },
  "be-24": {
    criterion: "코어와 플러그인이 어떤 공통 계약을 참조하는지 확인하세요.",
    term: "interface",
  },
  "be-25": {
    criterion: "응답이 늦어도 서버에서 작업은 이미 끝났을 수 있습니다.",
    term: "idempotency",
  },
  "be-26": { criterion: "처리 단계의 순서는 파이프라인 구성이 결정합니다." },
  "be-27": {
    criterion: "서비스를 쓰는 쪽이 계약만으로 호출할 수 있어야 합니다.",
    term: "interface",
  },
  "be-28": {
    criterion: "코드 참조를 막아도 테이블을 함께 수정하면 모듈이 서로 얽힙니다.",
    term: "module",
  },
  "be-29": {
    criterion: "경계가 자주 바뀔 때는 한 배포 단위 안에서 먼저 분리해 보세요.",
    term: "module",
  },
  "be-30": {
    criterion: "한 배포 단위 안에서도 업무별로 모델을 분리할 수 있습니다.",
    term: "bounded-context",
  },
  "be-31": { criterion: "특정 업체만 요구하는 절차는 해당 플러그인 안에 두세요.", term: "adapter" },
  "be-32": {
    criterion: "호출자가 결과를 받기 전에 반드시 끝나야 하는 작업만 남기세요.",
    term: "sync-async",
  },
  "be-33": {
    criterion: "단계를 분리해도 한 프로세스 안에서 순서대로 실행할 수 있습니다.",
    term: "sync-async",
  },
  "be-34": { criterion: "네트워크를 한 번 더 거치는 비용만큼 중간 계층이 가치를 주는지 보세요." },
  "be-35": {
    criterion: "조회 전용 경로가 업무 규칙을 우회해 데이터를 바꾸지 않도록 하세요.",
    term: "cqrs",
  },
  "be-36": {
    criterion: "변경 이력에서 항상 함께 고치는 코드가 어느 모듈에 있는지 보세요.",
    term: "module",
  },
  "be-37": {
    criterion: "구현을 바꿔도 소비자가 기대하는 동작과 약속을 지켜야 합니다.",
    term: "interface",
  },
  "be-38": {
    criterion: "기능 변경이 여러 기술 계층에 얼마나 흩어지는지 확인하세요.",
    term: "layer-slice",
  },
  "be-39": {
    criterion: "나중에 처리한다면 진행 상태와 완료 여부를 확인할 수 있어야 합니다.",
    term: "sync-async",
  },
  "be-40": {
    criterion: "한 계층을 바꿨을 때 그 영향이 어디까지 전파되는지 확인하세요.",
    term: "dependency",
  },
  "be-41": {
    criterion: "코드의 층 수와 네트워크로 나뉜 실행 단위 수를 따로 세세요.",
    term: "layer-slice",
  },
  "be-42": {
    criterion: "이 문맥에서 마이크로커널은 앱의 공통 코어와 확장 기능을 나눕니다.",
    term: "interface",
  },
  "be-43": {
    criterion: "지금 겪는 복잡도가 서비스를 나눠 운영할 비용보다 큰지 따져 보세요.",
    term: "independent-deployability",
  },
  "be-44": {
    criterion: "현재 상태를 복원할 때 원본으로 삼는 것이 주문 테이블인지 이벤트 이력인지 보세요.",
    term: "event",
  },
  "be-45": {
    criterion: "두 방식이 서비스 경계와 운영 책임을 나누는 기준을 비교하세요.",
    term: "independent-deployability",
  },
};
