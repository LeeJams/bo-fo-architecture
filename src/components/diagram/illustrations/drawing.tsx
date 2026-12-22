import type { ReactNode } from "react";

export interface Illustration {
  height: number;
  caption: string;
  description: string;
  draw: () => ReactNode;
}

// All layouts use a 600-unit canvas. Text and named nodes use their centre;
// rectangles and browser frames use the top left corner.
export const paper = "var(--bg-elevated)";
export const ink = "var(--fg)";
export const muted = "var(--fg-muted)";
export const blue = "var(--fig-blue)";
export const violet = "var(--fig-violet)";
export const green = "var(--fig-green)";
export const gold = "var(--fig-gold)";
export const red = "var(--fig-red)";

export function tint(color: string, percent = 13) {
  return `color-mix(in srgb, ${color} ${percent}%, ${paper})`;
}

export function text(
  x: number,
  y: number,
  value: string,
  size = 20,
  color = ink,
  weight = 700,
  anchor: "middle" | "start" | "end" = "middle",
) {
  return (
    <text
      x={x}
      y={y}
      dy="0.345em"
      textAnchor={anchor}
      fontSize={size}
      fontWeight={weight}
      fill={color}
    >
      {value}
    </text>
  );
}

export function note(x: number, y: number, value: string, color = muted, size = 16) {
  return text(x, y, value, size, color, 560);
}

export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  r = 10,
  stroke = "none",
  dash = false,
) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      fill={fill}
      stroke={stroke}
      strokeWidth={1.5}
      strokeDasharray={dash ? "6 5" : undefined}
    />
  );
}

export function zone(x: number, y: number, w: number, h: number, c: string, dash = true) {
  return rect(x, y, w, h, tint(c, 5), 16, tint(c, 62), dash);
}

export function node(x: number, y: number, w: number, title: string, c: string, sub?: string) {
  return (
    <g>
      {rect(x - w / 2, y - (sub ? 33 : 22), w, sub ? 66 : 44, tint(c), 11, tint(c, 58))}
      {text(x, y - (sub ? 11 : 0), title, 20, c)}
      {sub && note(x, y + 13, sub, ink)}
    </g>
  );
}

export function dot(x: number, y: number, r: number, c: string, stroke = "none") {
  return <circle cx={x} cy={y} r={r} fill={c} stroke={stroke} strokeWidth={1.6} />;
}

export function stroke(d: string, c = muted, dash = false, width = 2) {
  return (
    <path
      d={d}
      stroke={c}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash ? "6 6" : undefined}
      fill="none"
    />
  );
}

// Inline tips also work in the enlarged view without document-wide marker IDs.
export function tip(x: number, y: number, angle: number, c = muted) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${angle})`}
      d="M0 0 -10 -5 -8 0 -10 5 Z"
      strokeLinejoin="round"
      stroke={c}
      fill={c}
    />
  );
}
export function arrow(x1: number, y1: number, x2: number, y2: number, c = muted, dash = false) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return (
    <g>
      {stroke(`M${x1} ${y1} L${x2 - 5 * Math.cos(a)} ${y2 - 5 * Math.sin(a)}`, c, dash, 2.4)}
      {tip(x2, y2, (a * 180) / Math.PI, c)}
    </g>
  );
}
export function db(x: number, y: number, w: number, title: string, c = blue) {
  const r = w / 2;
  return (
    <g transform={`translate(${x},${y})`}>
      <path
        d={`M${-r} -20 v40 a${r} 10 0 0 0 ${w} 0 v-40`}
        fill={tint(c)}
        stroke={c}
        strokeWidth={1.6}
      />
      <ellipse cy={-20} rx={r} ry={10} fill={tint(c, 24)} stroke={c} strokeWidth={1.6} />
      {text(0, 6, title, 18, c)}
    </g>
  );
}

export function browser(x: number, y: number, w: number, h: number, c = muted) {
  return (
    <g>
      {rect(x, y, w, h, paper, 10, tint(c, 62))}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 12 + i * 10} cy={y + 12} r={2.7} fill={tint(c, 70)} />
      ))}
      {stroke(`M${x + 1} ${y + 23}h${w - 2}`, tint(c, 35), false, 1.5)}
    </g>
  );
}
