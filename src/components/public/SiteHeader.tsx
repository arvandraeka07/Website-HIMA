"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { HEADER_NAV, SITE, type HeaderNavItem } from "@/lib/constants";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isGroupActive(pathname: string, item: HeaderNavItem): boolean {
  return Boolean(item.children?.some((child) => isActive(pathname, child.href)));
}

export function SiteHeader() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const menuButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null);
  const contactActive = isActive(pathname, "/kontak");

  // Dropdown desktop: Escape menutup dan mengembalikan fokus ke tombol pemicu.
  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const trigger = menuButtonRefs.current[openMenu];
        setOpenMenu(null);
        trigger?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu]);

  // Drawer seluler: kunci gulir + Escape untuk menutup.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        drawerTriggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const linkBase =
    "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold leading-none transition-colors";
  const desktopLinkClass = (active: boolean) =>
    cn(
      linkBase,
      active ? "bg-forest text-cream" : "text-ink-soft hover:bg-forest-soft hover:text-forest",
    );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="container-editorial flex h-[72px] items-center justify-between gap-3">
        <Link
          href="/"
          prefetch={false}
          className="flex shrink-0 items-center gap-2.5 rounded-xl"
          aria-label={`${SITE.name} — Beranda`}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-mist">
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

        <nav ref={navRef} aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
          {HEADER_NAV.map((item) => {
            if (!item.children) {
              const active = isActive(pathname, item.href!);
              return (
                <Link
                  key={item.label}
                  href={item.href!}
                  onClick={() => setOpenMenu(null)}
                  aria-current={active ? "page" : undefined}
                  className={desktopLinkClass(active)}
                >
                  {item.label}
                </Link>
              );
            }

            const menuId = `menu-${item.label.toLowerCase()}`;
            const menuOpen = openMenu === item.label;
            const groupActive = isGroupActive(pathname, item);

            return (
              <div
                key={item.label}
                className="relative"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setOpenMenu((current) => (current === item.label ? null : current));
                  }
                }}
              >
                <button
                  type="button"
                  ref={(node) => {
                    menuButtonRefs.current[item.label] = node;
                  }}
                  aria-expanded={menuOpen}
                  aria-controls={menuId}
                  onClick={() => setOpenMenu((current) => (current === item.label ? null : item.label))}
                  className={cn(
                    desktopLinkClass(groupActive),
                    "font-semibold",
                    menuOpen && !groupActive && "bg-forest-soft text-forest",
                  )}
                >
                  {item.label}
                  <ChevronDown
                    className={cn("h-4 w-4 transition-transform duration-200", menuOpen && "rotate-180")}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen ? (
                  <div
                    id={menuId}
                    className="absolute left-0 top-full z-50 pt-2"
                  >
                    <ul className="min-w-[13rem] rounded-2xl border border-line bg-paper p-2 shadow-[0_18px_36px_-24px_rgba(31,42,34,0.45)]">
                      {item.children.map((child) => {
                        const active = isActive(pathname, child.href);
                        return (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              onClick={() => setOpenMenu(null)}
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "flex min-h-11 items-center justify-between gap-3 rounded-xl px-3.5 text-sm font-semibold leading-none transition-colors",
                                active
                                  ? "bg-forest-soft text-forest"
                                  : "text-ink-soft hover:bg-mist hover:text-forest",
                              )}
                            >
                              {child.label}
                              {active ? (
                                <span className="h-1.5 w-1.5 rounded-full bg-forest" aria-hidden="true" />
                              ) : null}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/kontak"
            aria-current={contactActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border-2 border-ink px-4 text-sm font-bold leading-none transition-all duration-200 hover:-translate-y-0.5",
              contactActive
                ? "bg-forest text-cream"
                : "bg-sun text-ink shadow-[2px_3px_0_0_var(--color-ink)]",
            )}
          >
            Kontak
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            ref={drawerTriggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label="Buka menu navigasi"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-forest hover:bg-forest-soft lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {open ? (
        <div
          ref={drawerRef}
          id="menu-mobile"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-paper text-ink lg:hidden"
        >
          <div className="container-editorial flex h-[72px] shrink-0 items-center justify-between border-b border-line">
            <span className="flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-mist">
                <Image
                  src="/images/logo-hima.png"
                  alt=""
                  width={38}
                  height={38}
                  className="h-9 w-9 object-contain"
                />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-xl leading-none text-ink">HIMA</span>
                <span className="mt-1 text-[10px] font-bold text-forest">ITB AAS Indonesia</span>
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                drawerTriggerRef.current?.focus();
              }}
              autoFocus
              aria-label="Tutup menu navigasi"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-forest hover:bg-forest-soft"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Navigasi seluler" className="container-editorial flex-1 py-4">
            <ul className="space-y-1">
              {HEADER_NAV.map((item) => {
                if (!item.children) {
                  const active = isActive(pathname, item.href!);
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href!}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-[52px] items-center justify-between rounded-2xl px-3 font-display text-2xl leading-none transition-colors",
                          active ? "bg-forest-soft text-forest" : "text-ink hover:bg-mist",
                        )}
                      >
                        {item.label}
                        {active ? (
                          <span className="h-2 w-2 rounded-full bg-sun" aria-hidden="true" />
                        ) : null}
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={item.label} className="pt-3">
                    <p className="px-3 pb-1 text-xs font-bold uppercase tracking-[0.12em] text-muted">
                      {item.label}
                    </p>
                    <ul className="divide-y divide-line">
                      {item.children.map((child) => {
                        const active = isActive(pathname, child.href);
                        return (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              onClick={() => setOpen(false)}
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "flex min-h-12 items-center justify-between px-3 text-base font-semibold transition-colors",
                                active ? "text-forest" : "text-ink-soft hover:text-forest",
                              )}
                            >
                              {child.label}
                              {active ? (
                                <span className="h-2 w-2 rounded-full bg-sun" aria-hidden="true" />
                              ) : null}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ul>

            <div className="mt-7 flex flex-col gap-3">
              <Link href="/kontak" onClick={() => setOpen(false)} className="btn-pop w-full">
                Kotak aspirasi
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line px-5 text-sm font-semibold text-forest transition-colors hover:border-forest hover:bg-forest-soft"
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
