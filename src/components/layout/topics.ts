import { SUMMARIES } from "@/content/architectures";

// 브라우저에는 링크와 이름 검색에 필요한 필드만 전달합니다.
export const topics = SUMMARIES.map(({ domain, category, slug, title, englishTitle }) => ({
  domain,
  category,
  slug,
  title,
  englishTitle,
}));

export type Topic = (typeof topics)[number];
