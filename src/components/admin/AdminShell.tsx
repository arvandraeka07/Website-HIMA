"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CalendarRange,
  ExternalLink,
  FileText,
  History,
  Images,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Network,
  Newspaper,
  Settings,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { ADMIN_NAV, ROLE_LABELS, SITE } from "@/lib/constants";
import { hasRole } from "@/lib/permissions";
import { cn, getInitials } from "@/lib/utils";
import type { RoleName } from "@/types/content";

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  Newspaper,
  ListChecks,
  CalendarDays,
  Network,
  Images,
  FileText,
  CalendarRange,
  Users,
  Settings,
  History,
};

interface AdminShellProps {
  role: RoleName;
  fullName: string;
  email: string;
  signOut: () => Promise<void>;
  children: ReactNode;
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ role, fullName, email, signOut, children }: AdminShellProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = ADMIN_NAV.filter((item) => hasRole(role, item.roles as readonly RoleName[]));

  const nav = (
    <nav aria-label="Navigasi dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
      <p className="px-3 pb-2 text-[11px] font-bold tracking-[0.04em] text-cream/80">Menu</p>
      {items.map((item) => {
        const Icon = ICONS[item.icon] ?? LayoutDashboard;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm transition-colors",
              active
                ? "border-2 border-ink bg-sun font-bold text-ink shadow-[2px_2px_0_0_rgba(0,0,0,0.3)]"
                : "border-2 border-transparent text-cream/80 hover:bg-white/[0.08] hover:text-cream",
            )}
          >
            <Icon
              className={cn("h-4 w-4 shrink-0", active ? "text-forest" : "text-cream/80")}
              aria-hidden="true"
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const brand = (
    <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-3 px-5 py-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-paper">
        <Image src="/images/logo-hima.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl text-cream">HIMA</span>
        <span className="mt-1 text-[10px] font-bold text-cream/80">Dashboard Pengurus</span>
      </span>
    </Link>
  );

  const profileBlock = (
    <div className="border-t-2 border-cream/15 p-4">
      <div className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/20 bg-sun font-display text-lg text-ink"
          aria-hidden="true"
        >
          {getInitials(fullName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-cream">{fullName}</p>
          <p className="truncate text-xs text-cream/80">{ROLE_LABELS[role]}</p>
        </div>
      </div>
      <p className="mt-2 truncate px-0.5 text-[11px] text-cream/80" title={email}>
        {email}
      </p>
      <div className="mt-4 flex items-center gap-2">
        <Link
          href="/"
          target="_blank"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-cream/20 px-3 py-2 text-xs font-semibold text-cream/85 transition-colors hover:border-sun hover:bg-sun hover:text-ink"
        >
          Lihat situs
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </Link>
        <form action={signOut} className="flex-1">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-cream/20 px-3 py-2 text-xs font-semibold text-cream/85 transition-colors hover:border-danger hover:bg-danger hover:text-white"
          >
            <LogOut className="h-3 w-3" aria-hidden="true" />
            Keluar
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-mist text-ink">
      {/* Sidebar desktop */}
      <aside className="on-dark fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-forest lg:flex">
        <div className="border-b-2 border-cream/15">{brand}</div>
        <div className="flex flex-1 overflow-hidden">{nav}</div>
        {profileBlock}
      </aside>

      {/* Drawer mobile */}
      {open ? (
        <div className="on-dark fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-forest-deep/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-forest shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-cream/15 pr-3">
              {brand}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-cream/25 text-cream transition-colors hover:bg-cream hover:text-forest"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-1 overflow-hidden">{nav}</div>
            {profileBlock}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        {/* Topbar mobile */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b-2 border-ink/10 bg-paper px-4 lg:hidden">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-soft">
              <Image src="/images/logo-hima.png" alt="" width={32} height={32} className="h-7 w-7 object-contain" />
            </span>
            <span className="font-display text-lg leading-none">Dashboard</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu navigasi"
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink/15 transition-colors hover:bg-forest-soft"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-9">{children}</main>

        <footer className="mx-auto w-full max-w-7xl px-4 pb-8 text-xs text-muted sm:px-6 lg:px-8">
          © 2027 {SITE.name} · Dashboard Pengurus
        </footer>
      </div>
    </div>
  );
}
