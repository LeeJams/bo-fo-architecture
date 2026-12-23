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
  note,
  rect,
  zone,
  dot,
  stroke,
  tip,
  arrow,
  label,
  chip,
  screen,
} from "../drawing";
import { pointer, skeleton } from "./ui";

function timeline(events: [string, string, string]) {
  return (
    <>
      {arrow(129, 28, 167, 28, muted)}
      {arrow(281, 28, 318, 28, muted)}
      {events.map((event, i) => (
        <g key={event}>{label(82 + 142 * i, 28, event)}</g>
      ))}
    </>
  );
}
export const csrSpa: Illustration = {
  height: 296,
  caption: "브라우저가 빈 문서에 목록을 그립니다. 주문을 선택하면 같은 문서에서 상세로 전환합니다.",
  description:
    "첫 요청은 HTML 셸과 JS를 받습니다. 브라우저에서 API를 호출해 목록을 그린 뒤 SPA 라우터가 새 문서를 받지 않고 상세 화면을 표시합니다.",
  draw: () => (
    <>
      {timeline(["첫 요청", "JS 실행", "화면 전환"])}
      {[82, 224, 366].map((x, i) => (
        <g key={x}>
          {screen(x - 62, 82, 124, 134, i === 0 ? muted : green)}
          {label(x, 59, ["HTML 셸", "데이터 조회", "라우터"][i], i === 0 ? blue : green)}
        </g>
      ))}
      {rect(32, 120, 100, 81, tint(muted, 4), 6, tint(muted, 45), true)}
      {note(82, 160, "빈 화면")}
      {label(224, 127, "주문 목록")}
      {chip(224, 162, 94, "#1042", green, true)}
      {pointer(246, 164)}
      {label(366, 127, "주문 상세")}
      {label(366, 157, "#1042", green)}
      {note(366, 186, "결제 완료", ink)}
      {chip(82, 257, 124, "서버 응답", blue)}
      {chip(295, 257, 266, "브라우저에서 그리기", green)}
    </>
  ),
};

export const ssr: Illustration = {
  height: 296,
  caption:
    "서버가 주문이 담긴 HTML을 보냅니다. 브라우저에서 하이드레이션이 끝나면 상세 버튼에 연결된 동작을 쓸 수 있습니다.",
  description:
    "요청 후 서버가 주문을 조회해 HTML을 만듭니다. 브라우저에 주문이 표시된 뒤 자바스크립트가 이벤트를 연결합니다.",
  draw: () => (
    <>
      {timeline(["첫 요청", "화면 표시", "동작 연결"])}
      {label(82, 59, "서버 렌더링", blue)}
      {rect(20, 82, 124, 134, tint(blue, 8), 10, tint(blue, 50))}
      {label(82, 111, "주문 조회", blue)}
      {arrow(82, 131, 82, 157, blue)}
      {label(82, 183, "HTML 생성", blue)}
      {[224, 366].map((x, i) => (
        <g key={x}>
          {label(x, 59, i ? "JS 연결" : "HTML 수신", green)}
          {screen(x - 62, 82, 124, 134, green)}
          {label(x, 130, "#1042")}
          {chip(x, 173, 94, "상세 보기", i ? green : muted, !!i)}
        </g>
      ))}
      {pointer(392, 176)}
      {chip(82, 257, 124, "서버", blue)}
      {chip(295, 257, 266, "브라우저에서 하이드레이션", green)}
    </>
  ),
};

export const staticRendering: Illustration = {
  height: 292,
  caption:
    "이용 안내 HTML은 빌드 때 한 번 만듭니다. 방문자가 요청할 때마다 CDN이 같은 파일을 보냅니다.",
  description:
    "빌드 단계에서 주문 이용 안내를 HTML 파일로 만들어 CDN에 배포합니다. 두 방문자는 각자 요청해 동일한 파일을 받습니다.",
  draw: () => (
    <>
      {timeline(["빌드", "배포", "방문자 요청"])}
      {rect(19, 64, 264, 196, tint(blue, 5), 13, tint(blue, 55), true)}
      {label(151, 91, "요청 전에 준비", blue)}
      {[0, 6, 12].map((i) => (
        <g key={i}>{rect(34 + i, 118 + i, 84, 96, paper, 7, blue)}</g>
      ))}
      {label(88, 154, "이용 안내", blue)}
      {skeleton(56, 174, 62)}
      {label(88, 211, "HTML", blue)}
      {arrow(136, 177, 173, 177, blue)}
      {[142, 166, 190].map((y) => (
        <g key={y}>
          {rect(181, y, 82, 20, paper, 4, green)}
          {dot(194, y + 10, 3.5, green)}
          {stroke(`M226 ${y + 10}h26`, green)}
        </g>
      ))}
      {label(222, 233, "CDN", green)}
      {[65, 179].map((y) => (
        <g key={y}>
          {arrow(267, 176, 310, y + 42, green)}
          {screen(313, y, 115, 83, green)}
          {label(370, y + 43, "이용 안내", green)}
          {rect(329, y + 61, 80, 6, tint(green, 25), 3)}
        </g>
      ))}
    </>
  ),
};

export const incrementalRegeneration: Illustration = {
  height: 311,
  caption:
    "만료 후 첫 요청에는 기존 HTML을 바로 보냅니다. 동시에 시작한 재생성이 성공한 뒤에야 새 버전을 받습니다.",
  description:
    "빌드한 v1의 유효 기간이 지난 뒤 요청이 들어오면 응답과 재생성으로 분기합니다. 재생성이 성공할 때까지 v1을 유지하고, 이후 v2를 제공합니다.",
  draw: () => (
    <>
      {label(82, 39, "빌드", blue)}
      {label(224, 39, "만료 후 첫 요청", gold)}
      {label(366, 39, "이전 HTML", gold)}
      {chip(82, 88, 116, "캐시 v1", blue, true)}
      {arrow(144, 88, 211, 88, blue)}
      {dot(224, 88, 7, gold)}
      {arrow(234, 88, 299, 88, gold)}
      {chip(366, 88, 124, "즉시 응답 v1", gold)}
      {stroke("M224 99 V131 H118 V153", violet, true)}
      {tip(118, 158, 90, violet)}
      {label(308, 130, "동시에 실행", violet)}
      {zone(21, 164, 266, 119, violet)}
      {label(154, 190, "백그라운드", violet)}
      {chip(85, 233, 96, "재생성", violet)}
      {arrow(136, 233, 167, 233, violet)}
      {chip(222, 233, 102, "캐시 v2", green, true)}
      {arrow(292, 233, 309, 233, green)}
      {screen(314, 172, 114, 111, green)}
      {label(371, 218, "다음 요청", green)}
      {label(371, 253, "응답 v2", green)}
    </>
  ),
};
