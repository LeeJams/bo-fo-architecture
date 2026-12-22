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
  browser,
} from "../drawing";

export const featureSliced: Illustration = {
  height: 371,
  caption:
    "가로줄은 책임에 따른 레이어입니다. 각 레이어 안에서 업무별로 코드를 나누고 필요한 하위 레이어를 가져옵니다.",
  description:
    "app 아래 pages, widgets, features, entities가 있습니다. 이 네 레이어에서 주문과 배송 슬라이스를 나눕니다. 아래에는 공통 shared가 있습니다. import는 아래를 향합니다.",
  draw: () => (
    <>
      {["app", "pages", "widgets", "features", "entities", "shared"].map((s, i) => {
        const c = [blue, violet, violet, green, green, muted][i];
        const y = 22 + i * 56;
        return (
          <g key={s}>
            {text(81, y + 22, s, 19, c)}
            {i === 0 || i === 5 ? (
              <>
                {rect(143, y, 363, 44, tint(c), 8, tint(c, 54))}
                {text(325, y + 22, i ? "공통 UI · 도구" : "라우팅 · 전역 설정", 18, c)}
              </>
            ) : (
              ["주문", "배송"].map((f, j) => (
                <g key={f}>
                  {rect(143 + j * 186, y, 177, 44, tint(c), 8, tint(c, 54))}
                  {text(
                    231 + j * 186,
                    y + 22,
                    [
                      ["주문 상세", "배송 현황"],
                      ["주문 요약", "배송 지도"],
                      ["주문 취소", "배송지 변경"],
                      ["주문", "배송"],
                    ][i - 1][j],
                    18,
                    c,
                  )}
                </g>
              ))
            )}
          </g>
        );
      })}
      {arrow(551, 76, 551, 322, blue)}
      {text(551, 47, "import", 17, blue)}
    </>
  ),
};

export const serviceDi: Illustration = {
  height: 337,
  caption:
    "구성 지점이 실행 환경에 맞는 구현을 골라 주입합니다. 주문 화면은 조회 계약만 알면 됩니다.",
  description:
    "구성 지점이 운영용 HTTP 서비스와 테스트 대역 중 하나를 선택합니다. 화면과 두 구현 모두 주문 조회 계약에 의존합니다.",
  draw: () => (
    <>
      {node(300, 55, 202, "구성 지점", blue, "구현 선택")}
      {stroke("M195 55 H105 V114", blue)}
      {tip(105, 119, 90, blue)}
      {text(149, 91, "주입", 17, blue)}
      {node(105, 158, 163, "주문 화면", blue)}
      {node(302, 158, 147, "조회 계약", violet, "OrderReader")}
      {node(503, 130, 151, "HTTP 구현", green, "운영")}
      {node(503, 242, 151, "테스트 대역", gold, "테스트")}
      {arrow(189, 158, 225, 158, violet, true)}
      {arrow(424, 130, 379, 145, violet, true)}
      {arrow(425, 231, 379, 180, violet, true)}
      {stroke("M71 244 H126", violet, true)}
      {tip(132, 244, 0, violet)}
      {text(222, 244, "코드 의존 방향", 18, violet)}
      {note(300, 302, "실행할 때는 선택한 구현으로 조회합니다.", ink, 17)}
    </>
  ),
};

export const monorepo: Illustration = {
  height: 351,
  caption:
    "하나의 저장소에 독립 앱과 공통 패키지가 있습니다. 의존 관계를 따라 변경의 영향을 받는 앱을 찾습니다.",
  description:
    "한 워크스페이스에 판매자와 관리자 앱, 공통 UI와 API 패키지가 있습니다. 두 앱은 서로를 가져오지 않고 공통 패키지를 사용합니다.",
  draw: () => (
    <>
      <path
        d="M25 56 Q25 39 42 39 H137 L161 63 H558 Q575 63 575 80 V306 Q575 321 558 321 H42 Q25 321 25 305 Z"
        fill={tint(blue, 5)}
        stroke={blue}
        strokeWidth={1.7}
      />
      {text(89, 69, "repo /", 18, blue)}
      {text(342, 34, "하나의 워크스페이스", 19, blue)}
      {stroke("M52 105 V254 M52 128 H73 M52 254 H73", blue)}
      {text(114, 128, "apps", 18, blue)}
      {text(135, 254, "packages", 18, blue)}
      {node(282, 128, 156, "판매자 앱", green)}
      {node(471, 128, 156, "관리자 앱", green)}
      {node(282, 254, 156, "공통 UI", violet)}
      {node(471, 254, 156, "API 도구", violet)}
      {stroke("M282 153 V190 H471 V153", green)}
      {arrow(282, 190, 282, 229, green)}
      {arrow(471, 190, 471, 229, green)}
      {note(176, 190, "패키지 의존", green, 17)}
    </>
  ),
};

