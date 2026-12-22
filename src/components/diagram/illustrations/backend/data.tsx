import {
  type Illustration,
  paper,
  muted,
  blue,
  violet,
  green,
  gold,
  red,
  tint,
  text,
  note,
  zone,
  node,
  dot,
  stroke,
  tip,
  arrow,
  db,
} from "../drawing";

export const cqrs: Illustration = {
  height: 316,
  caption:
    "주문을 취소할 때와 목록을 읽을 때는 서로 다른 모델을 씁니다. 이 예에서는 데이터베이스를 공유합니다.",
  description:
    "명령은 취소 규칙을 검사하는 쓰기 모델로 들어갑니다. 질의는 목록에 맞춘 읽기 모델로 들어갑니다. 두 모델의 요청은 같은 DB를 향합니다.",
  draw: () => (
    <>
      {[violet, green].map((c, i) => {
        const y = i ? 232 : 84;
        return (
          <g key={c}>
            {zone(22, y - 59, 368, 118, c, false)}
            {text(99, y - 12, i ? "질의" : "명령", 22, c)}
            {note(99, y + 15, i ? "Query" : "Command", c)}
            {arrow(166, y, 213, y, c)}
            {node(
              298,
              y,
              159,
              i ? "읽기 모델" : "쓰기 모델",
              c,
              i ? "목록 조회" : "취소 규칙 검사",
            )}
            {stroke(`M394 ${y} H497 V${i ? 201 : 115}`, c)}
            {tip(497, i ? 193 : 123, i ? -90 : 90, c)}
          </g>
        );
      })}
      {db(497, 158, 150, "공유 DB", blue)}
    </>
  ),
};

export const eventSourcing: Illustration = {
  height: 332,
  caption: "이벤트를 발생 순서대로 적용하면 주문의 현재 상태를 복원할 수 있습니다.",
  description:
    "주문 생성, 배송지 변경, 주문 취소가 순서대로 기록됩니다. 이력을 재생하면 최종 상태는 취소이고 마지막 배송지는 부산입니다.",
  draw: () => (
    <>
      {text(300, 39, "주문 #1042  ·  이벤트 스트림", 21, blue)}
      {arrow(45, 131, 561, 131, blue)}
      {["주문 생성", "배송지 변경", "주문 취소"].map((s, i) => {
        const x = 114 + i * 186;
        return (
          <g key={i}>
            {text(x, 89, s, 20, blue)}
            {dot(x, 131, 17, paper, blue)}
            {text(x, 131, String(i + 1), 17, blue)}
            {arrow(x, 156, x, 194, violet, true)}
            {node(
              x,
              237,
              156,
              ["접수", "접수", "취소"][i],
              i === 2 ? gold : violet,
              i ? "배송지 부산" : "배송지 서울",
            )}
            {i < 2 && arrow(x + 82, 237, x + 102, 237, violet)}
          </g>
        );
      })}
      {note(300, 298, "순서대로 재생한 주문 상태", violet, 18)}
    </>
  ),
};

export const saga: Illustration = {
  height: 320,
  caption:
    "배송 지시가 거절되면 승인된 결제를 취소하고 재고를 복원한 뒤 주문을 취소합니다. 각 보상도 새 거래입니다.",
  description:
    "주문 생성, 재고 예약, 결제 승인이 성공하고 배송 지시가 실패합니다. 결제 취소, 재고 복원, 주문 취소의 순서로 보상합니다.",
  draw: () => (
    <>
      {text(226, 43, "서비스별 로컬 트랜잭션", 20, blue)}
      {[84, 227, 370].map((x, i) => (
        <g key={i}>
          {node(x, 104, 120, ["주문 생성", "재고 예약", "결제 승인"][i], blue)}
          {arrow(x + 63, 104, x + 80, 104, blue)}
          {stroke(`M${x} 132 v55`, tint(muted, 50), true)}
          {node(x, 217, 120, ["주문 취소", "재고 복원", "결제 취소"][i], gold)}
          {i > 0 && arrow(x - 63, 217, x - 80, 217, gold)}
        </g>
      ))}
      {node(518, 104, 125, "배송 지시", red, "실패")}
      {stroke("M518 142 V202 Q518 217 502 217 H441", red)}
      {tip(434, 217, 180, red)}
      {text(226, 277, "역순으로 실행한 보상 거래", 20, gold)}
    </>
  ),
};
