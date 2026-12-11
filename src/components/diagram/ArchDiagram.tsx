"use client";

import * as React from "react";
import { ArrowRight, Info, Table2, X } from "lucide-react";
import type {
  DiagramEdge,
  DiagramModel,
  DiagramNode,
  NodeKind,
} from "@/content/types";
import { cardVariants } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ── geometry ─────────────────────────────────────────────
   One fixed viewBox keeps the SVG arrow layer and the HTML
   label layer on the same coordinate system, so they line up
   at any width without measuring the DOM. */
const VB_W = 1000;
const ROW_H = 150;
const BOX_PAD_X = 22;
const BOX_PAD_Y = 26;

const KIND_STYLE: Record<NodeKind, { box: string; chip: string; label: string }> = {
  inbound: {
    box: "border-[var(--d-inbound)] bg-[var(--d-inbound-bg)]",
    chip: "bg-[var(--d-inbound)]",
    label: "인바운드",
  },
  core: {
    box: "border-[var(--d-core)] bg-[var(--d-core-bg)]",
    chip: "bg-[var(--d-core)]",
    label: "코어",
  },
  domain: {
    box: "border-[var(--d-domain)] bg-[var(--d-domain-bg)]",
    chip: "bg-[var(--d-domain)]",
    label: "도메인",
  },
  outbound: {
    box: "border-[var(--d-outbound)] bg-[var(--d-outbound-bg)]",
    chip: "bg-[var(--d-outbound)]",
    label: "아웃바운드",
  },
  external: {
    box: "border-[var(--d-external)] bg-[var(--d-external-bg)] border-dashed",
    chip: "bg-[var(--d-external)]",
    label: "외부",
  },
  store: {
    box: "border-[var(--d-external)] bg-[var(--d-external-bg)]",
    chip: "bg-[var(--d-external)]",
    label: "저장소",
  },
};

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function rectOf(node: DiagramNode, cols: number): Rect {
  const cellW = VB_W / cols;
  const span = node.colSpan ?? 1;
  return {
    x: node.col * cellW + BOX_PAD_X,
    y: node.row * ROW_H + BOX_PAD_Y,
    w: cellW * span - BOX_PAD_X * 2,
    h: ROW_H - BOX_PAD_Y * 2,
  };
}

/** Orthogonal route between two boxes: straight when aligned, elbow otherwise. */
function routeOf(a: Rect, b: Rect) {
  const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };

  const vertical = Math.abs(ac.x - bc.x) < 4;
  const horizontal = Math.abs(ac.y - bc.y) < 4;

  if (vertical) {
    const down = bc.y > ac.y;
    const from = { x: ac.x, y: down ? a.y + a.h : a.y };
    const to = { x: bc.x, y: down ? b.y : b.y + b.h };
    return { d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`, mid: { x: ac.x, y: (from.y + to.y) / 2 } };
  }

  if (horizontal) {
    const right = bc.x > ac.x;
    const from = { x: right ? a.x + a.w : a.x, y: ac.y };
    const to = { x: right ? b.x : b.x + b.w, y: bc.y };
    return { d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`, mid: { x: (from.x + to.x) / 2, y: ac.y } };
  }

  // Elbow: leave horizontally, then turn toward the target row.
  const right = bc.x > ac.x;
  const down = bc.y > ac.y;
  const from = { x: right ? a.x + a.w : a.x, y: ac.y };
  const corner = { x: bc.x, y: ac.y };
  const to = { x: bc.x, y: down ? b.y : b.y + b.h };
  return {
    d: `M ${from.x} ${from.y} L ${corner.x} ${corner.y} L ${to.x} ${to.y}`,
    mid: { x: (from.x + corner.x) / 2, y: ac.y },
  };
}

interface ArchDiagramProps {
  model: DiagramModel;
  /** Node id highlighted by the flow stepper, if any. */
  activeNodeId?: string;
  title: string;
}

