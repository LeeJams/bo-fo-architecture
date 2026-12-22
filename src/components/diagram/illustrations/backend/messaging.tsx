import {
  type Illustration,
  paper,
  muted,
  blue,
  violet,
  green,
  red,
  tint,
  text,
  note,
  rect,
  node,
  dot,
  stroke,
  tip,
  arrow,
} from "../drawing";

export const requestResponse: Illustration = {
  height: 350,
  caption:
    "결제 결과가 돌아온 뒤에 주문 확정 여부를 정합니다. 기다리는 동안 다른 요청을 처리할 수 있습니다.",
  description:
    "아래로 시간이 흐릅니다. 주문 서비스가 결제 요청을 보낸 뒤 결제 서비스의 승인 응답을 받아 주문을 확정합니다.",
  draw: () => (
    <>
      {node(146, 51, 166, "주문 서비스", blue)}
      {node(474, 51, 166, "결제 서비스", violet)}
      {stroke("M146 76 V311 M474 76 V311", muted, true)}
      {rect(137, 111, 18, 183, tint(blue, 25), 5, blue)}
      {rect(465, 126, 18, 106, tint(violet, 25), 5, violet)}
      {arrow(158, 127, 462, 127, blue)}
      {text(310, 102, "요청  ·  결제 승인", 19, blue)}
      {arrow(462, 230, 158, 230, violet, true)}
      {text(310, 204, "응답  ·  승인 완료", 19, violet)}
      {note(310, 159, "같은 요청과 응답 한 쌍")}
      {node(146, 301, 151, "주문 확정", green)}
      {arrow(50, 126, 50, 242)}
      {note(50, 101, "시간")}
    </>
  ),
};

export const eventDriven: Illustration = {
  height: 344,
  caption:
    "주문 서비스는 생성 사실을 한 번 알립니다. 구독자들은 같은 소식을 받아 각자 필요한 일을 합니다.",
  description:
    "주문 생성 이벤트를 받은 브로커가 알림, 통계, 쿠폰 서비스로 전달합니다. 발행자는 구독자들의 응답을 기다리지 않습니다.",
  draw: () => (
    <>
      {node(92, 172, 144, "주문 서비스", blue, "발행자")}
      {arrow(168, 172, 225, 172, blue)}
      {text(190, 110, "주문 생성됨", 17, blue)}
      {stroke("M193 131 V155", blue, true)}
      {dot(289, 172, 60, tint(violet, 10), violet)}
      {dot(289, 172, 49, paper, tint(violet, 56))}
      {text(289, 172, "브로커", 20, violet)}
      {[70, 172, 274].map((y, i) => (
        <g key={i}>
          {arrow(i === 1 ? 353 : 344, i === 1 ? 172 : i === 0 ? 139 : 205, 425, y, green, true)}
          {node(
            505,
            y,
            150,
            ["알림 발송", "통계 집계", "쿠폰 지급"][i],
            green,
            "구독자 " + (i + 1),
          )}
        </g>
      ))}
      {note(210, 285, "하나의 이벤트 → 여러 반응", violet, 18)}
    </>
  ),
};

export const messageQueue: Illustration = {
  height: 333,
  caption:
    "한 큐에서 대기 중인 보고서 작업을 여러 워커가 나눠 처리합니다. 완료 확인이 없으면 재전달될 수 있습니다.",
  description:
    "생산자가 보고서 요청을 큐에 넣습니다. 작업 1은 워커 A가 처리하고 완료를 알리며 작업 2와 3은 큐에 대기합니다.",
  draw: () => (
    <>
      {text(287, 57, "작업 큐  ·  Queue", 20, violet)}
      {node(87, 160, 132, "보고서 API", blue, "생산자")}
      {arrow(156, 160, 199, 160, blue)}
      {stroke("M204 112 H372 M204 208 H372", violet, false, 4)}
      {[235, 291, 347].map((x, i) => (
        <g key={x}>
          {rect(x - 22, 127, 44, 66, i === 2 ? paper : tint(violet), 8, tint(violet, 63), i === 2)}
          {text(x, 160, i === 2 ? "" : String(3 - i), 22, violet)}
        </g>
      ))}
      {arrow(370, 143, 438, 95, green)}
      {node(510, 91, 132, "워커 A", green, "작업 1 처리")}
      {node(510, 242, 132, "워커 B", muted, "대기 중")}
      {stroke("M510 128 V179 H389", green, true)}
      {tip(380, 179, 180, green)}
      {note(451, 156, "완료 확인", green, 16)}
      {note(287, 244, "남은 작업 2건", violet, 18)}
    </>
  ),
};

export const pipeline: Illustration = {
  height: 315,
  caption:
    "각 필터가 데이터를 한 번씩 가공해 다음 단계로 넘깁니다. 검증을 통과하지 못한 주문은 따로 보관합니다.",
  description:
    "수신한 주문이 형식 검사, 정규화, 중복 제거, 업무 검증을 거쳐 저장됩니다. 두 검증 단계에서 오류가 나면 거부 보관함으로 이동합니다.",
  draw: () => (
    <>
      {text(300, 41, "주문 수신부터 저장까지", 20, muted)}
      {[blue, violet, violet, green, green].map((c, i) => {
        const x = 14 + i * 114;
        return (
          <g key={i}>
            <path
              d={`M${x} 85 h95 l19 38 -19 38 h-95 l19 -38Z`}
              fill={tint(c, 16)}
              stroke={c}
              strokeWidth={1.5}
            />
            {text(x + 59, 123, ["형식 검사", "정규화", "중복 제거", "업무 검증", "저장"][i], 18, c)}
          </g>
        );
      })}
      {stroke("M73 169 V249 H201 M415 169 V249 H399", red, true)}
      {tip(208, 249, 0, red)}
      {tip(391, 249, 180, red)}
      {note(133, 218, "형식 오류", red)}
      {note(481, 218, "규칙 위반", red)}
      {node(300, 249, 176, "거부 보관함", red)}
    </>
  ),
};
