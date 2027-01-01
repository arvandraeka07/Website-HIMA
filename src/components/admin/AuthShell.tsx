import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/constants";
import { StarDoodle } from "@/components/ui/Doodles";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <div className="on-dark relative flex min-h-screen flex-col overflow-hidden bg-forest text-cream">
      <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />
      <StarDoodle className="pointer-events-none absolute right-[12%] top-28 hidden h-12 w-12 rotate-12 text-sun lg:block" />
      <StarDoodle className="pointer-events-none absolute bottom-28 left-[8%] hidden h-7 w-7 -rotate-12 text-sun/70 md:block" />
      <div
        className="pointer-events-none absolute -right-32 bottom-0 hidden h-72 w-72 rounded-full bg-forest-deep/50 blur-3xl lg:block"
        aria-hidden="true"
      />

      <header className="relative z-10">
        <div className="container-editorial flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label={`${SITE.name} — Beranda`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-paper">
              <Image src="/images/logo-hima.png" alt="" width={40} height={40} className="h-9 w-9 object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl text-cream">HIMA</span>
              <span className="mt-1 text-[10px] font-bold text-cream/65">Portal Pengurus</span>
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-full border-2 border-cream/25 px-4 py-2 text-sm font-semibold text-cream/85 transition-colors hover:border-sun hover:bg-sun hover:text-ink"
          >
            ← Kembali ke situs
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center py-10">
        <div className="container-editorial">
          <div className="max-w-md rounded-[2rem] border-2 border-ink/25 bg-paper p-7 text-ink shadow-[7px_9px_0_0_rgba(0,0,0,0.28)] sm:p-9">
            <p className="eyebrow inline-flex rounded-full bg-forest-soft px-3 py-1.5 text-forest">
              Area Pengurus
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.02] text-ink">{title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
            <div className="mt-7">{children}</div>
            {footer ? <div className="mt-6 border-t-2 border-dashed border-line pt-5 text-sm">{footer}</div> : null}
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t-2 border-cream/15">
        <div className="container-editorial flex h-14 items-center justify-between text-xs text-cream/65">
          <span>© 2027 {SITE.name}</span>
          <span className="font-bold text-sun">Akses Terbatas</span>
        </div>
      </footer>
    </div>
  );
}
