import { cn } from "@/lib/utils";

/**
 * 로딩 자리표시자.
 *
 * `prefers-reduced-motion` 이 켜져 있으면 깜빡임을 멈춥니다. 움직임 없이도
 * "여기에 내용이 들어온다"는 것은 모양만으로 전달됩니다.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[var(--radius)] bg-[var(--bg-inset)] motion-reduce:animate-none",
        className,
      )}
      aria-hidden
    />
  );
}
