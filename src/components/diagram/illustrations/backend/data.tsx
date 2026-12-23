import { Boxes, ClipboardList, CreditCard, History, Play, Search, SquarePen } from "lucide-react";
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
  rect,
  zone,
  stroke,
  tip,
  arrow,
  db,
  label,
  chip,
  step,
  glyph,
} from "../drawing";

export const cqrs: Illustration = {
  height: 332,
  caption:
    "주문 취소는 쓰기 모델에서 규칙을 검사하고, 목록 조회는 읽기 모델에서 화면에 필요한 값을 가져옵니다. 이 예에서는 같은 DB를 씁니다.",
  description:
    "명령은 취소 가능 여부를 확인하고 주문 상태를 변경합니다. 질의는 별도 읽기 모델에서 목록을 조회합니다. 두 호출 경로가 오른쪽의 공유 DB에 닿습니다.",
  draw: () => (
    <>
      {[violet, green].map((c, i) => {
        const y = i ? 232 : 84;
        return (
          <g key={c}>
            {zone(14, y - 64, 273, 128, c, false)}
            {glyph(i ? Search : SquarePen, 46, y - 36, 23, c)}
            {text(76, y - 36, i ? "질의 · Query" : "명령 · Command", 18, c, 700, "start")}
            {chip(83, y + 18, 114, i ? "목록 조회" : "주문 취소", c, true)}
            {arrow(144, y + 18, 170, y + 18, c)}
            {text(226, y + 2, i ? "읽기 모델" : "쓰기 모델", 18, c)}
            {label(226, y + 33, i ? "목록 조합" : "규칙 검사")}
            {stroke(`M290 ${y + 18} H365 V${i ? 203 : 113}`, c)}
            {tip(365, i ? 195 : 121, i ? -90 : 90, c)}
            {label(363, i ? 277 : 78, i ? "조회" : "상태 변경", c)}
          </g>
        );
      })}
      {db(365, 158, 132, "공유 DB", blue)}
    </>
  ),
};

export const eventSourcing: Illustration = {
  height: 339,
  caption:
    "최종 상태만 덮어쓰지 않고 변경 사실을 순서대로 추가합니다. 처음부터 다시 적용하면 취소된 주문과 마지막 배송지가 복원됩니다.",
  description:
    "주문 1042의 기록은 주문 생성, 배송지 변경, 주문 취소 순입니다. 각 이벤트를 반영할 때마다 서울에서 부산으로, 접수에서 취소로 상태가 바뀝니다.",
  draw: () => (
    <>
      {rect(14, 14, 420, 139, tint(blue, 6), 14, tint(blue, 61))}
      {glyph(History, 67, 43, 25, blue)}
      {text(246, 43, "주문 #1042 · 누적된 이벤트", 19, blue)}
      {arrow(34, 117, 414, 117, blue)}
      {[82, 224, 366].map((x, i) => (
        <g key={x}>
          {label(x, 82, ["주문 생성", "배송지 변경", "주문 취소"][i], blue)}
          {step(x, 117, i + 1, blue)}
          {arrow(x, 134, x, 190, violet, true)}
          {rect(
            x - 62,
            195,
            124,
            85,
            i === 2 ? gold : tint(violet, 9),
            11,
            i === 2 ? gold : tint(violet, 58),
          )}
          {text(x, 219, i === 2 ? "취소" : "접수", 20, i === 2 ? paper : violet)}
          {label(x, 253, i === 0 ? "배송지 서울" : "배송지 부산", i === 2 ? paper : ink)}
          {i < 2 && arrow(x + 64, 237, x + 78, 237, violet)}
        </g>
      ))}
      {glyph(Play, 42, 308, 19, violet)}
      {label(147, 308, "순서대로 다시 적용", violet)}
      {text(365, 308, "현재 상태", 18, gold)}
    </>
  ),
};

export const saga: Illustration = {
  height: 322,
  caption:
    "배송 지시가 실패하면 이미 끝난 거래를 역순으로 보상합니다. 결제를 취소하고 재고를 돌려놓은 뒤 주문을 취소합니다.",
  description:
    "위쪽에서는 주문 생성, 재고 예약, 결제 승인 순으로 성공하고 배송 지시가 실패합니다. 아래쪽은 결제 취소, 재고 복원, 주문 취소 순의 별도 보상 거래입니다.",
  draw: () => (
    <>
      {text(146, 30, "서비스별로 거래 확정", 18, blue)}
      {arrow(254, 30, 397, 30, blue)}
      {[60, 169, 278].map((x, i) => (
        <g key={x}>
          {rect(x - 45, 56, 90, 81, tint(blue, 9), 10, tint(blue, 55))}
          {glyph(i === 0 ? ClipboardList : i === 1 ? Boxes : CreditCard, x, 81, 26, blue)}
          {label(x, 114, ["주문 생성", "재고 예약", "결제 승인"][i], blue)}
          {arrow(x + 47, 97, x + 61, 97, blue)}
          {stroke(`M${x} 142 V191`, tint(muted, 46), true, 1.6)}
          {rect(x - 45, 197, 90, 70, tint(gold, 10), 9, tint(gold, 55))}
          {step(x, 217, 3 - i, gold)}
          {label(x, 247, ["주문 취소", "재고 복원", "결제 취소"][i], gold)}
          {i > 0 && arrow(x - 47, 232, x - 61, 232, gold)}
        </g>
      ))}
      {rect(342, 56, 92, 81, red, 10)}
      {label(388, 81, "배송 지시", paper)}
      {text(388, 112, "실패", 21, paper)}
      {stroke("M388 141 V213 Q388 232 369 232 H335", red, false, 2.5)}
      {tip(328, 232, 180, red)}
      {rect(343, 158, 88, 30, paper, 7)}
      {label(386, 174, "보상 시작", red)}
      {arrow(195, 294, 43, 294, gold)}
      {text(320, 294, "역순으로 보상 거래 실행", 17, gold)}
    </>
  ),
};
