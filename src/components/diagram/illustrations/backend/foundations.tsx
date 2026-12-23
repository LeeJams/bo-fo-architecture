import {
  type Illustration,
  paper,
  ink,
  muted,
  blue,
  violet,
  green,
  gold,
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
  step,
} from "../drawing";

export const clean: Illustration = {
  height: 286,
  caption:
    "화살표는 코드가 의존하는 방향입니다. 안쪽의 업무 규칙은 웹이나 DB가 바뀌어도 그대로 유지됩니다.",
  description:
    "엔티티를 중심으로 유스케이스, 인터페이스 어댑터, 프레임워크와 드라이버가 차례로 감쌉니다. 모든 코드 의존 화살표가 중심을 향합니다.",
  draw: () => (
    <>
      {[blue, green, violet, gold].map((c, i) => (
        <g key={c}>
          {dot(125, 126, 112 - 28 * i, tint(c, 16), c)}
          {step(125, i === 3 ? 126 : 28 + i * 28, 4 - i, c)}
        </g>
      ))}
      {[0, 90, 180].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 125 126)`}>
          {[0, 1, 2].map((i) => (
            <g key={i}>{arrow(234 - i * 28, 126, 212 - i * 28, 126, ink)}</g>
          ))}
        </g>
      ))}
      {[gold, violet, green, blue].map((c, i) => {
        const y = [34, 87, 140, 193][i];
        return (
          <g key={c}>
            {step(262, y, i + 1, c)}
            {text(
              282,
              y,
              ["엔티티", "유스케이스", "인터페이스 어댑터", "프레임워크·드라이버"][i],
              18,
              c,
              720,
              "start",
            )}
            {text(
              282,
              y + 22,
              ["Entities", "Use Cases", "Interface Adapters", "Frameworks & Drivers"][i],
              16,
              muted,
              550,
              "start",
            )}
          </g>
        );
      })}
      {arrow(55, 262, 112, 262, ink)}
      {label(237, 262, "코드 의존 방향  ·  바깥에서 안쪽으로")}
    </>
  ),
};

export const layered: Illustration = {
  height: 303,
  caption:
    "한 애플리케이션 안에서 요청 해석, 업무 판단, 데이터 접근을 나눕니다. 각 계층이 아래 계층을 호출합니다.",
  description:
    "주문 요청을 컨트롤러가 해석하고 서비스가 주문 규칙을 검사합니다. 리포지토리가 쿼리를 실행해 PostgreSQL에 저장합니다.",
  draw: () => (
    <>
      {zone(15, 14, 418, 211, muted)}
      {label(224, 35, "애플리케이션 내부의 호출 순서", muted)}
      {[blue, violet, green].map((c, i) => {
        const y = 74 + 60 * i;
        return (
          <g key={c}>
            {rect(30, y - 18, 388, 43, tint(c, 44), 9)}
            {rect(30, y - 22, 388, 43, tint(c), 9, tint(c, 55))}
            {rect(30, y - 22, 105, 43, c, 9)}
            {text(82, y, ["표현", "업무", "데이터 접근"][i], 18, paper)}
            {text(206, y, ["Controller", "Service", "Repository"][i], 18, c)}
            {note(346, y, ["요청 해석", "주문 규칙 검사", "저장 쿼리 실행"][i], ink)}
            {i === 2 && rect(213, 222, 22, 6, paper, 0)}
            {arrow(224, y + 25, 224, y + 37, c)}
          </g>
        );
      })}
      {db(224, 262, 160, "PostgreSQL", gold)}
    </>
  ),
};

export const hexagonal: Illustration = {
  height: 309,
  caption:
    "실행은 왼쪽에서 오른쪽으로 이어집니다. 양쪽 어댑터의 코드는 모두 코어가 정의한 포트에 의존합니다.",
  description:
    "REST와 CSV 어댑터가 입력 포트를 호출합니다. 주문 생성 로직은 출력 포트를 통해 저장을 요청합니다. 출력 포트는 외부 JDBC 어댑터가 구현합니다.",
  draw: () => (
    <>
      <path
        d="M224 15 L306 63 V170 L224 218 L142 170 V63 Z"
        fill={tint(violet, 9)}
        stroke={violet}
        strokeWidth="1.7"
      />
      {text(224, 71, "코어", 20, violet)}
      {rect(166, 92, 116, 62, paper, 10, tint(violet, 58))}
      {text(224, 111, "주문 생성", 18, violet)}
      {note(224, 136, "도메인 규칙", ink)}
      {[142, 306].map((x, i) => (
        <g key={x}>
          {rect(x - 17, 60, 34, 112, tint(green), 9, green)}
          {text(x, 80, i ? "출" : "입", 18, green)}
          {text(x, 102, "력", 18, green)}
          {label(x, 131, "포", green)}
          {label(x, 152, "트", green)}
        </g>
      ))}
      {label(61, 39, "입력 어댑터", blue)}
      {chip(60, 83, 91, "REST", blue)}
      {chip(60, 149, 91, "CSV 배치", blue)}
      {stroke("M107 83 L125 105 M107 149 L125 127", blue)}
      {label(387, 39, "출력 어댑터", gold)}
      {chip(388, 116, 91, "JDBC", gold)}
      {stroke("M323 116 H342", gold)}
      {arrow(388, 135, 388, 159, gold)}
      {db(388, 192, 88, "DB", gold)}
      {label(63, 249, "실행 흐름")}
      {arrow(119, 249, 424, 249, ink)}
      {label(63, 283, "코드 의존")}
      {arrow(119, 283, 234, 283, blue)}
      {label(271, 283, "코어", violet)}
      {arrow(424, 283, 308, 283, gold)}
    </>
  ),
};

export const microservices: Illustration = {
  height: 318,
  caption:
    "주문 서비스가 재고는 HTTP로 확인하고, 배송에는 브로커를 거쳐 이벤트를 보냅니다. 서비스마다 따로 배포할 수 있습니다.",
  description:
    "주문과 재고, 배송은 각각 자기 DB를 갖습니다. 주문 서비스에서 재고 서비스로 HTTP 요청이 가고 주문 생성 이벤트는 브로커를 거쳐 배송 서비스에 전달됩니다.",
  draw: () => (
    <>
      {[
        { x: 15, y: 15, c: blue, name: "주문" },
        { x: 283, y: 15, c: green, name: "재고" },
        { x: 283, y: 177, c: violet, name: "배송" },
      ].map(({ x, y, c, name }) => (
        <g key={name}>
          {zone(x, y, 150, 126, c)}
          {text(x + 75, y + 25, name + " 서비스", 18, c)}
          {arrow(x + 75, y + 41, x + 75, y + 54, c)}
          {db(x + 75, y + 87, 108, name + " DB", c)}
        </g>
      ))}
      {arrow(166, 40, 280, 40, blue)}
      {label(224, 65, "HTTP 요청", blue)}
      {note(224, 105, "서비스별")}
      {label(224, 128, "독립 배포")}
      {dot(38, 40, 3, violet)}
      {stroke("M38 40 H26 V177 Q26 188 37 188 H77 Q90 188 90 201 V228", violet, true)}
      {tip(90, 235, 90, violet)}
      {label(104, 168, "주문 생성됨", violet)}
      {chip(90, 254, 150, "이벤트 브로커", violet)}
      {stroke("M167 254 H247 V202 H273", violet, true)}
      {tip(280, 202, 0, violet)}
      {label(214, 278, "비동기 전달", violet)}
    </>
  ),
};
