"use client";

import * as React from "react";
import { ArrowRight, ChevronDown, ScanLine, Table2, X } from "lucide-react";
import type {
  DiagramEdge,
  DiagramModel,
  DiagramNode,
  EdgeKind,
  NodeKind,
  FlowStep,
} from "@/content/types";
import { diagramLayout } from "./diagramLayout";
import { nodeIcons } from "./nodeIcons";
import styles from "./diagram.module.css";

const kinds: Record<NodeKind, string> = {
  inbound: "인바운드",
  core: "코어",
  domain: "도메인",
  outbound: "아웃바운드",
  external: "외부",
  store: "저장소",
};
const relations: Record<EdgeKind, string> = {
  runtime: "실행",
  data: "데이터",
  async: "비동기",
  dependency: "의존",
};
const modes = [
  { id: "runtime", label: "실행 흐름" },
  { id: "dependency", label: "의존성 방향" },
] as const;
type Mode = (typeof modes)[number]["id"];

function tone(kind: NodeKind) {
  const color = kind === "store" ? "external" : kind;
  return { "--tone": `var(--d-${color})`, "--fill": `var(--d-${color}-bg)` } as React.CSSProperties;
}

function relates(edge: DiagramEdge, id?: string) {
  return edge.from === id || edge.to === id;
}

interface Props {
  model: DiagramModel;
  title: string;
  step: FlowStep;
  stepNumber: number;
  onPause: () => void;
  selected: string | null;
  onSelect: (id: string | null) => void;
  children: React.ReactNode;
}

