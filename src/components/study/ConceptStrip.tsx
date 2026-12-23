import { ArrowLeft, ArrowRight, Equal, Plus } from "lucide-react";
import type { Sketch } from "@/content/glossary/illustrations";
import { nodeIcons } from "@/components/diagram/nodeIcons";
import styles from "./ConceptStrip.module.css";

function connector(kind: Sketch["kind"], index: number) {
  if (kind === "pair" || kind === "set") return null;
  if (kind === "sum")
    return index === 1 ? <Plus aria-label="더하기" /> : <Equal aria-label="결과" />;
  const reversed = (kind === "inward" && index === 2) || (kind === "outward" && index === 1);
  return reversed ? <ArrowLeft aria-label="왼쪽으로" /> : <ArrowRight aria-label="오른쪽으로" />;
}

export function ConceptStrip({ sketch }: { sketch: Sketch }) {
  return (
    <div className={styles.strip} data-kind={sketch.kind}>
      {sketch.parts.map(([icon, label, hint], i) => {
        const Icon = nodeIcons[icon];
        return (
          <div key={label} className={styles.step}>
            {i > 0 && connector(sketch.kind, i)}
            <div className={styles.part}>
              <Icon size={21} aria-hidden />
              <strong>{label}</strong>
              {hint && <span>{hint}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
