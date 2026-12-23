"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  FileCheck2,
  FilePen,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Scale,
  TriangleAlert,
} from "lucide-react";
import type { ChangeScenario } from "@/content/types";
import { FilePath } from "@/components/code/FilePath";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import styles from "./changes.module.css";

type Links = Record<string, string>;
type Attempt = { selected: string[]; none: boolean; compared: boolean };
const empty: Attempt = { selected: [], none: false, compared: false };

function Prediction({
  scenario,
  attempt,
  update,
}: {
  scenario: ChangeScenario;
  attempt: Attempt;
  update: (value: Attempt) => void;
}) {
  // Sort both groups together so the order doesn't give away the proposed answer.
  const choices = [...scenario.touched, ...scenario.untouched].map((item) => item.path).sort();
  function toggle(path: string) {
    const selected = attempt.selected.includes(path)
      ? attempt.selected.filter((p) => p !== path)
      : [...attempt.selected, path];
    update({ ...empty, selected });
  }
  return (
    <fieldset className={styles.prediction}>
      <legend>어디를 바꿔야 할까요?</legend>
      <p>변경하거나 새로 추가할 항목을 모두 선택하세요.</p>
      <div className={styles.choices}>
        {choices.map((path) => (
          <label key={path}>
            <input
              type="checkbox"
              checked={attempt.selected.includes(path)}
              onChange={() => toggle(path)}
            />
            <code>
              <FilePath path={path} />
            </code>
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={attempt.none}
            onChange={() => update({ ...empty, none: !attempt.none })}
          />
          변경할 항목 없음
        </label>
      </div>
      <Button
        type="button"
        variant="primary"
        disabled={!attempt.none && !attempt.selected.length}
        onClick={() => update({ ...attempt, compared: true })}
      >
        해설과 비교하기 <ArrowRight aria-hidden />
      </Button>
    </fieldset>
  );
}

function ImpactList({
  items,
  change,
  attempt,
  links,
}: {
  items: ChangeScenario["touched"];
  change: boolean;
  attempt?: Attempt;
  links: Links;
}) {
  const Icon = change ? FilePen : FileCheck2;
  return (
    <section className={change ? styles.changed : styles.kept}>
      <h4>
        <Icon aria-hidden />
        {change ? "변경할 곳" : "그대로 둘 곳"}
        <span>{items.length}</span>
      </h4>
      <ul>
        {items.map(({ path, why }) => {
          const differs = attempt && attempt.selected.includes(path) !== change;
          return (
            <li key={path}>
              <div className={styles.path}>
                <code>
                  <FilePath path={path} />
                </code>
                {links[path] && (
                  <a href={links[path]} aria-label={path + " 코드 예제 보기"}>
                    코드 보기
                  </a>
                )}
              </div>
              {differs && <span className={styles.diff}>내 예상 · {change ? "유지" : "변경"}</span>}
              <p>{why}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Explanation({
  scenario: s,
  attempt,
  links,
  retry,
}: {
  scenario: ChangeScenario;
  attempt?: Attempt;
  links: Links;
  retry: () => void;
}) {
  const difference = attempt
    ? s.touched.filter((t) => !attempt.selected.includes(t.path)).length +
      s.untouched.filter((t) => attempt.selected.includes(t.path)).length
    : 0;
  return (
    <>
      {attempt && (
        <div className={styles.comparison}>
          <span role="status" tabIndex={-1}>
            {difference
              ? `예제와 다른 선택이 ${difference}개 있습니다.`
              : "예제와 변경 범위가 같습니다."}
          </span>
          <Button type="button" size="sm" onClick={retry}>
            <RotateCcw aria-hidden />
            다시 예측
          </Button>
        </div>
      )}
      <section className={styles.impact}>
        <h4>
          <ArrowRight aria-hidden />
          변경 판단
        </h4>
        <p>{s.impactPoint}</p>
      </section>
      <div className={styles.scope}>
        {s.touched.length > 0 ? (
          <ImpactList items={s.touched} change attempt={attempt} links={links} />
        ) : (
          <p className={styles.unchanged}>
            <Check aria-hidden />이 조건에서는 기존 구현을 그대로 사용합니다.
          </p>
        )}
        <ImpactList items={s.untouched} change={false} attempt={attempt} links={links} />
      </div>
      <section className={styles.caveat}>
        <h4>
          <TriangleAlert aria-hidden />
          함께 확인할 점
        </h4>
        <p>{s.caveat}</p>
      </section>
      <div className={styles.insights}>
        <section>
          <h4>
            <Lightbulb aria-hidden />
            변경 비용이 줄어드는 조건
          </h4>
          <p>{s.condition}</p>
        </section>
        <section>
          <h4>
            <Scale aria-hidden />
            다른 구조와 비교하면
          </h4>
          <p>{s.versus}</p>
        </section>
      </div>
    </>
  );
}

export function ChangeSimulator({
  scenarios,
  exampleLinks,
}: {
  scenarios: ChangeScenario[];
  exampleLinks: Links;
}) {
  const [practice, setPractice] = useState(false);
  const [answers, setAnswers] = useState<Record<string, Attempt>>({});
  const focusPanel = useRef<HTMLElement | null>(null);

  // Comparing and retrying replace the button that had focus. Leave normal tab changes alone.
  useLayoutEffect(() => {
    const panel = focusPanel.current;
    if (!panel) return;
    focusPanel.current = null;
    const target = panel.querySelector<HTMLElement>('[role="status"], input');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest" });
  }, [answers]);

  const first = scenarios[0];
  if (!first) return null;

  return (
    <Tabs defaultValue={first.id} className={styles.simulator} variant="card">
      <div className={styles.toolbar}>
        <span>변경 상황 {scenarios.length}개</span>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          aria-pressed={practice}
          onClick={() => setPractice(!practice)}
        >
          <ListChecks aria-hidden />
          {practice ? "해설로 돌아가기" : "직접 예측하기"}
        </Button>
      </div>
      <TabsList aria-label="요구사항 변경 상황" className={styles.tabs}>
        {scenarios.map((s, i) => (
          <TabsTrigger key={s.id} value={s.id} className={styles.tab}>
            <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {scenarios.map((s) => {
        const attempt = answers[s.id] ?? empty;
        function update(value: Attempt) {
          if (attempt.compared !== value.compared) {
            focusPanel.current =
              document.activeElement?.closest<HTMLElement>('[role="tabpanel"]') ?? null;
          }
          setAnswers((prev) => ({ ...prev, [s.id]: value }));
        }
        return (
          <TabsContent className={styles.panel} value={s.id} key={s.id}>
            <h3>{s.trigger}</h3>
            <section className={styles.before}>
              <h4>현재 구조</h4>
              <p>{s.before}</p>
            </section>
            {practice && !attempt.compared ? (
              <Prediction scenario={s} attempt={attempt} update={update} />
            ) : (
              <Explanation
                scenario={s}
                links={exampleLinks}
                attempt={practice ? attempt : undefined}
                retry={() => update(empty)}
              />
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
