"use client";

import type { ReactNode } from "react";
import { ArrowUp, CodeXml, Layers, SlidersHorizontal } from "lucide-react";
import { useDisclosure } from "@/lib/use-disclosure";
import { cn } from "@/lib/utils";

const methods = [
  {
    id: "presets",
    title: "추천 조합",
    description: "질문으로 찾는 비교 주제",
    Icon: Layers,
  },
  {
    id: "picker",
    title: "직접 고르기",
    description: "원하는 주제 2~3개 선택",
    Icon: SlidersHorizontal,
  },
  {
    id: "code-comparison",
    title: "코드로 비교",
    description: "같은 기능, 다른 구현 방식",
    Icon: CodeXml,
  },
] as const;

interface ComparePanelsProps {
  initial: string;
  presets: ReactNode;
  picker: ReactNode;
  frontend: ReactNode;
  backend: ReactNode;
  result: ReactNode;
}

export function ComparePanels({
  initial,
  presets,
  picker,
  frontend,
  backend,
  result,
}: ComparePanelsProps) {
  const { active, select } = useDisclosure(initial);
  const code = active === "same-screen" || active === "same-requirement";
  const current = code
    ? "code-comparison"
    : active === "result" && result
      ? "result"
      : methods.some((m) => m.id === active)
        ? active
        : "presets";
  const showFrontend = frontend && (!backend || active === "same-screen");
  const showResult = current === "result" && !!result;

  return (
    <>
      {result && (
        <div id="result" tabIndex={-1} hidden={!showResult} className="focus:outline-none">
          {showResult && result}
        </div>
      )}
      <div hidden={showResult}>
        {result && (
          <a
            href="#result"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            선택한 비교 결과 보기
          </a>
        )}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
          {methods.map(({ id, title, description, Icon }) => {
            const open = current === id;
            return (
              <button
                key={id}
                type="button"
                id={id}
                aria-label={title}
                aria-describedby={`${id}-summary`}
                aria-pressed={open}
                aria-controls={`${id}-panel`}
                onClick={() => {
                  if (!open) select(id);
                }}
                className={cn(
                  "group row-start-1 flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border px-1 py-3 text-center transition-colors sm:grid sm:grid-cols-[auto_1fr] sm:gap-x-3 sm:gap-y-1 sm:p-4 sm:text-left",
                  open
                    ? "border-accent bg-accent-subtle"
                    : "border-border bg-bg-elevated hover:border-accent-border hover:shadow-sm",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg sm:row-span-2 sm:size-10",
                    open ? "bg-accent text-accent-fg" : "bg-accent-subtle text-accent",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <span
                  className={cn(
                    "text-[0.8125rem] font-bold group-hover:text-accent sm:text-base",
                    open && "text-accent",
                  )}
                >
                  {title}
                </span>
                <span
                  id={`${id}-summary`}
                  className="sr-only text-sm leading-relaxed text-fg-muted sm:not-sr-only sm:col-start-2"
                >
                  {description}
                </span>
              </button>
            );
          })}
          {methods.map(({ id, title }) => {
            const open = current === id;
            return (
              <section
                key={id}
                id={`${id}-panel`}
                aria-labelledby={id}
                hidden={!open}
                className="col-span-3 row-start-2 min-w-0 animate-fade-in pb-3 pt-5"
              >
                {id === "presets" && open && presets}
                {id === "picker" && picker}
                {id === "code-comparison" && open && (
                  <>
                    {frontend && backend && (
                      <div className="mb-4 flex items-center gap-2 text-sm font-medium">
                        {[
                          {
                            id: "same-requirement",
                            label: "백엔드 예제",
                            selected: !showFrontend,
                          },
                          {
                            id: "same-screen",
                            label: "프론트엔드 예제",
                            selected: !!showFrontend,
                          },
                        ].map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={item.selected}
                            onClick={() => !item.selected && select(item.id, id)}
                            className={cn(
                              "rounded-full border px-3 py-2",
                              item.selected
                                ? "border-accent bg-accent text-accent-fg"
                                : "border-border text-fg-muted hover:border-accent-border",
                            )}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    )}
                    {showFrontend ? frontend : backend}
                  </>
                )}
                {open && (
                  <button
                    type="button"
                    className="mt-5 flex w-full items-center justify-center gap-1.5 border-t border-border py-3 text-sm font-medium text-accent hover:bg-accent-subtle"
                    onClick={() => {
                      document.getElementById(id)?.scrollIntoView({ block: "start" });
                      document.getElementById(id)?.focus({ preventScroll: true });
                    }}
                  >
                    {title} 맨 위로 <ArrowUp className="size-4" aria-hidden />
                  </button>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
