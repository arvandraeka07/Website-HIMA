import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SquiggleDoodle, StarDoodle } from "./Doodles";

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/**
 * Kepala halaman untuk semua halaman publik selain beranda.
 * Panel hijau muda dengan pola titik, remah roti berbentuk pill, dan judul besar.
 */
export function PageHeader({ eyebrow, title, description, children, className }: PageHeaderProps) {
  return (
    <section className={cn("relative overflow-hidden border-b-2 border-ink/10 bg-forest-soft", className)}>
      <div className="dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
      <StarDoodle className="absolute right-[9%] top-10 hidden h-12 w-12 rotate-12 text-sun drop-shadow-[2px_2px_0_rgba(23,38,28,0.35)] md:block" />
      <SquiggleDoodle className="absolute bottom-8 right-[7%] hidden -rotate-3 text-forest/25 lg:block" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-sun/20 blur-2xl" aria-hidden="true" />

      <div className="container-editorial relative z-10 pb-12 pt-7 sm:pb-16 sm:pt-9">
        <nav aria-label="Remah roti" className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-paper/80 px-3.5 py-1.5 text-xs font-semibold text-muted">
          <Link href="/" className="transition-colors hover:text-forest">
            Beranda
          </Link>
          <span aria-hidden="true" className="text-forest/40">
            /
          </span>
          <span className="text-forest">{eyebrow}</span>
        </nav>

        <h1 className="mt-7 max-w-4xl font-display text-[2.35rem] leading-[1.03] tracking-[-0.035em] text-ink sm:text-6xl sm:leading-[1.0] lg:text-[4.1rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft/80">{description}</p>
        ) : null}
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </section>
  );
}
