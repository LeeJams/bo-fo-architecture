import Link from "next/link";
import { BookOpen, ClipboardCheck, Columns2, Monitor, Route, Server } from "lucide-react";

export const exploreLinks = [
  { href: "/frontend", label: "프론트엔드", Icon: Monitor },
  { href: "/backend", label: "백엔드", Icon: Server },
  { href: "/compare", label: "비교", Icon: Columns2 },
];
export const studyLinks = [
  { href: "/paths", label: "학습 경로", Icon: Route },
  { href: "/exam", label: "시험", Icon: ClipboardCheck },
  { href: "/glossary", label: "용어 사전", Icon: BookOpen },
];

export function SiteBrand() {
  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md text-base font-bold tracking-tight text-fg"
    >
      <span
        className="size-7 bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: "url(/icon.svg)" }}
        aria-hidden
      />
      아키텍처 가이드
    </Link>
  );
}
