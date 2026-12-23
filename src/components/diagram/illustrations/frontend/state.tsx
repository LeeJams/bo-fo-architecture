import { Bell, Check, List, ListFilter, RefreshCw, Server } from "lucide-react";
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
  dot,
  stroke,
  tip,
  arrow,
  label,
  chip,
  screen,
  step,
  glyph,
} from "../drawing";
import { pointer } from "./ui";

export const flux: Illustration = {
  height: 345,
  caption:
    "주문을 선택하면 액션이 디스패처를 거쳐 저장소로 전달됩니다. 뷰는 저장소의 변경 알림을 받아 체크 표시를 그립니다.",
  description:
    "1042번 주문 선택이 액션, 디스패처, 저장소, 뷰 순으로 시계 방향을 따라 전달됩니다. 뷰에서 다음 입력이 생겨야 새 액션이 시작됩니다.",
  draw: () => (
    <>
      {[
        ["액션", "주문 선택"],
        ["디스패처", "액션 전달"],
        ["저장소", "선택값 변경"],
        ["뷰", "체크 표시"],
      ].map(([title, desc], i) => {
        const x = [92, 356, 356, 92][i],
          y = i < 2 ? 64 : 280,
          c = [blue, violet, green, gold][i];
        return (
          <g key={title}>
            {rect(x - 76, y - 43, 152, 86, tint(c, 9), 12, tint(c, 55))}
            {step(x - 53, y - 16, i + 1, c)}
            {text(x + 13, y - 16, title, 19, c)}
            {label(x, y + 17, desc)}
          </g>
        );
      })}
      {arrow(172, 65, 276, 65, blue)}
      {label(224, 38, "#1042", blue)}
      {arrow(356, 111, 356, 233, violet)}
      {arrow(276, 280, 172, 280, green)}
      {label(224, 306, "변경 알림", green)}
      {arrow(92, 233, 92, 111, gold)}
      {rect(48, 157, 88, 31, paper, 6)}
      {label(92, 172, "새 입력", gold)}
      {dot(224, 173, 70, tint(blue, 7))}
      {rect(168, 149, 112, 45, paper, 8, tint(blue, 53))}
      {rect(180, 161, 21, 21, blue, 4)}
      {glyph(Check, 190, 171, 18, paper)}
      {text(240, 171, "#1042", 17, blue)}
      {pointer(195, 177)}
    </>
  ),
};

export const centralStore: Illustration = {
  height: 344,
  caption:
    "1043번을 추가로 선택하면 리듀서가 선택 목록을 갱신합니다. 주문 표는 선택한 주문 번호를, 상단 배지는 그 개수를 같은 스토어에서 읽습니다.",
  description:
    "1043번을 선택하는 액션이 리듀서로 들어갑니다. 스토어의 선택 목록이 1042번 한 건에서 두 건으로 바뀌고 두 선택자가 각각 주문 목록과 배지를 갱신합니다.",
  draw: () => (
    <>
      {screen(16, 14, 186, 125, blue)}
      {label(109, 54, "주문 목록", blue)}
      {[81, 113].map((y, i) => (
        <g key={y}>
          {rect(52, y - 10, 20, 20, blue, 4)}
          {stroke(`M56 ${y} l4 4 8 -9`, paper)}
          {label(125, y, i ? "#1043" : "#1042")}
        </g>
      ))}
      {pointer(67, 116)}
      {screen(263, 14, 169, 125, green)}
      {label(347, 57, "상단 배지", green)}
      {chip(347, 99, 119, "선택 2건", green, true)}
      {arrow(66, 143, 66, 228, blue)}
      {rect(13, 161, 106, 49, paper, 7)}
      {label(66, 173, "액션", blue)}
      {label(66, 197, "1043 선택", blue)}
      {stroke("M283 234 V214 H183 V152 M283 214 H348 V152", green)}
      {dot(283, 214, 4, green)}
      {[183, 348].map((x, i) => (
        <g key={x}>
          {tip(x, 143, -90, green)}
          {chip(x, 181, 114, i ? "선택 개수" : "선택한 ID", green)}
        </g>
      ))}
      {zone(14, 234, 420, 96, violet, false)}
      {chip(84, 282, 110, "리듀서", violet, true)}
      {arrow(146, 282, 184, 282, violet)}
      {text(305, 261, "중앙 스토어", 19, violet)}
      {note(305, 301, "[1042] → [1042, 1043]", ink, 17)}
    </>
  ),
};

