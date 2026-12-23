import { ChevronRight, CodeXml, File, FolderClosed, FolderOpen, FolderTree } from "lucide-react";
import type { CodeTrack, DirEntry } from "@/content/types";
import { exampleId } from "./exampleId";
import { FilePath } from "./FilePath";
import styles from "./directory.module.css";

type Branch = DirEntry & {
  fullPath: string;
  children: Branch[];
};

function branches(entries: DirEntry[]) {
  const root: Branch[] = [];
  const parents: Branch[] = [];
  for (const entry of entries) {
    const parent = parents[entry.depth - 1];
    const fullPath = parent ? `${parent.fullPath}/${entry.path}` : entry.path;
    const branch = { ...entry, fullPath, children: [] };
    (parent?.children ?? root).push(branch);
    parents[entry.depth] = branch;
  }
  return root;
}

export function DirectoryTree({ entries, tracks }: { entries: DirEntry[]; tracks: CodeTrack[] }) {
  // A track may use a different language or project root. Only link actual matching paths.
  const examples = tracks.flatMap((track) =>
    track.files.flatMap((file, index) =>
      (file.treePaths ?? [file.path]).map((path) => ({
        path,
        label: track.label,
        id: exampleId(track.id, index),
      })),
    ),
  );

  function row(node: Branch) {
    const folder = node.kind === "dir";
    const expandable = node.children.length > 0;
    const matches = examples.filter(
      ({ path }) => node.fullPath === path || node.fullPath.endsWith("/" + path),
    );
    const item = (
      <span
        className={styles.row}
        style={{ paddingInlineStart: `calc(.6rem + ${node.depth} * var(--indent))` }}
      >
        <span className={styles.name}>
          {expandable ? <ChevronRight className={styles.chevron} aria-hidden /> : <span />}
          {folder ? (
            <>
              <FolderClosed className={styles.closed} aria-hidden />
              {expandable && <FolderOpen className={styles.open} aria-hidden />}
            </>
          ) : (
            <File aria-hidden />
          )}
          <code title={node.fullPath}>
            <FilePath path={node.path} />
            {folder ? "/" : ""}
          </code>
        </span>
        {node.note && <span className={styles.note}>{node.note}</span>}
        {matches.length > 0 && (
          <span className={styles.links}>
            {matches.map(({ label, id }, i) => (
              <a
                key={id}
                href={`#${id}`}
                aria-label={`${node.path} · ${label} 예제${matches.length > 1 ? " " + (i + 1) : ""} 보기`}
              >
                <CodeXml aria-hidden /> 예제{matches.length > 1 && " " + (i + 1)}
              </a>
            ))}
          </span>
        )}
      </span>
    );

    return (
      <li key={node.fullPath} className={folder ? styles.folder : styles.file}>
        {expandable ? (
          <details open>
            <summary>{item}</summary>
            <ul>{node.children.map(row)}</ul>
          </details>
        ) : (
          item
        )}
      </li>
    );
  }

  return (
    <div className={styles.tree}>
      <div className={styles.heading}>
        <FolderTree aria-hidden /> 프로젝트 구조
        <span>
          폴더 {entries.filter((e) => e.kind === "dir").length}개 · 파일{" "}
          {entries.filter((e) => e.kind === "file").length}개
        </span>
      </div>
      <ul>{branches(entries).map(row)}</ul>
    </div>
  );
}
