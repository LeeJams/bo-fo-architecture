"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import { CategoryNav } from "./CategoryNav";
import { TopicSearch } from "./TopicSearch";
import { exploreLinks, studyLinks, SiteBrand } from "./navigation";
import type { Topic } from "./topics";

function MainLinks({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label={mobile ? "주요 (모바일)" : "주요"}
      className={
        mobile ? "grid grid-cols-3 gap-2 p-3" : "ml-2 hidden items-center gap-0.5 lg:flex xl:ml-5"
      }
    >
      {[...exploreLinks, ...studyLinks].map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            onNavigate={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center rounded-lg transition-colors",
              mobile
                ? "min-h-14 flex-col justify-center gap-1 border text-[0.8125rem]"
                : "min-h-9 gap-2 whitespace-nowrap px-2.5 text-sm xl:px-3",
              active
                ? "border-accent-border bg-accent-subtle font-semibold text-accent"
                : "border-border font-medium text-fg-muted hover:bg-bg-subtle hover:text-fg",
            )}
          >
            <Icon aria-hidden className={cn("size-4 shrink-0", !mobile && "hidden xl:block")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SiteHeader({ topics }: { topics: Topic[] }) {
  const pathname = usePathname();
  const domain = pathname.startsWith("/frontend")
    ? "frontend"
    : pathname.startsWith("/backend")
      ? "backend"
      : null;
  const [panel, setPanel] = React.useState<"menu" | "search" | null>(null);
  const dialog = React.useRef<HTMLDialogElement>(null);
  function close() {
    setPanel(null);
  }

  React.useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== "k" ||
        document.querySelector("dialog[open]")
      )
        return;
      event.preventDefault();
      setPanel("search");
    }
    window.addEventListener("keydown", shortcut);
    window.addEventListener("popstate", close);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("popstate", close);
    };
  }, []);

  React.useEffect(() => {
    const node = dialog.current;
    if (!panel || !node) return;
    node.showModal();
    if (panel === "search") node.querySelector("input")?.focus();
    const desktop = matchMedia("(min-width: 64rem)");
    if (panel === "menu") desktop.addEventListener("change", close);
    return () => {
      desktop.removeEventListener("change", close);
      node.close();
    };
  }, [panel]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg-elevated/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-2 px-3 min-[360px]:px-4 sm:px-6">
        <SiteBrand />
        <MainLinks />
        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={() => setPanel("search")}
            aria-haspopup="dialog"
            aria-label="아키텍처 검색"
            aria-keyshortcuts="Control+k Meta+k"
            title="아키텍처 검색 (Ctrl K 또는 ⌘ K)"
            className="flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg text-sm font-medium text-fg-muted hover:bg-bg-subtle hover:text-fg min-[360px]:min-h-9 min-[360px]:border min-[360px]:border-border min-[360px]:px-3"
          >
            <Search className="size-[1.1rem] shrink-0" aria-hidden />
            <span className="hidden min-[360px]:inline">주제 검색</span>
            <kbd className="ml-2 hidden rounded border border-border bg-bg-subtle px-1.5 font-sans text-xs text-fg-subtle min-[1400px]:block">
              Ctrl K
            </kbd>
          </button>
          <div className="hidden sm:flex">
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={() => setPanel("menu")}
            aria-expanded={panel === "menu"}
            aria-haspopup="dialog"
            aria-label="메뉴 열기"
            className="grid size-10 place-items-center rounded-lg text-fg-muted hover:bg-bg-subtle hover:text-fg lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        data-site-nav=""
        aria-label={panel === "search" ? "아키텍처 검색" : "사이트 메뉴"}
        onKeyDown={(event) => {
          // 검색 입력란의 기본 Esc 동작보다 먼저 창을 닫습니다.
          if (event.key === "Escape" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            close();
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className={cn(
          "fixed max-h-none max-w-none overflow-hidden bg-bg-elevated text-fg shadow-xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-[2px]",
          panel === "search"
            ? "inset-x-0 top-[8dvh] bottom-auto mx-auto w-[min(36rem,calc(100%-1.5rem))] rounded-xl"
            : "top-0 right-0 bottom-auto left-auto w-[min(24rem,100%)] rounded-b-xl",
        )}
      >
        {panel && (
          <div className={cn("flex flex-col", panel === "menu" ? "max-h-dvh" : "max-h-[84dvh]")}>
            <div className="flex min-h-14 shrink-0 items-center justify-between border-b border-border pl-4 pr-2">
              <h2 className="font-bold">{panel === "search" ? "아키텍처 검색" : "사이트 메뉴"}</h2>
              {panel === "menu" && (
                <div className="ml-auto mr-2 flex sm:hidden">
                  <ThemeToggle />
                </div>
              )}
              <button
                type="button"
                aria-label={panel === "search" ? "검색 닫기" : "메뉴 닫기"}
                onClick={close}
                className="grid size-10 place-items-center rounded-lg text-fg-muted hover:bg-bg-subtle hover:text-fg"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {panel === "search" ? (
              <TopicSearch topics={topics} onNavigate={close} />
            ) : (
              <div className="scrollbar-thin flex min-h-0 flex-col overflow-y-auto overscroll-contain">
                <MainLinks mobile onNavigate={close} />
                {domain && (
                  <div
                    data-nav-scroll=""
                    className="scrollbar-thin min-h-24 overflow-y-auto border-t border-border p-3"
                  >
                    <CategoryNav
                      domain={domain}
                      topics={topics.filter((t) => t.domain === domain)}
                      onNavigate={close}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </dialog>
    </header>
  );
}
