import { ClipboardCheck, LockKeyhole, Mail, ShoppingBag, Truck, X } from "lucide-react";
import {
  type Illustration,
  paper,
  ink,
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
  glyph,
} from "../drawing";

export const onion: Illustration = {
  height: 393,
  caption:
    "화살표는 코드가 의존하는 방향입니다. DB 구현이 안쪽의 저장 계약을 따르므로, 주문 모델은 어떤 DB를 쓰는지 몰라도 됩니다.",
  description:
    "주문과 상품을 담은 도메인 모델을 도메인 서비스와 저장소 인터페이스, 애플리케이션 서비스, UI와 인프라가 차례로 감쌉니다. 코드 의존성은 바깥에서 중심을 향합니다.",
  draw: () => (
    <>
      {[
        { rx: 208, ry: 164, color: blue },
        { rx: 166, ry: 124, color: violet },
        { rx: 128, ry: 84, color: green },
        { rx: 82, ry: 44, color: gold },
      ].map(({ rx, ry, color }) => (
        <ellipse
          key={color}
          cx={224}
          cy={178}
          rx={rx}
          ry={ry}
          fill={color === gold ? gold : tint(color, 12)}
          stroke={tint(color, 78)}
          strokeWidth={1.6}
        />
      ))}
      {text(224, 36, "UI · 인프라 · 테스트", 18, blue)}
      {text(224, 76, "애플리케이션 서비스", 18, violet)}
      {text(224, 116, "도메인 서비스", 18, green)}
      {text(224, 165, "도메인 모델", 21, paper, 750)}
      {text(224, 193, "주문 · 상품", 17, paper, 560)}
      {label(224, 239, "저장소 인터페이스", green)}
      {label(224, 279, "주문 생성 절차 조율", violet)}
      {label(224, 320, "DB 저장 구현", blue)}
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(448 0) scale(-1 1)" : undefined}>
          {arrow(23, 178, 51, 178, ink)}
          {arrow(65, 178, 90, 178, ink)}
          {arrow(104, 178, 135, 178, ink)}
        </g>
      ))}
      {arrow(61, 368, 104, 368, ink)}
      {text(224, 368, "코드 의존성은 중심으로", 18, ink)}
      {arrow(387, 368, 344, 368, ink)}
    </>
  ),
};

export const verticalSlice: Illustration = {
  height: 340,
  caption:
    "주문 취소 규칙을 고칠 때는 보라색 슬라이스를 따라갑니다. 각 기능이 요청부터 저장이나 조회까지 맡고, 필요한 타입만 공유합니다.",
  description:
    "세로 열은 생성, 취소, 조회 기능입니다. 각 열 안에서만 요청, 처리, 저장 또는 조회가 이어지며 취소 규칙이 바뀌는 열이 강조되어 있습니다.",
  draw: () => (
    <>
      {[blue, violet, green].map((c, i) => {
        const x = 80 + i * 144;
        return (
          <g key={c}>
            {rect(
              x - 65,
              14,
              130,
              263,
              tint(c, i === 1 ? 12 : 4),
              14,
              i === 1 ? c : tint(c, 45),
              i !== 1,
            )}
            {chip(x, 42, 108, ["주문 생성", "주문 취소", "목록 조회"][i], c, i === 1)}
            {label(x, 84, ["POST", "POST", "GET"][i], c)}
            {note(x, 105, ["/orders", "/cancel", "/orders"][i])}
            {arrow(x, 124, x, 144, c)}
            {i === 1 && rect(x - 59, 151, 118, 43, violet, 9)}
            {text(x, 172, ["금액 계산", "취소 규칙", "목록 읽기"][i], 18, i === 1 ? paper : ink)}
            {arrow(x, 199, x, 220, c)}
            {label(x, 246, ["주문 저장", "상태 변경", "목록 반환"][i], c)}
          </g>
        );
      })}
      {rect(15, 292, 418, 35, tint(muted, 11), 9)}
      {label(224, 309, "공통 타입 · 주문 번호와 금액", muted)}
    </>
  ),
};

