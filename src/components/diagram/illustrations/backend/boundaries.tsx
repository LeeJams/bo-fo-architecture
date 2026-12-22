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
  node,
  dot,
  stroke,
  tip,
  arrow,
  db,
  browser,
} from "../drawing";

export const bff: Illustration = {
  height: 358,
  caption:
    "웹과 앱은 서로 다른 응답을 받습니다. 주문 취소 같은 업무 판단은 두 BFF가 함께 쓰는 서비스에 둡니다.",
  description:
    "판매자 웹은 Web BFF를 통하고 모바일 앱은 Mobile BFF를 통합니다. 두 백엔드가 공통 주문 서비스를 호출해 화면별 데이터를 조합합니다.",
  draw: () => (
    <>
      {browser(23, 39, 132, 98, blue)}
      {text(89, 96, "판매자 웹", 19, blue)}
      {rect(52, 190, 74, 134, paper, 13, green)}
      {rect(76, 199, 26, 4, green, 2)}
      {text(89, 246, "모바일", 17, green)}
      {text(89, 269, "앱", 17, green)}
      {rect(75, 311, 28, 4, green, 2)}
      {arrow(158, 89, 199, 89, blue)}
      {arrow(130, 256, 199, 256, green)}
      {node(293, 89, 181, "Web BFF", blue, "품목 · 금액 · 배송")}
      {node(293, 256, 181, "Mobile BFF", green, "상태 · 금액")}
      {zone(439, 39, 141, 283, violet)}
      {text(510, 70, "공통 서비스", 18, violet)}
      {node(510, 130, 113, "배송", violet)}
      {node(510, 223, 113, "주문", violet)}
      {stroke("M385 89 H407 V207 H444 M407 130 H444", blue)}
      {tip(450, 130, 0, blue)}
      {tip(450, 207, 0, blue)}
      {arrow(386, 256, 450, 235, green)}
    </>
  ),
};

export const apiGateway: Illustration = {
  height: 326,
  caption:
    "웹과 앱이 같은 주소로 요청합니다. 게이트웨이가 인증을 처리하고 경로에 맞는 서비스로 보냅니다.",
  description:
    "웹과 앱의 요청이 단일 게이트웨이에 모입니다. 인증을 거치면 주문, 상품, 배송 경로에 따라 각각의 서비스로 분기합니다.",
  draw: () => (
    <>
      {[91, 235].map((y, i) => (
        <g key={i}>
          {node(79, y, 105, i ? "앱" : "웹", blue)}
          {arrow(134, y, 215, 163, blue)}
        </g>
      ))}
      {rect(220, 32, 153, 262, tint(violet, 11), 25, violet)}
      {text(296, 69, "단일 진입점", 21, violet)}
      {note(296, 98, "API Gateway", violet)}
      {rect(234, 136, 125, 52, paper, 11, tint(violet, 55))}
      {text(296, 162, "공통 인증", 19, violet)}
      {arrow(296, 191, 296, 222, violet)}
      {text(296, 251, "경로 선택", 20, violet)}
      {[61, 163, 265].map((y, i) => (
        <g key={i}>
          {arrow(376, 163, 440, y, green)}
          {node(
            511,
            y,
            134,
            ["주문", "상품", "배송"][i],
            green,
            ["/orders", "/items", "/shipping"][i],
          )}
        </g>
      ))}
    </>
  ),
};

export const threeTier: Illustration = {
  height: 306,
  caption:
    "세 티어의 경계는 실행 환경입니다. 웹 서버와 업무 서버는 네트워크를 통해 통신하며 각자 확장할 수 있습니다.",
  description:
    "웹 서버에서 업무 서버로 HTTP 요청을 보내고 업무 서버가 SQL을 사용해 데이터베이스에 접근합니다. 각 티어는 별도의 네트워크 구역입니다.",
  draw: () => (
    <>
      {[blue, violet, green].map((c, i) => {
        const x = 97 + i * 203;
        return (
          <g key={i}>
            {zone(x - 76, 24, 152, 256, c)}
            {note(x, 54, "Tier 0" + (i + 1), c, 17)}
            {text(x, 88, ["웹 서버", "업무 서버", "데이터베이스"][i], 20, c)}
            {i === 2
              ? db(x, 161, 115, "DB", green)
              : [128, 166].map((y) => (
                  <g key={y}>
                    {rect(x - 54, y, 108, 32, tint(c, 17), 6, c)}
                    {dot(x - 38, y + 16, 4, c)}
                    {stroke(`M${x + 7} ${y + 16} h31`, c)}
                  </g>
                ))}
            {note(x, 241, ["화면 제공", "주문 처리", "주문 저장"][i], ink, 18)}
          </g>
        );
      })}

      {[blue, violet].map((c, i) => (
        <g key={c}>
          {arrow(159 + i * 203, 160, 238 + i * 203, 160, c)}
          {rect(171 + i * 203, 123, 55, 28, paper, 6)}
          {text(199 + i * 203, 137, i ? "SQL" : "HTTP", 16, c)}
        </g>
      ))}
    </>
  ),
};
