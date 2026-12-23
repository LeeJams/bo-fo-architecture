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
  arrow,
  label,
  chip,
} from "../drawing";

export const onion: Illustration = {
  height: 296,
  caption:
    "중심에 주문 규칙을 둡니다. 안쪽에서 저장 계약을 정하고, 바깥의 DB 어댑터가 이 계약을 구현합니다.",
  description:
    "UI와 인프라가 애플리케이션 서비스와 도메인 서비스를 감쌉니다. 바깥의 DB 구현이 안쪽 저장 계약에 의존하고, 코드 의존 방향은 중앙의 주문 모델을 향합니다.",
  draw: () => (
    <>
      {[muted, blue, green, gold].map((c, i) => (
        <ellipse
          key={c}
          cx="224"
          cy={148 + i * 13}
          rx={[210, 151, 124, 66][i]}
          ry={[134, 104, 75, 40][i]}
          fill={tint(c, [5, 10, 11, 13][i])}
          stroke={tint(c, 74)}
          strokeWidth={1.4}
        />
      ))}
      {text(224, 36, "UI · 인프라 · 테스트", 18, muted)}
      {text(224, 78, "애플리케이션 서비스", 18, blue)}
      {text(224, 121, "도메인 서비스", 18, green)}
      {text(224, 173, "주문 모델", 20, gold)}
      {note(224, 199, "Domain Model", gold)}
      {rect(24, 142, 42, 52, paper, 9, muted)}
      {label(45, 157, "DB")}
      {label(45, 179, "구현")}
      {arrow(69, 168, 108, 168, green)}
      {rect(111, 142, 42, 52, paper, 9, green)}
      {label(132, 157, "저장", green)}
      {label(132, 179, "계약", green)}
      {arrow(407, 181, 298, 181, ink)}
      {rect(314, 141, 80, 29, paper, 8)}
      {label(354, 155, "코드 의존")}
    </>
  ),
};

export const verticalSlice: Illustration = {
  height: 298,
  caption:
    "주문 취소 규칙이 바뀌면 가운데 열의 코드를 함께 수정합니다. 목록 조회는 필요한 데이터만 바로 읽을 수 있습니다.",
  description:
    "세로로 나란한 생성, 취소, 조회 슬라이스에 각 요청과 처리 과정이 묶여 있습니다. 주문 번호와 공통 타입은 세 기능이 함께 씁니다.",
  draw: () => (
    <>
      {[blue, violet, green].map((c, i) => {
        const x = 82 + 142 * i;
        return (
          <g key={c}>
            {zone(x - 65, 15, 130, 221, c, i !== 1)}
            {chip(x, 43, 110, ["주문 생성", "주문 취소", "목록 조회"][i], c, i === 1)}
            {note(x, 83, ["POST /orders", "POST /cancel", "GET /orders"][i], c)}
            {arrow(x, 102, x, 121, c)}
            {label(x, 143, ["금액 계산", "취소 가능 검사", "주문 목록 읽기"][i])}
            {arrow(x, 164, x, 183, c)}
            {label(x, 207, ["주문 저장", "상태 변경", "목록 반환"][i], c)}
          </g>
        );
      })}
      {chip(224, 266, 414, "공유 코드  ·  주문 번호와 공통 타입", muted)}
    </>
  ),
};

export const ddd: Illustration = {
  height: 312,
  caption:
    "판매팀은 주문을 구매 계약으로, 배송팀은 출고할 품목과 주소로 봅니다. 두 팀은 주문 확정 이벤트로 필요한 정보만 주고받습니다.",
  description:
    "판매와 배송은 서로 다른 바운디드 컨텍스트입니다. 판매의 주문 애그리거트에는 주문 엔티티와 금액 값 객체가, 배송의 출고 애그리거트에는 배송 엔티티와 주소 값 객체가 있습니다. 판매에서 배송으로 주문 확정 이벤트가 전달됩니다.",
  draw: () => (
    <>
      {label(224, 27, "바운디드 컨텍스트  ·  Bounded Context", muted)}
      {[blue, green].map((c, i) => {
        const x = i ? 343 : 105;
        return (
          <g key={c}>
            {zone(x - 90, 57, 180, 239, c)}
            {text(x, 84, i ? "배송" : "판매", 20, c)}
            {rect(x - 77, 109, 154, 173, paper, 11, tint(c, 60))}
            {label(x, 131, i ? "출고 애그리거트" : "주문 애그리거트", c)}
            {chip(x, 168, 128, i ? "배송" : "주문", c, true)}
            {note(x, 204, "루트 엔티티")}
            {chip(x, 251, 131, i ? "주소 · 값 객체" : "금액 · 값 객체", gold)}
          </g>
        );
      })}
      {label(224, 90, "주문", violet)}
      {label(224, 112, "확정", violet)}
      {label(224, 134, "이벤트", violet)}
      {arrow(198, 162, 250, 162, violet, true)}
    </>
  ),
};

export const modular: Illustration = {
  height: 276,
  caption:
    "주문 모듈은 공개된 수량 조회 기능을 호출합니다. 재고 모듈 안의 계산 방식이나 테이블에는 직접 접근할 수 없습니다.",
  description:
    "주문 처리에서 재고 모듈의 공개 API로 가는 실선은 허용된 호출입니다. 주문 모듈에서 재고의 내부 구현으로 바로 가는 점선은 가위표에서 막힙니다.",
  draw: () => (
    <>
      {zone(14, 20, 136, 236, blue, false)}
      {zone(243, 20, 191, 236, green, false)}
      {text(82, 50, "주문 모듈", 19, blue)}
      {text(338, 50, "재고 모듈", 19, green)}
      {chip(82, 111, 116, "주문 처리", blue, true)}
      {arrow(145, 111, 255, 111, blue)}
      {label(199, 87, "호출", blue)}
      {rect(259, 78, 159, 66, tint(green), 10, tint(green, 64))}
      {label(338, 98, "공개 API", green)}
      {note(338, 123, "수량 조회", ink)}
      {arrow(338, 147, 338, 175, green)}
      {rect(259, 179, 159, 60, tint(muted, 8), 10, muted, true)}
      {label(338, 197, "내부 구현")}
      {note(338, 220, "계산 · 테이블")}
      {label(82, 210, "직접 접근", red)}
      {stroke("M130 210 H178 M222 210 H255", red, true)}
      {dot(200, 210, 15, tint(red, 10), red)}
      {stroke("M194 204 l12 12 M194 216 l12 -12", red, false, 2.5)}
    </>
  ),
};
