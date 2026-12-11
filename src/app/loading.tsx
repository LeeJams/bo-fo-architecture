import { Skeleton } from "@/components/layout/Skeleton";
import { PageShell } from "@/components/layout/PageShell";

export default function Loading() {
  return (
    <PageShell>
      {/* 읽어 주는 상태. 시각적 자리표시자는 aria-hidden 입니다. */}
      <p role="status" aria-live="polite" className="sr-only">
        문서를 불러오는 중입니다.
      </p>

      <Skeleton className="mb-4 h-6 w-56" />
      <Skeleton className="mb-3 h-11 w-[22rem] max-w-full" />
      <Skeleton className="mb-2 h-5 w-full" />
      <Skeleton className="mb-2 h-5 w-[92%]" />
      <Skeleton className="mb-8 h-5 w-[78%]" />

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>

      <Skeleton className="mb-3 h-7 w-48" />
      <Skeleton className="mb-2 h-5 w-full" />
      <Skeleton className="mb-2 h-5 w-[88%]" />
      <Skeleton className="h-64 w-full" />
    </PageShell>
  );
}
