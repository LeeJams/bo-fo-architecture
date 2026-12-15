"use client";

import { Fragment, type ReactNode } from "react";
import { ArrowUp, ChevronDown, CodeXml, Layers, SlidersHorizontal } from "lucide-react";
import { useDisclosure } from "@/lib/use-disclosure";
import { cn } from "@/lib/utils";

const methods = [
  {
    id: "presets",
    title: "추천 조합",
    description: "자주 헷갈리는 조합을 골라 보세요.",
    Icon: Layers,
  },
  {
    id: "picker",
    title: "직접 고르기",
    description: "원하는 주제 2~3개를 비교하세요.",
    Icon: SlidersHorizontal,
  },
  {
    id: "code-comparison",
    title: "코드로 비교",
    description: "같은 기능을 구현한 코드를 보세요.",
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
  const current = code ? "code-comparison" : active;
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
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
          {methods.map(({ id, title, description, Icon }) => {
            const open = current === id;
            return (
              <Fragment key={id}>
                <button
                  type="button"
                  id={id}
                  aria-label={title}
                  aria-describedby={`${id}-summary`}
                  aria-expanded={open}
                  aria-controls={`${id}-panel`}
                  onClick={() => select(open ? "" : id, id)}
                  className={cn(
                    "group grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 rounded-lg border p-4 text-left transition-colors md:row-start-1 md:grid-cols-[1fr_auto] md:gap-y-2 md:p-5",
                    open
                      ? "border-accent bg-accent-subtle"
                      : "border-border bg-bg-elevated hover:border-accent-border hover:shadow-sm",
                  )}
                >
                  <span
                    className={cn(
                      "row-span-2 flex size-10 items-center justify-center rounded-xl md:row-span-1 md:mb-2",
                      open ? "bg-accent text-accent-fg" : "bg-accent-subtle text-accent",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span
                    className={cn(
                      "text-lg font-bold group-hover:text-accent md:col-span-2 md:text-xl",
                      open && "text-accent",
                    )}
                  >
                    {title}
                  </span>
                  <span
                    id={`${id}-summary`}
                    className="text-sm leading-relaxed text-fg-muted md:col-span-2"
                  >
                    {description}
                  </span>
                  <ChevronDown
                    className={cn(
                      "col-start-3 row-span-2 row-start-1 size-5 text-fg-subtle transition-transform md:col-start-2 md:row-span-1 md:row-start-1 md:self-center md:mb-2",
                      open && "rotate-180 text-accent",
                    )}
                    aria-hidden
                  />
                </button>
                <section
                  id={`${id}-panel`}
                  aria-labelledby={id}
                  hidden={!open}
                  className="min-w-0 animate-fade-in pb-3 pt-2 md:col-span-3 md:row-start-2 md:pt-4"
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
                        select("", id);
                        document.getElementById(id)?.focus({ preventScroll: true });
                      }}
                    >
                      {title} 접기 <ArrowUp className="size-4" aria-hidden />
                    </button>
                  )}
                </section>
              </Fragment>
            );
          })}
        </div>
      </div>
    </>
  );
}
