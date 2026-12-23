import Link from "next/link";
import { ArrowRight, Check, Clock, Plus } from "lucide-react";
import { CONCERNS, difficultyOf } from "@/content/taxonomy";
import type { ArchitectureSummary } from "@/content/architectures";
import type { Sketch } from "@/content/glossary/illustrations";
import { Badge } from "@/components/ui/badge";
import { ConceptStrip } from "@/components/study/ConceptStrip";
import styles from "./catalog.module.css";

const tones = { intro: "good", core: "accent", advanced: "warn" } as const;

export type CatalogItem = Omit<ArchitectureSummary, "oneLiner" | "solves"> & {
  overview: { label: string; principle: string; sketch: Sketch };
};

interface Props {
  item: CatalogItem;
  compact: boolean;
  done: boolean;
  selected: boolean;
  full: boolean;
  onToggle: () => void;
}

export function TopicCard({ item, compact, done, selected, full, onToggle }: Props) {
  const { title, domain, slug, overview, difficulty, concern, readingMinutes } = item;
  const canAdd = selected || !full;
  return (
    <li className={styles.card} data-selected={selected}>
      <div className={styles.meta}>
        <Badge tone={tones[difficulty]}>{difficultyOf(difficulty).label}</Badge>
        <span className="inline-flex items-center gap-1">
          <Clock size={14} aria-hidden />
          {readingMinutes}분
        </span>
        {done && (
          <span className="inline-flex items-center gap-1 font-semibold text-good">
            <Check size={15} aria-hidden />
            완료
          </span>
        )}
      </div>
      <h3 className={styles.heading}>
        <Link prefetch={false} href={`/${domain}/${slug}`}>
          {title}
          <ArrowRight size={17} aria-hidden />
        </Link>
      </h3>
      {!compact && (
        <>
          <ConceptStrip sketch={overview.sketch} />
          <p className={styles.summary}>{overview.principle}</p>
        </>
      )}
      <div className={styles.actions}>
        {!compact && <span className="text-xs text-fg-muted">{CONCERNS[concern].label}</span>}
        <button
          type="button"
          aria-pressed={selected}
          aria-label={title + " 비교 선택"}
          disabled={!canAdd}
          title={!canAdd ? "비교할 주제는 최대 3개까지 선택할 수 있습니다." : undefined}
          onClick={onToggle}
        >
          {selected ? <Check size={15} aria-hidden /> : <Plus size={15} aria-hidden />}
          {selected ? "선택됨" : "비교"}
        </button>
      </div>
    </li>
  );
}
