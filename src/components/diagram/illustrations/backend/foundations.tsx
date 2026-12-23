import {
  Boxes,
  ClipboardCheck,
  ClipboardList,
  Database,
  FileSpreadsheet,
  Globe,
  PanelsTopLeft,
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
  gold,
  tint,
  text,
  rect,
  zone,
  dot,
  stroke,
  tip,
  arrow,
  db,
  label,
  chip,
  glyph,
} from "../drawing";

export const clean: Illustration = {
  height: 333,
  caption:
    "바깥 코드는 안쪽 규칙을 참조합니다. 주문 엔티티는 어떤 웹 프레임워크나 DB를 쓰는지 몰라도 됩니다.",
  description:
    "동심원 중심의 주문 엔티티를 주문 생성 유스케이스, 인터페이스 어댑터, 프레임워크와 드라이버가 둘러쌉니다. 검은 화살표는 중심을 향한 코드 의존성입니다.",
  draw: () => (
    <>
      {[blue, green, violet, gold].map((c, i) => (
        <g key={c}>{dot(141, 150, 126 - i * 30, i === 3 ? gold : tint(c, 16), c)}</g>
      ))}
      {text(141, 150, "주문", 20, paper)}
      {[0, 90, -90].map((a) => (
        <g key={a} transform={`rotate(${a} 141 150)`}>
          {[0, 1, 2].map((i) => (
            <g key={i}>{arrow(19 + i * 30, 150, 41 + i * 30, 150, ink)}</g>
          ))}
        </g>
      ))}
      {[
        { c: blue, x: 223, y: 56, to: 40, title: "프레임워크·드라이버", example: "웹 서버 · DB" },
        { c: green, x: 219, y: 95, to: 105, title: "인터페이스 어댑터", example: "컨트롤러" },
        { c: violet, x: 207, y: 153, to: 170, title: "유스케이스", example: "주문 생성" },
        { c: gold, x: 166, y: 175, to: 235, title: "엔티티", example: "주문 금액 규칙" },
      ].map(({ c, x, y, to, title, example }) => (
        <g key={title}>
          {stroke(`M${x} ${y} L257 ${to} H277`, c, false, 1.8)}
          {dot(x, y, 4.5, c, paper)}
          {text(286, to, title, 16, c, 750, "start")}
          {text(286, to + 25, example, 16, ink, 540, "start")}
        </g>
      ))}
      {arrow(54, 304, 98, 304, ink)}
      {text(253, 304, "코드 의존 방향 · 바깥에서 안쪽으로", 17, ink)}
    </>
  ),
};

export const layered: Illustration = {
  height: 357,
  caption:
    "주문 생성 요청은 표현, 업무, 데이터 접근 계층을 차례로 거칩니다. 각 계층이 바로 아래 계층에 일을 맡기는 예입니다.",
  description:
    "한 애플리케이션 안의 세 가로층입니다. 컨트롤러가 주문 입력을 읽고 서비스가 재고를 검사합니다. 리포지토리가 주문을 DB에 저장합니다.",
  draw: () => (
    <>
      {zone(13, 13, 422, 259, muted)}
      {glyph(Globe, 117, 37, 22, blue)}
      {text(238, 37, "주문 생성 요청 · POST /orders", 17, ink)}
      {[
        { c: blue, role: "표현", type: "Controller", task: "요청 해석", Icon: PanelsTopLeft },
        { c: violet, role: "업무", type: "Service", task: "재고 확인", Icon: ClipboardCheck },
        { c: green, role: "데이터 접근", type: "Repository", task: "주문 저장", Icon: Database },
      ].map(({ c, role, type, task, Icon }, i) => (
        <g key={role} transform={`translate(0 ${58 + i * 74})`}>
          {rect(26, 4, 396, 51, tint(c, 38), 10)}
          {rect(26, 0, 396, 51, tint(c, 10), 10, tint(c, 55))}
          {rect(26, 0, 139, 51, c, 10)}
          {glyph(Icon, 47, 25, 21, paper)}
          {text(110, 25, role, 18, paper)}
          {text(231, 25, type, 18, c)}
          {label(362, 25, task)}
          {arrow(224, 56, 224, i === 2 ? 82 : 71, c)}
        </g>
      ))}
      {db(224, 321, 208, "PostgreSQL", gold)}
    </>
  ),
};

