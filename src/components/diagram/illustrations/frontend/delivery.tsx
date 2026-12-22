import {
  type Illustration,
  muted,
  blue,
  violet,
  green,
  tint,
  text,
  note,
  rect,
  zone,
  node,
  stroke,
  arrow,
  db,
  browser,
} from "../drawing";

export const serverComponents: Illustration = {
  height: 348,
  caption:
    "주문 조회 코드는 서버에 남습니다. 브라우저는 렌더링 결과를 받고 필터의 동작에 필요한 클라이언트 코드를 실행합니다.",
  description:
    "서버 컴포넌트가 DB에서 주문을 읽어 목록을 렌더링합니다. RSC 페이로드에 담긴 결과와 직렬화 가능한 props가 브라우저로 전달됩니다. 필터는 클라이언트 컴포넌트입니다.",
  draw: () => (
    <>
      {zone(21, 27, 186, 292, blue, false)}
      {text(114, 58, "서버 환경", 21, blue)}
      {db(114, 124, 132, "주문 DB", blue)}
      {arrow(114, 159, 114, 196, blue)}
      {node(114, 233, 167, "주문 목록", blue, "서버 컴포넌트")}
      {zone(395, 27, 184, 292, green, false)}
      {text(487, 58, "브라우저", 21, green)}
      {browser(410, 91, 154, 178, green)}
      {rect(419, 130, 135, 42, tint(green), 8, green)}
      {text(486, 151, "필터   ▾", 18, green)}
      {text(487, 203, "#1042  접수", 17)}
      {text(487, 237, "#1043  배송", 17)}
      {note(487, 294, "필터 동작 연결", green)}
      {text(301, 98, "RSC 전송", 18, violet)}
      {arrow(209, 151, 394, 151, violet)}
      {note(302, 129, "필터 props", violet, 17)}
      {arrow(209, 235, 394, 235, blue)}
      {text(302, 212, "렌더링 결과", 18, blue)}
    </>
  ),
};

export const islands: Illustration = {
  height: 350,
  caption:
    "정적 HTML 사이에서 검색창은 바로, 복사 버튼은 유휴 시점에, 피드백은 화면에 보이면 활성화됩니다.",
  description:
    "정적 도움말 문서 안에 검색, 복사, 피드백이 독립된 섬으로 놓입니다. 각 섬은 서로 다른 시점에 자바스크립트를 실행합니다.",
  draw: () => (
    <>
      {browser(25, 25, 351, 300)}
      {text(130, 86, "주문 도움말", 21)}
      {rect(240, 64, 115, 44, tint(blue), 10, blue)}
      {text(297, 86, "검색", 19, blue)}
      {[154, 177, 200, 223].map((y, i) => (
        <g key={y}>{rect(51, y, [141, 162, 130, 150][i], 11, tint(muted, 22), 4)}</g>
      ))}
      {rect(240, 153, 115, 44, tint(green), 10, green)}
      {text(297, 175, "복사", 19, green)}
      {note(129, 282, "정적 HTML", muted, 18)}
      {rect(240, 260, 115, 44, tint(violet), 10, violet)}
      {text(297, 282, "피드백", 19, violet)}
      {[blue, green, violet].map((c, i) => {
        const y = [86, 175, 282][i];
        return (
          <g key={c}>
            {arrow(447, y, 359, y, c, true)}
            {text(512, y - 10, ["즉시", "유휴 시", "보일 때"][i], 20, c)}
            {note(512, y + 16, "JS 실행")}
          </g>
        );
      })}
    </>
  ),
};

export const progressiveEnhancement: Illustration = {
  height: 343,
  caption:
    "기본 검색 폼은 HTML만으로 제출됩니다. CSS로 읽기 쉽게 다듬고 지원되는 환경에서는 JS로 결과만 갱신합니다.",
  description:
    "가장 넓은 바닥은 기본 HTML 폼, 그 위는 CSS, 맨 위는 기능을 확인한 뒤 붙이는 자바스크립트입니다.",
  draw: () => (
    <>
      {[blue, green, violet].map((c, i) => {
        const x = 26 + i * 89,
          y = 234 - i * 92,
          w = 549 - i * 89;
        return (
          <g key={c}>
            {rect(x, y, w, 72, tint(c, 15), 12, tint(c, 70))}
            {text(x + 64, y + 36, ["HTML", "CSS", "JS"][i], 22, c)}
            {stroke(`M${x + 122} ${y + 14} v44`, tint(c, 55))}
            {text(
              x + 122 + (w - 122) / 2,
              y + 36,
              ["기본 검색 폼 제출", "검색 결과에 스타일 적용", "목록만 부분 갱신"][i],
              19,
              c,
            )}
          </g>
        );
      })}
      {arrow(69, 207, 69, 67, green)}
      {note(140, 90, "지원 기능", green, 17)}
      {text(140, 115, "확인", 18, green)}
    </>
  ),
};
