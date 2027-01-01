import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Globe, Mail, MapPin, Phone } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SITE } from "@/lib/constants";
import { getSiteSettings } from "@/lib/queries/public";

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

export const metadata: Metadata = {
  title: "Kontak",
  description: "Kanal resmi komunikasi Himpunan Mahasiswa ITB AAS Indonesia.",
};

export const revalidate = 60;

const contactCardClass =
  "card-pop group flex items-center justify-between gap-6 p-5 sm:p-6";

const iconWrapClass =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/10 bg-sun text-ink transition-transform duration-300 group-hover:-rotate-6";

export default async function KontakPage() {
  const settings = await getSiteSettings();
  const instagramUrl = settings.instagram_url || SITE.instagram;
  const campusUrl = settings.campus_url || SITE.campus;
  const address = settings.address || SITE.address;

  return (
    <>
      <PageHeader
        eyebrow="Kontak"
        title={
          <>
            Terhubung dengan <em className="highlight">HIMA.</em>
          </>
        }
        description="Kanal resmi untuk menghubungi pengurus Himpunan Mahasiswa ITB AAS Indonesia terkait informasi organisasi, kerja sama, atau aspirasi mahasiswa."
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow inline-flex rounded-full bg-forest-soft px-3 py-1.5 text-forest">
                Kanal resmi
              </p>
              <h2 className="mt-4 font-display text-4xl leading-[1.02] text-ink sm:text-5xl">
                Sampaikan pesan Anda kepada <em className="highlight">kami.</em>
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-muted">
                HIMA membuka ruang komunikasi bagi seluruh mahasiswa Institut Teknologi Bisnis AAS
                Indonesia, termasuk untuk menyalurkan aspirasi dan partisipasi.
              </p>
              <address className="mt-8 rounded-[1.75rem] border-2 border-ink/10 bg-forest-soft/70 p-6 not-italic">
                <div className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/10 bg-forest text-cream">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-forest">Sekretariat</p>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{address}</p>
                    <p className="mt-1 text-sm text-muted">{SITE.institution}</p>
                  </div>
                </div>
              </address>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.1} className="space-y-4">
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className={contactCardClass}>
                <div className="flex items-start gap-5">
                  <span className={iconWrapClass}>
                    <InstagramGlyph className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-forest">Instagram resmi</p>
                    <p className="mt-1.5 font-display text-2xl leading-none text-ink">
                      {SITE.instagramHandle}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Informasi kegiatan, pengumuman, dan dokumentasi terbaru HIMA.
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-5 w-5 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest"
                  aria-hidden="true"
                />
              </a>

              <a href={campusUrl} target="_blank" rel="noopener noreferrer" className={contactCardClass}>
                <div className="flex items-start gap-5">
                  <span className={iconWrapClass}>
                    <Globe className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-forest">Situs kampus</p>
                    <p className="mt-1.5 font-display text-2xl leading-none text-ink">itbaas.ac.id</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Informasi akademik dan kelembagaan Institut Teknologi Bisnis AAS Indonesia.
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-5 w-5 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest"
                  aria-hidden="true"
                />
              </a>

              {settings.contact_email ? (
                <a href={`mailto:${settings.contact_email}`} className={contactCardClass}>
                  <div className="flex items-start gap-5">
                    <span className={iconWrapClass}>
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-forest">Surel resmi</p>
                      <p className="mt-1.5 break-all font-display text-2xl leading-none text-ink">
                        {settings.contact_email}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest"
                    aria-hidden="true"
                  />
                </a>
              ) : null}

              {settings.contact_phone ? (
                <a
                  href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`}
                  className={contactCardClass}
                >
                  <div className="flex items-start gap-5">
                    <span className={iconWrapClass}>
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-forest">Telepon</p>
                      <p className="mt-1.5 font-display text-2xl leading-none text-ink">
                        {settings.contact_phone}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest"
                    aria-hidden="true"
                  />
                </a>
              ) : null}
            </Reveal>

            {!settings.contact_email && !settings.contact_phone ? (
              <Reveal delay={0.16} className="mt-6">
                <p className="rounded-[1.75rem] border-2 border-ink/10 bg-sun-soft p-5 text-sm leading-relaxed text-ink-soft/85">
                  Surel dan nomor telepon resmi belum dicantumkan. Sementara itu, gunakan Instagram{" "}
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-forest underline decoration-sun decoration-2 underline-offset-4"
                  >
                    {SITE.instagramHandle}
                  </a>{" "}
                  atau kunjungi sekretariat HIMA.
                </p>
              </Reveal>
            ) : null}

            <Reveal delay={0.2} className="mt-8">
              <Link href="/tentang" className="btn-pop">
                Kenali HIMA lebih dekat
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
