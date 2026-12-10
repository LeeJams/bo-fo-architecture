"use client";

import * as React from "react";
import { FileCode2, GitBranch, Lightbulb, ShieldAlert } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

function FileBlock({ file }: { file: PreparedFile }) {
  return (
    <article className="space-y-3">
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
            <dd className="text-[0.875rem] leading-relaxed text-[var(--fg)]">
              {file[key]}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export function LanguageTabs({ tracks }: LanguageTabsProps) {
  const first = tracks[0]?.id;
  if (!first) return null;

  return (
    <Tabs defaultValue={first} className="w-full">
      <TabsList aria-label="예제 구현 선택">
        {tracks.map((track) => (
          <TabsTrigger key={track.id} value={track.id}>
            {track.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {tracks.map((track) => (
        <TabsContent key={track.id} value={track.id} className="space-y-7">
          <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--fg-muted)]">
            기준 버전 · {track.stack}
          </p>
          {track.files.map((file) => (
            <FileBlock key={file.path} file={file} />
          ))}
        </TabsContent>
      ))}
    </Tabs>
  );
}
