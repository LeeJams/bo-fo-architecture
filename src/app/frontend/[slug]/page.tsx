import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { byDomain, BY_SLUG } from "@/content/architectures";
import { ArchitectureDetail } from "@/components/architecture/ArchitectureDetail";

const DOMAIN = "frontend" as const;

export function generateStaticParams() {
  return byDomain(DOMAIN).map((a) => ({ slug: a.slug }));
}

function find(slug: string) {
  const arch = BY_SLUG.get(slug);
  return arch?.domain === DOMAIN ? arch : undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const arch = find(slug);
  if (!arch) return { title: "찾을 수 없는 페이지" };

  return {
    title: arch.title,
    description: `${arch.oneLiner} ${arch.solves}`.slice(0, 155),
    alternates: { canonical: `/${DOMAIN}/${arch.slug}` },
    openGraph: {
      title: `${arch.title} · 프론트엔드 아키텍처 가이드`,
      description: arch.oneLiner,
      type: "article",
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const arch = find(slug);
  if (!arch) notFound();

  return <ArchitectureDetail arch={arch} />;
}
