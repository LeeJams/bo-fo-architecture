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
  node,
  dot,
  stroke,
  arrow,
} from "../drawing";

export const onion: Illustration = {
  height: 358,
  caption: "저장 계약은 도메인 가까이에 두고, 바깥의 DB 어댑터가 그 계약을 구현합니다.",
  description:
    "인프라 안에 애플리케이션 서비스, 도메인 서비스와 저장 계약, 주문 모델이 차례로 자리합니다. 바깥의 구현체가 안쪽 계약을 참조합니다.",
  draw: () => (
    <>
      {[muted, blue, green, gold].map((c, i) => (
        <g key={c}>
          <ellipse
            cx={300}
            cy={179 + i * 14}
            rx={276 - i * 65}
            ry={158 - i * 37}
            fill={tint(c, i ? 12 : 6)}
            stroke={tint(c, 68)}
            strokeWidth={1.6}
          />
          {text(
            300,
            [47, 96, 147, 208][i],
            ["UI · 인프라 · 테스트", "애플리케이션 서비스", "도메인 서비스", "주문 모델"][i],
            i === 3 ? 23 : 19,
            c,
          )}
        </g>
      ))}
      {note(300, 237, "Domain Model", gold)}
      {rect(135, 178, 79, 59, paper, 10, green)}
      {text(174, 195, "저장", 17, green)}
      {text(174, 218, "계약", 17, green)}
      {rect(38, 185, 73, 44, paper, 9, muted)}
      {text(74, 207, "DB 구현", 16, ink)}
      {arrow(113, 207, 133, 207, green)}
      {arrow(543, 207, 396, 207, ink)}
      {rect(418, 167, 97, 28, paper, 9)}
      {text(467, 181, "코드 의존", 16)}
    </>
  ),
};

export const verticalSlice: Illustration = {
  height: 340,
  caption:
    "주문 취소 규칙을 바꿀 때 함께 수정할 코드를 한 열에 모았습니다. 조회는 더 짧은 경로를 쓸 수 있습니다.",
  description:
    "생성, 취소, 조회 기능이 독립된 세로 단면을 이룹니다. 생성과 취소는 도메인 규칙을 거치고 조회는 목록을 직접 읽습니다.",
  draw: () => (
    <>
      {[blue, violet, green].map((c, i) => {
        const x = 116 + i * 184;
        return (
          <g key={c}>
            {zone(x - 84, 23, 168, 249, c, i !== 1)}
            {rect(x - 73, 35, 146, 42, tint(c, 18))}
            {text(x, 56, ["주문 생성", "주문 취소", "목록 조회"][i], 21, c)}
            {note(x, 101, ["POST /orders", "POST /cancel", "GET /orders"][i], c, 17)}
            {arrow(x, 120, x, 144, c)}
            {text(x, 165, ["금액 계산", "취소 가능 검사", "목록 읽기"][i], 18)}
            {i < 2 ? (
              <>
                {arrow(x, 185, x, 207, c)}
                {text(x, 233, i ? "상태 변경" : "주문 저장", 18, c)}
              </>
            ) : (
              note(x, 227, "읽기 전용", green)
            )}
          </g>
        );
      })}
      {rect(32, 286, 536, 36, tint(muted, 9), 9)}
      {text(300, 304, "공유 코드   ·   주문 번호와 공통 타입", 17, muted)}
    </>
  ),
};

export const ddd: Illustration = {
  height: 350,
  caption:
    "판매에서 주문은 구매 계약입니다. 배송은 주문 확정 소식을 받아 출고에 필요한 정보만 사용합니다.",
  description:
    "판매와 배송은 별도 바운디드 컨텍스트입니다. 판매의 주문 애그리거트에는 주문 엔티티와 금액 값 객체가 있습니다. 주문 확정 이벤트로 배송 모델과 연결합니다.",
  draw: () => (
    <>
      {text(300, 36, "바운디드 컨텍스트  ·  Bounded Context", 19, muted)}
      {[blue, green].map((c, i) => {
        const x = i ? 454 : 146;
        return (
          <g key={c}>
            {zone(x - 124, 67, 248, 258, c)}
            {text(x, 96, i ? "배송" : "판매", 23, c)}
            {rect(x - 108, 121, 216, 184, paper, 12, tint(c, 66))}
            {text(x, 146, i ? "출고 애그리거트" : "주문 애그리거트", 18, c)}
            {node(x, 187, 184, i ? "배송 기록" : "주문", c)}
            {note(x, 228, "루트 엔티티", muted)}
            {rect(x - 91, 252, 182, 36, tint(gold), 17)}
            {text(x, 270, i ? "배송지 · 값 객체" : "금액 · 값 객체", 17, gold)}
          </g>
        );
      })}
      {arrow(270, 189, 329, 189, violet, true)}
      {rect(253, 57, 94, 35, tint(violet), 12)}
      {text(300, 74, "주문 확정", 16, violet)}
      {stroke("M300 93 V175", violet, true)}
    </>
  ),
};

export const modular: Illustration = {
  height: 322,
  caption:
    "주문 모듈이 사용할 수 있는 재고 기능을 공개 API로 제한합니다. 수량 계산 방식은 모듈 안에 숨깁니다.",
  description:
    "주문 모듈은 재고 모듈의 공개 수량 확인 함수를 호출합니다. 내부 테이블을 직접 읽는 경로는 경계 검사에서 차단합니다.",
  draw: () => (
    <>
      {zone(22, 45, 196, 234, blue, false)}
      {text(120, 79, "주문 모듈", 22, blue)}
      {node(120, 146, 151, "주문 처리", blue)}
      {note(120, 233, "직접 접근", red, 18)}
      {zone(368, 45, 210, 234, green, false)}
      {text(473, 79, "재고 모듈", 22, green)}
      {node(456, 146, 202, "수량 확인", green, "Public API")}
      {arrow(198, 146, 350, 146, blue)}
      {text(275, 119, "호출", 18, blue)}
      {arrow(474, 182, 474, 204, green)}
      {rect(387, 210, 172, 46, tint(muted, 11), 10, tint(muted, 60), true)}
      {text(473, 233, "내부 테이블", 18, muted)}
      {stroke("M180 233 H270 M322 233 H363", red, true)}
      {dot(296, 233, 17, tint(red), red)}
      {stroke("M289 226 L303 240 M303 226 L289 240", red, false, 3)}
    </>
  ),
};
