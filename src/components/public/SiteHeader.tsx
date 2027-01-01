"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

// Kontak tampil sebagai tombol CTA di kanan, jadi tidak diulang di daftar tautan.
const PRIMARY_LINKS = NAV_LINKS.filter((link) => link.href !== "/kontak");

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const contactActive = isActive(pathname, "/kontak");

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur-sm">
      <div className="container-editorial flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${SITE.name} — Beranda`}>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink/10 bg-forest-soft">
            <Image
              src="/images/logo-hima.png"
              alt=""
              width={44}
              height={44}
              priority
              className="h-9 w-9 object-contain"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.5rem] leading-none text-ink">HIMA</span>
            <span className="mt-1 text-[10px] font-bold tracking-[0.04em] text-forest">
              ITB AAS Indonesia
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 rounded-full border border-ink/10 bg-white/70 p-1.5 xl:flex"
        >
          {PRIMARY_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13px] font-bold leading-none transition-colors",
                  active ? "bg-forest text-cream" : "text-ink-soft/80 hover:bg-forest-soft hover:text-forest",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/kontak"
            aria-current={contactActive ? "page" : undefined}
            className={cn(
              "hidden items-center gap-1.5 rounded-full border-2 border-ink px-4 py-2.5 text-xs font-bold text-ink transition-all duration-200 hover:-translate-y-0.5 sm:inline-flex",
              contactActive ? "bg-forest text-cream" : "bg-sun shadow-[2px_3px_0_0_var(--color-ink)]",
            )}
          >
            Hubungi Kami
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label="Buka menu navigasi"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-forest hover:bg-forest-soft xl:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="menu-mobile"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          className="on-dark fixed inset-0 z-50 flex flex-col overflow-y-auto bg-forest text-cream"
        >
          <div className="container-editorial flex h-[72px] items-center justify-between border-b border-cream/15">
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-paper">
                <Image src="/images/logo-hima.png" alt="" width={38} height={38} className="h-9 w-9 object-contain" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-xl text-cream">HIMA</span>
                <span className="mt-1 text-[10px] font-bold text-cream/80">ITB AAS Indonesia</span>
              </span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu navigasi"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 text-cream transition-colors hover:bg-cream hover:text-forest"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Navigasi seluler" className="container-editorial flex-1 py-5">
            <ul className="divide-y divide-cream/10">
              {PRIMARY_LINKS.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center justify-between py-3.5 font-display text-2xl leading-none transition-colors",
                        active ? "text-sun" : "text-cream hover:text-sun",
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      {link.label}
                      {active ? <span className="h-2 w-2 rounded-full bg-sun" aria-hidden="true" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/kontak"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-2 rounded-full bg-sun px-5 py-3 text-sm font-bold text-ink"
              >
                Hubungi Kami
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-5 py-3 text-sm font-semibold text-cream transition-colors hover:bg-cream hover:text-forest"
              >
                {SITE.instagramHandle}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
