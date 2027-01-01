import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BintangKampus } from "./BintangKampus";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}

export function EmptyState({ title, description, action, tone = "light", className }: EmptyStateProps) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-5 rounded-2xl border border-dashed px-6 py-8 sm:flex-row sm:items-center sm:gap-7 sm:px-8 sm:py-9",
        dark ? "border-cream/25 bg-white/[0.04]" : "border-forest/20 bg-forest-soft/40",
        className,
      )}
    >
      <BintangKampus className="h-16 w-16 shrink-0 -rotate-6" />
      <div className="min-w-0">
        <h3
          className={cn(
            "font-display text-2xl leading-tight sm:text-[1.7rem]",
            dark ? "text-cream" : "text-ink",
          )}
        >
          {title}
        </h3>
        {description ? (
          <p className={cn("mt-2 max-w-xl text-[15px] leading-relaxed", dark ? "text-cream/80" : "text-muted")}>
            {description}
          </p>
        ) : null}
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </div>
  );
}
