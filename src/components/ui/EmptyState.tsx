import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SmileDoodle } from "./Doodles";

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
        "flex flex-col items-start gap-4 rounded-[1.75rem] border-2 border-dashed px-6 py-10 sm:px-10 sm:py-12",
        dark ? "border-cream/25 bg-white/[0.04]" : "border-forest/25 bg-forest-soft/50",
        className,
      )}
    >
      <span
        className={cn(
          "flex h-12 w-12 -rotate-6 items-center justify-center rounded-2xl border-2",
          dark ? "border-ink/20 bg-sun text-ink" : "border-ink/10 bg-sun text-ink",
        )}
        aria-hidden="true"
      >
        <SmileDoodle className="h-7 w-7" />
      </span>
      <h3 className={cn("font-display text-2xl leading-tight sm:text-[1.8rem]", dark ? "text-cream" : "text-ink")}>
        {title}
      </h3>
      {description ? (
        <p className={cn("max-w-xl text-sm leading-relaxed", dark ? "text-cream/75" : "text-muted")}>
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
