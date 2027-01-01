import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  tone = "light",
  className,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className={cn("max-w-3xl", className)}>
      <div className="flex items-center gap-3">
        {index ? (
          <span
            className={cn(
              "inline-flex h-8 min-w-8 items-center justify-center rounded-full border-2 px-2 font-display text-sm",
              dark
                ? "border-ink/20 bg-sun text-ink"
                : "border-ink/15 bg-forest text-cream",
            )}
          >
            {index}
          </span>
        ) : null}
        <span className={cn("eyebrow", dark ? "text-sun" : "text-forest")}>{eyebrow}</span>
      </div>
      <h2
        className={cn(
          "mt-4 font-display text-[2.2rem] leading-[1.04] sm:text-5xl",
          dark ? "text-cream" : "text-ink",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-4 max-w-2xl text-[15px] leading-relaxed sm:text-base",
            dark ? "text-cream/75" : "text-muted",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
