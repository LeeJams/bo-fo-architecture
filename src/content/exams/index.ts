import type { DomainId } from "../types";
import { BACKEND_EXAM } from "./backend";
import { FRONTEND_EXAM } from "./frontend";

/**
 * 영역별 종합 시험.
 *
 * 상세 페이지마다 있는 3문짜리 퀴즈는 그 페이지 하나를 읽었는지 확인합니다.
 * 이 시험은 다릅니다 — 여러 아키텍처를 가로질러, "상황을 보고 고를 수 있는가"와
 * "비슷해 보이는 둘을 구분할 수 있는가"를 묻습니다. 그래서 어렵습니다.
 *
 * 모든 문항은 이 사이트의 본문에서 다룬 내용만 묻습니다. 본문에 없는 지식을
 * 요구하거나, 확인하지 않은 사실을 정답으로 두지 않았습니다.
 *
 * 문항은 모아 두기만 하고, 응시할 때 그중 20개를 뽑아 냅니다. 전부 내면
 * 두 번째 응시부터는 기억력 시험이 되고, 틀린 문항만 다시 보게 되어
 * 맞혔던 것이 정말 알아서 맞힌 것인지 확인할 길이 없기 때문입니다.
 */

/** 문항의 성격. 결과 화면에서 어디가 약한지 나눠 보여 주는 데 씁니다. */
export type ExamTier = "basics" | "judgement" | "trap";

export const TIER_META: Record<
  ExamTier,
  { label: string; blurb: string; tone: "neutral" | "accent" | "warn" }
> = {
  basics: {
    label: "기본기",
    blurb: "정의와 구분. 외워서 되는 것이 아니라, 헷갈리는 둘을 가르는 문제입니다.",
    tone: "neutral",
  },
  judgement: {
    label: "판단",
    blurb: "상황을 주고 고르게 합니다. 정답이 '더 나은 구조'가 아니라 '이 상황에 맞는 구조'입니다.",
    tone: "accent",
  },
  trap: {
    label: "함정",
    blurb: "자주 하는 오해를 그대로 선택지에 올립니다. 성립 조건과 예외를 구분해 보세요.",
    tone: "warn",
  },
};

export interface ExamQuestion {
  id: string;
  /** 이 문항이 묻는 아키텍처. 틀리면 그 페이지로 보냅니다. */
  slug: string;
  tier: ExamTier;
  /** 상황 지문. 없는 문항도 있습니다. */
  situation?: string;
  question: string;
  options: string[];
  answerIndex: number;
  /** 왜 이것이 답인가. */
  explanation: string;
  /** 가장 많이 고르는 오답과, 왜 아닌가. 틀렸을 때만 보여 줍니다. */
  trap?: { index: number; why: string };
}

export interface Exam {
  domain: DomainId;
  title: string;
  subtitle: string;
  /** 무엇을 묻는 시험인가. */
  intro: string;
  /** 이 시험이 보장하지 않는 것. 기대를 정확히 맞춥니다. */
  caveat: string;
  questions: ExamQuestion[];
}

export const DRAW: Record<ExamTier, number> = {
  basics: 6,
  judgement: 9,
  trap: 5,
};

export const DRAW_ORDER: ExamTier[] = ["basics", "judgement", "trap"];

export const DRAW_TOTAL = DRAW_ORDER.reduce((n, t) => n + DRAW[t], 0);

/*
 * 보기 순서 고르게 펴기.
 *
 * 문제를 쓰다 보면 정답을 두 번째 보기에 두는 버릇이 생깁니다. 실제로 초안은
 * 프론트엔드 20문항 중 17개의 정답이 둘째 자리였습니다. 화면에 번호를 적지
 * 않더라도 보기는 늘 같은 순서로 놓이므로, 그대로 두면 내용을 몰라도 둘째
 * 보기만 찍어서 85점을 받습니다.
 *
 * 그래서 문항마다 보기를 일정 칸씩 돌려, 정답이 첫째·둘째·셋째·넷째 자리에
 * 고르게 퍼지게 합니다.
 *
 * 다만 고르게만 퍼뜨리면 안 됩니다. 처음에는 k 번째 문항의 정답을 k % 4 자리에
 * 두었는데, 그러면 정답 자리가 첫째·둘째·셋째·넷째·첫째… 로 흘러 눈치채는
 * 순간 전부 맞힐 수 있었습니다. 그래서 각 자리가 다섯 번씩 나오는 목록을 만든 다음,
 * 씨앗이 고정된 난수로 섞어 씁니다. 고르면서 규칙은 보이지 않고, 씨앗이
 * 고정이라 언제 열어도 같은 순서입니다 — 다시 풀 때 보기가 움직이면
 * 오히려 혼란스럽기 때문입니다.
 */

