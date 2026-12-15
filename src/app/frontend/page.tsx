import type { Metadata } from "next";
import { ArchitectureIndex } from "@/components/architecture/ArchitectureIndex";

export const metadata: Metadata = {
  title: "프론트엔드 아키텍처",
  description: "화면을 나누는 단위, 상태 관리, 렌더링 방식, 코드 조직, 시스템 경계로 분류한 프론트엔드 아키텍처 목록입니다. 검색과 난이도 필터를 제공합니다.",
  alternates: { canonical: "/frontend" },
};

export default function Page() {
  return <ArchitectureIndex domain="frontend" />;
}
