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

  if (!SUPPORTED.has(lang)) {
    // Plain text still gets the same line markup so the layout matches.
    const lines = trimmed
      .split("\n")
      .map((line) => `<span class="line">${escapeHtml(line) || " "}</span>`)
      .join("\n");
    return `<pre class="shiki"><code>${lines}</code></pre>`;
  }

  const highlighter = await getHighlighter();
  const marked = new Set(highlightLines);

  return highlighter.codeToHtml(trimmed, {
    lang,
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: false,
    cssVariablePrefix: "--shiki-",
    transformers: [
      {
        line(node, lineNumber) {
          node.properties.class = marked.has(lineNumber)
            ? "line highlighted"
            : "line";
        },
      },
    ],
  });
}