/** 씨앗이 같으면 언제나 같은 수열을 내는 작은 난수기(mulberry32). */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function spreadAnswers(questions: ExamQuestion[], seed: number): ExamQuestion[] {
  const n = 4;
  const rand = seeded(seed);

  // 각 자리가 같은 횟수만큼 들어 있는 목록을 만들고 섞습니다.
  const targets: number[] = [];
  for (let i = 0; i < questions.length; i++) targets.push(i % n);
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }

  return questions.map((q, k) => {
    const size = q.options.length;
    const shift = (targets[k] - q.answerIndex + size * size) % size;
    if (shift === 0) return q;

    const options = Array.from(
      { length: size },
      (_, i) => q.options[(i - shift + size * size) % size],
    );
    return {
      ...q,
      options,
      answerIndex: (q.answerIndex + shift) % size,
      trap: q.trap
        ? { ...q.trap, index: (q.trap.index + shift) % size }
        : undefined,
    };
  });
}

function prepared(exam: Exam, seed: number): Exam {
  /* 뽑을 수 있는 것보다 적게 들고 있으면 시험이 조용히 20문항보다 짧아지고,
     점수의 분모가 달라져 과거 기록과 비교가 끊깁니다. 빌드에서 잡습니다. */
  for (const tier of DRAW_ORDER) {
    const have = exam.questions.filter((q) => q.tier === tier).length;
    if (have < DRAW[tier]) {
      throw new Error(
        `${exam.domain} 시험의 '${tier}' 문항이 ${have}개뿐입니다. ` +
          `응시마다 ${DRAW[tier]}개를 뽑으므로 최소 그만큼은 있어야 합니다.`,
      );
    }
  }
  return { ...exam, questions: spreadAnswers(exam.questions, seed) };
}

/* 씨앗은 시험마다 다르게 둡니다 — 두 시험의 정답 배열이 같으면 그것도 단서입니다. */
export const EXAMS: Exam[] = [
  prepared(FRONTEND_EXAM, 0x5eed_f00d),
  prepared(BACKEND_EXAM, 0x5eed_beef),
];

export const EXAM_BY_DOMAIN = new Map(EXAMS.map((e) => [e.domain, e]));

export function examHref(domain: DomainId) {
  return `/exam/${domain}`;
}

export function countByTier(questions: ExamQuestion[]) {
  return {
    basics: questions.filter((q) => q.tier === "basics").length,
    judgement: questions.filter((q) => q.tier === "judgement").length,
    trap: questions.filter((q) => q.tier === "trap").length,
  };
}

/*
 * 응시할 때 뽑는 문항.
 *
 * 성격별 개수를 고정해서 뽑습니다. 그냥 20개를 무작위로 집으면 어떤 날은
 * 함정이 두 개, 어떤 날은 아홉 개가 나와서 같은 점수가 같은 뜻이 아니게
 * 됩니다. 성격별로 나눠 뽑으면 뽑히는 문항은 매번 달라도 시험의 모양은
 * 늘 같고, 기록에 남는 점수끼리 비교가 됩니다.
 *
 * 성격 안에서는 순서도 섞지만, 성격의 순서(기본기 → 판단 → 함정)는 그대로
 * 둡니다. 쉬운 것부터 풀다가 함정에서 막히는 흐름이 의도된 것이라서입니다.
 */
/** 목록에서 n 개를 중복 없이 뽑습니다(부분 피셔-예이츠). 원본은 건드리지 않습니다. */
function sample<T>(items: T[], n: number): T[] {
  const copy = items.slice();
  const take = Math.min(n, copy.length);
  for (let i = 0; i < take; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, take);
}

/**
 * 문항 묶음에서 이번에 풀 20문항을 뽑습니다.
 *
 * 브라우저에서, 그것도 '시작' 을 누른 순간에 부릅니다. 시험 페이지는 미리
 * 만들어 두는 정적 페이지라 서버에서 뽑으면 빌드 때 한 번 정해진 20개가
 * 모두에게 영원히 같게 나갑니다.
 */
export function drawQuestions<T extends { tier: ExamTier }>(pool: T[]): T[] {
  return DRAW_ORDER.flatMap((tier) =>
    sample(
      pool.filter((q) => q.tier === tier),
      DRAW[tier],
    ),
  );
}
