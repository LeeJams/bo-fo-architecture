import {
  type Illustration,
  paper,
  ink,
  muted,
  blue,
  violet,
  green,
  tint,
  text,
  note,
  rect,
  stroke,
  arrow,
  label,
  chip,
  screen,
} from "../drawing";
import { pointer, search, row } from "./ui";

export const serverComponents: Illustration = {
  height: 299,
  caption:
    "주문을 조회하는 서버 컴포넌트 코드는 서버에 남습니다. 브라우저는 렌더링 결과를 받고, 필터에 필요한 JS를 실행합니다.",
  description:
    "서버에서 주문을 조회하고 목록을 렌더링합니다. RSC 페이로드에는 렌더링 결과, 클라이언트 컴포넌트 참조와 props가 포함됩니다. 브라우저는 필터 코드를 실행합니다.",
  draw: () => (
    <>
      {label(85, 32, "서버", blue)}
      {label(362, 32, "브라우저", green)}
      {rect(14, 58, 143, 218, tint(blue, 6), 11, tint(blue, 45), true)}
      {chip(85, 91, 115, "주문 조회", blue, true)}
      {arrow(85, 112, 85, 138, blue)}
      {label(85, 159, "목록 렌더링", blue)}
      {stroke("M30 190 H141", tint(blue, 40))}
      {note(85, 218, "조회 코드는", ink)}
      {note(85, 244, "서버에만 존재", ink)}
      {label(222, 109, "RSC", violet)}
      {note(222, 135, "결과 · props", violet)}
      {arrow(162, 158, 280, 158, violet)}
      {screen(286, 58, 148, 218, green)}
      {chip(360, 113, 114, "필터  ▾", green, true)}
      {pointer(388, 118)}
      {row(293, 167, 132, "#1042", "결제")}
      {row(293, 207, 132, "#1043", "배송", blue)}
      {label(360, 249, "필터 JS 실행", green)}
    </>
  ),
};

export const islands: Illustration = {
  height: 303,
  caption:
    "검색, 복사, 피드백은 각자 필요한 시점에 활성화됩니다. 그 사이의 안내문은 정적 HTML로 읽을 수 있습니다.",
  description:
    "안내문 안의 검색 필드는 즉시 활성화됩니다. 복사 버튼은 브라우저가 한가할 때, 피드백은 화면에 보일 때 각기 별개의 JS가 활성화합니다.",
  draw: () => (
    <>
      {screen(16, 18, 242, 260)}
      {search(31, 55, 211, "주문 검색")}
      {text(35, 112, "배송 조회 안내", 18, ink, 760, "start")}
      {rect(32, 133, 210, 48, tint(muted, 6), 6)}
      {label(92, 157, "주문 #1042")}
      {chip(202, 157, 70, "복사", green, true)}
      {rect(34, 194, 197, 7, tint(muted, 26), 3)}
      {rect(34, 207, 153, 7, tint(muted, 18), 3)}
      {chip(137, 243, 210, "도움이 됐나요?", violet)}
      {label(348, 28, "JS 실행 시점")}
      {[blue, green, violet].map((c, i) => {
        const y = [70, 157, 243][i];
        return (
          <g key={i}>
            {arrow(302, y, 248, y, c, true)}
            {label(370, y - 12, ["검색", "복사", "피드백"][i], c)}
            {note(370, y + 15, ["즉시", "유휴 시간에", "화면에 보일 때"][i], ink)}
          </g>
        );
      })}
    </>
  ),
};

export const progressiveEnhancement: Illustration = {
  height: 281,
  caption:
    "주문 필터는 HTML 폼만으로도 작동합니다. JS가 지원되면 페이지 이동 없이 목록만 갱신합니다.",
  description:
    "아래부터 HTML 폼에 CSS로 스타일을 입히고 JS로 결과를 갱신합니다. CSS와 JS를 쓸 수 없어도 폼을 제출할 수 있습니다.",
  draw: () => (
    <>
      {[blue, green, violet].map((c, i) => {
        const y = 226 - 86 * i,
          x = 20 + 35 * i;
        return (
          <g key={i}>
            {rect(x, y - 33, 428 - x, 66, tint(c, 9), 9, tint(c, 43))}
            {text(x + 18, y - 10, ["HTML", "CSS", "JS"][i], 18, c, 720, "start")}
            {text(
              x + 18,
              y + 14,
              ["서버에 폼 제출", "필터에 스타일 적용", "목록만 갱신"][i],
              16,
              ink,
              550,
              "start",
            )}
          </g>
        );
      })}
      {rect(242, 211, 93, 29, paper, 2, muted)}
      {label(288, 225, "결제 ▾")}
      {rect(343, 211, 66, 29, paper, 2, muted)}
      {label(376, 225, "조회")}
      {rect(242, 125, 93, 30, paper, 8, green)}
      {label(288, 140, "결제 ▾", green)}
      {chip(376, 140, 66, "조회", green, true)}
      {row(243, 54, 164, "#1042", "결제", violet)}
      {arrow(39, 175, 39, 44, blue)}
    </>
  ),
};