export const hexagonal: Illustration = {
  height: 349,
  caption:
    "웹과 CSV는 같은 입력 포트로 주문을 만듭니다. 저장 기술을 바꿀 때는 코어의 저장 포트를 구현하는 어댑터를 교체합니다.",
  description:
    "왼쪽 REST와 CSV 어댑터가 육각형 코어의 주문 생성 포트를 사용합니다. 오른쪽 JDBC 어댑터가 코어의 저장 포트를 구현합니다. 실행은 오른쪽으로, 코드 의존은 양쪽에서 코어로 향합니다.",
  draw: () => (
    <>
      <path
        d="M224 14 L312 65 V186 L224 237 L136 186 V65 Z"
        fill={tint(violet, 10)}
        stroke={violet}
        strokeWidth={2}
      />
      {text(224, 69, "코어", 21, violet)}
      {glyph(ClipboardCheck, 224, 107, 32, violet)}
      {text(224, 145, "주문 생성", 19, violet)}
      {label(224, 173, "업무 규칙")}
      {[136, 312].map((x, i) => (
        <g key={x}>
          {rect(x - 17, 64, 34, 123, green, 10)}
          {(i ? "출력포트" : "입력포트").split("").map((v, j) => (
            <g key={j}>{text(x, 86 + j * 26, v, 18, paper)}</g>
          ))}
        </g>
      ))}
      {label(59, 41, "입력 어댑터", blue)}
      {label(388, 41, "출력 어댑터", gold)}
      {glyph(Globe, 58, 80, 25, blue)}
      {chip(58, 112, 88, "REST", blue)}
      {glyph(FileSpreadsheet, 58, 158, 25, blue)}
      {chip(58, 191, 88, "CSV 배치", blue)}
      {stroke("M102 112 H110 L119 122 M102 191 H110 L119 164", blue)}
      {chip(389, 112, 86, "JDBC", gold)}
      {stroke("M330 112 H346", gold)}
      {arrow(389, 131, 389, 158, gold)}
      {db(389, 193, 84, "DB", gold)}
      {rect(14, 247, 420, 90, tint(muted, 6), 12)}
      {label(67, 271, "실행 흐름")}
      {arrow(128, 271, 404, 271, ink)}
      {label(67, 312, "코드 의존")}
      {arrow(128, 312, 224, 312, blue)}
      {chip(266, 312, 67, "코어", violet, true)}
      {arrow(404, 312, 308, 312, gold)}
    </>
  ),
};

export const microservices: Illustration = {
  height: 347,
  caption:
    "세 서비스가 각자 DB와 배포 버전을 갖습니다. 재고 확인은 HTTP로 요청하고, 배송은 주문 생성 이벤트를 받아 시작합니다.",
  description:
    "세 개의 점선 경계는 따로 배포하는 서비스입니다. 주문 서비스는 재고 서비스에 HTTP 요청을 보내고, 주문 생성 이벤트를 브로커로 발행해 배송 서비스에 전달합니다.",
  draw: () => (
    <>
      {[
        { x: 122, y: 13, c: blue, name: "주문", version: "v2.1", Icon: ClipboardList },
        { x: 14, y: 238, c: green, name: "재고", version: "v1.4", Icon: Boxes },
        { x: 230, y: 238, c: violet, name: "배송", version: "v3.0", Icon: Truck },
      ].map(({ x, y, c, name, version, Icon }) => (
        <g key={name} transform={`translate(${x} ${y})`}>
          {zone(0, 0, 204, 95, c)}
          <Icon x={13} y={13} width={23} height={23} color={c} />
          {text(45, 25, name + " 서비스", 18, c, 700, "start")}
          {label(172, 25, version, c)}
          {rect(13, 46, 178, 36, tint(c, 11), 8)}
          <Database x={50} y={54} width={20} height={20} color={c} />
          {label(115, 64, name + " DB", c)}
        </g>
      ))}
      {stroke("M118 39 H90 Q78 39 78 51 V223", green)}
      {tip(78, 233, 90, green)}
      {rect(26, 118, 104, 63, paper, 9)}
      {text(78, 135, "HTTP 요청", 17, green)}
      {label(78, 163, "재고 확인")}
      {stroke("M330 39 H358 Q370 39 370 51 V157", violet, true)}
      {tip(370, 163, 90, violet)}
      {rect(318, 102, 104, 32, paper, 6)}
      {label(370, 118, "주문 생성됨", violet)}
      {chip(370, 183, 129, "이벤트 브로커", violet, true)}
      {arrow(370, 202, 370, 233, violet, true)}
      {label(224, 153, "서비스마다", muted)}
      {text(224, 181, "독립 배포", 21, ink)}
    </>
  ),
};