export const microFrontends: Illustration = {
  height: 344,
  caption:
    "각 팀이 자신의 화면을 따로 배포합니다. 이 예에서는 셸이 실행 중에 세 영역을 한 페이지로 합칩니다.",
  description:
    "주문, 배송, 정산 팀에서 각자 배포한 앱이 공통 셸 안에 들어옵니다. 주문 표와 배송 추적, 정산 요약을 함께 보여 줍니다.",
  draw: () => (
    <>
      {browser(22, 115, 556, 207)}
      {text(300, 154, "판매자 센터  ·  공통 셸", 18, muted)}
      {[blue, green, violet].map((c, i) => {
        const x = 123 + i * 177;
        return (
          <g key={i}>
            {node(x, 45, 149, ["주문 팀", "배송 팀", "정산 팀"][i], c)}
            {arrow(x, 72, x, 112, c)}
            {rect(x - 81, 179, 162, 125, tint(c, 9), 10, c)}
            {text(x, 204, ["주문 목록", "배송 추적", "정산 요약"][i], 20, c)}
            {i === 0 ? (
              <>
                {note(x, 242, "#1042  결제", c, 17)}
                {note(x, 270, "#1043  배송", c, 17)}
              </>
            ) : i === 1 ? (
              <>
                {stroke("M249 245 H351", green)}
                {[249, 300, 351].map((n, j) => (
                  <g key={j}>{dot(n, 245, 7, j === 2 ? paper : green, green)}</g>
                ))}
                {note(x, 277, "이동 중", green)}
              </>
            ) : (
              <>
                {[18, 32, 23, 49, 42].map((h, j) => (
                  <g key={j}>{rect(x - 54 + j * 23, 282 - h, 17, h, tint(c, 74), 3)}</g>
                ))}
              </>
            )}
          </g>
        );
      })}
    </>
  ),
};

export const moduleFederation: Illustration = {
  height: 345,
  caption:
    "셸은 실행할 때 원격 진입점을 통해 모듈을 불러옵니다. 공통 라이브러리 공유 여부는 설정과 버전 조건에 달려 있습니다.",
  description:
    "호스트가 remoteEntry.js를 통해 배송 모듈을 요청해 받습니다. 호스트와 원격 컨테이너는 공유 스코프에서 호환되는 React를 찾습니다.",
  draw: () => (
    <>
      {zone(22, 24, 171, 179, blue, false)}
      {text(107, 58, "호스트", 22, blue)}
      {note(107, 85, "Host", blue)}
      {node(107, 148, 131, "앱 셸", blue)}
      {zone(407, 24, 171, 179, green, false)}
      {text(492, 58, "원격 앱", 22, green)}
      {note(492, 85, "Remote", green)}
      {node(492, 148, 131, "배송 모듈", green)}
      {arrow(196, 96, 404, 96, blue)}
      {text(300, 68, "remoteEntry.js", 18, blue)}
      {arrow(404, 150, 196, 150, green)}
      {text(300, 178, "모듈 로드", 18, green)}
      {arrow(107, 208, 107, 247, violet, true)}
      {arrow(492, 208, 492, 247, violet, true)}
      {rect(39, 250, 522, 73, tint(violet), 12, violet)}
      {text(300, 272, "공유 스코프  ·  Shared Scope", 19, violet)}
      {note(300, 300, "React 버전과 공유 설정 확인", ink)}
    </>
  ),
};
