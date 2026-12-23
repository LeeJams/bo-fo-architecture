import {
  createHighlighterCore,
  type HighlighterCore,
} from "shiki/core";
import { createOnigurumaEngine } from "shiki/engine/oniguruma";

/**
 * One highlighter instance per process, loaded lazily.
 *
 * Both themes are rendered into the same markup with CSS variables, so a
 * theme switch is a CSS change and needs no re-highlighting. See the
 * `.shiki` rules in globals.css.
 */
let highlighterPromise: Promise<HighlighterCore> | null = null;

function getHighlighter() {
  highlighterPromise ??= createHighlighterCore({
    themes: [
      import("shiki/themes/github-light-default.mjs"),
      import("shiki/themes/github-dark-default.mjs"),
    ],
    langs: [
      import("shiki/langs/java.mjs"),
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/jsx.mjs"),
      import("shiki/langs/vue.mjs"),
      import("shiki/langs/astro.mjs"),
      import("shiki/langs/yaml.mjs"),
      import("shiki/langs/jsonc.mjs"),
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/bash.mjs"),
      import("shiki/langs/tsx.mjs"),
      import("shiki/langs/html.mjs"),
      import("shiki/langs/css.mjs"),
    ],
    engine: createOnigurumaEngine(import("shiki/wasm")),
  });
  return highlighterPromise;
}

const SUPPORTED = new Set([
  "java",
  "javascript",
  "typescript",
  "jsx",
  "vue",
  "astro",
  "yaml",
  "jsonc",
  "tsx",
  "html",
  "css",
  "sql",
  "json",
  "bash",
]);

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function highlight(
  code: string,
  lang: string,
  highlightLines: number[] = [],
): Promise<string> {
  const trimmed = code.replace(/\n+$/, "");
  const marked = new Set(highlightLines);

  if (!SUPPORTED.has(lang)) {
    // Plain text still gets the same line markup so the layout matches.
    const lines = trimmed
      .split("\n")
      .map((line, i) => {
        const cls = marked.has(i + 1) ? "line highlighted" : "line";
        return `<span class="${cls}">${escapeHtml(line)}</span>`;
      })
      .join("\n");
    return `<pre class="shiki"><code>${lines}</code></pre>`;
  }

  const highlighter = await getHighlighter();

  return highlighter.codeToHtml(trimmed, {
    lang,
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: false,
    cssVariablePrefix: "--shiki-",
    transformers: [
      {
        pre(node) {
          // The labelled, scrollable region is the keyboard stop.
          delete node.properties.tabindex;
        },
        line(node, lineNumber) {
          node.properties.class = marked.has(lineNumber)
            ? "line highlighted"
            : "line";
        },
      },
    ],
  });
}
