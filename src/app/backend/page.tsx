import type { Metadata } from "next";
import { ArchitectureIndex } from "@/components/architecture/ArchitectureIndex";

export const metadata: Metadata = {
  title: "백엔드 아키텍처",
  description: "애플리케이션 내부 구조, 시스템 구성, 통신 방식, 데이터 패턴, 시스템 경계로 분류한 백엔드 아키텍처 목록입니다. 검색과 난이도 필터를 제공합니다.",
  alternates: { canonical: "/backend" },
};

export default function Page() {
  return <ArchitectureIndex domain="backend" />;
}
