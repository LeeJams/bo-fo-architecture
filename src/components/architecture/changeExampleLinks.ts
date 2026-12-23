import type { Architecture } from "@/content/types";
import { exampleId } from "@/components/code/exampleId";

/** Resolve only unambiguous file names. Folders, policies and deployment settings have no code target. */
export function changeExampleLinks({ code, changes }: Pick<Architecture, "code" | "changes">) {
  const paths = code.tracks.flatMap((track) =>
    track.files.flatMap((file, i) =>
      (file.treePaths ?? [file.path]).map((path) => ({ path, id: exampleId(track.id, i) })),
    ),
  );
  const links: Record<string, string> = {};
  for (const scenario of changes) {
    for (const { path } of [...scenario.touched, ...scenario.untouched]) {
      const file = path.replace(/ \(.*\)$/, "");
      if (file.endsWith("/") || file.includes("*")) continue;
      const matches = paths.filter(
        (entry) =>
          entry.path === file ||
          entry.path === file + ".java" ||
          entry.path === "src/" + file ||
          "src/" + entry.path === file,
      );
      if (matches.length === 1) links[path] = "#" + matches[0].id;
    }
  }
  return links;
}
