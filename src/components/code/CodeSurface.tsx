"use client";

import * as React from "react";
import { Check, Copy, Highlighter, WrapText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FilePath } from "./FilePath";

interface CodeSurfaceProps {
  /** Pre-highlighted HTML from lib/shiki. */
  html: string;
  /** Raw source, used by the copy button. */
  raw: string;
  filename?: string;
  langLabel?: string;
  /** 강조한 줄이 어떤 원리를 보여 주는지 설명합니다. */
  highlightNote?: string;
  className?: string;
}

/**
 * Renders already-highlighted code with a copy button.
 *
 * Highlighting happens on the server so no highlighter ships to the browser;
 * this component handles copying and line wrapping.
 */
export function CodeSurface({
  html,
  raw,
  filename,
  langLabel,
  highlightNote,
  className,
}: CodeSurfaceProps) {
  const [wrap, setWrap] = React.useState(true);
  const [status, setStatus] = React.useState<"idle" | "copied" | "failed">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const copied = status === "copied";

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  /**
   * 클립보드 API가 막힌 환경(권한 거부, 비보안 컨텍스트)을 위한 대체 경로.
   * 화면 밖 textarea를 만들어 선택한 뒤 execCommand로 복사합니다.
   */
  function copyFallback(text: string): boolean {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    const previous = document.activeElement;
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    return ok;
  }

  function settle(next: "copied" | "failed") {
    setStatus(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2400);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(raw);
      settle("copied");
    } catch {
      // 복사가 막혔다면 조용히 실패하지 않고, 대체 경로를 쓰거나
      // 직접 선택해야 한다는 사실을 알려 줍니다.
      settle(copyFallback(raw) ? "copied" : "failed");
    }
  }

  return (
    <figure
      className={cn(
        "overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)]",
        className,
      )}
    >
      <figcaption className="flex flex-wrap items-center gap-2 border-b border-border bg-bg-elevated px-3 py-2.5">
        {filename && (
          <code className="min-w-0 flex-[1_1_18rem] font-mono text-xs font-semibold leading-relaxed text-fg [word-break:normal]">
            <FilePath path={filename} />
          </code>
        )}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5 max-sm:w-full">
          {langLabel && (
            <span className="mr-auto font-mono text-[0.74rem] uppercase text-fg-muted sm:mr-1">
              {langLabel}
            </span>
          )}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-pressed={wrap}
            onClick={() => setWrap(!wrap)}
            className="gap-1.5 px-2 text-xs aria-pressed:bg-accent-subtle aria-pressed:text-accent"
          >
            <WrapText aria-hidden />
            줄바꿈
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={copy}
            className="gap-1.5 border-border px-2 text-xs text-fg-muted hover:text-fg"
          >
            {copied ? <Check className="text-good" aria-hidden /> : <Copy aria-hidden />}
            <span aria-live="polite">{copied ? "복사됨" : "복사"}</span>
          </Button>
        </div>
      </figcaption>

      {status === "failed" ? (
        <p
          role="status"
          className="border-b border-[var(--warn-border)] bg-[var(--warn-subtle)] px-3 py-1.5 text-xs text-[var(--fg-muted)]"
        >
          브라우저가 클립보드 접근을 막았습니다. 코드를 직접 선택해 복사해 주세요.
        </p>
      ) : null}

      {highlightNote ? (
        /*
         * 강조 색과 같은 색을 쓴 설명 띠입니다. 코드 위에 두어, 색을 보기 전에
         * 무엇을 보라는 것인지 먼저 읽게 합니다.
         */
        <p className="flex gap-2 border-b border-[var(--border)] bg-[var(--accent-subtle)] px-3 py-2 text-xs leading-relaxed shadow-[inset_3px_0_0_var(--accent)]">
          <Highlighter className="mt-0.5 size-3.5 shrink-0 text-[var(--accent)]" aria-hidden />
          <span>
            <span className="font-semibold text-[var(--accent)]">핵심 코드</span>
            <span className="text-[var(--fg-muted)]"> — {highlightNote}</span>
          </span>
        </p>
      ) : null}

      <div
        className="code-source scrollbar-thin overflow-x-auto py-2"
        data-wrap={wrap}
        /* Keyboard users need to be able to scroll the code region. */
        tabIndex={wrap ? undefined : 0}
        role="region"
        aria-label={filename ? `${filename} 코드` : "코드"}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}
