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
} from "../drawing";

export const monolith: Illustration = {
  height: 290,
  caption:
    "주문과 재고를 한 번에 배포합니다. 같은 배포본을 여러 인스턴스에서 실행해도 각 인스턴스 안에서는 함수로 호출합니다.",
  description:
    "주문 처리와 재고 관리가 하나의 oms.jar에 담깁니다. 이 배포본을 두 인스턴스에서 실행하며, 각 인스턴스는 주문과 재고 기능을 모두 포함합니다.",
  draw: () => (
    <>
      {rect(23, 34, 165, 216, tint(blue, 26), 15)}
      {rect(16, 27, 165, 216, tint(blue, 8), 15, blue)}
      {text(98, 56, "단일 배포본", 20, blue)}
      {note(98, 83, "oms.jar", blue)}
      {rect(32, 106, 133, 121, paper, 10)}
      {label(98, 130, "주문 처리")}
      {arrow(98, 149, 98, 182, blue)}
      {label(98, 203, "재고 관리")}
      {stroke("M189 135 H223 M223 75 V199 M223 75 H253 M223 199 H253", blue)}
      {[75, 199].map((y, i) => (
        <g key={y}>
          {tip(257, y, 0, blue)}
          {zone(262, y - 51, 171, 102, green, false)}
          {text(347, y - 25, "인스턴스 " + (i + 1), 18, green)}
          {rect(274, y - 3, 147, 40, paper, 9)}
          {label(300, y + 17, "주문")}
          {arrow(325, y + 17, 369, y + 17, green)}
          {label(394, y + 17, "재고")}
        </g>
      ))}
      {note(348, 270, "프로세스 내 함수 호출")}
    </>
  ),
};

export const modularMonolith: Illustration = {
  height: 303,
  caption:
    "세 모듈을 함께 배포합니다. 주문은 재고 모듈의 공개 API를 호출하고, 배송 모듈은 주문 이벤트를 받아 자기 테이블을 갱신합니다.",
  description:
    "하나의 배포 경계 안에 주문, 재고, 배송 모듈이 있습니다. 주문은 재고에 함수를 호출하고 배송에는 이벤트를 보냅니다. 모듈마다 자기 테이블만 변경합니다.",
  draw: () => (
    <>
      {zone(13, 14, 422, 189, muted, false)}
      {text(224, 38, "하나의 배포 단위", 19, ink)}
      {stroke("M72 110 V75 H362 V100", violet, true)}
      {tip(362, 107, 90, violet)}
      {chip(218, 75, 164, "주문 생성 이벤트", violet)}
      {[blue, green, violet].map((c, i) => {
        const x = [80, 237, 366][i];
        return (
          <g key={c}>
            {rect(x - 56, 111, 112, 74, tint(c), 10, tint(c, 54))}
            {text(x, 132, ["주문", "재고", "배송"][i], 19, c)}
            {label(x, 161, ["주문 생성", "공개 API", "출고 준비"][i], c)}
            {arrow(x, 188, x, 223, c)}
            {db(x, 257, 116, ["주문", "재고", "배송"][i] + " 테이블", c)}
          </g>
        );
      })}
      {arrow(138, 161, 179, 161, green)}
      {label(158, 137, "호출", green)}
    </>
  ),
};

