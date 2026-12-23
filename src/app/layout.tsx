import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { topics } from "@/components/layout/topics";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: {
    default: "아키텍처 가이드",
    template: "%s · 아키텍처 가이드",
  },
  description:
    "컴포넌트·상태 관리·렌더링부터 레이어드·헥사고날·MSA·CQRS까지, 프론트엔드와 백엔드 아키텍처를 구조도와 실제 코드, 요구사항 변경 시나리오로 이해하는 한국어 학습 사이트입니다.",
  keywords: [
    "아키텍처 가이드",
    "프론트엔드 아키텍처",
    "백엔드 아키텍처",
    "컴포넌트 기반 구조",
    "서버 컴포넌트",
    "아일랜드 아키텍처",
    "마이크로 프론트엔드",
    "레이어드 아키텍처",
    "헥사고날 아키텍처",
    "클린 아키텍처",
    "마이크로서비스",
    "CQRS",
    "이벤트 소싱",
    "사가 패턴",
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "아키텍처 가이드",
    title: "아키텍처 가이드",
    description:
      "주문 관리 시스템의 화면과 서버를 따라가며 AI가 구현한 코드를 직접 검토하고, 설계와 장애 대응을 스스로 판단하는 연습을 합니다.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    /* --bg 와 같은 값이어야 합니다. 어긋나면 모바일 브라우저의
       주소 표시줄과 화면 사이에 색 경계가 한 줄 생깁니다. */
    { media: "(prefers-color-scheme: light)", color: "#fbfaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#14161b" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius)] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--accent-fg)]"
          >
            본문으로 건너뛰기
          </a>
          <SiteHeader topics={topics} />
          <main id="main" tabIndex={-1}>{children}</main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
