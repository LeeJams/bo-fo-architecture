import {
  type Illustration,
  paper,
  ink,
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
  screen,
  label,
  chip,
} from "../drawing";

export const bff: Illustration = {
  height: 303,
  caption:
    "판매자 웹과 모바일 앱은 각자 필요한 응답을 전용 BFF에서 받습니다. 주문 취소 같은 공통 업무 규칙은 주문 서비스가 판단합니다.",
  description:
    "판매자 웹의 BFF는 주문과 배송 서비스를 호출해 품목과 금액, 배송 정보를 조합합니다. 앱의 BFF는 주문 서비스에서 상태와 금액만 가져옵니다.",
  draw: () => (
    <>
      {screen(15, 29, 102, 95, blue)}
      {text(66, 85, "판매자 웹", 18, blue)}
      {rect(32, 158, 68, 127, paper, 13, green)}
      {rect(54, 166, 24, 4, green, 2)}
      {label(66, 208, "모바일", green)}
      {label(66, 231, "앱", green)}
      {rect(53, 273, 26, 4, green, 2)}
      {zone(333, 20, 101, 263, violet)}
      {label(384, 49, "공통 서비스", violet)}
      {chip(383, 94, 80, "배송", violet)}
      {chip(383, 197, 80, "주문", violet)}
      {[blue, green].map((c, i) => {
        const y = i ? 221 : 77;
        return (
          <g key={c}>
            {arrow(i ? 104 : 120, y, 149, y, c)}
            {rect(153, y - 42, 139, 84, tint(c, 10), 11, tint(c, 64))}
            {text(222, y - 15, i ? "Mobile BFF" : "Web BFF", 19, c)}
            {note(222, y + 15, i ? "상태 · 금액" : "품목 · 금액 · 배송", ink)}
          </g>
        );
      })}
      {stroke("M295 77 H313 V181 Q313 189 321 189 H333", blue)}
      {tip(340, 189, 0, blue)}
      {arrow(313, 94, 340, 94, blue)}
      {dot(313, 94, 3, blue)}
      {arrow(295, 221, 340, 206, green)}
    </>
  ),
};

export const apiGateway: Illustration = {
  height: 279,
  caption:
    "웹과 앱에서 보낸 요청이 한곳으로 모입니다. 게이트웨이는 공통 인증을 처리하고 경로에 맞는 서비스로 요청을 전달합니다.",
  description:
    "웹과 앱이 같은 API 게이트웨이를 호출합니다. 게이트웨이는 인증을 거쳐 orders 요청은 주문, items 요청은 상품, shipping 요청은 배송 서비스로 보냅니다.",
  draw: () => (
    <>
      {[70, 209].map((y, i) => (
        <g key={y}>
          {rect(15, y - 21, 71, 42, tint(blue), 10, tint(blue, 64))}
          {text(50, y, i ? "앱" : "웹", 19, blue)}
          {arrow(89, y, 129, 140, blue)}
        </g>
      ))}
      {rect(133, 22, 145, 235, tint(violet, 8), 19, violet)}
      {text(205, 55, "단일 진입점", 20, violet)}
      {note(205, 81, "API Gateway", violet)}
      {chip(205, 130, 109, "공통 인증", violet, true)}
      {arrow(205, 152, 205, 181, violet)}
      {chip(205, 205, 109, "경로 선택", violet)}
      {[52, 140, 228].map((y, i) => (
        <g key={y}>
          {arrow(281, 140, 323, y, green)}
          {rect(327, y - 34, 106, 68, tint(green, 10), 10, tint(green, 64))}
          {text(380, y - 11, ["주문", "상품", "배송"][i], 19, green)}
          {note(380, y + 14, ["/orders", "/items", "/shipping"][i], ink)}
        </g>
      ))}
    </>
  ),
};

export const threeTier: Illustration = {
  height: 279,
  caption:
    "세 티어는 서로 다른 실행 환경입니다. 웹 서버, 업무 서버, DB는 네트워크로 통신하고 각각 따로 확장할 수 있습니다.",
  description:
    "세 개의 분리된 네트워크 영역에 웹 서버, 업무 서버, 데이터베이스가 있습니다. 웹 서버가 HTTP로 주문 처리를 요청하고 업무 서버가 SQL로 주문을 저장합니다.",
  draw: () => (
    <>
      {[blue, violet, green].map((c, i) => {
        const x = 72 + i * 152;
        return (
          <g key={c}>
            {zone(x - 57, 18, 114, 211, c)}
            {note(x, 44, "Tier 0" + (i + 1), c)}
            {text(x, 74, ["웹 서버", "업무 서버", "데이터베이스"][i], 18, c)}
            {i === 2
              ? db(x, 139, 91, "DB", c)
              : [110, 142].map((y) => (
                  <g key={y}>
                    {rect(x - 44, y, 88, 26, tint(c, 15), 6, c)}
                    {dot(x - 32, y + 13, 3.5, c)}
                    {stroke(`M${x + 6} ${y + 13} h26`, c)}
                  </g>
                ))}
            {label(x, 202, ["화면 제공", "주문 처리", "주문 저장"][i])}
          </g>
        );
      })}
      {[blue, violet].map((c, i) => {
        const x = 148 + i * 152;
        return (
          <g key={c}>
            {rect(x - 28, 91, 56, 28, paper, 7)}
            {label(x, 105, i ? "SQL" : "HTTP", c)}
            {arrow(x - 27, 139, x + 27, 139, c)}
          </g>
        );
      })}
      {note(224, 252, "티어 사이의 호출은 네트워크를 거칩니다.")}
    </>
  ),
};