export function ArchDiagram({ model, activeNodeId, title }: ArchDiagramProps) {
  const [view, setView] = React.useState<"runtime" | "dependency">("runtime");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [showTable, setShowTable] = React.useState(false);

  const nodeById = React.useMemo(
    () => new Map(model.nodes.map((n) => [n.id, n])),
    [model.nodes],
  );

  const edges: DiagramEdge[] =
    view === "runtime" ? model.runtimeEdges : model.dependencyEdges;

  const vbH = model.rows * ROW_H;
  const selectedNode = selected ? nodeById.get(selected) : null;
  const highlighted = selected ?? activeNodeId ?? null;

  const describedById = `${title.replace(/\s/g, "-")}-diagram-desc`;

  return (
    <div className="space-y-4">
      {/* ── controls ─────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="radiogroup"
          aria-label="다이어그램에 표시할 화살표"
          className="inline-flex rounded-[var(--radius)] bg-[var(--bg-inset)] p-1"
        >
          {(
            [
              { id: "runtime", label: "실행 흐름" },
              { id: "dependency", label: "의존성 방향" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={view === option.id}
              onClick={() => setView(option.id)}
              className={cn(
                "rounded-[calc(var(--radius)-2px)] px-3 py-1.5 text-sm font-medium transition-colors",
                view === option.id
                  ? "bg-[var(--bg-elevated)] text-[var(--fg)] shadow-[var(--shadow-sm)]"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          aria-expanded={showTable}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border-strong)] px-3 py-1.5 text-sm text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
        >
          <Table2 className="size-3.5" aria-hidden />
          {showTable ? "표 닫기" : "표로 보기"}
        </button>
      </div>

      <p className="flex gap-2 rounded-[var(--radius)] border border-[var(--info-border)] bg-[var(--info-subtle)] px-3.5 py-3 text-[0.875rem] leading-relaxed text-[var(--fg)]">
        <Info className="mt-0.5 size-4 shrink-0 text-[var(--info)]" aria-hidden />
        <span>{view === "runtime" ? model.runtimeNote : model.dependencyNote}</span>
      </p>

      {/* ── diagram (md and up) ──────────────────────────── */}
      <div className="hidden md:block">
        <div
          className={cn(
            cardVariants({ tone: "subtle" }),
            "relative w-full overflow-hidden p-2",
          )}
          role="img"
          aria-label={`${title} 구조도`}
          aria-describedby={describedById}
        >
          <svg
            viewBox={`0 0 ${VB_W} ${vbH}`}
            className="block h-auto w-full"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <marker
                id="arrow-runtime"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)" />
              </marker>
              <marker
                id="arrow-dependency"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--d-core)" />
              </marker>
              <marker
                id="arrow-async"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--d-outbound)" />
              </marker>
            </defs>

            {/* group outlines */}
            {model.groups?.map((group) => {
              const cellW = VB_W / model.cols;
              const x = group.fromCol * cellW + 8;
              const y = group.fromRow * ROW_H + 10;
              const w = (group.toCol - group.fromCol + 1) * cellW - 16;
              const h = (group.toRow - group.fromRow + 1) * ROW_H - 20;
              return (
                <g key={group.label}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={14}
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth={1.5}
                    strokeDasharray="7 5"
                  />
                  <text
                    x={x + 10}
                    y={y + 18}
                    fontSize={13}
                    fill="var(--fg-subtle)"
                    fontFamily="var(--font-sans)"
                  >
                    {group.label}
                  </text>
                </g>
              );
            })}

            {/* edges */}
            {edges.map((edge, i) => {
              const a = nodeById.get(edge.from);
              const b = nodeById.get(edge.to);
              if (!a || !b) return null;
              const route = routeOf(rectOf(a, model.cols), rectOf(b, model.cols));
              const isAsync = edge.kind === "async";
              const isDep = edge.kind === "dependency";
              const stroke = isAsync
                ? "var(--d-outbound)"
                : isDep
                  ? "var(--d-core)"
                  : "var(--accent)";
              const dim =
                highlighted !== null &&
                edge.from !== highlighted &&
                edge.to !== highlighted;

              return (
                <g key={`${edge.from}-${edge.to}-${i}`} opacity={dim ? 0.28 : 1}>
                  <path
                    d={route.d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={2}
                    strokeDasharray={isDep || isAsync ? "7 5" : undefined}
                    markerEnd={`url(#arrow-${isAsync ? "async" : isDep ? "dependency" : "runtime"})`}
                  />
                  {edge.label ? (
                    <text
                      x={route.mid.x}
                      y={route.mid.y - 7}
                      fontSize={12.5}
                      textAnchor="middle"
                      fill="var(--fg-muted)"
                      fontFamily="var(--font-sans)"
                      paintOrder="stroke"
                      stroke="var(--bg-subtle)"
                      strokeWidth={5}
                      strokeLinejoin="round"
                    >
                      {edge.label}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>

          {/* label layer: same percentage coordinate system as the SVG above */}
          <div className="absolute inset-2">
            {model.nodes.map((node) => {
              const r = rectOf(node, model.cols);
              const isActive = highlighted === node.id;
              const style = KIND_STYLE[node.kind];
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() =>
                    setSelected((cur) => (cur === node.id ? null : node.id))
                  }
                  aria-pressed={selected === node.id}
                  style={{
                    left: `${(r.x / VB_W) * 100}%`,
                    top: `${(r.y / vbH) * 100}%`,
                    width: `${(r.w / VB_W) * 100}%`,
                    height: `${(r.h / vbH) * 100}%`,
                  }}
                  className={cn(
                    "absolute flex flex-col items-center justify-center gap-0.5 rounded-[var(--radius)] border-2 px-2 text-center transition-all",
                    style.box,
                    isActive
                      ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-subtle)]"
                      : "hover:brightness-[0.97] dark:hover:brightness-125",
                  )}
                >
                  <span className="text-[0.875rem] font-semibold leading-tight text-[var(--fg)]">
                    {node.label}
                  </span>
                  {node.sublabel ? (
                    <span className="text-[0.75rem] leading-tight text-[var(--fg-muted)]">
                      {node.sublabel}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── stacked layout for small screens ─────────────── */}
      <ul className="space-y-2 md:hidden">
        {model.nodes.map((node) => {
          const style = KIND_STYLE[node.kind];
          const isActive = highlighted === node.id;
          return (
            <li key={node.id}>
              <button
                type="button"
                onClick={() => setSelected((cur) => (cur === node.id ? null : node.id))}
                aria-pressed={selected === node.id}
                className={cn(
                  "flex w-full items-center gap-3 rounded-[var(--radius)] border-2 p-3 text-left transition-colors",
                  style.box,
                  isActive && "ring-2 ring-[var(--accent)]",
                )}
              >
                <span
                  className={cn("size-2.5 shrink-0 rounded-full", style.chip)}
                  aria-hidden
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[var(--fg)]">
                    {node.label}
                  </span>
                  {node.sublabel ? (
                    <span className="block text-xs text-[var(--fg-muted)]">
                      {node.sublabel}
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 text-[0.75rem] text-[var(--fg-subtle)]">
                  {style.label}
                </span>
              </button>
            </li>
          );
        })}
        <li className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--fg-muted)]">
          <strong className="font-semibold text-[var(--fg)]">
            {view === "runtime" ? "실행 흐름" : "의존성 방향"}
          </strong>
          <ul className="mt-2 space-y-1">
            {edges.map((edge, i) => (
              <li key={i} className="flex flex-wrap items-center gap-1.5">
                <span>{nodeById.get(edge.from)?.label ?? edge.from}</span>
                <ArrowRight className="size-3 shrink-0" aria-hidden />
                <span>{nodeById.get(edge.to)?.label ?? edge.to}</span>
                {edge.label ? (
                  <span className="text-[var(--fg-subtle)]">({edge.label})</span>
                ) : null}
              </li>
            ))}
          </ul>
        </li>
      </ul>

      {/* ── node detail ──────────────────────────────────── */}
      {selectedNode ? (
        <div className="rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-4">
          <div className="mb-1.5 flex items-start gap-2">
            <h4 className="flex-1 text-sm font-semibold text-[var(--fg)]">
              {selectedNode.label}
              {selectedNode.sublabel ? (
                <span className="ml-2 font-normal text-[var(--fg-muted)]">
                  {selectedNode.sublabel}
                </span>
              ) : null}
            </h4>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="설명 닫기"
              className="rounded p-0.5 text-[var(--fg-subtle)] hover:text-[var(--fg)]"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <p className="text-[0.875rem] leading-relaxed text-[var(--fg)]">
            {selectedNode.detail}
          </p>
        </div>
      ) : (
        <p className="text-xs text-[var(--fg-subtle)]">
          구성 요소를 누르면 역할 설명이 나타납니다. 키보드로는 Tab으로 이동한 뒤
          Enter 또는 Space를 누르세요.
        </p>
      )}

      {/* ── text alternative ─────────────────────────────── */}
      <p id={describedById} className="sr-only">
        {model.altText}
      </p>

      {showTable ? (
        <div className="scrollbar-thin overflow-x-auto rounded-[var(--radius)] border border-[var(--border)]">
          <table className="w-full min-w-[34rem] border-collapse text-left text-[0.875rem]">
            <caption className="sr-only">
              {title} 구성 요소와 연결 관계를 표로 정리한 내용입니다.
            </caption>
            <thead>
              <tr className="bg-[var(--bg-subtle)]">
                <th scope="col" className="px-3 py-2 font-semibold">
                  구성 요소
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  분류
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  역할
                </th>
              </tr>
            </thead>
            <tbody>
              {model.nodes.map((node) => (
                <tr key={node.id} className="border-t border-[var(--border)]">
                  <th scope="row" className="px-3 py-2.5 align-top font-medium">
                    {node.label}
                  </th>
                  <td className="whitespace-nowrap px-3 py-2.5 align-top text-[var(--fg-muted)]">
                    {KIND_STYLE[node.kind].label}
                  </td>
                  <td className="px-3 py-2.5 align-top leading-relaxed text-[var(--fg-muted)]">
                    {node.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
