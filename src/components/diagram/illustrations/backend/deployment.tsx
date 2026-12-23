import {
  Boxes,
  ClipboardList,
  Cloud,
  Cpu,
  FileText,
  Package,
  Store,
  Truck,
  Warehouse,
  Zap,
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
  glyph,
} from "../drawing";

export const monolith: Illustration = {
  height: 341,
  caption:
    "재고 기능만 고쳐도 주문과 배송이 담긴 앱 전체를 다시 배포합니다. 같은 앱을 여러 서버에서 실행할 수도 있습니다.",
  description:
    "주문 생성, 재고 차감, 배송 준비가 하나의 oms.jar 배포본에 들어 있습니다. 같은 프로세스에서 주문 기능이 재고와 배송 함수를 호출하고 세 기능은 한 데이터베이스에 기록합니다.",
  draw: () => (
    <>
      {rect(18, 20, 412, 211, tint(blue, 18), 18)}
      {rect(18, 14, 412, 211, blue, 18)}
      <Package x={35} y={27} width={27} height={27} color={paper} strokeWidth={2} />
      {text(75, 41, "하나의 배포 단위", 21, paper, 730, "start")}
      {rect(311, 25, 103, 32, paper, 9)}
      {text(362, 41, "oms.jar", 18, blue)}
      {rect(21, 68, 406, 154, tint(blue, 5), 15)}
      {[
        { x: 84, name: "재고 차감", color: green, Icon: Boxes },
        { x: 224, name: "주문 생성", color: blue, Icon: ClipboardList },
        { x: 364, name: "배송 준비", color: violet, Icon: Truck },
      ].map(({ x, name, color, Icon }) => (
        <g key={name}>
          {dot(x, 111, 29, tint(color, 13), tint(color, 52))}
          <Icon x={x - 16} y={95} width={32} height={32} color={color} strokeWidth={1.8} />
          {text(x, 161, name, 19, color)}
        </g>
      ))}
      {arrow(187, 111, 121, 111, blue)}
      {arrow(261, 111, 327, 111, blue)}
      {stroke("M38 181 H410", tint(blue, 23), false, 1)}
      {text(224, 200, "같은 프로세스 안에서 함수 호출", 17, ink, 600)}
      {arrow(224, 233, 224, 259, muted)}
      {db(224, 294, 212, "공유 데이터베이스", gold)}
    </>
  ),
};

export const modularMonolith: Illustration = {
  height: 358,
  caption:
    "세 모듈은 함께 배포하지만 각자 자기 테이블을 관리합니다. 주문은 재고의 공개 API를 호출하고 배송에는 이벤트로 알립니다.",
  description:
    "하나의 oms.jar 배포 경계 안에 주문, 재고, 배송 모듈이 있습니다. 주문에서 재고로는 호출 화살표가, 배송으로는 주문 생성 이벤트가 이어집니다. 아래에는 각 모듈 소유의 테이블이 있습니다.",
  draw: () => (
    <>
      {rect(13, 13, 422, 229, blue, 17)}
      {glyph(Package, 43, 39, 26, paper)}
      {text(150, 39, "하나의 배포 단위", 20, paper)}
      {rect(311, 23, 107, 32, paper, 9)}
      {text(365, 39, "oms.jar", 18, blue)}
      {rect(16, 66, 416, 173, paper, 14)}
      {stroke("M79 131 V102 H366 V119", violet, true)}
      {tip(366, 126, 90, violet)}
      {chip(224, 101, 158, "주문 생성 이벤트", violet)}
      {[blue, green, violet].map((c, i) => {
        const x = [79, 237, 366][i];
        return (
          <g key={c}>
            {rect(x - 53, 131, 106, 92, tint(c, 11), 10, c)}
            {text(x, 155, ["주문", "재고", "배송"][i] + " 모듈", 17, c)}
            {chip(x, 196, 92, ["주문 생성", "공개 API", "출고 준비"][i], c, true)}
            {arrow(x, 245, x, 270, c)}
            {db(x, 307, 121, ["주문", "재고", "배송"][i] + " 테이블", c)}
          </g>
        );
      })}
      {arrow(135, 196, 181, 196, green)}
      {label(158, 171, "호출", green)}
    </>
  ),
};

