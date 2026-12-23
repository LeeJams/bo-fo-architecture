"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  MapPin,
} from "lucide-react";
import type { DiagramModel, FlowStep } from "@/content/types";
import styles from "./diagram.module.css";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArchDiagram } from "./ArchDiagram";

interface StructureAndFlowProps {
  model: DiagramModel;
  flow: FlowStep[];
  title: string;
}

export function StructureAndFlow({ model, flow, title }: StructureAndFlowProps) {
  const [activeStep, setActiveStep] = React.useState(0);
  const [selected, setSelected] = React.useState<string | null>(null);
  const step = flow[activeStep];

  function goTo(index: number) {
    setActiveStep(index);
    setSelected(null);
  }

  return (
    <div className="space-y-5">
      <ArchDiagram
        model={model}
        title={title}
        activeNodeId={step?.highlight}
        selected={selected}
        onSelect={setSelected}
      >
        <div className={styles.navigator}>
          <Button
            aria-label="이전 단계"
            variant="outline"
            size="icon"
            disabled={activeStep === 0}
            onClick={() => goTo(activeStep - 1)}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <div className={styles.picker}>
            <div className={styles.stepTitle} aria-hidden>
              <strong>
                {activeStep + 1}/{flow.length}
              </strong>
              <span>{step?.title}</span>
              <ChevronDown size={16} />
            </div>
            <select
              aria-label="요청 흐름 단계"
              value={activeStep}
              onChange={(event) => goTo(Number(event.target.value))}
            >
              {flow.map((s, i) => (
                <option key={s.id} value={i}>
                  {i + 1}/{flow.length} {s.title}
                </option>
              ))}
            </select>
            <div aria-hidden className={styles.progress}>
              {flow.map((s, i) => (
                <span key={s.id} data-filled={i <= activeStep} />
              ))}
            </div>
          </div>
          <Button
            aria-label="다음 단계"
            variant="outline"
            size="icon"
            disabled={activeStep === flow.length - 1}
            onClick={() => goTo(activeStep + 1)}
          >
            <ChevronRight aria-hidden />
          </Button>
        </div>
      </ArchDiagram>
      <div>
        <h3 className="mb-3 text-base font-semibold">단계별 요청 흐름</h3>
        <ol className={styles.steps}>
          {flow.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === activeStep ? "step" : undefined}
              >
                <span>{i + 1}</span>
                {s.title}
              </button>
            </li>
          ))}
        </ol>
        {step ? (
          <Card padding="md">
            <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h4 className="text-base font-semibold" aria-live="polite">
                <span className="mr-2 text-accent">
                  {activeStep + 1}/{flow.length}
                </span>
                {step.title}
              </h4>
              <Badge tone="accent" className="max-w-full whitespace-normal">
                {step.actor}
              </Badge>
            </div>

            <dl className="grid min-w-0 gap-4 sm:grid-cols-2 [&>div]:min-w-0">
              <div className="sm:col-span-2">
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                  <MapPin className="size-3.5" aria-hidden />이 단계에서 하는 일
                </dt>
                <dd className="text-sm leading-relaxed">{step.what}</dd>
              </div>

              <div>
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                  <ArrowDownRight className="size-3.5" aria-hidden />
                  데이터의 이동
                </dt>
                <dd className="text-sm leading-relaxed text-[var(--fg-muted)]">{step.data}</dd>
              </div>

              <div>
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                  <Code2 className="size-3.5" aria-hidden />
                  관련 코드 위치
                </dt>
                <dd className="font-mono text-xs leading-relaxed text-[var(--fg-muted)]">
                  {step.codeLocation}
                </dd>
              </div>

              <div className="sm:col-span-2 rounded-[var(--radius)] border border-[var(--warn-border)] bg-[var(--warn-subtle)] p-3.5">
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--warn)]">
                  <AlertTriangle className="size-3.5" aria-hidden />
                  여기서 생기는 문제
                </dt>
                <dd className="text-sm leading-relaxed text-[var(--fg)]">{step.failure}</dd>
              </div>
            </dl>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
