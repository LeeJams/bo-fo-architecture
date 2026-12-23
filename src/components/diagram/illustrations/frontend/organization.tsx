import {
  ChartColumn,
  ClipboardList,
  FolderGit2,
  Package,
  PackageOpen,
  Settings,
  Share2,
  Store,
  Truck,
  X,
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
  red,
  tint,
  text,
  note,
  rect,
  zone,
  dot,
  stroke,
  arrow,
  label,
  chip,
  screen,
  glyph,
} from "../drawing";

export const featureSliced: Illustration = {
  height: 363,
  caption:
    "주문 취소 기능은 아래 레이어의 주문 모델을 가져옵니다. 같은 레이어에 있는 배송지 변경 슬라이스로 직접 건너가지는 않습니다.",
  description:
    "행은 app부터 shared까지 여섯 레이어이고 열은 주문과 배송 업무입니다. 주문 취소에서 주문 모델로 내려가는 화살표와 옆 슬라이스로 직접 접근할 수 없음을 나타내는 금지 표시가 있습니다.",
  draw: () => (
    <>
      {label(56, 27, "레이어", muted)}
      {text(154, 27, "주문", 18, blue)}
      {text(315, 27, "배송", 18, green)}
      {label(411, 27, "import", violet)}
      {arrow(411, 58, 411, 298, violet)}
      {["app", "pages", "widgets", "features", "entities", "shared"].map((s, i) => {
        const y = [67, 111, 155, 203, 264, 307][i];
        return (
          <g key={s}>
            {label(54, y, s, i === 3 ? blue : ink)}
            {i === 0 || i === 5 ? (
              chip(235, y, 281, i ? "공통 UI · 도구" : "라우팅 · 전역 설정", muted)
            ) : (
              <>
                {chip(
                  154,
                  y,
                  120,
                  ["주문 상세", "주문 요약", "주문 취소", "주문 모델"][i - 1],
                  blue,
                  i === 3,
                )}
                {chip(
                  315,
                  y,
                  120,
                  ["배송 현황", "배송 지도", "배송지 변경", "배송 모델"][i - 1],
                  green,
                )}
              </>
            )}
          </g>
        );
      })}
      {arrow(154, 220, 154, 246, blue)}
      {stroke("M215 203 H253", red, true)}
      {dot(235, 203, 12, paper, red)}
      {glyph(X, 235, 203, 16, red)}
      {label(228, 343, "다른 슬라이스는 아래 레이어에서만 가져옵니다", violet)}
    </>
  ),
};

export const serviceDi: Illustration = {
  height: 352,
  caption:
    "주문 목록은 OrderReader의 조회 기능만 사용합니다. 앱을 시작할 때 운영용 HTTP 구현이나 테스트 대역을 골라 주입합니다.",
  description:
    "HTTP 구현과 테스트 대역은 같은 OrderReader 계약을 따릅니다. 실행 환경에 따라 둘 중 하나를 주문 목록에 주입합니다. 목록 코드는 그대로 유지됩니다.",
  draw: () => (
    <>
      {zone(15, 14, 418, 114, violet, false)}
      {text(224, 39, "같은 조회 계약 · OrderReader", 19, violet)}
      {[green, gold].map((c, i) => {
        const x = i ? 324 : 124;
        return (
          <g key={c}>
            {rect(x - 93, 60, 186, 55, tint(c, 10), 8, tint(c, 62))}
            {label(x, 75, i ? "테스트 환경" : "운영 환경", c)}
            {text(x, 99, i ? "테스트 대역" : "HTTP 구현", 18, ink)}
            {arrow(x, 131, x, 165, c)}
          </g>
        );
      })}
      {rect(51, 170, 346, 44, blue, 10)}
      {text(224, 192, "앱 시작 시 둘 중 하나 선택", 18, paper)}
      {arrow(224, 218, 224, 251, blue)}
      {label(258, 234, "주입", blue)}
      {screen(46, 255, 356, 83, blue)}
      {text(119, 302, "주문 목록", 18, blue)}
      {note(283, 302, "OrderReader로 조회", ink)}
    </>
  ),
};

