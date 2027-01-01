import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  makeHref: (page: number) => string;
  className?: string;
}

function pageWindow(page: number, totalPages: number): Array<number | "ellipsis"> {
  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];
  for (const n of sorted) {
    const previous = result[result.length - 1];
    if (typeof previous === "number" && n - previous > 1) result.push("ellipsis");
    result.push(n);
  }
  return result;
}

export function Pagination({ page, totalPages, makeHref, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const itemClass =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-full border-2 px-4 text-sm font-bold transition-colors";

  return (
    <nav aria-label="Navigasi halaman" className={cn("flex flex-wrap items-center gap-2", className)}>
      {page > 1 ? (
        <Link href={makeHref(page - 1)} className={cn(itemClass, "border-ink/10 bg-paper text-forest hover:bg-forest-soft")}>
          <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
          Sebelumnya
        </Link>
      ) : (
        <span className={cn(itemClass, "cursor-not-allowed border-ink/5 text-muted/45")} aria-disabled="true">
          <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
          Sebelumnya
        </span>
      )}

      <div className="flex items-center gap-2">
        {pageWindow(page, totalPages).map((item, index) =>
          item === "ellipsis" ? (
            <span key={`ellipsis-${index}`} className="px-1 text-muted" aria-hidden="true">
              …
            </span>
          ) : item === page ? (
            <span
              key={item}
              aria-current="page"
              className={cn(itemClass, "border-ink bg-forest text-cream")}
            >
              {item}
            </span>
          ) : (
            <Link
              key={item}
              href={makeHref(item)}
              aria-label={`Halaman ${item}`}
              className={cn(itemClass, "border-ink/10 bg-paper text-forest hover:bg-forest-soft")}
            >
              {item}
            </Link>
          ),
        )}
      </div>

      {page < totalPages ? (
        <Link href={makeHref(page + 1)} className={cn(itemClass, "border-ink/10 bg-paper text-forest hover:bg-forest-soft")}>
          Berikutnya
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span className={cn(itemClass, "cursor-not-allowed border-ink/5 text-muted/45")} aria-disabled="true">
          Berikutnya
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
