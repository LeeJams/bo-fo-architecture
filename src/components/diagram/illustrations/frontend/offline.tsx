import {
  type Illustration,
  blue,
  violet,
  green,
  gold,
  text,
  note,
  zone,
  node,
  stroke,
  tip,
  arrow,
  db,
} from "../drawing";

export const offlineFirst: Illustration = {
  height: 350,
  caption:
    "연결이 끊기면 캐시에서 읽고 보낼 변경은 보관함에 남깁니다. 다시 연결되면 대기한 변경을 서버로 전송합니다.",
  description:
    "화면 요청은 서비스 워커를 거칩니다. 오프라인에서는 로컬 캐시와 쓰기 보관함을 사용하고 연결이 돌아오면 서버와 동기화합니다.",
  draw: () => (
    <>
      {zone(22, 20, 367, 310, blue)}
      {text(205, 49, "기기 안  ·  오프라인 가능", 20, blue)}
      {node(96, 111, 112, "화면", blue)}
      {arrow(157, 111, 191, 111, blue)}
      {node(281, 111, 170, "서비스 워커", violet)}
      {stroke("M211 135 V175 H106 V218", green)}
      {tip(211, 136, -90, green)}
      {text(151, 155, "읽기", 17, green)}
      {db(106, 253, 128, "로컬 캐시", green)}
      {arrow(281, 137, 281, 216, gold)}
      {note(326, 175, "쓰기", gold, 17)}
      {node(281, 253, 155, "보관함", gold, "전송 대기")}
      {db(508, 111, 138, "원격 서버", green)}
      {arrow(370, 111, 434, 111, green)}
      {note(489, 50, "온라인", green, 18)}
      {stroke("M363 253 H508 V152", green, true)}
      {tip(508, 146, -90, green)}
      {text(450, 221, "재연결", 18, green)}
      {note(460, 282, "변경 동기화", green, 18)}
    </>
  ),
};
