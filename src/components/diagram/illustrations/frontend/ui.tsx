import { blue, dot, green, ink, label, muted, paper, rect, stroke, text, tint } from "../drawing";

export function pointer(x: number, y: number) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(-16)`}
      d="M0 0 L0 20 5 15 8 23 13 21 9 13 17 13 Z"
      fill={ink}
      stroke={paper}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  );
}

export function search(x: number, y: number, w: number, query: string, color = blue) {
  return (
    <g>
      {rect(x, y, w, 30, paper, 6, tint(color, 50))}
      {query && text(x + 9, y + 15, query, 16, ink, 560, "start")}
      {rect(x + w - 33, y, 33, 30, color, 6)}
      {dot(x + w - 18, y + 13, 6, "none", paper)}
      {stroke(`M${x + w - 14} ${y + 17}l5 5`, paper)}
    </g>
  );
}

export function row(x: number, y: number, w: number, id: string, status: string, c = green) {
  return (
    <g>
      {text(x + 5, y, id, 16, ink, 600, "start")}
      {rect(x + w - 60, y - 12, 60, 24, tint(c), 12)}
      {label(x + w - 30, y, status, c)}
    </g>
  );
}

export function skeleton(x: number, y: number, w: number) {
  return (
    <g>
      {rect(x, y, w, 9, tint(muted, 23), 4)}
      {rect(x, y + 16, w * 0.6, 7, tint(muted, 15), 3)}
    </g>
  );
}
