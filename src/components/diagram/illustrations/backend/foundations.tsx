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
  node,
  dot,
  stroke,
  arrow,
  db,
} from "../drawing";

export const clean: Illustration = {
  height: 360,
  caption: "바깥의 웹과 DB가 바뀌어도 안쪽 업무 규칙은 그대로 유지됩니다.",
  description:
    "가운데 엔티티를 유스케이스, 인터페이스 어댑터, 프레임워크와 드라이버가 차례로 감쌉니다. 소스 코드 의존 화살표는 모두 중심을 향합니다.",
  draw: () => (
    <>
      {[blue, green, violet, gold].map((c, i) => (
        <g key={c}>{dot(184, 180, [159, 121, 83, 46][i], tint(c, 22), c)}</g>
      ))}
      {[gold, violet, green, blue].map((c, i) => (
        <g key={c}>
          {dot(184, [180, 116, 78, 40][i], i === 0 ? 21 : 13, paper)}
          {text(184, [180, 116, 78, 40][i], String(i + 1), i === 0 ? 25 : 18, c, 800)}
          {dot(375, 49 + i * 72, 14, tint(c, 17), c)}
          {text(375, 49 + i * 72, String(i + 1), 18, c)}
          {text(
            400,
            49 + i * 72,
            ["엔티티", "유스케이스", "인터페이스 어댑터", "프레임워크·드라이버"][i],
            20,
            c,
            750,
            "start",
          )}
          {text(
            400,
            74 + i * 72,
            ["Entities", "Use Cases", "Interface Adapters", "Frameworks & Drivers"][i],
            16,
            muted,
            550,
            "start",
          )}
        </g>
      ))}
      {[0, 90, 180].map((a) => (
        <g key={a} transform={`rotate(${a} 184 180)`}>
          {[338, 300, 262].map((x) => (
            <g key={x}>{arrow(x, 180, x - 32, 180, ink)}</g>
          ))}
        </g>
      ))}
      {arrow(394, 318, 362, 318, ink)}
      {text(475, 318, "코드 의존 방향", 18, ink)}
    </>
  ),
};

export const layered: Illustration = {
  height: 360,
  caption: "한 애플리케이션 안에서 요청 처리, 업무 판단, 저장을 나눕니다.",
  description:
    "Controller가 주문 요청을 받아 Service를 호출하고, Service가 업무 규칙을 적용한 뒤 Repository를 통해 PostgreSQL에 저장합니다.",
  draw: () => (
    <>
      {zone(27, 20, 546, 235, muted)}
      {text(300, 43, "애플리케이션 내부의 호출 순서", 17, muted)}
      {[blue, violet, green].map((c, i) => (
        <g key={c} transform={`translate(0 ${i * 66})`}>
          {rect(48, 65, 504, 46, tint(c, 48), 10)}
          {rect(48, 60, 504, 46, tint(c, 14), 10, tint(c, 55))}
          {rect(59, 70, 7, 26, c, 3)}
          {text(81, 83, ["표현", "업무", "데이터 접근"][i], 20, c, 750, "start")}
          {text(260, 83, ["Controller", "Service", "Repository"][i], 18, c)}
          {text(451, 83, ["주문 요청 해석", "주문 규칙 검사", "저장 쿼리 실행"][i], 17, ink, 580)}
          {arrow(300, 112, 300, i === 2 ? 149 : 124, c)}
        </g>
      ))}
      {db(300, 308, 204, "PostgreSQL", gold)}
    </>
  ),
};

export const hexagonal: Illustration = {
  height: 344,
  caption: "실행은 왼쪽에서 오른쪽으로 이어지고, 양쪽 어댑터의 코드는 코어의 포트에 의존합니다.",
  description:
    "웹과 배치 어댑터는 주문 생성 포트를 사용합니다. 코어에서 정의한 저장 포트는 JDBC 어댑터가 구현합니다. 아래 화살표는 코드 의존 방향입니다.",
  draw: () => (
    <>
      <path
        d="M300 19 423 88 423 215 300 284 177 215 177 88Z"
        fill={tint(violet, 10)}
        stroke={violet}
        strokeWidth={2}
      />
      {text(300, 79, "애플리케이션", 20, violet)}
      {text(300, 104, "Core", 17, violet)}
      {rect(225, 128, 150, 63, paper, 13, tint(violet, 55))}
      {text(300, 149, "주문 생성", 21, violet)}
      {note(300, 174, "도메인 규칙", ink)}
      {[177, 423].map((x, i) => (
        <g key={x}>
          {rect(x - 18, 115, 36, 84, tint(green), 10, green)}
          {text(x, 143, i ? "출" : "입", 19, green)}
          {text(x, 170, "력", 19, green)}
          {text(x + (i ? -19 : 19), 95, "포트", 16, green)}
        </g>
      ))}
      {text(81, 48, "입력 어댑터", 18, muted)}
      {node(81, 111, 116, "REST", blue, "웹 요청")}
      {node(81, 202, 116, "배치", blue, "CSV 파일")}
      {stroke("M139 111 L159 138 M139 202 L159 176 M441 157 H467", blue)}
      {text(519, 48, "외부 저장소", 18, muted)}
      {node(519, 157, 104, "JDBC", gold, "어댑터")}
      {arrow(519, 193, 519, 217, gold)}
      {db(519, 251, 110, "DB", gold)}
      {arrow(79, 309, 211, 309, blue)}
      {text(300, 309, "코드 의존", 18)}
      {arrow(521, 309, 389, 309, gold)}
    </>
  ),
};

export const microservices: Illustration = {
  height: 348,
  caption: "주문은 재고 서비스에 직접 요청하고, 배송에는 브로커를 통해 주문 이벤트를 보냅니다.",
  description:
    "주문, 재고, 배송 서비스는 별도로 배포하고 각자의 저장소를 관리합니다. 실선은 HTTP 호출, 점선은 이벤트 전달입니다.",
  draw: () => (
    <>
      {[blue, green, violet].map((c, i) => {
        const x = [120, 480, 480][i],
          y = i === 2 ? 253 : 94;
        return (
          <g key={c}>
            {zone(x - 95, y - 73, 190, 148, c)}
            {text(x, y - 48, ["주문 서비스", "재고 서비스", "배송 서비스"][i], 21, c)}
            {arrow(x, y - 29, x, y - 5, c)}
            {db(x, y + 30, 133, ["주문 DB", "재고 DB", "배송 DB"][i], c)}
          </g>
        );
      })}
      {arrow(217, 58, 382, 58, blue)}
      {text(300, 87, "HTTP 호출", 18, blue)}
      {arrow(120, 173, 120, 218, violet, true)}
      {node(120, 253, 177, "이벤트 브로커", violet)}
      {arrow(211, 253, 381, 253, violet, true)}
      {text(298, 230, "주문 생성됨", 18, violet)}
      {note(300, 134, "서비스별로")} {text(300, 158, "독립 배포", 19)}
    </>
  ),
};
