/**
 * 시험 결과 등급.
 *
 * 점수만 보여 주면 "20문제 중 13개"로 끝나고 아무 느낌이 없습니다. 그래서
 * 등급과 칭호를 붙입니다. 칭호는 사람을 깎아내리는 말이 아니라, 개발자라면
 * 한 번쯤 해 본 장면을 그대로 적은 것입니다 — "폴더만 나누고 뿌듯했던 사람"은
 * controllers/services/repositories 를 만들어 놓고 설계가 끝났다고 느꼈던
 * 그 순간을 말합니다. 웃자고 쓰되, 맨 아래 칸도 비난이 아니라 출발선으로 끝냅니다.
 */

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
    title: "설계 회의를 끝내 버리는 사람",
    taunt:
      "반나절 가던 구조 회의가 당신 한마디에 끝납니다. 팀원들이 조금씩 무서워하고 있습니다.",
    nextMove:
      "이 사이트가 더 드릴 것이 없습니다. 비교 페이지에서 층이 다른 둘을 일부러 나란히 놓아 보세요 — 왜 비교 자체가 성립하지 않는지 설명할 수 있다면 진짜입니다.",
    tone: "good",
  },
  {
    min: 85,
    grade: "S",
    title: "리뷰 한 줄로 PR을 되돌리는 사람",
    taunt:
      "'이거 왜 여기 있죠?' 한 줄이면 작성자가 조용히 브랜치를 다시 팝니다. 틀린 몇 개는 거의 함정 문항입니다.",
    nextMove:
      "아래에서 틀린 문항의 '왜 아닌가'만 읽으세요. 딱 그 몇 줄이 S+까지의 거리입니다.",
    tone: "good",
  },
  {
    min: 70,
    grade: "A",
    title: "유행을 한 박자 참는 사람",
    taunt:
      "새 구조 이름이 돌 때 '그거 우리한테 필요해요?'를 먼저 묻습니다. 그 한 박자가 팀의 1년을 아낍니다.",
    nextMove:
      "흔들리는 곳은 늘 '비슷해 보이는 둘'입니다. 틀린 문항의 아키텍처를 비교 페이지에 나란히 놓고 보세요.",
    tone: "accent",
  },
  {
    min: 55,
    grade: "B",
    title: "'왜요'를 세 번 묻는 사람",
    taunt:
      "'왜 이렇게 나눠요?' — 답은 아직 못 하지만 질문은 정확합니다. 솔직히 여기서부터가 진짜입니다.",
    nextMove:
      "틀린 문항이 어느 아키텍처에 몰렸는지 아래에서 보고, 그 페이지의 '자주 하는 오해'부터 읽으세요. 대개 거기에 답이 있습니다.",
    tone: "info",
  },
  {
    min: 40,
    grade: "C",
    title: "일단 돌아가게 만든 사람",
    taunt:
      "돌아갑니다. 왜 돌아가는지는 다음 스프린트에 보기로 했고, 그 스프린트는 아직 오지 않았습니다.",
    nextMove:
      "학습 경로의 입문 과정을 순서대로 보세요. 아래 오답 목록이 몇 단계부터 보면 되는지 알려 줍니다. 그 다음 스프린트, 오늘입니다.",
    tone: "warn",
  },
  {
    min: 0,
    grade: "D",
    title: "폴더만 나누고 뿌듯했던 사람",
    taunt:
      "controllers, services, repositories — 만들어 놓고 좀 뿌듯했죠? 괜찮습니다, 전부 여기서 출발합니다.",
    nextMove:
      "지금은 시험보다 순서가 먼저입니다. 학습 경로 1단계부터 읽고 다시 오세요. 점수는 알아서 따라옵니다.",
    tone: "bad",
  },
];

export function levelFor(correct: number, total: number): ExamLevel {
  const pct = total === 0 ? 0 : (correct / total) * 100;
  return EXAM_LEVELS.find((l) => pct >= l.min) ?? EXAM_LEVELS[EXAM_LEVELS.length - 1];
}
