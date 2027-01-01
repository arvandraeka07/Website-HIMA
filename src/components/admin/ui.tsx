import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function AdminHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b-2 border-dashed border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="eyebrow inline-flex rounded-full bg-forest-soft px-3 py-1.5 text-forest">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2.5 font-display text-3xl leading-tight text-ink sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({
  children,
  className,
  title,
  description,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  description?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-[1.6rem] border-2 border-ink/10 bg-paper shadow-[4px_5px_0_0_rgba(58,90,64,0.1)]",
        className,
      )}
    >
      {title ? (
        <div className="border-b-2 border-dashed border-line px-5 py-4 sm:px-6">
          <h2 className="font-display text-xl leading-tight text-ink">{title}</h2>
          {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function AdminLinkButton({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors",
        variant === "primary" &&
          "border-2 border-ink bg-forest text-cream shadow-[2px_3px_0_0_var(--color-ink)] hover:bg-forest-deep",
        variant === "outline" &&
          "border-2 border-ink/15 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
        variant === "ghost" && "text-muted hover:bg-forest-soft hover:text-forest",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export const adminInput =
  "w-full rounded-xl border-2 border-ink/15 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition-colors focus:border-forest focus:outline-none disabled:bg-mist disabled:text-muted";

export const adminLabel = "mb-1.5 block text-xs font-bold text-forest";

export const adminBtnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink bg-forest px-5 py-2.5 text-sm font-bold text-cream shadow-[2px_3px_0_0_var(--color-ink)] transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-60";

export const adminBtnOutline =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink/15 bg-paper px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:border-forest hover:bg-forest-soft disabled:cursor-not-allowed disabled:opacity-60";

export const adminBtnDanger =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-danger/35 bg-paper px-4 py-2.5 text-sm font-bold text-danger transition-colors hover:bg-danger hover:text-white disabled:cursor-not-allowed disabled:opacity-60";

/** Tabel dasar untuk daftar konten di dashboard. */
export function AdminTable({
  head,
  children,
  empty,
}: {
  head: ReactNode[];
  children: ReactNode;
  empty?: ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-line bg-forest-soft/60 text-left">
            {head.map((cell, index) => (
              <th
                key={index}
                scope="col"
                className="whitespace-nowrap px-4 py-3 text-xs font-bold text-forest"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/70">{children}</tbody>
      </table>
      {empty}
    </div>
  );
}

export function TableEmpty({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-muted">
        {children}
      </td>
    </tr>
  );
}
