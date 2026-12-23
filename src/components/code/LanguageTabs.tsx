"use client";

import * as React from "react";
import { ArrowDown, FileCode2, GitBranch, Lightbulb, ShieldAlert } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { exampleId } from "./exampleId";
import { FilePath } from "./FilePath";
import { CodeSurface } from "./CodeSurface";

export interface PreparedFile {
  path: string;
  langLabel: string;
  html: string;
  raw: string;
  does: string;
  connects: string;
  principle: string;
  production: string;
  highlightNote?: string;
}

/**
 * 탭 하나에 들어갈 내용.
 *
 * 백엔드는 Java / JavaScript, 프론트엔드는 React / Vue 처럼 주제에 맞는 두
 * 벌을 고릅니다. 그래서 언어를 컴포넌트에 박지 않고 목록으로 받습니다.
 */
export interface PreparedTrack {
  id: string;
  label: string;
  stack: string;
  files: PreparedFile[];
}

interface LanguageTabsProps {
  tracks: PreparedTrack[];
}

const NOTES = [
  { key: "does", label: "이 코드가 하는 일", Icon: FileCode2 },
  { key: "connects", label: "다른 파일과의 연결", Icon: GitBranch },
  { key: "principle", label: "원칙이 드러나는 부분", Icon: Lightbulb },
  { key: "production", label: "실제 서비스에서 보완할 부분", Icon: ShieldAlert },
] as const;

function FileBlock({ file, id }: { file: PreparedFile; id: string }) {
  // Radix mounts the new panel after the active tab changes.
  React.useEffect(() => {
    if (location.hash !== `#${id}`) return;
    const article = document.getElementById(id);
    article?.focus({ preventScroll: true });
    article?.scrollIntoView({ block: "start" });
  }, [id]);

  return (
    <article
      id={id}
      tabIndex={-1}
      aria-label={file.path}
      className="scroll-mt-6 space-y-3 rounded-[var(--radius)]"
    >
      <CodeSurface
        html={file.html}
        raw={file.raw}
        filename={file.path}
        langLabel={file.langLabel}
        highlightNote={file.highlightNote}
      />
      <dl className="grid gap-3 sm:grid-cols-2">
        {NOTES.map(({ key, label, Icon }) => (
          <div
            key={key}
            className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5"
          >
            <dt className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
              <Icon className="size-3.5 shrink-0" aria-hidden />
              {label}
            </dt>
            <dd className="text-[0.875rem] leading-relaxed text-[var(--fg)]">{file[key]}</dd>
          </div>
        ))}
      </dl>
      <a
        href="#code"
        className="inline-flex items-center gap-1 text-xs text-fg-muted hover:text-accent"
      >
        <ArrowDown className="size-3.5 rotate-180" aria-hidden /> 예제 처음으로
      </a>
    </article>
  );
}

export function LanguageTabs({ tracks }: LanguageTabsProps) {
  const [active, setActive] = React.useState(tracks[0]?.id);
  React.useEffect(() => {
    // A directory link or a saved URL can target a file in an unmounted tab.
    function revealFile() {
      const id = location.hash.slice(1);
      const track = tracks.find((t) => t.files.some((_, i) => exampleId(t.id, i) === id));
      if (track) setActive(track.id);
    }
    revealFile();
    window.addEventListener("hashchange", revealFile);
    return () => window.removeEventListener("hashchange", revealFile);
  }, [tracks]);

  function changeTrack(id: string) {
    if (location.hash.startsWith("#example-")) {
      history.replaceState(history.state, "", "#code");
    }
    setActive(id);
  }

  if (!active) return null;
  return (
    <Tabs value={active} onValueChange={changeTrack} className="w-full">
      <TabsList aria-label="예제 구현 선택" className="max-w-full items-stretch">
        {tracks.map((track) => (
          <TabsTrigger
            key={track.id}
            value={track.id}
            className="min-h-9 min-w-0 flex-1 justify-center px-2 text-center leading-snug sm:flex-auto sm:px-3"
          >
            {track.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tracks.map((track) => (
        <TabsContent key={track.id} value={track.id} className="space-y-5">
          <div className="rounded-[var(--radius)] border border-border bg-bg-elevated">
            <p className="rounded-t-[var(--radius)] bg-bg-subtle px-3.5 py-2.5 text-xs text-fg-muted">
              기준 버전 · {track.stack}
            </p>
            {track.files.length > 1 && (
              <nav
                aria-label="예제 파일 바로가기"
                className="divide-y divide-border border-t border-border"
              >
                {track.files.map((file, i) => (
                  <a
                    key={file.path}
                    href={`#${exampleId(track.id, i)}`}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs leading-relaxed hover:bg-accent-subtle hover:text-accent"
                  >
                    <span className="font-mono font-semibold text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <code className="min-w-0 [word-break:normal]">
                      <FilePath path={file.path} />
                    </code>
                    <ArrowDown className="ml-auto size-3.5 shrink-0 text-fg-muted" aria-hidden />
                  </a>
                ))}
              </nav>
            )}
          </div>
          {track.files.map((file, i) => (
            <FileBlock key={file.path} file={file} id={exampleId(track.id, i)} />
          ))}
        </TabsContent>
      ))}
    </Tabs>
  );
}