export const monorepo: Illustration = {
  height: 332,
  caption:
    "화살표는 각 앱이 가져다 쓰는 패키지를 가리킵니다. 공통 UI는 두 앱이 사용하고, 정산 패키지는 관리자 앱만 사용합니다.",
  description:
    "하나의 저장소 폴더 안에 apps와 packages가 있습니다. 판매자 앱과 관리자 앱은 공통 UI를 함께 사용하고 관리자 앱만 정산 패키지에 의존합니다.",
  draw: () => (
    <>
      <path
        d="M15 31 Q15 14 31 14 H139 L171 44 H416 Q433 44 433 61 V299 Q433 317 416 317 H32 Q15 317 15 300Z"
        fill={tint(blue, 5)}
        stroke={blue}
        strokeWidth={1.7}
      />
      {glyph(FolderGit2, 50, 44, 28, blue)}
      {text(103, 44, "repo /", 19, blue)}
      {text(292, 72, "하나의 코드 저장소", 18, blue)}
      {stroke("M32 79 V259 M32 138 H44 M32 259 H44", blue)}
      {text(52, 138, "apps", 16, blue, 680, "start")}
      {text(52, 259, "packages", 16, blue, 680, "start")}
      {[204, 352].map((x, i) => (
        <g key={x}>
          {rect(x - 65, 100, 130, 79, paper, 9, tint(green, 63))}
          {glyph(i ? Settings : Store, x, 123, 25, green)}
          {label(x, 155, i ? "관리자 앱" : "판매자 앱", green)}
          {arrow(x, 183, x, 230, i ? muted : violet)}
          {rect(x - 65, 235, 130, 55, i ? tint(muted, 12) : violet, 9)}
          {glyph(Package, x - 44, 262, 20, i ? ink : paper)}
          {label(x + 14, 262, i ? "정산" : "공통 UI", i ? ink : paper)}
        </g>
      ))}
      {arrow(316, 182, 248, 231, violet)}
    </>
  ),
};

export const microFrontends: Illustration = {
  height: 339,
  caption:
    "각 팀은 자기 앱만 새 버전으로 배포할 수 있습니다. 판매자 센터 셸은 서로 다른 버전의 세 앱을 한 화면에 조립합니다.",
  description:
    "주문 팀의 목록 앱, 배송 팀의 추적 앱, 정산 팀의 요약 앱이 각각 독립적으로 배포됩니다. 아래 브라우저에는 각 팀과 같은 색의 영역 세 개가 하나의 화면으로 보입니다.",
  draw: () => (
    <>
      {screen(14, 142, 420, 180, muted)}
      {rect(138, 144, 172, 20, paper, 7)}
      {label(224, 154, "판매자 센터 셸")}
      {[blue, green, violet].map((c, i) => {
        const x = 90 + i * 134;
        return (
          <g key={i}>
            {chip(x, 34, 122, ["주문 팀", "배송 팀", "정산 팀"][i], c, true)}
            {label(x, 78, ["배포 v2.1", "배포 v1.4", "배포 v3.0"][i], c)}
            {arrow(x, 99, x, 137, c)}
            {rect(x - 62, 183, 124, 124, tint(c, 8), 10, tint(c, 63))}
            {glyph(i === 0 ? ClipboardList : i === 1 ? Truck : ChartColumn, x, 207, 24, c)}
            {label(x, 236, ["주문 목록", "배송 추적", "정산 요약"][i], c)}
          </g>
        );
      })}
      {note(90, 263, "#1042 결제", ink)}
      {note(90, 288, "#1043 배송", ink)}
      {stroke("M181 263 H267", green)}
      {[181, 224, 267].map((x, i) => (
        <g key={x}>{dot(x, 263, 5, i === 2 ? paper : green, green)}</g>
      ))}
      {label(224, 288, "배송 중", green)}
      {[16, 28, 22, 40, 34].map((h, i) => (
        <g key={i}>{rect(311 + i * 20, 295 - h, 14, h, tint(violet, 87), 3)}</g>
      ))}
    </>
  ),
};

export const moduleFederation: Illustration = {
  height: 340,
  caption:
    "독립적으로 빌드한 배송 모듈을 앱이 실행되는 동안 불러옵니다. React를 함께 쓸 수 있는지는 공유 설정과 버전 조건에 따라 달라집니다.",
  description:
    "호스트가 remoteEntry.js로 원격 앱의 모듈 정보를 얻고 배송 모듈을 로드합니다. 양쪽이 공통으로 사용할 라이브러리는 공유 스코프에서 확인합니다.",
  draw: () => (
    <>
      {text(224, 31, "별도 빌드 · 실행 중 모듈 로드", 19)}
      {screen(14, 65, 123, 138, blue)}
      {label(75, 115, "호스트", blue)}
      {chip(75, 161, 94, "앱 셸", blue)}
      {zone(311, 65, 123, 138, green)}
      {label(372, 90, "원격 앱", green)}
      {glyph(PackageOpen, 372, 124, 26, green)}
      {chip(372, 171, 103, "배송 모듈", green, true)}
      {label(224, 83, "remoteEntry.js", blue)}
      {arrow(142, 106, 306, 106, blue)}
      {note(224, 128, "진입점 요청", blue)}
      {arrow(306, 161, 142, 161, green)}
      {label(224, 186, "배송 모듈 로드", green)}
      {[75, 372].map((x) => (
        <g key={x}>{arrow(x, 210, x, 240, violet, true)}</g>
      ))}
      {rect(22, 245, 404, 77, tint(violet, 10), 11, tint(violet, 52))}
      {glyph(Share2, 148, 269, 20, violet)}
      {text(236, 269, "공유 스코프", 18, violet)}
      {note(224, 301, "React 버전과 공유 설정 확인", ink)}
    </>
  ),
};
