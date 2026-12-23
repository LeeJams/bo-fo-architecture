import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
  className?: string;
}

export function Section({ id, title, lead, children, className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn("scroll-mt-6 border-t border-border pt-7 sm:pt-10 xl:scroll-mt-0", className)}
    >
      <h2
        id={`${id}-heading`}
        tabIndex={-1}
        className="text-xl font-semibold tracking-tight sm:text-2xl"
      >
        {title}
      </h2>
      {lead ? (
        <p className="mt-2 max-w-[44rem] text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
          {lead}
        </p>
      ) : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}
