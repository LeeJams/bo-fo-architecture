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
  label,
  chip,
  screen,
} from "../drawing";

export const featureSliced: Illustration = {
  height: 325,
  caption:
    "주문 취소 기능은 아래 레이어의 주문 모델을 가져옵니다. 같은 레이어의 배송지 변경 기능은 직접 참조하지 않습니다.",
  description:
    "왼쪽은 책임별 레이어입니다. 주문과 배송 업무는 가운데 네 레이어에 각자 슬라이스를 가지며 app과 shared는 업무별로 나뉘지 않습니다. import는 아래를 향합니다.",
  draw: () => (
    <>
      {label(60, 27, "레이어", muted)}
      {label(170, 27, "주문", blue)}
      {label(295, 27, "배송", green)}
      {label(402, 27, "import", violet)}
      {arrow(402, 58, 402, 296, violet)}
      {["app", "pages", "widgets", "features", "entities", "shared"].map((s, i) => {
        const y = 69 + i * 44;
        return (
          <g key={s}>
            {label(59, y, s, i === 3 ? blue : ink)}
            {i === 0 || i === 5 ? (
              chip(232, y, 245, i ? "공통 UI · 도구" : "라우팅 · 전역 설정", muted)
            ) : (
              <>
                {chip(
                  170,
                  y,
                  119,
                  ["주문 상세", "주문 요약", "주문 취소", "주문 모델"][i - 1],
                  blue,
                  i === 3,
                )}
                {chip(
                  295,
                  y,
                  119,
                  ["배송 현황", "배송 지도", "배송지 변경", "배송 모델"][i - 1],
                  green,
                )}
              </>
            )}
          </g>
        );
      })}
      {tip(170, 228, 90, blue)}
    </>
  ),
};

export const serviceDi: Illustration = {
  height: 297,
  caption:
    "주문 목록은 조회 계약에만 의존합니다. 앱을 구성할 때 운영용 HTTP 서비스나 테스트 대역을 선택해 주입합니다.",
  description:
    "구성 지점에서 두 구현 중 하나를 선택해 주문 목록에 전달합니다. 주문 목록과 두 구현 모두 같은 OrderReader 계약에 의존합니다.",
  draw: () => (
    <>
      {chip(224, 36, 220, "구성 지점에서 하나 선택", blue, true)}
      {stroke("M111 36 H84 V96", blue)}
      {tip(84, 101, 90, blue)}
      {label(53, 70, "주입", blue)}
      {screen(15, 105, 133, 104, blue)}
      {label(81, 147, "주문 목록", blue)}
      {label(81, 181, "#1042")}
      {rect(180, 117, 123, 74, tint(violet, 10), 11, violet)}
      {label(241, 141, "조회 계약", violet)}
      {note(241, 169, "OrderReader", ink)}
      {arrow(152, 154, 176, 154, violet, true)}
      {[green, gold].map((c, i) => (
        <g key={c}>
          {label(383, 86 + i * 111, i ? "테스트" : "운영", c)}
          {chip(383, 118 + i * 111, 103, i ? "테스트 대역" : "HTTP 구현", c)}
          {arrow(335, 136 + i * 75, 307, 145 + i * 36, violet, true)}
        </g>
      ))}
      {arrow(52, 263, 98, 263, violet, true)}
      {note(218, 263, "코드가 의존하는 방향", violet)}
    </>
  ),
};

export const monorepo: Illustration = {
  height: 303,
  caption:
    "공통 UI를 수정하면 두 앱이 영향을 받습니다. 이 예에서 정산 패키지를 수정하면 관리자 앱만 다시 검증하면 됩니다.",
  description:
    "하나의 저장소에 앱 두 개와 패키지 두 개가 있습니다. 판매자 앱은 UI를, 관리자 앱은 UI와 정산 패키지를 사용합니다.",
  draw: () => (
    <>
      <path
        d="M18 35Q18 22 31 22H131L154 44H415Q430 44 430 59V268Q430 282 415 282H33Q18 282 18 267Z"
        fill={tint(blue, 5)}
        stroke={blue}
        strokeWidth={1.6}
      />
      {label(81, 48, "repo /", blue)}
      {note(294, 68, "한 저장소 안의 의존 관계")}
      {stroke("M32 82 V230 M32 113 H46 M32 230 H46", blue)}
      {text(54, 113, "apps", 16, blue, 680, "start")}
      {text(54, 230, "packages", 16, blue, 680, "start")}
      {chip(203, 113, 130, "판매자 앱", green)}
      {chip(352, 113, 130, "관리자 앱", green)}
      {arrow(203, 133, 203, 208, green)}
      {arrow(352, 133, 352, 208, green)}
      {arrow(318, 133, 231, 208, green)}
      {chip(203, 230, 130, "공통 UI", violet, true)}
      {chip(352, 230, 130, "정산", violet)}
    </>
  ),
};

