import {
  type Illustration,
  paper,
  muted,
  blue,
  violet,
  green,
  tint,
  text,
  rect,
  dot,
  stroke,
  tip,
  arrow,
  label,
  chip,
  screen,
  step,
} from "../drawing";
import { search, row, skeleton } from "./ui";

export const atomicDesign: Illustration = {
  height: 321,
  caption:
    "입력란과 버튼이 검색 폼으로 합쳐집니다. 템플릿에 주문 데이터를 채우면 실제 페이지가 됩니다.",
  description:
    "입력란과 버튼이 검색 폼으로 조합되고, 제목과 함께 검색 영역을 이룹니다. 템플릿과 실제 페이지에 같은 검색 영역이 있고 실제 페이지에만 주문이 채워져 있습니다.",
  draw: () => (
    <>
      {[75, 223, 371, 119, 328].map((x, i) => {
        const y = i < 3 ? 28 : 167;
        return (
          <g key={i}>
            {step(x - 40, y, i + 1, i < 3 ? blue : green)}
            {label(x + 12, y, ["원자", "분자", "유기체", "템플릿", "페이지"][i])}
          </g>
        );
      })}
      {rect(24, 59, 93, 28, paper, 6, blue)}
      {rect(55, 94, 33, 30, blue, 6)}
      {dot(70, 107, 6, "none", paper)}
      {stroke("M74 111 l5 5", paper)}
      {arrow(123, 89, 144, 89)}
      {search(151, 74, 120, "", blue)}
      {arrow(277, 89, 297, 89)}
      {rect(302, 50, 130, 78, tint(blue, 8), 9, tint(blue, 48))}
      {label(367, 69, "주문 관리", blue)}
      {search(311, 87, 112, "")}
      {stroke("M367 129 V133 Q367 139 360 139 H119 V144", muted)}
      {tip(119, 149, 90)}
      {[119, 328].map((x, i) => (
        <g key={i}>
          {screen(x - 88, 190, 176, 115, i ? green : muted)}
          {search(x - 72, 222, 144, i ? "1042" : "")}
          {i ? row(x - 69, 276, 138, "#1042", "결제") : skeleton(x - 72, 265, 137)}
        </g>
      ))}
      {arrow(211, 246, 235, 246, green)}
    </>
  ),
};

export const streamingSsr: Illustration = {
  height: 295,
  caption:
    "이 예에서는 추천이 0.8초, 배송 추적이 1.2초에 준비됩니다. 먼저 온 조각부터 빈자리를 채우며 한 응답을 이어 보냅니다.",
  description:
    "주문 번호가 먼저 보입니다. 추천 조각이 도착하면 상품 영역만 바뀌고 마지막에 배송 추적 정보가 채워집니다.",
  draw: () => (
    <>
      {label(87, 27, "서버 응답", blue)}
      {arrow(141, 27, 426, 27, blue)}
      {[0, 1, 2].map((i) => {
        const x = 81 + 143 * i,
          c = [blue, green, violet][i];
        return (
          <g key={i}>
            {text(x, 62, ["첫 화면", "0.8초", "1.2초"][i], 18, c)}
            {screen(x - 64, 86, 128, 149, c)}
            {label(x, 128, "#1042")}
            {i > 0 ? chip(x, 162, 107, "추천 상품", green, i === 1) : skeleton(x - 51, 151, 100)}
            {i > 1 ? chip(x, 204, 107, "배송 중", violet, true) : skeleton(x - 51, 193, 99)}
            {label(x, 265, ["기본 정보", "추천 도착", "배송 도착"][i], c)}
          </g>
        );
      })}
    </>
  ),
};
