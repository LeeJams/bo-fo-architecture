"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * 탭.
 *
 * 두 가지 모양이 필요합니다.
 *   pill  짧은 이름 두세 개 (Java / JavaScript)
 *   card  한 줄로 안 끝나는 긴 문장 (요구사항 변경 상황)
 *
 * 긴 문장을 pill 안에 넣으면 알약이 가로로 늘어나 탭처럼 보이지 않습니다.
 * 모양만 다르고 키보드 동작(←→ 이동, Home·End)은 Radix 가 똑같이 줍니다.
 */

const listVariants = cva("", {
  variants: {
    variant: {
      pill: "inline-flex items-center gap-1 rounded-[var(--radius)] bg-[var(--bg-inset)] p-1",
      card: "flex flex-wrap gap-2",
    },
  },
  defaultVariants: { variant: "pill" },
});

const triggerVariants = cva(
  "transition-colors disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        pill: [
          "inline-flex items-center gap-1.5 rounded-[calc(var(--radius)-2px)] px-3 py-1.5 text-sm font-medium",
          "text-[var(--fg-muted)] hover:text-[var(--fg)]",
          "data-[state=active]:bg-[var(--bg-elevated)] data-[state=active]:text-[var(--fg)] data-[state=active]:shadow-[var(--shadow-sm)]",
        ],
        card: [
          "rounded-[var(--radius)] border px-3.5 py-2 text-left text-[0.875rem] font-medium leading-snug",
          "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]",
          "data-[state=active]:border-[var(--accent)] data-[state=active]:bg-[var(--accent-subtle)] data-[state=active]:text-[var(--fg)]",
        ],
      },
    },
    defaultVariants: { variant: "pill" },
  },
);

/**
 * 모양을 Root 에서 한 번만 정하고 List·Trigger 가 물려받게 합니다.
 * 셋에 따로 적으면 한 군데만 고쳐 어긋나는 일이 생깁니다.
 */
const VariantContext = React.createContext<"pill" | "card">("pill");

export function Tabs({
  variant = "pill",
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> & {
  variant?: "pill" | "card";
}) {
  return (
    <VariantContext.Provider value={variant}>
      <TabsPrimitive.Root {...props} />
    </VariantContext.Provider>
  );
}

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> &
    VariantProps<typeof listVariants>
>(({ className, variant, ...props }, ref) => {
  const inherited = React.useContext(VariantContext);
  return (
    <TabsPrimitive.List
      ref={ref}
      className={cn(listVariants({ variant: variant ?? inherited }), className)}
      {...props}
    />
  );
});
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> &
    VariantProps<typeof triggerVariants>
>(({ className, variant, ...props }, ref) => {
  const inherited = React.useContext(VariantContext);
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        triggerVariants({ variant: variant ?? inherited }),
        className,
      )}
      {...props}
    />
  );
});
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-3 focus-visible:outline-none",
      "data-[state=active]:animate-fade-in",
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