export const ddd: Illustration = {
  height: 356,
  caption:
    "같은 주문도 판매에서는 금액을, 배송에서는 주소를 중심으로 다룹니다. 두 컨텍스트는 주문 확정 이벤트로 필요한 사실만 공유합니다.",
  description:
    "판매와 배송은 서로 다른 바운디드 컨텍스트입니다. 판매의 주문 애그리거트에는 주문 엔티티와 금액 값 객체가, 배송의 출고 애그리거트에는 배송 엔티티와 주소 값 객체가 있습니다. 판매에서 배송으로 주문 확정 이벤트를 보냅니다.",
  draw: () => (
    <>
      {text(224, 29, "주문 #1042 · 두 개의 업무 경계", 19)}
      {[blue, green].map((c, i) => {
        const x = i ? 346 : 102;
        return (
          <g key={c}>
            {zone(x - 88, 56, 176, 285, c)}
            {glyph(i ? Truck : ShoppingBag, x, 87, 30, c)}
            {text(x, 120, i ? "배송 컨텍스트" : "판매 컨텍스트", 18, c)}
            {rect(x - 77, 145, 154, 182, paper, 12, tint(c, 65))}
            {label(x, 169, i ? "출고 애그리거트" : "주문 애그리거트", c)}
            {chip(x, 202, 129, i ? "배송" : "주문", c, true)}
            {note(x, 232, "루트 엔티티")}
            {stroke(`M${x - 58} 251 h116`, tint(c, 27))}
            {label(x, 275, i ? "주소 · 값 객체" : "금액 · 값 객체", gold)}
            {note(x, 302, i ? "부산시 해운대구" : "32,000원", ink)}
          </g>
        );
      })}
      {glyph(Mail, 224, 116, 25, violet)}
      {label(224, 150, "주문", violet)}
      {label(224, 174, "확정", violet)}
      {label(224, 198, "이벤트", violet)}
      {arrow(194, 223, 254, 223, violet, true)}
    </>
  ),
};

export const modular: Illustration = {
  height: 318,
  caption:
    "주문 모듈은 수량만 요청합니다. 재고 모듈은 공개 API를 유지하면서 계산 방식이나 저장소를 바꿀 수 있습니다.",
  description:
    "주문 모듈에서 재고 모듈의 공개 API로 향하는 실선은 허용된 수량 조회입니다. 내부 테이블에 직접 접근하는 길은 자물쇠와 차단 표시로 막혀 있습니다.",
  draw: () => (
    <>
      {zone(15, 17, 133, 284, blue, false)}
      {zone(239, 17, 194, 284, green, false)}
      {text(81, 47, "주문 모듈", 19, blue)}
      {text(336, 47, "재고 모듈", 19, green)}
      {glyph(ClipboardCheck, 81, 100, 37, blue)}
      {chip(81, 147, 108, "주문 처리", blue, true)}
      {rect(252, 74, 168, 85, tint(green, 13), 10, tint(green, 54))}
      {text(336, 97, "공개 API", 18, green)}
      {label(336, 132, "가용 수량 조회")}
      {stroke("M136 147 H171 Q181 147 181 137 V127 Q181 117 191 117 H240", green)}
      {tip(248, 117, 0, green)}
      {label(194, 88, "호출", green)}
      {arrow(336, 163, 336, 193, green)}
      {rect(252, 198, 168, 88, tint(muted, 6), 10, muted, true)}
      {glyph(LockKeyhole, 282, 224, 19, muted)}
      {label(349, 224, "비공개 구현")}
      {note(336, 261, "계산식 · DB 테이블")}
      {stroke("M82 165 V230 Q82 243 95 243 H249", red, true)}
      {label(191, 210, "직접 접근", red)}
      {dot(191, 243, 17, paper, red)}
      {glyph(X, 191, 243, 23, red)}
    </>
  ),
};
