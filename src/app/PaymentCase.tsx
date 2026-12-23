"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Monitor,
  Server,
  CreditCard,
  CheckCircle2,
  CircleAlert,
  RotateCcw,
  Timer,
  ScanSearch,
  Send,
} from "lucide-react";
import styles from "./home.module.css";

const answers = {
  retry: {
    title: "같은 주문에 두 번 청구될 수 있어요.",
    detail:
      "응답이 늦어도 첫 결제는 이미 승인됐을 수 있습니다. 새 결제 요청을 보내기 전에 기존 주문의 승인 상태부터 확인하세요.",
    status: "새 결제 요청 · 중복 청구 위험",
    Icon: CircleAlert,
  },
  check: {
    title: "먼저 결제사에서 승인 상태를 조회합니다.",
    detail:
      "결과가 불분명하면 화면에 ‘확인 중’으로 표시합니다. 재시도할 때는 결제사가 같은 키로 보낸 요청을 한 번만 처리하는지 확인합니다.",
    status: "기존 결제 조회 · 승인 확인",
    Icon: CheckCircle2,
  },
};

export function PaymentCase() {
  const [choice, setChoice] = useState<keyof typeof answers | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (choice) feedback.current?.scrollIntoView({ block: "nearest" });
  }, [choice]);
  const answer = choice && answers[choice];
  const StatusIcon = answer ? answer.Icon : Timer;
  return (
    <section className={styles.exercise} aria-labelledby="case-heading" data-answer={choice}>
      <div className="flex min-h-7 items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-accent">
          <ScanSearch size={17} aria-hidden />
          판단 연습 · 결제 요청
        </span>
        {answer && (
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-accent"
            onClick={() => setChoice(null)}
          >
            <RotateCcw size={14} aria-hidden />
            다시 풀기
          </button>
        )}
      </div>
      <h2
        id="case-heading"
        className="mt-2 text-xl font-bold leading-snug tracking-tight sm:text-2xl"
      >
        결제 응답이 없으면 다시 요청할까요?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-fg-muted">
        AI가 짠 코드는 응답이 늦으면 자동으로 세 번 더 요청합니다. 첫 결제가 이미 승인됐다면 어떻게
        될까요?
      </p>
      <div className={styles.flow}>
        <div className={styles.nodes}>
          <div>
            <Monitor aria-hidden />
            주문 화면
          </div>
          <ArrowRight aria-label="결제 요청" />
          <div>
            <Server aria-hidden />
            주문 서버
          </div>
          <ArrowRight aria-label="결제 요청 전달" />
          <div>
            <CreditCard aria-hidden />
            결제사
          </div>
        </div>
        <div className={styles.response}>
          {choice !== "retry" && <ArrowLeft aria-hidden />}
          <span>
            <StatusIcon size={15} aria-hidden />
            {answer ? answer.status : "응답 대기 시간 초과"}
          </span>
          {choice === "retry" && <ArrowRight aria-hidden />}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="결제 응답이 없을 때 할 일">
        <button
          type="button"
          data-choice="retry"
          className={styles.choice}
          aria-pressed={choice === "retry"}
          onClick={() => setChoice("retry")}
        >
          <Send aria-hidden />
          바로 재요청
        </button>
        <button
          type="button"
          data-choice="check"
          className={styles.choice}
          aria-pressed={choice === "check"}
          onClick={() => setChoice("check")}
        >
          <ScanSearch aria-hidden />
          승인 내역 조회
        </button>
      </div>
      <div ref={feedback} role="status" aria-live="polite" className="scroll-mb-4">
        {answer && (
          <div className={styles.feedback}>
            <strong>{answer.title}</strong>
            <p>{answer.detail}</p>
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.8125rem] font-medium text-accent">
        <Link
          href="/backend/request-response#diagram"
          className="inline-flex items-center gap-1 hover:underline"
        >
          요청 흐름 보기 <ArrowRight size={15} aria-hidden />
        </Link>
        <Link
          href="/glossary#idempotency"
          className="inline-flex items-center gap-1 hover:underline"
        >
          멱등성 알아보기 <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
