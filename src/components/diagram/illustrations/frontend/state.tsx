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
} from "../drawing";
import { pointer } from "./ui";

export const flux: Illustration = {
  height: 306,
  caption:
    "주문을 누르면 액션이 생깁니다. 디스패처가 액션을 전달하고, 저장소가 선택값을 바꾸면 뷰가 다시 그려집니다.",
  description:
    "주문 1042를 선택한 액션이 디스패처를 거쳐 저장소로 전달됩니다. 변경 알림을 받은 뷰가 다시 그려지고 다음 입력을 받습니다.",
  draw: () => (
    <>
      {[
        ["액션", "주문 선택됨"],
        ["디스패처", "액션 전달"],
        ["저장소", "선택값 변경"],
        ["뷰", "선택 표시"],
      ].map(([title, desc], i) => {
        const x = [91, 357, 357, 91][i],
          y = i < 2 ? 63 : 243,
          c = [blue, violet, green, gold][i];
        return (
          <g key={title}>
            {rect(x - 71, y - 40, 142, 80, tint(c, 10), 12, tint(c, 55))}
            {text(x, y - 12, title, 18, c)}
            {note(x, y + 15, desc, ink)}
          </g>
        );
      })}
      {arrow(167, 63, 281, 63, blue)}
      {arrow(357, 108, 357, 197, violet)}
      {arrow(281, 243, 167, 243, green)}
      {arrow(91, 197, 91, 108, gold)}
      {note(224, 268, "변경 알림", green)}
      {note(224, 39, "#1042", blue)}
      {dot(224, 153, 64, tint(blue, 8))}
      {rect(175, 134, 98, 38, paper, 8, tint(blue, 55))}
      {rect(182, 144, 18, 18, blue, 4)}
      {stroke("M186 153 l4 4 6 -8", paper)}
      {label(236, 153, "#1042", blue)}
      {pointer(194, 156)}
    </>
  ),
};

export const centralStore: Illustration = {
  height: 305,
  caption:
    "주문을 하나 더 선택하면 리듀서가 새 상태를 만듭니다. 목록과 배지는 같은 상태에서 서로 다른 값을 읽습니다.",
  description:
    "목록에서 1043번을 선택합니다. 리듀서가 선택 목록에 1043번을 추가하고 선택자는 선택 목록과 선택 건수를 각 화면에 제공합니다.",
  draw: () => (
    <>
      {screen(20, 19, 165, 108, blue)}
      {label(102, 61, "주문 목록", blue)}
      {rect(42, 85, 19, 19, blue, 4)}
      {stroke("M46 94 l4 4 7 -8", paper)}
      {label(108, 94, "#1043")}
      {pointer(56, 99)}
      {screen(263, 19, 165, 108, green)}
      {label(345, 61, "상단 배지", green)}
      {chip(345, 96, 106, "선택 2건", green)}
      {arrow(47, 133, 47, 191, blue)}
      {label(88, 167, "액션", blue)}
      {zone(19, 196, 410, 92, violet, false)}
      {chip(99, 242, 124, "리듀서", violet, true)}
      {arrow(167, 242, 204, 242, violet)}
      {label(314, 223, "스토어의 선택 목록", violet)}
      {note(314, 259, "[1042, 1043]", ink, 18)}
      {stroke("M314 194 V158 H148 V142 M314 158 H346 V142", green)}
      {tip(148, 133, -90, green)}
      {tip(346, 133, -90, green)}
      {rect(183, 138, 90, 37, paper, 5)}
      {label(228, 157, "선택자", green)}
    </>
  ),
};

export const serverState: Illustration = {
  height: 310,
  caption:
    "주문은 서버가 원본을 갖습니다. 주문을 취소한 뒤 캐시를 무효화하고 다시 조회하면 목록과 배지가 함께 바뀝니다.",
  description:
    "서버 원본은 2건에서 1건이 됐지만 캐시의 복사본은 아직 2건입니다. 다시 조회하면 같은 orders 키를 읽는 목록과 배지가 함께 1건을 표시합니다.",
  draw: () => (
    <>
      {label(97, 32, "서버 원본", blue)}
      {label(351, 32, "쿼리 캐시", violet)}
      {rect(17, 58, 161, 95, tint(blue, 8), 11, tint(blue, 48))}
      {label(97, 82, "주문 취소 후", blue)}
      {text(97, 122, "1건", 25, blue)}
      {rect(268, 58, 164, 95, tint(violet, 9), 11, tint(violet, 50))}
      {label(350, 82, "키  ['orders']", violet)}
      {text(350, 121, "2건 → 1건", 21, violet)}
      {arrow(262, 80, 183, 80, violet, true)}
      {arrow(183, 131, 262, 131, blue)}
      {note(222, 106, "재조회", ink)}
      {stroke("M350 156 V181 H252 V219 M350 181 H380 V219", green)}
      {tip(252, 222, 90, green)}
      {tip(380, 222, 90, green)}
      {chip(252, 250, 117, "목록 1건", green)}
      {chip(380, 250, 110, "배지 1건", green)}
      {zone(17, 186, 154, 97, muted)}
      {label(94, 212, "화면 상태", muted)}
      {note(94, 253, "필터 · 결제", ink)}
    </>
  ),
};

export const reactivity: Illustration = {
  height: 299,
  caption:
    "필터가 바뀌면 표시 목록과 합계가 다시 계산됩니다. 전체 건수는 필터를 읽지 않아 그대로입니다.",
  description:
    "전체에서 결제로 필터를 바꾸면 표시되는 주문은 3건에서 2건으로 줄고 금액도 5만원에서 3만원으로 바뀝니다. 전체 건수는 3건입니다.",
  draw: () => (
    <>
      {chip(104, 44, 164, "필터   전체 → 결제", blue, true)}
      {chip(343, 44, 154, "주문 원본 3건", muted)}
      {stroke("M104 63 V100 H173 V117", blue)}
      {tip(173, 123, 90, blue)}
      {stroke("M343 63 V100 H244 V117", muted, true)}
      {tip(244, 123, 90, muted)}
      {chip(209, 142, 169, "표시 목록  3 → 2건", violet, true)}
      {stroke("M210 162 V184 H83 V205 M210 184 H224 V205", violet)}
      {tip(83, 211, 90, violet)}
      {tip(224, 211, 90, violet)}
      {stroke("M379 63 V205", muted, true)}
      {tip(379, 211, 90, muted)}
      {[83, 224, 368].map((x, i) => (
        <g key={x}>
          {label(x, 231, ["주문 표", "합계", "전체 건수"][i], i < 2 ? green : muted)}
          {chip(x, 267, 124, ["2건 표시", "5만 → 3만 원", "3건 유지"][i], i < 2 ? green : muted)}
        </g>
      ))}
    </>
  ),
};
