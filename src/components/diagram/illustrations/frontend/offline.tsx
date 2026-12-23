import {
  type Illustration,
  paper,
  ink,
  blue,
  violet,
  green,
  gold,
  tint,
  note,
  rect,
  zone,
  dot,
  stroke,
  tip,
  arrow,
  label,
  chip,
} from "../drawing";

export const offlineFirst: Illustration = {
  height: 315,
  caption:
    "연결이 끊겨도 저장해 둔 주문을 읽고 변경을 보관합니다. 연결이 돌아오면 대기 중인 변경을 서버로 보냅니다.",
  description:
    "오프라인에서 서비스 워커는 캐시된 주문을 화면에 돌려주고 변경 요청은 기기 안에 보관합니다. 재연결 후 보관함의 요청을 원격 서버로 전송합니다.",
  draw: () => (
    <>
      {zone(13, 18, 264, 277, blue)}
      {label(145, 42, "기기 안", blue)}
      {chip(145, 81, 140, "주문 화면", blue, true)}
      {arrow(119, 100, 119, 129, blue)}
      {arrow(171, 129, 171, 100, green)}
      {chip(145, 150, 165, "서비스 워커", violet, true)}
      {stroke("M75 234 V180 h18 V173", green)}
      {tip(93, 168, -90, green)}
      {label(48, 202, "읽기", green)}
      {arrow(207, 170, 207, 230, gold)}
      {label(236, 202, "쓰기", gold)}
      {chip(80, 250, 116, "로컬 캐시", green)}
      {chip(210, 250, 110, "보관함", gold)}
      {label(364, 49, "원격 서버", green)}
      {[76, 103, 130].map((y) => (
        <g key={y}>
          {rect(309, y, 110, 22, tint(green, 10), 5, green)}
          {dot(322, y + 11, 3.2, green)}
          {stroke(`M380 ${y + 11}h26`, green)}
        </g>
      ))}
      {stroke("M269 250 H364 V161", green, true)}
      {tip(364, 157, -90, green)}
      {rect(298, 178, 132, 55, paper, 8)}
      {label(364, 190, "재연결 후", green)}
      {note(364, 216, "변경 전송", ink)}
    </>
  ),
};
