import type { DiagramEdge, DiagramModel, DiagramNode } from "@/content/types";

// SVG paths and buttons share logical grid coordinates. The gaps between
// cells are reserved for turns, including connections that skip a cell.
const COLUMN = 180;
const ROW = 144;
const HEADER = 37;
const GAP = 22;

type Point = { x: number; y: number };
type Box = { left: number; right: number; top: number; bottom: number };
type Segment = { horizontal: boolean; line: number; min: number; max: number };

function bounds(n: DiagramNode): Box {
  return {
    left: n.col * COLUMN + GAP,
    right: (n.col + (n.colSpan ?? 1)) * COLUMN - GAP,
    top: n.row * ROW + HEADER,
    bottom: (n.row + 1) * ROW - GAP,
  };
}

function segment(a: Point, b: Point): Segment {
  const horizontal = a.y === b.y;
  const start = horizontal ? a.x : a.y;
  const end = horizontal ? b.x : b.y;
  return {
    horizontal,
    line: horizontal ? a.y : a.x,
    min: Math.min(start, end),
    max: Math.max(start, end),
  };
}

function blocked(s: Segment, b: Box) {
  const { left, right, top, bottom } = b;
  return s.horizontal
    ? s.line > top && s.line < bottom && s.min < right && s.max > left
    : s.line > left && s.line < right && s.min < bottom && s.max > top;
}

function crossingCost(s: Segment, other: Segment) {
  if (s.horizontal === other.horizontal) {
    if (s.max < other.min || other.max < s.min) return 0;
    return Math.abs(s.line - other.line) < 9 ? 2000 : 0;
  }
  const crosses =
    s.line >= other.min && s.line <= other.max && other.line >= s.min && other.line <= s.max;
  return crosses ? 110 : 0;
}

function tracks(count: number, size: number) {
  return Array.from({ length: count + 1 }, (_, i) => i * size).flatMap((v, i) =>
    i === 0 ? [10] : i === count ? [v - 10] : [v, v - 10, v + 10],
  );
}

function center(box: Box, offset: number) {
  return { x: (box.left + box.right) / 2 + offset, y: (box.top + box.bottom) / 2 + offset };
}

// Generate straight, elbow and detour paths. Only the first and last
// segments are clipped to the source and destination.
function boundary(box: Box, p: Point, next: Point): Point {
  if (p.y === next.y) return { x: next.x > p.x ? box.right : box.left, y: p.y };
  return { x: p.x, y: next.y > p.y ? box.bottom : box.top };
}

function route(a: Box, b: Box, boxes: Box[], used: Segment[], xs: number[], ys: number[]) {
  let best = Infinity;
  let points: Point[] = [];
  let segments: Segment[] = [];

  function consider(start: Point, end: Point, bends: Point[], penalty: number) {
    const path = [
      boundary(a, start, bends[0] ?? end),
      ...bends,
      boundary(b, end, bends.at(-1) ?? start),
    ];
    let cost = bends.length * 48 + penalty;
    const lines: Segment[] = [];
    for (let i = 1; i < path.length; i++) {
      const s = segment(path[i - 1], path[i]);
      if (s.max - s.min < 10 || boxes.some((box) => blocked(s, box))) return;
      cost += s.max - s.min;
      for (const line of used) cost += crossingCost(s, line);
      if (cost >= best) return;
      lines.push(s);
    }
    best = cost;
    points = path;
    segments = lines;
  }

  for (const offset of [0, -18, 18, -28, 28]) {
    const p = center(a, offset),
      q = center(b, offset),
      penalty = Math.abs(offset) * 0.55;
    if (p.y === q.y) consider(p, q, [], penalty);
    const left = Math.max(a.left, b.left),
      right = Math.min(a.right, b.right);
    if (left < right) {
      const x = (left + right) / 2 + offset;
      consider({ ...p, x }, { ...q, x }, [], penalty);
    }
    if (p.x !== q.x && p.y !== q.y) {
      consider(p, q, [{ x: p.x, y: q.y }], penalty);
      consider(p, q, [{ x: q.x, y: p.y }], penalty);
    }
    if (p.y !== q.y)
      for (const x of xs)
        consider(
          p,
          q,
          [
            { x, y: p.y },
            { x, y: q.y },
          ],
          penalty,
        );
    if (p.x !== q.x)
      for (const y of ys)
        consider(
          p,
          q,
          [
            { x: p.x, y },
            { x: q.x, y },
          ],
          penalty,
        );
  }
  // A spanning box can seal off both of the simple detours.
  if (best >= 2000) {
    for (const offset of [0, -18, 18]) {
      const p = center(a, offset),
        q = center(b, offset);
      for (const x of xs)
        for (const y of ys) {
          consider(
            p,
            q,
            [
              { x: p.x, y },
              { x, y },
              { x, y: q.y },
            ],
            Math.abs(offset),
          );
          consider(
            p,
            q,
            [
              { x, y: p.y },
              { x, y },
              { x: q.x, y },
            ],
            Math.abs(offset),
          );
        }
    }
  }
  used.push(...segments);
  return points;
}

export function diagramLayout(model: DiagramModel, edges: DiagramEdge[]) {
  const boxes = model.nodes.map(bounds);
  const byId = new Map(model.nodes.map((n, i) => [n.id, boxes[i]]));
  // Reserve space for group captions at the smallest diagram width.
  const obstacles = boxes.concat(
    (model.groups ?? []).map((g) => ({
      left: g.fromCol * COLUMN + 10,
      right: Math.min(
        (g.toCol + 1) * COLUMN - 10,
        g.fromCol * COLUMN + 10 + (15 + 11.5 * g.shortLabel.length) * ((model.cols * COLUMN) / 280),
      ),
      top: g.fromRow * ROW,
      bottom: g.fromRow * ROW + 30,
    })),
  );
  const rows = Math.max(
    ...model.nodes.map((n) => n.row + 1),
    ...(model.groups ?? []).map((g) => g.toRow + 1),
  );
  const xs = tracks(model.cols, COLUMN),
    ys = tracks(rows, ROW);
  const used: Segment[] = [];
  const routes = edges.map((edge) => {
    const a = byId.get(edge.from)!,
      b = byId.get(edge.to)!;
    const p = center(a, 0),
      q = center(b, 0);
    return { edge, a, b, distance: Math.abs(p.x - q.x) + Math.abs(p.y - q.y) };
  });
  // Neighbours get the short direct connections first.
  const paths = routes
    .sort((l, r) => l.distance - r.distance)
    .map(({ edge, a, b }) => ({ edge, points: route(a, b, obstacles, used, xs, ys) }));
  const width = model.cols * COLUMN,
    height = rows * ROW;
  function style(b: Box) {
    return {
      left: (b.left / width) * 100 + "%",
      top: (b.top / height) * 100 + "%",
      width: ((b.right - b.left) / width) * 100 + "%",
      height: ((b.bottom - b.top) / height) * 100 + "%",
    };
  }
  const groups = model.groups?.map((g) =>
    style({
      left: g.fromCol * COLUMN + 8,
      top: g.fromRow * ROW + 8,
      right: (g.toCol + 1) * COLUMN - 8,
      bottom: (g.toRow + 1) * ROW - 8,
    }),
  );
  return { width, height, rows, groups, nodes: boxes.map(style), paths };
}
