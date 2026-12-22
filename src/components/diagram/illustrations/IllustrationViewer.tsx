"use client";

import { useRef, useState, type ReactNode } from "react";
import { Maximize2, Minus, Plus, X } from "lucide-react";
import styles from "./illustration.module.css";

export function IllustrationViewer({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scale, setScale] = useState(0);
  return (
    <figure className={styles.figure}>
      <div className={styles.canvas}>{children}</div>
      <figcaption>
        <span>{caption}</span>
        <button
          type="button"
          className={styles.expand}
          aria-label={title + " 개념도 확대"}
          aria-haspopup="dialog"
          onClick={() => {
            setScale(1);
            dialog.current?.showModal();
          }}
        >
          <Maximize2 size={16} aria-hidden /> 확대
        </button>
      </figcaption>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={title + " 개념도"}
        onClose={() => setScale(0)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <header>
            <strong>{title}</strong>
            <button
              type="button"
              aria-label="축소"
              disabled={scale <= 0.5}
              onClick={() => setScale(scale - 0.25)}
            >
              <Minus size={19} />
            </button>
            <button
              type="button"
              aria-label="더 확대"
              disabled={scale >= 2}
              onClick={() => setScale(scale + 0.25)}
            >
              <Plus size={19} />
            </button>
            <button type="button" aria-label="개념도 닫기" onClick={() => dialog.current?.close()}>
              <X size={21} />
            </button>
          </header>
          {scale > 0 && (
            <div className={styles.scroll} tabIndex={0} role="region" aria-label="확대한 그림">
              <div
                className={styles.canvas}
                style={{ width: `${scale * 100}%`, minWidth: Math.max(300, 600 * scale) }}
              >
                {children}
              </div>
            </div>
          )}
          <p>{caption}</p>
        </div>
      </dialog>
    </figure>
  );
}
