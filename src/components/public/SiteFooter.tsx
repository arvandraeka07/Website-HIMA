import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/constants";
import type { SiteSettings } from "@/types/content";
import { BintangKampus } from "@/components/ui/BintangKampus";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const instagramUrl = settings.instagram_url || SITE.instagram;
  const campusUrl = settings.campus_url || SITE.campus;
  const address = settings.address || SITE.address;

  return (
    <footer className="on-dark bg-forest text-cream">
      <div className="container-editorial grid gap-10 py-12 lg:grid-cols-12 lg:gap-8 lg:py-14">
        <div className="lg:col-span-5">
          <Link href="/" prefetch={false} className="inline-flex items-center gap-3" aria-label={`${SITE.name} — Beranda`}>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-paper">
              <Image src="/images/logo-hima.png" alt="" width={44} height={44} className="h-10 w-10 object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-2xl text-cream">HIMA</span>
              <span className="mt-1.5 text-[10px] font-bold tracking-[0.04em] text-cream/80">
                ITB AAS Indonesia
              </span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/85">{settings.site_description}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-cream/30 px-4 text-xs font-semibold transition-colors hover:border-sun hover:bg-sun hover:text-ink"
            >
              {SITE.instagramHandle}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={campusUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-cream/30 px-4 text-xs font-semibold transition-colors hover:border-sun hover:bg-sun hover:text-ink"
            >
              itbaas.ac.id
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-sm font-bold text-sun-light">Jelajahi</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-6 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  prefetch={false}
                  className="link-line inline-flex min-h-[44px] min-w-[44px] items-center text-cream/85 transition-colors hover:text-cream"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h2 className="text-sm font-bold text-sun-light">Kontak</h2>
          <address className="mt-4 space-y-3 text-sm not-italic text-cream/85">
            <p className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sun" aria-hidden="true" />
              <span>{address}</span>
            </p>
            {settings.contact_email ? (
              <p>
                <a href={`mailto:${settings.contact_email}`} className="link-line inline-flex min-h-[44px] items-center text-cream hover:text-sun-light">
                  {settings.contact_email}
                </a>
              </p>
            ) : null}
            {settings.contact_phone ? (
              <p>
                <a
                  href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`}
                  className="link-line inline-flex min-h-[44px] items-center text-cream hover:text-sun-light"
                >
                  {settings.contact_phone}
                </a>
              </p>
            ) : null}
            <p className="text-xs leading-relaxed text-cream/80">
              Didirikan {SITE.founded}. Data resmi mengacu pada AD/ART HIMA 2027 dan Susunan Kepengurusan 2026/2027.
            </p>
          </address>
        </div>
      </div>

      <div className="border-t border-cream/15">
        <div className="container-editorial flex flex-col gap-2 py-5 text-xs text-cream/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2027 {SITE.name}. Seluruh hak cipta dilindungi.</p>
          <p className="flex items-center gap-2 font-semibold text-cream/90">
            <BintangKampus className="h-6 w-6 -rotate-6" />
            Himpunan Mahasiswa · ITB AAS Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
}