export const soa: Illustration = {
  height: 326,
  caption:
    "물류팀이 재고 조회 계약을 공개하면 판매팀은 그 형식에 맞춰 요청합니다. 물류팀의 내부 계산 방법을 알 필요는 없습니다.",
  description:
    "제공자인 물류 시스템이 상품 번호와 수량의 형식을 계약에 명시합니다. 소비자인 판매 시스템은 계약을 확인한 뒤 상품 번호를 보내고 재고 수량을 받습니다.",
  draw: () => (
    <>
      <path
        d="M114 15 H311 L335 39 V131 H114 Z"
        fill={tint(violet, 8)}
        stroke={violet}
        strokeWidth={1.7}
      />
      {stroke("M311 16 V39 H334", violet)}
      {glyph(FileText, 161, 41, 23, violet)}
      {text(237, 41, "서비스 계약", 19, violet)}
      {stroke("M131 62 H316", tint(violet, 38))}
      {label(224, 84, "요청 · 상품 번호")}
      {label(224, 110, "응답 · 가용 수량")}
      {[blue, green].map((c, i) => {
        const x = i ? 371 : 77;
        return (
          <g key={c}>
            {stroke(`M${x} 184 V78 H${i ? 347 : 101}`, c, true)}
            {tip(i ? 339 : 109, 78, i ? 180 : 0, c)}
            {chip(x, 148, 68, i ? "공개" : "확인", c)}
            {zone(x - 61, 186, 122, 121, c, false)}
            {glyph(i ? Warehouse : Store, x, 214, 29, c)}
            {text(x, 252, i ? "물류 시스템" : "판매 시스템", 18, c)}
            {label(x, 283, i ? "제공자" : "소비자", muted)}
          </g>
        );
      })}
      {label(224, 192, "상품 #42 재고 조회", blue)}
      {arrow(143, 217, 305, 217, blue)}
      {arrow(305, 264, 143, 264, green)}
      {text(224, 289, "재고 18개", 18, green)}
    </>
  ),
};

export const serverless: Illustration = {
  height: 333,
  caption:
    "이벤트가 도착할 때마다 알림 함수가 호출됩니다. 실행이 끝난 뒤에도 발송 기록은 관리형 DB에 남습니다.",
  description:
    "주문 큐에서 이벤트가 도착하면 클라우드가 알림 함수를 호출합니다. 아래 시간축은 두 이벤트에 따른 두 번의 실행과 그 사이 대기 시간을 보여 줍니다. 발송 이력은 함수 밖 DB에 저장합니다.",
  draw: () => (
    <>
      {zone(137, 15, 296, 208, blue)}
      {glyph(Cloud, 176, 45, 28, blue)}
      {text(300, 45, "클라우드가 운영", 18, blue)}
      {text(63, 79, "주문 큐", 19, gold)}
      {stroke("M15 102 H108 M15 152 H108", gold)}
      {[0, 1, 2].map((i) => (
        <g key={i}>{rect(18 + 31 * i, 111, 25, 32, tint(gold, 20 + 29 * i), 5, gold)}</g>
      ))}
      {arrow(111, 127, 150, 127, gold)}
      {label(65, 188, "이벤트 도착", gold)}
      {dot(209, 127, 53, tint(violet, 13), violet)}
      {glyph(Zap, 209, 108, 27, violet)}
      {text(209, 147, "알림 함수", 18, violet)}
      {label(209, 201, "FaaS", violet)}
      {arrow(266, 127, 306, 127, green)}
      {db(364, 127, 103, "발송 기록", green)}
      {label(364, 201, "관리형 DB", green)}
      {label(65, 260, "함수 실행", violet)}
      {stroke("M126 278 H166 V246 H218 V278 H303 V246 H355 V278 H414", violet, false, 3)}
      {[166, 303].map((x) => (
        <g key={x}>
          {dot(x, 278, 5, gold)}
          {label(x, 306, "도착", gold)}
        </g>
      ))}
      {note(261, 260, "호출 없음")}
    </>
  ),
};

export const microkernel: Illustration = {
  height: 338,
  caption:
    "주문 코어가 쇼핑몰에 맞는 플러그인을 선택합니다. 새 쇼핑몰은 같은 MallAdapter 계약을 구현해 연결합니다.",
  description:
    "주문 코어를 둘러싼 공통 연결 규격에 A몰과 B몰 플러그인이 꽂혀 있습니다. C몰 플러그인은 점선으로 표시한 빈자리에 추가할 수 있습니다.",
  draw: () => (
    <>
      {dot(224, 169, 108, tint(blue, 10), blue)}
      {dot(224, 169, 79, paper, tint(blue, 62))}
      {glyph(Cpu, 224, 126, 31, blue)}
      {text(224, 162, "주문 코어", 22, blue)}
      {label(224, 191, "쇼핑몰별로")}
      {label(224, 214, "플러그인 선택")}
      {[green, violet, gold].map((c, i) => (
        <g key={c}>
          <g transform={`rotate(${[0, 120, 240][i]} 224 169)`}>
            {rect(207, 43, 34, 38, tint(c, 24), 6, c, i === 2)}
            {stroke("M218 82 V90 M230 82 V90", c, false, 3)}
          </g>
          {chip(
            [224, 374, 74][i],
            i ? 251 : 28,
            120,
            ["A몰 플러그인", "B몰 플러그인", "C몰 추가"][i],
            c,
            i !== 2,
          )}
        </g>
      ))}
      {stroke("M143 245 L170 284 H278 L305 245", tint(blue, 52), true)}
      {text(224, 313, "공통 연결 규격 · MallAdapter", 18, blue)}
    </>
  ),
};
