import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Globe, Inbox, Mail, MapPin, Phone } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { AspirationForm } from "@/components/public/AspirationForm";
import { SITE } from "@/lib/constants";
import { getSiteSettings } from "@/lib/queries/public";
import { pageMetadata } from "@/lib/seo";

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export const metadata: Metadata = pageMetadata({
  title: "Kontak",
  description: "Kotak aspirasi dan kanal resmi komunikasi Himpunan Mahasiswa ITB AAS Indonesia.",
  path: "/kontak",
});

export const revalidate = 60;

const contactCardClass =
  "card-flat group flex items-center justify-between gap-5 p-5 transition-colors hover:border-forest/30 sm:p-6";

const iconWrapClass =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-sun-soft text-forest";

export default async function KontakPage() {
  const settings = await getSiteSettings();
  const instagramUrl = settings.instagram_url || SITE.instagram;
  const campusUrl = settings.campus_url || SITE.campus;
  const address = settings.address || SITE.address;

  return (
    <>
      <PageHeader
        eyebrow="Kontak"
        title="Kotak aspirasi."
        description="Ruang untuk menyampaikan aspirasi, pertanyaan, atau ajakan kerja sama kepada pengurus HIMA ITB AAS Indonesia."
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            {settings.contact_email ? (
              <AspirationForm email={settings.contact_email} />
            ) : (
              <div className="card-flat bg-mist p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-ink/30 bg-paper text-forest">
                    <Inbox className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-[1.8rem] leading-[1.08] text-ink sm:text-[2.1rem]">
                      Surel resmi belum dicantumkan.
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                      Kotak aspirasi lewat email belum bisa dibuka karena alamat surel resmi HIMA
                      belum tersedia di pengaturan website. Supaya tidak menebak alamat, sementara
                      ini sapa pengurus lewat Instagram resmi atau kunjungi sekretariat.
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-pop"
                  >
                    <InstagramGlyph className="h-4 w-4" />
                    {SITE.instagramHandle}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <Link href="/tentang" className="btn-soft">
                    Kenali HIMA
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
                <p className="mt-5 border-t border-dashed border-line pt-4 text-xs leading-relaxed text-muted">
                  Pengurus dapat melengkapi alamat surel resmi melalui pengaturan situs di panel
                  admin. Setelah diisi, formulir kotak aspirasi akan muncul di halaman ini.
                </p>
              </div>
            )}

            <div className="mt-6 card-flat bg-forest-soft/60 p-5 sm:p-6">
              <div className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-paper text-forest">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <address className="not-italic">
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-forest">
                    Sekretariat
                  </p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{address}</p>
                  <p className="mt-1 text-sm text-muted">{SITE.institution}</p>
                </address>
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-5" aria-label="Kanal resmi HIMA">
            <h2 className="font-display text-2xl leading-none text-ink">Kanal resmi lainnya</h2>

            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className={contactCardClass}>
              <div className="flex items-start gap-4">
                <span className={iconWrapClass}>
                  <InstagramGlyph className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-bold text-forest">Instagram resmi</p>
                  <p className="mt-1.5 font-display text-xl leading-none text-ink">
                    {SITE.instagramHandle}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Informasi kegiatan, pengumuman, dan dokumentasi terbaru.
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-forest" aria-hidden="true" />
            </a>

            <a href={campusUrl} target="_blank" rel="noopener noreferrer" className={contactCardClass}>
              <div className="flex items-start gap-4">
                <span className={iconWrapClass}>
                  <Globe className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold text-forest">Situs kampus</p>
                  <p className="mt-1.5 font-display text-xl leading-none text-ink">itbaas.ac.id</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Informasi akademik dan kelembagaan ITB AAS Indonesia.
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-forest" aria-hidden="true" />
            </a>

            {settings.contact_email ? (
              <a href={`mailto:${settings.contact_email}`} className={contactCardClass}>
                <div className="flex items-start gap-4">
                  <span className={iconWrapClass}>
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-forest">Surel resmi</p>
                    <p className="mt-1.5 break-all font-display text-xl leading-none text-ink">
                      {settings.contact_email}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-forest" aria-hidden="true" />
              </a>
            ) : null}

            {settings.contact_phone ? (
              <a href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`} className={contactCardClass}>
                <div className="flex items-start gap-4">
                  <span className={iconWrapClass}>
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-forest">Telepon</p>
                    <p className="mt-1.5 font-display text-xl leading-none text-ink">
                      {settings.contact_phone}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-forest" aria-hidden="true" />
              </a>
            ) : null}

            {!settings.contact_email && !settings.contact_phone ? (
              <p className="rounded-xl border border-dashed border-line bg-mist p-4 text-xs leading-relaxed text-muted">
                Surel dan nomor telepon resmi belum dicantumkan di pengaturan situs. Kami tidak
                menampilkan kontak yang belum terverifikasi.
              </p>
            ) : null}
          </aside>
        </div>
      </section>
    </>
  );
}
