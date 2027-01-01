import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/**
 * Kepala halaman publik selain beranda: latar hijau muda tenang,
 * remah roti sederhana, dan judul besar tanpa dekorasi berulang.
 */
export function PageHeader({ eyebrow, title, description, children, className }: PageHeaderProps) {
  return (
    <section className={cn("border-b border-line bg-forest-soft/60", className)}>
      <div className="container-editorial pb-11 pt-5 sm:pb-14 sm:pt-7">
        <nav aria-label="Remah roti" className="flex items-center gap-2 text-sm font-medium text-muted">
          <Link href="/" className="inline-flex min-h-[44px] items-center transition-colors hover:text-forest">
            Beranda
          </Link>
          <span aria-hidden="true" className="text-forest/40">
            /
          </span>
          <span aria-current="page" className="text-forest">
            {eyebrow}
          </span>
        </nav>

        <h1 className="mt-3 max-w-4xl font-display text-[2.3rem] leading-[1.05] tracking-[-0.03em] text-ink sm:text-[3.2rem] sm:leading-[1.02] lg:text-[3.6rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft/90">{description}</p>
        ) : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </section>
  );
}
