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
  stroke,
  tip,
  arrow,
  label,
  chip,
  screen,
} from "../drawing";
import { pointer, row } from "./ui";

export const componentBased: Illustration = {
  height: 305,
  caption:
    "두 주문 행은 같은 컴포넌트를 씁니다. 부모가 각 행에 주문을 넘기고, 행을 누르면 선택한 번호가 부모에게 전달됩니다.",
  description:
    "화면의 필터와 표는 주문 페이지의 자식입니다. 주문 표 아래에는 같은 구조로 다른 주문을 그리는 두 행이 있습니다.",
  draw: () => (
    <>
      {label(113, 29, "화면")}
      {label(332, 29, "컴포넌트 트리")}
      {screen(18, 55, 191, 223, blue)}
      {label(113, 101, "주문 목록", blue)}
      {chip(113, 137, 159, "상태 필터   ▾", violet)}
      {rect(33, 166, 161, 98, tint(green, 5), 8, tint(green, 52))}
      {row(39, 190, 146, "#1042", "결제")}
      {stroke("M44 213 H183", tint(green, 30), false, 1)}
      {row(39, 237, 146, "#1043", "배송", blue)}
      {pointer(179, 245)}
      {chip(330, 77, 141, "주문 목록", blue, true)}
      {stroke("M330 94 V111 H276 V129 M330 111 H385 V129", muted)}
      {chip(276, 146, 90, "필터", violet)}
      {chip(385, 146, 90, "주문 표", green)}
      {stroke("M385 163 V179 H334 V191 M385 179 H410 V191", green)}
      {chip(334, 208, 58, "행", green)}
      {chip(410, 208, 58, "행", green)}

      {arrow(240, 249, 240, 271, blue)}
      {label(282, 260, "props", blue)}
      {arrow(339, 271, 339, 249, violet)}
      {label(391, 260, "선택 알림", violet)}
    </>
  ),
};

export const presentationalContainer: Illustration = {
  height: 279,
  caption:
    "컨테이너가 조회한 주문을 표에 넘깁니다. 행을 클릭하면 표는 선택한 번호를 콜백으로 알립니다.",
  description:
    "컨테이너가 API에서 받은 주문을 행 데이터로 가공합니다. 표시 컴포넌트는 이 값을 그린 뒤 사용자가 고른 주문 번호 1043을 콜백으로 전달합니다.",
  draw: () => (
    <>
      {label(93, 32, "컨테이너", blue)}
      {label(355, 32, "표시 컴포넌트", green)}
      {rect(15, 60, 156, 191, tint(blue, 6), 12, tint(blue, 45))}
      {chip(93, 93, 119, "주문 API", blue, true)}
      {arrow(93, 112, 93, 137, blue)}
      {label(93, 158, "조회 · 필터링", blue)}
      {stroke("M33 184 H153", tint(blue, 38))}
      {note(93, 215, "선택값 저장", ink)}
      {screen(277, 60, 156, 191, green)}
      {label(355, 111, "주문 표", green)}
      {row(290, 153, 130, "#1042", "결제")}
      {row(290, 209, 130, "#1043", "배송", blue)}
      {pointer(345, 216)}
      {label(224, 112, "props", blue)}
      {arrow(175, 134, 273, 134, blue)}
      {arrow(273, 204, 175, 204, green)}
      {label(224, 183, "#1043", green)}
      {note(224, 226, "콜백", green)}
    </>
  ),
};

export const liftingState: Illustration = {
  height: 286,
  caption: "필터와 표가 각자 저장하던 선택값을 부모로 옮기면 두 곳이 항상 같은 주문 상태를 봅니다.",
  description:
    "왼쪽은 결제 필터를 골라도 표가 전체를 표시합니다. 오른쪽은 부모가 결제 상태를 보관하고 두 자식 모두 부모의 값을 읽습니다.",
  draw: () => (
    <>
      {[111, 337].map((x, i) => (
        <g key={i}>
          {text(x, 33, i ? "공유 상태 1개" : "각자 가진 상태", 18, i ? green : muted)}
          {rect(x - 78, 64, 156, 75, i ? tint(green, 9) : paper, 11, i ? green : tint(muted, 44))}
          {label(x, 85, "주문 페이지")}
          {i ? chip(x, 119, 112, "결제", green, true) : note(x, 116, "공유 값 없음")}
          {stroke(`M${x} 140 V159 h-47 V174 M${x} 159 h47 V174`, i ? green : muted)}
          {[-47, 47].map((j) => (
            <g key={j}>
              {i === 1 && tip(x + j, 180, 90, green)}
              {label(x + j, 199, j < 0 ? "필터" : "주문 표")}
              {chip(x + j, 237, 81, j > 0 && !i ? "전체" : "결제", i ? green : j > 0 ? gold : blue)}
            </g>
          ))}
        </g>
      ))}
      {arrow(194, 104, 254, 104, blue)}
      {label(224, 75, "이동", blue)}
      {stroke("M224 152 V261", tint(muted, 38), true)}
    </>
  ),
};
