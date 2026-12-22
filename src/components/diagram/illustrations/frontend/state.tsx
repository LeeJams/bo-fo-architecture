import {
  type Illustration,
  paper,
  ink,
  muted,
  blue,
  violet,
  green,
  gold,
  tint,
  text,
  note,
  rect,
  zone,
  node,
  dot,
  stroke,
  tip,
  arrow,
  db,
} from "../drawing";

export const flux: Illustration = {
  height: 350,
  caption:
    "사용자 입력으로 새 액션이 만들어집니다. 디스패처가 액션을 전달하면 저장소가 상태를 바꾸고 뷰가 다시 그려집니다.",
  description:
    "시계 방향으로 액션, 디스패처, 저장소, 뷰가 이어집니다. 화면에서 다음 입력이 일어나면 새 액션이 생깁니다.",
  draw: () => (
    <>
      {stroke("M206 64 H389 M487 100 V241 M389 281 H209 M112 242 V103", blue, false, 3)}
      {tip(395, 64, 0, blue)}
      {tip(487, 246, 90, blue)}
      {tip(203, 281, 180, blue)}
      {tip(112, 99, -90, blue)}
      {node(112, 64, 177, "액션", blue, "Action")}
      {node(487, 64, 177, "디스패처", violet, "Dispatcher")}
      {node(487, 281, 177, "저장소", green, "Store")}
      {node(112, 281, 177, "뷰", gold, "View")}
      {text(300, 40, "주문 선택됨", 17, blue)}
      {text(300, 310, "변경 알림", 17, blue)}
      {rect(52, 151, 122, 41, paper, 9)}
      {rect(424, 151, 126, 41, paper, 9)}
      {text(112, 171, "다음 입력", 18, gold)}
      {text(487, 171, "액션 전달", 18, violet)}
      {dot(300, 172, 75, tint(blue, 8))}
      {text(300, 160, "단방향", 23, blue)}
      {text(300, 189, "데이터 흐름", 20, blue)}
    </>
  ),
};

export const centralStore: Illustration = {
  height: 350,
  caption:
    "Redux 예시입니다. 리듀서가 다음 상태를 계산하면 각 화면은 선택자로 필요한 값만 읽습니다.",
  description:
    "화면에서 보낸 액션이 스토어에 들어갑니다. 리듀서가 이전 상태와 액션을 사용해 새 상태를 만들고 목록과 배지는 같은 상태를 구독합니다.",
  draw: () => (
    <>
      {node(104, 65, 161, "주문 목록", blue)}
      {node(496, 65, 161, "상단 배지", green)}
      {zone(75, 148, 450, 176, violet, false)}
      {text(300, 176, "중앙 스토어  ·  Store", 21, violet)}
      {node(184, 253, 176, "리듀서", violet, "이전 상태 + 액션")}
      {arrow(275, 253, 326, 253, violet)}
      {node(417, 253, 176, "새 상태", green, "주문 12건")}
      {arrow(120, 91, 120, 145, blue)}
      {note(81, 117, "액션", blue)}
      {stroke("M417 217 V119 H184 Q171 119 171 108 V95 M417 119 H462 Q475 119 475 108 V95", green)}
      {tip(171, 90, -90, green)}
      {tip(475, 90, -90, green)}
      {rect(244, 99, 112, 38, paper, 11)}
      {text(300, 117, "선택자", 18, green)}
    </>
  ),
};

export const serverState: Illustration = {
  height: 345,
  caption:
    "서버의 주문이 원본입니다. 목록과 배지는 같은 키의 사본을 읽고, 변경 후 캐시를 무효화하면 다시 조회할 수 있습니다.",
  description:
    "서버에서 받은 주문 사본을 조회 키 orders에 보관합니다. 목록과 배지는 이 사본을 공유합니다. 화면의 필터 값은 따로 관리합니다.",
  draw: () => (
    <>
      {db(107, 96, 164, "서버 원본", blue)}
      {arrow(194, 77, 332, 77, blue)}
      {note(263, 51, "응답", blue, 18)}
      {arrow(332, 120, 194, 120, violet, true)}
      {note(263, 148, "다시 조회", violet, 18)}
      {rect(340, 33, 234, 131, tint(violet, 11), 15, tint(violet, 66))}
      {text(457, 62, "쿼리 캐시", 21, violet)}
      {note(457, 91, "키  ['orders']", violet, 17)}
      {rect(358, 111, 198, 37, paper, 8)}
      {text(457, 130, "주문 사본", 18, violet)}
      {stroke("M455 165 V202 H277 V238 M455 202 H505 V238", green)}
      {tip(277, 246, 90, green)}
      {tip(505, 246, 90, green)}
      {node(277, 271, 142, "주문 목록", green)}
      {node(505, 271, 142, "건수 배지", green)}
      {zone(24, 211, 154, 98, muted)}
      {text(101, 241, "화면 상태", 19, muted)}
      {note(101, 274, "선택 필터", ink)}
    </>
  ),
};

export const reactivity: Illustration = {
  height: 345,
  caption:
    "필터를 바꾸면 그 값을 읽었던 목록과 합계가 갱신됩니다. 필터를 읽지 않은 전체 건수는 그대로입니다.",
  description:
    "필터와 주문 데이터에서 표시 목록을 계산하고 그 결과로 합계와 표를 갱신합니다. 전체 건수는 주문 데이터에만 의존합니다.",
  draw: () => (
    <>
      {text(93, 38, "원본 값", 18, muted)}
      {text(298, 38, "파생 값", 18, muted)}
      {text(507, 38, "화면", 18, muted)}
      {node(91, 103, 139, "필터 변경", gold)}
      {node(91, 236, 139, "주문 데이터", muted)}
      {node(298, 103, 148, "표시 목록", violet)}
      {node(298, 236, 148, "주문 합계", violet)}
      {node(507, 103, 138, "표 갱신", green)}
      {node(507, 236, 138, "합계 갱신", green)}
      {arrow(163, 103, 221, 103, gold)}
      {arrow(298, 127, 298, 211, violet)}
      {arrow(376, 103, 435, 103, green)}
      {arrow(376, 236, 435, 236, green)}
      {stroke("M160 236 H190 V135 L218 112", muted, true)}
      {tip(221, 109, -36)}
      {stroke("M91 259 V300 H346", muted, true)}
      {note(458, 300, "전체 건수 유지", muted, 18)}
    </>
  ),
};
