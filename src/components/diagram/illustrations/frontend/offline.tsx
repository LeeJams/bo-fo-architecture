import { Server, Wifi, WifiOff } from "lucide-react";
import {
  type Illustration,
  blue,
  green,
  gold,
  tint,
  text,
  rect,
  zone,
  stroke,
  tip,
  arrow,
  label,
  chip,
  screen,
  glyph,
} from "../drawing";

export const offlineFirst: Illustration = {
  height: 349,
  caption:
    "연결이 끊겨도 기기의 캐시에서 주문을 읽고 수정 요청은 보관함에 넣습니다. 다시 연결되면 대기 중인 요청을 서버로 보냅니다.",
  description:
    "왼쪽은 오프라인 기기 안에서 주문을 조회하고 수정하는 경로입니다. 서비스 워커가 캐시를 읽고 변경은 로컬 보관함에 쌓입니다. 오른쪽은 재연결 후 서버에 동기화하는 경로입니다.",
  draw: () => (
    <>
      {zone(13, 14, 257, 319, blue)}
      {glyph(WifiOff, 59, 46, 24, blue)}
      {text(156, 46, "오프라인 · 기기", 19, blue)}
      {screen(47, 72, 190, 85, blue)}
      {label(140, 124, "주문 #1042")}
      {arrow(84, 194, 84, 162, green)}
      {arrow(202, 162, 202, 252, gold)}
      {chip(84, 215, 123, "서비스 워커", green)}
      {arrow(84, 258, 84, 234, green)}
      {label(47, 178, "읽기", green)}
      {label(235, 215, "수정", gold)}
      {rect(26, 264, 112, 51, tint(green, 15), 8)}
      {label(82, 289, "로컬 캐시", green)}
      {rect(147, 259, 111, 61, tint(gold, 13), 9)}
      {label(202, 277, "보관함", gold)}
      {label(202, 302, "1건 대기", gold)}
      {glyph(Wifi, 355, 52, 32, green)}
      {text(355, 93, "재연결 후", 19, green)}
      {glyph(Server, 355, 146, 47, green)}
      {label(355, 192, "원격 서버", green)}
      {stroke("M260 289 H355 V209", green, true)}
      {tip(355, 204, -90, green)}
      {chip(356, 244, 123, "변경 전송", green, true)}
    </>
  ),
};
