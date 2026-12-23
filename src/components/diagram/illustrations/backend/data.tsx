import {
  type Illustration,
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
  stroke,
  tip,
  arrow,
  db,
  label,
  chip,
  step,
} from "../drawing";

export const cqrs: Illustration = {
  height: 294,
  caption:
    "주문 취소는 쓰기 모델이 규칙을 검사하고, 목록 조회는 읽기 모델이 화면에 필요한 값을 가져옵니다. 이 예에서는 DB를 공유합니다.",
  description:
    "명령은 쓰기 모델에서 취소 가능 여부를 검사한 후 DB를 변경합니다. 질의는 읽기 모델을 통해 같은 DB에서 목록을 조회합니다. 두 경로의 화살표는 호출 방향입니다.",
  draw: () => (
    <>
      {[violet, green].map((c, i) => {
        const y = i ? 208 : 74;
        return (
          <g key={c}>
            {zone(15, y - 57, 273, 114, c, false)}
            {text(74, y - 11, i ? "질의" : "명령", 20, c)}
            {note(74, y + 14, i ? "Query" : "Command", c)}
            {arrow(123, y, 153, y, c)}
            {rect(158, y - 38, 118, 76, tint(c), 10, tint(c, 56))}
            {text(217, y - 14, i ? "읽기 모델" : "쓰기 모델", 18, c)}
            {label(217, y + 14, i ? "목록 조회" : "취소 규칙 검사")}
            {stroke(`M291 ${y} H372 V${i ? 183 : 99}`, c)}
            {tip(372, i ? 175 : 107, i ? -90 : 90, c)}
            {label(369, i ? 232 : 50, i ? "조회" : "변경", c)}
          </g>
        );
      })}
      {db(372, 141, 115, "공유 DB", blue)}
    </>
  ),
};

export const eventSourcing: Illustration = {
  height: 289,
  caption:
    "주문 이력을 시간순으로 다시 적용하면 현재 상태를 복원할 수 있습니다. 취소 후에도 배송지 변경 이력은 남습니다.",
  description:
    "1042번 주문의 이벤트 세 개를 순서대로 재생합니다. 서울로 접수하고 배송지를 부산으로 바꾼 다음 취소하면 최종 상태는 배송지가 부산인 취소 주문입니다.",
  draw: () => (
    <>
      {zone(15, 15, 418, 116, blue, false)}
      {text(224, 39, "주문 #1042 · 이벤트 스트림", 18, blue)}
      {arrow(39, 106, 410, 106, blue)}
      {[81, 224, 367].map((x, i) => {
        const c = i === 2 ? gold : violet;
        return (
          <g key={x}>
            {label(x, 75, ["주문 생성", "배송지 변경", "주문 취소"][i], blue)}
            {step(x, 106, i + 1, blue)}
            {arrow(x, 136, x, 161, c, true)}
            {rect(x - 56, 166, 112, 76, tint(c, 10), 10, tint(c, 58))}
            {text(x, 188, i === 2 ? "취소" : "접수", 19, c)}
            {note(x, 218, i ? "배송지 부산" : "배송지 서울", ink)}
            {i < 2 && arrow(x + 60, 204, x + 83, 204, violet)}
          </g>
        );
      })}
      {label(153, 264, "이벤트를 순서대로 재생", violet)}
      {label(367, 264, "현재 상태", gold)}
    </>
  ),
};

export const saga: Illustration = {
  height: 286,
  caption:
    "배송 요청이 거절되면 결제 취소, 재고 복원, 주문 취소를 차례로 실행합니다. 각 보상도 별도의 거래입니다.",
  description:
    "주문 생성, 재고 예약, 결제 승인이 각각 완료된 뒤 배송 지시가 실패합니다. 아래 행은 오른쪽부터 결제 취소, 재고 복원, 주문 취소 순서로 이어집니다.",
  draw: () => (
    <>
      {label(157, 31, "서비스별 로컬 트랜잭션", blue)}
      {[58, 163, 268].map((x, i) => (
        <g key={x}>
          {rect(x - 43, 56, 86, 54, tint(blue), 9, tint(blue, 58))}
          {label(x, 83, ["주문 생성", "재고 예약", "결제 승인"][i], blue)}
          {arrow(x + 45, 83, x + 60, 83, blue)}
          {stroke(`M${x} 115 V174`, tint(muted, 57), true, 1.6)}
          {rect(x - 43, 179, 86, 54, tint(gold), 9, tint(gold, 58))}
          {label(x, 206, ["주문 취소", "재고 복원", "결제 취소"][i], gold)}
          {i > 0 && arrow(x - 45, 206, x - 60, 206, gold)}
        </g>
      ))}
      {rect(331, 43, 102, 80, tint(red), 11, red)}
      {text(382, 68, "배송 지시", 18, red)}
      {chip(382, 99, 68, "실패", red, true)}
      {stroke("M382 126 V192 Q382 206 368 206 H320", red)}
      {tip(314, 206, 180, red)}
      {label(158, 257, "역순으로 실행하는 보상 거래", gold)}
    </>
  ),
};
