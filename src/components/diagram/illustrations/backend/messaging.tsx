import {
  Bell,
  ChartColumn,
  ClipboardList,
  CopyMinus,
  CreditCard,
  Database,
  FileChartColumn,
  FileCheck,
  Hourglass,
  Inbox,
  ListFilter,
  Mail,
  RadioTower,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import {
  type Illustration,
  paper,
  muted,
  blue,
  violet,
  green,
  gold,
  red,
  tint,
  text,
  note,
  rect,
  zone,
  dot,
  stroke,
  tip,
  arrow,
  label,
  chip,
  step,
  glyph,
} from "../drawing";

export const requestResponse: Illustration = {
  height: 337,
  caption:
    "주문 서비스는 결제 결과를 받은 뒤 주문을 확정합니다. 아래로 갈수록 시간이 흐르고, 점선은 원래 요청에 대한 응답입니다.",
  description:
    "왼쪽 주문 서비스가 오른쪽 결제 서비스에 승인 요청을 보냅니다. 대기 구간 뒤에 승인 응답이 돌아오고 주문이 확정됩니다.",
  draw: () => (
    <>
      {[blue, violet].map((c, i) => {
        const x = i ? 355 : 93;
        return (
          <g key={c}>
            {rect(x - 77, 16, 154, 47, c, 11)}
            {glyph(i ? CreditCard : ClipboardList, x - 54, 40, 23, paper)}
            {text(x + 16, 40, i ? "결제 서비스" : "주문 서비스", 18, paper)}
            {stroke(`M${x} 64 V${i ? 305 : 290}`, muted, true)}
            {rect(x - 7, i ? 112 : 80, 14, i ? 121 : 205, tint(c, 20), 7, c)}
          </g>
        );
      })}
      {arrow(35, 119, 35, 265, muted)}
      {note(35, 96, "시간")}
      {step(143, 93, 1, blue)}
      {text(238, 93, "결제 승인 요청", 18, blue)}
      {arrow(104, 119, 344, 119, blue)}
      {rect(132, 145, 184, 56, tint(gold, 10), 10)}
      {glyph(Hourglass, 158, 173, 22, gold)}
      {label(240, 173, "결제 결과 대기", gold)}
      {arrow(344, 229, 104, 229, violet, true)}
      {step(143, 257, 2, violet)}
      {text(238, 257, "승인 완료 응답", 18, violet)}
      {chip(94, 305, 141, "주문 확정", green, true)}
    </>
  ),
};

export const eventDriven: Illustration = {
  height: 327,
  caption:
    "주문 서비스가 ‘주문 생성됨’을 한 번 발행합니다. 구독자 세 곳은 같은 이벤트를 받아 서로 기다리지 않고 각자의 일을 합니다.",
  description:
    "주문 생성 이벤트가 브로커에서 알림, 통계, 쿠폰 구독자로 분기합니다. 각 경로에 같은 봉투가 그려져 하나의 사실을 모두 전달받는다는 점을 나타냅니다.",
  draw: () => (
    <>
      {label(69, 34, "발행자", blue)}
      {label(209, 34, "이벤트 브로커", violet)}
      {label(369, 34, "구독자", green)}
      {zone(14, 108, 106, 92, blue, false)}
      {glyph(ClipboardList, 67, 135, 30, blue)}
      {label(67, 176, "주문 서비스", blue)}
      {arrow(122, 154, 155, 154, blue)}
      {dot(209, 154, 49, tint(violet), violet)}
      {glyph(RadioTower, 209, 145, 32, violet)}
      {label(209, 177, "분배", violet)}
      {[80, 154, 228].map((y, i) => {
        const mailY = [97, 154, 211][i];
        return (
          <g key={y}>
            {arrow(i === 1 ? 260 : 245, i === 1 ? 154 : i ? 190 : 118, 306, y, violet, true)}
            {rect(262, mailY - 12, 25, 24, paper, 4)}
            {glyph(Mail, 274, mailY, 20, violet)}
            {rect(310, y - 29, 124, 58, tint(green, 10), 10, tint(green, 58))}
            {glyph(i === 0 ? Bell : i === 1 ? ChartColumn : Ticket, 331, y, 21, green)}
            {label(385, y, ["알림 발송", "통계 집계", "쿠폰 지급"][i], green)}
          </g>
        );
      })}
      {rect(55, 218, 162, 36, tint(blue), 9)}
      {glyph(Mail, 81, 236, 20, blue)}
      {label(154, 236, "주문 생성됨", blue)}
      {stroke("M137 218 V158", blue, true)}
      {text(224, 295, "한 번 발행 · 모든 구독자가 수신", 18)}
    </>
  ),
};

export const messageQueue: Illustration = {
  height: 331,
  caption:
    "보고서 작업 하나는 한 번에 한 워커가 가져갑니다. 완료 확인을 받지 못하면 같은 작업을 다른 워커가 다시 처리할 수 있습니다.",
  description:
    "보고서 API가 작업을 큐에 넣습니다. 워커 A는 1번, 워커 B는 2번을 처리하고 3번과 4번은 대기합니다. 점선은 완료 확인입니다.",
  draw: () => (
    <>
      {label(66, 39, "생산자", blue)}
      {label(206, 39, "작업 큐", violet)}
      {label(371, 39, "소비자", green)}
      {glyph(FileChartColumn, 62, 128, 38, blue)}
      {label(63, 175, "보고서 API", blue)}
      {arrow(114, 150, 140, 150, blue)}
      {stroke("M147 115 H261 M147 185 H261", violet, false, 3)}
      {[4, 3].map((n, i) => (
        <g key={n}>
          {rect(153 + 55 * i, 126, 46, 48, tint(violet, 12), 7, violet)}
          {text(176 + 55 * i, 150, String(n), 22, violet)}
        </g>
      ))}
      {note(204, 208, "대기 중")}
      {[91, 209].map((y, i) => (
        <g key={y}>
          {arrow(262, i ? 174 : 126, 305, y, green)}
          {zone(310, y - 37, 123, 74, green, false)}
          {label(371, y - 14, i ? "워커 B" : "워커 A", green)}
          {step(342, y + 13, i + 1, green)}
          {label(389, y + 13, "처리 중")}
        </g>
      ))}
      {stroke("M335 129 V171 M335 150 H274", green, true)}
      {tip(267, 150, 180, green)}
      {dot(335, 150, 3.5, green)}
      {label(387, 150, "완료 확인", green)}
      {rect(17, 266, 414, 49, tint(violet, 9), 11)}
      {text(224, 290, "대기 중인 작업을 워커가 나눠 처리", 18, violet)}
    </>
  ),
};

export const pipeline: Illustration = {
  height: 299,
  caption:
    "업무 검증까지 통과한 주문만 저장합니다. 형식 오류와 규칙 위반은 발견한 단계에서 정상 경로를 벗어납니다.",
  description:
    "주문이 형식 검사, 정규화, 중복 제거, 업무 검증, 저장 순으로 진행합니다. 두 검증 단계에서 거부된 주문은 아래의 보관함으로 이동합니다.",
  draw: () => (
    <>
      {label(66, 32, "주문 수신", blue)}
      {arrow(118, 32, 332, 32, muted)}
      {label(390, 32, "처리 완료", green)}
      {[blue, violet, violet, green, green].map((c, i) => {
        const x = 11 + i * 84;
        return (
          <g key={i}>
            <path
              d={`M${x} 65 h72 l16 50 -16 50 h-72 l14 -50 Z`}
              fill={i === 4 ? green : tint(c, 12)}
              stroke={c}
              strokeWidth={1.5}
            />
            {glyph(
              i === 0
                ? FileCheck
                : i === 1
                  ? ListFilter
                  : i === 2
                    ? CopyMinus
                    : i === 3
                      ? ShieldCheck
                      : Database,
              x + 44,
              97,
              27,
              i === 4 ? paper : c,
            )}
            {label(
              x + 44,
              137,
              ["형식 검사", "정규화", "중복 제거", "업무 검증", "저장"][i],
              i === 4 ? paper : c,
            )}
          </g>
        );
      })}
      {stroke("M55 168 V250 H121 M308 168 V239 Q308 250 297 250 H291", red, true)}
      {tip(128, 250, 0, red)}
      {tip(288, 250, 180, red)}
      {label(104, 203, "형식 오류", red)}
      {label(363, 203, "규칙 위반", red)}
      {rect(134, 222, 148, 55, tint(red, 10), 11, tint(red, 64))}
      {glyph(Inbox, 156, 249, 23, red)}
      {text(223, 250, "거부 보관함", 18, red)}
    </>
  ),
};
