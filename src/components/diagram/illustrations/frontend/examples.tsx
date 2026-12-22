import {
  type Illustration,
  paper,
  muted,
  blue,
  violet,
  green,
  gold,
  tint,
  text,
  note,
  rect,
  dot,
  stroke,
  tip,
  arrow,
  browser,
} from "../drawing";
function searchBar(x: number, y: number, c: string) {
  return (
    <g>
      {rect(x, y, 90, 23, paper, 5, c)}
      {rect(x + 95, y, 38, 23, tint(c, 26), 4, c)}
      {dot(x + 112, y + 10, 5, "none", c)}
      {stroke(`M${x + 116} ${y + 14} l4 4`, c)}
    </g>
  );
}
export const atomicDesign: Illustration = {
  height: 342,
  caption: "버튼과 입력란을 조합해 만든 검색 도구가 주문 페이지에서 어떻게 쓰이는지 따라가 보세요.",
  description:
    "입력란과 검색 버튼을 분자로 묶어 검색 영역을 만듭니다. 검색 영역과 목록을 배치한 템플릿에 주문 데이터를 넣으면 실제 페이지가 됩니다.",
  draw: () => (
    <>
      {[blue, green, violet, gold, blue].map((c, i) => {
        const x = [79, 278, 496, 175, 430][i],
          y = i < 3 ? 37 : 183;
        return (
          <g key={i}>
            {text(x, y, ["원자", "분자", "유기체", "템플릿", "페이지"][i], 21, c)}
            {note(x, y + 23, ["Atoms", "Molecules", "Organisms", "Templates", "Pages"][i])}
          </g>
        );
      })}
      {rect(20, 79, 118, 22, tint(blue), 5, blue)}
      {rect(48, 110, 62, 28, tint(blue), 6, blue)}
      {text(79, 124, "검색", 16, blue)}
      {arrow(152, 108, 191, 108)}
      {rect(206, 91, 94, 34, paper, 6, green)}
      {rect(304, 91, 48, 34, tint(green), 6, green)}
      {text(328, 108, "검색", 16, green)}
      {arrow(368, 108, 404, 108)}
      {rect(418, 76, 157, 67, tint(violet, 9), 8, violet)}
      {text(496, 92, "주문 관리", 17, violet)}
      {searchBar(430, 108, violet)}
      {stroke("M496 144 V154 Q496 160 488 160 H175 V164", muted)}
      {tip(175, 169, 90)}
      {[175, 430].map((x, i) => (
        <g key={x}>
          {browser(x - 96, 225, 192, 98, i ? blue : gold)}
          {searchBar(x - 66, 255, i ? blue : gold)}
          {i ? (
            <>{text(x, 302, "#1042   결제 완료", 17, blue)}</>
          ) : (
            <>
              {rect(x - 66, 287, 132, 8, tint(muted, 27), 3)}
              {rect(x - 66, 302, 82, 8, tint(muted, 27), 3)}
            </>
          )}
        </g>
      ))}
      {arrow(287, 276, 319, 276)}
    </>
  ),
};

export const streamingSsr: Illustration = {
  height: 330,
  caption:
    "하나의 응답에서 준비된 HTML부터 전송합니다. 이 예에서는 추천이 배송 추적보다 먼저 도착합니다.",
  description:
    "셸 도착 시 두 영역은 대체 화면입니다. 추천 조각이 도착하면 추천 영역이 채워지고 배송 조각이 도착하면 배송 상태까지 보입니다.",
  draw: () => (
    <>
      {rect(22, 21, 556, 57, tint(blue, 10), 13, tint(blue, 43))}
      {text(99, 49, "서버 응답", 20, blue)}
      {arrow(169, 49, 551, 49, blue)}
      {[225, 325, 466].map((x, i) => (
        <g key={x}>
          {rect(x - 35, 33, 70, 32, paper, 6)}
          {text(x, 49, ["셸", "조각 A", "조각 B"][i], 17, [blue, green, violet][i])}
        </g>
      ))}
      {[109, 300, 491].map((x, i) => (
        <g key={x}>
          {text(x, 111, ["첫 화면", "추천 도착", "배송 도착"][i], 20, [blue, green, violet][i])}
          {browser(x - 81, 137, 162, 164, blue)}
          {text(x, 184, "주문 #1042", 19, blue)}
          {[green, violet].map((c, j) => (
            <g key={j}>
              {rect(x - 69, 205 + 44 * j, 138, 34, i > j ? tint(c) : tint(muted, 9), 7)}
              {i > j
                ? text(x, 222 + 44 * j, j ? "배송 중" : "추천 상품", 18, c)
                : rect(x - 48, 217 + 44 * j, 96, 10, tint(muted, 24), 5)}
            </g>
          ))}
        </g>
      ))}
      {arrow(195, 216, 214, 216)}
      {arrow(386, 216, 405, 216)}
    </>
  ),
};
