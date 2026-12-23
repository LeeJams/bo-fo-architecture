import {
  type Illustration,
  paper,
  ink,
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
  label,
  chip,
  step,
} from "../drawing";

export const requestResponse: Illustration = {
  height: 303,
  caption:
    "주문 서비스는 결제 응답을 받은 뒤 주문을 확정합니다. 응답을 기다리는 동안 다른 요청을 처리할 수도 있습니다.",
  description:
    "위에서 아래로 시간이 지납니다. 주문 서비스가 승인 요청을 보내면 결제 서비스가 승인 결과를 돌려줍니다. 주문 서비스가 이 결과를 확인한 후 주문을 확정합니다.",
  draw: () => (
    <>
      {label(40, 77, "시간", muted)}
      {arrow(40, 100, 40, 231)}
      {[blue, violet].map((c, i) => {
        const x = i ? 352 : 113;
        return (
          <g key={c}>
            {chip(x, 33, 144, i ? "결제 서비스" : "주문 서비스", c, true)}
            {stroke(`M${x} 52 V278`, muted, true, 1.5)}
            {rect(x - 7, i ? 91 : 67, 14, i ? 120 : 184, tint(c, 22), 6, c)}
          </g>
        );
      })}
      {arrow(124, 94, 342, 94, blue)}
      {label(232, 74, "요청 · 결제 승인", blue)}
      {chip(232, 149, 149, "결제 결과 대기", muted)}
      {arrow(342, 207, 124, 207, violet, true)}
      {label(232, 187, "응답 · 승인 완료", violet)}
      {chip(113, 265, 117, "주문 확정", green, true)}
    </>
  ),
};

export const eventDriven: Illustration = {
  height: 281,
  caption: "주문 서비스가 생성 사실을 한 번 알리면 구독자들이 같은 이벤트를 받아 각자 처리합니다.",
  description:
    "주문 생성 이벤트가 발행자에서 브로커로 이동합니다. 브로커가 같은 이벤트를 알림, 통계, 쿠폰 구독자에게 각각 전달합니다.",
  draw: () => (
    <>
      {node(69, 136, 116, "주문 서비스", blue, "발행자")}
      {arrow(130, 136, 171, 136, blue)}
      {dot(223, 136, 49, tint(violet, 14), violet)}
      {dot(223, 136, 40, paper, tint(violet, 55))}
      {text(223, 136, "브로커", 18, violet)}
      {chip(149, 70, 114, "주문 생성됨", violet)}
      {stroke("M149 90 V129", violet, true)}
      {[46, 136, 226].map((y, i) => (
        <g key={y}>
          {arrow(i === 1 ? 276 : 262, [100, 136, 172][i], 322, y, green, true)}
          {rect(326, y - 30, 109, 60, tint(green, 9), 10, tint(green, 62))}
          {text(380, y - 11, ["알림 발송", "통계 집계", "쿠폰 지급"][i], 18, green)}
          {note(380, y + 12, "구독자 " + (i + 1), ink)}
        </g>
      ))}
      {label(148, 234, "이벤트 하나를 여러 곳에 전달", violet)}
    </>
  ),
};

export const messageQueue: Illustration = {
  height: 274,
  caption:
    "두 워커가 같은 큐에서 서로 다른 보고서 작업을 꺼내 처리합니다. 완료 확인이 없으면 같은 작업이 다시 전달될 수 있습니다.",
  description:
    "생산자가 보고서 작업을 큐에 넣습니다. 워커 A가 1번을, 워커 B가 2번을 처리하는 동안 3번과 4번은 큐에서 대기합니다. 처리 후 워커가 완료를 알립니다.",
  draw: () => (
    <>
      {label(213, 75, "작업 큐 · Queue", violet)}
      {rect(14, 104, 102, 67, tint(blue), 10, tint(blue, 60))}
      {text(65, 124, "보고서 API", 18, blue)}
      {note(65, 150, "생산자", ink)}
      {arrow(120, 138, 151, 138, blue)}
      {stroke("M156 99 H269 M156 176 H269", violet, false, 3)}
      {[4, 3].map((n, i) => (
        <g key={n}>
          {rect(166 + i * 51, 112, 42, 51, tint(violet, 12), 7, tint(violet, 58))}
          {text(187 + i * 51, 137, String(n), 22, violet)}
        </g>
      ))}
      {note(212, 200, "대기 중", violet)}
      {[58, 216].map((y, i) => (
        <g key={y}>
          {arrow(269, i ? 153 : 121, 316, y, green)}
          {rect(320, y - 36, 113, 72, tint(green, 10), 10, tint(green, 60))}
          {label(376, y - 15, "워커 " + (i ? "B" : "A"), green)}
          {step(346, y + 13, i + 1, green)}
          {label(389, y + 13, "처리 중")}
        </g>
      ))}
      {stroke("M410 96 V179 M410 137 H282", green, true)}
      {dot(410, 137, 3, green)}
      {tip(273, 137, 180, green)}
      {label(355, 117, "완료 확인", green)}
    </>
  ),
};

export const pipeline: Illustration = {
  height: 255,
  caption:
    "각 단계의 출력이 다음 단계의 입력이 됩니다. 형식이나 업무 규칙을 통과하지 못한 주문은 따로 보관합니다.",
  description:
    "수신한 주문이 형식 검사, 정규화, 중복 제거, 업무 검증을 거쳐 저장됩니다. 형식 오류와 규칙 위반은 아래의 거부 보관함으로 갈라집니다.",
  draw: () => (
    <>
      {label(64, 35, "주문 수신", blue)}
      {arrow(117, 35, 420, 35, blue)}
      {[blue, violet, violet, green, green].map((c, i) => {
        const x = 14 + 85 * i;
        return (
          <g key={i}>
            <path
              d={`M${x} 66 h71 l14 33 -14 33 h-71 l10 -33 Z`}
              fill={tint(c, 14)}
              stroke={c}
              strokeWidth={1.5}
            />
            {label(x + 45, 99, ["형식 검사", "정규화", "중복 제거", "업무 검증", "저장"][i], c)}
          </g>
        );
      })}
      {stroke("M58 135 V207 H148 M314 135 V207 H299", red, true)}
      {tip(155, 207, 0, red)}
      {tip(293, 207, 180, red)}
      {label(109, 168, "형식 오류", red)}
      {label(371, 168, "규칙 위반", red)}
      {rect(158, 185, 132, 44, tint(red, 10), 10, tint(red, 65))}
      {text(224, 207, "거부 보관함", 18, red)}
    </>
  ),
};
