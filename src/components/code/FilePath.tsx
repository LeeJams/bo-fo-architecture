import { Fragment } from "react";

/** Allow paths to wrap at directory boundaries without changing their text. */
export function FilePath({ path }: { path: string }) {
  return path.split("/").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </Fragment>
  ));
}
