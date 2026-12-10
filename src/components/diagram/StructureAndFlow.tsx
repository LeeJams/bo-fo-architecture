"use client";

import * as React from "react";
import { AlertTriangle, ArrowDownRight, Code2, MapPin } from "lucide-react";
import type { DiagramModel, FlowStep } from "@/content/types";
import { cn } from "@/lib/utils";
import { ArchDiagram } from "./ArchDiagram";

interface StructureAndFlowProps {
  model: DiagramModel;
  flow: FlowStep[];
  title: string;
}

/**
 * Holds the shared "which step am I on" state so selecting a step in the
 * list highlights the matching node in the diagram above it.
 */
export function StructureAndFlow({ model, flow, title }: StructureAndFlowProps) {
  const [activeStep, setActiveStep] = React.useState(0);
  const step = flow[activeStep];

  return (
    <div className="space-y-7">
      <ArchDiagram model={model} activeNodeId={step?.highlight} title={title} />

      <div>
        <h3 className="mb-1 text-base font-semibold">단계별 요청 흐름</h3>
        <p className="mb-4 text-sm text-[var(--fg-muted)]">
          주문 생성 요청이 어떤 순서로 처리되는지 단계를 눌러 확인하세요. 선택한
          단계의 구성 요소가 위 구조도에서 강조됩니다.
        </p>

        {/* step rail */}
        <ol className="scrollbar-thin mb-4 flex gap-2 overflow-x-auto pb-2">
          {flow.map((s, i) => (
            <li key={s.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setActiveStep(i)}
                aria-current={i === activeStep ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-[var(--radius)] border px-3 py-2 text-left text-[0.875rem] font-medium transition-colors",
                  i === activeStep
                    ? "border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--fg)]"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full text-[0.75rem] font-semibold",
                    i === activeStep
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "bg-[var(--bg-inset)] text-[var(--fg-muted)]",
                  )}
                >
                  {i + 1}
                </span>
                {s.title}
              </button>
            </li>
          ))}
        </ol>

        {step ? (
          <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
            <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h4 className="text-base font-semibold">
                {activeStep + 1}. {step.title}
              </h4>
              <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
                {step.actor}
              </span>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                  <MapPin className="size-3.5" aria-hidden />
                  이 단계에서 하는 일
                </dt>
                <dd className="text-sm leading-relaxed">{step.what}</dd>
              </div>

              <div>
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                  <ArrowDownRight className="size-3.5" aria-hidden />
                  데이터의 이동
                </dt>
                <dd className="text-sm leading-relaxed text-[var(--fg-muted)]">
                  {step.data}
                </dd>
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
                <dd className="text-sm leading-relaxed text-[var(--fg)]">
                  {step.failure}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </div>
    </div>
  );
}
