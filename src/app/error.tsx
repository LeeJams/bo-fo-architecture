"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageShell } from "@/components/layout/PageShell";

/**
 * 렌더링 중 예외가 났을 때의 화면.
 *
 * 기술적인 메시지를 그대로 보여 주지 않습니다. 대신 지금 할 수 있는 일을
 * 먼저 제시하고, 원인 식별자는 접어서 제공합니다.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // 서버 로그로 보낼 수단이 없는 정적 사이트이므로 콘솔에만 남깁니다.
    console.error(error);
  }, [error]);

  return (
    <PageShell size="prose">
      <Card tone="bad" padding="lg">
        <h1 className="mb-3 flex items-center gap-2 text-xl font-bold tracking-tight">
          <TriangleAlert className="size-5 shrink-0 text-[var(--bad)]" aria-hidden />
          이 문서를 여는 중에 문제가 생겼습니다
        </h1>
        <p className="text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
          내용이 사라진 것은 아닙니다. 화면을 그리는 과정에서 오류가 났을 뿐이니,
          다시 시도해 보세요. 그래도 같은 화면이 나온다면 다른 페이지에서 이어
          보셔도 됩니다 — 학습 진도는 이 브라우저에 그대로 남아 있습니다.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="primary" onClick={reset}>
            <RefreshCw aria-hidden />
            다시 시도
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/backend">아키텍처 목록으로</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/">홈으로</Link>
          </Button>
        </div>

        {error.digest ? (
          <details className="mt-5 text-sm">
            <summary className="cursor-pointer text-[var(--fg-muted)]">
              오류 식별자 보기
            </summary>
            <code className="mt-2 block break-all rounded-[var(--radius)] bg-[var(--bg-inset)] p-3 font-mono text-xs">
              {error.digest}
            </code>
          </details>
        ) : null}
      </Card>
    </PageShell>
  );
}