export const microFrontends: Illustration = {
  height: 297,
  caption:
    "주문·배송·정산 팀이 서로 다른 버전을 배포합니다. 셸이 실행 중에 각 팀의 화면을 한 페이지에 조립합니다.",
  description:
    "주문 팀의 목록, 배송 팀의 추적 화면, 정산 팀의 막대그래프가 판매자 센터 셸에 들어갑니다. 세 앱은 각자 배포할 수 있습니다.",
  draw: () => (
    <>
      {screen(14, 120, 420, 159, muted)}
      {rect(151, 121, 146, 21, paper, 7)}
      {label(224, 132, "판매자 센터 셸")}
      {[blue, green, violet].map((c, i) => {
        const x = 90 + i * 134;
        return (
          <g key={i}>
            {chip(x, 35, 123, ["주문 팀", "배송 팀", "정산 팀"][i], c, true)}
            {note(x, 69, ["v2.1", "v1.4", "v3.0"][i], c)}
            {arrow(x, 86, x, 116, c)}
            {rect(x - 62, 170, 124, 95, tint(c, 9), 9, tint(c, 50))}
            {label(x, 190, ["주문 목록", "배송 추적", "정산 요약"][i], c)}
          </g>
        );
      })}
      {note(90, 219, "#1042 결제", ink)}
      {note(90, 244, "#1043 배송", ink)}
      {stroke("M181 219 H267", green)}
      {[181, 224, 267].map((x, j) => (
        <g key={j}>{dot(x, 219, 6, j === 2 ? paper : green, green)}</g>
      ))}
      {label(224, 244, "배송 중", green)}
      {[17, 31, 22, 41, 34].map((h, j) => (
        <g key={j}>{rect(311 + j * 20, 251 - h, 14, h, tint(violet, 87), 3)}</g>
      ))}
    </>
  ),
};

export const moduleFederation: Illustration = {
  height: 308,
  caption:
    "셸이 원격 진입점을 통해 배송 모듈을 불러옵니다. 두 빌드가 라이브러리를 공유할 수 있는지는 설정과 버전 조건에 달려 있습니다.",
  description:
    "호스트가 실행 중 remoteEntry.js를 불러와 원격 앱의 배송 모듈을 얻습니다. 두 컨테이너가 공유 스코프에 등록된 React의 버전을 확인합니다.",
  draw: () => (
    <>
      {label(224, 27, "독립 빌드  ·  실행 중 연결")}
      {screen(14, 59, 120, 118, blue)}
      {label(74, 108, "호스트", blue)}
      {chip(74, 145, 92, "앱 셸", blue)}
      {zone(313, 59, 120, 118, green)}
      {label(373, 91, "원격 앱", green)}
      {chip(373, 138, 101, "배송 모듈", green, true)}
      {note(224, 76, "remoteEntry.js", blue)}
      {arrow(139, 98, 308, 98, blue)}
      {arrow(309, 138, 140, 138, green)}
      {label(224, 162, "모듈 로드", green)}
      {[74, 373].map((x) => (
        <g key={x}>{arrow(x, 186, x, 222, violet, true)}</g>
      ))}
      {rect(24, 227, 400, 62, tint(violet, 10), 11, tint(violet, 52))}
      {label(224, 245, "공유 스코프", violet)}
      {note(224, 271, "React 버전 · 공유 설정 확인", ink)}
    </>
  ),
};
