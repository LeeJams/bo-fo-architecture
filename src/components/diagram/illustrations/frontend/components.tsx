import {
  type Illustration,
  paper,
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
  stroke,
  tip,
  arrow,
  browser,
} from "../drawing";

export const componentBased: Illustration = {
  height: 351,
  caption:
    "왼쪽 주문 화면의 필터와 표가 오른쪽 트리의 구성 요소에 대응합니다. 표는 같은 행 컴포넌트를 반복 사용합니다.",
  description:
    "주문 페이지 아래에 필터와 주문 표가 있습니다. 표 아래의 두 행은 같은 구조입니다. 부모가 값을 내려주고 자식은 선택을 부모에게 알립니다.",
  draw: () => (
    <>
      {browser(22, 31, 242, 285)}
      {text(143, 84, "주문 목록", 22, blue)}
      {rect(40, 111, 206, 45, tint(violet), 7, tint(violet, 55))}
      {text(143, 134, "필터   ·   전체  ▾", 18, violet)}
      {rect(40, 171, 206, 125, tint(green, 8), 7, green)}
      {[185, 236].map((y, i) => (
        <g key={i}>
          {rect(50, y, 186, 44, paper, 6)}
          {text(143, y + 22, i ? "#1043    배송 중" : "#1042    결제 완료", 17, green)}
        </g>
      ))}
      {node(428, 54, 201, "주문 페이지", blue)}
      {stroke("M428 76 V97 H354 V115 M428 97 H505 V115", muted)}
      {node(354, 139, 119, "필터", violet)}
      {node(505, 139, 119, "주문 표", green)}
      {stroke("M505 162 V185 H463 V202 M505 185 H547 V202", green)}
      {[463, 547].map((x) => (
        <g key={x}>{node(x, 227, 66, "행", green)}</g>
      ))}
      {arrow(315, 261, 315, 303, blue)}
      {text(363, 282, "값 전달", 17, blue)}
      {arrow(453, 303, 453, 261, violet)}
      {text(515, 282, "선택 알림", 17, violet)}
    </>
  ),
};

export const presentationalContainer: Illustration = {
  height: 317,
  caption:
    "컨테이너가 주문을 조회하고, 표는 받은 값을 그립니다. 사용자가 행을 선택하면 콜백을 호출합니다.",
  description:
    "컨테이너가 API를 조회해 표시 컴포넌트에 주문 목록을 전달합니다. 화면에서 행을 선택하면 컨테이너에 선택 이벤트를 보냅니다.",
  draw: () => (
    <>
      {zone(24, 25, 198, 264, blue, false)}
      {text(123, 56, "컨테이너", 22, blue)}
      {note(123, 83, "Container", blue)}
      {node(123, 135, 141, "주문 API", blue)}
      {arrow(123, 162, 123, 193, blue)}
      {text(123, 217, "조회와 필터링", 18, blue)}
      {note(123, 252, "데이터 준비")}
      {zone(378, 25, 198, 264, green, false)}
      {text(477, 56, "표시 컴포넌트", 21, green)}
      {note(477, 83, "Presentation", green)}
      {browser(394, 112, 166, 119, green)}
      {text(477, 158, "#1042   접수", 17, green)}
      {rect(400, 178, 154, 37, tint(green), 5)}
      {text(477, 196, "#1043   배송", 17, green)}
      {note(477, 252, "주문 표 그리기")}
      {arrow(224, 137, 375, 137, blue)}
      {text(300, 112, "값 · props", 18, blue)}
      {arrow(375, 196, 224, 196, green)}
      {text(300, 223, "선택 콜백", 18, green)}
    </>
  ),
};

export const liftingState: Illustration = {
  height: 325,
  caption:
    "필터와 표가 함께 쓰는 상태는 가장 가까운 공통 부모로 옮깁니다. 한 곳에서만 쓰는 값은 그대로 둡니다.",
  description:
    "왼쪽은 필터와 표가 각자 값을 가져 상태가 어긋납니다. 오른쪽에서는 부모의 결제 필터 하나가 두 자식에게 내려갑니다.",
  draw: () => (
    <>
      {[128, 472].map((x, i) => (
        <g key={i}>
          {text(x, 41, i ? "끌어올린 뒤" : "옮기기 전", 22, i ? green : muted)}
          {node(x, 112, 191, "주문 페이지", i ? green : muted, i ? "필터 상태 = 결제" : undefined)}
          {stroke(`M${x} ${i ? 146 : 135} V175 h-53 V207 M${x} 175 h53 V207`, i ? green : muted)}
          {[-53, 53].map((k) => (
            <g key={k}>
              {i === 1 && tip(x + k, 212, 90, green)}
              {node(
                x + k,
                252,
                98,
                k < 0 ? "필터" : "표",
                i ? green : k < 0 ? blue : gold,
                k > 0 && !i ? "전체" : "결제",
              )}
            </g>
          ))}
        </g>
      ))}
      {arrow(246, 158, 355, 158, blue)}
      {text(300, 128, "상태 이동", 18, blue)}
    </>
  ),
};
