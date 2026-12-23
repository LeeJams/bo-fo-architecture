import { Clock3, Server } from "lucide-react";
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
  rect,
  zone,
  dot,
  stroke,
  tip,
  arrow,
  label,
  chip,
  screen,
  glyph,
} from "../drawing";
import { pointer, skeleton } from "./ui";

// Keep the generation time in the same place when comparing rendering strategies.
function renderingMoment(title: string, color: string) {
  return (
    <g>
      {rect(15, 14, 418, 43, color, 11)}
      {glyph(Clock3, 47, 35, 23, paper)}
      {text(237, 35, title, 18, paper)}
    </g>
  );
}
function stages(events: [string, string, string]) {
  return (
    <g>
      {arrow(145, 96, 165, 96, muted)}
      {arrow(284, 96, 304, 96, muted)}
      {events.map((event, i) => (
        <g key={event}>{text(80 + 144 * i, 96, event, 17)}</g>
      ))}
    </g>
  );
}
export const csrSpa: Illustration = {
  height: 345,
  caption:
    "빈 HTML을 받은 브라우저가 JS로 주문을 조회해 목록을 그립니다. 항목을 누르면 같은 문서에서 상세 화면으로 바뀝니다.",
  description:
    "첫 HTML에는 주문이 없습니다. JS 실행 후 1042번이 목록에 나타나며 선택하면 클라이언트 라우터가 전체 문서를 다시 받지 않고 상세 화면으로 전환합니다.",
  draw: () => (
    <>
      {renderingMoment("브라우저에서 JS 실행 후 그리기", green)}
      {stages(["첫 응답", "데이터 조회", "화면 전환"])}
      {[80, 224, 368].map((x, i) => (
        <g key={x}>{screen(x - 64, 126, 128, 137, i ? green : blue)}</g>
      ))}
      {rect(30, 163, 100, 82, tint(muted, 5), 6, muted, true)}
      {label(80, 204, "빈 HTML", muted)}
      {label(224, 182, "주문 목록")}
      {chip(224, 222, 102, "#1042", green, true)}
      {pointer(242, 226)}
      {label(368, 171, "주문 상세")}
      {text(368, 202, "#1042", 19, green)}
      {label(368, 236, "결제 완료")}
      {chip(80, 305, 126, "서버 응답", blue)}
      {chip(296, 305, 270, "브라우저 · 같은 문서 유지", green)}
    </>
  ),
};

export const ssr: Illustration = {
  height: 345,
  caption:
    "서버는 요청이 들어오면 주문을 조회해 HTML을 만듭니다. 주문은 첫 화면부터 보이고 하이드레이션이 끝나면 버튼도 작동합니다.",
  description:
    "서버가 주문 1042번을 포함한 HTML을 보냅니다. 브라우저는 먼저 주문을 표시하고 JS로 상세 버튼의 동작을 연결합니다.",
  draw: () => (
    <>
      {renderingMoment("요청마다 서버에서 HTML 생성", blue)}
      {stages(["서버 렌더링", "첫 화면", "동작 연결"])}
      {zone(16, 126, 128, 137, blue, false)}
      {glyph(Server, 80, 156, 28, blue)}
      {label(80, 193, "주문 조회", blue)}
      {label(80, 234, "HTML 생성", blue)}
      {arrow(80, 205, 80, 219, blue)}
      {[224, 368].map((x, i) => (
        <g key={x}>
          {screen(x - 64, 126, 128, 137, green)}
          {text(x, 183, "#1042", 19)}
          {chip(x, 222, 101, "상세 보기", i ? green : muted, !!i)}
        </g>
      ))}
      {pointer(395, 226)}
      {chip(80, 305, 126, "서버 응답", blue)}
      {chip(296, 305, 270, "브라우저 · 하이드레이션", green)}
    </>
  ),
};

export const staticRendering: Illustration = {
  height: 346,
  caption:
    "빌드 시 이용 안내 페이지를 HTML 파일로 만듭니다. 두 방문자는 서버가 새로 그릴 때까지 기다리지 않고 CDN에서 같은 파일을 받습니다.",
  description:
    "첫 방문 전 빌드 단계에서 이용 안내 HTML이 완성됩니다. 파일을 CDN에 올린 뒤 여러 방문자에게 같은 HTML을 보냅니다.",
  draw: () => (
    <>
      {renderingMoment("방문 전에 빌드로 HTML 생성", violet)}
      {stages(["빌드", "배포", "방문 요청"])}
      {zone(14, 125, 255, 142, violet)}
      {[0, 1, 2].map((i) => (
        <g key={i}>{rect(25 + 6 * i, 148 + i * 6, 86, 81, paper, 7, violet)}</g>
      ))}
      {label(80, 182, "이용 안내", violet)}
      {skeleton(48, 196, 61)}
      {arrow(127, 200, 170, 200, violet)}
      {glyph(Server, 219, 179, 45, blue)}
      {text(219, 231, "CDN", 19, blue)}
      {[167, 256].map((y) => (
        <g key={y}>
          {arrow(246, 200, 303, y, green)}
          {screen(307, y - 41, 126, 77, green)}
          {label(370, y, "이용 안내", green)}
          {rect(326, y + 16, 88, 6, tint(green, 28), 3)}
        </g>
      ))}
      {label(139, 310, "미리 만든 HTML", violet)}
      {label(369, 320, "같은 파일", green)}
    </>
  ),
};

export const incrementalRegeneration: Illustration = {
  height: 363,
  caption:
    "만료 뒤 첫 요청에는 기존 v1을 보냅니다. 백그라운드에서 재생성이 성공하면 다음 요청부터 새 HTML인 v2를 받습니다.",
  description:
    "빌드한 HTML v1이 만료된 후 첫 요청이 응답과 재생성 두 갈래로 나뉩니다. v1은 즉시 전송되고, 새로 만든 v2는 이후 요청에 사용됩니다.",
  draw: () => (
    <>
      {renderingMoment("만료 후 요청을 받아 HTML 재생성", violet)}
      {label(81, 101, "빌드", blue)}
      {chip(81, 143, 123, "캐시 v1", blue, true)}
      {arrow(148, 143, 207, 143, blue)}
      {dot(220, 143, 7, gold)}
      {label(220, 101, "만료 후 첫 요청", gold)}
      {arrow(230, 143, 295, 143, gold)}
      {screen(302, 78, 131, 107, gold)}
      {label(368, 125, "즉시 응답", gold)}
      {text(368, 158, "v1", 21, gold)}
      {stroke("M220 154 V197 H76 V217", violet, true)}
      {tip(76, 223, 90, violet)}
      {label(151, 176, "동시에", violet)}
      {zone(16, 228, 265, 117, violet)}
      {label(149, 253, "백그라운드", violet)}
      {chip(79, 303, 95, "재생성", violet)}
      {arrow(132, 303, 157, 303, violet)}
      {chip(218, 303, 104, "캐시 v2", green, true)}
      {arrow(274, 303, 300, 303, green)}
      {screen(304, 234, 129, 108, green)}
      {label(368, 280, "다음 요청", green)}
      {text(368, 313, "v2", 21, green)}
    </>
  ),
};
