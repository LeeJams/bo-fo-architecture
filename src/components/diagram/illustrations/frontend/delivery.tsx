import { Database, Eye, FileCode2, MousePointerClick, Timer, Zap } from "lucide-react";
import {
  type Illustration,
  paper,
  ink,
  muted,
  blue,
  violet,
  green,
  tint,
  text,
  note,
  rect,
  zone,
  stroke,
  arrow,
  label,
  chip,
  screen,
  step,
  glyph,
} from "../drawing";
import { pointer, search, row, skeleton } from "./ui";

export const serverComponents: Illustration = {
  height: 340,
  caption:
    "주문을 조회하는 컴포넌트 코드는 서버에 남습니다. 브라우저는 렌더링 결과와 필터에 필요한 데이터를 받아 필터를 작동시킵니다.",
  description:
    "서버의 주문 조회와 목록 렌더링에서 RSC 페이로드를 통해 결과, 클라이언트 컴포넌트 참조와 props가 전달됩니다. 브라우저에서 동작하는 부분은 필터입니다.",
  draw: () => (
    <>
      {text(90, 33, "서버", 19, blue)}
      {text(354, 33, "브라우저", 19, green)}
      {zone(14, 60, 149, 257, blue)}
      {glyph(Database, 88, 95, 33, blue)}
      {label(88, 133, "주문 조회", blue)}
      {arrow(88, 153, 88, 179, blue)}
      {chip(88, 202, 119, "목록 렌더링", blue, true)}
      {stroke("M34 238 H142", tint(blue, 35))}
      {label(88, 262, "조회 코드는", blue)}
      {label(88, 288, "서버에 유지", blue)}
      {glyph(FileCode2, 224, 98, 30, violet)}
      {text(224, 137, "RSC", 19, violet)}
      {arrow(167, 166, 280, 166, violet)}
      {label(224, 193, "렌더링 결과", violet)}
      {note(224, 219, "참조 · props", violet)}
      {screen(285, 60, 149, 257, green)}
      {chip(359, 122, 118, "필터 ▾", green, true)}
      {pointer(387, 128)}
      {row(293, 183, 132, "#1042", "결제")}
      {row(293, 223, 132, "#1043", "배송", blue)}
      {glyph(MousePointerClick, 311, 279, 21, green)}
      {label(375, 279, "필터 JS", green)}
    </>
  ),
};

export const islands: Illustration = {
  height: 342,
  caption:
    "정적인 안내문 안에서 세 영역만 따로 활성화합니다. 검색은 즉시, 복사는 브라우저가 한가할 때, 피드백은 화면에 들어올 때 동작합니다.",
  description:
    "회색 HTML 페이지 안의 검색 폼, 복사 버튼, 피드백 영역을 서로 다른 색과 점선으로 둘렀습니다. 각 영역은 필요한 순간에만 자바스크립트를 실행합니다.",
  draw: () => (
    <>
      {text(134, 29, "정적 HTML", 18, muted)}
      {text(354, 29, "JS 활성화", 18)}
      {screen(14, 54, 242, 271)}
      {rect(25, 87, 219, 49, tint(blue, 6), 9, blue, true)}
      {search(35, 96, 199, "주문 검색")}
      {text(30, 161, "배송 조회 안내", 18, ink, 720, "start")}
      {label(85, 203, "주문 #1042")}
      {rect(152, 180, 92, 46, tint(green, 6), 9, green, true)}
      {chip(198, 203, 74, "복사", green, true)}
      {skeleton(29, 235, 204)}
      {rect(25, 267, 219, 46, tint(violet, 8), 9, violet, true)}
      {label(134, 290, "도움이 됐나요?", violet)}
      {[blue, green, violet].map((c, i) => {
        const y = [111, 203, 290][i];
        return (
          <g key={c}>
            {arrow(299, y, 249, y, c, true)}
            {glyph(i === 0 ? Zap : i === 1 ? Timer : Eye, 339, y - 15, 19, c)}
            {label(384, y - 15, ["검색", "복사", "피드백"][i], c)}
            {note(367, y + 15, ["즉시", "유휴 시간에", "화면에 보일 때"][i], ink)}
          </g>
        );
      })}
    </>
  ),
};

export const progressiveEnhancement: Illustration = {
  height: 342,
  caption:
    "맨 아래 HTML 폼만으로도 주문을 조회할 수 있습니다. CSS로 보기 좋게 다듬고 JS가 가능하면 페이지 이동 없이 결과만 갱신합니다.",
  description:
    "아래에서 위로 쌓인 계단입니다. 기본 HTML은 폼을 전송하고, CSS는 모양만 바꿉니다. 자바스크립트 단계에서는 결과 영역만 갱신합니다.",
  draw: () => (
    <>
      {[blue, green, violet].map((c, i) => {
        const x = 18 + i * 32,
          y = 230 - i * 107;
        return (
          <g key={c}>
            {rect(x, y, 414 - i * 32, 92, tint(c, 8), 11, tint(c, 62))}
            {step(x + 24, y + 26, i + 1, c)}
            {text(x + 47, y + 26, ["HTML", "CSS", "JS"][i], 19, c, 750, "start")}
            {text(
              x + 15,
              y + 63,
              ["폼 제출로 조회", "스타일 적용", "목록만 갱신"][i],
              16,
              ink,
              600,
              "start",
            )}
            {i < 2 ? (
              <g>
                {rect(229, y + 28, 107, 36, paper, i ? 8 : 1, i ? green : muted)}
                {label(282, y + 46, "결제 ▾", i ? green : ink)}
                {rect(345, y + 28, 70, 36, i ? green : paper, i ? 8 : 1, i ? green : muted)}
                {label(380, y + 46, "조회", i ? paper : ink)}
              </g>
            ) : (
              <g>
                {rect(222, y + 19, 194, 54, paper, 8, violet, true)}
                {row(234, y + 46, 168, "#1042", "결제", violet)}
              </g>
            )}
          </g>
        );
      })}
      {arrow(28, 215, 28, 41, muted)}
    </>
  ),
};