export const serverState: Illustration = {
  height: 338,
  caption:
    "취소 직후 서버에는 한 건만 남고 캐시에는 아직 두 건이 있습니다. 주문 캐시를 무효화하고 다시 조회하면 목록과 배지가 함께 갱신됩니다.",
  description:
    "왼쪽 서버에는 주문 한 건이 남았습니다. 오른쪽 쿼리 캐시는 재조회 후 2건에서 1건으로 바뀌고 두 화면이 같은 캐시를 읽어 1건을 표시합니다.",
  draw: () => (
    <>
      {zone(15, 17, 146, 169, blue, false)}
      {glyph(Server, 88, 50, 32, blue)}
      {text(88, 87, "서버 원본", 19, blue)}
      {label(88, 120, "주문 취소 후")}
      {text(88, 156, "1건", 23, blue)}
      {zone(282, 17, 151, 169, violet, false)}
      {glyph(RefreshCw, 357, 50, 30, violet)}
      {text(357, 87, "쿼리 캐시", 19, violet)}
      {label(357, 120, "['orders']")}
      {text(357, 156, "2건 → 1건", 21, violet)}
      {arrow(277, 84, 165, 84, violet, true)}
      {label(221, 57, "재조회", violet)}
      {arrow(165, 137, 277, 137, blue)}
      {label(221, 163, "최신 값", blue)}
      {stroke("M357 189 V214 H118 V237 M357 214 H332 V237", green)}
      {tip(118, 244, 90, green)}
      {tip(332, 244, 90, green)}
      {[118, 332].map((x, i) => (
        <g key={i}>
          {rect(x - 92, 249, 184, 69, tint(green, 9), 10, tint(green, 56))}
          {glyph(i ? Bell : List, x - 63, 283, 23, green)}
          {text(x + 14, 283, i ? "배지 1건" : "주문 목록 1건", 18, green)}
        </g>
      ))}
    </>
  ),
};

export const reactivity: Illustration = {
  height: 343,
  caption:
    "필터를 바꾸면 표시 목록과 그 합계만 다시 계산됩니다. 전체 건수는 원본만 읽기 때문에 그대로입니다.",
  description:
    "필터를 전체에서 결제로 바꾸면 표시 목록이 3건에서 2건으로 줄고 합계는 5만 원에서 3만 원이 됩니다. 점선으로 연결한 원본과 전체 건수는 변하지 않습니다.",
  draw: () => (
    <>
      {rect(16, 17, 195, 75, blue, 11)}
      {glyph(ListFilter, 48, 54, 27, paper)}
      {label(127, 39, "필터 변경", paper)}
      {text(127, 68, "전체 → 결제", 18, paper)}
      {zone(271, 17, 161, 75, muted)}
      {label(352, 40, "주문 원본", muted)}
      {text(352, 68, "3건", 19)}
      {stroke("M112 95 V115 H146 V135", blue)}
      {tip(146, 143, 90, blue)}
      {stroke("M311 95 V115 H249 V135 M371 95 V233", muted, true)}
      {tip(249, 143, 90, muted)}
      {tip(371, 241, 90, muted)}
      {chip(197, 163, 209, "표시 목록 · 3건 → 2건", violet, true)}
      {stroke("M197 183 V209 H78 V233 M197 209 H222 V233", violet)}
      {tip(78, 241, 90, violet)}
      {tip(222, 241, 90, violet)}
      {[78, 222, 371].map((x, i) => (
        <g key={x}>
          {label(x, 261, ["주문 표", "합계", "전체 건수"][i], i === 2 ? muted : green)}
          {chip(x, 302, 126, ["2건 표시", "5만 → 3만 원", "3건 유지"][i], i === 2 ? muted : green)}
        </g>
      ))}
    </>
  ),
};
