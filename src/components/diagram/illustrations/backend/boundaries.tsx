import {
  ClipboardList,
  Monitor,
  Network,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
} from "lucide-react";
import {
  type Illustration,
  paper,
  ink,
  muted,
  blue,
  violet,
  green,
  tint,
  text,
  note,
  rect,
  zone,
  dot,
  stroke,
  tip,
  arrow,
  db,
  label,
  chip,
  screen,
  glyph,
} from "../drawing";

export const bff: Illustration = {
  height: 329,
  caption:
    "웹 BFF는 주문과 배송을 합쳐 표를 만들고, 앱 BFF는 상태와 금액만 보냅니다. 주문 규칙은 두 화면이 공유하는 주문 서비스에 둡니다.",
  description:
    "왼쪽의 웹과 앱이 각각 전용 백엔드를 호출합니다. 웹 백엔드는 배송과 주문 서비스 둘 다, 앱 백엔드는 주문 서비스만 호출합니다.",
  draw: () => (
    <>
      {label(72, 31, "화면", muted)}
      {label(223, 31, "전용 백엔드", muted)}
      {label(384, 31, "공통 서비스", muted)}
      {screen(14, 61, 113, 94, blue)}
      {label(71, 104, "판매자 웹", blue)}
      {rect(29, 126, 83, 6, tint(blue, 32), 3)}
      {rect(29, 139, 55, 5, tint(blue, 20), 3)}
      {rect(35, 188, 73, 124, paper, 12, green)}
      {rect(55, 196, 33, 5, green, 3)}
      {glyph(ShoppingBag, 71, 230, 26, green)}
      {label(71, 269, "앱", green)}
      {rect(53, 298, 37, 4, green, 2)}
      {zone(335, 56, 99, 245, violet)}
      {[blue, green].map((c, i) => {
        const y = i ? 249 : 108;
        return (
          <g key={c}>
            {arrow(i ? 112 : 130, y, 154, y, c)}
            {rect(158, y - 51, 129, 102, tint(c, 10), 12, c)}
            {text(222, y - 26, i ? "앱 BFF" : "웹 BFF", 18, c)}
            {label(222, y + 6, i ? "주문 상태" : "주문 목록")}
            {label(222, y + 31, i ? "금액" : "금액 · 배송")}
          </g>
        );
      })}
      {arrow(291, 108, 347, 108, blue)}
      {stroke("M311 108 V217 H342", blue)}
      {dot(311, 108, 4, blue)}
      {tip(347, 217, 0, blue)}
      {arrow(291, 249, 347, 249, green)}
      {glyph(Truck, 385, 93, 28, violet)}
      {chip(385, 134, 73, "배송", violet)}
      {glyph(ClipboardList, 385, 207, 28, violet)}
      {chip(385, 250, 73, "주문", violet)}
    </>
  ),
};

export const apiGateway: Illustration = {
  height: 331,
  caption:
    "웹과 앱은 같은 게이트웨이에 요청합니다. 인증을 마치면 요청 경로에 맞는 서비스 한 곳으로 전달합니다. 파란 경로는 주문 조회 예입니다.",
  description:
    "웹에서 보낸 /orders 요청이 단일 진입점에서 인증과 경로 선택을 거쳐 주문 서비스에 도착합니다. 다른 경로는 상품 또는 배송 서비스로 연결됩니다.",
  draw: () => (
    <>
      {glyph(Monitor, 55, 86, 47, blue)}
      {text(55, 133, "웹", 18, blue)}
      {glyph(Smartphone, 55, 224, 44, muted)}
      {label(55, 268, "앱", muted)}
      {arrow(85, 88, 125, 114, blue)}
      {arrow(81, 224, 125, 196, muted)}
      {rect(130, 22, 144, 284, tint(violet, 8), 16, violet)}
      {text(202, 51, "단일 진입점", 19, violet)}
      {note(202, 80, "API Gateway", violet)}
      {glyph(ShieldCheck, 202, 126, 38, violet)}
      {label(202, 165, "공통 인증", violet)}
      {arrow(202, 185, 202, 213, violet)}
      {chip(202, 240, 116, "경로 선택", violet, true)}
      {[65, 164, 263].map((y, i) => {
        const c = i ? muted : blue;
        return (
          <g key={y}>
            {arrow(278, 164, 320, y, c)}
            {rect(324, y - 38, 110, 76, i ? tint(c, 6) : c, 11, c)}
            {text(379, y - 14, ["주문", "상품", "배송"][i], 19, i ? ink : paper)}
            {label(379, y + 15, ["/orders", "/items", "/shipping"][i], i ? muted : paper)}
          </g>
        );
      })}
    </>
  ),
};

export const threeTier: Illustration = {
  height: 311,
  caption:
    "화면, 업무 처리, 저장을 서로 다른 실행 환경에 배치합니다. 주문 처리가 밀리면 업무 서버만 늘릴 수 있습니다.",
  description:
    "웹 서버가 HTTP로 업무 서버에 요청하고 업무 서버가 SQL로 DB를 사용합니다. 별도 점선 경계의 세 티어 중 가운데 업무 서버만 두 대로 늘린 예입니다.",
  draw: () => (
    <>
      {[blue, violet, green].map((c, i) => {
        const x = 72 + 152 * i;
        return (
          <g key={c}>
            {zone(x - 57, 15, 114, 229, c)}
            {chip(x, 46, 91, "Tier 0" + (i + 1), c, true)}
            {text(x, 85, ["웹 서버", "업무 서버", "DB 서버"][i], 18, c)}
            {i === 2
              ? db(x, 153, 85, "DB", green)
              : (i ? [126, 177] : [153]).map((y) => (
                  <g key={y}>
                    {rect(x - 39, y - 20, 78, 40, tint(c, 14), 7, c)}
                    {dot(x - 25, y, 4, c)}
                    {stroke(`M${x - 5} ${y - 5}h29 M${x - 5} ${y + 5}h22`, c)}
                  </g>
                ))}
            {label(x, 220, ["화면 제공", "주문 처리", "주문 저장"][i])}
          </g>
        );
      })}
      {[148, 300].map((x, i) => (
        <g key={x}>
          {rect(x - 27, 103, 54, 29, paper, 6)}
          {label(x, 118, i ? "SQL" : "HTTP", i ? violet : blue)}
          {arrow(x - 30, 153, x + 30, 153, i ? violet : blue)}
        </g>
      ))}
      {glyph(Network, 75, 278, 26, muted)}
      {text(248, 278, "티어 사이의 통신은 네트워크로", 17)}
    </>
  ),
};
