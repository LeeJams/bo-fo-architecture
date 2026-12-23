"use client";

import * as React from "react";
import { ArrowRight, Info, Table2, X } from "lucide-react";
import type { DiagramEdge, DiagramModel, DiagramNode, EdgeKind, NodeKind } from "@/content/types";
import { diagramLayout } from "./diagramLayout";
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
  activeNodeId?: string;
  selected: string | null;
  onSelect: (id: string | null) => void;
  children: React.ReactNode;
}

export function ArchDiagram({ model, title, activeNodeId, selected, onSelect, children }: Props) {
  const [view, setView] = React.useState<Mode>("runtime");
  const [showTable, setShowTable] = React.useState(false);
  const id = React.useId();
  const nodes = React.useMemo(() => new Map(model.nodes.map((n) => [n.id, n])), [model.nodes]);
  const edges = view === "runtime" ? model.runtimeEdges : model.dependencyEdges;
  const layout = React.useMemo(() => diagramLayout(model, edges), [model, edges]);
  const current = selected ?? activeNodeId;
  const focus = current ? nodes.get(current) : undefined;
  const related = edges.filter((e) => relates(e, current));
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
    setView(modes[index].id);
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
              onClick={() => setView(mode)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.tableButton}
          onClick={() => setShowTable(!showTable)}
          aria-expanded={showTable}
          aria-controls={id}
        >
          <Table2 size={16} aria-hidden />
          {showTable ? "표 닫기" : "표로 보기"}
        </button>
      </div>
      <p className={styles.note}>
        <Info size={16} aria-hidden />
        <span>{view === "runtime" ? model.runtimeNote : model.dependencyNote}</span>
      </p>
      <div className={styles.panel} id={id}>
        {showTable ? (
          <DiagramTables nodes={nodes} edges={edges} current={current} />
        ) : (
          <div data-diagram={view}>
            <div className={styles.guide}>
              <span>구성 요소를 눌러 역할과 연결을 확인하세요.</span>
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
                  <span>{String.fromCharCode(65 + i)}</span>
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
                  .toSorted(
                    (a, b) => Number(relates(a.edge, current)) - Number(relates(b.edge, current)),
                  )
                  .map(({ edge, points }) => {
                    const path = points
                      .map(({ x, y }, i) => (i ? "L" : "M") + x + " " + y)
                      .join(" ");
                    const active = relates(edge, current);
                    return (
                      <g
                        key={edge.from + "-" + edge.to}
                        data-kind={edge.kind}
                        data-from={edge.from}
                        data-to={edge.to}
                        data-linked={active}
                        opacity={related.length && !active ? 0.63 : 1}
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
                          strokeWidth={active ? 2.3 : 1.85}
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
                      </g>
                    );
                  })}
              </svg>
              {model.nodes.map((node, i) => (
                <button
                  key={node.id}
                  type="button"
                  className={styles.node}
                  data-node={node.id}
                  data-active={node.id === current}
                  data-external={node.kind === "external"}
                  aria-pressed={selected === node.id}
                  aria-label={[node.label, node.sublabel].filter(Boolean).join(" · ")}
                  aria-current={!selected && node.id === activeNodeId ? "step" : undefined}
                  onClick={() => onSelect(selected === node.id ? null : node.id)}
                  style={{ ...layout.nodes[i], ...tone(node.kind) }}
                >
                  <span className={styles.full}>
                    {node.label.replace(/([a-z])([A-Z])/g, "$1\u200b$2")}
                  </span>
                  <span className={styles.short}>
                    {(node.shortLabel ?? node.label).replace(
                      /(게이트|유스)(웨이|케이스)/,
                      "$1\u200b$2",
                    )}
                  </span>
                  {node.sublabel && <span className={styles.sub}>{node.sublabel}</span>}
                </button>
              ))}
            </div>
            <p id={id + "-desc"} className="sr-only">
              {model.altText}
            </p>
            {model.groups?.length ? (
              <ul className={styles.groups}>
                {model.groups.map((g, i) => (
                  <li key={g.label} style={tone(g.tone)}>
                    <span>{String.fromCharCode(65 + i)}</span>
                    {g.label}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        )}
        {children}
        {!showTable && focus && (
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

function DiagramTables({
  nodes,
  edges,
  current,
}: {
  nodes: Map<string, DiagramNode>;
  edges: DiagramEdge[];
  current?: string;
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
            <tr key={e.from + ">" + e.to} data-linked={relates(e, current)}>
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
