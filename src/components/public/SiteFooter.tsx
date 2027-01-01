import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/constants";
import type { SiteSettings } from "@/types/content";
import { BlobDoodle, StarDoodle } from "@/components/ui/Doodles";

const ORG_LINKS = [
  { href: "/tentang", label: "Tentang HIMA" },
  { href: "/struktur", label: "Struktur Organisasi" },
  { href: "/program-kerja", label: "Program Kerja 2027" },
  { href: "/dokumen", label: "Dokumen & AD/ART" },
];

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const instagramUrl = settings.instagram_url || SITE.instagram;
  const campusUrl = settings.campus_url || SITE.campus;
  const address = settings.address || SITE.address;

  return (
    <footer className="on-dark relative mt-6 overflow-hidden rounded-t-[2.5rem] bg-forest text-cream">
      <BlobDoodle className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 text-forest-deep/60" />
      <StarDoodle className="pointer-events-none absolute left-[46%] top-10 hidden h-9 w-9 rotate-12 text-sun/80 lg:block" />
      <StarDoodle className="pointer-events-none absolute bottom-20 right-10 hidden h-6 w-6 -rotate-12 text-sun/60 md:block" />

      <div className="container-editorial relative z-10 grid gap-12 py-14 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-3" aria-label={`${SITE.name} — Beranda`}>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-paper">
              <Image src="/images/logo-hima.png" alt="" width={52} height={52} className="h-12 w-12 object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-2xl text-cream">HIMA</span>
              <span className="mt-1.5 text-[10px] font-bold tracking-[0.04em] text-cream/70">
                ITB AAS Indonesia
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/80">{settings.site_description}</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-cream/25 px-4 py-2 text-xs font-semibold transition-colors hover:border-sun hover:bg-sun hover:text-ink"
            >
              {SITE.instagramHandle}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={campusUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-cream/25 px-4 py-2 text-xs font-semibold transition-colors hover:border-sun hover:bg-sun hover:text-ink"
            >
              itbaas.ac.id
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h2 className="eyebrow text-sun">Jelajahi</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-3 lg:grid-cols-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link-line text-cream/85 transition-colors hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="eyebrow text-sun">Organisasi</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {ORG_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link-line text-cream/85 transition-colors hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="eyebrow text-sun">Kontak</h2>
          <address className="mt-4 space-y-3 text-sm not-italic text-cream/80">
            <p className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sun" aria-hidden="true" />
              <span>{address}</span>
            </p>
            {settings.contact_email ? (
              <p>
                <a href={`mailto:${settings.contact_email}`} className="link-line text-cream/90 hover:text-cream">
                  {settings.contact_email}
                </a>
              </p>
            ) : null}
            {settings.contact_phone ? (
              <p>
                <a
                  href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`}
                  className="link-line text-cream/90 hover:text-cream"
                >
                  {settings.contact_phone}
                </a>
              </p>
            ) : null}
            <p className="text-xs leading-relaxed text-cream/65">
              Didirikan {SITE.founded}. Sumber data resmi: AD/ART HIMA 2027.
            </p>
          </address>
        </div>
      </div>

      <div className="relative z-10 border-t-2 border-cream/15">
        <div className="container-editorial flex flex-col gap-2 py-6 text-xs text-cream/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2027 {SITE.name}. Seluruh hak cipta dilindungi.</p>
          <p className="font-semibold">Himpunan Mahasiswa · ITB AAS Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
