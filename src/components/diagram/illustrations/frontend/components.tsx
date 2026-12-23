import { CircleCheck, TriangleAlert } from "lucide-react";
import {
  type Illustration,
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
  stroke,
  tip,
  arrow,
  label,
  chip,
  screen,
  step,
  glyph,
} from "../drawing";
import { pointer, row } from "./ui";

export const componentBased: Illustration = {
  height: 359,
  caption:
    "화면의 번호를 오른쪽 트리와 맞춰 보세요. 주문 표는 같은 행 컴포넌트 두 개에 서로 다른 주문 데이터를 넘깁니다.",
  description:
    "왼쪽 주문 목록에 1번 필터, 2번 주문 표, 3번 행 두 개가 있습니다. 오른쪽 컴포넌트 트리에서 목록이 필터와 표를 포함하고, 표는 같은 행을 두 번 사용합니다.",
  draw: () => (
    <>
      {text(109, 32, "실제 화면", 19)}
      {text(331, 32, "컴포넌트 트리", 19)}
      {screen(14, 57, 192, 235, blue)}
      {text(110, 106, "주문 목록", 18, blue)}
      {rect(25, 129, 170, 41, tint(violet, 10), 9)}
      {step(45, 149, 1, violet)}
      {label(125, 149, "상태 필터 ▾", violet)}
      {rect(25, 184, 170, 97, tint(green, 7), 9, green)}
      {step(45, 202, 2, green)}
      {label(127, 202, "주문 표", green)}
      {[233, 264].map((y, i) => (
        <g key={y}>
          {step(45, y, 3, gold)}
          {row(59, y, 128, i ? "#1043" : "#1042", i ? "배송" : "결제", i ? blue : green)}
        </g>
      ))}
      {chip(327, 78, 135, "주문 목록", blue, true)}
      {stroke("M327 94 V113 H266 V138 M327 113 H384 V138", blue)}
      {[266, 384].map((x, i) => (
        <g key={x}>
          {rect(x - 48, 139, 96, 43, tint(i ? green : violet, 10), 9)}
          {step(x - 29, 160, i + 1, i ? green : violet)}
          {label(x + 13, 160, i ? "주문 표" : "필터", i ? green : violet)}
        </g>
      ))}
      {stroke("M384 183 V209 H293 V236 M384 209 H391 V236", green)}
      {[293, 391].map((x) => (
        <g key={x}>
          {rect(x - 40, 237, 80, 43, tint(gold, 10), 9)}
          {step(x - 16, 258, 3, gold)}
          {label(x + 15, 258, "행", gold)}
        </g>
      ))}
      {rect(14, 310, 420, 36, tint(gold, 8), 9)}
      {label(224, 328, "행 컴포넌트 하나를 두 번 사용", gold)}
    </>
  ),
};

export const presentationalContainer: Illustration = {
  height: 324,
  caption:
    "컨테이너는 주문을 불러오고 선택값을 저장합니다. 표는 받은 데이터를 그리고, 행을 누르면 선택한 주문 번호만 돌려줍니다.",
  description:
    "왼쪽 컨테이너가 주문 두 건을 props로 오른쪽 표에 보냅니다. 표에서 1043번을 누르면 콜백이 선택 번호를 컨테이너로 돌려줍니다.",
  draw: () => (
    <>
      {text(94, 33, "컨테이너", 19, blue)}
      {text(350, 33, "표시 컴포넌트", 19, green)}
      {zone(14, 62, 156, 239, blue, false)}
      {chip(92, 96, 125, "주문 API", blue, true)}
      {arrow(92, 115, 92, 142, blue)}
      {label(92, 163, "조회 · 필터링", blue)}
      {stroke("M27 187 H157", tint(blue, 38))}
      {label(92, 216, "선택값 저장")}
      {text(92, 256, "#1043", 22, blue)}
      {screen(279, 62, 155, 239, green)}
      {text(356, 123, "주문 표", 19, green)}
      {row(290, 171, 133, "#1042", "결제")}
      {rect(285, 203, 143, 46, tint(blue, 9), 6)}
      {row(290, 226, 133, "#1043", "배송", blue)}
      {pointer(323, 235)}
      {label(224, 94, "props", blue)}
      {arrow(173, 119, 275, 119, blue)}
      {note(224, 141, "주문 2건")}
      {label(224, 208, "콜백", green)}
      {arrow(275, 232, 173, 232, green)}
      {label(224, 259, "#1043", green)}
    </>
  ),
};

export const liftingState: Illustration = {
  height: 334,
  caption:
    "필터와 주문 표가 서로 다른 값을 보이면 선택 상태를 공통 부모로 올립니다. 두 자식은 부모가 내려 주는 같은 값으로 화면을 그립니다.",
  description:
    "왼쪽은 필터에 결제, 표에 전체로 각자 다른 값을 저장합니다. 오른쪽은 부모가 결제 상태 하나를 저장하고 필터와 표에 모두 전달합니다.",
  draw: () => (
    <>
      {[false, true].map((shared, i) => {
        const x = i ? 334 : 114,
          c = shared ? green : muted;
        return (
          <g key={i}>
            {text(x, 31, shared ? "부모에 하나만" : "각자 가진 상태", 19, c)}
            {zone(x - 77, 59, 154, 88, c, false)}
            {label(x, 84, "주문 페이지")}
            {shared ? chip(x, 120, 114, "결제", green, true) : note(x, 120, "공유 값 없음")}
            {stroke(`M${x} 149 V173 H${x - 50} V195 M${x} 173 H${x + 50} V195`, c)}
            {[x - 50, x + 50].map((cx, j) => (
              <g key={cx}>
                {shared && tip(cx, 202, 90, c)}
                {label(cx, 225, j ? "주문 표" : "필터")}
                {chip(
                  cx,
                  260,
                  84,
                  !shared && j ? "전체" : "결제",
                  shared ? green : j ? gold : blue,
                )}
              </g>
            ))}
            {glyph(shared ? CircleCheck : TriangleAlert, x - 47, 306, 22, shared ? green : red)}
            {label(x + 18, 306, shared ? "같은 값" : "값 불일치", shared ? green : red)}
          </g>
        );
      })}
      {arrow(196, 111, 253, 111, blue)}
      {label(225, 84, "이동", blue)}
      {stroke("M224 157 V315", tint(muted, 30), true)}
    </>
  ),
};
