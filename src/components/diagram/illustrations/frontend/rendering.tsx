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
  arrow,
  db,
  browser,
} from "../drawing";
function timeline(first: string, second: string, third: string) {
  return (
    <>
      {arrow(29, 58, 571, 58, muted)}
      {[first, second, third].map((label, i) => {
        const x = 102 + 198 * i;
        return (
          <g key={x}>
            {dot(x, 58, 5, paper, muted)}
            {text(x, 31, label, 18, muted)}
          </g>
        );
      })}
    </>
  );
}
export const csrSpa: Illustration = {
  height: 332,
  caption:
    "첫 화면을 브라우저에서 만들고, 이후에는 새 문서를 받지 않고 목록에서 상세로 이동합니다.",
  description:
    "서버에서 껍데기 문서와 자바스크립트를 받습니다. 브라우저가 주문 데이터를 가져와 목록을 그린 뒤 라우터가 같은 문서 안에서 상세로 전환합니다.",
  draw: () => (
    <>
      {timeline("첫 요청", "JS 실행", "주소 변경")}
      {node(102, 126, 158, "서버", blue, "HTML 셸 + JS")}
      {zone(211, 79, 368, 228, green)}
      {arrow(185, 126, 235, 126, blue)}
      {text(396, 106, "브라우저", 21, green)}
      {browser(241, 145, 131, 128, green)}
      {browser(425, 145, 131, 128, green)}
      {text(306, 196, "주문 목록", 18, green)}
      {rect(253, 218, 107, 34, tint(green), 6)}
      {text(306, 235, "#1042", 17, green)}
      {arrow(376, 211, 421, 211, green)}
      {text(491, 196, "주문 상세", 18, green)}
      {note(491, 236, "결제 완료", ink)}
      {node(102, 245, 152, "주문 API", blue)}
      {arrow(181, 245, 236, 245, blue)}
      {note(102, 289, "데이터 전달", blue)}
    </>
  ),
};

export const ssr: Illustration = {
  height: 332,
  caption:
    "요청이 오면 서버가 HTML을 만듭니다. 이 예에서는 주문 목록이 보인 뒤 하이드레이션으로 클릭 동작을 연결합니다.",
  description:
    "서버가 주문 데이터를 읽고 HTML로 변환합니다. 브라우저는 목록을 먼저 표시하고 이후 자바스크립트로 상호작용을 연결합니다.",
  draw: () => (
    <>
      {timeline("첫 요청", "화면 표시", "동작 연결")}
      {zone(22, 82, 160, 221, blue, false)}
      {text(102, 110, "서버", 20, blue)}
      {note(102, 158, "주문 조회", ink, 18)}
      {arrow(102, 184, 102, 221, blue)}
      {text(102, 258, "HTML 생성", 19, blue)}
      {arrow(186, 196, 220, 196, blue)}
      {[300, 498].map((x, i) => (
        <g key={x}>
          {browser(x - 77, 91, 154, 158, i ? green : muted)}
          {text(x, 149, "주문 #1042", 19, ink)}
          {rect(x - 58, 183, 116, 42, tint(i ? green : muted), 8, i ? green : muted)}
          {text(x, 204, "상세 보기", 18, i ? green : muted)}
          {text(x, 278, i ? "클릭 가능" : "첫 화면", 18, i ? green : muted)}
        </g>
      ))}
      {arrow(381, 196, 417, 196, green)}
      {note(399, 310, "브라우저  ·  하이드레이션", green)}
    </>
  ),
};

export const staticRendering: Illustration = {
  height: 325,
  caption:
    "주문 이용 안내처럼 공통으로 보여 줄 문서는 빌드할 때 만듭니다. 방문자가 요청하면 CDN이 저장한 파일을 보냅니다.",
  description:
    "빌드가 완료되면 정적 HTML이 CDN에 배포됩니다. 이후 여러 방문자가 요청할 때 같은 파일을 받습니다.",
  draw: () => (
    <>
      {timeline("빌드", "배포", "방문자 요청")}
      {zone(20, 83, 346, 215, blue)}
      {text(192, 114, "요청 전에 준비", 20, blue)}
      {[0, 1, 2].map((i) => (
        <g key={i}>{rect(50 + i * 9, 145 + i * 10, 85, 97, paper, 6, blue)}</g>
      ))}
      {text(111, 196, "안내문", 18, blue)}
      {note(111, 233, "HTML", blue)}
      {arrow(159, 206, 218, 206, blue)}
      {db(285, 206, 119, "CDN", blue)}
      {[125, 254].map((y, i) => (
        <g key={i}>
          {arrow(346, 206, 420, y, green)}
          {browser(425, y - 42, 149, 89, green)}
          {text(499, y + 13, "이용 안내", 18, green)}
        </g>
      ))}
      {note(500, 190, "같은 HTML", green)}
    </>
  ),
};

export const incrementalRegeneration: Illustration = {
  height: 348,
  caption:
    "캐시가 만료된 뒤 첫 요청은 이전 버전을 받습니다. 뒤에서 재생성에 성공하면 이후 요청은 새 버전을 받습니다.",
  description:
    "빌드한 v1을 캐시합니다. 만료 후 요청이 오면 v1을 보내는 동시에 재생성을 시작합니다. 성공 시 캐시를 v2로 교체합니다.",
  draw: () => (
    <>
      {timeline("빌드", "만료 후 요청", "갱신 후 요청")}
      {db(100, 127, 144, "캐시 v1", blue)}
      {arrow(176, 127, 215, 127, blue)}
      {node(300, 127, 162, "기존 응답", gold, "HTML v1")}
      {node(498, 127, 159, "새 응답", green, "HTML v2")}
      {arrow(299, 165, 299, 213, violet, true)}
      {note(370, 191, "백그라운드", violet)}
      {node(299, 253, 161, "재생성", violet, "서버 렌더링")}
      {arrow(384, 253, 421, 253, green)}
      {db(498, 253, 139, "캐시 v2", green)}
      {arrow(498, 218, 498, 166, green)}
      {note(410, 315, "성공하면 캐시 교체", green, 18)}
    </>
  ),
};