export function ArchDiagram({
  model,
  title,
  step,
  stepNumber,
  onPause,
  selected,
  onSelect,
  children,
}: Props) {
  const [isolated, setIsolated] = React.useState(false);
  const [view, setView] = React.useState<Mode>("runtime");
  const [showTable, setShowTable] = React.useState(false);
  const id = React.useId();
  const nodes = React.useMemo(() => new Map(model.nodes.map((n) => [n.id, n])), [model.nodes]);
  const edges = view === "runtime" ? model.runtimeEdges : model.dependencyEdges;
  const layout = React.useMemo(() => diagramLayout(model, edges), [model, edges]);
  const current = selected ?? step.highlight;
  const focus = current ? nodes.get(current) : undefined;
  const following = view === "runtime" && !selected;
  const isolatedStep = following && isolated;
  function isLinked(e: DiagramEdge) {
    return following
      ? step.trace.some(([from, to]) => e.from === from && e.to === to)
      : relates(e, current);
  }
  const related = following
    ? step.trace.flatMap(([from, to]) => edges.filter((e) => e.from === from && e.to === to))
    : edges.filter(isLinked);
  const participants = new Set(related.flatMap((e) => [e.from, e.to]));
  function switchView(mode: Mode) {
    onPause();
    setView(mode);
  }
  const edgeKinds = [...new Set(edges.map((e) => e.kind))];
  const graph = React.useRef<HTMLDivElement>(null);
  const description = React.useRef<HTMLParagraphElement>(null);

  React.useEffect(() => {
    if (selected) description.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  function changeView(event: React.KeyboardEvent<HTMLButtonElement>) {
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = event.key === "Home" ? 0 : event.key === "End" ? 1 : view === "runtime" ? 1 : 0;
    switchView(modes[index].id);
    event.currentTarget.parentElement?.querySelectorAll("button")[index].focus();
  }

  function closeDetail() {
    graph.current
      ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      ?.focus({ preventScroll: true });
    onSelect(null);
  }

  return (
    <div className={styles.diagram}>
      <div className={styles.controls}>
        <div role="radiogroup" aria-label="다이어그램에 표시할 화살표" className={styles.modes}>
          {modes.map(({ id: mode, label }) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={mode === view}
              tabIndex={mode === view ? 0 : -1}
              onKeyDown={changeView}
              onClick={() => switchView(mode)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.tableButton}
          onClick={() => {
            onPause();
            setShowTable(!showTable);
          }}
          aria-expanded={showTable}
          aria-controls={id}
        >
          <Table2 size={16} aria-hidden />
          {showTable ? "표 닫기" : "표로 보기"}
        </button>
      </div>
      <details className={styles.note} key={view}>
        <summary>
          <span>{view === "runtime" ? model.runtimeHeading : model.dependencyHeading}</span>
          <ChevronDown size={17} aria-hidden />
        </summary>
        <p>{view === "runtime" ? model.runtimeNote : model.dependencyNote}</p>
      </details>
      <div
        className={styles.panel}
        id={id}
        onKeyDown={(e) => {
          if (e.key === "Escape" && selected && !showTable) closeDetail();
        }}
      >
        {showTable ? (
          <DiagramTables nodes={nodes} edges={edges} current={current} isLinked={isLinked} />
        ) : (
          <div data-diagram={view}>
            <div className={styles.guide}>
              {following ? (
                <button
                  className={styles.isolate}
                  type="button"
                  aria-pressed={isolated}
                  onClick={() => setIsolated(!isolated)}
                >
                  <ScanLine size={16} aria-hidden />이 단계만 보기
                </button>
              ) : (
                <span>{selected ? "선택한 요소의 모든 연결" : "참조하는 쪽 → 참조되는 쪽"}</span>
              )}
              <div className={styles.key}>
                {edgeKinds.map((kind) => (
                  <span key={kind} data-kind={kind}>
                    <i aria-hidden />
                    {relations[kind]}
                  </span>
                ))}
              </div>
            </div>
            <div
              ref={graph}
              className={styles.graph}
              style={{ "--rows": layout.rows } as React.CSSProperties}
              role="group"
              aria-label={title + " 구조도"}
              aria-describedby={id + "-desc"}
            >
              {model.groups?.map((g, i) => (
                <div
                  key={g.label}
                  aria-hidden
                  className={styles.boundary}
                  style={{ ...layout.groups?.[i], ...tone(g.tone) }}
                >
                  <span title={g.label}>{g.shortLabel}</span>
                </div>
              ))}
              <svg
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                preserveAspectRatio="none"
                aria-hidden="true"
                focusable="false"
              >
                <defs>
                  {edgeKinds.map((kind) => (
                    <marker
                      key={kind}
                      id={id + kind}
                      data-kind={kind}
                      viewBox="0 0 10 10"
                      refX="10"
                      refY="5"
                      markerWidth="4.5"
                      markerHeight="4.5"
                      orient="auto"
                    >
                      <path d="M0 0 10 5 0 10 2.5 5Z" fill="var(--line)" />
                    </marker>
                  ))}
                </defs>
                {layout.paths
                  .toSorted((a, b) => Number(isLinked(a.edge)) - Number(isLinked(b.edge)))
                  .map(({ edge, points }) => {
                    const path = points
                      .map(({ x, y }, i) => (i ? "L" : "M") + x + " " + y)
                      .join(" ");
                    const active = isLinked(edge);
                    if (isolatedStep && !active) return null;
                    return (
                      <g
                        key={edge.from + "-" + edge.to}
                        data-kind={edge.kind}
                        data-from={edge.from}
                        data-to={edge.to}
                        data-linked={active}
                        data-travel={active && following && edge.kind === "async"}
                        opacity={current && !active ? 0.6 : 1}
                      >
                        <title>{`${nodes.get(edge.from)?.label} → ${nodes.get(edge.to)?.label} · ${edge.label ?? relations[edge.kind]}`}</title>
                        <path
                          d={path}
                          stroke="var(--bg-elevated)"
                          strokeWidth="5"
                          vectorEffect="non-scaling-stroke"
                        />
                        <path
                          d={path}
                          stroke="var(--line)"
                          strokeWidth={active ? 3 : 1.8}
                          vectorEffect="non-scaling-stroke"
                          strokeDasharray={
                            edge.kind === "async"
                              ? "5 4"
                              : edge.kind === "dependency"
                                ? "3 3"
                                : undefined
                          }
                          markerEnd={`url(#${id}${edge.kind})`}
                        />
                        {active && following && edge.kind !== "async" && (
                          <path
                            d={path}
                            className={styles.travel}
                            vectorEffect="non-scaling-stroke"
                          />
                        )}
                      </g>
                    );
                  })}
              </svg>
              {model.nodes.map((node, i) => {
                const Icon = nodeIcons[node.icon];
                const label = node.shortLabel ?? node.label;
                const caption =
                  node.sublabel && node.sublabel.length <= 15
                    ? node.sublabel
                    : node.label !== label && node.label.length <= 16 && node.label !== "대가"
                      ? node.label
                      : null;
                const active = node.id === current;
                return (
                  <button
                    key={node.id}
                    type="button"
                    className={styles.node}
                    data-node={node.id}
                    data-active={active}
                    data-participant={participants.has(node.id)}
                    data-muted={isolatedStep && !active && !participants.has(node.id)}
                    data-icon={node.icon}
                    data-external={node.kind === "external"}
                    aria-pressed={selected === node.id}
                    aria-label={[...new Set([label, node.label, node.sublabel])]
                      .filter(Boolean)
                      .join(" · ")}
                    aria-current={!selected && active ? "step" : undefined}
                    onClick={() => onSelect(selected === node.id ? null : node.id)}
                    style={{ ...layout.nodes[i], ...tone(node.kind) }}
                  >
                    {following && active && (
                      <span className={styles.number} aria-hidden>
                        {stepNumber}
                      </span>
                    )}
                    <Icon className={styles.symbol} size={19} aria-hidden />
                    <span className={styles.label}>
                      {label.replace(/(게이트|유스|하이드)(웨이|케이스|레이션)/, "$1\u200b$2")}
                    </span>
                    {caption && caption !== label && (
                      <span className={styles.sub} data-compact={caption.length <= 10}>
                        {caption}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p id={id + "-desc"} className="sr-only">
              {model.altText}
            </p>
          </div>
        )}
        {children}
        {!showTable && focus && following && (
          <div className={styles.trace} aria-live="polite">
            {related.length ? (
              <>
                <strong>이동 경로</strong>
                <TracePaths edges={related} nodes={nodes} />
              </>
            ) : (
              <>
                <strong>{step.actor}</strong>
                <span>{step.title}</span>
              </>
            )}
          </div>
        )}
        {!showTable && focus && !following && (
          <div className={styles.detail} aria-live="polite">
            <div className={styles.name}>
              <span>{selected ? "선택한 요소" : "현재 단계"}</span>
              <strong>{focus.label}</strong>
              <span>{focus.sublabel ?? kinds[focus.kind]}</span>
              {selected && (
                <button type="button" onClick={closeDetail} aria-label="설명 닫기">
                  <X size={18} aria-hidden />
                </button>
              )}
            </div>
            {selected && <p ref={description}>{focus.detail}</p>}
            {related.length ? (
              <ul className={styles.connections} aria-label="연결 관계">
                {related.map((e) => (
                  <li key={e.from + ">" + e.to} data-kind={e.kind}>
                    <span>{nodes.get(e.from)?.label}</span>
                    <ArrowRight size={16} aria-label="에서" />
                    <span>{nodes.get(e.to)?.label}</span>
                    <b>{e.label ?? relations[e.kind]}</b>
                  </li>
                ))}
              </ul>
            ) : (
              <p>이 요소에는 현재 보기에서 직접 연결된 화살표가 없습니다.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TracePaths({ edges, nodes }: { edges: DiagramEdge[]; nodes: Map<string, DiagramNode> }) {
  // Merge consecutive hops. Keep separate branches in the order of the step.
  const paths: DiagramEdge[][] = [];
  for (const edge of edges) {
    const last = paths.at(-1);
    if (last?.at(-1)?.to === edge.from) last.push(edge);
    else paths.push([edge]);
  }
  function label(id: string) {
    const node = nodes.get(id);
    return node?.shortLabel ?? node?.label;
  }
  return (
    <ul aria-label="이 단계의 이동 경로">
      {paths.map((path) => (
        <li key={path[0].from + ">" + path[0].to}>
          <span>{label(path[0].from)}</span>
          {path.map((edge) => (
            <span key={edge.from + ">" + edge.to} data-kind={edge.kind}>
              <ArrowRight size={16} aria-label="에서" />
              {label(edge.to)}
            </span>
          ))}
        </li>
      ))}
    </ul>
  );
}

function DiagramTables({
  nodes,
  edges,
  current,
  isLinked,
}: {
  nodes: Map<string, DiagramNode>;
  edges: DiagramEdge[];
  current?: string;
  isLinked: (edge: DiagramEdge) => boolean;
}) {
  return (
    <div className={styles.tables}>
      <table>
        <caption>연결 관계</caption>
        <thead>
          <tr>
            <th scope="col">출발</th>
            <th scope="col">도착</th>
            <th scope="col">관계</th>
          </tr>
        </thead>
        <tbody>
          {edges.map((e) => (
            <tr key={e.from + ">" + e.to} data-linked={isLinked(e)}>
              <td>{nodes.get(e.from)?.label}</td>
              <td>{nodes.get(e.to)?.label}</td>
              <td>
                {relations[e.kind]}
                {e.label && " · " + e.label}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <table>
        <caption>구성 요소별 역할</caption>
        <thead>
          <tr>
            <th scope="col">구성 요소</th>
            <th scope="col">역할</th>
          </tr>
        </thead>
        <tbody>
          {Array.from(nodes.values(), (n) => (
            <tr key={n.id} data-linked={n.id === current}>
              <th scope="row">
                {n.label}
                <span>{kinds[n.kind]}</span>
              </th>
              <td>{n.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
