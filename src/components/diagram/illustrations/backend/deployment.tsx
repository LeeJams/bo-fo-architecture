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
  tip,
  arrow,
  db,
} from "../drawing";

export const monolith: Illustration = {
  height: 330,
  caption: "주문과 재고는 한 번에 배포합니다. 같은 배포본을 여러 인스턴스에서 실행할 수 있습니다.",
  description:
    "주문과 재고 기능이 든 하나의 앱 배포본이 두 실행 환경에 복제됩니다. 각 인스턴스 안에서 두 기능은 함수로 연결됩니다.",
  draw: () => (
    <>
      {rect(28, 38, 231, 249, tint(blue, 23), 17)}
      {rect(20, 30, 231, 249, tint(blue, 8), 17, blue)}
      {text(136, 67, "단일 배포본", 23, blue)}
      {note(136, 97, "oms.jar", blue, 18)}
      {rect(42, 123, 188, 132, paper, 11)}
      {text(136, 153, "주문 처리", 20)}
      {arrow(136, 172, 136, 202, blue)}
      {text(136, 228, "재고 관리", 20)}
      {stroke("M260 158 H306 M306 90 V230", blue)}
      {arrow(306, 90, 359, 90, blue)}
      {arrow(306, 230, 359, 230, blue)}
      {[90, 230].map((y, i) => (
        <g key={y}>
          {zone(365, y - 57, 213, 114, green, false)}
          {text(471, y - 29, "인스턴스 " + (i + 1), 19, green)}
          {rect(380, y - 4, 183, 44, paper, 9)}
          {text(413, y + 17, "주문", 18)}
          {arrow(440, y + 17, 496, y + 17, green)}
          {text(529, y + 17, "재고", 18)}
        </g>
      ))}
      {note(301, 303, "인스턴스 내부에서는 함수 호출", muted, 17)}
    </>
  ),
};

export const modularMonolith: Illustration = {
  height: 348,
  caption: "세 모듈을 함께 배포해도 각 모듈은 자신의 테이블만 변경합니다.",
  description:
    "한 배포본 안에서 주문과 재고는 공개 계약으로 통신하고 배송은 주문 이벤트를 받습니다. 모듈마다 소유하는 데이터가 구분됩니다.",
  draw: () => (
    <>
      {zone(22, 22, 556, 209, blue, false)}
      {text(300, 47, "하나의 배포 단위", 20, blue)}
      {rect(45, 70, 510, 39, paper, 9, tint(blue, 55))}
      {text(300, 89, "프로세스 내부 통신  ·  공개 API와 이벤트", 17, blue)}
      {[blue, green, violet].map((c, i) => {
        const x = 125 + i * 175;
        return (
          <g key={c}>
            {arrow(x, 111, x, 141, c, i === 2)}
            {node(
              x,
              179,
              143,
              ["주문", "재고", "배송"][i],
              c,
              ["주문 생성", "수량 확인", "출고 준비"][i],
            )}
            {arrow(x, 216, x, 257, c)}
            {db(x, 292, 143, ["주문 테이블", "재고 테이블", "배송 테이블"][i], c)}
          </g>
        );
      })}
    </>
  ),
};

export const soa: Illustration = {
  height: 340,
  caption: "판매팀은 물류팀이 공개한 이용 조건과 요청 형식을 보고 재고 조회 서비스를 사용합니다.",
  description:
    "제공자는 서비스 설명을 공개합니다. 소비자는 이 설명을 확인해 재고를 요청하고 물류팀으로부터 가용 수량을 받습니다.",
  draw: () => (
    <>
      <path
        d="M194 23 H380 L405 48 V139 H194 Z M380 23 V48 H405"
        fill={tint(violet, 9)}
        stroke={violet}
        strokeWidth={1.7}
      />
      {text(299, 59, "서비스 설명", 21, violet)}
      {note(299, 89, "접근 방법 · 이용 조건", ink)}
      {note(299, 115, "요청과 응답 형식", ink)}
      {stroke("M490 197 V88 H412", green, true)}
      {tip(409, 88, 180, green)}
      {text(531, 142, "공개", 18, green)}
      {stroke("M112 197 V88 H187", blue, true)}
      {tip(190, 88, 0, blue)}
      {text(72, 142, "확인", 18, blue)}
      {node(112, 240, 176, "판매 시스템", blue, "서비스 소비자")}
      {node(490, 240, 176, "물류 시스템", green, "서비스 제공자")}
      {arrow(205, 219, 396, 219, blue)}
      {text(300, 194, "재고 조회", 19, blue)}
      {arrow(396, 265, 205, 265, green)}
      {text(300, 291, "가용 수량", 19, green)}
    </>
  ),
};

export const serverless: Illustration = {
  height: 332,
  caption:
    "주문 이벤트가 도착할 때 알림 함수를 실행합니다. 다음 호출에도 필요한 발송 기록은 외부에 남깁니다.",
  description:
    "주문 큐에서 이벤트가 들어오면 제공자가 관리하는 실행 환경에서 함수가 호출됩니다. 함수는 관리형 DB에 발송 기록을 씁니다.",
  draw: () => (
    <>
      {zone(166, 23, 412, 284, blue)}
      {text(372, 54, "제공자가 운영하는 환경", 20, blue)}
      {node(86, 160, 126, "주문 큐", gold, "이벤트 발생")}
      {arrow(152, 160, 214, 160, gold)}
      {dot(280, 160, 61, tint(violet), violet)}
      {text(280, 148, "알림 함수", 20, violet)}
      {note(280, 177, "FaaS", violet, 18)}
      {arrow(344, 160, 413, 160, green)}
      {db(488, 160, 138, "발송 기록", green)}
      {note(280, 247, "호출마다 실행", ink, 17)}
      {note(488, 247, "관리형 DB", ink, 17)}
      {stroke("M206 267 H354", violet, true)}
      {stroke("M422 267 H554", green)}
    </>
  ),
};

export const microkernel: Illustration = {
  height: 354,
  caption: "주문 변환 규칙이 다른 쇼핑몰은 공통 계약을 구현한 플러그인으로 연결합니다.",
  description:
    "중앙 코어가 레지스트리에서 쇼핑몰별 플러그인을 선택합니다. A몰, B몰, C몰 플러그인은 모두 MallAdapter 계약을 구현합니다.",
  draw: () => (
    <>
      {dot(300, 195, 129, tint(blue, 8), blue)}
      {dot(300, 195, 85, paper, tint(blue, 65))}
      {text(300, 174, "주문 코어", 23, blue)}
      {note(300, 202, "플러그인 선택", ink)}
      {note(300, 226, "레지스트리")}
      {[0, 120, 240].map((a, i) => {
        const c = [green, violet, gold][i],
          x = [300, 503, 97][i],
          y = [42, 270, 270][i];
        return (
          <g key={a}>
            <g transform={`rotate(${a} 300 195)`}>
              {rect(281, 56, 38, 43, tint(c, 18), 7, c)}
              {stroke("M294 98 V106 M306 98 V106", c, false, 3)}
            </g>
            {node(x, y, 148, ["A몰", "B몰", "C몰"][i] + " 플러그인", c)}
          </g>
        );
      })}
      {text(300, 296, "MallAdapter", 17, blue)}
      {note(493, 69, "공통 계약", blue, 18)}
      {stroke("M449 77 L388 100", blue, true)}
    </>
  ),
};
