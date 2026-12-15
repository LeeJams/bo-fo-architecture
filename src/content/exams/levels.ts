/** 정답률에 따른 다음 연습입니다. */

export interface ExamLevel {
  /** 정답 비율 하한(%). 위에서부터 처음 맞는 칸이 결과입니다. */
  min: number;
  grade: string;
  title: string;
  /** 결과 화면 큰 글씨 아래의 한 줄. */
  taunt: string;
  /** 다음에 무엇을 하면 되는가. */
  nextMove: string;
  tone: "good" | "accent" | "info" | "warn" | "bad";
}

export const EXAM_LEVELS: ExamLevel[] = [
  {
    min: 95,
    grade: "S+",
    title: "장애 대응 연습",
    taunt: "복구 과정에서도 지켜야 할 업무 규칙을 찾아보세요.",
    nextMove: "익숙한 요청 하나를 골라 각 단계가 중단됐을 때의 확인 방법과 복구 순서를 적어 보세요.",
    tone: "good",
  },
  {
    min: 85,
    grade: "S",
    title: "설계 근거 설명",
    taunt: "선택한 구조를 도입하지 않아도 되는 조건을 생각해 보세요.",
    nextMove: "한 문제의 트래픽이나 팀 규모를 바꾸고 어떤 선택이 더 적합해지는지 설명해 보세요.",
    tone: "good",
  },
  {
    min: 70,
    grade: "A",
    title: "대안 비교",
    taunt: "비슷해 보이는 두 구조의 비용과 이점을 비교해 보세요.",
    nextMove: "오답에서 다른 선택지를 하나 골라 정답이 되려면 어떤 조건이 필요한지 적어 보세요.",
    tone: "accent",
  },
  {
    min: 55,
    grade: "B",
    title: "변경 범위 예측",
    taunt: "요구사항이 달라질 때 손댈 파일을 먼저 예상해 보세요.",
    nextMove: "관련 문서의 변경 시뮬레이션을 열고 예상과 달랐던 파일을 찾아보세요.",
    tone: "info",
  },
  {
    min: 40,
    grade: "C",
    title: "흐름 추적",
    taunt: "요청이 어디에서 시작해 어떤 순서로 처리되는지 따라가 보세요.",
    nextMove: "틀린 주제 하나를 골라 구조도에서 실행 순서와 코드 의존 방향을 따로 설명해 보세요.",
    tone: "warn",
  },
  {
    min: 0,
    grade: "D",
    title: "개념 정리",
    taunt: "한 가지 주제에서 출발해 어떤 문제를 푸는 구조인지 살펴보세요.",
    nextMove: "입문 경로의 첫 문서에서 핵심 구성 요소가 각각 맡은 일을 한 문장씩 적어 보세요.",
    tone: "bad",
  },
];

export function levelFor(correct: number, total: number): ExamLevel {
  const pct = total === 0 ? 0 : (correct / total) * 100;
  return EXAM_LEVELS.find((l) => pct >= l.min) ?? EXAM_LEVELS[EXAM_LEVELS.length - 1];
}
