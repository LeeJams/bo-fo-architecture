import { Search, Server } from "lucide-react";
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
  glyph,
} from "../drawing";
import { search, row, skeleton } from "./ui";

export const atomicDesign: Illustration = {
  height: 369,
  caption:
    "버튼과 입력란이 검색 폼이 되고, 제목과 합쳐져 주문 검색 영역이 됩니다. 같은 템플릿에 실제 데이터를 채우면 페이지가 완성됩니다.",
  description:
    "원자 단계의 입력란과 버튼이 분자 단계의 검색 폼, 유기체 단계의 주문 검색 영역으로 조립됩니다. 템플릿은 자리만 있고 페이지에는 1042번 주문이 보입니다.",
  draw: () => (
    <>
      {[68, 215, 366, 116, 332].map((x, i) => {
        const y = i < 3 ? 31 : 181;
        return (
          <g key={i}>
            {step(x - 38, y, i + 1, i < 3 ? blue : green)}
            {text(x + 12, y, ["원자", "분자", "유기체", "템플릿", "페이지"][i], 17)}
          </g>
        );
      })}
      {rect(18, 61, 99, 30, paper, 6, blue)}
      {rect(51, 102, 33, 30, blue, 6)}
      {glyph(Search, 68, 117, 21, paper)}
      {arrow(122, 97, 145, 97)}
      {search(151, 82, 122, "")}
      {arrow(278, 97, 296, 97)}
      {rect(301, 55, 134, 83, tint(blue, 9), 9, tint(blue, 47))}
      {label(368, 77, "주문 관리", blue)}
      {search(313, 95, 110, "")}
      {stroke("M368 139 V147 Q368 153 362 153 H116 V159", muted)}
      {tip(116, 165, 90)}
      {[116, 332].map((x, i) => (
        <g key={i}>
          {screen(x - 88, 203, 176, 148, i ? green : muted)}
          {label(x, 248, "주문 관리", blue)}
          {search(x - 72, 265, 144, i ? "1042" : "")}
          {i ? row(x - 69, 322, 138, "#1042", "결제") : skeleton(x - 69, 310, 138)}
        </g>
      ))}
      {arrow(208, 278, 240, 278, green)}
    </>
  ),
};

export const streamingSsr: Illustration = {
  height: 339,
  caption:
    "한 응답 안에서 준비된 HTML부터 보냅니다. 주문 번호를 먼저 보여 주고 이 예에서는 0.8초에 추천, 1.2초에 배송 정보를 채웁니다.",
  description:
    "한 줄의 시간축에 세 개의 도착 시점이 있습니다. 첫 화면에는 주문 번호가 보이고 이후 추천 상품과 배송 정보가 회색 자리표시자를 차례로 대체합니다.",
  draw: () => (
    <>
      {glyph(Server, 100, 31, 25, blue)}
      {text(246, 31, "하나의 응답을 나눠 전송", 19, blue)}
      {arrow(25, 74, 427, 74, blue)}
      {[blue, green, violet].map((c, i) => {
        const x = 80 + 144 * i;
        return (
          <g key={c}>
            {dot(x, 74, 7, c, paper)}
            {text(x, 105, ["첫 화면", "0.8초", "1.2초"][i], 18, c)}
            {screen(x - 64, 133, 128, 146, c)}
            {label(x, 177, "주문 #1042")}
            {i > 0 ? chip(x, 211, 105, "추천 상품", green, i === 1) : skeleton(x - 51, 200, 102)}
            {i > 1 ? chip(x, 251, 105, "배송 중", violet, true) : skeleton(x - 51, 241, 102)}
            {label(x, 309, ["기본 정보", "추천 도착", "배송 도착"][i], c)}
          </g>
        );
      })}
    </>
  ),
};
