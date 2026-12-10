import * as React from "react";
import { GLOSSARY } from "@/content/glossary";
import { Term } from "./Term";

/**
 * 본문 문자열 안의 용어를 찾아 팝오버로 바꿔 줍니다.
 *
 * 콘텐츠 파일은 JSX가 아닌 평문이라 `<Term>`을 직접 쓸 수 없습니다. 그래서
 * 렌더 시점에 사전의 표제어를 찾아 감쌉니다. 서버 컴포넌트이므로 분해는
 * 서버에서 끝나고, 클라이언트로는 일치한 짧은 라벨만 넘어갑니다.
 *
 * 과하게 밑줄이 그어지지 않도록 두 가지 제한을 둡니다.
 *   - 한 문단에서 같은 용어는 처음 한 번만
 *   - 한 문단에서 최대 `limit`개(기본 3개)까지
 */

interface Matcher {
  id: string;
  pattern: string;
  /** 바로 뒤에 이 문자열이 오면 다른 개념이므로 건너뜁니다. */
  notFollowedBy?: string[];
}

/** 표제어 말고 본문에서 실제로 쓰이는 표기들. */
const EXTRA_PATTERNS: Record<string, string[]> = {
  dip: ["의존 역전", "의존성 역전 원칙"],
  idempotency: ["멱등"],
  compensation: ["보상 트랜잭션"],
  outbox: ["아웃박스"],
  "sync-async": ["비동기"],
};

/** 더 긴 개념의 일부로 쓰인 경우를 걸러 냅니다. */
const NOT_FOLLOWED_BY: Record<string, string[]> = {
  domain: ["주도", " 주도"],
  module: ["형", "러", "화"],
  port: [" 번호", "번호"],
  event: [" 소싱", "소싱"],
  message: [" 큐", "큐"],
};

const MATCHERS: Matcher[] = GLOSSARY.flatMap((t) => {
  const patterns = [t.term, ...(EXTRA_PATTERNS[t.id] ?? [])];
  return patterns.map((pattern) => ({
    id: t.id,
    pattern,
    notFollowedBy: NOT_FOLLOWED_BY[t.id],
  }));
}).sort((a, b) => b.pattern.length - a.pattern.length);

/** 정규식 메타 문자가 든 표제어는 패턴에서 제외합니다(현재는 없습니다). */
const RE_SPECIAL = ".*+?^${}()|[]" + String.fromCharCode(92);
const isSafePattern = (p: string) =>
  Array.from(p).every((c) => !RE_SPECIAL.includes(c));

const TERM_RE = new RegExp(
  MATCHERS.filter((m) => isSafePattern(m.pattern))
    .map((m) => m.pattern)
    .join("|"),
  "g",
);

const BY_PATTERN = new Map(MATCHERS.map((m) => [m.pattern, m]));

export function TermText({
  children,
  limit = 3,
}: {
  children: string;
  limit?: number;
}) {
  const text = children;
  const out: React.ReactNode[] = [];
  const used = new Set<string>();
  let cursor = 0;
  let count = 0;

  // matchAll은 내부에서 정규식을 복제하므로 lastIndex를 건드릴 필요가 없습니다.
  for (const match of text.matchAll(TERM_RE)) {
    if (count >= limit) break;
    const matcher = BY_PATTERN.get(match[0]);
    const at = match.index;
    if (!matcher || at === undefined) continue;
    if (used.has(matcher.id)) continue;

    const after = text.slice(at + match[0].length);
    if (matcher.notFollowedBy?.some((s) => after.startsWith(s))) continue;

    out.push(text.slice(cursor, at));
    out.push(
      <Term key={`${matcher.id}-${at}`} id={matcher.id}>
        {match[0]}
      </Term>,
    );
    used.add(matcher.id);
    cursor = at + match[0].length;
    count += 1;
  }

  if (out.length === 0) return <>{text}</>;
  out.push(text.slice(cursor));
  return <>{out}</>;
}
