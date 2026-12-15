"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 한 줄 입력칸.
 *
 * 전역 `:focus-visible` 이 바깥선을 그려 주지만, 입력칸은 테두리가 이미
 * 있어서 바깥선만으로는 어디에 초점이 있는지 약하게 보입니다. 테두리 색까지
 * 함께 바꿔 둡니다.
 */
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--fg)] transition-colors",
      "placeholder:text-[var(--fg-subtle)]",
      "focus-visible:border-[var(--accent)]",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

interface SearchFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type"> {
  value: string;
  onValueChange: (next: string) => void;
  /** 지우기 단추의 접근성 이름. */
  clearLabel?: string;
}

/**
 * 돋보기와 지우기 단추가 붙은 검색칸.
 *
 * 목록 두 곳(아키텍처·용어 사전)이 같은 일을 하는데 한쪽에만 지우기 단추가
 * 있었습니다. 같은 동작은 같은 모양이어야 해서 한 컴포넌트로 묶습니다.
 */
export function SearchField({
  value,
  onValueChange,
  clearLabel = "검색어 지우기",
  className,
  ...props
}: SearchFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  return (
    <div className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--fg-subtle)]"
        aria-hidden
      />
      <Input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        className={cn(
          "pl-10 text-base sm:text-sm",
          // 지우기 단추 자리를 늘 비워 둡니다. 글자를 넣는 순간 단추가 나타나며
          // 글자가 밀리면, 쓰는 동안 글자가 흔들려 보입니다.
          "pr-10",
          // 브라우저가 기본으로 붙이는 X 는 모양이 제각각이라 숨깁니다.
          "[&::-webkit-search-cancel-button]:appearance-none",
        )}
        {...props}
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onValueChange("");
            inputRef.current?.focus();
          }}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-[calc(var(--radius)-4px)] p-2.5 text-[var(--fg-subtle)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
        >
          <X className="size-4" aria-hidden />
          <span className="sr-only">{clearLabel}</span>
        </button>
      ) : null}
    </div>
  );
}