export const soa: Illustration = {
  height: 292,
  caption:
    "물류팀이 재고 조회 방법과 이용 조건을 공개합니다. 판매팀은 이 설명을 확인하고 상품의 가용 수량을 요청합니다.",
  description:
    "물류 시스템이 서비스 설명을 공개하고 판매 시스템이 이를 확인합니다. 두 시스템은 약속한 형식으로 재고 조회 요청과 가용 수량 응답을 주고받습니다.",
  draw: () => (
    <>
      <path
        d="M141 17 H286 L307 38 V117 H141 Z"
        fill={tint(violet, 8)}
        stroke={violet}
        strokeWidth={1.5}
      />
      {stroke("M286 18 V38 H306", violet, false, 1.5)}
      {text(224, 44, "서비스 설명", 19, violet)}
      {label(224, 72, "접근 방법 · 이용 조건")}
      {note(224, 96, "요청과 응답 형식", ink)}
      {[blue, green].map((c, i) => {
        const x = i ? 368 : 80;
        return (
          <g key={c}>
            {stroke(`M${x} 176 V69 H${i ? 318 : 130}`, c, true)}
            {tip(i ? 310 : 138, 69, i ? 180 : 0, c)}
            {chip(x, 124, 66, i ? "공개" : "확인", c)}
            {rect(x - 65, 178, 130, 80, tint(c, 10), 12, tint(c, 58))}
            {text(x, 203, i ? "물류 시스템" : "판매 시스템", 19, c)}
            {note(x, 232, i ? "서비스 제공자" : "서비스 소비자", ink)}
          </g>
        );
      })}
      {arrow(149, 192, 299, 192, blue)}
      {label(224, 170, "재고 조회", blue)}
      {arrow(299, 244, 149, 244, green)}
      {label(224, 267, "가용 수량", green)}
    </>
  ),
};

export const serverless: Illustration = {
  height: 286,
  caption:
    "큐에 주문 이벤트가 도착하면 알림 함수가 실행됩니다. 다음 호출에서도 필요한 발송 이력은 관리형 DB에 남깁니다.",
  description:
    "주문 큐가 알림 함수를 실행합니다. 함수가 관리형 DB에서 상태를 읽고 발송 기록을 저장합니다. 함수 실행 환경과 DB 운영은 제공자가 맡습니다.",
  draw: () => (
    <>
      {zone(133, 18, 301, 247, blue)}
      {text(284, 49, "클라우드 제공자가 운영", 18, blue)}
      {label(65, 78, "트리거", gold)}
      {rect(15, 106, 98, 80, tint(gold, 10), 10, tint(gold, 60))}
      {text(64, 130, "주문 큐", 19, gold)}
      {[0, 1, 2].map((i) => (
        <g key={i}>{rect(30 + 24 * i, 151, 19, 21, tint(gold, 25 + i * 24), 4, gold)}</g>
      ))}
      {arrow(115, 146, 150, 146, gold)}
      {dot(208, 146, 55, tint(violet, 12), violet)}
      {text(208, 134, "알림 함수", 18, violet)}
      {note(208, 159, "FaaS", violet)}
      {arrow(267, 146, 310, 146, green)}
      {db(365, 146, 101, "발송 기록", green)}
      {label(208, 232, "호출마다 실행", violet)}
      {label(365, 232, "관리형 DB", green)}
    </>
  ),
};

export const microkernel: Illustration = {
  height: 305,
  caption:
    "쇼핑몰별 주문 형식은 플러그인이 변환합니다. 새 쇼핑몰도 같은 계약을 구현하면 주문 코어에 연결할 수 있습니다.",
  description:
    "공통 계약인 MallAdapter가 주문 코어를 감쌉니다. A몰, B몰, C몰 플러그인이 이 계약에 연결되고 코어가 레지스트리에서 필요한 플러그인을 고릅니다.",
  draw: () => (
    <>
      {dot(224, 166, 112, tint(blue, 8), blue)}
      {dot(224, 166, 77, paper, tint(blue, 63))}
      {text(224, 137, "주문 코어", 21, blue)}
      {label(224, 166, "플러그인 선택")}
      {note(224, 193, "레지스트리")}
      {label(224, 258, "MallAdapter", blue)}
      {stroke("M306 89 L341 64", blue, true)}
      {label(380, 59, "공통 계약", blue)}
      {[green, violet, gold].map((c, i) => (
        <g key={c}>
          <g transform={`rotate(${[0, 117, 243][i]} 224 166)`}>
            {rect(209, 39, 30, 39, tint(c, 18), 6, c)}
            {stroke("M219 79 V86 M229 79 V86", c, false, 2.5)}
          </g>
          {chip(
            [224, 378, 70][i],
            i ? 244 : 28,
            109,
            ["A몰", "B몰", "C몰"][i] + " 플러그인",
            c,
            true,
          )}
        </g>
      ))}
    </>
  ),
};
